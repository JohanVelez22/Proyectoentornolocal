import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  CACHE_TABLERO_MS,
  descargasReales,
  entradaGithub,
  MAX_REPOS_SEGUIDOS,
  repoGithubDicho,
  ServicioTableroGithub,
} from '../src/git/tableroGithub';

/** «GitHub» en Herramientas. Sin red: `gh` es un doble que guarda lo que se le pide. */

let carpeta = '';
beforeEach(() => {
  carpeta = mkdtempSync(path.join(os.tmpdir(), 'tablero-gh-'));
});
afterEach(() => rmSync(carpeta, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

type Json = Record<string, unknown>;
const repo = (nombre: string, o: Json = {}): Json => ({
  nameWithOwner: nombre,
  isPrivate: false,
  description: 'Una tienda\u202e\nen línea',
  stargazerCount: 12,
  forkCount: 3,
  pushedAt: '2026-12-10T10:00:00Z',
  url: `https://github.com/${nombre}`,
  primaryLanguage: { name: 'PHP' },
  abiertos: { totalCount: 2 },
  porRevisar: { totalCount: 1 },
  ...o,
});

interface Llamada {
  args: string[];
  entrada: Json;
}
function montar(
  responder: (l: Llamada) => { codigo?: number; datos?: unknown; stderr?: string },
  o: { gh?: string | null; conectado?: boolean } = {},
) {
  const llamadas: Llamada[] = [];
  const reloj = { ahora: 1_700_000_000_000 };
  const archivo = path.join(carpeta, 'etc', 'github-seguidos.json');
  const s = new ServicioTableroGithub({
    archivo,
    rutaGh: () => (o.gh === undefined ? 'C:/gh.exe' : o.gh),
    sesion: async () => ({ conectado: o.conectado !== false, usuario: 'ana' }),
    ahora: () => reloj.ahora,
    exec: async (_cmd, args, op) => {
      const l = { args, entrada: op?.entrada ? (JSON.parse(op.entrada) as Json) : {} };
      llamadas.push(l);
      const r = responder(l);
      return {
        codigo: r.codigo ?? 0,
        stdout: r.datos === undefined ? '' : JSON.stringify(r.datos),
        stderr: r.stderr ?? '',
      };
    },
  });
  return { s, llamadas, archivo, reloj };
}
const lista = (propios: Json[], extra: Json = {}): { datos: unknown } => ({
  datos: { data: { viewer: { login: 'ana', repositories: { nodes: propios } }, ...extra } },
});

describe('repoGithubDicho', () => {
  it('entiende el nombre y las direcciones, y rechaza lo demás', () => {
    expect(repoGithubDicho('acme/tienda')).toBe('acme/tienda');
    expect(repoGithubDicho(' https://github.com/acme/tienda/issues/4 ')).toBe('acme/tienda');
    expect(repoGithubDicho('github.com/acme/tienda.git')).toBe('acme/tienda');
    for (const malo of ['acme', 'https://gitlab.com/a/b', 'a/b c', '../..', '', null, 3])
      expect(repoGithubDicho(malo)).toBeNull();
  });
});

describe('entradaGithub: todas las formas de escribir un repositorio', () => {
  it('lee el repositorio en cualquiera de sus formas', () => {
    for (const v of [
      'vuejs/pinia',
      '  vuejs / pinia  ',
      'vuejs/pinia.git',
      'https://github.com/vuejs/pinia',
      'https://github.com/vuejs/pinia/',
      'https://github.com/vuejs/pinia.git',
      'HTTPS://WWW.GitHub.com/vuejs/pinia',
      'http://github.com/vuejs/pinia/tree/v2',
      'https://github.com/vuejs/pinia/issues/12',
      'https://github.com/vuejs/pinia/pull/3?tab=files#x',
      'github.com/vuejs/pinia',
      'git@github.com:vuejs/pinia.git',
      'ssh://git@github.com/vuejs/pinia.git',
      'ssh://git@github.com:22/vuejs/pinia',
    ])
      expect(entradaGithub(v), v).toEqual({ tipo: 'repo', repo: 'vuejs/pinia' });
    // Las mayúsculas del nombre se conservan (GitHub las da por iguales al buscar).
    expect(entradaGithub('VueJS/Pinia')).toEqual({ tipo: 'repo', repo: 'VueJS/Pinia' });
  });

  it('una página de temas, una cuenta o unas palabras no son un repositorio', () => {
    expect(entradaGithub('https://github.com/topics/jobs')).toEqual({ tipo: 'tema', tema: 'jobs' });
    expect(entradaGithub('github.com/topics/Machine-Learning/')).toEqual({
      tipo: 'tema',
      tema: 'machine-learning',
    });
    expect(entradaGithub('https://github.com/vuejs')).toEqual({ tipo: 'cuenta', cuenta: 'vuejs' });
    expect(entradaGithub('@vuejs')).toEqual({ tipo: 'cuenta', cuenta: 'vuejs' });
    expect(entradaGithub('  laravel   jobs ')).toEqual({ tipo: 'busqueda', texto: 'laravel jobs' });
    expect(repoGithubDicho('https://github.com/topics/jobs')).toBeNull();
  });

  it('rechaza lo que no es de GitHub o no se puede leer', () => {
    for (const malo of [
      'https://gitlab.com/a/b',
      'git@gitlab.com:a/b.git',
      'https://github.com/explore',
      'https://github.com/settings/profile',
      'topics/jobs',
      'a/b/c',
      '../..',
      '',
      '   ',
      null,
    ])
      expect(entradaGithub(malo), String(malo)).toBeNull();
  });
});

describe('sugerencias', () => {
  const buscar = (repos: Json[]) => (l: Llamada) => {
    const q = (l.entrada['variables'] as Json)['q'];
    return q === undefined ? {} : { datos: { data: { search: { nodes: repos } } } };
  };

  it('un tema trae sus repositorios más populares para elegir', async () => {
    const m = montar(buscar([repo('acme/bolsa-empleo'), repo('otro/jobs-api')]));
    const r = await m.s.sugerencias('https://github.com/topics/jobs');
    expect(r.motivo).toBe('tema');
    expect(r.termino).toBe('jobs');
    expect(r.repos.map((x) => x.repo)).toEqual(['acme/bolsa-empleo', 'otro/jobs-api']);
    expect((m.llamadas[0]!.entrada['variables'] as Json)['q']).toBe('topic:jobs sort:stars');
  });

  it('una cuenta, una búsqueda y un repositorio que no existe usan su propia consulta', async () => {
    const m = montar(buscar([]));
    expect((await m.s.sugerencias('github.com/vuejs')).motivo).toBe('cuenta');
    expect((await m.s.sugerencias('laravel jobs')).motivo).toBe('busqueda');
    expect(await m.s.sugerencias('acme/no-existe')).toEqual({
      motivo: 'no_encontrado',
      termino: 'acme/no-existe',
      repos: [],
    });
    expect(
      m.llamadas.map((l) => (l.entrada['variables'] as Json)['q']).filter((q) => q !== undefined),
    ).toEqual([
      'user:vuejs sort:updated',
      'laravel jobs sort:stars',
      'no-existe in:name sort:stars',
    ]);
  });

  it('un repositorio que existe se devuelve solo, para elegir seguirlo (no se sigue aún)', async () => {
    const m = montar((l) => {
      const v = l.entrada['variables'] as Json;
      return v['o'] === 'vuejs' ? { datos: { data: { repository: repo('vuejs/pinia') } } } : {};
    });
    expect(await m.s.sugerencias('https://github.com/vuejs/pinia')).toMatchObject({
      motivo: 'repo',
      termino: 'vuejs/pinia',
      repos: [{ repo: 'vuejs/pinia' }],
    });
  });

  it('lo que no se entiende no consulta a GitHub', async () => {
    const m = montar(buscar([]));
    expect(await m.s.sugerencias('https://gitlab.com/a/b')).toEqual({
      motivo: 'invalido',
      termino: '',
      repos: [],
    });
    expect(m.llamadas).toEqual([]);
  });
});

describe('la lista', () => {
  it('junta propios y seguidos, limpia el texto y avisa de los que ya no existen', async () => {
    const m = montar((l) => {
      const v = l.entrada['variables'] as Json;
      if (v['n'] !== undefined)
        return { datos: { data: { repository: repo(`${v['o']}/${v['n']}`) } } };
      return {
        ...lista([repo('ana/blog')], {
          r0: null,
          r1: repo('vuejs/pinia'),
        }),
        // Un repositorio que no existe: gh sale con error, pero trae el resto.
        codigo: 1,
        stderr: 'gh: Could not resolve to a Repository',
      };
    });
    await m.s.seguir('vuejs/pinia');
    await m.s.seguir('https://github.com/otro/borrado');
    const t = await m.s.lista();
    expect(t.usuario).toBe('ana');
    expect(t.repos.map((r) => [r.repo, r.propio])).toEqual([
      ['vuejs/pinia', false],
      ['ana/blog', true],
    ]);
    expect(t.perdidos).toEqual(['otro/borrado']);
    expect(t.repos[1]).toMatchObject({
      descripcion: 'Una tienda en línea',
      estrellas: 12,
      problemas: 2,
      propuestas: 1,
    });
    expect(JSON.parse(readFileSync(m.archivo, 'utf8'))).toEqual({
      version: 1,
      repos: ['otro/borrado', 'vuejs/pinia'],
    });
  });

  it('no repite la consulta antes de un minuto, salvo que se pida', async () => {
    const m = montar(() => lista([repo('ana/blog')]));
    await m.s.lista();
    await m.s.lista();
    expect(m.llamadas).toHaveLength(1);
    await m.s.lista(true);
    expect(m.llamadas).toHaveLength(2);
    m.reloj.ahora += CACHE_TABLERO_MS;
    await m.s.lista();
    expect(m.llamadas).toHaveLength(3);
  });

  it('el nombre viaja como variable, nunca dentro de la consulta', async () => {
    const m = montar(() => ({ datos: { data: { repository: repo('a/b') } } }));
    await m.s.seguir('a/b');
    expect(m.llamadas[0]!.entrada['variables']).toEqual({ o: 'a', n: 'b' });
    expect(String(m.llamadas[0]!.entrada['query'])).not.toContain('a/b');
  });

  it('tiene un máximo y se puede dejar de seguir', async () => {
    const m = montar((l) => {
      const v = l.entrada['variables'] as Json;
      return { datos: { data: { repository: repo(`${v['o']}/${v['n']}`) } } };
    });
    for (let i = 0; i < MAX_REPOS_SEGUIDOS; i++) await m.s.seguir(`a/r${i}`);
    await expect(m.s.seguir('a/uno-mas')).rejects.toMatchObject({
      codigo: 'github.demasiados_repos',
    });
    await m.s.dejarDeSeguir('A/R0');
    await expect(m.s.seguir('a/uno-mas')).resolves.toBe('a/uno-mas');
  });

  it('distingue sin programa, sin cuenta, límite y sin red', async () => {
    const codigo = async (m: ReturnType<typeof montar>): Promise<unknown> =>
      m.s.lista().then(
        () => null,
        (e: { codigo: string }) => e.codigo,
      );
    expect(await codigo(montar(() => ({}), { gh: null }))).toBe('github.gh_no_instalado');
    expect(await codigo(montar(() => ({}), { conectado: false }))).toBe('github.sin_sesion');
    expect(await codigo(montar(() => ({ codigo: 1, stderr: 'API rate limit exceeded' })))).toBe(
      'github.limite',
    );
    expect(await codigo(montar(() => ({ codigo: 1, stderr: 'dial tcp: no such host' })))).toBe(
      'github.sin_respuesta',
    );
  });
});

const charla = (n: number, o: Json = {}): Json => ({
  number: n,
  title: `Falla ${n}`,
  createdAt: '2026-12-01T10:00:00Z',
  state: 'OPEN',
  url: `https://github.com/ana/blog/issues/${n}`,
  author: { login: 'luis' },
  comments: { totalCount: 1 },
  labels: { nodes: [{ name: 'bug' }] },
  ...o,
});

describe('un repositorio', () => {
  const detalle = repo('ana/blog', {
    watchers: { totalCount: 4 },
    defaultBranchRef: {
      name: 'main',
      target: {
        history: {
          nodes: [
            {
              abbreviatedOid: 'abc1234',
              messageHeadline: 'Primer cambio',
              committedDate: '2026-12-09T10:00:00Z',
              url: 'https://github.com/ana/blog/commit/abc1234',
              author: { name: 'Ana', user: null },
            },
          ],
        },
      },
    },
    refs: {
      totalCount: 2,
      nodes: [
        { name: 'nueva', target: { committedDate: '2026-12-11T10:00:00Z' } },
        { name: 'main', target: { committedDate: '2026-12-09T10:00:00Z' } },
      ],
    },
    issues: { nodes: [charla(1), charla(2, { state: 'CLOSED', url: 'https://malo.com/x' })] },
    pullRequests: { nodes: [charla(3, { state: 'MERGED' })] },
    releases: {
      nodes: [
        {
          name: '',
          tagName: 'v1',
          publishedAt: '2026-12-10T10:00:00Z',
          isPrerelease: false,
          isDraft: false,
          url: 'https://github.com/ana/blog/releases/tag/v1',
          releaseAssets: {
            nodes: [
              { name: 'a.exe', downloadCount: 10 },
              { name: 'b.zip', downloadCount: 5 },
              { name: 'latest.yml', downloadCount: 200 },
            ],
          },
        },
        { name: 'Borrador', tagName: 'v2', isDraft: true, releaseAssets: { nodes: [] } },
      ],
    },
    stargazers: { edges: [{ starredAt: '2026-12-10T10:00:00Z', node: { login: 'sol' } }] },
  });

  it('las descargas no cuentan firmas, huellas ni lo que lee el actualizador', () => {
    const suma = (...nombres: string[]): number =>
      descargasReales(nombres.map((nombre) => ({ nombre, descargas: 1 })));
    expect(
      suma(
        'WolfCore-Dev-Setup-0.3.4.exe',
        'WolfCore-Dev-Setup-0.3.4.exe.blockmap',
        'latest.yml',
        'latest-mac.yml',
        'latest.yml.sig',
        'app.tar.gz.asc',
        'app.zip.sha256',
        'SHA256SUMS',
        'SHA256SUMS.txt',
        'checksums.txt',
        'app_1.0_checksums.txt',
        'latest.json',
        'app.spdx.json',
        'RELEASES',
      ),
    ).toBe(1);
    expect(
      suma('a.exe', 'b.dmg', 'c.AppImage', 'd.tar.gz', 'e.jar', 'datos.json', 'notas.txt'),
    ).toBe(7);
    // Una versión que solo publica un archivo de ese tipo sí muestra sus descargas.
    expect(suma('compose.yml')).toBe(1);
    expect(suma()).toBe(0);
  });

  it('trae ramas, cambios, conversaciones, versiones con descargas, estrellas y visitas', async () => {
    const m = montar((l) =>
      l.args.includes('graphql')
        ? { datos: { data: { repository: detalle } } }
        : { datos: { count: l.args.at(-1)!.endsWith('views') ? 40 : 7, uniques: 9 } },
    );
    const d = await m.s.detalle('ana/blog');
    expect(d.ramas.map((r) => [r.nombre, r.principal])).toEqual([
      ['main', true],
      ['nueva', false],
    ]);
    expect(d.cambios[0]).toMatchObject({ corto: 'abc1234', autor: 'Ana' });
    expect(d.conversaciones.map((c) => [c.numero, c.tipo, c.estado])).toEqual([
      [1, 'problema', 'abierto'],
      [2, 'problema', 'cerrado'],
      [3, 'propuesta', 'fusionado'],
    ]);
    // Una dirección que no es de GitHub no se conserva.
    expect(d.conversaciones[1]!.url).toBe('');
    expect(d.versiones).toHaveLength(1);
    expect(d.versiones[0]).toMatchObject({ nombre: 'v1', descargas: 15 });
    // La lista de archivos sigue completa, también con los que no se suman.
    expect(d.versiones[0]!.archivos).toHaveLength(3);
    expect(d.estrellasRecientes).toEqual([{ usuario: 'sol', fecha: '2026-12-10T10:00:00Z' }]);
    expect(d.trafico).toEqual({ visitas: 40, visitantes: 9, clones: 7 });
  });

  it('las abiertas llegan aunque no estén entre las últimas actualizadas, sin repetirse', async () => {
    const conAbiertas = {
      ...detalle,
      problemasAbiertos: { nodes: [charla(9), charla(1)] },
      propuestasAbiertas: { nodes: [charla(8)] },
    };
    const m = montar((l) =>
      l.args.includes('graphql')
        ? { datos: { data: { repository: conAbiertas } } }
        : { datos: { count: 1, uniques: 1 } },
    );
    const d = await m.s.detalle('ana/blog');
    expect(d.conversaciones.map((c) => [c.numero, c.tipo])).toEqual([
      [9, 'problema'],
      [1, 'problema'],
      [2, 'problema'],
      [8, 'propuesta'],
      [3, 'propuesta'],
    ]);
  });

  it('sin permiso para las visitas, el resto se ve igual', async () => {
    const m = montar((l) =>
      l.args.includes('graphql')
        ? { datos: { data: { repository: detalle } } }
        : { codigo: 1, stderr: 'HTTP 403' },
    );
    expect((await m.s.detalle('ana/blog')).trafico).toBeNull();
  });
});

describe('una conversación', () => {
  const hilo = (o: Json = {}): { datos: unknown } => ({
    datos: {
      data: {
        repository: {
          issueOrPullRequest: {
            __typename: 'Issue',
            ...charla(5),
            body: 'No abre\n\n```\n  código\n```\u202e',
            locked: false,
            comments: {
              totalCount: 60,
              nodes: [
                { body: 'Gracias', createdAt: '2026-12-02T10:00:00Z', author: { login: 'ana' } },
                { body: 'De nada', createdAt: '2026-12-03T10:00:00Z', author: null },
              ],
            },
            ...o,
          },
        },
      },
    },
  });

  it('conserva las líneas y la sangría, marca lo propio y cuenta lo que falta', async () => {
    const h = await montar(() => hilo()).s.hilo('ana/blog', 5);
    expect(h.texto).toBe('No abre\n\n```\n  código\n```');
    expect(h.respuestas.map((r) => [r.autor, r.propio])).toEqual([
      ['ana', true],
      ['', false],
    ]);
    expect(h.anteriores).toBe(58);
  });

  it('una propuesta ya incorporada lo dice', async () => {
    const h = await montar(() =>
      hilo({ __typename: 'PullRequest', state: undefined, estadoPr: 'MERGED' }),
    ).s.hilo('ana/blog', 5);
    expect([h.tipo, h.estado]).toEqual(['propuesta', 'fusionado']);
  });

  it('responder exige confirmación y un texto, y solo entonces escribe en GitHub', async () => {
    const m = montar((l) => (l.args.includes('POST') ? { datos: { id: 1 } } : hilo()));
    await expect(m.s.responder('ana/blog', 5, 'Hola', false)).rejects.toMatchObject({
      codigo: 'github.confirmar_respuesta',
    });
    await expect(m.s.responder('ana/blog', 5, '  ', true)).rejects.toMatchObject({
      codigo: 'github.respuesta_invalida',
    });
    expect(m.llamadas).toHaveLength(0);
    await m.s.responder('ana/blog', 5, ' Hola ', true);
    expect(m.llamadas[0]!.args).toContain('repos/ana/blog/issues/5/comments');
    // El texto va por la entrada, no en la línea de órdenes.
    expect(m.llamadas[0]!.entrada).toEqual({ body: 'Hola' });
  });

  it('rechaza números y repositorios que no lo son', async () => {
    const m = montar(() => hilo());
    await expect(m.s.hilo('ana/blog', 0)).rejects.toMatchObject({ codigo: 'github.hilo_invalido' });
    await expect(m.s.hilo('x', 1)).rejects.toMatchObject({ codigo: 'github.repo_invalido' });
    expect(m.llamadas).toHaveLength(0);
  });
});
