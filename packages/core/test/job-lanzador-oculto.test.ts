import { describe, expect, it } from 'vitest';
import { closeSync, mkdtempSync, openSync, rmSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { crearJobDeLaApp } from '../src/plataforma/jobWin';
import { crearLanzadorOculto } from '../src/plataforma/lanzarOculto';

const esWindows = process.platform === 'win32';

/**
 * Así arranca la app de verdad los túneles en Windows: con el lanzador oculto (PowerShell →
 * Process.Start). El proceso resultante debe poder atarse al Job de la app; si no, el túnel
 * sobrevive a un cierre de golpe y la interfaz muestra «Sin atar».
 */
describe.skipIf(!esWindows)('Job de la app + lanzador oculto (solo Windows)', () => {
  it('un proceso arrancado con el lanzador oculto se puede atar al Job de la app', async () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'wc-job-'));
    const fd = openSync(path.join(dir, 'salida.log'), 'a');
    const job = (await crearJobDeLaApp())!;
    const lanzar = crearLanzadorOculto({
      procesoVivo: async () => ({ vivo: true, ejecutable: path.basename(process.execPath) }),
      matarArbol: async (pid) => {
        try {
          process.kill(pid);
        } catch {
          // ya terminó
        }
      },
      carpetaTmp: dir,
    });
    const antes = Date.now();
    const pid = await lanzar(
      { comando: process.execPath, args: ['-e', 'setInterval(()=>{},1000)'] },
      fd,
    );
    try {
      expect(job.asignar(pid, { ruta: process.execPath, desdeMs: antes })).toBe(true);
    } finally {
      job.cerrar();
      try {
        process.kill(pid);
      } catch {
        // el Job ya lo cerró
      }
      closeSync(fd);
      rmSync(dir, { recursive: true, force: true });
    }
  }, 60_000);

  it('también después de atar antes un proceso lanzado sin `detached` (p. ej. `winget list`)', async () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'wc-job-'));
    const fd = openSync(path.join(dir, 'salida.log'), 'a');
    const job = (await crearJobDeLaApp())!;
    // Lo primero que ata la app suele ser una consulta corta lanzada sin `detached`: ese hijo
    // vive dentro del job de libuv.
    const corto = spawn(process.execPath, ['-e', 'setInterval(()=>{},1000)'], { stdio: 'ignore' });
    const lanzar = crearLanzadorOculto({
      procesoVivo: async () => ({ vivo: true, ejecutable: path.basename(process.execPath) }),
      matarArbol: async (pid) => {
        try {
          process.kill(pid);
        } catch {
          // ya terminó
        }
      },
      carpetaTmp: dir,
    });
    let pid = 0;
    try {
      expect(job.asignar(corto.pid!)).toBe(true);
      const antes = Date.now();
      pid = await lanzar(
        { comando: process.execPath, args: ['-e', 'setInterval(()=>{},1000)'] },
        fd,
      );
      expect(job.asignar(pid, { ruta: process.execPath, desdeMs: antes })).toBe(true);
    } finally {
      job.cerrar();
      corto.kill();
      try {
        if (pid) process.kill(pid);
      } catch {
        // el Job ya lo cerró
      }
      closeSync(fd);
      rmSync(dir, { recursive: true, force: true });
    }
  }, 60_000);
});
