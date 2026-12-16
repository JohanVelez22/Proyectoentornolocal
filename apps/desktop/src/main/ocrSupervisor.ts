import type { EjecutorOcr, RespuestaOcr, TrabajoOcr } from '@pel/core';

/**
 * Supervisor del proceso aparte de la imagen a texto (G2d). No importa Electron: quien lo usa le
 * da cómo lanzar el proceso (`utilityProcess` en la aplicación) y cómo medir la memoria de ESE
 * proceso, así se puede probar sin Electron.
 *
 * - Un proceso nuevo por lectura: lo que la imagen dejó en memoria muere con él.
 * - Plazo y cancelación: se mata el proceso (su PID, nunca por nombre) y se rechaza con un error
 *   de nombre `TimeoutError` o `AbortError`.
 * - Memoria: se mide la del proceso entero (el WASM de Tesseract trabaja fuera del montón de V8) y
 *   se mata si pasa del tope.
 * - Lo que contesta el proceso no es de fiar: se valida su forma y se acota el texto.
 */

export interface ProcesoOcr {
  readonly pid: number | undefined;
  postMessage(m: unknown): void;
  onMessage(cb: (m: unknown) => void): void;
  onExit(cb: (codigo: number | null) => void): void;
  kill(): void;
}

export interface OpcionesSupervisorOcr {
  lanzar(): ProcesoOcr;
  /** Memoria (bytes) del proceso con ese PID; null si no se pudo medir. */
  memoriaDe(pid: number): number | null;
  /** Por omisión, 2 GiB. */
  limiteMemoriaBytes?: number;
  /** Cada cuánto se mide la memoria. Por omisión, 250 ms. */
  intervaloMs?: number;
}

export const LIMITE_MEMORIA_OCR = 2 * 1024 * 1024 * 1024;
/** Texto máximo que se acepta del proceso (el núcleo lo acota otra vez). */
const MAX_TEXTO_OCR = 1_000_000;
const MAX_PALABRAS_OCR = 100_000;
const MAX_CODIGOS_OCR = 50;

function error(nombre: string): Error {
  const e = new Error(nombre);
  e.name = nombre;
  return e;
}

/** Valida lo que contesta el proceso aparte. */
export function respuestaOcrValida(r: unknown): r is RespuestaOcr {
  if (typeof r !== 'object' || r === null) return false;
  const o = r as Record<string, unknown>;
  if (o['ok'] === true) {
    // Palabras y códigos: listas acotadas (su contenido lo limpia el núcleo, elemento a elemento).
    const lista = (v: unknown, max: number): boolean =>
      v === undefined || (Array.isArray(v) && v.length <= max);
    return (
      typeof o['texto'] === 'string' &&
      o['texto'].length <= MAX_TEXTO_OCR &&
      typeof o['confianza'] === 'number' &&
      lista(o['palabras'], MAX_PALABRAS_OCR) &&
      lista(o['codigos'], MAX_CODIGOS_OCR) &&
      (o['pasada'] === undefined || typeof o['pasada'] === 'string')
    );
  }
  return o['ok'] === false && typeof o['error'] === 'string';
}

export function crearEjecutorOcrSupervisado(o: OpcionesSupervisorOcr): EjecutorOcr {
  const limite = o.limiteMemoriaBytes ?? LIMITE_MEMORIA_OCR;
  const intervalo = o.intervaloMs ?? 250;
  return (t: TrabajoOcr, op) =>
    new Promise<RespuestaOcr>((resolver, rechazar) => {
      if (op.senal.aborted) {
        rechazar(error('AbortError'));
        return;
      }
      let proceso: ProcesoOcr;
      try {
        proceso = o.lanzar();
      } catch {
        rechazar(new Error('No se pudo iniciar el proceso de lectura.'));
        return;
      }
      let cerrado = false;
      const cerrar = (accion: () => void): void => {
        if (cerrado) return;
        cerrado = true;
        clearTimeout(reloj);
        clearInterval(vigia);
        op.senal.removeEventListener('abort', alAbortar);
        try {
          proceso.kill();
        } catch {
          // ya salió
        }
        accion();
      };
      const reloj = setTimeout(() => cerrar(() => rechazar(error('TimeoutError'))), op.plazoMs);
      const vigia = setInterval(() => {
        const pid = proceso.pid;
        if (pid === undefined) return;
        const memoria = o.memoriaDe(pid);
        if (memoria !== null && memoria > limite) {
          cerrar(() => rechazar(new Error('El proceso de lectura usó demasiada memoria.')));
        }
      }, intervalo);
      const alAbortar = (): void => cerrar(() => rechazar(error('AbortError')));
      op.senal.addEventListener('abort', alAbortar, { once: true });
      proceso.onMessage((r) =>
        cerrar(() => {
          if (respuestaOcrValida(r)) resolver(r);
          else rechazar(new Error('Respuesta no válida del proceso de lectura.'));
        }),
      );
      proceso.onExit(() =>
        cerrar(() => rechazar(new Error('El proceso de lectura terminó sin contestar.'))),
      );
      proceso.postMessage(t);
    });
}
