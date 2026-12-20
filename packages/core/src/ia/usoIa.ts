/**
 * Historial de uso de IA (G2i): un registro LOCAL de cada solicitud que WolfCore Dev hace a un modelo
 * (Zen-Pas, el Chat, Telegram, pruebas de combos y proveedores, mensajes de commit). Por cada una
 * guarda fecha, origen, proveedor, modelo, tokens de entrada y salida, duración y si salió bien.
 *
 * Lo que NUNCA entra: el texto de la pregunta, el de la respuesta, el sistema, imágenes, claves ni
 * mensajes de error (solo el código del error). Los tokens son los que devuelve la API; si no los
 * devuelve se estiman a ojo (≈ 4 caracteres por token) y la entrada queda marcada como estimada.
 * Nada sale del equipo: el archivo vive en la carpeta de datos, se escribe de forma atómica y tiene
 * topes de antigüedad (90 días), de número de entradas y de tamaño; lo más viejo se va primero.
 */
import { constants } from 'node:fs';
import { copyFile, mkdir, readdir, readFile, rename, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import { ErrorWolf } from '../errores';
import { enmascararSecretos } from '../patronesSecretos';
import { escribirAtomico } from '../sitios/urlbase';
import { FECHA_TABLA_PRECIOS, costeEstimadoUsd } from './preciosIa';
import type { ClienteIa } from './proveedores';

export const ORIGENES_USO_IA = [
  'zenpas',
  'chat',
  'telegram',
  'combo',
  'prueba',
  'commit',
  'agente',
] as const;
export type OrigenUsoIa = (typeof ORIGENES_USO_IA)[number];

/** Retención y topes del archivo. */
export const MAX_DIAS_USO_IA = 90;
export const MAX_ENTRADAS_USO_IA = 20_000;
export const MAX_BYTES_USO_IA = 4 * 1024 * 1024;
/** Caracteres por token que se suponen cuando la API no dice cuántos hubo. */
export const CARACTERES_POR_TOKEN = 4;
const DIA_MS = 86_400_000;

const CODIGO_ERROR = /^[a-z0-9_.]{1,60}$/;

export const EntradaUsoIaSchema = z.object({
  /** Cuándo empezó la solicitud (ms desde 1970). */
  t: z.number().int().nonnegative().max(8_640_000_000_000_000),
  origen: z.enum(ORIGENES_USO_IA),
  proveedor: z.string().min(1).max(60),
  modelo: z.string().min(1).max(200),
  /** El modelo corre en este equipo (127.0.0.1): no cuesta nada. */
  local: z.boolean(),
  entrada: z.number().int().nonnegative().max(100_000_000),
  salida: z.number().int().nonnegative().max(100_000_000),
  /** Los tokens son una estimación (la API no los devolvió). */
  estimado: z.boolean(),
  /** Duración en milisegundos. */
  ms: z.number().int().nonnegative().max(86_400_000),
  ok: z.boolean(),
  /** Solo si falló: el código del error (nunca su texto). */
  codigo: z.string().regex(CODIGO_ERROR).optional(),
});
export type EntradaUsoIa = z.output<typeof EntradaUsoIaSchema>;

/** Lo que quien registra aporta: la hora la pone el registro. */
export type NuevaEntradaUsoIa = Omit<EntradaUsoIa, 't'>;

export interface RegistroUsoIa {
  /** Anota una solicitud. Nunca lanza hacia quien llama: un fallo del disco no rompe la solicitud. */
  registrar(e: NuevaEntradaUsoIa): Promise<void>;
}

/** Tokens a ojo: ≈ 4 caracteres por token, y al menos 1 si hay algo de texto. */
export function estimarTokens(caracteres: number): number {
  if (!(caracteres > 0)) return 0;
  return Math.max(1, Math.ceil(caracteres / CARACTERES_POR_TOKEN));
}

function codigoDe(e: unknown, cancelada: boolean): string {
  if (cancelada) return 'cancelada';
  const c = (e as { codigo?: unknown } | null)?.codigo;
  return typeof c === 'string' && CODIGO_ERROR.test(c) ? c : 'desconocido';
}

/** Un nombre con algo que parece una clave (o vacío) no se guarda: queda «?». */
function limpio(t: string): string {
  return t === '' || enmascararSecretos(t) !== t ? '?' : t;
}

/** Lo mismo para quien anota a mano (la transcripción, G4). */
export const nombreParaUsoIa = limpio;

export interface InfoClienteUso {
  proveedor: string;
  local: boolean;
}

export interface OpcionesUsoIa {
  registro: RegistroUsoIa;
  origen: OrigenUsoIa;
  /** Reloj monótono para medir la duración (ms). Por omisión `performance.now`. */
  monotono?: () => number;
}

/**
 * Envuelve un cliente de IA para anotar cada `mensaje` y cada `chat` (listar modelos no gasta tokens y
 * no se anota). Devuelve el mismo resultado o el mismo error que el cliente de dentro.
 */
export function envolverUsoIa(
  cliente: ClienteIa,
  info: InfoClienteUso,
  o: OpcionesUsoIa,
): ClienteIa {
  const mono = o.monotono ?? (() => performance.now());
  const anotar = (e: NuevaEntradaUsoIa): void => {
    try {
      void o.registro.registrar(e).catch(() => undefined);
    } catch {
      /* el historial nunca rompe una solicitud */
    }
  };
  async function medir<R extends { texto: string; tokens?: { entrada: number; salida: number } }>(
    modelo: string,
    caracteresEntrada: number,
    senal: AbortSignal | undefined,
    pedir: () => Promise<R>,
  ): Promise<R> {
    const t0 = mono();
    const base = {
      origen: o.origen,
      proveedor: limpio(info.proveedor.slice(0, 60)),
      modelo: limpio(modelo),
      local: info.local,
    };
    try {
      const r = await pedir();
      const real = r.tokens;
      anotar({
        ...base,
        entrada: real ? Math.round(real.entrada) : estimarTokens(caracteresEntrada),
        salida: real ? Math.round(real.salida) : estimarTokens(r.texto.length),
        estimado: !real,
        ms: Math.max(0, Math.round(mono() - t0)),
        ok: true,
      });
      return r;
    } catch (e) {
      anotar({
        ...base,
        entrada: 0,
        salida: 0,
        estimado: false,
        ms: Math.max(0, Math.round(mono() - t0)),
        ok: false,
        codigo: codigoDe(e, senal?.aborted === true),
      });
      throw e;
    }
  }
  return {
    modelos: (clave, op) => cliente.modelos(clave, op),
    mensaje: (clave, modelo, texto, op) =>
      medir(modelo.slice(0, 200) || '?', texto.length + (op?.sistema?.length ?? 0), op?.senal, () =>
        cliente.mensaje(clave, modelo, texto, op),
      ),
    chat: (clave, modelo, mensajes, op) =>
      medir(
        modelo.slice(0, 200) || '?',
        mensajes.reduce((n, m) => n + m.texto.length, 0) + (op?.sistema?.length ?? 0),
        op?.senal,
        () => cliente.chat(clave, modelo, mensajes, op),
      ),
  };
}

// ---------------------------------------------------------------------------------------------
// Almacén
// ---------------------------------------------------------------------------------------------

export interface DepsAlmacenUsoIa {
  archivo: string;
  /** Hora de pared (ms). Por omisión `Date.now`; las pruebas la inyectan. */
  ahora?: () => number;
  maxDias?: number;
  maxEntradas?: number;
  maxBytes?: number;
}

export class AlmacenUsoIa implements RegistroUsoIa {
  private datos: EntradaUsoIa[] | null = null;
  private cola: Promise<unknown> = Promise.resolve();
  /** Una escritura en espera que aún no empezó: lo que llegue antes se guarda con ella. */
  private escrituraEnEspera: Promise<void> | null = null;
  /** Anotaciones que aún no terminaron de guardarse (para `vaciar`). */
  private readonly enVuelo = new Set<Promise<void>>();

  constructor(private readonly d: DepsAlmacenUsoIa) {}

  private ahora(): number {
    return (this.d.ahora ?? Date.now)();
  }

  private serializar<T>(fn: () => Promise<T>): Promise<T> {
    const r = this.cola.then(fn, fn);
    this.cola = r.then(
      () => undefined,
      () => undefined,
    );
    return r;
  }

  private async cargar(): Promise<EntradaUsoIa[]> {
    if (this.datos) return this.datos;
    try {
      return (this.datos = await this.leerDeDisco());
    } catch (e) {
      if (e instanceof ErrorWolf) throw e;
      throw new ErrorWolf('ia.uso_no_guardado', 'No se pudo leer el historial de uso de IA.');
    }
  }

  /** Una copia aparte con nombre `uso-ia.<tipo>-<fecha>.json` (nunca pisa otra). */
  private async apartar(tipo: 'corrupto' | 'descartado', copiar: boolean): Promise<void> {
    const fecha = new Date(this.ahora()).toISOString().replace(/[:.]/g, '-');
    const dir = path.dirname(this.d.archivo);
    for (let n = 0; n < 100; n++) {
      const destino = path.join(dir, `uso-ia.${tipo}-${fecha}${n === 0 ? '' : `-${n}`}.json`);
      try {
        if (copiar) await copyFile(this.d.archivo, destino, constants.COPYFILE_EXCL);
        else {
          // `rename` pisaría un destino que ya exista: se comprueba antes.
          await stat(destino).then(
            () => {
              throw Object.assign(new Error('existe'), { code: 'EEXIST' });
            },
            (e: NodeJS.ErrnoException) => {
              if (e.code === 'EEXIST') throw e;
            },
          );
          await rename(this.d.archivo, destino);
        }
        return;
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code !== 'EEXIST') throw e;
      }
    }
    throw new Error('sin nombre libre');
  }

  private async leerDeDisco(): Promise<EntradaUsoIa[]> {
    const tope = 2 * (this.d.maxBytes ?? MAX_BYTES_USO_IA);
    try {
      const { size } = await stat(this.d.archivo);
      if (size > tope) {
        // Absurdamente grande para lo que se escribe aquí: no se lee (ahorra memoria); se aparta.
        await this.apartar('corrupto', false);
        return [];
      }
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'ENOENT') return [];
      throw e;
    }
    const texto = await readFile(this.d.archivo, 'utf8');
    let crudo: unknown;
    try {
      crudo = JSON.parse(texto.replace(/^\uFEFF/, ''));
    } catch {
      // Ilegible: se aparta (nunca se pisa ni se pierde) y se empieza con uno vacío.
      await this.apartar('corrupto', false);
      return [];
    }
    const lista = (crudo as { entradas?: unknown } | null)?.entradas;
    const version = (crudo as { version?: unknown } | null)?.version;
    const buenas: EntradaUsoIa[] = [];
    let descartadas = 0;
    for (const x of Array.isArray(lista) ? lista : []) {
      const r = EntradaUsoIaSchema.safeParse(x);
      if (r.success) buenas.push(r.data);
      else descartadas++;
    }
    if (version !== 1 || descartadas > 0) {
      // Se va a reescribir sin lo que no se entiende: antes se guarda una copia tal cual estaba.
      await this.apartar('descartado', true);
    }
    this.podar(buenas);
    return buenas;
  }

  /** Antigüedad, número de entradas y tamaño: lo más viejo se va primero (rotación). */
  private podar(lista: EntradaUsoIa[]): void {
    const limite = this.ahora() - (this.d.maxDias ?? MAX_DIAS_USO_IA) * DIA_MS;
    // Casi ordenadas por fecha; se filtra sin suponer un orden estricto.
    const vivas = lista.filter((e) => e.t >= limite);
    // (sin `splice(0, n, ...vivas)`: con decenas de miles de entradas desborda la pila)
    lista.length = 0;
    for (const e of vivas) lista.push(e);
    const maxN = this.d.maxEntradas ?? MAX_ENTRADAS_USO_IA;
    if (lista.length > maxN) lista.splice(0, lista.length - maxN);
    const maxB = this.d.maxBytes ?? MAX_BYTES_USO_IA;
    while (lista.length > 1 && Buffer.byteLength(JSON.stringify({ entradas: lista })) > maxB) {
      lista.splice(0, Math.max(1, Math.ceil(lista.length / 10)));
    }
  }

  private async escribir(): Promise<void> {
    const lista = await this.cargar();
    this.podar(lista);
    try {
      await mkdir(path.dirname(this.d.archivo), { recursive: true });
      await escribirAtomico(
        this.d.archivo,
        Buffer.from(`${JSON.stringify({ version: 1, entradas: lista })}\n`, 'utf8'),
      );
    } catch {
      // El disco no coincide con la memoria: la próxima operación vuelve a leerlo.
      this.datos = null;
      throw new ErrorWolf('ia.uso_no_guardado', 'No se pudo guardar el historial de uso de IA.');
    }
  }

  /** Espera a que todo lo anotado hasta ahora esté en disco (al salir de la app y en las pruebas). */
  async vaciar(): Promise<void> {
    while (this.enVuelo.size > 0) await Promise.allSettled([...this.enVuelo]);
    await this.cola;
  }

  /** Anota y guarda. Varias solicitudes seguidas comparten una sola escritura. */
  registrar(e: NuevaEntradaUsoIa): Promise<void> {
    const p = this.anotar(e);
    this.enVuelo.add(p);
    const quitar = (): void => void this.enVuelo.delete(p);
    void p.then(quitar, quitar);
    return p;
  }

  private anotar(e: NuevaEntradaUsoIa): Promise<void> {
    const entrada = EntradaUsoIaSchema.safeParse({ ...e, t: this.ahora() });
    if (!entrada.success) return Promise.resolve();
    const dato = entrada.data;
    const anotada = this.serializar(async () => {
      (await this.cargar()).push(dato);
    });
    return anotada.then(
      () => this.programar(),
      () => undefined,
    );
  }

  private programar(): Promise<void> {
    if (this.escrituraEnEspera) return this.escrituraEnEspera;
    const p = this.serializar(async () => {
      this.escrituraEnEspera = null;
      await this.escribir();
    });
    this.escrituraEnEspera = p;
    return p;
  }

  /** Todo lo guardado (copia), de la más vieja a la más nueva. */
  async entradas(): Promise<EntradaUsoIa[]> {
    return this.serializar(async () => {
      const lista = await this.cargar();
      this.podar(lista);
      return [...lista];
    });
  }

  /** Borra todo el historial. Devuelve cuántas entradas había. */
  borrar(): Promise<number> {
    return this.serializar(async () => {
      const lista = await this.cargar();
      const n = lista.length;
      lista.length = 0;
      await this.escribir();
      // También las copias apartadas (ilegibles o con lo descartado): «borrar» es borrar todo.
      const dir = path.dirname(this.d.archivo);
      for (const f of await readdir(dir).catch(() => [] as string[])) {
        if (/^uso-ia.(?:corrupto|descartado)-.+.json$/.test(f)) {
          await rm(path.join(dir, f), { force: true }).catch(() => undefined);
        }
      }
      return n;
    });
  }

  async resumen(f: FiltroUsoIa): Promise<ResumenUsoIa> {
    return resumirUso(await this.entradas(), { ...f, ahora: this.ahora() });
  }

  async csv(f: Pick<FiltroUsoIa, 'origen'>): Promise<string> {
    return csvUso(await this.entradas(), f.origen);
  }
}

// ---------------------------------------------------------------------------------------------
// Resumen para la vista y exportación
// ---------------------------------------------------------------------------------------------

/** Ventanas que ofrece IA › Uso (D2b: también 90 días, todo lo que se guarda). */
export const DIAS_USO_IA = [7, 30, 90] as const;
export type DiasUsoIa = (typeof DIAS_USO_IA)[number];

export interface FiltroUsoIa {
  /** Ventana: los últimos 7, 30 o 90 días (hoy incluido). */
  dias: DiasUsoIa;
  /** Solo un origen; sin él, todos. */
  origen?: OrigenUsoIa;
  /** Minutos de desfase de la zona horaria respecto de UTC (para cortar los días). Por omisión 0. */
  desfaseMin?: number;
}

export interface TotalesUsoIa {
  solicitudes: number;
  errores: number;
  entrada: number;
  salida: number;
  /** Cuántas solicitudes con tokens estimados (la API no los dio). */
  estimadas: number;
  /** Suma del coste estimado de las que tienen precio conocido (USD). */
  costeUsd: number;
  /** Solicitudes de pago sin precio en la tabla: no suman al coste. */
  sinPrecio: number;
  /** Duración media (ms) de las que salieron bien; null si no hubo. */
  duracionMediaMs: number | null;
}

export interface PuntoUsoIa {
  /** AAAA-MM-DD en la zona horaria pedida. */
  dia: string;
  solicitudes: number;
  entrada: number;
  salida: number;
  costeUsd: number;
  /**
   * D2b: el mismo día repartido por proveedor (para las barras apiladas), de más a menos tokens.
   * Solo los que tuvieron solicitudes ese día.
   */
  porProveedor: ParteUsoIa[];
}

/** Parte de un día de un proveedor: tokens (entrada + salida), coste y solicitudes. */
export interface ParteUsoIa {
  proveedor: string;
  local: boolean;
  solicitudes: number;
  tokens: number;
  costeUsd: number;
}

export interface FilaModeloUsoIa {
  proveedor: string;
  modelo: string;
  local: boolean;
  solicitudes: number;
  errores: number;
  entrada: number;
  salida: number;
  estimadas: number;
  /** null = modelo sin precio en la tabla. */
  costeUsd: number | null;
}

export interface ResumenUsoIa {
  dias: DiasUsoIa;
  origen: OrigenUsoIa | null;
  totales: TotalesUsoIa;
  serie: PuntoUsoIa[];
  porModelo: FilaModeloUsoIa[];
  /** Cuántas solicitudes hubo de cada origen en la ventana (sin aplicar el filtro de origen). */
  origenes: { origen: OrigenUsoIa; solicitudes: number }[];
  /** Fecha de la tabla de precios con la que se calculó el coste. */
  fechaPrecios: string;
  retencionDias: number;
}

const dosDigitos = (n: number): string => String(n).padStart(2, '0');

function claveDia(t: number, desfaseMin: number): string {
  const d = new Date(t + desfaseMin * 60_000);
  return `${d.getUTCFullYear()}-${dosDigitos(d.getUTCMonth() + 1)}-${dosDigitos(d.getUTCDate())}`;
}

/** Cálculo puro sobre las entradas: las vistas y las pruebas usan esta misma función. */
export function resumirUso(
  entradas: readonly EntradaUsoIa[],
  f: FiltroUsoIa & { ahora: number },
): ResumenUsoIa {
  const desfase = f.desfaseMin ?? 0;
  // Los días, de más viejo a más nuevo, cortados en la zona pedida (hoy incluido).
  const dias: string[] = [];
  for (let i = f.dias - 1; i >= 0; i--) dias.push(claveDia(f.ahora - i * DIA_MS, desfase));
  const primero = dias[0]!;
  const enVentana = entradas.filter((e) => claveDia(e.t, desfase) >= primero && e.t <= f.ahora);

  const porOrigen = new Map<OrigenUsoIa, number>();
  for (const e of enVentana) porOrigen.set(e.origen, (porOrigen.get(e.origen) ?? 0) + 1);

  const filtradas = f.origen ? enVentana.filter((e) => e.origen === f.origen) : enVentana;

  const serie = new Map<string, PuntoUsoIa>(
    dias.map((dia) => [
      dia,
      { dia, solicitudes: 0, entrada: 0, salida: 0, costeUsd: 0, porProveedor: [] },
    ]),
  );
  const filas = new Map<string, FilaModeloUsoIa>();
  const totales: TotalesUsoIa = {
    solicitudes: 0,
    errores: 0,
    entrada: 0,
    salida: 0,
    estimadas: 0,
    costeUsd: 0,
    sinPrecio: 0,
    duracionMediaMs: null,
  };
  let sumaMs = 0;
  let buenas = 0;

  for (const e of filtradas) {
    const coste = costeEstimadoUsd(e);
    totales.solicitudes++;
    if (!e.ok) totales.errores++;
    totales.entrada += e.entrada;
    totales.salida += e.salida;
    if (e.estimado && e.ok) totales.estimadas++;
    if (coste === null) totales.sinPrecio++;
    else totales.costeUsd += coste;
    if (e.ok) {
      sumaMs += e.ms;
      buenas++;
    }
    const punto = serie.get(claveDia(e.t, desfase));
    if (punto) {
      punto.solicitudes++;
      punto.entrada += e.entrada;
      punto.salida += e.salida;
      punto.costeUsd += coste ?? 0;
      let parte = punto.porProveedor.find(
        (p) => p.proveedor === e.proveedor && p.local === e.local,
      );
      if (!parte) {
        parte = { proveedor: e.proveedor, local: e.local, solicitudes: 0, tokens: 0, costeUsd: 0 };
        punto.porProveedor.push(parte);
      }
      parte.solicitudes++;
      parte.tokens += e.entrada + e.salida;
      parte.costeUsd += coste ?? 0;
    }
    const clave = `${e.proveedor}\u0000${e.modelo}\u0000${e.local ? 1 : 0}`;
    let fila = filas.get(clave);
    if (!fila) {
      fila = {
        proveedor: e.proveedor,
        modelo: e.modelo,
        local: e.local,
        solicitudes: 0,
        errores: 0,
        entrada: 0,
        salida: 0,
        estimadas: 0,
        costeUsd: 0,
      };
      filas.set(clave, fila);
    }
    fila.solicitudes++;
    if (!e.ok) fila.errores++;
    fila.entrada += e.entrada;
    fila.salida += e.salida;
    if (e.estimado && e.ok) fila.estimadas++;
    if (coste === null) fila.costeUsd = null;
    else if (fila.costeUsd !== null) fila.costeUsd += coste;
  }
  totales.duracionMediaMs = buenas > 0 ? Math.round(sumaMs / buenas) : null;

  return {
    dias: f.dias,
    origen: f.origen ?? null,
    totales,
    serie: [...serie.values()].map((p) => ({
      ...p,
      porProveedor: p.porProveedor.sort(
        (a, b) => b.tokens - a.tokens || a.proveedor.localeCompare(b.proveedor),
      ),
    })),
    porModelo: [...filas.values()].sort(
      (a, b) =>
        b.solicitudes - a.solicitudes ||
        a.proveedor.localeCompare(b.proveedor) ||
        a.modelo.localeCompare(b.modelo),
    ),
    origenes: ORIGENES_USO_IA.filter((o) => porOrigen.has(o)).map((o) => ({
      origen: o,
      solicitudes: porOrigen.get(o)!,
    })),
    fechaPrecios: FECHA_TABLA_PRECIOS,
    retencionDias: MAX_DIAS_USO_IA,
  };
}

/**
 * Una celda de CSV: el texto va SIEMPRE entre comillas (con las comillas dobladas, así un `;` o una
 * coma dentro no parte la fila en ningún idioma de la hoja de cálculo) y a salvo de fórmulas (=, +, -,
 * @, tab, retorno): se les antepone un apóstrofo. Los números y los booleanos van tal cual.
 */
export function celdaCsv(v: string | number | boolean): string {
  if (typeof v !== 'string') return String(v);
  // También con espacios delante, un salto de línea o las variantes de ancho completo (＝＋－＠).
  const s = /^\s*[=+\-@＝＋－＠]|^[\t\r\n]/.test(v) ? `'${v}` : v;
  return `"${s.replace(/"/g, '""')}"`;
}

export const CABECERA_CSV_USO = [
  'fecha_utc',
  'origen',
  'proveedor',
  'modelo',
  'tokens_entrada',
  'tokens_salida',
  'tokens_estimados',
  'duracion_ms',
  'resultado',
  'codigo_error',
  'coste_estimado_usd',
] as const;

/** Todo el historial (o un origen) como CSV; el coste va vacío si el modelo no tiene precio. */
export function csvUso(entradas: readonly EntradaUsoIa[], origen?: OrigenUsoIa): string {
  const lineas: string[] = [CABECERA_CSV_USO.join(',')];
  for (const e of entradas) {
    if (origen && e.origen !== origen) continue;
    const coste = costeEstimadoUsd(e);
    lineas.push(
      [
        new Date(e.t).toISOString(),
        e.origen,
        e.proveedor,
        e.modelo,
        e.entrada,
        e.salida,
        e.estimado,
        e.ms,
        e.ok ? 'ok' : 'error',
        e.codigo ?? '',
      ]
        .map(celdaCsv)
        // El coste es un número formateado: sin comillas (vacío si no hay precio).
        .concat(coste === null ? '' : coste.toFixed(6))
        .join(','),
    );
  }
  // El BOM UTF-8 hace que Excel lea bien los acentos.
  return `\uFEFF${lineas.join('\n')}\n`;
}
