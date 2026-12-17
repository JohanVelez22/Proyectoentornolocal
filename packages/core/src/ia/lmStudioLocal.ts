import { ErrorWolf } from '../errores';
import { detectarLmStudio, PUERTO_LMSTUDIO, type EstadoLmStudio } from '../lobo/localesIa';
import type { FetchIa } from './http';
import { etiquetarLmStudio, fichasLmStudio, type ModeloLmStudio } from './lmStudioModelos';

/**
 * LM Studio en IA › Local, igual que Ollama: se detecta (aplicación y su CLI `lms`), se instala con
 * winget (`ElementLabs.LMStudio`, ver `plataforma/appsWingetWin.ts`) y su servidor local se
 * arranca con UN botón, ligado SOLO a 127.0.0.1:
 *
 *   lms server start --port <puerto> --bind 127.0.0.1
 *
 * (`--bind` es la bandera documentada en lmstudio.ai/docs/cli/server-start; su valor por omisión
 * ya es 127.0.0.1, pero se pasa explícito para no heredar `LMS_SERVER_HOST` ni un ajuste de «red
 * local»). `lms` va por su ruta absoluta (`~/.lmstudio/bin`), sin shell, con argumentos fijos y sin
 * la variable `LMS_SERVER_HOST` de la sesión. WolfCore Dev nunca descarga, carga ni borra modelos.
 */
export const HOST_LMSTUDIO = '127.0.0.1';
/**
 * Argumentos de `lms` para un puerto (el que se configure, 1234 por defecto). La interfaz es fija:
 * cambiar el puerto nunca cambia `--bind 127.0.0.1`.
 */
export function argsServidorLmStudio(puerto: number): string[] {
  if (!Number.isInteger(puerto) || puerto < 1024 || puerto > 65535) {
    throw new Error('Puerto de LM Studio no válido');
  }
  return ['server', 'start', '--port', String(puerto), '--bind', HOST_LMSTUDIO];
}
export const ARGS_SERVIDOR_LMSTUDIO: readonly string[] = argsServidorLmStudio(PUERTO_LMSTUDIO);
export const comandoServidorLmStudio = (puerto: number): string =>
  `lms ${argsServidorLmStudio(puerto).join(' ')}`;
const PLAZO_SERVIDOR_MS = 90_000;

export interface EstadoLmStudioLocal extends EstadoLmStudio {
  /** Con sus etiquetas (visión, código, razonamiento…), como los de Ollama. */
  modelos: ModeloLmStudio[];
  /** La aplicación (o su CLI) está en este equipo. */
  instalado: boolean;
  /** La CLI `lms` existe (aparece tras abrir LM Studio una vez). */
  cli: boolean;
  /** Lo que se ejecuta al pulsar «Iniciar servidor». */
  comando: string;
}

export type EjecutarLms = (
  archivo: string,
  args: string[],
  plazoMs: number,
  entorno: Record<string, string | undefined>,
) => Promise<{ codigo: number; salida: string }>;

export interface DepsLmStudioLocal {
  rutas: () => { apps: string[]; lms: string | null };
  existe: (ruta: string) => Promise<boolean>;
  ejecutar: EjecutarLms;
  fetch: FetchIa;
  /** Abre LM Studio (el programa, separado de la app) por su ruta absoluta; solo si hace falta. */
  abrirPrograma?: (ruta: string) => Promise<void>;
  /** Puerto configurado (`Config.servicios.localesIa.lmstudio.puerto`; 1234 por defecto). */
  puerto?: () => Promise<number>;
}

export class LmStudioLocal {
  private iniciando = false;

  constructor(private readonly d: DepsLmStudioLocal) {}

  private async lms(): Promise<string | null> {
    const r = this.d.rutas().lms;
    return r && (await this.d.existe(r)) ? r : null;
  }

  private async puerto(): Promise<number> {
    return this.d.puerto ? this.d.puerto() : PUERTO_LMSTUDIO;
  }

  async estado(): Promise<EstadoLmStudioLocal> {
    const puerto = await this.puerto();
    const servidor = await detectarLmStudio({ fetch: this.d.fetch, puerto });
    const fichas = servidor.modelos.length
      ? await fichasLmStudio(this.d.fetch, puerto)
      : new Map<string, never>();
    const lms = await this.lms();
    let app = false;
    for (const a of this.d.rutas().apps) if (!app && (await this.d.existe(a))) app = true;
    return {
      ...servidor,
      modelos: servidor.modelos.map((m) => etiquetarLmStudio(m, fichas.get(m.modelo))),
      instalado: app || lms !== null || servidor.estado === 'encendido',
      cli: lms !== null,
      comando: comandoServidorLmStudio(puerto),
    };
  }

  /**
   * Abre la aplicación de LM Studio (a petición de la persona) para que cree su herramienta `lms`
   * la primera vez. Va por la ruta absoluta de su instalación (carpeta Programs de LOCALAPPDATA o
   * ProgramFiles), sin shell. Con LM Studio ya abierto no hace nada raro: Windows lo reutiliza.
   */
  async abrir(): Promise<void> {
    let exe: string | null = null;
    for (const a of this.d.rutas().apps) if (!exe && (await this.d.existe(a))) exe = a;
    if (!exe || !this.d.abrirPrograma) {
      throw new ErrorWolf('ia.lmstudio_sin_app', 'No se encontró LM Studio en este equipo.');
    }
    try {
      await this.d.abrirPrograma(exe);
    } catch {
      throw new ErrorWolf('ia.lmstudio_sin_app', 'No se pudo abrir LM Studio.');
    }
  }

  /** Arranca el servidor de LM Studio en 127.0.0.1:<puerto>. Exige `confirmado === true`. */
  async iniciarServidor(confirmado: unknown): Promise<EstadoLmStudioLocal> {
    if (confirmado !== true) {
      throw new ErrorWolf(
        'herramientas.config_sin_confirmar',
        'Confirme el cambio antes de continuar.',
      );
    }
    const antes = await this.estado();
    if (antes.estado === 'encendido') return antes;
    const lms = await this.lms();
    if (!lms) {
      throw new ErrorWolf(
        'ia.lmstudio_sin_cli',
        'No se encontró la CLI de LM Studio (lms): abra LM Studio una vez y vuelva a intentarlo.',
      );
    }
    if (this.iniciando) {
      throw new ErrorWolf('herramientas.pieza_ocupado', 'Ya hay una instalación en curso.');
    }
    this.iniciando = true;
    try {
      // Sin LMS_SERVER_HOST de la sesión: la interfaz la fija `--bind`, nada más.
      const args = argsServidorLmStudio(await this.puerto());
      const r = await this.d.ejecutar(lms, args, PLAZO_SERVIDOR_MS, {
        LMS_SERVER_HOST: undefined,
      });
      if (r.codigo !== 0) {
        throw new ErrorWolf(
          'ia.lmstudio_servidor_fallo',
          'No se pudo iniciar el servidor de LM Studio.',
          { codigo: r.codigo },
        );
      }
    } finally {
      this.iniciando = false;
    }
    return this.estado();
  }
}
