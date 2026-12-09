import { ErrorWolf } from '../errores';
import type { EdicionWindows } from '../plataforma/edicionWin';
import type { ProteccionSistema } from '../plataforma/proteccionSistemaWin';
import type { RegistroPaso } from '../plataforma/pasosElevadosWin';
import type { PlataformaCompleta } from '../plataforma/tipos';

/**
 * Cambio de Windows Home a Pro (G3s, a petición de la persona). Es el cambio de edición oficial
 * con la clave genérica pública de actualización: NO es una licencia, y Windows queda en Pro SIN
 * ACTIVAR hasta que la persona compre e introduzca una licencia original. Exige DOS confirmaciones
 * estrictas (`=== true`: el diálogo y la casilla «Entiendo que Windows quedará sin activar»),
 * vuelve a leer la edición y solo sigue si es Home. Un solo UAC.
 */
type PlataformaEdicionPro = Pick<
  PlataformaCompleta,
  | 'edicionWindows'
  | 'cambiarEdicionAPro'
  | 'crearPuntoRestauracion'
  | 'proteccionSistema'
  | 'abrirProteccionSistema'
>;

export interface DepsEdicionPro {
  plataforma: PlataformaEdicionPro;
}

export type EstadoCambioPro = 'hecho' | 'cancelado' | 'tiempo' | 'fallo';
export type EstadoPuntoRestauracion =
  'creado' | 'cancelado' | 'tiempo' | 'proteccion-apagada' | 'reciente' | 'fallo';

export interface ResultadoCambioPro {
  estado: EstadoCambioPro;
  /** Qué se ejecutó y cómo salió cada paso. */
  pasos: RegistroPaso[];
  /** Windows reiniciará (o pedirá reiniciar) para terminar el cambio. */
  reinicioEsperado: boolean;
}

const sinConfirmar = (): ErrorWolf =>
  new ErrorWolf('edicion.sin_confirmar', 'Confirme la acción en el diálogo antes de continuar.');

export class EdicionPro {
  private ocupado = false;

  constructor(private readonly d: DepsEdicionPro) {}

  estado(): Promise<EdicionWindows | null> {
    return this.d.plataforma.edicionWindows();
  }

  /** Protección del sistema (solo lectura, sin administrador): se muestra ANTES de pedir un UAC. */
  proteccion(): Promise<ProteccionSistema> {
    return this.d.plataforma.proteccionSistema();
  }

  /** Abre «Protección del sistema» (sin argumentos, sin elevar). */
  async abrirProteccion(): Promise<{ abierta: boolean }> {
    return { abierta: await this.d.plataforma.abrirProteccionSistema() };
  }

  /** Crea un punto de restauración (elevado). Si la Protección del sistema está apagada, lo dice. */
  async crearPuntoRestauracion(confirmado: unknown): Promise<{ estado: EstadoPuntoRestauracion }> {
    if (confirmado !== true) throw sinConfirmar();
    if (this.ocupado) throw new ErrorWolf('edicion.ocupado', 'Ya hay una acción en curso.');
    this.ocupado = true;
    try {
      const r = await this.d.plataforma.crearPuntoRestauracion();
      if (r.ok) return { estado: 'creado' };
      if (r.motivo === 'cancelado') return { estado: 'cancelado' };
      if (r.motivo === 'tiempo') return { estado: 'tiempo' };
      if (r.detalle === 'proteccion-sistema') return { estado: 'proteccion-apagada' };
      if (r.detalle === 'punto-reciente') return { estado: 'reciente' };
      return { estado: 'fallo' };
    } finally {
      this.ocupado = false;
    }
  }

  async cambiarAPro(confirmado: unknown, entiendeSinActivar: unknown): Promise<ResultadoCambioPro> {
    if (confirmado !== true) throw sinConfirmar();
    if (entiendeSinActivar !== true) {
      throw new ErrorWolf(
        'edicion.sin_entender',
        'Marque la casilla que confirma que Windows quedará sin activar.',
      );
    }
    if (this.ocupado) throw new ErrorWolf('edicion.ocupado', 'Ya hay una acción en curso.');
    this.ocupado = true;
    try {
      const edicion = await this.d.plataforma.edicionWindows();
      if (edicion === null) {
        throw new ErrorWolf('edicion.no_leida', 'No se pudo leer la edición de Windows.');
      }
      if (edicion.clase !== 'home') {
        throw new ErrorWolf('edicion.no_es_home', 'Este Windows no es una edición Home.');
      }
      const r = await this.d.plataforma.cambiarEdicionAPro();
      const estado: EstadoCambioPro = r.resultado.ok
        ? 'hecho'
        : r.resultado.motivo === 'cancelado'
          ? 'cancelado'
          : r.resultado.motivo === 'tiempo'
            ? 'tiempo'
            : 'fallo';
      return { estado, pasos: r.pasos, reinicioEsperado: estado === 'hecho' };
    } finally {
      this.ocupado = false;
    }
  }
}
