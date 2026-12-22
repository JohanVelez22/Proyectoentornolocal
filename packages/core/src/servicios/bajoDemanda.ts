import { ErrorWolf } from '../errores';
import {
  MINUTOS_BAJO_DEMANDA,
  type BajoDemandaSitio,
  type PendienteArranque,
  type Sitio,
  usaApache,
} from '../tipos';

/**
 * Arranque bajo demanda por proyecto (G3c).
 *
 * Diseño (el más simple que se sostiene solo, sin proxys):
 *  - «Encender al abrir el proyecto»: al abrirlo desde WolfCore Dev (Abrir, editor o terminal de
 *    su tarjeta) se enciende lo que necesita y está PARADO: sus bases propias según su `.env`, el
 *    PHP de su rama y Nginx. Solo eso queda «reclamado» por el arranque bajo demanda.
 *  - «Apagar tras N minutos sin uso»: cada minuto se mira el tamaño y la fecha del registro de
 *    acceso de Nginx de los sitios (un `stat`, sin leer el archivo). Un servicio reclamado se apaga
 *    cuando ninguno de los sitios que lo usan tuvo peticiones (ni se abrió) en ese plazo.
 *  - Nunca se apaga lo que no se encendió así: lo que el usuario encendió a mano, lo que ya
 *    estaba encendido al abrir, ni un servicio externo. Si el usuario lo detiene (o lo vuelve a
 *    encender) a mano, o pulsa Iniciar/Detener todo, deja de estar reclamado.
 */

/** Cada cuánto se mira la actividad (un `stat` por sitio). */
export const INTERVALO_BAJO_DEMANDA_MS = 60_000;

export interface DepsBajoDemanda {
  leerSitios(): Promise<Sitio[]>;
  /** Lo que el sitio necesita y está parado, en orden de dependencias. */
  parados(s: Sitio): Promise<PendienteArranque[]>;
  iniciar(id: string): Promise<void>;
  detener(id: string): Promise<void>;
  /** ¿Sigue encendido (o arrancando)? */
  encendido(id: string): Promise<boolean>;
  /** PID del proceso del servicio (null si no corre o no se sabe). */
  pid(id: string): Promise<number | null>;
  /**
   * Puertos locales con alguna conexión TCP establecida ahora (una lectura de netstat). Si no se
   * pueden leer, lanza: entonces ninguna base se apaga.
   */
  puertosConConexiones(): Promise<Set<number>>;
  /** Rama de PHP por defecto (la de los sitios sin una propia). */
  ramaPorDefecto(): Promise<string | null>;
  /** Huella del registro de acceso del sitio (tamaño y fecha) o null si no existe. */
  huellaAcceso(sitioId: string): Promise<string | null>;
  ahora?: () => number;
  /** Se avisa al apagar algo por inactividad (centro de avisos). */
  avisarApagado?: (nombres: string[], sitios: string[]) => void;
}

interface Reclamo {
  id: string;
  nombre: string;
  tipo: PendienteArranque['tipo'];
  /** Sitios que lo pidieron (sus minutos mandan). */
  sitios: Set<string>;
  /** PID con el que lo encendió el arranque bajo demanda: si cambia, ya no es suyo. */
  pid: number | null;
  /** Puerto de una base (para mirar si tiene conexiones abiertas antes de apagarla). */
  puerto?: number | undefined;
}

export interface ResultadoAlAbrir {
  encendidos: string[];
  fallos: { nombre: string; mensaje: string }[];
}

const mensajeDe = (e: unknown): string => (e instanceof Error ? e.message : String(e));

const invalido = (campo: string): ErrorWolf =>
  new ErrorWolf('sitios.bajo_demanda_invalido', `Arranque bajo demanda no válido (${campo}).`, {
    campo,
  });

/** `{ alAbrir, apagarTrasMin }` de la interfaz: booleano y null o minutos enteros 5–1440. */
export function validarBajoDemanda(v: unknown): BajoDemandaSitio {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) throw invalido('bajoDemanda');
  const o = v as Record<string, unknown>;
  if (Object.keys(o).sort().join(',') !== 'alAbrir,apagarTrasMin') throw invalido('bajoDemanda');
  if (typeof o.alAbrir !== 'boolean') throw invalido('alAbrir');
  const m = o.apagarTrasMin;
  if (
    m !== null &&
    (!Number.isInteger(m) ||
      (m as number) < MINUTOS_BAJO_DEMANDA.min ||
      (m as number) > MINUTOS_BAJO_DEMANDA.max)
  ) {
    throw invalido('apagarTrasMin');
  }
  return { alAbrir: o.alAbrir, apagarTrasMin: m as number | null };
}

export class ArranqueBajoDemanda {
  private readonly reclamos = new Map<string, Reclamo>();
  /** Última actividad (ms) por sitio: al abrirlo o cuando cambia su registro de acceso. */
  private readonly actividad = new Map<string, number>();
  private readonly huellas = new Map<string, string | null>();
  private temporizador: ReturnType<typeof setInterval> | null = null;
  private revisando = false;

  constructor(private readonly d: DepsBajoDemanda) {}

  private ahora(): number {
    return this.d.ahora?.() ?? Date.now();
  }

  /** Ids reclamados ahora (para la interfaz y las pruebas). */
  reclamados(): string[] {
    return [...this.reclamos.keys()];
  }

  /**
   * El usuario abrió el proyecto desde WolfCore Dev. Con «Encender al abrir», enciende lo que
   * necesita y está parado, y lo reclama. Con `encender` (Abrir el sitio o iniciar su proceso)
   * lo enciende aunque no tenga esa opción, pero sin reclamarlo: nunca se apagará solo. Nunca
   * lanza: los fallos vuelven en el resultado.
   */
  async alAbrir(sitioId: string, o: { encender?: boolean } = {}): Promise<ResultadoAlAbrir> {
    const res: ResultadoAlAbrir = { encendidos: [], fallos: [] };
    const s = (await this.d.leerSitios()).find((x) => x.id === sitioId);
    if (!s) return res;
    // Abrir cuenta como uso: lo reclamado que este sitio usa no se apaga mientras tanto.
    this.actividad.set(s.id, this.ahora());
    const reclamar = s.bajoDemanda?.alAbrir === true;
    if (!reclamar && o.encender !== true) return res;
    let parados: PendienteArranque[];
    try {
      parados = await this.d.parados(s);
    } catch (e) {
      res.fallos.push({ nombre: s.dominio, mensaje: mensajeDe(e) });
      return res;
    }
    // Sin registro de acceso propio (vhost manual o access_log off) no hay forma de saber si se
    // usa: Nginx y PHP se encienden, pero no se reclaman (nunca se apagan solos).
    const medible = accesoMedible(s);
    for (const p of parados) {
      try {
        // Lo encendió otro (el usuario, un workspace) entre la consulta y ahora: no es nuestro.
        if (await this.d.encendido(p.id).catch(() => false)) continue;
        await this.d.iniciar(p.id);
        res.encendidos.push(p.nombre);
        if (!reclamar || (!medible && p.tipo !== 'datos')) continue;
        const pid = await this.d.pid(p.id).catch(() => null);
        this.reclamos.set(p.id, { ...p, sitios: new Set([s.id]), pid });
      } catch (e) {
        res.fallos.push({ nombre: p.nombre, mensaje: mensajeDe(e) });
      }
    }
    if (this.reclamos.size > 0) this.arrancarVigilancia();
    return res;
  }

  /** El usuario tomó el control (lo encendió o detuvo a mano, Iniciar/Detener todo). */
  liberar(id?: string): void {
    if (id === undefined) this.reclamos.clear();
    else {
      // Por servicio e instancia: `mysql` (el evento o el pedido del usuario) suelta también
      // `mysql@8.4`, y al revés. Soltar de más es lo prudente: nunca se apaga lo ajeno.
      const base = id.split('@')[0];
      for (const r of [...this.reclamos.keys()]) {
        if (r === id || r.split('@')[0] === base) this.reclamos.delete(r);
      }
    }
    if (this.reclamos.size === 0) this.pararVigilancia();
  }

  /**
   * Una vuelta de vigilancia: suelta lo que ya no está encendido (lo paró el usuario o se cayó),
   * anota la actividad de los registros de acceso y apaga lo reclamado cuyos sitios llevan sus
   * minutos sin uso. Devuelve lo que apagó.
   */
  async revisar(): Promise<string[]> {
    if (this.revisando) return [];
    this.revisando = true;
    try {
      return await this.revisarSinCola();
    } finally {
      this.revisando = false;
    }
  }

  private async revisarSinCola(): Promise<string[]> {
    if (this.reclamos.size === 0) return [];
    const sitios = await this.d.leerSitios();
    const ahora = this.ahora();
    for (const s of sitios) {
      const h = await this.d.huellaAcceso(s.id).catch(() => null);
      const previa = this.huellas.get(s.id);
      this.huellas.set(s.id, h);
      // La primera lectura solo fija la huella; un cambio después es una petición.
      if (previa !== undefined && h !== previa) this.actividad.set(s.id, ahora);
    }
    const apagados: string[] = [];
    const motivos = new Set<string>();
    const porDefecto = await this.d.ramaPorDefecto().catch(() => null);
    /** Conexiones abiertas a las bases (se leen una sola vez por vuelta, y solo si hace falta). */
    let conexiones: Promise<Set<number> | null> | null = null;
    for (const r of [...this.reclamos.values()]) {
      if (!(await this.d.encendido(r.id).catch(() => false))) {
        this.reclamos.delete(r.id);
        continue;
      }
      const plazo = plazoDe(r, sitios);
      if (plazo === null) continue;
      // Sitios cuyo uso lo mantiene vivo: los que lo pidieron y los demás que lo usan.
      const usan = sitios.filter((s) => r.sitios.has(s.id) || usaServicio(s, r, porDefecto));
      const ultima = Math.max(0, ...usan.map((s) => this.actividad.get(s.id) ?? 0));
      if (ahora - ultima < plazo * 60_000) continue;
      // Ya no es el proceso que se encendió aquí (se reinició o lo encendió otro): se suelta.
      const pid = await this.d.pid(r.id).catch(() => null);
      if (r.pid === null || pid !== r.pid) {
        this.reclamos.delete(r.id);
        continue;
      }
      // Una base con conexiones abiertas está en uso aunque el sitio no reciba peticiones (un
      // worker de colas, un cliente SQL). Si no se pueden leer, tampoco se apaga.
      if (r.tipo === 'datos') {
        conexiones ??= this.d.puertosConConexiones().catch(() => null);
        const abiertas = await conexiones;
        if (!abiertas || r.puerto === undefined || abiertas.has(r.puerto)) continue;
      }
      try {
        await this.d.detener(r.id);
        this.reclamos.delete(r.id);
        apagados.push(r.nombre);
        for (const s of sitios) if (r.sitios.has(s.id)) motivos.add(s.dominio);
      } catch (e) {
        console.error(`No se pudo apagar ${r.nombre} por inactividad:`, mensajeDe(e));
      }
    }
    if (apagados.length > 0) this.d.avisarApagado?.(apagados, [...motivos]);
    if (this.reclamos.size === 0) this.pararVigilancia();
    return apagados;
  }

  private arrancarVigilancia(): void {
    if (this.temporizador) return;
    this.temporizador = setInterval(() => void this.revisar(), INTERVALO_BAJO_DEMANDA_MS);
    this.temporizador.unref?.();
  }

  private pararVigilancia(): void {
    if (this.temporizador) clearInterval(this.temporizador);
    this.temporizador = null;
  }

  /** Al cerrar la app: deja de vigilar (lo encendido se apaga con el resto, o se queda). */
  cerrar(): void {
    this.pararVigilancia();
    this.reclamos.clear();
  }
}

/**
 * ¿El uso del sitio mantiene vivo ese servicio? El PHP de una rama, solo los sitios de esa rama;
 * Apache, solo los sitios servidos con Apache.
 * Nginx y las bases, cualquier sitio: es lo prudente (el `.env` de los demás no se vuelve a leer
 * cada minuto, y apagar una base que otro proyecto está usando sería peor que dejarla encendida).
 */
function usaServicio(s: Sitio, r: Reclamo, porDefecto: string | null): boolean {
  if (r.tipo === 'php') return r.id === `php-${s.php ?? porDefecto ?? ''}` || r.sitios.has(s.id);
  // Apache (G5b): solo lo mantienen los sitios que se sirven con él (Nginx sigue delante).
  if (r.tipo === 'apache') return usaApache(s) || r.sitios.has(s.id);
  return true;
}

/**
 * ¿Se puede saber si el sitio recibe peticiones? Solo con el vhost generado y su registro de
 * acceso propio: un vhost manual (aplicado) puede no escribir en él y `access_log off` lo apaga.
 */
export function accesoMedible(
  s: Pick<Sitio, 'vhostManual' | 'vhostDesactivado' | 'reglasExtra'>,
): boolean {
  const manual =
    typeof s.vhostManual === 'string' &&
    s.vhostManual.trim() !== '' &&
    s.vhostDesactivado !== 'manual';
  const reglas = s.vhostDesactivado === 'reglas' ? '' : s.reglasExtra;
  return !manual && !/\baccess_log\s+off\b/i.test(reglas);
}

/**
 * Minutos sin uso para apagar lo reclamado: el mayor entre los sitios que lo pidieron (el más
 * prudente). Si alguno ya no quiere apagarlo solo (o perdió la opción), null: no se apaga.
 */
function plazoDe(r: Reclamo, sitios: readonly Sitio[]): number | null {
  let plazo = 0;
  for (const id of r.sitios) {
    const b: BajoDemandaSitio | undefined = sitios.find((s) => s.id === id)?.bajoDemanda;
    if (!b || b.apagarTrasMin === null) return null;
    plazo = Math.max(plazo, b.apagarTrasMin);
  }
  return plazo > 0 ? plazo : null;
}
