import { app, utilityProcess } from 'electron';
import type { EjecutorOcr } from '@pel/core';
import { crearEjecutorOcrSupervisado, type ProcesoOcr } from './ocrSupervisor';

/**
 * Proceso aparte de la imagen a texto (G2d) como `utilityProcess` de Electron: sin ventana ni
 * acceso a la interfaz, con la vigilancia de su memoria por PID. `rutaScript` es el
 * `ocrTrabajo.js` que arma electron-vite.
 */
export function crearEjecutorOcrUtilityProcess(rutaScript: string): EjecutorOcr {
  return crearEjecutorOcrSupervisado({
    lanzar: (): ProcesoOcr => {
      const p = utilityProcess.fork(rutaScript, [], {
        serviceName: 'wolfcore-ocr',
        stdio: 'ignore',
      });
      return {
        get pid() {
          return p.pid;
        },
        postMessage: (m) => p.postMessage(m),
        onMessage: (cb) => {
          p.on('message', cb);
        },
        onExit: (cb) => {
          p.on('exit', cb);
        },
        kill: () => {
          p.kill();
        },
      };
    },
    memoriaDe: (pid) => {
      const m = app.getAppMetrics().find((x) => x.pid === pid)?.memory;
      // Las cifras vienen en KB.
      return m ? Math.max(m.workingSetSize, m.privateBytes ?? 0) * 1024 : null;
    },
  });
}
