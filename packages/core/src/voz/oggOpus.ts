/**
 * Notas de voz de Telegram (OGG con Opus) ↔ PCM, sin ffmpeg ni programas externos.
 *
 * - El contenedor OGG se lee y se escribe aquí mismo (páginas, segmentos y su CRC): es un formato
 *   sencillo y así no hace falta ninguna dependencia más.
 * - El códec Opus es la libopus oficial (BSD-3) compilada a WebAssembly por `opusscript`
 *   (MIT, versión fija en `package.json`): corre dentro del proceso, sin red ni archivos.
 * - Todo está acotado ANTES de decodificar: tamaño del archivo, número de páginas y de paquetes,
 *   tamaño de cada paquete y duración total. Un archivo mal formado da `voz.audio_invalido` y uno
 *   demasiado largo `voz.audio_largo`; nunca un error con su contenido.
 * - El audio no se guarda ni se anota en ningún sitio: entra y sale en memoria.
 *
 * Opus decodifica directamente a 16 kHz (lo que necesita whisper.cpp) y, con un solo canal de
 * salida, mezcla él mismo una nota estéreo. Para codificar se remuestrea a 48 kHz (la frecuencia
 * nativa de Opus y la que Telegram espera en `sendVoice`).
 */
import OpusScript from 'opusscript';
import { ErrorWolf } from '../errores';

/** Frecuencia del PCM que se entrega a whisper.cpp. */
export const HZ_TRANSCRIPCION = 16_000;
/** Frecuencia a la que se codifica una respuesta con voz. */
const HZ_OPUS = 48_000;
/** 20 ms por trama al codificar (960 muestras a 48 kHz). */
const MUESTRAS_TRAMA = 960;
/** Retardo del codificador que el reproductor descarta (muestras a 48 kHz, lo usual en libopus). */
const PRE_SKIP = 312;
/** Tope de un paquete de Opus que se acepta (el búfer de entrada de `opusscript`). */
const MAX_PAQUETE = 3828;
/** Tope de páginas OGG que se leen (una nota de 5 min ocupa unas 300). */
const MAX_PAGINAS = 20_000;
/**
 * Tope de paquetes por segundo de nota: Telegram graba tramas de 20 ms (50 por segundo); se admite
 * el doble (tramas de 10 ms). Tope absoluto aparte, sea cual sea la duración pedida.
 */
const PAQUETES_POR_SEGUNDO = 100;
const MAX_PAQUETES = 40_000;
/** Cada cuántos paquetes se cede el hilo: el proceso principal no se congela con una nota larga. */
const CEDER_CADA = 50;

const invalido = (): ErrorWolf => new ErrorWolf('voz.audio_invalido', 'El audio no es válido.');

// ---------- CRC de OGG (polinomio 0x04C11DB7, sin reflejar, valor inicial 0) ----------

const TABLA_CRC = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let r = i << 24;
    for (let j = 0; j < 8; j++) r = r & 0x80000000 ? (r << 1) ^ 0x04c11db7 : r << 1;
    t[i] = r >>> 0;
  }
  return t;
})();

export function crcOgg(b: Uint8Array): number {
  let crc = 0;
  for (let i = 0; i < b.length; i++) {
    crc = ((crc << 8) ^ TABLA_CRC[((crc >>> 24) ^ b[i]!) & 0xff]!) >>> 0;
  }
  return crc >>> 0;
}

// ---------- lectura del contenedor ----------

interface CabeceraOpus {
  canales: number;
  preSkip: number;
}

/**
 * Los paquetes del PRIMER flujo lógico de un OGG (el de Opus), con la cabecera `OpusHead`. Se
 * comprueban la firma, la versión y el CRC de cada página; los flujos de otro número de serie se
 * ignoran.
 */
export function paquetesOgg(
  b: Uint8Array,
  maxPaquetes = MAX_PAQUETES,
): { cabecera: CabeceraOpus; paquetes: Uint8Array[] } {
  // Las dos cabeceras (OpusHead y OpusTags) son paquetes también.
  const tope = Math.min(maxPaquetes, MAX_PAQUETES) + 2;
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let pos = 0;
  let serie: number | null = null;
  let paginas = 0;
  const paquetes: Uint8Array[] = [];
  let trozos: Uint8Array[] = [];
  let largoActual = 0;
  while (pos < b.length) {
    if (++paginas > MAX_PAGINAS) throw invalido();
    if (pos + 27 > b.length) throw invalido();
    if (b[pos] !== 0x4f || b[pos + 1] !== 0x67 || b[pos + 2] !== 0x67 || b[pos + 3] !== 0x53) {
      throw invalido();
    }
    if (b[pos + 4] !== 0) throw invalido();
    const numSerie = v.getUint32(pos + 14, true);
    const crc = v.getUint32(pos + 22, true);
    const nSeg = b[pos + 26]!;
    if (pos + 27 + nSeg > b.length) throw invalido();
    const tabla = b.subarray(pos + 27, pos + 27 + nSeg);
    let cuerpo = 0;
    for (const s of tabla) cuerpo += s;
    const fin = pos + 27 + nSeg + cuerpo;
    if (fin > b.length) throw invalido();
    // El CRC se calcula con su propio campo a cero.
    const pagina = b.slice(pos, fin);
    pagina[22] = pagina[23] = pagina[24] = pagina[25] = 0;
    if (crcOgg(pagina) !== crc) throw invalido();
    if (serie === null) serie = numSerie;
    if (numSerie === serie) {
      let p = pos + 27 + nSeg;
      for (const s of tabla) {
        trozos.push(b.subarray(p, p + s));
        largoActual += s;
        if (largoActual > MAX_PAQUETE * 4) throw invalido();
        p += s;
        // Un segmento de menos de 255 bytes cierra el paquete.
        if (s < 255) {
          if (paquetes.length >= tope) throw invalido();
          const paquete = new Uint8Array(largoActual);
          let o = 0;
          for (const t of trozos) {
            paquete.set(t, o);
            o += t.length;
          }
          paquetes.push(paquete);
          trozos = [];
          largoActual = 0;
        }
      }
    }
    pos = fin;
  }
  const cab = paquetes[0];
  if (
    !cab ||
    cab.length < 19 ||
    String.fromCharCode(...cab.subarray(0, 8)) !== 'OpusHead' ||
    (cab[8]! & 0xf0) !== 0
  ) {
    throw invalido();
  }
  const canales = cab[9]!;
  // Familia de mapeo 0 (mono o estéreo): lo único que graba Telegram.
  if (canales < 1 || canales > 2 || cab[18] !== 0) throw invalido();
  const preSkip = cab[10]! | (cab[11]! << 8);
  const tags = paquetes[1];
  if (!tags || String.fromCharCode(...tags.subarray(0, 8)) !== 'OpusTags') throw invalido();
  return { cabecera: { canales, preSkip }, paquetes: paquetes.slice(2) };
}

/** Duración (en muestras de 48 kHz) que declara el primer byte (TOC) de un paquete de Opus. */
export function muestrasPaquete(p: Uint8Array): number {
  if (p.length < 1) return 0;
  const toc = p[0]!;
  const config = toc >> 3;
  const trama =
    config < 12
      ? [480, 960, 1920, 2880][config & 3]!
      : config < 16
        ? [480, 960][config & 1]!
        : [120, 240, 480, 960][config & 3]!;
  const c = toc & 3;
  let n: number;
  if (c === 0) n = 1;
  else if (c === 1 || c === 2) n = 2;
  else {
    if (p.length < 2) return 0;
    n = p[1]! & 0x3f;
  }
  return trama * n;
}

const ceder = (): Promise<void> => new Promise((r) => setImmediate(r));

/**
 * Decodifica una nota OGG/Opus a PCM mono de 16 bits a 16 kHz. La duración se mide con las
 * cabeceras de los paquetes ANTES de decodificar: más de `maxSegundos` da `voz.audio_largo`.
 */
export async function decodificarOggOpus(
  b: Uint8Array,
  o: { maxSegundos: number; senal?: AbortSignal },
): Promise<Int16Array> {
  if (!(b instanceof Uint8Array) || b.length < 47) throw invalido();
  const maxPaquetes = Math.ceil((Math.max(0, o.maxSegundos) + 1) * PAQUETES_POR_SEGUNDO);
  const { cabecera, paquetes } = paquetesOgg(b, maxPaquetes);
  let total48 = 0;
  for (const p of paquetes) {
    if (p.length === 0 || p.length > MAX_PAQUETE) throw invalido();
    // Un paquete sin muestras (TOC código 3 con 0 tramas) no es audio: solo infla la lista.
    const m = muestrasPaquete(p);
    if (m === 0) throw invalido();
    total48 += m;
  }
  if (total48 - cabecera.preSkip > (o.maxSegundos + 1) * HZ_OPUS) {
    throw new ErrorWolf('voz.audio_largo', 'El audio es demasiado largo.', {
      segundos: o.maxSegundos,
    });
  }
  const factor = HZ_OPUS / HZ_TRANSCRIPCION;
  const salida = new Int16Array(Math.ceil(total48 / factor) + 1);
  let n = 0;
  const dec = new OpusScript(HZ_TRANSCRIPCION, 1);
  try {
    for (let i = 0; i < paquetes.length; i++) {
      if (o.senal?.aborted) {
        throw new ErrorWolf('herramientas.transcripcion_cancelada', 'Cancelado.');
      }
      if (i > 0 && i % CEDER_CADA === 0) await ceder();
      let pcm: Buffer;
      try {
        pcm = dec.decode(Buffer.from(paquetes[i]!));
      } catch {
        throw invalido();
      }
      const muestras = new Int16Array(pcm.buffer, pcm.byteOffset, pcm.byteLength >> 1);
      const cabe = Math.min(muestras.length, salida.length - n);
      salida.set(muestras.subarray(0, cabe), n);
      n += cabe;
    }
  } finally {
    dec.delete();
  }
  const salto = Math.min(n, Math.round(cabecera.preSkip / factor));
  return salida.slice(salto, n);
}

// ---------- WAV ----------

/** WAV PCM de 16 bits mono con la cabecera estándar de 44 bytes. */
export function wavDePcm(pcm: Int16Array, hz: number): Uint8Array {
  const datos = pcm.length * 2;
  const b = new Uint8Array(44 + datos);
  const v = new DataView(b.buffer);
  const escribir = (o: number, s: string): void => {
    for (let i = 0; i < s.length; i++) b[o + i] = s.charCodeAt(i);
  };
  escribir(0, 'RIFF');
  v.setUint32(4, 36 + datos, true);
  escribir(8, 'WAVE');
  escribir(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, hz, true);
  v.setUint32(28, hz * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  escribir(36, 'data');
  v.setUint32(40, datos, true);
  for (let i = 0; i < pcm.length; i++) v.setInt16(44 + i * 2, pcm[i]!, true);
  return b;
}

/**
 * Las muestras de un WAV PCM de 16 bits (mono o estéreo, que se mezcla) y su frecuencia. Busca el
 * fragmento `data` (sherpa-onnx puede escribir otros antes); null si no es un WAV así.
 */
export function pcmDeWav(b: Uint8Array): { pcm: Int16Array; hz: number } | null {
  if (b.length < 44) return null;
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const tag = (o: number): string => String.fromCharCode(...b.subarray(o, o + 4));
  if (tag(0) !== 'RIFF' || tag(8) !== 'WAVE') return null;
  let pos = 12;
  let canales = 0;
  let hz = 0;
  let bits = 0;
  while (pos + 8 <= b.length) {
    const id = tag(pos);
    const largo = v.getUint32(pos + 4, true);
    const cuerpo = pos + 8;
    if (id === 'fmt ' && largo >= 16 && cuerpo + 16 <= b.length) {
      if (v.getUint16(cuerpo, true) !== 1) return null;
      canales = v.getUint16(cuerpo + 2, true);
      hz = v.getUint32(cuerpo + 4, true);
      bits = v.getUint16(cuerpo + 14, true);
    } else if (id === 'data') {
      if (bits !== 16 || canales < 1 || canales > 2 || hz < 8000 || hz > 96_000) return null;
      const fin = Math.min(b.length, cuerpo + largo);
      const cuadros = Math.floor((fin - cuerpo) / (2 * canales));
      const pcm = new Int16Array(cuadros);
      for (let i = 0; i < cuadros; i++) {
        let s = 0;
        for (let c = 0; c < canales; c++) s += v.getInt16(cuerpo + (i * canales + c) * 2, true);
        pcm[i] = Math.round(s / canales);
      }
      return { pcm, hz };
    }
    pos = cuerpo + largo + (largo & 1);
  }
  return null;
}

/** Remuestreo lineal (suficiente para la voz). */
export function remuestrear(pcm: Int16Array, de: number, a: number): Int16Array {
  if (de === a || pcm.length === 0) return pcm;
  const n = Math.max(1, Math.round((pcm.length * a) / de));
  const r = new Int16Array(n);
  const paso = de / a;
  for (let i = 0; i < n; i++) {
    const x = i * paso;
    const j = Math.floor(x);
    const f = x - j;
    const s0 = pcm[Math.min(j, pcm.length - 1)]!;
    const s1 = pcm[Math.min(j + 1, pcm.length - 1)]!;
    r[i] = Math.round(s0 + (s1 - s0) * f);
  }
  return r;
}

// ---------- escritura del contenedor ----------

class EscritorOgg {
  private readonly paginas: Uint8Array[] = [];
  private secuencia = 0;
  constructor(private readonly serie: number) {}

  /** Una página con UN paquete completo (los de voz caben de sobra en 255 segmentos). */
  pagina(paquete: Uint8Array, granulo: bigint, tipo: number): void {
    const segmentos: number[] = [];
    let resto = paquete.length;
    while (resto >= 255) {
      segmentos.push(255);
      resto -= 255;
    }
    segmentos.push(resto);
    if (segmentos.length > 255) throw invalido();
    const p = new Uint8Array(27 + segmentos.length + paquete.length);
    const v = new DataView(p.buffer);
    p.set([0x4f, 0x67, 0x67, 0x53], 0);
    p[4] = 0;
    p[5] = tipo;
    v.setBigUint64(6, granulo, true);
    v.setUint32(14, this.serie, true);
    v.setUint32(18, this.secuencia++, true);
    p[26] = segmentos.length;
    p.set(segmentos, 27);
    p.set(paquete, 27 + segmentos.length);
    v.setUint32(22, crcOgg(p), true);
    this.paginas.push(p);
  }

  bytes(): Uint8Array {
    const total = this.paginas.reduce((s, p) => s + p.length, 0);
    const r = new Uint8Array(total);
    let o = 0;
    for (const p of this.paginas) {
      r.set(p, o);
      o += p.length;
    }
    return r;
  }
}

/**
 * Codifica PCM mono de 16 bits en una nota OGG/Opus (la que Telegram reproduce con `sendVoice`):
 * remuestreo a 48 kHz, tramas de 20 ms a 32 kbit/s. Devuelve los bytes y la duración (s).
 */
export async function codificarOggOpus(
  pcm: Int16Array,
  hz: number,
  /** `alta`: para guardar un audio editado (96 kbit/s); sin ella, la de una nota de voz. */
  o: { senal?: AbortSignal; calidad?: 'nota' | 'alta' } = {},
): Promise<{ ogg: Uint8Array; segundos: number }> {
  const muestras = remuestrear(pcm, hz, HZ_OPUS);
  const serie = (Math.random() * 0xffffffff) >>> 0;
  const w = new EscritorOgg(serie);
  const cab = new Uint8Array(19);
  const vc = new DataView(cab.buffer);
  cab.set(new TextEncoder().encode('OpusHead'), 0);
  cab[8] = 1;
  cab[9] = 1;
  vc.setUint16(10, PRE_SKIP, true);
  vc.setUint32(12, HZ_OPUS, true);
  vc.setInt16(16, 0, true);
  cab[18] = 0;
  w.pagina(cab, 0n, 0x02);
  const vendedor = new TextEncoder().encode('WolfCore Dev');
  const tags = new Uint8Array(8 + 4 + vendedor.length + 4);
  const vt = new DataView(tags.buffer);
  tags.set(new TextEncoder().encode('OpusTags'), 0);
  vt.setUint32(8, vendedor.length, true);
  tags.set(vendedor, 12);
  vt.setUint32(12 + vendedor.length, 0, true);
  w.pagina(tags, 0n, 0);

  const alta = o.calidad === 'alta';
  const enc = new OpusScript(
    HZ_OPUS,
    1,
    alta ? OpusScript.Application.AUDIO : OpusScript.Application.VOIP,
  );
  try {
    enc.setBitrate(alta ? 96_000 : 32_000);
    const tramas = Math.max(1, Math.ceil((muestras.length + PRE_SKIP) / MUESTRAS_TRAMA));
    const trama = new Int16Array(MUESTRAS_TRAMA);
    for (let i = 0; i < tramas; i++) {
      if (o.senal?.aborted) throw new ErrorWolf('herramientas.voz_cancelada', 'Cancelado.');
      if (i > 0 && i % CEDER_CADA === 0) await ceder();
      trama.fill(0);
      const desde = i * MUESTRAS_TRAMA;
      if (desde < muestras.length) {
        trama.set(muestras.subarray(desde, Math.min(muestras.length, desde + MUESTRAS_TRAMA)));
      }
      const paquete = enc.encode(
        Buffer.from(trama.buffer, trama.byteOffset, trama.byteLength),
        MUESTRAS_TRAMA,
      );
      const ultima = i === tramas - 1;
      // El gránulo de la última página marca el final exacto: el reproductor recorta el relleno.
      const granulo = ultima
        ? BigInt(muestras.length + PRE_SKIP)
        : BigInt((i + 1) * MUESTRAS_TRAMA);
      w.pagina(new Uint8Array(paquete), granulo, ultima ? 0x04 : 0);
    }
  } finally {
    enc.delete();
  }
  return { ogg: w.bytes(), segundos: muestras.length / HZ_OPUS };
}
