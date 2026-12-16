import { spawn } from 'node:child_process';
import { ErrorWolf } from '../errores';
import type { ProgresoIa } from '../eventos';
import { CUANTIZACION, repoValido } from './catalogoLmStudio';
import { errorIa } from './errores';

/**
 * Descarga de un modelo GGUF con la CLI de LM Studio (`lms get`), con el mismo avance, la misma
 * cancelación y la misma barra que la descarga de Ollama.
 *
 *   lms get <owner/repo>@<cuantización> --gguf --yes
 *
 * `lms` va por su ruta absoluta, SIN shell (cada valor es un argumento aparte), con el repositorio
 * y la cuantización ya validados (`REPO_HF`, `CUANTIZACION`). El avance sale del porcentaje que
 * `lms` imprime (se quitan los códigos de color); como el peso total ya se conoce por Hugging Face,
 * el porcentaje se convierte en bytes para la barra. Una sola descarga a la vez por modelo.
 */
export const ARGS_FIJOS_LMS_GET = ['--gguf', '--yes'] as const;

export function argsDescargaLms(repo: string, cuantizacion: string): string[] {
  if (!repoValido(repo) || !CUANTIZACION.test(cuantizacion)) throw errorIa('ia.explorador_nombre');
  return ['get', `${repo}@${cuantizacion.toLowerCase()}`, ...ARGS_FIJOS_LMS_GET];
}

/** Nombre con el que viaja el avance y la cancelación de una descarga de LM Studio. */
export const claveDescargaLms = (repo: string, cuantizacion: string): string =>
  `${repo}@${cuantizacion}`;

/** Corre un programa y avisa de cada trozo de su salida; resuelve con su código (o `null` si lo cortó la señal). */
export type LanzarLms = (
  archivo: string,
  args: string[],
  opciones: {
    entorno: Record<string, string | undefined>;
    senal: AbortSignal;
    alSalir: (texto: string) => void;
  },
) => Promise<{ codigo: number | null }>;

export interface DepsDescargaLms {
  /** Ruta de `lms` si existe; null si no. */
  lms: () => Promise<string | null>;
  lanzar: LanzarLms;
  emitir: (p: ProgresoIa) => void;
  ahora?: () => number;
}

const ANSI = new RegExp(`${String.fromCharCode(27)}\\[[0-9;?]*[A-Za-z]`, 'g');
const PORCENTAJE = /(\d{1,3}(?:[.,]\d+)?)\s*%/g;

/** Último porcentaje (0–100) de un trozo de salida de `lms`; null si no trae ninguno. */
export function porcentajeDeSalida(texto: string): number | null {
  const limpio = texto.replace(ANSI, '');
  let ultimo: number | null = null;
  for (const m of limpio.matchAll(PORCENTAJE)) {
    const n = Number(m[1]!.replace(',', '.'));
    if (Number.isFinite(n) && n >= 0 && n <= 100) ultimo = n;
  }
  return ultimo;
}

export class DescargaLmStudio {
  private readonly en = new Map<string, AbortController>();

  constructor(private readonly d: DepsDescargaLms) {}

  enCurso(clave: string): boolean {
    return this.en.has(clave);
  }

  /** Aborta la descarga en curso; false si no había ninguna. */
  cancelar(clave: string): boolean {
    const c = this.en.get(clave);
    if (!c) return false;
    c.abort();
    return true;
  }

  /**
   * Descarga `repo` con la cuantización dada. `totalBytes` (el peso que dio Hugging Face) solo sirve
   * para la barra. Errores: `ia.lmstudio_sin_cli` (no hay `lms`), `ia.lmstudio_descarga_fallo`
   * (salió con un código distinto de 0) y `ia.cancelado` (se canceló).
   */
  async descargar(repo: string, cuantizacion: string, totalBytes: number): Promise<void> {
    const args = argsDescargaLms(repo, cuantizacion);
    const clave = claveDescargaLms(repo, cuantizacion);
    if (this.en.has(clave)) {
      throw new ErrorWolf(
        'herramientas.pieza_ocupado',
        'Ya hay una descarga de este modelo en curso.',
      );
    }
    const lms = await this.d.lms();
    if (!lms) {
      throw new ErrorWolf(
        'ia.lmstudio_sin_cli',
        'No se encontró la CLI de LM Studio (lms): abra LM Studio una vez y vuelva a intentarlo.',
      );
    }
    const ctl = new AbortController();
    this.en.set(clave, ctl);
    const total = Number.isFinite(totalBytes) && totalBytes > 0 ? Math.round(totalBytes) : 0;
    const inicio = (this.d.ahora ?? Date.now)();
    let pct = 0;
    this.d.emitir({ modelo: clave, estado: 'pulling manifest', completado: 0, total: 0 });
    try {
      const r = await this.d.lanzar(lms, args, {
        // Sin LMS_SERVER_HOST de la sesión: no hace falta y no se hereda.
        entorno: { LMS_SERVER_HOST: undefined },
        senal: ctl.signal,
        alSalir: (texto) => {
          const p = porcentajeDeSalida(texto);
          if (p === null || p <= pct) return;
          pct = p;
          const completado = Math.round((total * p) / 100);
          const seg = Math.max(0.001, ((this.d.ahora ?? Date.now)() - inicio) / 1000);
          const bps = completado / seg;
          this.d.emitir({
            modelo: clave,
            estado: 'pulling',
            completado,
            total,
            ...(total > 0
              ? {
                  general: {
                    completado,
                    total,
                    bytesPorSegundo: bps,
                    segundosRestantes: bps > 0 ? Math.round((total - completado) / bps) : null,
                  },
                }
              : {}),
          });
        },
      });
      if (ctl.signal.aborted || r.codigo === null) throw errorIa('ia.cancelado');
      if (r.codigo !== 0) {
        throw new ErrorWolf(
          'ia.lmstudio_descarga_fallo',
          'LM Studio no pudo descargar el modelo.',
          {
            codigo: r.codigo,
          },
        );
      }
      this.d.emitir({ modelo: clave, estado: 'success', completado: total, total });
    } finally {
      this.en.delete(clave);
    }
  }
}

/**
 * El lanzador real: `spawn` sin shell, sin ventana, con el entorno de la aplicación menos las
 * variables que se piden quitar. La salida se pasa a `alSalir` en trozos; al cancelar se corta el
 * proceso.
 */
export const lanzarLms: LanzarLms = (archivo, args, o) =>
  new Promise((resolver, rechazar) => {
    const env: NodeJS.ProcessEnv = { ...process.env };
    for (const [k, v] of Object.entries(o.entorno)) {
      if (v === undefined) delete env[k];
      else env[k] = v;
    }
    const p = spawn(archivo, args, { windowsHide: true, env, stdio: ['ignore', 'pipe', 'pipe'] });
    const cortar = (): void => {
      p.kill();
    };
    if (o.senal.aborted) cortar();
    o.senal.addEventListener('abort', cortar, { once: true });
    const trozo = (b: Buffer): void => o.alSalir(b.toString('utf8').slice(-2000));
    p.stdout.on('data', trozo);
    p.stderr.on('data', trozo);
    p.once('error', () => {
      o.senal.removeEventListener('abort', cortar);
      rechazar(
        new ErrorWolf(
          'ia.lmstudio_sin_cli',
          'No se encontró la CLI de LM Studio (lms): abra LM Studio una vez y vuelva a intentarlo.',
        ),
      );
    });
    p.once('close', (codigo) => {
      o.senal.removeEventListener('abort', cortar);
      resolver({ codigo: o.senal.aborted ? null : codigo });
    });
  });
