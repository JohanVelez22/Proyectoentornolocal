import { randomBytes } from 'node:crypto';
import { open, realpath, rename, unlink, type FileHandle } from 'node:fs/promises';
import path from 'node:path';
import { Transform, type Readable, type TransformCallback } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { escaparHtml } from './contenido';

/**
 * «Recibir archivos» de Compartir (G5a): una página de subida detrás del mismo enlace con código
 * secreto. Lo que llega se escribe SOLO en la carpeta de destino que el usuario eligió en el
 * diálogo nativo, con un nombre saneado aquí (nunca una ruta: sin `..`, sin separadores, sin
 * nombres de dispositivo de Windows, sin flujos alternativos ni caracteres que disfrazan la
 * extensión) y sin sobrescribir nada: si el nombre existe, se añade « (1)», « (2)»…
 * El archivo se crea con `wx` (falla si ya existe, también si es un enlace) y, si la subida no
 * termina entera, se borra lo escrito.
 */

/** Tope de archivos por sesión de recepción (además del tope de bytes). */
export const MAX_ARCHIVOS_RECIBIDOS = 1000;
/** Subidas a la vez: el resto espera su turno en el navegador (503). */
export const MAX_SUBIDAS_A_LA_VEZ = 4;
/** Topes que se pueden configurar, en MB. */
export const MAX_MB_ARCHIVO = 4096;
export const MAX_MB_TOTAL = 16384;
/** Por omisión, 100 MB por archivo y 100 MB en total. */
export const MB_POR_OMISION = 100;
const MAX_NOMBRE = 180;

/**
 * Extensiones que el sistema puede ejecutar o instalar al abrirlas: en la ventana se marcan para
 * que el usuario no las abra sin pensarlo. No se bloquean: quizá sea justo lo que esperaba.
 */
const EJECUTABLES = new Set([
  'exe',
  'msi',
  'msix',
  'msixbundle',
  'appx',
  'appxbundle',
  'msp',
  'com',
  'scr',
  'pif',
  'cpl',
  'bat',
  'cmd',
  'ps1',
  'psm1',
  'psd1',
  'vbs',
  'vbe',
  'js',
  'jse',
  'wsf',
  'wsh',
  'hta',
  'lnk',
  'url',
  'reg',
  'inf',
  'dll',
  'sys',
  'jar',
  'msc',
  'scf',
  'application',
  'gadget',
  'iso',
  'img',
  'vhd',
  'vhdx',
  'chm',
  'sh',
  'bash',
  'zsh',
  'command',
  'app',
  'pkg',
  'dmg',
  'deb',
  'rpm',
  'apk',
  'appimage',
  'run',
  'bin',
  'py',
  'pyw',
  'pl',
  'rb',
  'php',
  'docm',
  'xlsm',
  'pptm',
  'library-ms',
  'searchconnector-ms',
  'settingcontent-ms',
  'appref-ms',
  'wsc',
  'sct',
  'xll',
  'xlam',
  'ppam',
  'dotm',
  'xltm',
  'potm',
  'msu',
  'cab',
  'diagcab',
  'mht',
  'jnlp',
  'ps1xml',
  'psc1',
  'vb',
  'ws',
]);

export function esEjecutable(nombre: string): boolean {
  const i = nombre.lastIndexOf('.');
  return i >= 0 && EJECUTABLES.has(nombre.slice(i + 1).toLowerCase());
}

const DISPOSITIVO = /^(?:con|prn|aux|nul|clock\$|conin\$|conout\$|com[0-9¹²³]|lpt[0-9¹²³])$/i;
/** Tope del nombre en bytes UTF-8 (NTFS admite 255 unidades; se deja margen para « (n)»). */
const MAX_NOMBRE_BYTES = 240;

/**
 * Nombres que Windows abre o interpreta solo con mirar la carpeta (el Explorador lee `desktop.ini`
 * y los accesos directos, que pueden apuntar a un recurso de red y filtrar la identidad NTLM) o que
 * se ejecutan al insertar un medio. Se neutralizan añadiendo `.txt`.
 */
const NOMBRES_ACTIVOS = new Set(['desktop.ini', 'autorun.inf']);
const EXTENSIONES_ACTIVAS = new Set([
  'lnk',
  'url',
  'scf',
  'library-ms',
  'searchconnector-ms',
  'settingcontent-ms',
  'appref-ms',
]);

/** Recorta por bytes UTF-8 sin partir un carácter. */
function recortarBytes(t: string, max: number): string {
  if (Buffer.byteLength(t, 'utf8') <= max) return t;
  let r = '';
  for (const c of t) {
    if (Buffer.byteLength(r + c, 'utf8') > max) break;
    r += c;
  }
  return r;
}

/**
 * Nombre de archivo seguro a partir del que mandó el navegador (ya decodificado), o null si no
 * queda nada usable. Solo el último tramo (sin carpetas), sin controles, sin `<>:"/\|?*`, sin
 * caracteres de dirección del texto (que disfrazan `exe.txt` como `txt.exe`), sin punto ni
 * espacio al final, sin nombres de dispositivo (`CON`, `NUL.txt`, `COM1`…) y sin empezar por
 * punto (`.htaccess`, `.npmrc`… pasan a `_.htaccess`). Como mucho 180 caracteres y 240 bytes.
 */
export function nombreSubida(crudo: string): string | null {
  if (typeof crudo !== 'string' || crudo.length === 0 || crudo.length > 1024) return null;
  let n = crudo.normalize('NFC');
  n = n.split(/[\\/]/).pop() ?? '';
  const limpiar = (t: string): string => t.trim().replace(/[. ]+$/, '');
  n = limpiar(
    n
      // eslint-disable-next-line no-control-regex
      .replace(/[\x00-\x1f\x7f-\x9f]/g, '')
      .replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '')
      .replace(/[<>:"|?*]/g, '_'),
  );
  if (n === '' || /^\.+$/.test(n)) return null;
  if (n.startsWith('.')) n = `_${n}`;
  if (DISPOSITIVO.test(n.split('.')[0]!.trim())) n = `_${n}`;
  if (n.length > MAX_NOMBRE || Buffer.byteLength(n, 'utf8') > MAX_NOMBRE_BYTES) {
    const ext = recortarBytes(path.extname(n).slice(0, 20), 40);
    const base = n.slice(0, n.length - path.extname(n).length);
    const cabe = recortarBytes(
      base.slice(0, MAX_NOMBRE - ext.length),
      MAX_NOMBRE_BYTES - Buffer.byteLength(ext, 'utf8'),
    );
    n = limpiar(`${limpiar(cabe)}${ext}`);
    if (n === '' || /^\.+$/.test(n)) return null;
  }
  return n;
}

/**
 * Neutraliza un nombre ya saneado que Windows activaría solo (ver `NOMBRES_ACTIVOS`): le añade
 * `.txt`. `neutralizado` dice si se cambió (la ventana lo marca).
 */
export function neutralizar(nombre: string): { nombre: string; neutralizado: boolean } {
  const bajo = nombre.toLowerCase();
  const i = bajo.lastIndexOf('.');
  const ext = i >= 0 ? bajo.slice(i + 1) : '';
  if (NOMBRES_ACTIVOS.has(bajo) || EXTENSIONES_ACTIVAS.has(ext)) {
    return { nombre: `${nombre}.txt`, neutralizado: true };
  }
  return { nombre, neutralizado: false };
}

/** `nombre (i).ext`: la variante que se prueba cuando el nombre ya existe. */
export function variante(nombre: string, i: number): string {
  if (i === 0) return nombre;
  const ext = path.extname(nombre);
  const base = ext && ext !== nombre ? nombre.slice(0, -ext.length) : nombre;
  return `${base} (${i})${ext === nombre ? '' : ext}`;
}

/** Colisiones que se prueban con « (n)» antes de pasar a un sufijo aleatorio corto. */
export const MAX_COLISIONES = 50;

/** Cuenta los bytes que pasan y corta si llegan más de los anunciados. */
class Contador extends Transform {
  n = 0;
  constructor(private readonly tope: number) {
    super();
  }
  override _transform(trozo: Buffer, _c: BufferEncoding, listo: TransformCallback): void {
    this.n += trozo.length;
    if (this.n > this.tope) listo(new Error('demasiados bytes'));
    else listo(null, trozo);
  }
}

/** La subida terminó después del vencimiento: se borró y se responde 410. */
export class SubidaVencida extends Error {}

export interface OpcionesGuardar {
  /** Marca el archivo como llegado de internet (antes de que tenga su nombre final). */
  marcar?: (ruta: string) => Promise<boolean>;
  /** ¿Sigue vigente el enlace? Se vuelve a mirar al terminar de recibir. */
  vigente?: () => boolean;
  /** Ritmo mínimo: menos de `minBytes` en `ventanaMs` corta la subida (1 KB/s durante 60 s). */
  ventanaMs?: number;
  minBytes?: number;
  /**
   * `false`: `bytes` es solo el tope y no la longitud anunciada (el FTP no la anuncia; ronda
   * usuario). Por omisión, la subida debe medir exactamente `bytes`.
   */
  exacto?: boolean;
}

export interface Guardado {
  nombre: string;
  /** Bytes guardados. */
  bytes: number;
  marca: 'si' | 'no_aplica' | 'fallo';
}

/**
 * Guarda el cuerpo de `req` en `dir` con un nombre libre a partir de `nombre`, sin pisar nada:
 *  1. reserva el nombre final con un archivo vacío creado con `wx` (« (n)» y, tras 50 colisiones,
 *     un sufijo aleatorio);
 *  2. escribe en un temporal propio (también `wx`), contando los bytes y con ritmo mínimo;
 *  3. marca el temporal y la reserva como llegados de internet;
 *  4. si el enlace venció mientras llegaba, lo borra todo (410);
 *  5. renombra el temporal sobre su propia reserva.
 * Así nunca hay un archivo con su nombre final y contenido sin la marca. Si algo falla, borra lo
 * escrito y lanza.
 */
export async function guardarSubida(
  dir: string,
  nombre: string,
  req: Readable,
  bytes: number,
  o: OpcionesGuardar = {},
): Promise<Guardado> {
  // La carpeta de destino no debe haber cambiado (p. ej. por una unión puesta después de elegirla).
  if ((await realpath(dir)) !== dir) throw new Error('destino cambiado');
  let reserva: string | null = null;
  for (let i = 0; i < MAX_COLISIONES + 5 && !reserva; i++) {
    const candidato =
      i <= MAX_COLISIONES
        ? variante(nombre, i)
        : variante(nombre, 0).replace(
            /(\.[^.]*)?$/,
            (ext) => ` (${randomBytes(4).toString('hex')})${ext}`,
          );
    try {
      const fh = await open(path.join(dir, candidato), 'wx');
      await fh.close();
      reserva = candidato;
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== 'EEXIST') throw e;
    }
  }
  if (!reserva) throw new Error('sin nombre libre');
  const final = path.join(dir, reserva);
  const temporal = path.join(dir, `.wc-subida-${randomBytes(8).toString('hex')}.part`);
  let fh: FileHandle | null = null;
  let reloj: ReturnType<typeof setInterval> | null = null;
  try {
    fh = await open(temporal, 'wx');
    const contador = new Contador(bytes);
    const ventana = o.ventanaMs ?? 60_000;
    const minimo = o.minBytes ?? 60 * 1024;
    let visto = 0;
    reloj = setInterval(() => {
      if (contador.n - visto < minimo && contador.n < bytes)
        req.destroy(new Error('demasiado lenta'));
      visto = contador.n;
    }, ventana);
    await pipeline(req, contador, fh.createWriteStream({ autoClose: true }));
    fh = null;
    if (o.exacto !== false && contador.n !== bytes) throw new Error('subida incompleta');
    let marca: Guardado['marca'] = 'no_aplica';
    if (o.marcar) {
      marca = await o.marcar(temporal).then(
        (hecho) => (hecho ? 'si' : 'no_aplica'),
        () => 'fallo',
      );
      // La reserva vacía también, por si el renombrado no la sustituye en este sistema.
      await o.marcar(final).catch(() => false);
    }
    if (o.vigente && !o.vigente()) throw new SubidaVencida('vencido');
    await rename(temporal, final);
    return { nombre: reserva, bytes: contador.n, marca };
  } catch (e) {
    await fh?.close().catch(() => undefined);
    await unlink(temporal).catch(() => undefined);
    await unlink(final).catch(() => undefined);
    throw e;
  } finally {
    if (reloj) clearInterval(reloj);
  }
}

export const nonceNuevo = (): string => randomBytes(16).toString('base64');

const mb = (b: number): string => `${Math.round((b / 1024 / 1024) * 10) / 10} MB`;

/**
 * Página de subida (en inglés, como el listado: la ve cualquiera que tenga el enlace). Sube los
 * archivos de uno en uno con `XMLHttpRequest` (para ver el progreso) a `subir`, con el nombre en
 * una cabecera propia: otra web no puede mandarla sin una comprobación previa que este servidor
 * nunca acepta. El script lleva un `nonce` de la CSP; no se carga nada de fuera.
 */
export function paginaSubida(o: {
  nonce: string;
  maxArchivo: number;
  restante: number;
  archivosRestantes: number;
}): string {
  const n = escaparHtml(o.nonce);
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Send files</title>
<style>body{font:16px system-ui,sans-serif;margin:24px;color:#222;max-width:720px}h1{font-size:20px}p{color:#555}#lista{list-style:none;padding:0}#lista li{padding:6px 0;border-bottom:1px solid #ddd;word-break:break-all}.ok{color:#18794e}.mal{color:#c0262d}button{font:inherit;padding:8px 16px;margin-top:12px}progress{width:100%}</style></head>
<body><h1>Send files</h1>
<p>Up to <b>${escaparHtml(mb(o.maxArchivo))}</b> per file; <b>${escaparHtml(mb(o.restante))}</b> and ${o.archivosRestantes} files left in total. Files are saved with a safe name and never overwrite anything.</p>
<input id="f" type="file" multiple><br><button id="b" type="button">Send</button>
<progress id="p" max="1" value="0" hidden></progress><ul id="lista"></ul>
<script nonce="${n}">
(function(){var max=${o.maxArchivo};var f=document.getElementById('f'),b=document.getElementById('b'),p=document.getElementById('p'),l=document.getElementById('lista');
function fila(t,c){var li=document.createElement('li');li.textContent=t;li.className=c;l.appendChild(li);}
var M={400:'name not allowed',410:'link expired',413:'over the limit',503:'busy, try again',507:'not enough disk space on the receiving computer'};
function mal(a,s){fila(a.name+': '+(M[s]||('error '+s)),'mal');}
function estado(){return new Promise(function(ok){var x=new XMLHttpRequest();x.open('GET','estado');x.onload=function(){try{ok(x.status===200?JSON.parse(x.responseText):{s:x.status});}catch(e){ok(null);}};x.onerror=function(){ok(null);};x.send();});}
function una(a){return estado().then(function(e){return new Promise(function(ok){if(a.size>max){fila(a.name+': too large','mal');return ok();}
if(e&&e.s){mal(a,e.s);return ok();}if(e&&(a.size>e.restante||e.archivosRestantes<=0)){mal(a,413);return ok();}
var x=new XMLHttpRequest();x.open('POST','subir');x.setRequestHeader('X-Wolfcore-Nombre',encodeURIComponent(a.name));
x.upload.onprogress=function(e){if(e.lengthComputable){p.max=e.total;p.value=e.loaded;}};
x.onload=function(){if(x.status===201){fila(a.name+': sent','ok');}else{mal(a,x.status);}ok();};
x.onerror=function(){fila(a.name+': connection lost','mal');ok();};x.send(a);});});}
b.addEventListener('click',function(){var fs=Array.prototype.slice.call(f.files);if(!fs.length)return;b.disabled=true;p.hidden=false;
fs.reduce(function(c,a){return c.then(function(){return una(a);});},Promise.resolve()).then(function(){b.disabled=false;p.hidden=true;f.value='';});});})();
</script></body></html>`;
}
