import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { leerPuertoCdp, urlCdpValida, type CanalCdp } from '../src/region/cdp';
import { PAISES_REGION } from '../src/region/paises';
import {
  SimularRegion,
  argumentosRegion,
  urlInicialValida,
  type HijoRegion,
} from '../src/region/simular';
import { navegadoresRegionWindows } from '../src/plataforma/navegadoresRegionWin';

// F11: «Simular región» con un navegador y un DevTools FALSOS: nada lanza Chrome ni abre sockets.
let tmp: string;
beforeEach(async () => {
  tmp = await mkdtemp(path.join(tmpdir(), 'wc-region-'));
});
afterEach(async () => {
  await rm(tmp, { recursive: true, force: true });
});

const NAVEGADORES = [
  { id: 'chrome' as const, nombre: 'Google Chrome', ruta: String.raw`C:\Fake\chrome.exe` },
  { id: 'edge' as const, nombre: 'Microsoft Edge', ruta: String.raw`C:\Fake\msedge.exe` },
];
const SOCKET = 'ws://127.0.0.1:41234/devtools/browser/abcdef12-3456-7890';

interface Montaje {
  region: SimularRegion;
  lanzados: { ruta: string; args: string[] }[];
  enviados: { method: string; params: Record<string, unknown>; sessionId?: string }[];
  salir: () => void;
  conectadoA: string[];
}

function montar(
  o: { sinPuerto?: boolean; falloCdp?: boolean; plazoCdpMs?: number; cierraSolo?: boolean } = {},
): Montaje {
  const lanzados: Montaje['lanzados'] = [];
  const enviados: Montaje['enviados'] = [];
  const conectadoA: string[] = [];
  const salidas: (() => void)[] = [];
  let ultimoSalir: () => void = () => undefined;
  const lanzar = (ruta: string, args: string[]): HijoRegion => {
    lanzados.push({ ruta, args });
    const perfil = args.find((a) => a.startsWith('--user-data-dir='))!.slice(16);
    if (!o.sinPuerto) {
      void writeFile(
        path.join(perfil, 'DevToolsActivePort'),
        `41234\n/devtools/browser/abcdef12-3456-7890\n`,
      );
    }
    const oyentes: (() => void)[] = [];
    let salio = false;
    const salir = (): void => {
      if (salio) return;
      salio = true;
      oyentes.forEach((f) => f());
    };
    salidas.push(salir);
    ultimoSalir = salir;
    return { alSalir: (f) => (salio ? f() : void oyentes.push(f)), matar: salir };
  };
  const conectar = async (url: string): Promise<CanalCdp> => {
    conectadoA.push(url);
    if (o.falloCdp) throw new Error('sin DevTools');
    let recibe: (t: string) => void = () => undefined;
    const responder = (id: number, result: object): void =>
      void queueMicrotask(() => recibe(JSON.stringify({ id, result })));
    const evento = (method: string, params: object): void =>
      void queueMicrotask(() => recibe(JSON.stringify({ method, params })));
    return {
      alRecibir: (f) => (recibe = f),
      alCerrar: () => undefined,
      cerrar: () => undefined,
      enviar: (texto) => {
        const m = JSON.parse(texto) as {
          id: number;
          method: string;
          params: Record<string, unknown>;
          sessionId?: string;
        };
        enviados.push({ method: m.method, params: m.params, sessionId: m.sessionId });
        if (m.method === 'Browser.getVersion') responder(m.id, { userAgent: 'UA/1.0' });
        else if (m.method === 'Target.getTargets') {
          responder(m.id, {
            targetInfos: [
              { targetId: 'T1', type: 'page' },
              { targetId: 'W1', type: 'service_worker' },
            ],
          });
        } else if (m.method === 'Target.attachToTarget') {
          responder(m.id, { sessionId: 'S-' + String(m.params.targetId) });
          evento('Target.attachedToTarget', {
            sessionId: 'S-' + String(m.params.targetId),
            targetInfo: { type: m.params.targetId === 'T1' ? 'page' : 'service_worker' },
          });
        } else if (m.method === 'Target.setAutoAttach') {
          responder(m.id, {});
          evento('Target.attachedToTarget', {
            sessionId: 'S-W1',
            targetInfo: { type: 'service_worker' },
          });
        } else if (m.method === 'Browser.close') {
          responder(m.id, {});
          if (!o.cierraSolo) queueMicrotask(() => salidas.forEach((f) => f()));
        } else responder(m.id, {});
      },
    };
  };
  const region = new SimularRegion({
    carpetaTmp: tmp,
    navegadores: async () => NAVEGADORES,
    lanzar,
    conectar,
    esperaMs: 5,
    plazoCdpMs: o.plazoCdpMs ?? 2000,
    plazoCierreMs: 50,
  });
  return { region, lanzados, enviados, salir: () => ultimoSalir(), conectadoA };
}

const perfiles = async (): Promise<string[]> =>
  (await readdir(tmp)).filter((n) => n.startsWith('region-'));

describe('argumentos del navegador', () => {
  it('usan solo el perfil temporal propio, un puerto aleatorio y ningún proxy', () => {
    const mx = PAISES_REGION.find((p) => p.id === 'MX')!;
    const args = argumentosRegion('C:\\tmp\\region-abc123', mx, 'about:blank');
    expect(args).toContain('--user-data-dir=C:\\tmp\\region-abc123');
    expect(args).toContain('--remote-debugging-port=0');
    expect(args).toContain('--lang=es-MX');
    expect(args).toContain('--accept-lang=es-MX,es,en');
    expect(args.filter((a) => a.startsWith('--user-data-dir'))).toHaveLength(1);
    const todo = args.join(' ');
    expect(todo).not.toMatch(
      /proxy|remote-debugging-address|remote-allow-origins|--profile-directory/,
    );
  });
});

describe('abrir y cerrar', () => {
  it('lanza el navegador elegido en un perfil temporal y aplica la región por DevTools', async () => {
    const m = montar();
    const s = await m.region.abrir({
      navegador: 'chrome',
      pais: 'JP',
      url: 'https://example.com/a',
    });
    expect(s).toMatchObject({ navegador: 'chrome', pais: 'JP' });
    expect(m.lanzados).toHaveLength(1);
    expect(m.lanzados[0]!.ruta).toBe(NAVEGADORES[0]!.ruta);
    expect(m.lanzados[0]!.args.at(-1)).toBe('https://example.com/a');
    const perfil = m.lanzados[0]!.args[0]!.slice(16);
    expect(path.dirname(perfil)).toBe(tmp);
    expect(existsSync(perfil)).toBe(true);
    expect(m.conectadoA).toEqual([SOCKET]);
    const aplicados = m.enviados.filter((e) => e.sessionId === 'S-T1').map((e) => e.method);
    expect(aplicados).toEqual([
      'Emulation.setTimezoneOverride',
      'Emulation.setLocaleOverride',
      'Emulation.setGeolocationOverride',
      'Emulation.setUserAgentOverride',
      'Runtime.runIfWaitingForDebugger',
    ]);
    const zona = m.enviados.find((e) => e.method === 'Emulation.setTimezoneOverride')!;
    expect(zona.params).toEqual({ timezoneId: 'Asia/Tokyo' });
    const geo = m.enviados.find((e) => e.method === 'Emulation.setGeolocationOverride')!;
    expect(geo.params).toMatchObject({ latitude: 35.68, longitude: 139.69 });
    const ua = m.enviados.find((e) => e.method === 'Emulation.setUserAgentOverride')!;
    expect(ua.params).toEqual({ userAgent: 'UA/1.0', acceptLanguage: 'ja-JP,ja;q=0.9,en;q=0.8' });
    // Los demás destinos (un service worker) solo se reanudan: no se les cambia nada.
    expect(m.enviados.filter((e) => e.sessionId === 'S-W1').map((e) => e.method)).toEqual([
      'Runtime.runIfWaitingForDebugger',
    ]);
    expect((await m.region.estado()).sesiones).toHaveLength(1);
  });

  it('cerrar la sesión cierra el navegador por DevTools y borra el perfil', async () => {
    const m = montar();
    const s = await m.region.abrir({ navegador: 'edge', pais: 'DE' });
    expect(await perfiles()).toHaveLength(1);
    await m.region.cerrar(s.id);
    expect(await perfiles()).toEqual([]);
    expect((await m.region.estado()).sesiones).toEqual([]);
    expect(m.enviados.some((e) => e.method === 'Browser.close')).toBe(true);
  });

  it('si el navegador no responde al cierre amable, termina el proceso propio y borra', async () => {
    const m = montar({ cierraSolo: true });
    const s = await m.region.abrir({ navegador: 'chrome', pais: 'FR' });
    await m.region.cerrar(s.id);
    expect(await perfiles()).toEqual([]);
  });

  it('si la persona cierra el navegador, el perfil se borra solo', async () => {
    const m = montar();
    await m.region.abrir({ navegador: 'chrome', pais: 'US' });
    m.salir();
    await new Promise((r) => setTimeout(r, 50));
    expect(await perfiles()).toEqual([]);
    expect((await m.region.estado()).sesiones).toEqual([]);
  });

  it('si DevTools no responde, no deja sesión ni perfil y da un error del catálogo', async () => {
    const m = montar({ falloCdp: true });
    await expect(m.region.abrir({ navegador: 'chrome', pais: 'US' })).rejects.toMatchObject({
      codigo: 'region.no_abrio',
    });
    expect(await perfiles()).toEqual([]);
    expect((await m.region.estado()).sesiones).toEqual([]);
  });

  it('si el navegador nunca escribe su puerto, vence el plazo y se borra todo', async () => {
    const m = montar({ sinPuerto: true, plazoCdpMs: 60 });
    await expect(m.region.abrir({ navegador: 'chrome', pais: 'US' })).rejects.toMatchObject({
      codigo: 'region.no_abrio',
    });
    expect(await perfiles()).toEqual([]);
  });

  it('cerrarTodas cierra y borra todas las sesiones', async () => {
    const m = montar();
    await m.region.abrir({ navegador: 'chrome', pais: 'US' });
    await m.region.abrir({ navegador: 'edge', pais: 'GB' });
    expect(await perfiles()).toHaveLength(2);
    await m.region.cerrarTodas();
    expect(await perfiles()).toEqual([]);
  });

  it('no permite más de tres sesiones', async () => {
    const m = montar();
    for (let i = 0; i < 3; i++) await m.region.abrir({ navegador: 'chrome', pais: 'US' });
    await expect(m.region.abrir({ navegador: 'chrome', pais: 'US' })).rejects.toMatchObject({
      codigo: 'region.limite',
    });
    expect(m.lanzados).toHaveLength(3);
  });
});

describe('validación (nada se lanza con datos fuera de lista)', () => {
  it.each([
    [{ navegador: 'chrome', pais: 'XX' }, 'region.pais_invalido'],
    [{ navegador: 'chrome', pais: undefined }, 'region.pais_invalido'],
    [{ navegador: 'firefox', pais: 'US' }, 'region.navegador_no_disponible'],
    [{ navegador: 'chrome', pais: 'US', url: 'file:///C:/Windows/win.ini' }, 'region.url_invalida'],
    [{ navegador: 'chrome', pais: 'US', url: 'javascript:alert(1)' }, 'region.url_invalida'],
    [{ navegador: 'chrome', pais: 'US', url: 'https://u:p@example.com' }, 'region.url_invalida'],
    [{ navegador: 'chrome', pais: 'US', url: 'no es una url' }, 'region.url_invalida'],
    [
      { navegador: 'chrome', pais: 'US', url: 'https://x.com/' + 'a'.repeat(3000) },
      'region.url_invalida',
    ],
  ])('rechaza %j', async (datos, codigo) => {
    const m = montar();
    await expect(m.region.abrir(datos)).rejects.toMatchObject({ codigo });
    expect(m.lanzados).toEqual([]);
    expect(await perfiles()).toEqual([]);
  });

  it('la URL vacía abre una página en blanco y solo http o https pasan', () => {
    expect(urlInicialValida('')).toBe('about:blank');
    expect(urlInicialValida(undefined)).toBe('about:blank');
    expect(urlInicialValida('http://127.0.0.1:8080/x')).toBe('http://127.0.0.1:8080/x');
  });

  it('cerrar una sesión inexistente da un error del catálogo', async () => {
    const m = montar();
    await expect(m.region.cerrar('nada')).rejects.toMatchObject({
      codigo: 'region.sesion_inexistente',
    });
    await expect(m.region.cerrar({})).rejects.toMatchObject({
      codigo: 'region.sesion_inexistente',
    });
  });
});

describe('perfiles huérfanos', () => {
  it('al empezar se borran los region-* viejos, pero nada más ni enlaces', async () => {
    await mkdir(path.join(tmp, 'region-Ab12Cd'));
    await writeFile(path.join(tmp, 'region-Ab12Cd', 'Cookies'), 'x');
    await mkdir(path.join(tmp, 'otra-carpeta'));
    await mkdir(path.join(tmp, 'region-nomatch-largo'));
    const fuera = await mkdtemp(path.join(tmpdir(), 'wc-region-fuera-'));
    await writeFile(path.join(fuera, 'importante.txt'), 'no tocar');
    let enlace = true;
    try {
      await symlink(fuera, path.join(tmp, 'region-Zz9Yy8'), 'junction');
    } catch {
      enlace = false;
    }
    try {
      await montar().region.estado();
      const quedan = await readdir(tmp);
      expect(quedan).toContain('otra-carpeta');
      expect(quedan).toContain('region-nomatch-largo');
      expect(quedan).not.toContain('region-Ab12Cd');
      // Un enlace no se sigue: lo de fuera sigue ahí.
      expect(await readFile(path.join(fuera, 'importante.txt'), 'utf8')).toBe('no tocar');
      if (enlace) expect(quedan).toContain('region-Zz9Yy8');
    } finally {
      await rm(fuera, { recursive: true, force: true });
    }
  });
});

describe('DevToolsActivePort y la URL de DevTools', () => {
  it('solo acepta 127.0.0.1 y la ruta del navegador', () => {
    expect(leerPuertoCdp('41234\n/devtools/browser/abcdef12-3456\n')).toBe(
      'ws://127.0.0.1:41234/devtools/browser/abcdef12-3456',
    );
    for (const mal of [
      '',
      '41234',
      'abc\n/devtools/browser/abcdef12',
      '9\n/otra/ruta\n',
      '9\n/devtools/browser/../x\n',
    ]) {
      expect(leerPuertoCdp(mal), mal).toBeNull();
    }
    expect(urlCdpValida('ws://localhost:1/devtools/browser/abcdef12')).toBe(false);
    expect(urlCdpValida('ws://0.0.0.0:1/devtools/browser/abcdef12')).toBe(false);
    expect(urlCdpValida('ws://192.168.1.5:1/devtools/browser/abcdef12')).toBe(false);
    expect(urlCdpValida('wss://127.0.0.1:1/devtools/browser/abcdef12')).toBe(false);
  });
});

describe('navegadores instalados', () => {
  const entorno = {
    ProgramFiles: String.raw`C:\Program Files`,
    'ProgramFiles(x86)': String.raw`C:\Program Files (x86)`,
    LOCALAPPDATA: String.raw`C:\Users\yo\AppData\Local`,
  } as NodeJS.ProcessEnv;

  it('solo mira rutas conocidas', () => {
    const vistos: string[] = [];
    const r = navegadoresRegionWindows(entorno, (ruta) => {
      vistos.push(ruta);
      return ruta === String.raw`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`;
    });
    expect(r).toEqual([
      {
        id: 'edge',
        nombre: 'Microsoft Edge',
        ruta: String.raw`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`,
      },
    ]);
    expect(vistos.every((v) => /^C:\\/.test(v))).toBe(true);
  });

  it('ignora variables con rutas que no son de una unidad', () => {
    const r = navegadoresRegionWindows(
      { ProgramFiles: '..\\x', LOCALAPPDATA: '\\\\red\\c$' },
      () => true,
    );
    expect(r).toEqual([]);
  });
});

describe('lo que la simulación NO hace', () => {
  it('el código no cambia la zona horaria, la región, el registro ni usa proxies', async () => {
    const dir = path.resolve(__dirname, '..', 'src', 'region');
    const extra = path.resolve(__dirname, '..', 'src', 'plataforma', 'navegadoresRegionWin.ts');
    const archivos = [...(await readdir(dir)).map((f) => path.join(dir, f)), extra];
    for (const a of archivos) {
      const codigo = (await readFile(a, 'utf8'))
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .split('\n')
        .filter((l) => !l.trim().startsWith('//'))
        .join('\n');
      expect(codigo, a).not.toMatch(
        /tzutil|Set-TimeZone|Set-WinHome|Set-Culture|reg\.exe|\bHKLM\b|\bHKCU\b|proxy-server|--proxy|0\.0\.0\.0|netsh|taskkill|execFile\(/i,
      );
    }
  });
});
