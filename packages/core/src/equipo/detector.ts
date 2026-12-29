import { equipoDesconocido, type InfoEquipo } from './tipos';

const TTL_POR_OMISION_MS = 30_000;
const PLAZO_POR_OMISION_MS = 35_000;
/** Un fallo se recuerda poco: la próxima petición vuelve a intentarlo. */
const TTL_FALLO_MS = 5_000;

export interface OpcionesDetector {
  /** Lectura real (la de la `Plataforma`). */
  leer: () => Promise<InfoEquipo>;
  /** Cuánto vale una lectura buena (la RAM libre cambia, el resto no). */
  ttlMs?: number;
  /** La última lectura buena de otra sesión y cómo guardarla (para `obtenerRapido`). */
  guardada?: () => Promise<InfoEquipo | null>;
  guardar?: (e: InfoEquipo) => Promise<void>;
  /** Plazo máximo de una lectura; pasado, el equipo queda «desconocido». */
  plazoMs?: number;
  ahora?: () => number;
}

/** Lee el equipo guardado por otra sesión; null si el archivo no tiene la forma esperada. */
export function leerEquipoGuardado(texto: string): InfoEquipo | null {
  try {
    const e = JSON.parse(texto) as InfoEquipo;
    const esObjeto = (x: unknown): boolean =>
      typeof x === 'object' && x !== null && !Array.isArray(x);
    const vale =
      [e, e.so, e.cpu, e.ram, e.placa].every(esObjeto) &&
      typeof e.ram.totalBytes === 'number' &&
      [e.gpus, e.discos].every((l) => Array.isArray(l) && l.every(esObjeto));
    return vale ? e : null;
  } catch {
    return null;
  }
}

const copiar = (e: InfoEquipo): InfoEquipo => structuredClone(e);

/**
 * Lee el equipo una vez y lo guarda (D55). Nunca lanza ni bloquea más allá del plazo: si la
 * lectura falla o se cuelga, devuelve un equipo con todos los campos «desconocidos». Las
 * peticiones simultáneas comparten una sola lectura.
 */
export class DetectorEquipo {
  private cache: { equipo: InfoEquipo; hasta: number } | null = null;
  private enCurso: Promise<InfoEquipo> | null = null;
  private readonly ahora: () => number;

  constructor(private readonly op: OpcionesDetector) {
    this.ahora = op.ahora ?? Date.now;
  }

  async obtener(forzar = false): Promise<InfoEquipo> {
    if (!forzar && this.cache && this.ahora() < this.cache.hasta) return copiar(this.cache.equipo);
    this.enCurso ??= this.leer().finally(() => {
      this.enCurso = null;
    });
    return copiar(await this.enCurso);
  }

  /** La última lectura buena, aunque su plazo haya pasado. */
  private ultima: InfoEquipo | null = null;
  /** Alguien pinta con ella: solo entonces se guarda en disco. */
  private conRapido = false;

  /**
   * Para pintar una pantalla sin esperar a PowerShell (4 s en equipos cargados): la última lectura
   * buena, de esta sesión o de la anterior, mientras se renueva por detrás. El procesador, la RAM
   * total y la gráfica no cambian de un momento a otro; quien necesite la memoria libre usa `obtener`.
   */
  async obtenerRapido(): Promise<InfoEquipo> {
    this.conRapido = true;
    if (this.cache && this.ahora() < this.cache.hasta) return this.obtener();
    this.ultima ??= (await this.op.guardada?.().catch(() => null)) ?? null;
    if (!this.ultima) return this.obtener();
    const e = copiar(this.ultima);
    void this.obtener().catch(() => undefined);
    return e;
  }

  private async leer(): Promise<InfoEquipo> {
    const plazo = this.op.plazoMs ?? PLAZO_POR_OMISION_MS;
    let t: ReturnType<typeof setTimeout> | undefined;
    try {
      const e = await Promise.race([
        this.op.leer(),
        new Promise<never>((_, rechazar) => {
          t = setTimeout(() => rechazar(new Error('tiempo')), plazo);
        }),
      ]);
      this.cache = { equipo: e, hasta: this.ahora() + (this.op.ttlMs ?? TTL_POR_OMISION_MS) };
      // Una lectura «desconocida» (la plataforma no pudo) no se recuerda como buena.
      if (e.ram.totalBytes) {
        this.ultima = copiar(e);
        if (this.conRapido) void this.op.guardar?.(e).catch(() => undefined);
      }
      return e;
    } catch {
      const e = equipoDesconocido();
      this.cache = { equipo: e, hasta: this.ahora() + TTL_FALLO_MS };
      return e;
    } finally {
      clearTimeout(t);
    }
  }
}
