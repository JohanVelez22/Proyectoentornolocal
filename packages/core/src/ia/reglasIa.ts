import { createHash } from 'node:crypto';
import { lstat, readdir, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import { escribirAtomico } from '../sitios/urlbase';
import { respaldar, validarSitio } from './envIa';
import { errorIa } from './errores';

/** Archivos de reglas que se pueden escribir en un proyecto (lista cerrada). */
export const ARCHIVOS_REGLAS = ['AGENTS.md', 'CLAUDE.md'] as const;
export type ArchivoReglas = (typeof ARCHIVOS_REGLAS)[number];
export type IdiomaReglas = 'es' | 'en';

export const MARCA_INICIO_REGLAS = '<!-- >>> WolfCore Dev reglas (no editar a mano) -->';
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

/** Bloque de reglas entre marcas (LF, termina en salto). Texto fijo: nunca lleva claves. */
export function bloqueReglas(idioma: IdiomaReglas): string {
  return [MARCA_INICIO_REGLAS, ...CUERPO[idioma], MARCA_FIN_REGLAS, ''].join('\n');
}

export function huellaReglas(texto: string): string {
  return createHash('sha256').update(texto, 'utf8').digest('hex');
}

export type AccionReglas = 'crear' | 'agregar' | 'reemplazar' | 'sin_cambios';

const BOM = String.fromCharCode(0xfeff);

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
  if (actual === null) return { texto: bloque, accion: 'crear' };
  const bom = actual.startsWith(BOM) ? BOM : '';
  const cuerpo = actual.slice(bom.length);
  const eol = cuerpo.includes('\r\n') ? '\r\n' : '\n';
  const propio = bloque.replace(/\n$/, '').split('\n');
  const lineas = cuerpo.split(/\r?\n/);

  const inicios: number[] = [];
  const fines: number[] = [];
  lineas.forEach((l, i) => {
    const t = l.trim();
    if (t.startsWith(PREFIJO_INICIO) && t.endsWith('-->')) inicios.push(i);
    else if (t.startsWith(PREFIJO_FIN) && t.endsWith('-->')) fines.push(i);
  });

  if (inicios.length === 0 && fines.length === 0) {
    if (cuerpo === '') return { texto: bom + propio.join(eol) + eol, accion: 'agregar' };
    const base = /\r?\n$/.test(cuerpo) ? cuerpo : cuerpo + eol;
    return { texto: `${bom}${base}${eol}${propio.join(eol)}${eol}`, accion: 'agregar' };
  }
  if (inicios.length !== 1 || fines.length !== 1 || inicios[0]! > fines[0]!) {
    throw errorIa('ia.reglas_marcas_rotas', { archivo });
  }
  const despues = lineas.slice(fines[0]! + 1);
  const salida = [
    ...lineas.slice(0, inicios[0]!),
    ...propio,
    ...(despues.length > 0 ? despues : ['']),
  ];
  const texto = bom + salida.join(eol);
  return { texto, accion: texto === actual ? 'sin_cambios' : 'reemplazar' };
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

/** Lee el archivo de reglas del proyecto; null si no existe. No sigue enlaces ni carpetas. */
export async function leerReglas(carpeta: string, archivo: ArchivoReglas): Promise<string | null> {
  validarArchivoReglas(archivo);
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
  return readFile(ruta, 'utf8');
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
): Promise<{ respaldo: string | null; accion: Exclude<AccionReglas, 'sin_cambios'> }> {
  if (o?.confirmado !== true) throw errorIa('ia.reglas_sin_confirmar');
  validarSitio(o.sitioId);
  const actual = await leerReglas(carpeta, archivo);
  const r = aplicarBloqueReglas(actual, bloque, archivo);
  if (huellaReglas(r.texto) !== o.huella) throw errorIa('ia.reglas_cambio');
  if (r.accion === 'sin_cambios') return { respaldo: null, accion: 'reemplazar' };
  const destino = path.join(carpeta, archivo);
  const prefijo = `reglas-${o.sitioId}-${archivo.replace(/\.md$/, '')}`;
  let respaldo: string | null = null;
  if (actual !== null) respaldo = await respaldar(destino, o.carpetaRespaldos, prefijo);
  await escribirAtomico(destino, Buffer.from(r.texto, 'utf8'));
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
