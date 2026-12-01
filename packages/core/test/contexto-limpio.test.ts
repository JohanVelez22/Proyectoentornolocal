import { AsyncLocalStorage } from 'node:async_hooks';
import { EventEmitter } from 'node:events';
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { Eventos, type EventosNucleo } from '../src/eventos';
import { CerrojosServicio } from '../src/catalogo/cerrojo';
import { GuardiaCambioPhp } from '../src/php/guardiaCambio';
import type { Plataforma } from '../src/plataforma/tipos';
import { sinContexto } from '../src/procesos/sinContexto';
import { Supervisor } from '../src/procesos/supervisor';
import { Rutas } from '../src/rutas';

const fuente = (...p: string[]): string =>
  readFileSync(path.join(__dirname, '..', 'src', ...p), 'utf8');
const esperar = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

describe('sinContexto', () => {
  it('lo que se programa dentro no hereda el contexto de una guardia ni de un cerrojo', async () => {
    const als = new AsyncLocalStorage<string>();
    const vistos: (string | undefined)[] = [];
    await als.run('dentro', async () => {
      setTimeout(() => vistos.push(als.getStore()), 1); // hereda
      sinContexto(() => setTimeout(() => vistos.push(als.getStore()), 1)); // no hereda
      await esperar(20);
    });
    expect(vistos).toEqual(['dentro', undefined]);
  });

  it('un temporizador creado dentro de `durante` ya no pasa la guardia si se crea con sinContexto', async () => {
    const guardia = new GuardiaCambioPhp();
    const resultados: string[] = [];
    await guardia.durante('8.3', async () => {
      const probar = (etiqueta: string): void => {
        try {
          guardia.exigir('8.3');
          resultados.push(`${etiqueta}:pasa`);
        } catch {
          resultados.push(`${etiqueta}:falla`);
        }
      };
      setTimeout(() => probar('normal'), 1);
      sinContexto(() => setTimeout(() => probar('limpio'), 2));
      await esperar(30);
    });
    expect(resultados).toEqual(['normal:pasa', 'limpio:falla']);
  });

  it('tampoco reentra en un cerrojo: un temporizador limpio espera su turno', async () => {
    const c = new CerrojosServicio();
    const orden: string[] = [];
    await c.con('php', async () => {
      sinContexto(() =>
        setTimeout(() => {
          void c.con('php', async () => {
            orden.push('limpio');
          });
        }, 1),
      );
      await esperar(30);
      orden.push('dentro-termina');
    });
    await esperar(30);
    expect(orden).toEqual(['dentro-termina', 'limpio']);
  });
});

describe('el supervisor reinicia fuera del contexto de quien lo arrancó', () => {
  it('el reinicio tras una muerte se lanza sin el contexto asíncrono de la llamada original', async () => {
    const base = mkdtempSync(path.join(os.tmpdir(), 'pel-ctx-'));
    try {
      mkdirSync(path.join(base, 'run'), { recursive: true });
      const als = new AsyncLocalStorage<string>();
      const almacenes: (string | undefined)[] = [];
      const hijos: (EventEmitter & { pid: number })[] = [];
      let pid = 5000;
      const vivos = new Set<number>();
      const plataforma = {
        procesoVivo: async (p: number) => ({ vivo: vivos.has(p), ejecutable: 'x.exe' }),
        matarArbol: async (p: number) => void vivos.delete(p),
        inicioProceso: async (p: number) => `t${p}`,
      } as unknown as Plataforma;
      const s = new Supervisor(new Rutas(base), plataforma, new Eventos<EventosNucleo>(), {
        intervaloMs: 60_000,
        spawn: (() => {
          almacenes.push(als.getStore());
          const h = Object.assign(new EventEmitter(), { pid: pid++, unref: vi.fn() });
          vivos.add(h.pid);
          hijos.push(h);
          return h;
        }) as never,
        sonda: async () => true,
        lanzarOculto: null,
      });
      await als.run('dentro', () =>
        s.iniciar({
          id: 'php-8.3-0',
          comando: 'C:/bin/php-cgi.exe',
          args: [],
          puerto: 9083,
          log: path.join(base, 'logs', 'php.log'),
          reiniciar: true,
        }),
      );
      expect(almacenes).toEqual(['dentro']);
      vivos.delete(hijos[0]!.pid);
      hijos[0]!.emit('exit', 1, null);
      await esperar(1300); // primera espera de reinicio: 1 s
      expect(almacenes).toHaveLength(2);
      expect(almacenes[1]).toBeUndefined();
      await s.cerrar();
    } finally {
      rmSync(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
    }
  }, 15_000);

  it('los temporizadores del supervisor se crean con sinContexto', () => {
    const src = fuente('procesos', 'supervisor.ts');
    expect(src).toMatch(/sinContexto\(\(\) =>\s*setInterval\(/);
    expect(src).toMatch(/sinContexto\(\(\) =>\s*setTimeout\(/);
  });
});

describe('N4: la guardia también cubre los pools de los sitios y los procesos de proyecto', () => {
  it('PoolsSitio.sincronizar y ProcesosProyecto.iniciar la exigen para la versión de PHP afectada', () => {
    const pools = fuente('php', 'poolSitio.ts');
    expect(pools).toContain('guardia?: GuardiaRamaPhp');
    expect(pools).toMatch(/async sincronizar\([\s\S]*?this\.d\.guardia\.exigir\(/);
    const procesos = fuente('proyectos', 'procesos.ts');
    expect(procesos).toContain('guardiaPhp?: GuardiaRamaPhp');
    expect(procesos).toMatch(/guardiaPhp\?\.exigir\(sitio\.php\)/);
    const nucleo = fuente('nucleo.ts');
    expect(nucleo).toMatch(/pools = new PoolsSitio\(\{\s*guardia: guardiaPhp,/);
    expect(nucleo).toMatch(/new ProcesosProyecto\(\{\s*guardiaPhp,/);
  });
});
