import { EventEmitter } from 'node:events';
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Eventos, type EventosNucleo } from '../src/eventos';
import { PlataformaFalsa } from '../src/plataforma/falsa';
import { Supervisor, type DefProceso } from '../src/procesos/supervisor';
import { Rutas } from '../src/rutas';

class HijoFalso extends EventEmitter {
  constructor(readonly pid: number) {
    super();
  }
  unref = vi.fn();
}

let base: string;
let rutas: Rutas;
let plataforma: PlataformaFalsa;
let pid: number;

const def = (extra: Partial<DefProceso> = {}): DefProceso => ({
  id: 'tunel-x',
  comando: 'C:/bin/cloudflared.exe',
  args: ['tunnel'],
  log: path.join(base, 'logs', 'tunel-x.log'),
  reiniciar: false,
  ...extra,
});

function crear(oculto: boolean): Supervisor {
  return new Supervisor(rutas, plataforma, new Eventos<EventosNucleo>(), {
    intervaloMs: 3000,
    sonda: async () => true,
    spawn: (() => {
      const h = new HijoFalso(pid++);
      plataforma.procesos.set(h.pid, 'cloudflared.exe');
      return h;
    }) as never,
    lanzarOculto: oculto
      ? async () => {
          const p = pid++;
          plataforma.procesos.set(p, 'cloudflared.exe');
          return p;
        }
      : null,
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  base = mkdtempSync(path.join(os.tmpdir(), 'pel-ciclo-'));
  mkdirSync(path.join(base, 'run'), { recursive: true });
  rutas = new Rutas(base);
  plataforma = new PlataformaFalsa();
  pid = 2000;
});
afterEach(() => {
  vi.useRealTimers();
  rmSync(base, { recursive: true, force: true });
});

describe('Supervisor (F8): moriConApp ata el proceso al ciclo de vida de la app', () => {
  for (const oculto of [true, false]) {
    const via = oculto ? 'con el lanzador oculto' : 'con el spawn clásico';

    it(`${via}: un proceso con moriConApp se ata por su PID`, async () => {
      const s = crear(oculto);
      await s.iniciar(def({ moriConApp: true }));
      expect(plataforma.atados).toEqual([s.pid('tunel-x')]);
      expect(plataforma.atados).toHaveLength(1);
    });

    it(`${via}: sin moriConApp (un servidor de datos) no se ata`, async () => {
      const s = crear(oculto);
      await s.iniciar(def({ id: 'nginx' }));
      expect(plataforma.atados).toEqual([]);
    });

    it(`${via}: si no se puede atar, el proceso queda encendido y el log lo dice`, async () => {
      plataforma.atarFalla = true;
      const s = crear(oculto);
      await s.iniciar(def({ moriConApp: true }));
      expect(s.estado('tunel-x')).not.toBe('error');
      expect(s.pid('tunel-x')).not.toBeNull();
      expect(readFileSync(def().log, 'utf8')).toContain('no se pudo atar tunel-x');
    });
  }

  it('si la plataforma no sabe atar (Linux y macOS), no pasa nada', async () => {
    const sinAtar = new PlataformaFalsa() as unknown as { atarAlCicloDeVida?: unknown };
    sinAtar.atarAlCicloDeVida = undefined;
    plataforma = sinAtar as PlataformaFalsa;
    const s = crear(true);
    await s.iniciar(def({ moriConApp: true }));
    expect(s.pid('tunel-x')).not.toBeNull();
  });
});
