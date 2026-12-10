import { ErrorWolf } from '../errores';
import type { RegistroPaso } from '../plataforma/pasosElevadosWin';
import type { DisponibilidadSandbox } from '../plataforma/sandboxWin';
import type { PlataformaCompleta } from '../plataforma/tipos';

/**
 * Activar Windows Sandbox paso a paso (P1, 11-dic), con el mismo patrón que WSL guiado: el estado
 * se lee sin administrador; activar pide UN permiso de administrador SOLO con la confirmación
 * firme de la persona (`confirmado === true`); nunca reinicia por su cuenta: el reinicio es otra
 * acción, con su propia confirmación, que programa `shutdown.exe /r /t 60` y se puede cancelar.
 */
export interface EstadoSandboxGuiado extends DisponibilidadSandbox {
  /** Hora (Unix, ms) del reinicio programado por esta app, o null; sirve para mostrar «Cancelar». */
  reinicioProgramadoMs: number | null;
}

export type EstadoActivacionSandbox = 'activado' | 'cancelado' | 'tiempo' | 'fallo';

export interface ResultadoActivacionSandbox {
  estado: EstadoActivacionSandbox;
  pasos: RegistroPaso[];
  /** Tras activar, Windows pone el Sandbox al reiniciar. */
  reinicioNecesario: boolean;
  diagnostico: EstadoSandboxGuiado;
}

type PlataformaSandboxGuiado = Pick<
  PlataformaCompleta,
  'windowsSandbox' | 'activarWindowsSandbox' | 'programarReinicio' | 'cancelarReinicio'
>;

export interface DepsSandboxGuiado {
  plataforma: PlataformaSandboxGuiado;
  ahora?: () => number;
}

const sinConfirmar = (): ErrorWolf =>
  new ErrorWolf('sandbox.sin_confirmar', 'Confirme la acción en el diálogo antes de continuar.');

export class SandboxGuiado {
  private activando = false;
  private reinicioMs: number | null = null;

  constructor(private readonly d: DepsSandboxGuiado) {}

  private ahora(): number {
    return (this.d.ahora ?? Date.now)();
  }

  async estado(): Promise<EstadoSandboxGuiado> {
    const x = await this.d.plataforma.windowsSandbox();
    if (this.reinicioMs !== null && this.ahora() >= this.reinicioMs) this.reinicioMs = null;
    return { ...x, reinicioProgramadoMs: this.reinicioMs };
  }

  /**
   * Activa la característica con un UAC. Antes vuelve a leer el estado: si ya está, si es Home, si
   * la virtualización está apagada o si espera un reinicio, no pide nada. Un UAC cancelado o
   * vencido no es un error.
   */
  async activar(confirmado: unknown): Promise<ResultadoActivacionSandbox> {
    if (confirmado !== true) throw sinConfirmar();
    if (this.activando) {
      throw new ErrorWolf('sandbox.ocupado', 'Ya se está activando Windows Sandbox.');
    }
    this.activando = true;
    try {
      const antes = await this.estado();
      if (antes.disponible || antes.activable !== true) {
        throw new ErrorWolf(
          'sandbox.no_activable',
          'Windows Sandbox no se puede activar desde aquí en este momento.',
        );
      }
      const r = await this.d.plataforma.activarWindowsSandbox();
      const estado: EstadoActivacionSandbox = r.resultado.ok
        ? 'activado'
        : r.resultado.motivo === 'cancelado'
          ? 'cancelado'
          : r.resultado.motivo === 'tiempo'
            ? 'tiempo'
            : 'fallo';
      const diagnostico = await this.estado();
      return {
        estado,
        pasos: r.pasos,
        reinicioNecesario: estado === 'activado' && !diagnostico.disponible,
        diagnostico,
      };
    } finally {
      this.activando = false;
    }
  }

  /** Programa el reinicio en 60 s (cancelable), con su propia confirmación. */
  async reiniciar(confirmado: unknown): Promise<{ programado: true }> {
    if (confirmado !== true) throw sinConfirmar();
    const r = await this.d.plataforma.programarReinicio();
    if (!r.ok) throw new ErrorWolf('sandbox.reinicio_fallo', 'No se pudo programar el reinicio.');
    this.reinicioMs = this.ahora() + 60_000;
    return { programado: true };
  }

  async cancelarReinicio(): Promise<{ cancelado: true }> {
    const r = await this.d.plataforma.cancelarReinicio();
    if (!r.ok) {
      throw new ErrorWolf(
        'sandbox.reinicio_fallo',
        'No se pudo cancelar el reinicio (quizá no había uno).',
      );
    }
    this.reinicioMs = null;
    return { cancelado: true };
  }
}
