import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { gunzipSync } from 'node:zlib';
import QRCode from 'qrcode';
import { IDIOMAS_OCR } from '../../../../packages/core/src/catalogo/fuentes/ocr';

/**
 * Banco de pruebas de calidad de la imagen a texto (OCR): genera las imágenes EN LA PRUEBA (con
 * `@napi-rs/canvas` y las fuentes del sistema; sin red) y mide el error por carácter (CER).
 *
 * Los datos de idioma no van en el repositorio (son 10–14 MB por idioma): la prueba los toma de la
 * carpeta de `WOLFCORE_OCR_TGZ` (los `.tgz` del registro de npm, los mismos que instala el
 * catálogo) y COMPRUEBA su SHA-512 contra la huella fijada en el catálogo antes de usarlos. Sin esa
 * variable la prueba de calidad se salta (solo local); nunca se descarga nada.
 */

// `@napi-rs/canvas` es binario nativo: se carga solo si está (lo trae pdfjs-dist).
type Lienzo = {
  width: number;
  height: number;
  getContext(t: '2d'): Ctx;
  encode(f: 'png'): Promise<Buffer>;
};
// Solo lo que se usa del contexto 2D (tipado laxo: el de napi-rs y el del DOM difieren).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Ctx = any;
type ModCanvas = { createCanvas(w: number, h: number): Lienzo };

let modCanvas: ModCanvas | null | undefined;
export async function canvasNativo(): Promise<ModCanvas | null> {
  if (modCanvas !== undefined) return modCanvas;
  try {
    modCanvas = (await import('@napi-rs/canvas')) as unknown as ModCanvas;
  } catch {
    modCanvas = null;
  }
  return modCanvas;
}

export interface CasoOcr {
  id: string;
  /** Grupo del informe: serial, español, inglés, enredado, terminal, tabla, qr. */
  grupo: 'serial' | 'espanol' | 'ingles' | 'enredado' | 'terminal' | 'tabla' | 'qr';
  descripcion: string;
  esperado: string;
  modo: 'texto' | 'codigo' | 'tabla' | 'linea';
  idiomas: string[];
  /** Solo para el modo código: el patrón que elegiría el usuario. */
  patron?: 'alfanumerico' | 'digitos' | 'letras';
  /** Códigos (QR / barras) que deben leerse además del texto. */
  codigos?: string[];
  png: Buffer;
  ancho: number;
  alto: number;
  rgba: Uint8ClampedArray;
}

const SERIAL = 'XK7Q-9M2P-0OIL-1B8Z';
const SERIAL_WIN = 'VK7JG-NPHTM-C97JM-9MPGT-3V66T';
const SERIAL_2 = 'B8S5-Z2O0-IL1I-G6Q9';

export const PARRAFO_ES =
  'El señor Muñoz pidió una canción de añoranza.\n' +
  '¿Qué opinión tenía el pingüino del árbol?\n' +
  'La configuración está en la página de ayuda.';
export const PARRAFO_EN =
  'The quick brown fox jumps over the lazy dog.\n' +
  'Please restart the service after editing the file.\n' +
  'Version 2.4.1 was released on March 15, 2026.';
export const TERMINAL =
  '$ npm run build -- --mode=prod\n' +
  'const x = {a: [1, 2], b: f(y)};\n' +
  'if (a <= b && c >= d) { return $env; }\n' +
  'user@host:~# echo "#42" > out.txt';
export const TABLA = [
  ['Producto', 'Cantidad', 'Precio'],
  ['Teclado', '12', '45.90'],
  ['Monitor', '3', '199.00'],
  ['Cable USB', '40', '4.25'],
];

interface OpcionesTexto {
  texto: string;
  fuente: string;
  px: number;
  fondo?: string | ((ctx: Ctx, w: number, h: number) => void);
  color?: string;
  margen?: number;
  grados?: number;
  interlineado?: number;
  ruido?: number;
}

function semilla(n: number): () => number {
  let s = n >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

async function dibujar(o: OpcionesTexto): Promise<{
  png: Buffer;
  ancho: number;
  alto: number;
  rgba: Uint8ClampedArray;
}> {
  const mod = (await canvasNativo())!;
  const medir = mod.createCanvas(10, 10).getContext('2d');
  medir.font = `${o.px}px "${o.fuente}"`;
  const lineas = o.texto.split('\n');
  const anchoTexto = Math.max(...lineas.map((l) => medir.measureText(l).width));
  const alto1 = Math.ceil(o.px * (o.interlineado ?? 1.45));
  const m = o.margen ?? Math.max(8, Math.round(o.px * 0.8));
  const ancho = Math.ceil(anchoTexto + m * 2);
  const alto = Math.ceil(alto1 * lineas.length + m * 2);
  const c = mod.createCanvas(ancho, alto);
  const ctx = c.getContext('2d');
  if (typeof o.fondo === 'function') o.fondo(ctx, ancho, alto);
  else {
    ctx.fillStyle = o.fondo ?? '#ffffff';
    ctx.fillRect(0, 0, ancho, alto);
  }
  ctx.save();
  if (o.grados) {
    ctx.translate(ancho / 2, alto / 2);
    ctx.rotate((o.grados * Math.PI) / 180);
    ctx.translate(-ancho / 2, -alto / 2);
  }
  ctx.font = `${o.px}px "${o.fuente}"`;
  ctx.fillStyle = o.color ?? '#000000';
  ctx.textBaseline = 'top';
  lineas.forEach((l, i) => ctx.fillText(l, m, m + i * alto1));
  ctx.restore();
  if (o.ruido) {
    const img = ctx.getImageData(0, 0, ancho, alto);
    const r = semilla(7);
    for (let i = 0; i < img.data.length; i += 4) {
      const d = (r() - 0.5) * 2 * o.ruido;
      for (let k = 0; k < 3; k++) img.data[i + k] = Math.max(0, Math.min(255, img.data[i + k] + d));
    }
    ctx.putImageData(img, 0, 0);
  }
  return terminar(c);
}

async function terminar(c: Lienzo): Promise<{
  png: Buffer;
  ancho: number;
  alto: number;
  rgba: Uint8ClampedArray;
}> {
  const ctx = c.getContext('2d');
  const img = ctx.getImageData(0, 0, c.width, c.height);
  return {
    png: await c.encode('png'),
    ancho: c.width,
    alto: c.height,
    rgba: new Uint8ClampedArray(img.data),
  };
}

/** Terminal con colores de resaltado sobre fondo oscuro. */
async function terminal(): Promise<Awaited<ReturnType<typeof dibujar>>> {
  const mod = (await canvasNativo())!;
  const px = 15;
  const lineas = TERMINAL.split('\n');
  const c = mod.createCanvas(520, 26 + lineas.length * 22);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1e1e1e';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.font = `${px}px "Consolas"`;
  ctx.textBaseline = 'top';
  const colores = ['#d4d4d4', '#9cdcfe', '#ce9178', '#4ec9b0'];
  lineas.forEach((l, i) => {
    let x = 12;
    // Cada «palabra» en un color distinto, como un resaltado de sintaxis.
    l.split(/(\s+)/).forEach((trozo, j) => {
      ctx.fillStyle = colores[j % colores.length];
      ctx.fillText(trozo, x, 13 + i * 22);
      x += ctx.measureText(trozo).width;
    });
  });
  return terminar(c);
}

async function tabla(): Promise<Awaited<ReturnType<typeof dibujar>>> {
  const mod = (await canvasNativo())!;
  const c = mod.createCanvas(420, 40 + TABLA.length * 30);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.textBaseline = 'top';
  const xs = [16, 170, 300];
  TABLA.forEach((fila, i) => {
    ctx.font = `${i === 0 ? 'bold ' : ''}16px "Segoe UI"`;
    ctx.fillStyle = '#111111';
    fila.forEach((celda, j) => ctx.fillText(celda, xs[j], 20 + i * 30));
    ctx.strokeStyle = '#cccccc';
    ctx.beginPath();
    ctx.moveTo(10, 44 + i * 30);
    ctx.lineTo(c.width - 10, 44 + i * 30);
    ctx.stroke();
  });
  return terminar(c);
}

/** EAN-13 dibujado a mano (tablas L/G/R del estándar). */
const EAN_L = [
  '0001101',
  '0011001',
  '0010011',
  '0111101',
  '0100011',
  '0110001',
  '0101111',
  '0111011',
  '0110111',
  '0001011',
];
const EAN_G = [
  '0100111',
  '0110011',
  '0011011',
  '0100001',
  '0011101',
  '0111001',
  '0000101',
  '0010001',
  '0001001',
  '0010111',
];
const EAN_R = [
  '1110010',
  '1100110',
  '1101100',
  '1000010',
  '1011100',
  '1001110',
  '1010000',
  '1000100',
  '1001000',
  '1110100',
];
const EAN_PARIDAD = [
  'LLLLLL',
  'LLGLGG',
  'LLGGLG',
  'LLGGGL',
  'LGLLGG',
  'LGGLLG',
  'LGGGLL',
  'LGLGLG',
  'LGLGGL',
  'LGGLGL',
];
export function modulosEan13(codigo: string): string {
  const d = codigo.split('').map(Number);
  let s = '101';
  const par = EAN_PARIDAD[d[0]!]!;
  for (let i = 1; i <= 6; i++) s += (par[i - 1] === 'L' ? EAN_L : EAN_G)[d[i]!];
  s += '01010';
  for (let i = 7; i <= 12; i++) s += EAN_R[d[i]!];
  return s + '101';
}

async function codigos(qr: string, ean: string): Promise<Awaited<ReturnType<typeof dibujar>>> {
  const mod = (await canvasNativo())!;
  const q = QRCode.create(qr, { errorCorrectionLevel: 'M' });
  const n = q.modules.size;
  const tam = 5;
  const c = mod.createCanvas(Math.max(n * tam + 80, 400), n * tam + 200);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#000000';
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++)
      if (q.modules.get(y, x)) ctx.fillRect(40 + x * tam, 40 + y * tam, tam, tam);
  const mods = modulosEan13(ean);
  const y0 = n * tam + 80;
  for (let i = 0; i < mods.length; i++) if (mods[i] === '1') ctx.fillRect(60 + i * 3, y0, 3, 90);
  return terminar(c);
}

/** Todos los casos del banco de pruebas. */
export async function casosOcr(): Promise<CasoOcr[]> {
  const casos: CasoOcr[] = [];
  const agregar = async (
    c: Omit<CasoOcr, 'png' | 'ancho' | 'alto' | 'rgba'>,
    img: Promise<Awaited<ReturnType<typeof dibujar>>>,
  ): Promise<void> => {
    casos.push({ ...c, ...(await img) });
  };
  // (a) seriales con confundibles, varias fuentes y tamaños (incluido 10–12 px).
  const seriales: [string, string, number, string][] = [
    ['serial-arial-28', 'Arial', 28, SERIAL],
    ['serial-consolas-16', 'Consolas', 16, SERIAL],
    ['serial-segoe-12', 'Segoe UI', 12, SERIAL],
    ['serial-verdana-11', 'Verdana', 11, SERIAL_2],
    ['serial-times-12', 'Times New Roman', 12, SERIAL_2],
    ['serial-calibri-10', 'Calibri', 10, SERIAL_WIN],
    ['serial-courier-14', 'Courier New', 14, SERIAL_WIN],
  ];
  for (const [id, fuente, px, s] of seriales) {
    await agregar(
      {
        id,
        grupo: 'serial',
        descripcion: `${s} en ${fuente} ${px} px`,
        esperado: s,
        modo: 'codigo',
        patron: 'alfanumerico',
        idiomas: ['eng'],
      },
      dibujar({ texto: s, fuente, px }),
    );
  }
  // (b) párrafos.
  await agregar(
    {
      id: 'parrafo-es',
      grupo: 'espanol',
      descripcion: 'Párrafo en español (tildes, ñ, ¿?) Segoe UI 16 px',
      esperado: PARRAFO_ES,
      modo: 'texto',
      idiomas: ['spa'],
    },
    dibujar({ texto: PARRAFO_ES, fuente: 'Segoe UI', px: 16 }),
  );
  await agregar(
    {
      id: 'parrafo-es-12',
      grupo: 'espanol',
      descripcion: 'Párrafo en español Georgia 12 px',
      esperado: PARRAFO_ES,
      modo: 'texto',
      idiomas: ['spa'],
    },
    dibujar({ texto: PARRAFO_ES, fuente: 'Georgia', px: 12 }),
  );
  await agregar(
    {
      id: 'parrafo-en',
      grupo: 'ingles',
      descripcion: 'Párrafo en inglés Calibri 15 px',
      esperado: PARRAFO_EN,
      modo: 'texto',
      idiomas: ['eng'],
    },
    dibujar({ texto: PARRAFO_EN, fuente: 'Calibri', px: 15 }),
  );
  await agregar(
    {
      id: 'mixto-spa-eng',
      grupo: 'ingles',
      descripcion: 'Español + inglés a la vez (spa+eng) Arial 14 px',
      esperado: `${PARRAFO_ES.split('\n')[0]}\n${PARRAFO_EN.split('\n')[1]}`,
      modo: 'texto',
      idiomas: ['spa', 'eng'],
    },
    dibujar({
      texto: `${PARRAFO_ES.split('\n')[0]}\n${PARRAFO_EN.split('\n')[1]}`,
      fuente: 'Arial',
      px: 14,
    }),
  );
  // (c) enredado.
  await agregar(
    {
      id: 'bajo-contraste',
      grupo: 'enredado',
      descripcion: 'Gris #8a8a8a sobre #b4b4b4 (bajo contraste)',
      esperado: PARRAFO_EN,
      modo: 'texto',
      idiomas: ['eng'],
    },
    dibujar({ texto: PARRAFO_EN, fuente: 'Segoe UI', px: 15, fondo: '#b4b4b4', color: '#8a8a8a' }),
  );
  await agregar(
    {
      id: 'ruido-degradado',
      grupo: 'enredado',
      descripcion: 'Fondo con degradado y ruido',
      esperado: PARRAFO_ES,
      modo: 'texto',
      idiomas: ['spa'],
    },
    dibujar({
      texto: PARRAFO_ES,
      fuente: 'Arial',
      px: 15,
      ruido: 45,
      fondo: (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(1, '#8c9aa8');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      },
      color: '#202020',
    }),
  );
  await agregar(
    {
      id: 'claro-sobre-oscuro',
      grupo: 'enredado',
      descripcion: 'Texto claro sobre fondo oscuro (modo oscuro)',
      esperado: PARRAFO_EN,
      modo: 'texto',
      idiomas: ['eng'],
    },
    dibujar({ texto: PARRAFO_EN, fuente: 'Segoe UI', px: 13, fondo: '#202124', color: '#e8eaed' }),
  );
  await agregar(
    {
      id: 'girado-4',
      grupo: 'enredado',
      descripcion: 'Girado 4° (Arial 16 px)',
      esperado: PARRAFO_ES,
      modo: 'texto',
      idiomas: ['spa'],
    },
    dibujar({ texto: PARRAFO_ES, fuente: 'Arial', px: 16, grados: 4, margen: 40 }),
  );
  await agregar(
    {
      id: 'girado-menos-5-serial',
      grupo: 'enredado',
      descripcion: 'Serial girado −5° con ruido',
      esperado: SERIAL,
      modo: 'codigo',
      patron: 'alfanumerico',
      idiomas: ['eng'],
    },
    dibujar({ texto: SERIAL, fuente: 'Consolas', px: 20, grados: -5, margen: 30, ruido: 30 }),
  );
  // (c) terminal / código.
  await agregar(
    {
      id: 'terminal',
      grupo: 'terminal',
      descripcion: 'Captura de terminal con símbolos {}[]();:=<>$#@',
      esperado: TERMINAL,
      modo: 'texto',
      idiomas: ['eng'],
    },
    terminal(),
  );
  // (d) tabla.
  await agregar(
    {
      id: 'tabla',
      grupo: 'tabla',
      descripcion: 'Tabla de 3 columnas',
      esperado: TABLA.map((f) => f.join(' ')).join('\n'),
      modo: 'tabla',
      idiomas: ['spa'],
    },
    tabla(),
  );
  // (e) QR + EAN-13.
  await agregar(
    {
      id: 'qr-ean',
      grupo: 'qr',
      descripcion: 'Código QR (URL) y código de barras EAN-13',
      esperado: '',
      modo: 'texto',
      idiomas: ['eng'],
      codigos: ['https://example.com/ocr?id=42', '7501031311309'],
    },
    codigos('https://example.com/ocr?id=42', '7501031311309'),
  );
  return casos;
}

/** Distancia de edición (Levenshtein). */
export function distancia(a: string, b: string): number {
  const x = [...a];
  const y = [...b];
  let prev = Array.from({ length: y.length + 1 }, (_, i) => i);
  for (let i = 1; i <= x.length; i++) {
    const cur = [i];
    for (let j = 1; j <= y.length; j++) {
      cur[j] = Math.min(
        prev[j]! + 1,
        cur[j - 1]! + 1,
        prev[j - 1]! + (x[i - 1] === y[j - 1] ? 0 : 1),
      );
    }
    prev = cur;
  }
  return prev[y.length]!;
}

/** Espacios unificados por línea y sin líneas vacías: el CER mide caracteres, no maquetación. */
export const normalizar = (t: string): string =>
  t
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter((l) => l !== '')
    .join('\n');

/** Error por carácter, de 0 a 1 (puede pasar de 1 si sobra mucho texto). */
export function cer(esperado: string, leido: string): number {
  const e = normalizar(esperado);
  if (e.length === 0) return 0;
  return distancia(e, normalizar(leido)) / e.length;
}

/** Lee un `.tgz` de npm y devuelve el archivo pedido (tar mínimo, sin dependencias). */
function extraerDeTgz(tgz: Buffer, ruta: string): Buffer | null {
  const tar = gunzipSync(tgz);
  let p = 0;
  while (p + 512 <= tar.length) {
    const nombre = tar
      .subarray(p, p + 100)
      .toString('utf8')
      .replace(/\0.*$/s, '');
    if (nombre === '') break;
    const prefijo = tar
      .subarray(p + 345, p + 500)
      .toString('utf8')
      .replace(/\0.*$/s, '');
    const tam =
      parseInt(
        tar
          .subarray(p + 124, p + 136)
          .toString('utf8')
          .replace(/\0.*$/s, '')
          .trim(),
        8,
      ) || 0;
    const completo = prefijo ? `${prefijo}/${nombre}` : nombre;
    if (completo === ruta) return Buffer.from(tar.subarray(p + 512, p + 512 + tam));
    p += 512 + Math.ceil(tam / 512) * 512;
  }
  return null;
}

/**
 * Los `.traineddata.gz` de los idiomas pedidos, desde la carpeta de `WOLFCORE_OCR_TGZ`, con el
 * SHA-512 del `.tgz` comprobado contra la huella del catálogo. null si no hay carpeta (se salta).
 */
export function datosIdiomaVerificados(idiomas: string[]): Map<string, Buffer> | null {
  const carpeta = process.env['WOLFCORE_OCR_TGZ'];
  if (!carpeta) return null;
  const r = new Map<string, Buffer>();
  for (const i of idiomas) {
    const ficha = IDIOMAS_OCR.find((x) => x.idioma === i);
    if (!ficha) throw new Error(`idioma sin huella en el catálogo: ${i}`);
    const archivo = [`${i}-1.0.0.tgz`, `${i}.tgz`]
      .map((n) => path.join(carpeta, n))
      .find((p) => existsSync(p));
    if (!archivo) throw new Error(`falta ${i}.tgz en ${carpeta}`);
    const tgz = readFileSync(archivo);
    const huella = createHash('sha512').update(tgz).digest('hex');
    if (huella !== ficha.sha512) throw new Error(`huella SHA-512 distinta en ${archivo}`);
    const gz = extraerDeTgz(tgz, `package/4.0.0_best_int/${i}.traineddata.gz`);
    if (!gz) throw new Error(`el paquete ${archivo} no trae 4.0.0_best_int/${i}.traineddata.gz`);
    r.set(i, gz);
  }
  return r;
}
