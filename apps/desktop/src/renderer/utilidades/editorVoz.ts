/**
 * Edición de una grabación de voz (Herramientas → Grabador de voz), sin pantalla ni red: cortes,
 * fundidos, volumen, limpieza de ruido y la cadena del ecualizador. Trabaja con muestras mono en
 * [-1, 1]; cada operación devuelve muestras nuevas, así deshacer es volver a las anteriores.
 */

/** Frecuencia de trabajo: la de estudio y la nativa de Opus. */
export const HZ_VOZ = 48_000;
/** Tope de una grabación: en memoria y como WAV ocupa unos 115 MB. */
export const MAX_SEGUNDOS_VOZ = 20 * 60;

export interface Tramo {
  desde: number;
  hasta: number;
}

/** Muestras enteras y en orden dentro del audio; `null` si no queda nada seleccionado. */
export function tramoValido(largo: number, t: Tramo): Tramo | null {
  const limitar = (v: number): number => Math.max(0, Math.min(largo, Math.round(v)));
  const desde = limitar(Math.min(t.desde, t.hasta));
  const hasta = limitar(Math.max(t.desde, t.hasta));
  return hasta > desde ? { desde, hasta } : null;
}

/** Empalme de 5 ms: cortar en seco deja un chasquido. */
const empalme = (hz: number): number => Math.round(hz * 0.005);

/** Quita el tramo y une los dos lados con un cruce breve. */
export function quitarTramo(m: Float32Array, t: Tramo, hz = HZ_VOZ): Float32Array {
  const v = tramoValido(m.length, t);
  if (!v) return m;
  const cruce = Math.min(empalme(hz), v.desde, m.length - v.hasta);
  const salida = new Float32Array(v.desde + (m.length - v.hasta) - cruce);
  salida.set(m.subarray(0, v.desde));
  const inicio = v.desde - cruce;
  for (let i = 0; i < cruce; i++) {
    const k = (i + 1) / (cruce + 1);
    salida[inicio + i] = (m[inicio + i] ?? 0) * (1 - k) + (m[v.hasta + i] ?? 0) * k;
  }
  salida.set(m.subarray(v.hasta + cruce), v.desde);
  return salida;
}

/** Deja solo el tramo, con los bordes suavizados. */
export function conservarTramo(m: Float32Array, t: Tramo, hz = HZ_VOZ): Float32Array {
  const v = tramoValido(m.length, t);
  if (!v) return m;
  const salida = m.slice(v.desde, v.hasta);
  const n = Math.min(empalme(hz), Math.floor(salida.length / 2));
  for (let i = 0; i < n; i++) {
    const k = i / n;
    if (v.desde > 0) salida[i]! *= k;
    if (v.hasta < m.length) salida[salida.length - 1 - i]! *= k;
  }
  return salida;
}

/** Aplica al tramo una ganancia que depende de su avance (0 a 1). */
function ganar(m: Float32Array, t: Tramo, g: (avance: number) => number): Float32Array {
  const v = tramoValido(m.length, t);
  if (!v) return m;
  const salida = m.slice();
  const n = v.hasta - v.desde;
  for (let i = 0; i < n; i++) salida[v.desde + i]! *= g(n === 1 ? 1 : i / (n - 1));
  return salida;
}

export const silenciar = (m: Float32Array, t: Tramo, hz = HZ_VOZ): Float32Array => {
  const v = tramoValido(m.length, t);
  if (!v) return m;
  // Los bordes bajan y suben en 5 ms (o en la mitad del tramo, si es más corto).
  const borde = Math.min(0.5, empalme(hz) / (v.hasta - v.desde));
  return ganar(m, v, (x) => Math.max(0, 1 - x / borde, 1 - (1 - x) / borde));
};

/** Subida (`entrada`) o bajada suave del volumen a lo largo del tramo. */
export const fundido = (m: Float32Array, t: Tramo, entrada: boolean): Float32Array =>
  ganar(m, t, (x) => Math.sin(((entrada ? x : 1 - x) * Math.PI) / 2));

export function picoDe(m: Float32Array): number {
  let pico = 0;
  for (const x of m) {
    const a = x < 0 ? -x : x;
    if (a > pico) pico = a;
  }
  return pico;
}

/** Sube (o baja) todo hasta que el punto más alto quede en −1 dB. El silencio se deja igual. */
export function normalizar(m: Float32Array, objetivoDb = -1): Float32Array {
  const pico = picoDe(m);
  if (pico < 1e-4) return m;
  const g = 10 ** (objetivoDb / 20) / pico;
  return m.map((x) => x * g);
}

/** Mínimo y máximo de cada columna de la onda (parejas seguidas), para dibujarla. */
export function ondaPorColumnas(m: Float32Array, columnas: number): Float32Array {
  const salida = new Float32Array(columnas * 2);
  for (let c = 0; c < columnas; c++) {
    const a = Math.floor((c * m.length) / columnas);
    const b = Math.max(a + 1, Math.floor(((c + 1) * m.length) / columnas));
    let min = 0;
    let max = 0;
    for (let i = a; i < b && i < m.length; i++) {
      const x = m[i]!;
      if (x < min) min = x;
      else if (x > max) max = x;
    }
    salida[c * 2] = min;
    salida[c * 2 + 1] = max;
  }
  return salida;
}

// ---------- ruido de fondo (puerta espectral) ----------

const N_FFT = 2048;
const SALTO = N_FFT / 2;

/** FFT compleja en su sitio (base 2). `inversa` sin normalizar. */
export function fft(re: Float64Array, im: Float64Array, inversa = false): void {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j]!, re[i]!];
      [im[i], im[j]] = [im[j]!, im[i]!];
    }
  }
  for (let largo = 2; largo <= n; largo <<= 1) {
    const angulo = ((inversa ? 2 : -2) * Math.PI) / largo;
    const pasoRe = Math.cos(angulo);
    const pasoIm = Math.sin(angulo);
    const medio = largo >> 1;
    for (let i = 0; i < n; i += largo) {
      let wr = 1;
      let wi = 0;
      for (let k = 0; k < medio; k++) {
        const a = i + k;
        const b = a + medio;
        const xr = re[b]! * wr - im[b]! * wi;
        const xi = re[b]! * wi + im[b]! * wr;
        re[b] = re[a]! - xr;
        im[b] = im[a]! - xi;
        re[a]! += xr;
        im[a]! += xi;
        const t = wr * pasoRe - wi * pasoIm;
        wi = wr * pasoIm + wi * pasoRe;
        wr = t;
      }
    }
  }
}

const VENTANA = Float64Array.from({ length: N_FFT }, (_, i) => Math.sin((Math.PI * i) / N_FFT));

/** Cada cuántas ventanas se cede el hilo: la pantalla no se congela con una grabación larga. */
const CEDER_CADA = 200;
const ceder = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

/**
 * Baja el ruido constante (ventilador, zumbido, aire): aprende cómo suena en los momentos más
 * callados y lo atenúa en cada frecuencia donde la voz no lo supera. Todo en este equipo.
 */
export async function reducirRuido(
  m: Float32Array,
  alAvanzar?: (fraccion: number) => void,
): Promise<Float32Array> {
  if (m.length < N_FFT * 8) return m;
  // Media ventana de margen a cada lado: los extremos también quedan cubiertos dos veces.
  const tramas = Math.ceil((m.length + SALTO) / SALTO);
  const muestra = (i: number): number => (i >= 0 && i < m.length ? m[i]! : 0);
  const energias: { trama: number; e: number }[] = [];
  for (let f = 0; f < tramas; f++) {
    const base = f * SALTO - SALTO;
    if (base < 0 || base + N_FFT > m.length) continue;
    let e = 0;
    for (let i = 0; i < N_FFT; i += 4) e += m[base + i]! ** 2;
    // El silencio digital no enseña nada del ruido real.
    if (e > 1e-9) energias.push({ trama: f, e });
  }
  if (energias.length < 10) return m;
  energias.sort((a, b) => a.e - b.e);
  const callados = energias.slice(0, Math.min(400, Math.max(8, Math.floor(energias.length / 10))));

  const re = new Float64Array(N_FFT);
  const im = new Float64Array(N_FFT);
  const cargar = (f: number): void => {
    const base = f * SALTO - SALTO;
    for (let i = 0; i < N_FFT; i++) re[i] = muestra(base + i) * VENTANA[i]!;
    im.fill(0);
    fft(re, im);
  };
  const bins = N_FFT / 2 + 1;
  const ruido = new Float64Array(bins);
  for (const { trama } of callados) {
    cargar(trama);
    for (let k = 0; k < bins; k++) ruido[k]! += (re[k]! ** 2 + im[k]! ** 2) / callados.length;
  }

  const salida = new Float32Array(m.length);
  const previa = new Float64Array(bins).fill(1);
  const PISO = 10 ** (-18 / 20);
  for (let f = 0; f < tramas; f++) {
    cargar(f);
    for (let k = 0; k < bins; k++) {
      const p = re[k]! ** 2 + im[k]! ** 2;
      const g = Math.max(PISO, p > 0 ? Math.sqrt(Math.max(0, 1 - (4 * ruido[k]!) / p)) : PISO);
      // Abre enseguida con la voz y cierra poco a poco: sin los pitidos de una puerta brusca.
      previa[k] = g > previa[k]! ? g : previa[k]! * 0.7 + g * 0.3;
    }
    for (let k = 0; k < bins; k++) {
      const g = previa[k]!;
      re[k]! *= g;
      im[k]! *= g;
      if (k > 0 && k < N_FFT / 2) {
        re[N_FFT - k]! *= g;
        im[N_FFT - k]! *= g;
      }
    }
    fft(re, im, true);
    const base = f * SALTO - SALTO;
    for (let i = 0; i < N_FFT; i++) {
      const j = base + i;
      if (j >= 0 && j < m.length) salida[j]! += (re[i]! / N_FFT) * VENTANA[i]!;
    }
    if (f % CEDER_CADA === 0) {
      alAvanzar?.(f / tramas);
      await ceder();
    }
  }
  return salida;
}

// ---------- ecualizador ----------

/** Bandas pensadas para la voz, de grave a agudo. */
export const BANDAS_VOZ = [
  { hz: 100, tipo: 'lowshelf' },
  { hz: 250, tipo: 'peaking' },
  { hz: 800, tipo: 'peaking' },
  { hz: 2500, tipo: 'peaking' },
  { hz: 6000, tipo: 'peaking' },
  { hz: 11_000, tipo: 'highshelf' },
] as const satisfies readonly { hz: number; tipo: BiquadFilterType }[];
export const MAX_DB_BANDA = 12;

export interface AjustesVoz {
  /** dB de cada banda de `BANDAS_VOZ`. */
  bandas: number[];
  /** Corta los golpes y zumbidos por debajo de la voz (80 Hz). */
  cortarGraves: boolean;
  /** Acerca lo flojo y lo fuerte. */
  nivelar: boolean;
  /** Volumen final en dB. */
  volumen: number;
}

export const PREAJUSTES_VOZ = {
  natural: { bandas: [0, 0, 0, 0, 0, 0], cortarGraves: false, nivelar: false },
  clara: { bandas: [-3, -3, 0, 3, 2, 2], cortarGraves: true, nivelar: false },
  podcast: { bandas: [2, -2, -1, 2, 1, 2], cortarGraves: true, nivelar: true },
  radio: { bandas: [4, 0, -2, 3, 2, 1], cortarGraves: true, nivelar: true },
  calida: { bandas: [3, 2, 0, -1, -2, -1], cortarGraves: true, nivelar: false },
  telefono: { bandas: [-12, -8, 4, 6, -8, -12], cortarGraves: true, nivelar: true },
} as const satisfies Record<string, Omit<AjustesVoz, 'volumen' | 'bandas'> & { bandas: number[] }>;
export type PreajusteVoz = keyof typeof PREAJUSTES_VOZ;

export const ajustesDe = (p: PreajusteVoz, volumen = 0): AjustesVoz => ({
  ...PREAJUSTES_VOZ[p],
  bandas: [...PREAJUSTES_VOZ[p].bandas],
  volumen,
});

/** Qué preajuste coincide con estos ajustes, o `null` si la persona los cambió. */
export function preajusteDe(a: AjustesVoz): PreajusteVoz | null {
  for (const [id, p] of Object.entries(PREAJUSTES_VOZ)) {
    const igual =
      p.cortarGraves === a.cortarGraves &&
      p.nivelar === a.nivelar &&
      p.bandas.every((v, i) => v === a.bandas[i]);
    if (igual) return id as PreajusteVoz;
  }
  return null;
}

export const sinCambios = (a: AjustesVoz): boolean =>
  a.volumen === 0 && preajusteDe(a) === 'natural';

export interface CadenaVoz {
  entrada: AudioNode;
  salida: AudioNode;
  /** Cambia los ajustes mientras suena. */
  ajustar(a: AjustesVoz): void;
}

/** La misma cadena sirve para escuchar y para guardar: lo que se oye es lo que se guarda. */
export function crearCadena(ctx: BaseAudioContext, a: AjustesVoz): CadenaVoz {
  const graves = ctx.createBiquadFilter();
  graves.type = 'highpass';
  graves.Q.value = 0.707;
  const bandas = BANDAS_VOZ.map((b) => {
    const f = ctx.createBiquadFilter();
    f.type = b.tipo;
    f.frequency.value = b.hz;
    if (b.tipo === 'peaking') f.Q.value = 1;
    return f;
  });
  const compresor = ctx.createDynamicsCompressor();
  const volumen = ctx.createGain();
  // Al subir el volumen nada pasa del máximo: se frena justo antes de saturar.
  const tope = ctx.createDynamicsCompressor();
  tope.threshold.value = -2;
  tope.knee.value = 0;
  tope.ratio.value = 20;
  tope.attack.value = 0.001;
  tope.release.value = 0.08;
  const nodos: AudioNode[] = [graves, ...bandas, compresor, volumen, tope];
  nodos.reduce((de, hacia) => de.connect(hacia));
  const ajustar = (x: AjustesVoz): void => {
    graves.frequency.value = x.cortarGraves ? 80 : 1;
    bandas.forEach((f, i) => {
      f.gain.value = Math.max(-MAX_DB_BANDA, Math.min(MAX_DB_BANDA, x.bandas[i] ?? 0));
    });
    compresor.threshold.value = x.nivelar ? -24 : 0;
    compresor.knee.value = x.nivelar ? 24 : 0;
    compresor.ratio.value = x.nivelar ? 3 : 1;
    compresor.attack.value = 0.005;
    compresor.release.value = 0.2;
    volumen.gain.value = 10 ** (x.volumen / 20);
  };
  ajustar(a);
  return { entrada: graves, salida: tope, ajustar };
}

/** Aplica la cadena y devuelve las muestras finales. Sin ajustes, las mismas muestras. */
export async function renderizarVoz(m: Float32Array, a: AjustesVoz): Promise<Float32Array> {
  if (sinCambios(a) || m.length === 0) return m;
  // Los compresores retrasan el sonido unos milisegundos: se pide de más y se recorta.
  const retraso = Math.round(0.012 * HZ_VOZ);
  const ctx = new OfflineAudioContext(1, m.length + retraso, HZ_VOZ);
  const buffer = ctx.createBuffer(1, m.length, HZ_VOZ);
  buffer.copyToChannel(m as Float32Array<ArrayBuffer>, 0);
  const fuente = ctx.createBufferSource();
  fuente.buffer = buffer;
  const cadena = crearCadena(ctx, a);
  fuente.connect(cadena.entrada);
  cadena.salida.connect(ctx.destination);
  fuente.start();
  const r = (await ctx.startRendering()).getChannelData(0);
  return r.slice(retraso, retraso + m.length);
}

// ---------- deshacer ----------

/** Versiones anteriores del audio, con un tope de memoria (las más viejas se sueltan). */
export class HistorialVoz {
  private atras: Float32Array[] = [];
  private adelante: Float32Array[] = [];
  constructor(private readonly maxBytes = 512 * 1024 * 1024) {}

  get puedeDeshacer(): boolean {
    return this.atras.length > 0;
  }
  get puedeRehacer(): boolean {
    return this.adelante.length > 0;
  }

  /** Anota la versión que se va a reemplazar. */
  anotar(anterior: Float32Array): void {
    this.atras.push(anterior);
    this.adelante = [];
    let total = this.atras.reduce((n, x) => n + x.byteLength, 0);
    while (this.atras.length > 1 && total > this.maxBytes) total -= this.atras.shift()!.byteLength;
  }
  deshacer(actual: Float32Array): Float32Array | null {
    const v = this.atras.pop();
    if (!v) return null;
    this.adelante.push(actual);
    return v;
  }
  rehacer(actual: Float32Array): Float32Array | null {
    const v = this.adelante.pop();
    if (!v) return null;
    this.atras.push(actual);
    return v;
  }
  vaciar(): void {
    this.atras = [];
    this.adelante = [];
  }
}
