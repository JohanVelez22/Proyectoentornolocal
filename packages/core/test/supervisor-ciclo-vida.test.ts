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
let hijos: HijoFalso[];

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
      hijos.push(h);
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
  hijos = [];
});
afterEach(() => {
  vi.useRealTimers();
  rmSync(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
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

  it('donde el nombre no identifica (Linux y macOS), reconoce el suyo por la hora de inicio', async () => {
    let hora = '100:7';
    Object.assign(plataforma, {
      mismoInicio: (a: string, b: string) => a === b,
      inicioProceso: async () => hora,
    });
    const s = crear(false);
    await s.iniciar(def({ comando: '/d/bin/nginx/nginx', puerto: 80 }));
    // El sistema lo ve con otro nombre (enlace, intérprete o título reescrito).
    plataforma.procesos.set(2000, 'nginx.conf');
    await vi.advanceTimersByTimeAsync(3100);
    expect(s.estado('tunel-x')).toBe('encendido');
    hora = '999:8';
    await vi.advanceTimersByTimeAsync(3100);
    expect(s.pid('tunel-x')).toBeNull();
    await s.cerrar();
  });

  it('si la plataforma no sabe atar (Linux y macOS), no pasa nada', async () => {
    const sinAtar = new PlataformaFalsa() as unknown as { atarAlCicloDeVida?: unknown };
    sinAtar.atarAlCicloDeVida = undefined;
    plataforma = sinAtar as PlataformaFalsa;
    const s = crear(true);
    await s.iniciar(def({ moriConApp: true }));
    expect(s.pid('tunel-x')).not.toBeNull();
  });
});

describe('Supervisor (F8, revisión): PID reciclado, salida durante el atado y aviso', () => {
  it('M1: pide comprobar la ruta lanzada y que el proceso se creó tras el lanzamiento', async () => {
    const antes = Date.now();
    const s = crear(true);
    await s.iniciar(def({ moriConApp: true }));
    expect(plataforma.atadosEsperado).toHaveLength(1);
    expect(plataforma.atadosEsperado[0]!.ruta).toBe('C:/bin/cloudflared.exe');
    expect(plataforma.atadosEsperado[0]!.desdeMs).toBeGreaterThanOrEqual(antes);
  });

  it('B2: si el proceso sale mientras se ata, la salida no se pierde', async () => {
    let soltar!: (v: boolean) => void;
    plataforma.atarAlCicloDeVida = () => new Promise<boolean>((r) => (soltar = r));
    const s = crear(false);
    const arranque = s.iniciar(def({ moriConApp: true }));
    await vi.waitFor(() => expect(hijos).toHaveLength(1));
    await vi.waitFor(() => expect(soltar).toBeTypeOf('function'));
    hijos[0]!.emit('exit', 1, null);
    soltar(true);
    await arranque;
    expect(s.pid('tunel-x')).toBeNull();
  });

  it('B3: sinAtar es true solo si se pidió atar y no se pudo', async () => {
    plataforma.atarFalla = true;
    const s = crear(true);
    await s.iniciar(def({ moriConApp: true }));
    await s.iniciar(def({ id: 'nginx' }));
    expect(s.sinAtar('tunel-x')).toBe(true);
    expect(s.sinAtar('nginx')).toBe(false);
    expect(s.sinAtar('no-existe')).toBe(false);
    plataforma.atarFalla = false;
    await s.detener('tunel-x');
    await s.iniciar(def({ moriConApp: true }));
    expect(s.sinAtar('tunel-x')).toBe(false);
  });
});

describe('Supervisor: un túnel readoptado tras reabrir la app se vuelve a atar', () => {
  it('lo readopta y lo ata de nuevo al ciclo de vida (moriConApp se guarda en estado.json)', async () => {
    const s1 = crear(true);
    await s1.iniciar(def({ moriConApp: true }));
    const p = s1.pid('tunel-x')!;
    plataforma.atados.length = 0;
    // La app se cayó sin cerrar el proceso: otra instancia lo readopta.
    const s2 = crear(true);
    await s2.readoptar();
    expect(s2.pid('tunel-x')).toBe(p);
    expect(plataforma.atados).toEqual([p]);
    expect(s2.sinAtar('tunel-x')).toBe(false);
  });

  it('si al readoptar no se puede atar, la interfaz lo sigue avisando (sinAtar)', async () => {
    const s1 = crear(true);
    await s1.iniciar(def({ moriConApp: true }));
    plataforma.atarFalla = true;
    const s2 = crear(true);
    await s2.readoptar();
    expect(s2.sinAtar('tunel-x')).toBe(true);
    expect(readFileSync(def().log, 'utf8')).toContain('no se pudo atar tunel-x');
  });

  it('un servidor de datos readoptado (sin moriConApp) no se ata', async () => {
    const s1 = crear(true);
    await s1.iniciar(def({ id: 'nginx' }));
    plataforma.atados.length = 0;
    const s2 = crear(true);
    await s2.readoptar();
    expect(plataforma.atados).toEqual([]);
  });
});
