import { randomBytes } from 'node:crypto';
import { open, realpath, unlink, type FileHandle } from 'node:fs/promises';
import type http from 'node:http';
import path from 'node:path';
import { Transform, type TransformCallback } from 'node:stream';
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
]);

export function esEjecutable(nombre: string): boolean {
  const i = nombre.lastIndexOf('.');
  return i >= 0 && EJECUTABLES.has(nombre.slice(i + 1).toLowerCase());
}

const DISPOSITIVO = /^(?:con|prn|aux|nul|clock\$|conin\$|conout\$|com[0-9¹²³]|lpt[0-9¹²³])$/i;

/**
 * Nombre de archivo seguro a partir del que mandó el navegador (ya decodificado), o null si no
 * queda nada usable. Solo el último tramo (sin carpetas), sin controles, sin `<>:"/\|?*`, sin
 * caracteres de dirección del texto (que disfrazan `exe.txt` como `txt.exe`), sin punto ni
 * espacio al final y sin nombres de dispositivo (`CON`, `NUL.txt`, `COM1`…).
 */
export function nombreSubida(crudo: string): string | null {
  if (typeof crudo !== 'string' || crudo.length === 0 || crudo.length > 1024) return null;
  let n = crudo.normalize('NFC');
  n = n.split(/[\\/]/).pop() ?? '';
  n = n
    // eslint-disable-next-line no-control-regex
    .replace(/[\x00-\x1f\x7f-\x9f]/g, '')
    .replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '')
    .replace(/[<>:"|?*]/g, '_')
    .trim()
    .replace(/[. ]+$/, '');
  if (n === '' || /^\.+$/.test(n)) return null;
  if (DISPOSITIVO.test(n.split('.')[0]!.trim())) n = `_${n}`;
  if (n.length > MAX_NOMBRE) {
    const ext = path.extname(n).slice(0, 20);
    n = `${n.slice(0, MAX_NOMBRE - ext.length)}${ext}`;
  }
  return n;
}

/** `nombre (i).ext`: la variante que se prueba cuando el nombre ya existe. */
export function variante(nombre: string, i: number): string {
  if (i === 0) return nombre;
  const ext = path.extname(nombre);
  const base = ext && ext !== nombre ? nombre.slice(0, -ext.length) : nombre;
  return `${base} (${i})${ext === nombre ? '' : ext}`;
}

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

/**
 * Guarda el cuerpo de `req` en `dir` con un nombre libre a partir de `nombre`. Devuelve el nombre
 * final. Si no llegan exactamente `bytes` bytes, borra lo escrito y lanza.
 */
export async function guardarSubida(
  dir: string,
  nombre: string,
  req: http.IncomingMessage,
  bytes: number,
): Promise<string> {
  // La carpeta de destino no debe haber cambiado (p. ej. por una unión puesta después de elegirla).
  if ((await realpath(dir)) !== dir) throw new Error('destino cambiado');
  let fh: FileHandle | null = null;
  let final = '';
  for (let i = 0; i < MAX_ARCHIVOS_RECIBIDOS && !fh; i++) {
    final = variante(nombre, i);
    try {
      fh = await open(path.join(dir, final), 'wx');
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== 'EEXIST') throw e;
    }
  }
  if (!fh) throw new Error('sin nombre libre');
  const ruta = path.join(dir, final);
  const contador = new Contador(bytes);
  try {
    await pipeline(req, contador, fh.createWriteStream({ autoClose: true }));
    if (contador.n !== bytes) throw new Error('subida incompleta');
    return final;
  } catch (e) {
    await fh.close().catch(() => undefined);
    await unlink(ruta).catch(() => undefined);
    throw e;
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
function una(a){return new Promise(function(ok){if(a.size>max){fila(a.name+': too large','mal');return ok();}
var x=new XMLHttpRequest();x.open('POST','subir');x.setRequestHeader('X-Wolfcore-Nombre',encodeURIComponent(a.name));
x.upload.onprogress=function(e){if(e.lengthComputable){p.max=e.total;p.value=e.loaded;}};
x.onload=function(){if(x.status===201){fila(a.name+': sent','ok');}else{var m={400:'name not allowed',410:'link expired',413:'over the limit',503:'busy, try again'}[x.status]||('error '+x.status);fila(a.name+': '+m,'mal');}ok();};
x.onerror=function(){fila(a.name+': connection lost','mal');ok();};x.send(a);});}
b.addEventListener('click',function(){var fs=Array.prototype.slice.call(f.files);if(!fs.length)return;b.disabled=true;p.hidden=false;
fs.reduce(function(c,a){return c.then(function(){return una(a);});},Promise.resolve()).then(function(){b.disabled=false;p.hidden=true;f.value='';});});})();
</script></body></html>`;
}
