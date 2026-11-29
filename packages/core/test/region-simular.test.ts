import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { PassThrough } from 'node:stream';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { canalDesdeTuberias, type CanalCdp } from '../src/region/cdp';
import { PAISES_REGION } from '../src/region/paises';
import {
  STDIO_REGION,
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
  {
    id: 'chrome' as const,
    nombre: 'Google Chrome',
    ruta: String.raw`C:\Fake\chrome.exe`,
    deUsuario: false,
  },
  {
    id: 'edge' as const,
    nombre: 'Microsoft Edge',
    ruta: String.raw`C:\Fake\msedge.exe`,
    deUsuario: false,
  },
];

interface Montaje {
  region: SimularRegion;
  lanzados: { ruta: string; args: string[] }[];
  enviados: { method: string; params: Record<string, unknown>; sessionId?: string }[];
  salir: () => void;
}

function montar(
  o: {
    silencioso?: boolean;
    falloCdp?: boolean;
    plazoArranqueMs?: number;
    plazoMensajeMs?: number;
    retardoVersionMs?: number;
    ignorar?: string;
    listar?: (ruta: string) => Promise<string[]>;
    cierraSolo?: boolean;
    falloLanzar?: boolean;
    borrar?: (ruta: string) => Promise<void>;
  } = {},
): Montaje {
  const lanzados: Montaje['lanzados'] = [];
  const enviados: Montaje['enviados'] = [];
  const salidas: (() => void)[] = [];
  let ultimoSalir: () => void = () => undefined;

  const crearCanal = (cerrarHijo: () => void): CanalCdp => {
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
        if (o.falloCdp) throw new Error('tubería rota');
        if (o.silencioso) return;
        const m = JSON.parse(texto) as {
          id: number;
          method: string;
          params: Record<string, unknown>;
          sessionId?: string;
        };
        enviados.push({ method: m.method, params: m.params, sessionId: m.sessionId });
        if (m.method === o.ignorar) return;
        if (m.method === 'Browser.getVersion') {
          if (o.retardoVersionMs) {
            setTimeout(() => responder(m.id, { userAgent: 'UA/1.0' }), o.retardoVersionMs);
          } else responder(m.id, { userAgent: 'UA/1.0' });
        } else if (m.method === 'Target.getTargets') {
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
          if (!o.cierraSolo) queueMicrotask(cerrarHijo);
        } else responder(m.id, {});
      },
    };
  };

  const lanzar = (ruta: string, args: string[]): HijoRegion => {
    if (o.falloLanzar) throw new Error('no arranca');
    lanzados.push({ ruta, args });
    const oyentes: (() => void)[] = [];
    let salio = false;
    const salir = (): void => {
      if (salio) return;
      salio = true;
      oyentes.forEach((f) => f());
    };
    salidas.push(salir);
    ultimoSalir = salir;
    return {
      alSalir: (f) => (salio ? f() : void oyentes.push(f)),
      matar: salir,
      canal: crearCanal(salir),
    };
  };
  const region = new SimularRegion({
    carpetaTmp: tmp,
    navegadores: async () => NAVEGADORES,
    lanzar,
    plazoArranqueMs: o.plazoArranqueMs ?? 2000,
    plazoMensajeMs: o.plazoMensajeMs ?? 2000,
    plazoCierreMs: 50,
    ...(o.borrar ? { borrar: o.borrar } : {}),
    ...(o.listar ? { listar: o.listar } : {}),
  });
  return { region, lanzados, enviados, salir: () => ultimoSalir() };
}

const perfiles = async (): Promise<string[]> =>
  (await readdir(tmp)).filter((n) => n.startsWith('region-'));

describe('argumentos del navegador', () => {
  it('usan el perfil temporal propio, DevTools por tubería (sin puerto TCP) y ningún proxy', () => {
    const mx = PAISES_REGION.find((p) => p.id === 'MX')!;
    const args = argumentosRegion('C:\\tmp\\region-abc123', mx, 'about:blank');
    expect(args).toContain('--user-data-dir=C:\\tmp\\region-abc123');
    expect(args).toContain('--remote-debugging-pipe');
    expect(args).toContain('--lang=es-MX');
    expect(args).toContain('--accept-lang=es-MX,es,en');
    expect(args.filter((a) => a.startsWith('--user-data-dir'))).toHaveLength(1);
    const todo = args.join(' ');
    expect(todo).not.toMatch(
      /remote-debugging-port|remote-debugging-address|remote-allow-origins|proxy|--profile-directory/,
    );
  });

  it('el navegador se lanza con las tuberías 3 (escritura) y 4 (lectura) y sin consola', () => {
    expect(STDIO_REGION).toEqual(['ignore', 'ignore', 'ignore', 'pipe', 'pipe']);
  });
});

describe('transporte por tuberías', () => {
  function par() {
    const haciaNavegador = new PassThrough(); // fd 3: lo que escribimos
    const desdeNavegador = new PassThrough(); // fd 4: lo que lee la app
    const canal = canalDesdeTuberias(haciaNavegador, desdeNavegador);
    const recibidos: string[] = [];
    let cerrado = 0;
    canal.alRecibir((t) => recibidos.push(t));
    canal.alCerrar(() => cerrado++);
    return { haciaNavegador, desdeNavegador, canal, recibidos, cerrado: () => cerrado };
  }

  it('envía cada mensaje JSON terminado en \\0', async () => {
    const { haciaNavegador, canal } = par();
    const trozos: Buffer[] = [];
    haciaNavegador.on('data', (c: Buffer) => trozos.push(c));
    canal.enviar('{"id":1,"method":"Browser.getVersion"}');
    canal.enviar('{"id":2}');
    await new Promise((r) => setImmediate(r));
    const todo = Buffer.concat(trozos).toString('utf8');
    expect(todo).toBe('{"id":1,"method":"Browser.getVersion"}\0{"id":2}\0');
  });

  it('recibe mensajes unidos en el mismo trozo', async () => {
    const { desdeNavegador, recibidos } = par();
    desdeNavegador.write('{"id":1}\0{"id":2}\0{"id":3}\0');
    await new Promise((r) => setImmediate(r));
    expect(recibidos).toEqual(['{"id":1}', '{"id":2}', '{"id":3}']);
  });

  it('junta mensajes partidos entre trozos, también en mitad de un carácter UTF-8', async () => {
    const { desdeNavegador, recibidos } = par();
    const bytes = Buffer.from('{"t":"ñandú"}\0{"id":9}\0', 'utf8');
    for (let i = 0; i < bytes.length; i += 3) desdeNavegador.write(bytes.subarray(i, i + 3));
    await new Promise((r) => setImmediate(r));
    expect(recibidos).toEqual(['{"t":"ñandú"}', '{"id":9}']);
  });

  it('no entrega un mensaje sin terminar ni mensajes vacíos', async () => {
    const { desdeNavegador, recibidos } = par();
    desdeNavegador.write('\0\0{"id":1');
    await new Promise((r) => setImmediate(r));
    expect(recibidos).toEqual([]);
  });

  it('al cerrarse la tubería avisa una sola vez', async () => {
    const { desdeNavegador, haciaNavegador, cerrado } = par();
    desdeNavegador.end();
    haciaNavegador.destroy();
    await new Promise((r) => setTimeout(r, 10));
    expect(cerrado()).toBe(1);
  });

  it('enviar tras cerrarse no lanza', () => {
    const { haciaNavegador, canal } = par();
    haciaNavegador.destroy();
    expect(() => canal.enviar('{"id":1}')).not.toThrow();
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
    expect(m.lanzados[0]!.args).toContain('--remote-debugging-pipe');
    const perfil = m.lanzados[0]!.args[0]!.slice(16);
    expect(path.dirname(perfil)).toBe(tmp);
    expect(existsSync(perfil)).toBe(true);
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

  it('si DevTools falla, no deja sesión ni perfil y da un error del catálogo', async () => {
    const m = montar({ falloCdp: true });
    await expect(m.region.abrir({ navegador: 'chrome', pais: 'US' })).rejects.toMatchObject({
      codigo: 'region.no_abrio',
    });
    expect(await perfiles()).toEqual([]);
    expect((await m.region.estado()).sesiones).toEqual([]);
  });

  it('si el navegador nunca contesta por la tubería, vence el plazo y se borra todo', async () => {
    const m = montar({ silencioso: true, plazoArranqueMs: 60 });
    await expect(m.region.abrir({ navegador: 'chrome', pais: 'US' })).rejects.toMatchObject({
      codigo: 'region.no_abrio',
    });
    expect(await perfiles()).toEqual([]);
  });

  it('el plazo de arranque (primera respuesta) es distinto del plazo por mensaje', async () => {
    const lento = montar({ retardoVersionMs: 120, plazoArranqueMs: 1000, plazoMensajeMs: 40 });
    await expect(lento.region.abrir({ navegador: 'chrome', pais: 'US' })).resolves.toMatchObject({
      pais: 'US',
    });
    const mudo = montar({
      ignorar: 'Target.getTargets',
      plazoArranqueMs: 1000,
      plazoMensajeMs: 40,
    });
    await expect(mudo.region.abrir({ navegador: 'chrome', pais: 'US' })).rejects.toMatchObject({
      codigo: 'region.no_abrio',
    });
    const sinArranque = montar({
      retardoVersionMs: 200,
      plazoArranqueMs: 40,
      plazoMensajeMs: 1000,
    });
    await expect(
      sinArranque.region.abrir({ navegador: 'chrome', pais: 'US' }),
    ).rejects.toMatchObject({ codigo: 'region.no_abrio' });
    expect(await perfiles()).toHaveLength(1); // solo la del primero, que sigue abierta
  });

  it('si el navegador no se puede lanzar, borra el perfil y da un error del catálogo', async () => {
    const m = montar({ falloLanzar: true });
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

  it('cinco aperturas en paralelo abren solo tres (el hueco se reserva antes del primer await)', async () => {
    const m = montar();
    const r = await Promise.allSettled(
      Array.from({ length: 5 }, () => m.region.abrir({ navegador: 'chrome', pais: 'US' })),
    );
    expect(r.filter((x) => x.status === 'fulfilled')).toHaveLength(3);
    const rechazadas = r.filter((x) => x.status === 'rejected') as PromiseRejectedResult[];
    expect(rechazadas).toHaveLength(2);
    for (const x of rechazadas) expect(x.reason).toMatchObject({ codigo: 'region.limite' });
    expect(m.lanzados).toHaveLength(3);
    expect(await perfiles()).toHaveLength(3);
  });

  it('un error al abrir libera el hueco y los datos inválidos no lo gastan', async () => {
    const m = montar({ falloCdp: true });
    for (let i = 0; i < 5; i++) {
      await expect(m.region.abrir({ navegador: 'chrome', pais: 'US' })).rejects.toMatchObject({
        codigo: 'region.no_abrio',
      });
      await expect(m.region.abrir({ navegador: 'chrome', pais: 'XX' })).rejects.toMatchObject({
        codigo: 'region.pais_invalido',
      });
      await expect(m.region.abrir({ navegador: 'firefox', pais: 'US' })).rejects.toMatchObject({
        codigo: 'region.navegador_no_disponible',
      });
    }
    // Nunca llegó a «limite»: cada intento fallido devolvió su hueco.
    const ok = montar();
    for (let i = 0; i < 3; i++) await ok.region.abrir({ navegador: 'chrome', pais: 'US' });
  });

  it('cerrar una sesión libera su hueco', async () => {
    const m = montar();
    const a = await m.region.abrir({ navegador: 'chrome', pais: 'US' });
    await m.region.abrir({ navegador: 'chrome', pais: 'US' });
    await m.region.abrir({ navegador: 'chrome', pais: 'US' });
    await m.region.cerrar(a.id);
    await m.region.abrir({ navegador: 'chrome', pais: 'US' });
    expect(m.lanzados).toHaveLength(4);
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

  it('el barrido no borra el perfil de una apertura que termina mientras el barrido lee la carpeta', async () => {
    let soltar: () => void = () => undefined;
    const puerta = new Promise<void>((r) => (soltar = r));
    const m = montar({
      listar: async (ruta) => {
        await puerta; // el barrido «lee» la carpeta cuando la apertura ya creó su perfil
        return readdir(ruta);
      },
    });
    const barrido = m.region.barrerHuerfanos();
    await mkdir(path.join(tmp, 'region-Hu3rf4'));
    const s = await m.region.abrir({ navegador: 'chrome', pais: 'US' });
    soltar();
    await barrido;
    const quedan = await perfiles();
    expect(quedan).not.toContain('region-Hu3rf4');
    expect(quedan).toHaveLength(1); // el de la sesión abierta sigue ahí
    expect(path.basename(m.lanzados[0]!.args[0]!.slice(16))).toBe(quedan[0]);
    await m.region.cerrar(s.id);
    expect(await perfiles()).toEqual([]);
  });

  it('si el borrado falla (archivo en uso), tras el siguiente cierre se reintenta el barrido', async () => {
    let fallos = 2; // el borrado de A y su reintento inmediato fallan
    const m = montar({
      borrar: async (ruta) => {
        if (fallos > 0) {
          fallos--;
          throw new Error('EBUSY');
        }
        await rm(ruta, { recursive: true, force: true });
      },
    });
    const a = await m.region.abrir({ navegador: 'chrome', pais: 'US' });
    const b = await m.region.abrir({ navegador: 'edge', pais: 'GB' });
    await m.region.cerrar(a.id);
    expect(await perfiles()).toHaveLength(2); // la de A sigue ahí (más la de B, abierta)
    await m.region.cerrar(b.id); // al cerrar B se reintenta el barrido y cae también la de A
    expect(await perfiles()).toEqual([]);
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
        deUsuario: false,
      },
    ]);
    expect(vistos.every((v) => /^C:\\/.test(v))).toBe(true);
  });

  it('marca como instalación por usuario la que está en %LOCALAPPDATA%', () => {
    const r = navegadoresRegionWindows(
      entorno,
      (ruta) => ruta === String.raw`C:\Users\yo\AppData\Local\Google\Chrome\Application\chrome.exe`,
    );
    expect(r).toEqual([
      {
        id: 'chrome',
        nombre: 'Google Chrome',
        ruta: String.raw`C:\Users\yo\AppData\Local\Google\Chrome\Application\chrome.exe`,
        deUsuario: true,
      },
    ]);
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
  it('el código no cambia la zona horaria, la región, el registro, no usa proxies ni puertos TCP', async () => {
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
        /tzutil|Set-TimeZone|Set-WinHome|Set-Culture|reg\.exe|\bHKLM\b|\bHKCU\b|proxy-server|--proxy|0\.0\.0\.0|netsh|taskkill|execFile\(|remote-debugging-port|DevToolsActivePort|WebSocket|ws:\/\//i,
      );
    }
  });
});

describe('búfer de la tubería', () => {
  it('pasado el tope de 16 MiB sin terminador, cierra el canal con un error del catálogo', async () => {
    const haciaNavegador = new PassThrough();
    const desdeNavegador = new PassThrough();
    const canal = canalDesdeTuberias(haciaNavegador, desdeNavegador);
    let error: unknown = null;
    canal.alRecibir(() => undefined);
    canal.alCerrar((e) => (error = e ?? null));
    const trozo = Buffer.alloc(1024 * 1024, 0x61); // 1 MiB de «a» sin NUL
    for (let i = 0; i < 17; i++) desdeNavegador.write(trozo);
    await new Promise((r) => setTimeout(r, 50));
    expect(error).toMatchObject({ codigo: 'region.respuesta_excesiva' });
    expect(desdeNavegador.destroyed).toBe(true);
    expect(haciaNavegador.destroyed).toBe(true);
  });

  it('un mensaje grande pero dentro del tope sí llega entero', async () => {
    const desdeNavegador = new PassThrough();
    const canal = canalDesdeTuberias(new PassThrough(), desdeNavegador);
    const recibidos: number[] = [];
    canal.alRecibir((t) => recibidos.push(t.length));
    for (let i = 0; i < 8; i++) desdeNavegador.write(Buffer.alloc(1024 * 1024, 0x62));
    desdeNavegador.write('\0');
    await new Promise((r) => setTimeout(r, 50));
    expect(recibidos).toEqual([8 * 1024 * 1024]);
  });

  it('muchos trozos pequeños sin terminador no son cuadráticos (busca solo en el trozo nuevo)', async () => {
    const desdeNavegador = new PassThrough();
    const canal = canalDesdeTuberias(new PassThrough(), desdeNavegador);
    let n = 0;
    canal.alRecibir(() => n++);
    const t0 = Date.now();
    const trozo = Buffer.alloc(64, 0x63);
    for (let i = 0; i < 100_000; i++) desdeNavegador.write(trozo); // ~6 MB en trozos de 64 B
    desdeNavegador.write('\0');
    await new Promise((r) => setTimeout(r, 200));
    expect(n).toBe(1);
    expect(Date.now() - t0).toBeLessThan(5000);
  });
});
