import net from 'node:net';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ARGUMENTOS_OMNIROUTE,
  colaRegistro,
  COMANDO_OMNIROUTE,
  detectarOmniRoute,
  GestorOmniRoute,
  ID_PROCESO_OMNIROUTE,
  limpiarRegistro,
  PUERTO_OMNIROUTE,
  sinClaveOmniRoute,
  sondearPuertoLocal,
  URL_BASE_OMNIROUTE,
  URL_CLAVES_OMNIROUTE,
  URL_PANEL_OMNIROUTE,
} from '../src/ia/omniroute';
import type { DefProceso, EstadoProceso } from '../src/procesos/supervisor';
import { validarUrlBase } from '../src/ia/proveedores';

const temporales: string[] = [];
afterEach(async () => {
  for (const d of temporales.splice(0))
    await rm(d, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});
async function prefijoCon(
  paquete: Record<string, unknown> | null,
  sub = 'node_modules',
): Promise<string> {
  const p = await mkdtemp(path.join(tmpdir(), 'wc-omni-'));
  temporales.push(p);
  if (paquete) {
    const dir = path.join(p, sub, 'omniroute');
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, 'package.json'), JSON.stringify(paquete));
  }
  return p;
}

describe('detectarOmniRoute (G1b)', () => {
  it('la URL base que ofrece es la documentada, local y válida para un proveedor', () => {
    expect(PUERTO_OMNIROUTE).toBe(20128);
    expect(URL_BASE_OMNIROUTE).toBe('http://127.0.0.1:20128/v1');
    expect(() => validarUrlBase(URL_BASE_OMNIROUTE)).not.toThrow();
  });

  it('encuentra el paquete en el npm global y lee su versión', async () => {
    const p = await prefijoCon({ name: 'omniroute', version: '3.8.54' });
    const e = await detectarOmniRoute({ carpetasNpmGlobal: () => [p], sondear: async () => false });
    expect(e).toMatchObject({ instalado: true, version: '3.8.54', escuchando: false });
  });

  it('también lo encuentra en lib/node_modules (npm de Linux y macOS)', async () => {
    const p = await prefijoCon(
      { name: 'omniroute', version: '1.0.0' },
      path.join('lib', 'node_modules'),
    );
    const e = await detectarOmniRoute({ carpetasNpmGlobal: () => [p], sondear: async () => false });
    expect(e.instalado).toBe(true);
  });

  it('un paquete con otro nombre o sin el paquete no cuenta como instalado', async () => {
    const otro = await prefijoCon({ name: 'omniroute-falso', version: '9.9.9' });
    const vacio = await prefijoCon(null);
    const e = await detectarOmniRoute({
      carpetasNpmGlobal: () => [otro, vacio, path.join(vacio, 'no-existe')],
      sondear: async () => false,
    });
    expect(e).toMatchObject({ instalado: false, version: null });
  });

  it('un package.json roto no hace fallar la detección', async () => {
    const p = await mkdtemp(path.join(tmpdir(), 'wc-omni-'));
    temporales.push(p);
    await mkdir(path.join(p, 'node_modules', 'omniroute'), { recursive: true });
    await writeFile(path.join(p, 'node_modules', 'omniroute', 'package.json'), '{no es json');
    const e = await detectarOmniRoute({ carpetasNpmGlobal: () => [p], sondear: async () => false });
    expect(e.instalado).toBe(false);
  });

  it('sondea solo el puerto documentado y dice si escucha; un fallo del sondeo es «no escucha»', async () => {
    const vistos: number[] = [];
    const si = await detectarOmniRoute({
      carpetasNpmGlobal: () => [],
      sondear: async (puerto) => {
        vistos.push(puerto);
        return true;
      },
    });
    expect(si.escuchando).toBe(true);
    expect(vistos).toEqual([20128]);
    const roto = await detectarOmniRoute({
      carpetasNpmGlobal: () => [],
      sondear: async () => {
        throw new Error('x');
      },
    });
    expect(roto.escuchando).toBe(false);
  });
});

describe('sondearPuertoLocal', () => {
  it('detecta un puerto abierto en 127.0.0.1 y uno cerrado', async () => {
    const servidor = net.createServer((s) => s.end());
    await new Promise<void>((ok) => servidor.listen(0, '127.0.0.1', ok));
    const { port } = servidor.address() as net.AddressInfo;
    try {
      expect(await sondearPuertoLocal(port)).toBe(true);
    } finally {
      await new Promise((ok) => servidor.close(ok));
    }
    expect(await sondearPuertoLocal(port)).toBe(false);
  });
});

describe('GestorOmniRoute: arranque y parada del proceso propio', () => {
  const NODE = path.resolve('/opt/node/bin/node');
  /** Clave centinela: no debe aparecer nunca en argumentos, mensajes ni registros. */
  const CLAVE = 'sk-wolfcore-CENTINELA0123456789abcdefghijklmnopqrstuvw';

  async function prefijoInstalado(bin: unknown = { omniroute: 'bin/omniroute.mjs' }) {
    return prefijoCon({ name: 'omniroute', version: '3.8.54', bin });
  }

  function supervisorFalso() {
    const llamadas: { iniciar: DefProceso[]; detener: string[] } = { iniciar: [], detener: [] };
    let estado: EstadoProceso = 'apagado';
    let pid: number | null = null;
    return {
      llamadas,
      sup: {
        iniciar: vi.fn(async (def: DefProceso) => {
          llamadas.iniciar.push(def);
          estado = 'encendido';
          pid = 4242;
        }),
        detener: vi.fn(async (id: string) => {
          llamadas.detener.push(id);
          estado = 'apagado';
          pid = null;
        }),
        estado: vi.fn(() => estado),
        pid: vi.fn(() => pid),
        sinAtar: vi.fn(() => false),
      },
    };
  }

  function gestor(
    prefijo: string,
    s: ReturnType<typeof supervisorFalso>,
    o: {
      escuchando?: boolean;
      node?: string | null;
      cola?: string[];
      clave?: (() => Promise<string>) | null;
    } = {},
  ) {
    return new GestorOmniRoute({
      carpetasNpmGlobal: () => [prefijo],
      sondear: async () => o.escuchando ?? false,
      supervisor: s.sup,
      node: async () => (o.node === undefined ? NODE : o.node),
      log: path.join(prefijo, 'omniroute.log'),
      cola: async () => o.cola ?? [],
      ...(o.clave === null ? {} : { clave: o.clave ?? (async () => CLAVE) }),
    });
  }

  it('sin confirmado no arranca nada', async () => {
    const s = supervisorFalso();
    const g = gestor(await prefijoInstalado(), s);
    await expect(g.iniciar({})).rejects.toMatchObject({ codigo: 'ia.omniroute_sin_confirmar' });
    await expect(g.iniciar({ confirmado: 'si' as unknown as boolean })).rejects.toMatchObject({
      codigo: 'ia.omniroute_sin_confirmar',
    });
    expect(s.sup.iniciar).not.toHaveBeenCalled();
  });

  it('lanza node absoluto + script del paquete con argumentos en arreglo, sin shell, ligado a 127.0.0.1', async () => {
    const prefijo = await prefijoInstalado();
    const s = supervisorFalso();
    const e = await gestor(prefijo, s).iniciar({ confirmado: true });
    expect(s.llamadas.iniciar).toHaveLength(1);
    const def = s.llamadas.iniciar[0]!;
    expect(def.id).toBe(ID_PROCESO_OMNIROUTE);
    expect(def.comando).toBe(NODE);
    expect(path.isAbsolute(def.comando)).toBe(true);
    const dir = path.join(prefijo, 'node_modules', 'omniroute');
    expect(def.args).toEqual([
      path.join(dir, 'bin', 'omniroute.mjs'),
      'serve',
      '--port',
      '20128',
      '--no-open',
      '--no-tray',
    ]);
    // Ningún argumento lleva varias palabras ni operadores de shell.
    for (const a of def.args.slice(1)) expect(a).not.toMatch(/[\s;&|<>`$]/);
    expect(def.cwd).toBe(dir);
    // Clave obligatoria: REQUIRE_API_KEY=true y la clave SOLO por entorno.
    expect(def.env).toEqual({
      OMNIROUTE_SERVER_HOST: '127.0.0.1',
      REQUIRE_API_KEY: 'true',
      OMNIROUTE_API_KEY: CLAVE,
    });
    for (const v of [
      'OMNIROUTE_SERVER_HOST',
      'REQUIRE_API_KEY',
      'OMNIROUTE_API_KEY',
      'ROUTER_API_KEY',
    ]) {
      expect(def.quitarEntorno).toContain(v);
    }
    expect(JSON.stringify([def.comando, def.args, def.cwd, def.log])).not.toContain(CLAVE);
    expect(def.moriConApp).toBe(true);
    expect(def.reiniciar).toBe(false);
    expect(def.exigirInicio).toBe(true);
    expect(def.puerto).toBeUndefined();
    expect(def.puertoInformativo).toBe(PUERTO_OMNIROUTE);
    expect(e).toMatchObject({
      gestionado: true,
      proceso: 'encendido',
      host: '127.0.0.1',
      claveWolfCore: true,
      ajeno: false,
    });
    expect(JSON.stringify(e)).not.toContain(CLAVE);
    expect(e.urlPanel).toBe(URL_PANEL_OMNIROUTE);
    expect(e.urlClaves).toBe(URL_CLAVES_OMNIROUTE);
    expect(e.comando).toBe(COMANDO_OMNIROUTE);
  });

  it('si algo ya escucha en el puerto no lanza otro (puede ser el OmniRoute del usuario)', async () => {
    const s = supervisorFalso();
    const g = gestor(await prefijoInstalado(), s, { escuchando: true });
    await expect(g.iniciar({ confirmado: true })).rejects.toMatchObject({
      codigo: 'ia.omniroute_ya_escucha',
      datos: { puerto: 20128 },
    });
    expect(s.sup.iniciar).not.toHaveBeenCalled();
  });

  it('sin paquete, con un bin que sale del paquete o sin node absoluto, no lanza', async () => {
    const s = supervisorFalso();
    await expect(
      gestor(await prefijoCon(null), s).iniciar({ confirmado: true }),
    ).rejects.toMatchObject({ codigo: 'ia.omniroute_no_instalado' });
    await expect(
      gestor(await prefijoInstalado({ omniroute: '../../evil.mjs' }), s).iniciar({
        confirmado: true,
      }),
    ).rejects.toMatchObject({ codigo: 'ia.omniroute_no_instalado' });
    await expect(
      gestor(await prefijoInstalado(), s, { node: 'node' }).iniciar({ confirmado: true }),
    ).rejects.toMatchObject({ codigo: 'ia.omniroute_sin_node' });
    await expect(
      gestor(await prefijoInstalado(), s, { node: null }).iniciar({ confirmado: true }),
    ).rejects.toMatchObject({ codigo: 'ia.omniroute_sin_node' });
    expect(s.sup.iniciar).not.toHaveBeenCalled();
  });

  it('detener solo actúa sobre el proceso propio del supervisor, nunca sobre uno ajeno', async () => {
    const prefijo = await prefijoInstalado();
    const s = supervisorFalso();
    const ajeno = gestor(prefijo, s, { escuchando: true });
    await expect(ajeno.detener({ confirmado: true })).rejects.toMatchObject({
      codigo: 'ia.omniroute_no_gestionado',
    });
    expect(s.sup.detener).not.toHaveBeenCalled();

    const g = gestor(prefijo, s);
    await g.iniciar({ confirmado: true });
    await expect(g.detener({})).rejects.toMatchObject({ codigo: 'ia.omniroute_sin_confirmar' });
    const e = await g.detener({ confirmado: true });
    expect(s.llamadas.detener).toEqual([ID_PROCESO_OMNIROUTE]);
    expect(e.gestionado).toBe(false);
  });

  it('el gestor no mata por nombre de imagen ni usa shell', async () => {
    const fuente = await readFile(path.join(__dirname, '..', 'src', 'ia', 'omniroute.ts'), 'utf8');
    expect(fuente).not.toMatch(/taskkill|\/IM\b|shell:\s*true|child_process|exec\(/);
  });

  it('un fallo al arrancar se informa con el catálogo y sin secretos', async () => {
    const s = supervisorFalso();
    s.sup.iniciar.mockRejectedValueOnce(new Error('No se pudo iniciar omniroute: spawn EPERM'));
    const g = gestor(await prefijoInstalado(), s, {
      cola: [`Error: Bearer abcdefghijklmnop12345 rechazado; env=${CLAVE.slice(3)} ${CLAVE}`],
    });
    const e = await g.iniciar({ confirmado: true }).catch((x: unknown) => x);
    expect(e).toMatchObject({ codigo: 'ia.omniroute_fallo' });
    for (const secreto of ['abcdefghijklmnop12345', CLAVE, CLAVE.slice(3)]) {
      expect(String((e as Error).message)).not.toContain(secreto);
      expect(JSON.stringify((e as { datos?: unknown }).datos)).not.toContain(secreto);
    }
  });

  it('sin clave del proceso principal (o una clave rara) no arranca OmniRoute sin clave', async () => {
    const s = supervisorFalso();
    const prefijo = await prefijoInstalado();
    await expect(
      gestor(prefijo, s, { clave: null }).iniciar({ confirmado: true }),
    ).rejects.toMatchObject({ codigo: 'secretos.sin_cifrado' });
    for (const rara of ['', 'corta', `${CLAVE} con espacio`]) {
      await expect(
        gestor(prefijo, s, { clave: async () => rara }).iniciar({ confirmado: true }),
      ).rejects.toMatchObject({ codigo: 'secretos.sin_cifrado' });
    }
    await expect(
      gestor(prefijo, s, {
        clave: async () => {
          throw new Error('safeStorage no disponible');
        },
      }).iniciar({ confirmado: true }),
    ).rejects.toThrow();
    expect(s.sup.iniciar).not.toHaveBeenCalled();
  });

  it('el registro del proceso nunca enseña la clave (centinela)', async () => {
    const s = supervisorFalso();
    await gestor(await prefijoInstalado(), s).iniciar({ confirmado: true });
    const filtrar = s.llamadas.iniciar[0]!.filtrarLog!;
    const vistas = filtrar([
      `OMNIROUTE_API_KEY=${CLAVE}`,
      `clave sin prefijo ${CLAVE.slice(12)}`,
      `Authorization: Bearer ${CLAVE}`,
      'listo en 127.0.0.1:20128',
    ]);
    expect(vistas.join('\n')).not.toContain(CLAVE);
    expect(vistas.join('\n')).not.toContain(CLAVE.slice(12));
    expect(vistas).toContain('listo en 127.0.0.1:20128');
    expect(sinClaveOmniRoute(['a x a'], 'x')).toEqual(['a x a']);
  });

  it('algo que escucha y no arrancó WolfCore Dev se marca como ajeno (sin su clave)', async () => {
    const s = supervisorFalso();
    const e = await gestor(await prefijoInstalado(), s, { escuchando: true }).estado();
    expect(e).toMatchObject({ escuchando: true, gestionado: false, ajeno: true });
    expect(e.claveWolfCore).toBe(false);
    const apagado = await gestor(await prefijoInstalado(), s).estado();
    expect(apagado.ajeno).toBe(false);
  });

  it('abrir terminal pasa el mismo comando como arreglo y el entorno de 127.0.0.1', async () => {
    const prefijo = await prefijoInstalado();
    const s = supervisorFalso();
    const abrir = vi.fn(async () => undefined);
    const g = new GestorOmniRoute({
      carpetasNpmGlobal: () => [prefijo],
      sondear: async () => false,
      supervisor: s.sup,
      node: async () => NODE,
      log: path.join(prefijo, 'x.log'),
      abrirTerminal: abrir,
      clave: async () => CLAVE,
    });
    await expect(g.abrirTerminal({})).rejects.toMatchObject({
      codigo: 'ia.omniroute_sin_confirmar',
    });
    await g.abrirTerminal({ confirmado: true });
    expect(abrir).toHaveBeenCalledWith(
      [
        NODE,
        path.join(prefijo, 'node_modules', 'omniroute', 'bin', 'omniroute.mjs'),
        ...ARGUMENTOS_OMNIROUTE,
      ],
      { OMNIROUTE_SERVER_HOST: '127.0.0.1', REQUIRE_API_KEY: 'true', OMNIROUTE_API_KEY: CLAVE },
    );
    // La línea visible de la terminal nunca lleva la clave.
    expect(JSON.stringify((abrir.mock.calls[0] as unknown[])[0])).not.toContain(CLAVE);
    expect(s.sup.iniciar).not.toHaveBeenCalled();
  });
});

describe('registro de OmniRoute', () => {
  it('quita colores y enmascara claves, contraseñas y tokens', () => {
    const l = limpiarRegistro([
      '\x1b[32m✔ Server ready\x1b[0m',
      'password=supersecreta123',
      'Authorization: Bearer abcdefghijklmnop',
      'clave sk-ABCDEFGHIJKLMNOPQRST usada',
      '',
    ]);
    expect(l[0]).toBe('✔ Server ready');
    expect(l.join('\n')).not.toMatch(/supersecreta123|abcdefghijklmnop|ABCDEFGHIJKLMNOPQRST/);
    expect(l).toHaveLength(4);
  });

  it('lee solo las últimas líneas del archivo y [] si no existe', async () => {
    const d = await mkdtemp(path.join(tmpdir(), 'wc-omni-log-'));
    temporales.push(d);
    const f = path.join(d, 'omniroute.log');
    await writeFile(f, Array.from({ length: 50 }, (_, i) => `linea ${i}`).join('\n') + '\n');
    expect(await colaRegistro(f, 5)).toEqual([
      'linea 45',
      'linea 46',
      'linea 47',
      'linea 48',
      'linea 49',
    ]);
    expect(await colaRegistro(path.join(d, 'no.log'))).toEqual([]);
  });
});
