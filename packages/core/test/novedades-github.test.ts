import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  ESPERA_NOVEDADES_MANUAL_MS,
  ESPERA_NOVEDADES_MS,
  NovedadesGithub,
  repoGithubDeRemoto,
  type AvisoNovedadesGithub,
} from '../src/git/novedadesGithub';

/** P11: novedades de GitHub del repositorio de un proyecto. Sin red: `gh` es un doble. */

let carpeta = '';
beforeEach(() => {
  carpeta = mkdtempSync(path.join(os.tmpdir(), 'novedades-gh-'));
});
afterEach(() => rmSync(carpeta, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

const SITIO = { id: 'tienda', nombre: 'Tienda' };
const REMOTO = 'https://github.com/acme/tienda.git';

const issue = (n: number, o: Record<string, unknown> = {}): Record<string, unknown> => ({
  number: n,
  title: `Mejora ${n}`,
  created_at: `2026-12-${String(n).padStart(2, '0')}T10:00:00Z`,
  html_url: `https://github.com/acme/tienda/issues/${n}`,
  user: { login: 'ana' },
  ...o,
});
const coment = (
  id: number,
  n: number,
  o: Record<string, unknown> = {},
): Record<string, unknown> => ({
  id,
  body: 'Estaría bien\nun modo oscuro',
  created_at: '2026-12-20T10:00:00Z',
  html_url: `https://github.com/acme/tienda/issues/${n}#issuecomment-${id}`,
  issue_url: `https://api.github.com/repos/acme/tienda/issues/${n}`,
  user: { login: 'luis' },
  ...o,
});

interface Respuesta {
  estado?: number;
  cabeceras?: Record<string, string>;
  cuerpo?: unknown;
}
const http = (r: Respuesta): string => {
  const cab = Object.entries({ 'x-ratelimit-remaining': '4990', ...(r.cabeceras ?? {}) })
    .map(([k, v]) => `${k}: ${v}`)
    .join('\r\n');
  return `HTTP/2.0 ${r.estado ?? 200} OK\r\n${cab}\r\n\r\n${JSON.stringify(r.cuerpo ?? [])}`;
};

function montar(o: { conectado?: boolean; usuario?: string | null } = {}) {
  const m = {
    reloj: { t: 1_800_000_000_000 },
    llamadas: [] as string[][],
    avisos: [] as AvisoNovedadesGithub[],
    issues: { cuerpo: [issue(1)] } as Respuesta,
    comentarios: { cuerpo: [] } as Respuesta,
    sesion: { conectado: o.conectado ?? true, usuario: o.usuario === undefined ? 'yo' : o.usuario },
    n: null as unknown as NovedadesGithub,
  };
  m.n = new NovedadesGithub({
    archivo: path.join(carpeta, 'run', 'novedades-github.json'),
    exec: (_cmd, args) => {
      m.llamadas.push(args);
      const ruta = args[4] ?? '';
      const r = ruta.includes('/comments') ? m.comentarios : m.issues;
      return Promise.resolve({ codigo: 0, stdout: http(r), stderr: '' });
    },
    rutaGh: () => 'gh',
    sesion: () => Promise.resolve(m.sesion),
    publicar: (a) => void m.avisos.push(a),
    ahora: () => m.reloj.t,
  });
  return m;
}

describe('repoGithubDeRemoto', () => {
  it('reconoce https, ssh y la forma corta de git; nada más', () => {
    expect(repoGithubDeRemoto('https://github.com/acme/tienda.git')).toBe('acme/tienda');
    expect(repoGithubDeRemoto('https://github.com/acme/tienda')).toBe('acme/tienda');
    expect(repoGithubDeRemoto('git@github.com:acme/tienda.git')).toBe('acme/tienda');
    expect(repoGithubDeRemoto('ssh://git@github.com/acme/tienda')).toBe('acme/tienda');
    expect(repoGithubDeRemoto('https://gitlab.com/acme/tienda.git')).toBeNull();
    expect(repoGithubDeRemoto('https://github.com.malo.dev/acme/tienda')).toBeNull();
    expect(repoGithubDeRemoto('https://github.com/acme/../tienda')).toBeNull();
    expect(repoGithubDeRemoto('https://github.com/acme/tienda/issues')).toBeNull();
    expect(repoGithubDeRemoto(null)).toBeNull();
  });
});

describe('novedades de GitHub de un proyecto', () => {
  it('un remoto que no es de GitHub o una cuenta sin conectar no consultan nada', async () => {
    const m = montar({ conectado: false });
    expect((await m.n.consultar(SITIO, 'https://gitlab.com/a/b.git')).estado).toBe('no_github');
    expect((await m.n.consultar(SITIO, REMOTO)).estado).toBe('sin_sesion');
    expect(m.llamadas).toEqual([]);
  });

  it('lo que ya había en la primera consulta no cuenta como nuevo ni avisa', async () => {
    const m = montar();
    const e = await m.n.consultar(SITIO, REMOTO);
    expect(e).toMatchObject({ estado: 'ok', repo: 'acme/tienda', sinLeer: 0 });
    expect(e.novedades).toEqual([
      {
        id: 'issue:1',
        tipo: 'issue',
        numero: 1,
        titulo: 'Mejora 1',
        autor: 'ana',
        fecha: '2026-12-01T10:00:00Z',
        url: 'https://github.com/acme/tienda/issues/1',
        leido: true,
      },
    ]);
    expect(m.avisos).toEqual([]);
    // Solo lectura: dos GET, ninguna escritura.
    expect(m.llamadas).toHaveLength(2);
    for (const a of m.llamadas)
      expect(a.slice(0, 4)).toEqual(['api', '--include', '--method', 'GET']);
  });

  it('issues, pull requests y comentarios nuevos: un solo aviso por tanda y nunca repetido', async () => {
    const m = montar();
    await m.n.consultar(SITIO, REMOTO);
    m.reloj.t += ESPERA_NOVEDADES_MS;
    m.issues = {
      cuerpo: [
        issue(3, { pull_request: {}, html_url: 'https://github.com/acme/tienda/pull/3' }),
        issue(2),
        issue(1),
      ],
    };
    m.comentarios = { cuerpo: [coment(77, 1)] };
    const e = await m.n.consultar(SITIO, REMOTO);
    expect(e.sinLeer).toBe(3);
    expect(e.novedades.map((n) => [n.id, n.tipo, n.leido])).toEqual([
      ['coment:77', 'comentario', false],
      ['pr:3', 'pr', false],
      ['issue:2', 'issue', false],
      ['issue:1', 'issue', true],
    ]);
    expect(e.novedades[0]).toMatchObject({
      numero: 1,
      titulo: 'Estaría bien un modo oscuro',
      autor: 'luis',
    });
    expect(m.avisos).toEqual([{ sitioId: 'tienda', nombre: 'Tienda', repo: 'acme/tienda', n: 3 }]);
    // La misma tanda no vuelve a avisar, tampoco tras reiniciar la app.
    m.reloj.t += ESPERA_NOVEDADES_MS;
    await m.n.consultar(SITIO, REMOTO);
    const otra = montar();
    otra.issues = m.issues;
    otra.comentarios = m.comentarios;
    otra.reloj.t = m.reloj.t + ESPERA_NOVEDADES_MS;
    expect((await otra.n.consultar(SITIO, REMOTO)).sinLeer).toBe(3);
    expect(m.avisos).toHaveLength(1);
    expect(otra.avisos).toEqual([]);
  });

  it('lo que escribe la propia persona no es una novedad', async () => {
    const m = montar({ usuario: 'luis' });
    await m.n.consultar(SITIO, REMOTO);
    m.reloj.t += ESPERA_NOVEDADES_MS;
    m.comentarios = { cuerpo: [coment(77, 1)] };
    expect((await m.n.consultar(SITIO, REMOTO)).sinLeer).toBe(0);
    expect(m.avisos).toEqual([]);
  });

  it('respeta la espera entre consultas y manda If-None-Match (un 304 no gasta cupo)', async () => {
    const m = montar();
    m.issues = { cuerpo: [issue(1)], cabeceras: { etag: 'W/"abc123"' } };
    await m.n.consultar(SITIO, REMOTO);
    await m.n.consultar(SITIO, REMOTO);
    expect(m.llamadas).toHaveLength(2);
    // «Actualizar» a mano: como mucho una vez por minuto.
    m.reloj.t += ESPERA_NOVEDADES_MANUAL_MS - 1;
    await m.n.consultar(SITIO, REMOTO, { forzar: true });
    expect(m.llamadas).toHaveLength(2);
    m.reloj.t += 1;
    m.issues = { estado: 304 };
    const e = await m.n.consultar(SITIO, REMOTO, { forzar: true });
    expect(m.llamadas[2]).toEqual(
      expect.arrayContaining(['--header', 'If-None-Match: W/"abc123"']),
    );
    expect(e).toMatchObject({ estado: 'ok' });
    expect(e.novedades).toHaveLength(1);
  });

  it('con el cupo agotado espera hasta que GitHub lo reponga y sigue mostrando lo último', async () => {
    const m = montar();
    await m.n.consultar(SITIO, REMOTO);
    m.reloj.t += ESPERA_NOVEDADES_MS;
    const repone = Math.floor(m.reloj.t / 1000) + 1800;
    m.issues = {
      estado: 403,
      cabeceras: { 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': String(repone) },
      cuerpo: { message: 'API rate limit exceeded' },
    };
    const e = await m.n.consultar(SITIO, REMOTO);
    expect(e).toMatchObject({ estado: 'limite' });
    expect(e.novedades).toHaveLength(1);
    const antes = m.llamadas.length;
    m.reloj.t += 20 * 60_000;
    expect((await m.n.consultar(SITIO, REMOTO, { forzar: true })).estado).toBe('limite');
    expect(m.llamadas).toHaveLength(antes);
    m.reloj.t += 11 * 60_000;
    m.issues = { cuerpo: [issue(1)] };
    expect((await m.n.consultar(SITIO, REMOTO)).estado).toBe('ok');
  });

  it('un fallo (sin acceso, sin red) queda como error y no se reintenta enseguida', async () => {
    const m = montar();
    m.issues = { estado: 404, cuerpo: { message: 'Not Found' } };
    expect((await m.n.consultar(SITIO, REMOTO)).estado).toBe('error');
    const antes = m.llamadas.length;
    expect((await m.n.consultar(SITIO, REMOTO)).estado).toBe('error');
    expect(m.llamadas).toHaveLength(antes);
  });

  it('marcar como leído se guarda aquí (no escribe en GitHub) y se recuerda', async () => {
    const m = montar();
    await m.n.consultar(SITIO, REMOTO);
    m.reloj.t += ESPERA_NOVEDADES_MS;
    m.issues = { cuerpo: [issue(3), issue(2), issue(1)] };
    await m.n.consultar(SITIO, REMOTO);
    const antes = m.llamadas.length;
    await m.n.marcarLeidas('tienda', ['issue:2']);
    expect((await m.n.estado('tienda', REMOTO)).sinLeer).toBe(1);
    await m.n.marcarLeidas('tienda', null);
    expect(m.llamadas).toHaveLength(antes);
    const otra = montar();
    expect((await otra.n.estado('tienda', REMOTO)).sinLeer).toBe(0);
    await expect(m.n.marcarLeidas('tienda', ['../x'])).rejects.toMatchObject({
      codigo: 'github.hilo_invalido',
    });
  });

  it('descarta lo mal formado y los enlaces que no son de github.com', async () => {
    const m = montar();
    await m.n.consultar(SITIO, REMOTO);
    m.reloj.t += ESPERA_NOVEDADES_MS;
    m.issues = {
      cuerpo: [
        issue(5, { html_url: 'https://malo.example/acme/tienda/issues/5' }),
        issue(6, { created_at: 'ayer' }),
        issue(7, { user: { login: '<script>' }, title: 'x'.repeat(500) }),
        'basura',
        null,
      ],
    };
    const e = await m.n.consultar(SITIO, REMOTO);
    expect(e.novedades.map((n) => n.id)).toEqual(['issue:7', 'issue:1']);
    expect(e.novedades[0]).toMatchObject({ autor: '', titulo: 'x'.repeat(160) });
    expect(await m.n.url('tienda', 'issue:7')).toBe('https://github.com/acme/tienda/issues/7');
    await expect(m.n.url('tienda', 'issue:5')).rejects.toMatchObject({
      codigo: 'github.hilo_invalido',
    });
  });

  it('el archivo no guarda nada secreto y un remoto cambiado empieza de cero', async () => {
    const m = montar();
    await m.n.consultar(SITIO, REMOTO);
    const texto = readFileSync(path.join(carpeta, 'run', 'novedades-github.json'), 'utf8');
    expect(texto).not.toMatch(/token|authorization/i);
    m.reloj.t += ESPERA_NOVEDADES_MS;
    const e = await m.n.consultar(SITIO, 'git@github.com:acme/otra.git');
    expect(e).toMatchObject({ repo: 'acme/otra', sinLeer: 0 });
    await m.n.olvidar(new Set());
    expect((await m.n.estado('tienda', 'git@github.com:acme/otra.git')).estado).toBe('pendiente');
  });
});
