import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  VigilanteRemotos,
  type AvisoRemoto,
  type DepsVigilanteRemotos,
  type LecturaRemoto,
} from '../src/git/remotos';

/** P4b: cambios remotos de los repositorios. Sin git ni red: `leer` es un doble. */

const MIN = 60_000;
const H1 = 'a'.repeat(40);
const H2 = 'b'.repeat(40);

let carpeta = '';
beforeEach(() => {
  carpeta = mkdtempSync(path.join(os.tmpdir(), 'remotos-'));
});
afterEach(() => rmSync(carpeta, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

interface Montaje {
  v: VigilanteRemotos;
  avisos: AvisoRemoto[];
  leidos: string[];
  lecturas: Record<string, LecturaRemoto | Error>;
  cfg: { activo: boolean; minutos: number };
  reloj: { t: number };
  repos: { id: string; nombre: string; ruta: string }[];
  noRepos: Set<string>;
}

const lectura = (o: Partial<LecturaRemoto> = {}): LecturaRemoto => ({
  estado: 'avance',
  upstream: 'origin/main',
  atras: 3,
  destino: H1,
  ...o,
});

function montar(extra: Partial<DepsVigilanteRemotos> = {}): Montaje {
  const m: Montaje = {
    avisos: [],
    leidos: [],
    lecturas: { '/p/tienda': lectura() },
    cfg: { activo: true, minutos: 30 },
    reloj: { t: 1_800_000_000_000 },
    repos: [{ id: 'tienda', nombre: 'Tienda', ruta: '/p/tienda' }],
    noRepos: new Set(),
    v: null as unknown as VigilanteRemotos,
  };
  m.v = new VigilanteRemotos({
    archivo: path.join(carpeta, 'run', 'remotos-git.json'),
    repos: () => Promise.resolve(m.repos.map((r) => ({ ...r }))),
    esRepositorio: (ruta) => !m.noRepos.has(ruta),
    leer: (ruta) => {
      m.leidos.push(ruta);
      const l = m.lecturas[ruta] ?? lectura({ atras: 0, estado: 'al_dia' });
      return l instanceof Error ? Promise.reject(l) : Promise.resolve(l);
    },
    config: () => Promise.resolve({ ...m.cfg }),
    publicar: (a) => void m.avisos.push(a),
    ahora: () => m.reloj.t,
    cada: () => () => undefined,
    ...extra,
  });
  return m;
}

describe('cambios remotos de los repositorios', () => {
  it('avisa «N commits nuevos en origin/rama» una sola vez por novedad', async () => {
    const m = montar();
    await m.v.revisar();
    expect(m.avisos).toEqual([
      { sitioId: 'tienda', nombre: 'Tienda', commits: 3, rama: 'origin/main' },
    ]);
    // El mismo hash remoto no vuelve a avisar…
    await m.v.revisar();
    expect(m.avisos).toHaveLength(1);
    // …uno nuevo, sí.
    m.lecturas['/p/tienda'] = lectura({ atras: 5, destino: H2 });
    await m.v.revisar();
    expect(m.avisos[1]).toMatchObject({ commits: 5 });
  });

  it('lo ya avisado se recuerda tras reiniciar la app (archivo propio, escritura atómica)', async () => {
    const m = montar();
    await m.v.revisar();
    const dir = path.join(carpeta, 'run');
    expect(readdirSync(dir)).toEqual(['remotos-git.json']);
    expect(JSON.parse(readFileSync(path.join(dir, 'remotos-git.json'), 'utf8'))).toEqual({
      ultima: m.reloj.t,
      vistos: { tienda: H1 },
    });
    const otra = montar();
    await otra.v.revisar();
    expect(otra.avisos).toEqual([]);
  });

  it('solo mira los proyectos que son un repositorio y tienen remoto', async () => {
    const m = montar();
    m.repos.push(
      { id: 'suelto', nombre: 'Suelto', ruta: '/p/suelto' },
      { id: 'local', nombre: 'Local', ruta: '/p/local' },
    );
    m.noRepos.add('/p/suelto');
    m.lecturas['/p/local'] = lectura({ estado: 'sin_upstream', upstream: null, atras: 0 });
    const e = await m.v.revisar();
    expect(m.leidos).toEqual(['/p/tienda', '/p/local']);
    expect(e.repos).toEqual([
      { id: 'tienda', nombre: 'Tienda', estado: 'cambios', commits: 3, rama: 'origin/main' },
      { id: 'local', nombre: 'Local', estado: 'sin_remoto', commits: 0, rama: null },
    ]);
    expect(m.avisos).toHaveLength(1);
  });

  it('un remoto que falla (sin red o pide sesión) queda como error, sin su mensaje, y no corta la vuelta', async () => {
    const m = montar();
    m.repos.unshift({ id: 'roto', nombre: 'Roto', ruta: '/p/roto' });
    m.lecturas['/p/roto'] = new Error('fatal: https://usuario:secreto@git.example.com falló');
    const e = await m.v.revisar();
    expect(e.repos[0]).toEqual({
      id: 'roto',
      nombre: 'Roto',
      estado: 'error',
      commits: 0,
      rama: null,
    });
    expect(JSON.stringify(e)).not.toContain('secreto');
    expect(m.avisos).toHaveLength(1);
  });

  it('el temporizador respeta el intervalo: 30 minutos como mínimo', async () => {
    const m = montar();
    m.cfg.minutos = 5; // pedir menos no baja del mínimo
    await m.v.tic();
    expect(m.leidos).toHaveLength(1);
    m.reloj.t += 29 * MIN;
    await m.v.tic();
    expect(m.leidos).toHaveLength(1);
    m.reloj.t += MIN;
    await m.v.tic();
    expect(m.leidos).toHaveLength(2);
    expect((await m.v.estado()).minutos).toBe(30);
  });

  it('el intervalo cuenta desde la última vuelta guardada, también tras reiniciar', async () => {
    const m = montar();
    await m.v.tic();
    const otra = montar();
    otra.reloj.t = m.reloj.t + 10 * MIN;
    await otra.v.tic();
    expect(otra.leidos).toEqual([]);
  });

  it('apagado en Ajustes no consulta nada; «Comprobar ahora» sí', async () => {
    const m = montar();
    m.cfg.activo = false;
    await m.v.tic();
    expect(m.leidos).toEqual([]);
    expect((await m.v.estado()).activo).toBe(false);
    await m.v.revisar();
    expect(m.leidos).toHaveLength(1);
  });

  it('sin commits entrantes no avisa, y un proyecto borrado deja de recordarse', async () => {
    const m = montar();
    await m.v.revisar();
    m.repos = [{ id: 'otro', nombre: 'Otro', ruta: '/p/otro' }];
    const e = await m.v.revisar();
    expect(e.repos).toEqual([
      { id: 'otro', nombre: 'Otro', estado: 'al_dia', commits: 0, rama: 'origin/main' },
    ]);
    expect(m.avisos).toHaveLength(1);
    const g = JSON.parse(readFileSync(path.join(carpeta, 'run', 'remotos-git.json'), 'utf8'));
    expect(g.vistos).toEqual({});
  });

  it('un archivo de estado ilegible o con basura no rompe nada', async () => {
    const m = montar();
    await m.v.revisar();
    writeFileSync(
      path.join(carpeta, 'run', 'remotos-git.json'),
      JSON.stringify({ ultima: 'ayer', vistos: { tienda: 'no-es-un-hash', x: 7 } }),
    );
    const otra = montar();
    await otra.v.revisar();
    expect(otra.avisos).toHaveLength(1);
  });

  it('dos «Comprobar ahora» seguidos comparten la misma vuelta', async () => {
    const m = montar();
    const [a, b] = await Promise.all([m.v.revisar(), m.v.revisar()]);
    expect(a).toEqual(b);
    expect(m.leidos).toHaveLength(1);
    expect(a.revisando).toBe(false);
  });
});
