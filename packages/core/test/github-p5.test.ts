import { describe, expect, it, vi } from 'vitest';
import {
  INTERVALO_MAX_MS,
  INTERVALO_MIN_MS,
  interpretarNotificaciones,
  interpretarRespuestaIncluida,
  marcarHiloLeido,
  SondeoAvisosGithub,
  urlGithubSegura,
  urlWebDeApi,
  type NotificacionGithub,
} from '../src/git/avisosGithub';
import {
  ARGS_LOGIN_GH,
  codigoDeLinea,
  PERMISOS_GH,
  SesionDispositivoGh,
  URL_DISPOSITIVO_GITHUB,
  type EstadoDispositivo,
} from '../src/git/sesionGithub';
import type { Ejecutor, Lanzador, OpcionesLanzar } from '../src/plataforma/tipos';

const GH = 'C:\\Program Files\\GitHub CLI\\gh.exe';

describe('inicio de sesión por dispositivo (P5)', () => {
  it('lee el código de un solo uso de la salida de gh (con o sin colores) y nada más', () => {
    expect(codigoDeLinea('! First copy your one-time code: AB12-CD34')).toBe('AB12-CD34');
    expect(
      codigoDeLinea('\x1b[0;33m!\x1b[0m First copy your one-time code: \x1b[1mWXYZ-9876\x1b[0m'),
    ).toBe('WXYZ-9876');
    expect(
      codigoDeLinea(
        'Open this URL to continue in your web browser: https://evil.example/login/device',
      ),
    ).toBeNull();
    expect(codigoDeLinea('one-time code: abcd-efgh')).toBeNull();
    expect(URL_DISPOSITIVO_GITHUB).toBe('https://github.com/login/device');
    expect(PERMISOS_GH).toEqual(['repo', 'read:org', 'gist']);
  });

  interface Control {
    lanzadas: { cmd: string; args: string[]; opts?: OpcionesLanzar }[];
    estados: EstadoDispositivo[];
    conectado: boolean;
    terminar: (codigo: number) => void;
    emitir: (l: string) => void;
  }

  function crear(o: { intervaloMs?: number; plazoMs?: number; gh?: string | null } = {}): {
    s: SesionDispositivoGh;
    c: Control;
  } {
    const c: Control = {
      lanzadas: [],
      estados: [],
      conectado: false,
      terminar: () => undefined,
      emitir: () => undefined,
    };
    const lanzar: Lanzador = (cmd, args, opts) =>
      new Promise((resolve) => {
        c.lanzadas.push({ cmd, args, opts });
        c.emitir = (l) => opts?.alLinea?.(l, 'stderr');
        c.terminar = (codigo) => resolve({ codigo });
        opts?.senal?.addEventListener('abort', () => resolve({ codigo: 1 }));
      });
    const s = new SesionDispositivoGh({
      lanzar,
      rutaGh: () => (o.gh === undefined ? GH : o.gh),
      estadoSesion: async () => ({ conectado: c.conectado, usuario: c.conectado ? 'johan' : null }),
      alCambiar: (e) => c.estados.push(e),
      intervaloMs: o.intervaloMs ?? 20,
      plazoMs: o.plazoMs ?? 60_000,
      ahora: () => Date.parse('2026-12-03T10:00:00Z'),
    });
    return { s, c };
  }

  const esperar = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

  it('lanza gh auth login --web oculto (sin preguntas), muestra el código y termina conectado', async () => {
    const { s, c } = crear();
    await s.iniciar();
    expect(c.lanzadas[0]!.cmd).toBe(GH);
    expect(c.lanzadas[0]!.args).toEqual([...ARGS_LOGIN_GH]);
    expect(c.lanzadas[0]!.args).not.toContain('--scopes');
    expect(c.lanzadas[0]!.opts?.env?.GH_PROMPT_DISABLED).toBe('1');
    expect(c.lanzadas[0]!.opts?.senal).toBeDefined();
    expect(s.estado()).toEqual({ estado: 'iniciando' });
    c.emitir('Open this URL to continue in your web browser: https://otra.example/');
    c.emitir('! First copy your one-time code: AB12-CD34');
    expect(s.estado()).toEqual({
      estado: 'esperando',
      codigo: 'AB12-CD34',
      vence: '2026-12-03T10:01:00.000Z',
    });
    // Ningún estado lleva una URL tomada de la salida del proceso.
    expect(JSON.stringify(c.estados)).not.toContain('otra.example');
    c.conectado = true;
    await esperar(80);
    expect(s.estado()).toEqual({ estado: 'conectado', usuario: 'johan' });
    c.terminar(0);
    await esperar(10);
    expect(s.enCurso()).toBe(false);
  });

  it('si gh termina solo, se confirma con gh auth status (conectado o error)', async () => {
    const a = crear({ intervaloMs: 60_000 });
    await a.s.iniciar();
    a.c.emitir('! First copy your one-time code: AB12-CD34');
    a.c.conectado = true;
    a.c.terminar(0);
    await esperar(10);
    expect(a.s.estado()).toEqual({ estado: 'conectado', usuario: 'johan' });

    const b = crear({ intervaloMs: 60_000 });
    await b.s.iniciar();
    b.c.terminar(1);
    await esperar(10);
    expect(b.s.estado()).toEqual({ estado: 'error', codigoError: 'github.sesion_fallo' });
    expect(b.s.enCurso()).toBe(false);
  });

  it('cancelar mata gh en cualquier momento y permite volver a empezar; una sola sesión a la vez', async () => {
    const { s, c } = crear();
    await s.iniciar();
    await expect(s.iniciar()).rejects.toMatchObject({ codigo: 'github.sesion_en_curso' });
    c.emitir('! First copy your one-time code: AB12-CD34');
    s.cancelar();
    expect(c.lanzadas[0]!.opts?.senal?.aborted).toBe(true);
    expect(s.estado()).toEqual({ estado: 'cancelado' });
    await esperar(10);
    await s.iniciar();
    expect(c.lanzadas).toHaveLength(2);
    s.cancelar();
  });

  it('el código vence (15 min en real): se corta y se avisa', async () => {
    const { s, c } = crear({ plazoMs: 30, intervaloMs: 60_000 });
    await s.iniciar();
    c.emitir('! First copy your one-time code: AB12-CD34');
    await esperar(80);
    expect(s.estado()).toEqual({ estado: 'error', codigoError: 'github.sesion_caducada' });
    expect(c.lanzadas[0]!.opts?.senal?.aborted).toBe(true);
  });

  it('sin gh instalado avisa sin lanzar nada', async () => {
    const { s, c } = crear({ gh: null });
    await expect(s.iniciar()).rejects.toMatchObject({ codigo: 'github.gh_no_instalado' });
    expect(c.lanzadas).toEqual([]);
  });
});

describe('avisos de GitHub (P5)', () => {
  it('urlGithubSegura solo deja https://github.com sin credenciales, puerto ni rutas raras', () => {
    expect(urlGithubSegura('https://github.com/o/r/pull/1')).toBe('https://github.com/o/r/pull/1');
    // La consulta nunca pasa: solo la ruta (y un ancla simple).
    expect(urlGithubSegura('https://github.com/o/r?x=<script>')).toBe('https://github.com/o/r');
    expect(urlGithubSegura('https://github.com/o/r/pull/1#issuecomment-9')).toBe(
      'https://github.com/o/r/pull/1#issuecomment-9',
    );
    for (const mala of [
      'http://github.com/o/r',
      'https://github.com.evil.com/o',
      'https://gist.github.com/o',
      'https://user:pass@github.com/o',
      'https://github.com:444/o',
      'javascript:alert(1)',
      'file:///C:/x',
      'https://github.com/%2e%2e/x"',
      123,
    ]) {
      expect(() => urlGithubSegura(mala), String(mala)).toThrow(
        expect.objectContaining({ codigo: 'github.url_no_permitida' }),
      );
    }
  });

  it('urlWebDeApi convierte pulls, issues y commits; lo demás va al repositorio', () => {
    const repo = 'https://github.com/o/r';
    expect(urlWebDeApi('https://api.github.com/repos/o/r/pulls/12', repo)).toBe(
      'https://github.com/o/r/pull/12',
    );
    expect(urlWebDeApi('https://api.github.com/repos/o/r/issues/3', repo)).toBe(
      'https://github.com/o/r/issues/3',
    );
    expect(urlWebDeApi('https://api.github.com/repos/o/r/commits/abc123', repo)).toBe(
      'https://github.com/o/r/commit/abc123',
    );
    expect(urlWebDeApi('https://evil.example/repos/o/r/pulls/1', repo)).toBe(repo);
    expect(urlWebDeApi(null, repo)).toBe(repo);
  });

  const notif = (
    id: string,
    tipo: string,
    motivo: string,
    extra: Record<string, unknown> = {},
  ) => ({
    id,
    unread: true,
    reason: motivo,
    updated_at: '2026-12-03T09:00:00Z',
    subject: {
      title: `Título ${id}`,
      type: tipo,
      url: `https://api.github.com/repos/o/r/pulls/${id}`,
    },
    repository: { full_name: 'o/r', html_url: 'https://github.com/o/r' },
    ...extra,
  });

  it('interpretarNotificaciones: PR, issue, comentario y revisión; descarta leídas, otros tipos e ids raros', () => {
    const r = interpretarNotificaciones([
      notif('1', 'PullRequest', 'author'),
      notif('2', 'PullRequest', 'review_requested'),
      notif('3', 'Issue', 'comment', {
        subject: { title: 'x', type: 'Issue', url: 'https://api.github.com/repos/o/r/issues/3' },
      }),
      notif('4', 'Release', 'subscribed'),
      notif('5', 'PullRequest', 'author', { unread: false }),
      notif('6; rm', 'PullRequest', 'author'),
      notif('7', 'PullRequest', 'author', { repository: { full_name: '../x', html_url: '' } }),
    ]);
    expect(r.map((n) => [n.hilo, n.tipo])).toEqual([
      ['1', 'pr'],
      ['2', 'revision'],
      ['3', 'comentario'],
    ]);
    expect(r[0]!.url).toBe('https://github.com/o/r/pull/1');
    expect(r[2]!.url).toBe('https://github.com/o/r/issues/3');
    expect(interpretarNotificaciones({ no: 'arreglo' })).toEqual([]);
  });

  it('interpretarRespuestaIncluida separa estado, cabeceras y cuerpo', () => {
    const r = interpretarRespuestaIncluida(
      'HTTP/2.0 200 OK\r\nX-Poll-Interval: 120\r\nLast-Modified: Thu, 03 Dec 2026 09:00:00 GMT\r\n\r\n[]',
    );
    expect(r).toEqual({
      estado: 200,
      cabeceras: { 'x-poll-interval': '120', 'last-modified': 'Thu, 03 Dec 2026 09:00:00 GMT' },
      cuerpo: '[]',
    });
    expect(interpretarRespuestaIncluida('basura')).toBeNull();
  });

  function sondeo(respuestas: { codigo?: number; stdout?: string; stderr?: string }[]) {
    const llamadas: string[][] = [];
    const publicadas: NotificacionGithub[] = [];
    const programadas: number[] = [];
    let pendiente: (() => void) | null = null;
    const exec: Ejecutor = async (_cmd, args) => {
      llamadas.push(args);
      const r = respuestas.shift() ?? { codigo: 1 };
      return { codigo: r.codigo ?? 0, stdout: r.stdout ?? '', stderr: r.stderr ?? '' };
    };
    const vistos = new Set<string>();
    const s = new SondeoAvisosGithub({
      exec,
      rutaGh: () => GH,
      yaPublicado: (h, a) => vistos.has(`${h}@${a}`),
      publicar: (n) => {
        vistos.add(`${n.hilo}@${n.actualizado}`);
        publicadas.push(n);
      },
      reloj: {
        setTimeout: (fn, ms) => {
          programadas.push(ms);
          pendiente = fn;
          return 1;
        },
        clearTimeout: () => {
          pendiente = null;
        },
      },
    });
    return { s, llamadas, publicadas, programadas, siguiente: () => pendiente };
  }

  const ok = (cuerpo: unknown, poll = '60', lm = 'Thu, 03 Dec 2026 09:00:00 GMT') => ({
    stdout: `HTTP/2.0 200 OK\nX-Poll-Interval: ${poll}\nLast-Modified: ${lm}\n\n${JSON.stringify(cuerpo)}`,
  });

  it('consulta con gh api (solo GET), respeta X-Poll-Interval e If-Modified-Since, no repite y no escribe nada', async () => {
    const { s, llamadas, publicadas, programadas } = sondeo([
      ok([notif('1', 'PullRequest', 'author'), notif('2', 'Issue', 'assign')], '120'),
      { codigo: 1, stdout: 'HTTP/2.0 304 Not Modified\n\n' },
      ok([notif('1', 'PullRequest', 'author')]),
    ]);
    s.iniciar();
    expect(programadas).toEqual([0]);
    await s.ciclo();
    expect(publicadas.map((n) => n.hilo)).toEqual(['1', '2']);
    expect(programadas.at(-1)).toBe(120_000);
    await s.ciclo();
    await s.ciclo();
    // El 304 no publica nada y el mismo hilo con la misma fecha no se repite.
    expect(publicadas).toHaveLength(2);
    expect(llamadas[0]).toEqual([
      'api',
      '--include',
      '--method',
      'GET',
      'notifications?per_page=50',
    ]);
    expect(llamadas[1]).toContain('If-Modified-Since: Thu, 03 Dec 2026 09:00:00 GMT');
    for (const a of llamadas) {
      expect(a).not.toContain('PATCH');
      expect(a).not.toContain('POST');
    }
    s.detener();
  });

  it('ante errores espera cada vez más (con tope) y avisa la falta de sesión', async () => {
    const { s, programadas } = sondeo([
      { codigo: 1, stderr: 'To get started with GitHub CLI, please run: gh auth login' },
      { codigo: 1, stderr: 'error de red' },
      { codigo: 1, stderr: 'error de red' },
    ]);
    s.iniciar();
    await s.ciclo();
    expect(s.estado().error).toBe('sin_sesion');
    await s.ciclo();
    await s.ciclo();
    expect(programadas.slice(1)).toEqual([
      INTERVALO_MIN_MS * 2,
      INTERVALO_MIN_MS * 4,
      INTERVALO_MIN_MS * 8,
    ]);
    for (let i = 0; i < 10; i++) await s.ciclo();
    expect(programadas.at(-1)).toBe(INTERVALO_MAX_MS);
    s.detener();
    expect(s.estado().activo).toBe(false);
  });

  it('apagado no consulta; la primera vez publica como mucho 10', async () => {
    const muchas = Array.from({ length: 25 }, (_, i) =>
      notif(String(i + 1), 'PullRequest', 'author'),
    );
    const { s, llamadas, publicadas } = sondeo([ok(muchas)]);
    await s.ciclo();
    expect(llamadas).toEqual([]);
    s.iniciar();
    await s.ciclo();
    expect(publicadas).toHaveLength(10);
    s.detener();
  });

  it('marcar como leído: PATCH al hilo validado, nada más', async () => {
    const llamadas: string[][] = [];
    const exec: Ejecutor = async (_c, a) => {
      llamadas.push(a);
      return { codigo: 0, stdout: '', stderr: '' };
    };
    await marcarHiloLeido(exec, GH, '12345');
    expect(llamadas).toEqual([['api', '--method', 'PATCH', 'notifications/threads/12345']]);
    await expect(marcarHiloLeido(exec, GH, '1/../../user')).rejects.toMatchObject({
      codigo: 'github.hilo_invalido',
    });
    await expect(marcarHiloLeido(exec, null, '1')).rejects.toMatchObject({
      codigo: 'github.sin_sesion',
    });
    const falla: Ejecutor = vi.fn(async () => ({ codigo: 1, stdout: '', stderr: 'x' }));
    await expect(marcarHiloLeido(falla, GH, '1')).rejects.toMatchObject({
      codigo: 'github.marcar_fallo',
    });
  });
});
