import { ErrorWolf } from '../errores';
import { detectarLmStudio, PUERTO_LMSTUDIO, type EstadoLmStudio } from '../lobo/localesIa';
import type { FetchIa } from './http';

/**
 * LM Studio en IA › Local, igual que Ollama: se detecta (aplicación y su CLI `lms`), se instala con
 * winget (`ElementLabs.LMStudio`, ver `herramientas/appsWinget.ts`) y su servidor local se
 * arranca con UN botón, ligado SOLO a 127.0.0.1:
 *
 *   lms server start --port 1234 --bind 127.0.0.1
 *
 * (`--bind` es la bandera documentada en lmstudio.ai/docs/cli/server-start; su valor por omisión
 * ya es 127.0.0.1, pero se pasa explícito para no heredar `LMS_SERVER_HOST` ni un ajuste de «red
 * local»). `lms` va por su ruta absoluta (`~/.lmstudio/bin`), sin shell, con argumentos fijos y sin
 * la variable `LMS_SERVER_HOST` de la sesión. WolfCore Dev nunca descarga, carga ni borra modelos.
 */
export const HOST_LMSTUDIO = '127.0.0.1';
export const ARGS_SERVIDOR_LMSTUDIO: readonly string[] = [
  'server',
  'start',
  '--port',
  String(PUERTO_LMSTUDIO),
  '--bind',
  HOST_LMSTUDIO,
];
export const COMANDO_SERVIDOR_LMSTUDIO = `lms ${ARGS_SERVIDOR_LMSTUDIO.join(' ')}`;
const PLAZO_SERVIDOR_MS = 90_000;

export interface EstadoLmStudioLocal extends EstadoLmStudio {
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
  /** Puerto del servidor (pruebas); la app usa siempre el 1234. */
  puerto?: number;
}

export class LmStudioLocal {
  private iniciando = false;

  constructor(private readonly d: DepsLmStudioLocal) {}

  private async lms(): Promise<string | null> {
    const r = this.d.rutas().lms;
    return r && (await this.d.existe(r)) ? r : null;
  }

  async estado(): Promise<EstadoLmStudioLocal> {
    const servidor = await detectarLmStudio({
      fetch: this.d.fetch,
      ...(this.d.puerto ? { puerto: this.d.puerto } : {}),
    });
    const lms = await this.lms();
    let app = false;
    for (const a of this.d.rutas().apps) if (!app && (await this.d.existe(a))) app = true;
    return {
      ...servidor,
      instalado: app || lms !== null || servidor.estado === 'encendido',
      cli: lms !== null,
      comando: COMANDO_SERVIDOR_LMSTUDIO,
    };
  }

  /** Arranca el servidor de LM Studio en 127.0.0.1:1234. Exige `confirmado === true`. */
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
      const r = await this.d.ejecutar(lms, [...ARGS_SERVIDOR_LMSTUDIO], PLAZO_SERVIDOR_MS, {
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
