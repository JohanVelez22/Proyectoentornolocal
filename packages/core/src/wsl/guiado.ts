import { ErrorWolf } from '../errores';
import type { PlataformaCompleta } from '../plataforma/tipos';
import {
  esDistroInstalable,
  type DiagnosticoWsl,
  type DistroWslInstalable,
  type TriEstado,
} from '../plataforma/wslGuiadoWin';
import type { RegistroPaso } from '../plataforma/pasosElevadosWin';

/**
 * WSL guiado (G3s). Lee el estado sin administrador y, SOLO con la confirmación firme de la
 * persona (`confirmado === true`, el diálogo de la ventana), instala WSL con UN permiso de
 * administrador (UAC). Nunca reinicia por su cuenta: el reinicio es otra acción, con su propia
 * confirmación, que programa `shutdown.exe /r /t 60` y se puede cancelar.
 */
export type EtapaWsl =
  'no-instalado' | 'virtualizacion-apagada' | 'reinicio-pendiente' | 'sin-distribucion' | 'listo';

export interface EstadoWslGuiado extends DiagnosticoWsl {
  etapa: EtapaWsl;
  /** Distribución que se usa al escribir `wsl` (la predeterminada, o la primera no interna). */
  distroPrincipal: string | null;
  /**
   * ¿Ya se creó el usuario de Linux en esa distribución? «no» mientras su usuario por omisión sea
   * root (aún no se abrió por primera vez); «desconocido» si no se pudo leer.
   */
  usuarioCreado: TriEstado;
  /** Hora (Unix, ms) del reinicio programado por esta app, o null; sirve para mostrar «Cancelar». */
  reinicioProgramadoMs: number | null;
}

export type EstadoInstalacionWsl = 'instalado' | 'cancelado' | 'tiempo' | 'fallo';

export interface ResultadoInstalacionWsl {
  estado: EstadoInstalacionWsl;
  /** Qué se ejecutó y cómo salió cada paso. */
  pasos: RegistroPaso[];
  /** Hace falta reiniciar para terminar (el motor aún no responde tras instalar). */
  reinicioNecesario: boolean;
  diagnostico: EstadoWslGuiado;
}

type PlataformaWslGuiado = Pick<
  PlataformaCompleta,
  | 'wslDiagnostico'
  | 'wslDistribucionesEnLinea'
  | 'instalarWsl'
  | 'programarReinicio'
  | 'cancelarReinicio'
>;

export interface DepsWslGuiado {
  plataforma: PlataformaWslGuiado;
  /** Reloj (por defecto, `Date.now`); las pruebas ponen uno propio. */
  ahora?: () => number;
}

const sinConfirmar = (): ErrorWolf =>
  new ErrorWolf('wsl.sin_confirmar', 'Confirme la acción en el diálogo antes de continuar.');

/** Distribución principal y si ya tiene usuario propio (P3, paso «Crear el usuario»). */
export function usuarioDe(d: DiagnosticoWsl): {
  distroPrincipal: string | null;
  usuarioCreado: TriEstado;
} {
  const propias = d.lista.distribuciones.filter((x) => !x.interna);
  const principal = propias.find((x) => x.porDefecto) ?? propias[0];
  if (!principal) return { distroPrincipal: null, usuarioCreado: 'no' };
  const uid = d.uidPorDistro?.[principal.nombre];
  return {
    distroPrincipal: principal.nombre,
    usuarioCreado: uid === undefined ? 'desconocido' : uid === 0 ? 'no' : 'si',
  };
}

export function etapaDe(d: DiagnosticoWsl): EtapaWsl {
  const hayDistro = d.lista.distribuciones.some((x) => !x.interna);
  if (d.motor === 'si') return hayDistro ? 'listo' : 'sin-distribucion';
  if (d.virtualizacion === 'no') return 'virtualizacion-apagada';
  if (d.reinicioPendiente === 'si') return 'reinicio-pendiente';
  return 'no-instalado';
}

export class WslGuiado {
  private instalando = false;
  /** Hora del reinicio programado, en memoria del servicio (no sobrevive a cerrar la app). */
  private reinicioMs: number | null = null;

  constructor(private readonly d: DepsWslGuiado) {}

  async estado(): Promise<EstadoWslGuiado> {
    const x = await this.d.plataforma.wslDiagnostico();
    const ahora = (this.d.ahora ?? Date.now)();
    if (this.reinicioMs !== null && ahora >= this.reinicioMs) this.reinicioMs = null;
    return {
      ...x,
      etapa: etapaDe(x),
      ...usuarioDe(x),
      reinicioProgramadoMs: this.reinicioMs,
    };
  }

  /** Distribuciones que se ofrecen instalar (lista cerrada). */
  distrosOfrecidas(): Promise<DistroWslInstalable[]> {
    return this.d.plataforma.wslDistribucionesEnLinea();
  }

  /**
   * Instala WSL con un UAC. `distro`: de la lista cerrada, o `null` para solo el motor. Antes de
   * pedir el permiso vuelve a leer el estado: con la virtualización apagada en el firmware no se
   * pide nada. El resultado trae el registro de lo ejecutado; un UAC cancelado o vencido no es un
   * error.
   */
  async instalar(distro: unknown, confirmado: unknown): Promise<ResultadoInstalacionWsl> {
    if (confirmado !== true) throw sinConfirmar();
    if (distro !== null && !esDistroInstalable(distro)) {
      throw new ErrorWolf('wsl.distro_invalida', 'Esa distribución no existe o no se puede abrir.');
    }
    if (this.instalando) {
      throw new ErrorWolf('wsl.ocupado', 'Ya hay una instalación de WSL en curso.');
    }
    this.instalando = true;
    try {
      const antes = await this.estado();
      if (antes.virtualizacion === 'no') {
        throw new ErrorWolf(
          'wsl.virtualizacion_apagada',
          'La virtualización está desactivada en el firmware (BIOS/UEFI) de este equipo.',
        );
      }
      const r = await this.d.plataforma.instalarWsl(distro);
      const estado: EstadoInstalacionWsl = r.resultado.ok
        ? 'instalado'
        : r.resultado.motivo === 'cancelado'
          ? 'cancelado'
          : r.resultado.motivo === 'tiempo'
            ? 'tiempo'
            : 'fallo';
      const diagnostico = await this.estado();
      return {
        estado,
        pasos: r.pasos,
        reinicioNecesario: estado === 'instalado' && diagnostico.motor !== 'si',
        diagnostico,
      };
    } finally {
      this.instalando = false;
    }
  }

  /**
   * Programa el reinicio en 60 s (cancelable). Confirmación SEPARADA de la de instalar: nada
   * reinicia el equipo sin que la persona lo pida aquí.
   */
  async reiniciar(confirmado: unknown): Promise<{ programado: true }> {
    if (confirmado !== true) throw sinConfirmar();
    const r = await this.d.plataforma.programarReinicio();
    if (!r.ok) {
      throw new ErrorWolf('wsl.reinicio_fallo', 'No se pudo programar el reinicio.');
    }
    this.reinicioMs = (this.d.ahora ?? Date.now)() + 60_000;
    return { programado: true };
  }

  async cancelarReinicio(): Promise<{ cancelado: true }> {
    const r = await this.d.plataforma.cancelarReinicio();
    if (!r.ok) {
      throw new ErrorWolf(
        'wsl.reinicio_fallo',
        'No se pudo cancelar el reinicio (quizá no había uno).',
      );
    }
    this.reinicioMs = null;
    return { cancelado: true };
  }
}
