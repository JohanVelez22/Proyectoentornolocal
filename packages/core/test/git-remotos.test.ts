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

const resto = (m: Montaje): { entrantes: never[]; revisado: number } => ({
  entrantes: [],
  revisado: m.reloj.t,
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
      repos: [
        {
          id: 'tienda',
          nombre: 'Tienda',
          estado: 'cambios',
          commits: 3,
          rama: 'origin/main',
          entrantes: [],
          revisado: m.reloj.t,
        },
      ],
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
      {
        id: 'tienda',
        nombre: 'Tienda',
        estado: 'cambios',
        commits: 3,
        rama: 'origin/main',
        ...resto(m),
      },
      { id: 'local', nombre: 'Local', estado: 'sin_remoto', commits: 0, rama: null, ...resto(m) },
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
      ...resto(m),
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
      {
        id: 'otro',
        nombre: 'Otro',
        estado: 'al_dia',
        commits: 0,
        rama: 'origin/main',
        ...resto(m),
      },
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

  it('guarda los commits entrantes (autor, fecha y mensaje) limpios y acotados para el panel', async () => {
    const m = montar();
    m.lecturas['/p/tienda'] = lectura({
      atras: 2,
      entrantes: [
        {
          id: H2,
          corto: 'x',
          autor: 'Ana\nPérez',
          fecha: '2026-12-10T10:00:00Z',
          asunto: 'a'.repeat(500),
        },
        { id: 'no-es-un-hash', autor: 'X', fecha: '', asunto: 'malo' },
        null,
      ],
    });
    const e = await m.v.revisar();
    expect(e.repos[0]!.entrantes).toEqual([
      {
        id: H2,
        corto: H2.slice(0, 7),
        autor: 'Ana Pérez',
        fecha: '2026-12-10T10:00:00Z',
        asunto: 'a'.repeat(200),
      },
    ]);
    // Tras reiniciar se sigue viendo, sin volver a consultar.
    const otra = montar();
    expect((await otra.v.repo('tienda'))?.entrantes).toHaveLength(1);
    expect(otra.leidos).toEqual([]);
  });

  it('«revisarUno» mira un solo repositorio sin avisar y deja anotado lo visto', async () => {
    const m = montar();
    m.repos.push({ id: 'otro', nombre: 'Otro', ruta: '/p/otro' });
    const r = await m.v.revisarUno('tienda');
    expect(r).toMatchObject({ id: 'tienda', estado: 'cambios', commits: 3 });
    expect(m.leidos).toEqual(['/p/tienda']);
    expect(m.avisos).toEqual([]);
    // La vuelta siguiente no avisa de lo que ya se vio en el panel.
    await m.v.revisar();
    expect(m.avisos).toEqual([]);
    // Tras traer los cambios, el panel queda al día.
    m.lecturas['/p/tienda'] = lectura({ atras: 0, estado: 'al_dia' });
    expect(await m.v.revisarUno('tienda')).toMatchObject({
      estado: 'al_dia',
      commits: 0,
      entrantes: [],
    });
    expect(await m.v.revisarUno('no-existe')).toBeNull();
  });

  it('un reloj que retrocede no deja el vigilante parado', async () => {
    const m = montar();
    await m.v.revisar();
    m.reloj.t -= 5 * 24 * 60 * MIN;
    await m.v.tic();
    expect(m.leidos).toHaveLength(2);
  });

  it('«trasRepo» se llama con cada repositorio con remoto y su fallo no corta la vuelta', async () => {
    const vistos: string[] = [];
    const m = montar({
      trasRepo: (r) => {
        vistos.push(r.id);
        return Promise.reject(new Error('sin red'));
      },
    });
    m.repos.push({ id: 'local', nombre: 'Local', ruta: '/p/local' });
    m.lecturas['/p/local'] = lectura({ estado: 'sin_upstream', upstream: null, atras: 0 });
    const e = await m.v.revisar();
    expect(vistos).toEqual(['tienda']);
    expect(e.repos).toHaveLength(2);
  });

  it('dos «Comprobar ahora» seguidos comparten la misma vuelta', async () => {
    const m = montar();
    const [a, b] = await Promise.all([m.v.revisar(), m.v.revisar()]);
    expect(a).toEqual(b);
    expect(m.leidos).toHaveLength(1);
    expect(a.revisando).toBe(false);
  });
});

describe('proyectos que no son de confianza', () => {
  it('no se consulta su remoto por cuenta propia, y el estado lo dice', async () => {
    const confiados = new Set(['/p/tienda']);
    const tras: string[] = [];
    const m = montar({
      deConfianza: (ruta) => confiados.has(ruta),
      trasRepo: (r) => {
        tras.push(r.id);
        return Promise.resolve();
      },
    });
    m.repos.push({ id: 'ajeno', nombre: 'Ajeno', ruta: '/p/ajeno' });
    m.lecturas['/p/ajeno'] = lectura({ destino: H2 });
    const e = await m.v.revisar();
    expect(m.leidos).toEqual(['/p/tienda']);
    expect(tras).toEqual(['tienda']);
    expect(e.repos.find((r) => r.id === 'ajeno')).toMatchObject({
      estado: 'no_confiado',
      commits: 0,
      rama: null,
    });
    expect(m.avisos.map((a) => a.sitioId)).toEqual(['tienda']);
    // Tampoco al pedir uno solo; y el estado guardado se vuelve a leer igual.
    expect(await m.v.revisarUno('ajeno')).toMatchObject({ estado: 'no_confiado' });
    expect(m.leidos).toEqual(['/p/tienda']);
    expect((await m.v.estado()).repos.find((r) => r.id === 'ajeno')?.estado).toBe('no_confiado');
    // Al confiar, se consulta en la siguiente vuelta.
    confiados.add('/p/ajeno');
    await m.v.revisar();
    expect(m.leidos).toContain('/p/ajeno');
  });

  it('si no se puede saber si es de confianza, no se consulta', async () => {
    const m = montar({ deConfianza: () => Promise.reject(new Error('sin config')) });
    const e = await m.v.revisar();
    expect(m.leidos).toEqual([]);
    expect(e.repos[0]).toMatchObject({ estado: 'no_confiado' });
  });
});
