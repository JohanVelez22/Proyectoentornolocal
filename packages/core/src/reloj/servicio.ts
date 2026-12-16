/**
 * Reloj (P10): alarmas (persistentes, en `etc/reloj.json`), temporizadores (en memoria) y las zonas
 * horarias que la persona eligió. Alarmas y temporizadores corren en el proceso principal: suenan
 * con la ventana oculta en la bandeja (la ventana, si está abierta, solo muestra y reproduce).
 *
 * Los temporizadores guardan la HORA DE FIN (no un contador): una suspensión del equipo no los
 * retrasa. Una alarma que se perdió (equipo apagado o dormido) no suena tarde: se recalcula la
 * siguiente y listo. El reloj, la zona y el temporizador llegan por parámetro.
 */
import { randomBytes } from 'node:crypto';
import { mkdir, readFile, rename } from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import { ErrorWolf } from '../errores';
import { minutosDeHora, proximaAlarma, sinBom, zonaLocal, zonaValida } from '../agenda/fechas';
import { escribirAtomico } from '../sitios/urlbase';
import { LIMITES_RELOJ, SONIDOS_RELOJ, type SonidoReloj } from './constantes';

export { LIMITES_RELOJ, SONIDOS_RELOJ, type SonidoReloj } from './constantes';

/** Una alarma que sonaría hace más de esto se da por perdida (no suena tarde). */
const TOLERANCIA_ALARMA_MS = 5 * 60_000;
const TICK_MS = 1000;

const id = z.string().regex(/^[a-f0-9]{16}$/);
const instante = z.number().int().min(0).max(8_640_000_000_000_000);

export const AlarmaSchema = z.object({
  id,
  etiqueta: z.string().max(LIMITES_RELOJ.etiqueta),
  hora: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  /** 0 = domingo … 6 = sábado. Vacío = una sola vez (la próxima vez que sea esa hora). */
  dias: z.array(z.number().int().min(0).max(6)).max(7),
  activa: z.boolean(),
  sonido: z.enum(SONIDOS_RELOJ),
  /** Minutos que dura el «Posponer». */
  posponerMin: z.number().int().min(1).max(LIMITES_RELOJ.posponerMin),
  zona: z.string().min(1).max(64),
  proxima: instante.nullable(),
  aplazadaHasta: instante.nullable(),
});
export type Alarma = z.infer<typeof AlarmaSchema>;

const ArchivoRelojSchema = z.object({
  version: z.literal(1),
  alarmas: z.array(AlarmaSchema).max(LIMITES_RELOJ.alarmas),
  zonas: z.array(z.string().min(1).max(64)).max(LIMITES_RELOJ.zonas),
});
type ArchivoReloj = z.infer<typeof ArchivoRelojSchema>;

const EntradaAlarma = z.object({
  etiqueta: z.string().trim().max(LIMITES_RELOJ.etiqueta),
  hora: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
  dias: z.array(z.number().int().min(0).max(6)).max(7),
  activa: z.boolean(),
  sonido: z.enum(SONIDOS_RELOJ),
  posponerMin: z.number().int().min(1).max(LIMITES_RELOJ.posponerMin),
});
export type EntradaAlarma = z.infer<typeof EntradaAlarma>;

const EntradaTemporizador = z.object({
  etiqueta: z.string().trim().max(LIMITES_RELOJ.etiqueta),
  duracionMs: z
    .number()
    .int()
    .min(LIMITES_RELOJ.temporizadorMinMs)
    .max(LIMITES_RELOJ.temporizadorMaxMs),
  sonido: z.enum(SONIDOS_RELOJ),
});
export type EntradaTemporizador = z.infer<typeof EntradaTemporizador>;

export interface Temporizador {
  id: string;
  etiqueta: string;
  duracionMs: number;
  sonido: SonidoReloj;
  estado: 'corriendo' | 'pausado' | 'terminado';
  /** Hora de fin (solo corriendo). */
  finMs: number | null;
  /** Lo que falta (pausado) o 0 (terminado). */
  restanteMs: number;
}

export interface AvisoReloj {
  tipo: 'alarma' | 'temporizador';
  id: string;
  etiqueta: string;
  sonido: SonidoReloj;
  disparado: number;
  /** Solo alarmas: minutos del «Posponer». */
  posponerMin?: number;
}

export interface EstadoReloj {
  alarmas: Alarma[];
  zonas: string[];
  temporizadores: Temporizador[];
  /** La hora del proceso principal, para que la ventana corrija su desfase. */
  ahora: number;
}

export interface DepsReloj {
  ruta: string;
  ahora?: () => number;
  zona?: () => string;
  alAviso: (a: AvisoReloj) => void;
  alCambio: () => void;
  cada?: (fn: () => void, ms: number) => () => void;
}

const idNuevo = (): string => randomBytes(8).toString('hex');
const noExiste = (): ErrorWolf => new ErrorWolf('reloj.no_existe', 'Ese elemento ya no existe.');
const limite = (maximo: number): ErrorWolf =>
  new ErrorWolf('reloj.limite', 'Se alcanzó el máximo permitido.', { maximo });

export class Reloj {
  private datos: ArchivoReloj | null = null;
  private temporizadores: Temporizador[] = [];
  private cola: Promise<unknown> = Promise.resolve();
  private parar: (() => void) | null = null;
  private revisando = false;

  constructor(private readonly d: DepsReloj) {}

  private ahora(): number {
    return (this.d.ahora ?? Date.now)();
  }

  private zona(): string {
    const z = (this.d.zona ?? zonaLocal)();
    return zonaValida(z) ? z : 'UTC';
  }

  private async cargar(): Promise<ArchivoReloj> {
    if (this.datos) return this.datos;
    let texto: string | null = null;
    try {
      texto = await readFile(this.d.ruta, 'utf8');
    } catch (e) {
      // Windows da ENOENT; Linux/macOS, ENOTDIR si una parte del camino es un archivo.
      const codigo = (e as NodeJS.ErrnoException).code;
      if (codigo !== 'ENOENT' && codigo !== 'ENOTDIR') throw e;
    }
    const vacio = (): ArchivoReloj => ({ version: 1, alarmas: [], zonas: [] });
    if (texto === null) return (this.datos = vacio());
    let crudo: unknown = null;
    try {
      crudo = JSON.parse(sinBom(texto));
    } catch {
      crudo = null;
    }
    const r = ArchivoRelojSchema.safeParse(crudo);
    if (!r.success) {
      const fecha = new Date(this.ahora()).toISOString().replace(/[:.]/g, '-');
      await rename(this.d.ruta, `${this.d.ruta}.corrupto-${fecha}`).catch(() => undefined);
      return (this.datos = vacio());
    }
    return (this.datos = r.data);
  }

  private mutar<T>(fn: (a: ArchivoReloj) => T): Promise<T> {
    const paso = async (): Promise<T> => {
      const actual = await this.cargar();
      const borrador: ArchivoReloj = {
        ...actual,
        alarmas: [...actual.alarmas],
        zonas: [...actual.zonas],
      };
      const salida = fn(borrador);
      await mkdir(path.dirname(this.d.ruta), { recursive: true });
      await escribirAtomico(
        this.d.ruta,
        Buffer.from(JSON.stringify(borrador, null, 2) + '\n', 'utf8'),
      );
      this.datos = borrador;
      return salida;
    };
    const r = this.cola.then(paso, paso);
    this.cola = r.catch(() => undefined);
    return r;
  }

  private cambio(): void {
    try {
      this.d.alCambio();
    } catch {
      // un oyente que falla no rompe el reloj
    }
  }

  private aviso(a: AvisoReloj): void {
    try {
      this.d.alAviso(a);
    } catch {
      // idem
    }
  }

  // ------------------------------------------------------------ ciclo de vida y programador

  async iniciar(): Promise<void> {
    await this.cargar();
    // Las alarmas guardadas recalculan su próximo disparo con el reloj de ahora.
    await this.revisar();
    this.parar?.();
    const cada =
      this.d.cada ??
      ((fn, ms) => {
        const t = setInterval(fn, ms);
        t.unref();
        return () => clearInterval(t);
      });
    this.parar = cada(() => void this.revisar().catch(() => undefined), TICK_MS);
  }

  detener(): void {
    this.parar?.();
    this.parar = null;
  }

  /** Un paso: termina los temporizadores vencidos y hace sonar las alarmas que les toca. */
  async revisar(): Promise<void> {
    if (this.revisando) return;
    this.revisando = true;
    try {
      const ahora = this.ahora();
      let huboCambio = false;
      for (const t of this.temporizadores) {
        if (t.estado === 'corriendo' && t.finMs !== null && t.finMs <= ahora) {
          t.estado = 'terminado';
          t.finMs = null;
          t.restanteMs = 0;
          huboCambio = true;
          this.aviso({
            tipo: 'temporizador',
            id: t.id,
            etiqueta: t.etiqueta,
            sonido: t.sonido,
            disparado: ahora,
          });
        }
      }
      const a = await this.cargar();
      const vence = a.alarmas.some(
        (x) =>
          x.activa &&
          ((x.proxima !== null && x.proxima <= ahora) ||
            (x.aplazadaHasta !== null && x.aplazadaHasta <= ahora) ||
            (x.proxima === null && x.dias.length > 0)),
      );
      if (vence) {
        const avisos = await this.mutar((b) => this.dispararAlarmas(b));
        for (const v of avisos) this.aviso(v);
        huboCambio = true;
      }
      if (huboCambio) this.cambio();
    } finally {
      this.revisando = false;
    }
  }

  private dispararAlarmas(b: ArchivoReloj): AvisoReloj[] {
    const ahora = this.ahora();
    const avisos: AvisoReloj[] = [];
    const sonar = (x: Alarma, programada: number): void => {
      // Perdida (el equipo dormía): no suena tarde.
      if (ahora - programada > TOLERANCIA_ALARMA_MS) return;
      avisos.push({
        tipo: 'alarma',
        id: x.id,
        etiqueta: x.etiqueta,
        sonido: x.sonido,
        disparado: ahora,
        posponerMin: x.posponerMin,
      });
    };
    b.alarmas = b.alarmas.map((x) => {
      if (!x.activa) return x;
      let n = x;
      if (x.aplazadaHasta !== null && x.aplazadaHasta <= ahora) {
        sonar(x, x.aplazadaHasta);
        n = { ...n, aplazadaHasta: null };
      }
      if (x.proxima !== null && x.proxima <= ahora) {
        sonar(x, x.proxima);
        // Una sola vez: se apaga; con días: la siguiente.
        n =
          x.dias.length === 0
            ? { ...n, activa: false, proxima: null }
            : { ...n, proxima: proximaAlarma(x.hora, x.dias, x.zona, ahora) };
      } else if (x.proxima === null && x.dias.length > 0) {
        n = { ...n, proxima: proximaAlarma(x.hora, x.dias, x.zona, ahora) };
      }
      return n;
    });
    return avisos;
  }

  // ------------------------------------------------------------ estado

  async estado(): Promise<EstadoReloj> {
    const a = await this.cargar();
    return {
      alarmas: a.alarmas,
      zonas: a.zonas,
      temporizadores: this.temporizadores.map((t) => ({ ...t })),
      ahora: this.ahora(),
    };
  }

  // ------------------------------------------------------------ alarmas

  private armarAlarma(e: EntradaAlarma, previa?: Alarma): Alarma {
    if (minutosDeHora(e.hora) === null) {
      throw new ErrorWolf('reloj.alarma_invalida', 'La hora no es válida.');
    }
    const dias = [...new Set(e.dias)].sort();
    const zona = previa?.zona ?? this.zona();
    return {
      id: previa?.id ?? idNuevo(),
      etiqueta: e.etiqueta,
      hora: e.hora,
      dias,
      activa: e.activa,
      sonido: e.sonido,
      posponerMin: e.posponerMin,
      zona,
      proxima: e.activa ? proximaAlarma(e.hora, dias, zona, this.ahora()) : null,
      aplazadaHasta: null,
    };
  }

  async crearAlarma(entrada: unknown): Promise<Alarma> {
    const r = EntradaAlarma.safeParse(entrada);
    if (!r.success)
      throw new ErrorWolf('reloj.alarma_invalida', 'Los datos de la alarma no son válidos.');
    const nueva = this.armarAlarma(r.data);
    await this.mutar((a) => {
      if (a.alarmas.length >= LIMITES_RELOJ.alarmas) throw limite(LIMITES_RELOJ.alarmas);
      a.alarmas.push(nueva);
    });
    this.cambio();
    return nueva;
  }

  async editarAlarma(idAlarma: string, entrada: unknown): Promise<Alarma> {
    const r = EntradaAlarma.safeParse(entrada);
    if (!r.success)
      throw new ErrorWolf('reloj.alarma_invalida', 'Los datos de la alarma no son válidos.');
    const nueva = await this.mutar((a) => {
      const i = a.alarmas.findIndex((x) => x.id === idAlarma);
      const previa = a.alarmas[i];
      if (!previa) throw noExiste();
      const n = this.armarAlarma(r.data, previa);
      a.alarmas[i] = n;
      return n;
    });
    this.cambio();
    return nueva;
  }

  async borrarAlarma(idAlarma: string): Promise<void> {
    await this.mutar((a) => {
      const n = a.alarmas.length;
      a.alarmas = a.alarmas.filter((x) => x.id !== idAlarma);
      if (a.alarmas.length === n) throw noExiste();
    });
    this.cambio();
  }

  /** «Posponer» de un aviso de alarma: vuelve a sonar en sus minutos de aplazamiento. */
  async posponerAlarma(idAlarma: string): Promise<void> {
    await this.mutar((a) => {
      const i = a.alarmas.findIndex((x) => x.id === idAlarma);
      const x = a.alarmas[i];
      if (!x) throw noExiste();
      a.alarmas[i] = { ...x, activa: true, aplazadaHasta: this.ahora() + x.posponerMin * 60_000 };
    });
    this.cambio();
  }

  // ------------------------------------------------------------ zonas

  async guardarZonas(zonas: unknown): Promise<string[]> {
    if (!Array.isArray(zonas))
      throw new ErrorWolf('reloj.zona_invalida', 'Zona horaria no válida.');
    if (zonas.length > LIMITES_RELOJ.zonas) throw limite(LIMITES_RELOJ.zonas);
    const lista: string[] = [];
    for (const z of zonas) {
      if (typeof z !== 'string' || !zonaValida(z)) {
        throw new ErrorWolf('reloj.zona_invalida', 'Zona horaria no válida.');
      }
      if (!lista.includes(z)) lista.push(z);
    }
    await this.mutar((a) => {
      a.zonas = lista;
    });
    this.cambio();
    return lista;
  }

  // ------------------------------------------------------------ temporizadores

  crearTemporizador(entrada: unknown): Temporizador {
    const r = EntradaTemporizador.safeParse(entrada);
    if (!r.success) {
      throw new ErrorWolf(
        'reloj.temporizador_invalido',
        'Los datos del temporizador no son válidos.',
      );
    }
    if (this.temporizadores.length >= LIMITES_RELOJ.temporizadores) {
      throw limite(LIMITES_RELOJ.temporizadores);
    }
    const t: Temporizador = {
      id: idNuevo(),
      etiqueta: r.data.etiqueta,
      duracionMs: r.data.duracionMs,
      sonido: r.data.sonido,
      estado: 'corriendo',
      finMs: this.ahora() + r.data.duracionMs,
      restanteMs: r.data.duracionMs,
    };
    this.temporizadores.push(t);
    this.cambio();
    return { ...t };
  }

  private temporizador(idT: string): Temporizador {
    const t = this.temporizadores.find((x) => x.id === idT);
    if (!t) throw noExiste();
    return t;
  }

  pausarTemporizador(idT: string): void {
    const t = this.temporizador(idT);
    if (t.estado === 'corriendo' && t.finMs !== null) {
      t.restanteMs = Math.max(0, t.finMs - this.ahora());
      t.finMs = null;
      t.estado = 'pausado';
      this.cambio();
    }
  }

  reanudarTemporizador(idT: string): void {
    const t = this.temporizador(idT);
    if (t.estado === 'pausado') {
      t.finMs = this.ahora() + t.restanteMs;
      t.estado = 'corriendo';
      this.cambio();
    }
  }

  /** Vuelve a empezar desde la duración completa (también uno que ya terminó). */
  reiniciarTemporizador(idT: string): void {
    const t = this.temporizador(idT);
    t.finMs = this.ahora() + t.duracionMs;
    t.restanteMs = t.duracionMs;
    t.estado = 'corriendo';
    this.cambio();
  }

  borrarTemporizador(idT: string): void {
    this.temporizador(idT);
    this.temporizadores = this.temporizadores.filter((x) => x.id !== idT);
    this.cambio();
  }
}
