import { ErrorWolf } from '../errores';
import type { Ejecutor, Lanzador } from '../plataforma/tipos';

/**
 * Máquina de Podman (ronda usuario). En Windows Podman no corre contenedores por sí solo: necesita
 * una máquina virtual (WSL o Hyper-V) creada con `podman machine init`. Aquí se lee su estado
 * (`machine list --format json` y `machine inspect`) y se crea, enciende o apaga **solo** la
 * máquina predeterminada, siempre con la CLI por su ruta absoluta (la que resolvió la detección),
 * sin shell y con argumentos fijos. El nombre de la máquina sale de la propia lista de Podman y se
 * valida con una expresión estricta antes de pasarlo.
 *
 * Crear descarga la imagen oficial de la máquina (~1 GB) y exige `confirmado === true`; se puede
 * cancelar (se mata el proceso y su árbol). Apagar detiene todos los contenedores de la máquina:
 * también exige confirmación. Nunca se borra una máquina (`machine rm`) ni se cambia su
 * configuración (`machine set`).
 */

export type EstadoMaquina =
  'sin_podman' | 'sin_maquina' | 'apagada' | 'encendiendo' | 'encendida' | 'desconocido';

export type OperacionMaquina = 'crear' | 'encender' | 'apagar';

export interface EstadoMaquinaPodman {
  estado: EstadoMaquina;
  /** Ruta absoluta de `podman.exe` (null sin Podman). */
  ruta: string | null;
  /** Nombre de la máquina predeterminada (o la primera); null si no hay. */
  nombre: string | null;
  /** Máquinas que tiene Podman. */
  maquinas: number;
  /** `wsl`, `hyperv`… según Podman. */
  proveedor: string | null;
  cpus: number | null;
  memoriaMiB: number | null;
  discoGiB: number | null;
  /** Operación en marcha desde WolfCore Dev, si la hay. */
  operacion: OperacionMaquina | null;
  /** Últimas líneas de la operación en marcha o de la última (saneadas). */
  lineas: string[];
}

/** Avance de una operación de la máquina (`podman:maquina`). */
export interface ProgresoMaquinaPodman {
  operacion: OperacionMaquina;
  fase: 'linea' | 'fin' | 'error' | 'cancelado';
  linea?: string;
  /** Código de salida de Podman si terminó con error. */
  codigo?: number;
}

export interface DepsMaquinaPodman {
  exec: Ejecutor;
  lanzar: Lanzador;
  /** Ruta absoluta de la CLI de Podman (la misma búsqueda que la detección); null si no está. */
  ubicar: () => Promise<string | null>;
  /** Entorno del hijo (sin CONTAINER_HOST ni conexiones por variable). */
  entorno: () => Record<string, string>;
  emitir?: (p: ProgresoMaquinaPodman) => void;
  /** La máquina cambió: la próxima llamada al motor vuelve a detectar. */
  invalidar: () => void;
  plazos?: { leerMs?: number; crearMs?: number; encenderMs?: number; apagarMs?: number };
}

export const RE_NOMBRE_MAQUINA = /^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,63}$/;
const PLAZO_LEER_MS = 20_000;
/** Crear descarga ~1 GB y prepara WSL: puede tardar. */
const PLAZO_CREAR_MS = 45 * 60_000;
const PLAZO_ENCENDER_MS = 5 * 60_000;
const PLAZO_APAGAR_MS = 3 * 60_000;
const MAX_LINEAS = 200;
const MAX_LINEA = 300;

/** Argumentos fijos de cada operación (el nombre se añade validado). */
export const ARGS_MAQUINA: Record<OperacionMaquina, readonly string[]> = {
  crear: ['machine', 'init', '--now'],
  encender: ['machine', 'start'],
  apagar: ['machine', 'stop'],
};

interface MaquinaListada {
  nombre: string;
  predeterminada: boolean;
  encendida: boolean;
  encendiendo: boolean;
  proveedor: string | null;
  cpus: number | null;
  memoriaMiB: number | null;
  discoGiB: number | null;
}

const num = (v: unknown): number | null => {
  const n =
    typeof v === 'number' ? v : typeof v === 'string' && /^\d{1,20}$/.test(v) ? Number(v) : NaN;
  return Number.isFinite(n) && n >= 0 ? n : null;
};

/** `machine list --format json`: un arreglo de objetos (Name, Default, Running, Starting…). */
export function interpretarListaMaquinas(stdout: string): MaquinaListada[] {
  let datos: unknown;
  try {
    datos = JSON.parse(stdout.trim() || '[]');
  } catch {
    return [];
  }
  if (!Array.isArray(datos)) return [];
  const res: MaquinaListada[] = [];
  for (const x of datos.slice(0, 50)) {
    if (typeof x !== 'object' || x === null) continue;
    const o = x as Record<string, unknown>;
    // Algunas versiones marcan la predeterminada con un `*` al final del nombre.
    const crudo = typeof o['Name'] === 'string' ? o['Name'].replace(/\*$/, '') : '';
    if (!RE_NOMBRE_MAQUINA.test(crudo)) continue;
    const memoria = num(o['Memory']);
    const disco = num(o['DiskSize']);
    res.push({
      nombre: crudo,
      predeterminada:
        o['Default'] === true || (typeof o['Name'] === 'string' && o['Name'].endsWith('*')),
      encendida: o['Running'] === true,
      encendiendo: o['Starting'] === true,
      proveedor:
        typeof o['VMType'] === 'string' && /^[a-z0-9_-]{1,20}$/i.test(o['VMType'])
          ? o['VMType'].toLowerCase()
          : null,
      cpus: num(o['CPUs']),
      // Podman 5+ da bytes (en texto); las versiones viejas, MiB y GiB.
      memoriaMiB:
        memoria === null ? null : memoria > 1 << 20 ? Math.round(memoria / 2 ** 20) : memoria,
      discoGiB: disco === null ? null : disco > 1 << 20 ? Math.round(disco / 2 ** 30) : disco,
    });
  }
  return res;
}

/** `machine inspect <nombre>`: el `State` de la máquina (`running`, `stopped`, `starting`). */
export function estadoDeInspect(stdout: string): 'encendida' | 'apagada' | 'encendiendo' | null {
  try {
    const d: unknown = JSON.parse(stdout);
    const o = (Array.isArray(d) ? d[0] : d) as Record<string, unknown> | undefined;
    const s = typeof o?.['State'] === 'string' ? o['State'].toLowerCase() : '';
    if (s === 'running') return 'encendida';
    if (s === 'starting') return 'encendiendo';
    if (s === 'stopped') return 'apagada';
    return null;
  } catch {
    return null;
  }
}

// eslint-disable-next-line no-control-regex
const RE_CONTROL = /\u001b\[[0-9;?]*[ -/]*[@-~]|[\u0000-\u0008\u000b-\u001f\u007f]/g;

/** Línea de progreso mostrable: sin secuencias ANSI ni controles y acotada. */
export function limpiarLineaMaquina(l: string): string {
  const t = l.replace(RE_CONTROL, '').trim();
  return t.length > MAX_LINEA ? t.slice(0, MAX_LINEA) + '…' : t;
}

export class MaquinaPodman {
  private operacion: OperacionMaquina | null = null;
  private cancelar: AbortController | null = null;
  private lineas: string[] = [];

  constructor(private readonly d: DepsMaquinaPodman) {}

  private plazo(k: 'leerMs' | 'crearMs' | 'encenderMs' | 'apagarMs', def: number): number {
    return this.d.plazos?.[k] ?? def;
  }

  private async listar(ruta: string): Promise<MaquinaListada[] | null> {
    const r = await this.d.exec(ruta, ['machine', 'list', '--format', 'json'], {
      timeoutMs: this.plazo('leerMs', PLAZO_LEER_MS),
      env: this.d.entorno(),
    });
    return r.codigo === 0 ? interpretarListaMaquinas(r.stdout) : null;
  }

  async estado(): Promise<EstadoMaquinaPodman> {
    const base: EstadoMaquinaPodman = {
      estado: 'sin_podman',
      ruta: null,
      nombre: null,
      maquinas: 0,
      proveedor: null,
      cpus: null,
      memoriaMiB: null,
      discoGiB: null,
      operacion: this.operacion,
      lineas: [...this.lineas],
    };
    const ruta = await this.d.ubicar();
    if (!ruta) return base;
    base.ruta = ruta;
    const lista = await this.listar(ruta);
    if (lista === null) return { ...base, estado: 'desconocido' };
    if (lista.length === 0) return { ...base, estado: 'sin_maquina' };
    const m = lista.find((x) => x.predeterminada) ?? lista[0]!;
    let estado: EstadoMaquina = m.encendida
      ? 'encendida'
      : m.encendiendo
        ? 'encendiendo'
        : 'apagada';
    const ins = await this.d.exec(ruta, ['machine', 'inspect', m.nombre], {
      timeoutMs: this.plazo('leerMs', PLAZO_LEER_MS),
      env: this.d.entorno(),
    });
    if (ins.codigo === 0) estado = estadoDeInspect(ins.stdout) ?? estado;
    return {
      ...base,
      estado,
      nombre: m.nombre,
      maquinas: lista.length,
      proveedor: m.proveedor,
      cpus: m.cpus,
      memoriaMiB: m.memoriaMiB,
      discoGiB: m.discoGiB,
    };
  }

  /** Crea la máquina predeterminada y la enciende (`machine init --now`). */
  async crear(confirmado: unknown): Promise<void> {
    if (confirmado !== true) {
      throw new ErrorWolf('contenedores.sin_confirmar', 'Falta confirmar la acción.');
    }
    const ruta = await this.rutaLibre();
    const lista = await this.listar(ruta);
    if (lista === null) {
      throw new ErrorWolf('contenedores.no_responde', 'podman no responde.', { motor: 'podman' });
    }
    if (lista.length > 0) {
      throw new ErrorWolf('contenedores.maquina_existe', 'Podman ya tiene una máquina.');
    }
    await this.correr(
      'crear',
      ruta,
      [...ARGS_MAQUINA.crear],
      this.plazo('crearMs', PLAZO_CREAR_MS),
    );
  }

  async encender(): Promise<void> {
    const { ruta, nombre } = await this.predeterminada();
    await this.correr(
      'encender',
      ruta,
      [...ARGS_MAQUINA.encender, nombre],
      this.plazo('encenderMs', PLAZO_ENCENDER_MS),
    );
  }

  /** Apagar detiene todos los contenedores de la máquina: exige confirmación. */
  async apagar(confirmado: unknown): Promise<void> {
    if (confirmado !== true) {
      throw new ErrorWolf('contenedores.sin_confirmar', 'Falta confirmar la acción.');
    }
    const { ruta, nombre } = await this.predeterminada();
    await this.correr(
      'apagar',
      ruta,
      [...ARGS_MAQUINA.apagar, nombre],
      this.plazo('apagarMs', PLAZO_APAGAR_MS),
    );
  }

  /** Corta la operación en marcha (crear o encender); false si no había. */
  cancelarOperacion(): boolean {
    if (!this.cancelar) return false;
    this.cancelar.abort();
    return true;
  }

  cerrar(): void {
    this.cancelar?.abort();
  }

  private async rutaLibre(): Promise<string> {
    if (this.operacion) {
      throw new ErrorWolf('contenedores.maquina_ocupada', 'Ya hay una operación en marcha.');
    }
    const ruta = await this.d.ubicar();
    if (!ruta) {
      throw new ErrorWolf('contenedores.sin_motor', 'podman no está instalado.', {
        motor: 'podman',
      });
    }
    return ruta;
  }

  private async predeterminada(): Promise<{ ruta: string; nombre: string }> {
    const ruta = await this.rutaLibre();
    const lista = await this.listar(ruta);
    if (lista === null) {
      throw new ErrorWolf('contenedores.no_responde', 'podman no responde.', { motor: 'podman' });
    }
    const m = lista.find((x) => x.predeterminada) ?? lista[0];
    if (!m) throw new ErrorWolf('contenedores.sin_maquina', 'Podman no tiene una máquina.');
    return { ruta, nombre: m.nombre };
  }

  private async correr(
    op: OperacionMaquina,
    ruta: string,
    args: string[],
    plazoMs: number,
  ): Promise<void> {
    if (this.operacion) {
      throw new ErrorWolf('contenedores.maquina_ocupada', 'Ya hay una operación en marcha.');
    }
    this.operacion = op;
    this.lineas = [];
    const ctl = new AbortController();
    this.cancelar = ctl;
    let porPlazo = false;
    const reloj = setTimeout(() => {
      porPlazo = true;
      ctl.abort();
    }, plazoMs);
    const emitir = (p: ProgresoMaquinaPodman): void => {
      try {
        this.d.emitir?.(p);
      } catch {
        /* la interfaz no debe cortar la operación */
      }
    };
    try {
      const r = await this.d.lanzar(ruta, args, {
        env: this.d.entorno(),
        senal: ctl.signal,
        cortarEnRetorno: true,
        alLinea: (l) => {
          const t = limpiarLineaMaquina(l);
          if (!t) return;
          this.lineas.push(t);
          if (this.lineas.length > MAX_LINEAS)
            this.lineas.splice(0, this.lineas.length - MAX_LINEAS);
          emitir({ operacion: op, fase: 'linea', linea: t });
        },
      });
      if (ctl.signal.aborted) throw new Error('Cancelado');
      if (r.codigo !== 0) {
        emitir({ operacion: op, fase: 'error', codigo: r.codigo });
        throw new ErrorWolf(
          'contenedores.maquina_fallo',
          `podman machine terminó con el código ${r.codigo}.`,
          { codigo: r.codigo },
        );
      }
      emitir({ operacion: op, fase: 'fin' });
    } catch (e) {
      if (e instanceof ErrorWolf) throw e;
      if (ctl.signal.aborted) {
        emitir({ operacion: op, fase: porPlazo ? 'error' : 'cancelado' });
        if (porPlazo) {
          throw new ErrorWolf('contenedores.maquina_plazo', 'La operación tardó demasiado.');
        }
        throw new ErrorWolf('contenedores.maquina_cancelada', 'Operación cancelada.');
      }
      emitir({ operacion: op, fase: 'error' });
      throw new ErrorWolf('contenedores.maquina_fallo', 'No se pudo ejecutar podman machine.', {
        codigo: -1,
      });
    } finally {
      clearTimeout(reloj);
      this.operacion = null;
      this.cancelar = null;
      this.d.invalidar();
    }
  }
}
