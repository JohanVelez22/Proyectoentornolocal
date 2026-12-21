import { createHash } from 'node:crypto';
import { lstat, mkdir, open, readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import { escribirAtomico } from '../sitios/urlbase';
import { respaldar, validarSitio } from './envIa';
import { enmascararSecretos } from '../patronesSecretos';
import { errorIa } from './errores';

/** Archivos de reglas que se pueden escribir en un proyecto (lista cerrada). */
export const ARCHIVOS_REGLAS = [
  'AGENTS.md',
  'CLAUDE.md',
  'GEMINI.md',
  '.cursorrules',
  '.windsurfrules',
  '.github/copilot-instructions.md',
  '.cursor/rules/wolfcore.mdc',
] as const;
export type ArchivoReglas = (typeof ARCHIVOS_REGLAS)[number];
export type IdiomaReglas = 'es' | 'en';

export const MARCA_INICIO_REGLAS = '<!-- >>> WolfCore Dev reglas (no editar a mano) -->';
/**
 * La misma marca con «+sep»: WolfCore puso una línea en blanco antes del bloque, y al quitarlo se
 * quita esa línea (una línea en blanco del usuario no se toca).
 *
 * Límite conocido (N2): la anotación es solo texto y alguien puede escribir «+sep» a mano. El peor
 * efecto es que al quitar el bloque se borre UNA línea en blanco que no era de WolfCore; no toca
 * contenido y el archivo anterior queda en la copia con fecha.
 */
export const MARCA_INICIO_REGLAS_SEP = '<!-- >>> WolfCore Dev reglas (no editar a mano) +sep -->';
export const MARCA_FIN_REGLAS = '<!-- <<< WolfCore Dev reglas -->';

/** Prefijos con los que se reconocen las marcas (una línea entera, sin otro texto). */
const PREFIJO_INICIO = '<!-- >>> WolfCore Dev reglas';
const PREFIJO_FIN = '<!-- <<< WolfCore Dev reglas';

const CUERPO: Record<IdiomaReglas, string[]> = {
  es: [
    '## Reglas para agentes de IA en este proyecto (WolfCore Dev)',
    '',
    'Este proyecto corre en un entorno local administrado por WolfCore Dev.',
    '',
    '- Los servicios (web, PHP, bases de datos, correo) escuchan solo en `127.0.0.1`. No los abra a la red local ni a Internet.',
    '- Para arrancar, detener o consultar servicios use la CLI `wolf` (por ejemplo `wolf status`), no mate procesos por nombre.',
    '- El archivo `.env` es local y no se sube al repositorio: no lo versione ni copie su contenido en commits, registros o respuestas.',
    '- Nunca escriba claves, tokens ni contraseñas en el código, en `AGENTS.md`, en `CLAUDE.md` ni en el `.env` por su cuenta: las claves viven en el almacén cifrado de WolfCore Dev y se piden al usuario.',
    '- Antes de cambiar la configuración de un servicio o de otro programa, muestre el cambio y pida confirmación; haga una copia del archivo original.',
    '- Use las versiones de PHP, Node y bases de datos que el proyecto ya tiene configuradas; no instale otras sin preguntar.',
  ],
  en: [
    '## Rules for AI agents in this project (WolfCore Dev)',
    '',
    'This project runs in a local environment managed by WolfCore Dev.',
    '',
    '- Services (web, PHP, databases, mail) listen on `127.0.0.1` only. Do not expose them to the local network or the Internet.',
    '- To start, stop or query services use the `wolf` CLI (for example `wolf status`); do not kill processes by name.',
    '- The `.env` file is local and is not pushed to the repository: do not version it or copy its contents into commits, logs or replies.',
    '- Never write keys, tokens or passwords into the code, `AGENTS.md`, `CLAUDE.md` or `.env` on your own: keys live in the WolfCore Dev encrypted store and are asked from the user.',
    '- Before changing the configuration of a service or another program, show the change and ask for confirmation; keep a copy of the original file.',
    '- Use the PHP, Node and database versions the project already has configured; do not install others without asking.',
  ],
};

/** El título del bloque en cada idioma: delata unas reglas de WolfCore ya personalizadas. */
const TITULOS_REGLAS = [CUERPO.es[0]!, CUERPO.en[0]!];

/** Bloque de reglas entre marcas (LF, termina en salto). Texto fijo: nunca lleva claves. */
export function bloqueReglas(idioma: IdiomaReglas): string {
  if (idioma !== 'es' && idioma !== 'en') {
    throw new ErrorWolf('ia.argumento_invalido', 'Argumento no válido: idioma', {
      campo: 'idioma',
    });
  }
  return [MARCA_INICIO_REGLAS, ...CUERPO[idioma], MARCA_FIN_REGLAS, ''].join('\n');
}

export function huellaReglas(texto: string): string {
  return createHash('sha256').update(texto, 'utf8').digest('hex');
}

export type AccionReglas = 'crear' | 'agregar' | 'reemplazar' | 'quitar' | 'borrar' | 'sin_cambios';
/** Poner (crear o actualizar) el bloque o quitarlo. */
export type ModoReglas = 'poner' | 'quitar';

/** Encabezado de un archivo nuevo de reglas de Cursor (siempre activas). */
const ENCABEZADO_CURSOR = '---\ndescription: Reglas de WolfCore Dev\nalwaysApply: true\n---\n\n';

const BOM = String.fromCharCode(0xfeff);

/** Posición del único bloque (índices de línea) o null si no hay; marcas rotas lanzan. */
function ubicarBloque(
  lineas: string[],
  archivo: ArchivoReglas,
): { ini: number; fin: number } | null {
  const inicios: number[] = [];
  const fines: number[] = [];
  lineas.forEach((l, i) => {
    const t = l.trim();
    if (t.startsWith(PREFIJO_INICIO) && t.endsWith('-->')) inicios.push(i);
    else if (t.startsWith(PREFIJO_FIN) && t.endsWith('-->')) fines.push(i);
  });
  if (inicios.length === 0 && fines.length === 0) return null;
  if (inicios.length !== 1 || fines.length !== 1 || inicios[0]! > fines[0]!) {
    throw errorIa('ia.reglas_marcas_rotas', { archivo });
  }
  return { ini: inicios[0]!, fin: fines[0]! };
}

/** El bloque con la marca de inicio que anota la línea en blanco previa. */
const conSeparador = (propio: string[]): string[] => [MARCA_INICIO_REGLAS_SEP, ...propio.slice(1)];

/**
 * Pone el bloque en el texto de un `AGENTS.md`/`CLAUDE.md`: lo crea, lo agrega al final o
 * reemplaza el bloque anterior de WolfCore Dev en su sitio. Todo lo que está fuera de las marcas
 * queda byte a byte; se conservan el BOM y el fin de línea del archivo. Marcas incompletas o
 * repetidas lanzan `ia.reglas_marcas_rotas` (no se adivina qué quiso el usuario).
 */
export function aplicarBloqueReglas(
  actual: string | null,
  bloque: string,
  archivo: ArchivoReglas = 'AGENTS.md',
): { texto: string; accion: AccionReglas } {
  const propio = bloque.replace(/\n$/, '').split('\n');
  if (actual === null) {
    // En el .mdc nuevo, la línea en blanco tras el encabezado es de WolfCore.
    if (archivo.endsWith('.mdc')) {
      return { texto: ENCABEZADO_CURSOR + conSeparador(propio).join('\n') + '\n', accion: 'crear' };
    }
    return { texto: bloque, accion: 'crear' };
  }
  const bom = actual.startsWith(BOM) ? BOM : '';
  const cuerpo = actual.slice(bom.length);
  const eol = cuerpo.includes('\r\n') ? '\r\n' : '\n';
  const lineas = cuerpo.split(/\r?\n/);
  const donde = ubicarBloque(lineas, archivo);

  if (donde === null) {
    if (cuerpo === '') return { texto: bom + propio.join(eol) + eol, accion: 'agregar' };
    const base = /\r?\n$/.test(cuerpo) ? cuerpo : cuerpo + eol;
    return {
      texto: `${bom}${base}${eol}${conSeparador(propio).join(eol)}${eol}`,
      accion: 'agregar',
    };
  }
  // Al reemplazar se conserva la anotación de la marca de inicio que ya estaba.
  const nueva = lineas[donde.ini]!.includes('+sep') ? conSeparador(propio) : propio;
  const despues = lineas.slice(donde.fin + 1);
  const salida = [
    ...lineas.slice(0, donde.ini),
    ...nueva,
    ...(despues.length > 0 ? despues : ['']),
  ];
  const texto = bom + salida.join(eol);
  return { texto, accion: texto === actual ? 'sin_cambios' : 'reemplazar' };
}

/**
 * Quita el bloque de WolfCore Dev y deja todo lo demás igual, con su BOM y su fin de línea. La
 * línea en blanco previa solo se quita si la puso WolfCore (marca «+sep»). Un `.mdc` que WolfCore
 * creó y que queda solo con su encabezado se ofrece borrar (`borrar`). Sin bloque, nada que quitar.
 */
export function quitarBloqueReglas(
  actual: string | null,
  archivo: ArchivoReglas = 'AGENTS.md',
): { texto: string; accion: 'quitar' | 'borrar' | 'sin_cambios' } {
  if (actual === null) return { texto: '', accion: 'sin_cambios' };
  const bom = actual.startsWith(BOM) ? BOM : '';
  const cuerpo = actual.slice(bom.length);
  const eol = cuerpo.includes('\r\n') ? '\r\n' : '\n';
  const lineas = cuerpo.split(/\r?\n/);
  const donde = ubicarBloque(lineas, archivo);
  if (donde === null) return { texto: actual, accion: 'sin_cambios' };
  const antes = lineas.slice(0, donde.ini);
  if (
    lineas[donde.ini]!.includes('+sep') &&
    antes.length > 0 &&
    antes[antes.length - 1]!.trim() === ''
  ) {
    antes.pop();
  }
  const despues = lineas.slice(donde.fin + 1);
  const salida = [...antes, ...(despues.length > 0 ? despues : [''])];
  const texto = salida.length === 1 && salida[0] === '' ? '' : bom + salida.join(eol);
  const soloEncabezado =
    texto.replace(/\r\n/g, '\n').replace(BOM, '') === ENCABEZADO_CURSOR.trimEnd() + '\n';
  if (archivo.endsWith('.mdc') && soloEncabezado) return { texto: '', accion: 'borrar' };
  return { texto, accion: 'quitar' };
}

/** Pone o quita el bloque según el modo. */
export function calcularReglas(
  actual: string | null,
  bloque: string,
  archivo: ArchivoReglas,
  modo: ModoReglas = 'poner',
): { texto: string; accion: AccionReglas } {
  return modo === 'quitar'
    ? quitarBloqueReglas(actual, archivo)
    : aplicarBloqueReglas(actual, bloque, archivo);
}

/** Más grande que esto no es un archivo de reglas: no se lee ni se modifica. */
export const MAX_BYTES_REGLAS = 1024 * 1024;
/** Copias con fecha que se guardan por proyecto y archivo (las más viejas se borran). */
export const MAX_RESPALDOS_REGLAS = 5;

export function validarArchivoReglas(archivo: unknown): asserts archivo is ArchivoReglas {
  if (!(ARCHIVOS_REGLAS as readonly unknown[]).includes(archivo)) {
    throw new ErrorWolf('ia.argumento_invalido', 'Argumento no válido: archivo', {
      campo: 'archivo',
    });
  }
}

/** Las carpetas intermedias (`.cursor/rules`) deben ser reales: ni enlaces ni archivos. */
async function exigirDirectoriosReales(carpeta: string, archivo: ArchivoReglas): Promise<void> {
  const partes = archivo.split('/').slice(0, -1);
  let ruta = carpeta;
  for (const parte of partes) {
    ruta = path.join(ruta, parte);
    let info;
    try {
      info = await lstat(ruta);
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'ENOENT') return;
      throw e;
    }
    if (!info.isDirectory()) {
      throw new ErrorWolf('ia.argumento_invalido', `${parte} no es una carpeta normal`, {
        campo: 'archivo',
      });
    }
  }
}

/** Lee el archivo de reglas del proyecto; null si no existe. No sigue enlaces ni carpetas. */
export async function leerReglas(carpeta: string, archivo: ArchivoReglas): Promise<string | null> {
  validarArchivoReglas(archivo);
  await exigirDirectoriosReales(carpeta, archivo);
  const ruta = path.join(carpeta, archivo);
  let info;
  try {
    info = await lstat(ruta);
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw e;
  }
  if (!info.isFile()) {
    throw new ErrorWolf('ia.argumento_invalido', `${archivo} no es un archivo normal`, {
      campo: 'archivo',
    });
  }
  if (info.size > MAX_BYTES_REGLAS) {
    throw errorIa('ia.reglas_demasiado_grande', { archivo });
  }
  // Lectura acotada: aunque el archivo crezca entre la comprobación y la lectura, no se pasa de
  // MAX_BYTES_REGLAS + 1 bytes.
  const f = await open(ruta, 'r');
  try {
    const buf = Buffer.alloc(MAX_BYTES_REGLAS + 1);
    let n = 0;
    for (;;) {
      const { bytesRead } = await f.read(buf, n, buf.length - n, null);
      if (bytesRead === 0) break;
      n += bytesRead;
      if (n > MAX_BYTES_REGLAS) throw errorIa('ia.reglas_demasiado_grande', { archivo });
    }
    return buf.subarray(0, n).toString('utf8');
  } finally {
    await f.close();
  }
}

export interface OpcionesEscribirReglas {
  /** Lo exige siempre: la interfaz mostró la vista previa. */
  confirmado: true;
  /** Huella del texto final que mostró la vista previa (`huellaReglas`). */
  huella: string;
  /** Carpeta de las copias (en la carpeta de datos de WolfCore Dev, fuera del proyecto). */
  carpetaRespaldos: string;
  /** Id del proyecto: va en el nombre de la copia. */
  sitioId: string;
  /** Poner (por omisión) o quitar el bloque. */
  modo?: ModoReglas;
  /** Solo pruebas: se llama entre la preparación y la escritura (simula una carrera). */
  antesDeEscribir?: () => Promise<void>;
}

/**
 * Escribe el bloque de reglas en `<carpeta>/<archivo>` de forma atómica, con copia previa con
 * fecha del archivo anterior. Solo escribe exactamente lo que mostró la vista previa (huella).
 */
export async function escribirReglas(
  carpeta: string,
  archivo: ArchivoReglas,
  bloque: string,
  o: OpcionesEscribirReglas,
): Promise<{ respaldo: string | null; accion: AccionReglas }> {
  if (o?.confirmado !== true) throw errorIa('ia.reglas_sin_confirmar');
  validarSitio(o.sitioId);
  const actual = await leerReglas(carpeta, archivo);
  const r = calcularReglas(actual, bloque, archivo, o.modo ?? 'poner');
  if (huellaReglas(r.texto) !== o.huella) throw errorIa('ia.reglas_cambio');
  if (r.accion === 'sin_cambios') return { respaldo: null, accion: 'sin_cambios' };
  const destino = path.join(carpeta, archivo);
  const prefijo = `reglas-${o.sitioId}-${archivo
    .replace(/\.mdc?$/, '')
    .replace(/^\.+/, '')
    .replace(/[^A-Za-z0-9]+/g, '-')}`;
  let respaldo: string | null = null;
  if (actual !== null) respaldo = await respaldar(destino, o.carpetaRespaldos, prefijo);
  if (r.accion !== 'borrar') await mkdir(path.dirname(destino), { recursive: true });
  await o.antesDeEscribir?.();
  // Justo antes de tocar el archivo: las carpetas intermedias siguen siendo reales (un enlace
  // puesto después de la lectura no desvía la escritura).
  await exigirDirectoriosReales(carpeta, archivo);
  if (r.accion === 'borrar') await rm(destino, { force: true });
  else await escribirAtomico(destino, Buffer.from(r.texto, 'utf8'));
  if (respaldo) {
    const literal = prefijo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(String.raw`^${literal}-\d{8}-\d{6}-\d{3}-[0-9a-f]{6}\.respaldo$`);
    const copias = (await readdir(o.carpetaRespaldos)).filter((n) => re.test(n)).sort();
    for (const n of copias.slice(0, Math.max(0, copias.length - MAX_RESPALDOS_REGLAS))) {
      await rm(path.join(o.carpetaRespaldos, n), { force: true });
    }
  }
  return { respaldo, accion: r.accion };
}

export interface EstadoArchivoReglas {
  archivo: ArchivoReglas;
  existe: boolean;
  bytes: number;
  /** `si`: trae el bloque de WolfCore Dev; `roto`: marcas incompletas o repetidas; `no`: sin bloque. */
  bloque: 'si' | 'no' | 'roto';
  /**
   * Con bloque: el idioma del bloque si es igual al de esta versión de WolfCore Dev (`es` o `en`),
   * o null si es de una versión anterior (hay reglas nuevas que poner). Sin bloque, null.
   */
  alDia: IdiomaReglas | null;
  /** Sin bloque, pero con las reglas de WolfCore Dev que la persona cambió a su gusto. */
  personalizadas?: boolean;
}

/** Qué archivos de reglas hay en el proyecto (solo lectura; lo ilegible cuenta como inexistente). */
export async function estadoReglas(carpeta: string): Promise<EstadoArchivoReglas[]> {
  const res: EstadoArchivoReglas[] = [];
  for (const archivo of ARCHIVOS_REGLAS) {
    let texto: string | null = null;
    try {
      texto = await leerReglas(carpeta, archivo);
    } catch {
      texto = null;
    }
    if (texto === null) {
      res.push({ archivo, existe: false, bytes: 0, bloque: 'no', alDia: null });
      continue;
    }
    let bloque: EstadoArchivoReglas['bloque'];
    try {
      bloque = ubicarBloque(texto.replace(BOM, '').split(/\r?\n/), archivo) === null ? 'no' : 'si';
    } catch {
      bloque = 'roto';
    }
    // Al día = poner el bloque de esta versión (en el idioma que tenga) no cambiaría nada.
    const alDia =
      bloque === 'si'
        ? ((['es', 'en'] as const).find(
            (i) => aplicarBloqueReglas(texto, bloqueReglas(i), archivo).accion === 'sin_cambios',
          ) ?? null)
        : null;
    const personalizadas = bloque === 'no' && TITULOS_REGLAS.some((x) => texto.includes(x));
    res.push({
      archivo,
      existe: true,
      bytes: Buffer.byteLength(texto, 'utf8'),
      bloque,
      alDia,
      ...(personalizadas ? { personalizadas } : {}),
    });
  }
  return res;
}

export interface ReglasEditables {
  existe: boolean;
  /** Texto con saltos LF y sin BOM (el editor trabaja así; al guardar se restauran). */
  texto: string;
  /** Huella del archivo tal como está en disco (de nada si no existe): detecta cambios por fuera. */
  baseHuella: string;
}

/** Abre el archivo para editarlo en la app. */
export async function leerReglasEditables(
  carpeta: string,
  archivo: ArchivoReglas,
): Promise<ReglasEditables> {
  const actual = await leerReglas(carpeta, archivo);
  return {
    existe: actual !== null,
    texto: (actual ?? '').replace(BOM, '').replace(/\r\n/g, '\n'),
    baseHuella: huellaReglas(actual ?? ''),
  };
}

/**
 * Texto final de una edición hecha en la app. Reglas: el bloque de WolfCore Dev, si sigue entre sus
 * marcas, queda idéntico (para cambiar esas reglas se quitan las marcas: pasan a ser de la persona y
 * WolfCore ya no las actualiza); si el archivo no lo tenía, no se puede inventar uno; no
 * se acepta una clave o secreto nuevo; ni caracteres NUL ni más de 1 MiB. Se conservan el BOM y el
 * fin de línea del archivo original.
 */
export function prepararEdicionReglas(
  actual: string | null,
  nuevo: string,
  archivo: ArchivoReglas,
): { texto: string } {
  if (typeof nuevo !== 'string' || nuevo.includes(String.fromCharCode(0))) {
    throw new ErrorWolf('ia.argumento_invalido', 'Argumento no válido: texto', { campo: 'texto' });
  }
  if (Buffer.byteLength(nuevo, 'utf8') > MAX_BYTES_REGLAS) {
    throw errorIa('ia.reglas_demasiado_grande', { archivo });
  }
  const bom = actual?.startsWith(BOM) ? BOM : '';
  const cuerpoActual = (actual ?? '').slice(bom.length);
  const eol = cuerpoActual.includes('\r\n') ? '\r\n' : '\n';
  const lineasActual = cuerpoActual.split(/\r?\n/);
  const lineasNuevo = nuevo.replace(/\r\n/g, '\n').split('\n');
  // El bloque de WolfCore Dev, idéntico o ausente en los dos.
  const bActual = actual === null ? null : ubicarBloque(lineasActual, archivo);
  const bNuevo = ubicarBloque(lineasNuevo, archivo);
  const textoBloque = (l: string[], b: { ini: number; fin: number } | null): string =>
    b === null ? '' : l.slice(b.ini, b.fin + 1).join('\n');
  // Dejar el archivo sin las marcas es personalizarlo: WolfCore ya no actualizará ese texto.
  if (bNuevo !== null && textoBloque(lineasActual, bActual) !== textoBloque(lineasNuevo, bNuevo)) {
    throw errorIa('ia.reglas_bloque_alterado', { archivo });
  }
  // Ningún secreto nuevo: una línea con forma de clave que el archivo no tenía.
  const previas = new Set(lineasActual);
  for (const l of lineasNuevo) {
    if (!previas.has(l) && enmascararSecretos(l) !== l) {
      throw errorIa('ia.reglas_secreto', { archivo });
    }
  }
  return { texto: bom + lineasNuevo.join(eol) };
}

/**
 * Guarda una edición hecha en la app: confirmada, con la huella del texto que mostró la vista
 * previa, copia con fecha del archivo anterior y escritura atómica. `baseHuella` (la del archivo al
 * abrirlo) detecta que alguien lo cambió por fuera mientras se editaba: en ese caso no escribe.
 */
export async function escribirEdicionReglas(
  carpeta: string,
  archivo: ArchivoReglas,
  nuevo: string,
  o: {
    confirmado: true;
    huella: string;
    baseHuella?: string;
    carpetaRespaldos: string;
    sitioId: string;
  },
): Promise<{ respaldo: string | null; accion: 'crear' | 'reemplazar' | 'sin_cambios' }> {
  if (o?.confirmado !== true) throw errorIa('ia.reglas_sin_confirmar');
  validarSitio(o.sitioId);
  const actual = await leerReglas(carpeta, archivo);
  if (o.baseHuella !== undefined && huellaReglas(actual ?? '') !== o.baseHuella) {
    throw errorIa('ia.reglas_cambio');
  }
  const r = prepararEdicionReglas(actual, nuevo, archivo);
  if (huellaReglas(r.texto) !== o.huella) throw errorIa('ia.reglas_cambio');
  if (r.texto === actual) return { respaldo: null, accion: 'sin_cambios' };
  const destino = path.join(carpeta, archivo);
  const prefijo = `reglas-${o.sitioId}-${archivo
    .replace(/\.mdc?$/, '')
    .replace(/^\.+/, '')
    .replace(/[^A-Za-z0-9]+/g, '-')}`;
  let respaldo: string | null = null;
  if (actual !== null) respaldo = await respaldar(destino, o.carpetaRespaldos, prefijo);
  await mkdir(path.dirname(destino), { recursive: true });
  await exigirDirectoriosReales(carpeta, archivo);
  await escribirAtomico(destino, Buffer.from(r.texto, 'utf8'));
  if (respaldo) {
    const literal = prefijo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(String.raw`^${literal}-\d{8}-\d{6}-\d{3}-[0-9a-f]{6}\.respaldo$`);
    const copias = (await readdir(o.carpetaRespaldos)).filter((n) => re.test(n)).sort();
    for (const n of copias.slice(0, Math.max(0, copias.length - MAX_RESPALDOS_REGLAS))) {
      await rm(path.join(o.carpetaRespaldos, n), { force: true });
    }
  }
  return { respaldo, accion: actual === null ? 'crear' : 'reemplazar' };
}
