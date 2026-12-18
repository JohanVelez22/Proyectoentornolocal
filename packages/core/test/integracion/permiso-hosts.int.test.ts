/**
 * El permiso único de los dominios, de verdad: registra la tarea, escribe el hosts DEL SISTEMA sin
 * ventanas y lo deja todo como estaba. Solo en una máquina desechable y elevada (GitHub Actions):
 * hace falta `WOLFCORE_PRUEBA_TAREA=1`, que nunca se pone en un equipo de trabajo.
 */
import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { promisify } from 'node:util';
import { describe, expect, it } from 'vitest';
import { aplicarBloque } from '../../src/hosts/bloque';
import { ejecutorPorDefecto, PlataformaWindows } from '../../src/plataforma/win';

const activa = process.platform === 'win32' && process.env.WOLFCORE_PRUEBA_TAREA === '1';

describe.skipIf(!activa || !process.env.GITHUB_ACTIONS)('permiso único (tarea real)', () => {
  it('se da, escribe sin pedir nada y se quita', async () => {
    const lanzados: string[] = [];
    const p = new PlataformaWindows((c, a, o) => {
      lanzados.push(`${c} ${a.join(' ').slice(0, 80)}`);
      return ejecutorPorDefecto(c, a, o);
    });
    const ruta = p.rutaHosts();
    const antes = await readFile(ruta, 'utf8');
    expect(await p.permisoHosts()).toBe(false);
    expect(await p.darPermisoHosts()).toEqual({ ok: true });
    const q = await promisify(execFile)('schtasks.exe', [
      '/Query',
      '/FO',
      'LIST',
      '/TN',
      '\\WolfCore Dev\\',
    ]).catch((e: { stdout?: string; stderr?: string }) => ({ stdout: `${e.stdout}${e.stderr}` }));
    console.log('[permiso]', q.stdout);
    try {
      lanzados.length = 0;
      const nuevo = aplicarBloque(antes, ['wolf-ci.test']);
      const t0 = Date.now();
      expect(await p.escribirComoAdmin(ruta, nuevo, { tiempoLimiteMs: 60_000 })).toEqual({
        ok: true,
      });
      console.log('[permiso] escrito en', Date.now() - t0, 'ms');
      expect(await readFile(ruta, 'utf8')).toBe(nuevo);
      expect(lanzados.join('\n')).not.toMatch(/powershell/i);
      expect(await p.escribirComoAdmin(ruta, antes, { tiempoLimiteMs: 60_000 })).toEqual({
        ok: true,
      });
      expect(await readFile(ruta, 'utf8')).toBe(antes);
      expect(lanzados.join('\n')).not.toMatch(/powershell/i);
    } finally {
      expect(await p.quitarPermisoHosts()).toEqual({ ok: true });
    }
    expect(await p.permisoHosts()).toBe(false);
  }, 180_000);
});
