import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import type { OrigenDescarga, SenalRevision, TipoReal } from './tipos';

/**
 * Lo que se sabe del archivo SIN ejecutarlo: su huella SHA-256, su tipo real por los primeros
 * bytes y unas señales sencillas (heurística). Todo es puro salvo `leerArchivoRevision`, que solo lee.
 */

/** Ejecutables y scripts que Windows (o el sistema) ejecuta al abrirlos con doble clic. */
const EJECUTABLES = new Set([
  'exe',
  'scr',
  'pif',
  'com',
  'cpl',
  'bat',
  'cmd',
  'js',
  'jse',
  'vbs',
  'vbe',
  'wsf',
  'wsh',
  'hta',
  'lnk',
  'ps1',
  'msi',
  'jar',
  'reg',
  'sh',
  'command',
  'app',
]);

/** Scripts y accesos directos: si llegaron de internet, merecen cuidado. */
const SCRIPTS = new Set([
  'js',
  'jse',
  'vbs',
  'vbe',
  'wsf',
  'wsh',
  'ps1',
  'bat',
  'cmd',
  'hta',
  'lnk',
  'scr',
]);

/** Extensiones de documento, imagen o multimedia (lo que un engaño quiere aparentar). */
const DOCUMENTOS = new Set([
  'pdf',
  'doc',
  'docx',
  'xls',
  'xlsx',
  'ppt',
  'pptx',
  'odt',
  'ods',
  'rtf',
  'txt',
  'csv',
  'jpg',
  'jpeg',
  'png',
  'gif',
  'bmp',
  'webp',
  'svg',
  'mp3',
  'mp4',
  'wav',
  'avi',
  'mov',
  'mkv',
  'zip',
  'rar',
  '7z',
  'html',
  'htm',
]);

/** Tipos que pueden ejecutar órdenes al abrirlos (informativo). */
const RIESGO = new Set(['scr', 'pif', 'com', 'cpl', 'hta', 'lnk', 'jse', 'vbe', 'wsf', 'wsh']);

/** Marcas de dirección (U+202A–U+202E, U+2066–U+2069) que dan la vuelta al nombre en pantalla. */
const BIDI = /[\u202A-\u202E\u2066-\u2069]/;

/** Extensión en minúsculas, sin punto. Sin las marcas de dirección (que la esconden). */
export function extensionRevisada(nombre: string): string {
  const limpio = nombre.replace(/[\u202A-\u202E\u2066-\u2069]/g, '');
  const m = /\.([A-Za-z0-9]{1,10})$/.exec(limpio);
  return m ? m[1]!.toLowerCase() : '';
}

const empieza = (b: Uint8Array, firma: readonly number[], desde = 0): boolean =>
  b.length >= desde + firma.length && firma.every((x, i) => b[desde + i] === x);

/** Tipo real por los primeros bytes. `office` lo afina `afinarTipo` con lo hallado dentro. */
export function tipoPorCabecera(b: Uint8Array): TipoReal {
  if (empieza(b, [0x4d, 0x5a])) return 'pe';
  if (empieza(b, [0x7f, 0x45, 0x4c, 0x46])) return 'elf';
  if (
    empieza(b, [0xfe, 0xed, 0xfa, 0xce]) ||
    empieza(b, [0xfe, 0xed, 0xfa, 0xcf]) ||
    empieza(b, [0xce, 0xfa, 0xed, 0xfe]) ||
    empieza(b, [0xcf, 0xfa, 0xed, 0xfe]) ||
    empieza(b, [0xca, 0xfe, 0xba, 0xbe])
  ) {
    return 'macho';
  }
  if (empieza(b, [0x50, 0x4b, 0x03, 0x04]) || empieza(b, [0x50, 0x4b, 0x05, 0x06])) return 'zip';
  if (empieza(b, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])) return 'ole';
  if (empieza(b, [0x25, 0x50, 0x44, 0x46])) return 'pdf';
  if (empieza(b, [0x4c, 0x00, 0x00, 0x00, 0x01, 0x14, 0x02, 0x00])) return 'lnk';
  if (empieza(b, [0x52, 0x61, 0x72, 0x21, 0x1a, 0x07])) return 'rar';
  if (empieza(b, [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c])) return '7z';
  if (empieza(b, [0x1f, 0x8b])) return 'gzip';
  if (
    empieza(b, [0x89, 0x50, 0x4e, 0x47]) ||
    empieza(b, [0xff, 0xd8, 0xff]) ||
    empieza(b, [0x47, 0x49, 0x46, 0x38]) ||
    (empieza(b, [0x52, 0x49, 0x46, 0x46]) && empieza(b, [0x57, 0x45, 0x42, 0x50], 8))
  ) {
    return 'imagen';
  }
  if (empieza(b, [0x23, 0x21])) return 'script';
  if (b.length === 0) return 'desconocido';
  // Texto: casi todo imprimible (UTF-8 o ASCII) en la primera parte.
  let raros = 0;
  const n = Math.min(b.length, 4096);
  for (let i = 0; i < n; i++) {
    const c = b[i]!;
    if (c === 0) return 'desconocido';
    if (c < 0x09 || (c > 0x0d && c < 0x20)) raros++;
  }
  return raros / n < 0.02 ? 'texto' : 'desconocido';
}

/** Lo que se busca dentro del archivo mientras se calcula la huella (sin descomprimir nada). */
export const PATRONES = {
  // Macros de Office: el nombre de la entrada del zip (sin comprimir en el índice) o del OLE.
  vbaZip: Buffer.from('vbaProject.bin', 'latin1'),
  vbaOle: Buffer.from('_VBA_PROJECT', 'utf16le'),
  contenidoOffice: Buffer.from('[Content_Types].xml', 'latin1'),
  // PDF que ejecuta algo al abrirse o lleva archivos dentro.
  pdfJs: Buffer.from('/JavaScript', 'latin1'),
  pdfLanzar: Buffer.from('/Launch', 'latin1'),
  pdfAdjunto: Buffer.from('/EmbeddedFile', 'latin1'),
} as const;
export type PatronRevision = keyof typeof PATRONES;

/** Busca varios patrones en trozos seguidos (también si uno queda partido entre dos trozos). */
export class BuscadorPatrones {
  private cola: Buffer = Buffer.alloc(0);
  private readonly largo = Math.max(...Object.values(PATRONES).map((p) => p.length));
  readonly hallados = new Set<PatronRevision>();

  agregar(trozo: Buffer): void {
    const junto = this.cola.length ? Buffer.concat([this.cola, trozo]) : trozo;
    for (const [k, p] of Object.entries(PATRONES) as [PatronRevision, Buffer][]) {
      if (!this.hallados.has(k) && junto.indexOf(p) !== -1) this.hallados.add(k);
    }
    this.cola = Buffer.from(junto.subarray(Math.max(0, junto.length - (this.largo - 1))));
  }
}

/** `zip` con `[Content_Types].xml` es un documento de Office moderno. */
export function afinarTipo(tipo: TipoReal, hallados: ReadonlySet<PatronRevision>): TipoReal {
  return tipo === 'zip' && hallados.has('contenidoOffice') ? 'office' : tipo;
}

const esEjecutableReal = (t: TipoReal): boolean => t === 'pe' || t === 'elf' || t === 'macho';

/** Señales sencillas a partir del nombre, el tipo real, lo hallado dentro y el origen. */
export function detectarSenales(o: {
  nombre: string;
  tipo: TipoReal;
  hallados: ReadonlySet<PatronRevision>;
  origen: OrigenDescarga | null;
}): SenalRevision[] {
  const senales: SenalRevision[] = [];
  const ext = extensionRevisada(o.nombre);
  const limpio = o.nombre.replace(/[\u202A-\u202E\u2066-\u2069]/g, '');
  const partes = limpio.toLowerCase().split('.');
  if (partes.length >= 3) {
    const penultima = partes[partes.length - 2]!;
    if (EJECUTABLES.has(ext) && DOCUMENTOS.has(penultima)) {
      senales.push({ codigo: 'dobleExtension', nivel: 'alta', dato: `${penultima}.${ext}` });
    }
  }
  if (BIDI.test(o.nombre)) senales.push({ codigo: 'caracterRtl', nivel: 'alta' });
  if (esEjecutableReal(o.tipo) && (DOCUMENTOS.has(ext) || ext === '')) {
    senales.push({ codigo: 'ejecutableDisfrazado', nivel: 'alta', dato: ext });
  }
  const sitio = o.origen?.sitio ?? undefined;
  if (o.origen && SCRIPTS.has(ext)) {
    senales.push({ codigo: 'scriptDescargado', nivel: 'media', ...(sitio ? { dato: sitio } : {}) });
  } else if (o.origen && esEjecutableReal(o.tipo)) {
    senales.push({
      codigo: 'ejecutableDescargado',
      nivel: 'info',
      ...(sitio ? { dato: sitio } : {}),
    });
  }
  const documentoOffice = o.tipo === 'office' || o.tipo === 'ole' || o.tipo === 'zip';
  if (
    documentoOffice &&
    (o.hallados.has('vbaZip') || o.hallados.has('vbaOle') || /^(docm|xlsm|pptm|dotm)$/.test(ext))
  ) {
    senales.push({ codigo: 'macrosOffice', nivel: 'media' });
  }
  if (o.tipo === 'pdf') {
    const que = (['pdfJs', 'pdfLanzar', 'pdfAdjunto'] as const).filter((p) => o.hallados.has(p));
    if (que.length) {
      senales.push({
        codigo: 'pdfActivo',
        nivel: 'media',
        dato: que.map((p) => PATRONES[p].toString('latin1')).join(' '),
      });
    }
  }
  if (RIESGO.has(ext) && !senales.some((s) => s.codigo === 'scriptDescargado')) {
    senales.push({ codigo: 'extensionRiesgo', nivel: 'info', dato: ext });
  }
  return senales;
}

/** Huella, primeros bytes y patrones de un archivo, leído en trozos (nunca entero en memoria). */
export async function leerArchivoRevision(
  ruta: string,
  senal?: AbortSignal,
): Promise<{ sha256: string; cabecera: Buffer; hallados: Set<PatronRevision>; leidos: number }> {
  const hash = createHash('sha256');
  const buscador = new BuscadorPatrones();
  let cabecera = Buffer.alloc(0);
  let leidos = 0;
  const flujo = createReadStream(ruta, {
    highWaterMark: 1024 * 1024,
    ...(senal ? { signal: senal } : {}),
  });
  for await (const t of flujo) {
    const trozo = t as Buffer;
    hash.update(trozo);
    buscador.agregar(trozo);
    if (cabecera.length < 4096) {
      cabecera = Buffer.concat([cabecera, trozo.subarray(0, 4096 - cabecera.length)]);
    }
    leidos += trozo.length;
  }
  return { sha256: hash.digest('hex'), cabecera, hallados: buscador.hallados, leidos };
}
