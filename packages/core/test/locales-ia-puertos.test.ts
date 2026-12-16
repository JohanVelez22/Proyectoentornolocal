import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { argsServidorLmStudio, LmStudioLocal } from '../src/ia/lmStudioLocal';
import {
  argumentosOmniRoute,
  defProcesoOmniRoute,
  GestorOmniRoute,
  type SupervisorOmniRoute,
} from '../src/ia/omniroute';
import {
  arrancarLocalesIa,
  asignadoAOtro,
  urlBaseLocalIa,
  validarPuertoLocalIa,
} from '../src/ia/puertosLocalesIa';
import type { DefProceso, EstadoProceso } from '../src/procesos/supervisor';
import { ConfigSchema, type Config } from '../src/tipos';

/**
 * Puerto configurable y «Encender al iniciar» de LM Studio y OmniRoute (como los servicios de
 * datos). Requisitos de seguridad que estas pruebas fijan y que deben FALLAR si se rompen:
 *  - cambiar el puerto nunca cambia la interfaz: 127.0.0.1 siempre, nunca 0.0.0.0;
 *  - OmniRoute siempre con REQUIRE_API_KEY=true y su clave, también al arrancar solo;
 *  - el puerto se valida (1024–65535, sin asignar a otro servicio y libre, diciendo quién lo usa).
 * Todo con falsos: nada escucha ni se arranca de verdad.
 */
const temporales: string[] = [];
afterEach(() => {
  for (const d of temporales.splice(0)) rmSync(d, { recursive: true, force: true });
});

const config = (o: Partial<Record<'lmstudio' | 'omniroute', object>> = {}): Config =>
  ConfigSchema.parse({ servicios: { localesIa: o } });

const CLAVE = `sk-wolfcore-${'k'.repeat(40)}`;
const TODO_EXPUESTO = /0\.0\.0\.0|::(?!1)|\[::\]|localhost/;

/** Lo que se lanzaría (programa, argumentos y entorno): nunca expuesto ni sin clave. */
function exigirSeguro(argv: readonly string[], env: Record<string, string | undefined>): void {
  const todo = [...argv, ...Object.values(env).filter((v): v is string => typeof v === 'string')];
  for (const x of todo) expect(x, x).not.toMatch(TODO_EXPUESTO);
}

describe('validar el puerto', () => {
  const libre = { quienUsaPuerto: async () => null };

  it('fuera de 1024–65535 o no entero: inválido (sin privilegios, nunca sudo)', async () => {
    for (const p of [80, 443, 1023, 65536, 1234.5, '1234', null]) {
      await expect(validarPuertoLocalIa('lmstudio', p, config(), libre)).rejects.toMatchObject({
        codigo: 'servicios.puerto_invalido',
      });
    }
  });

  it('asignado a otro servicio de WolfCore Dev: dice a cuál', async () => {
    const cfg = config();
    expect(asignadoAOtro(cfg.servicios.datos.ollama.puerto, cfg, 'lmstudio')).toBe('Ollama');
    expect(asignadoAOtro(20128, cfg, 'lmstudio')).toBe('OmniRoute');
    expect(asignadoAOtro(1234, cfg, 'omniroute')).toBe('LM Studio');
    await expect(validarPuertoLocalIa('omniroute', 1234, cfg, libre)).rejects.toMatchObject({
      codigo: 'servicios.puerto_asignado',
      datos: { puerto: 1234, otro: 'LM Studio' },
    });
  });

  it('ocupado por otro programa: nombra el proceso real y propone otro libre', async () => {
    const quienUsaPuerto = vi.fn(async (p: number) =>
      p === 4321 ? { pid: 777, nombre: 'ajeno.exe' } : null,
    );
    await expect(
      validarPuertoLocalIa('lmstudio', 4321, config(), { quienUsaPuerto }),
    ).rejects.toMatchObject({
      codigo: 'servicios.puerto_ocupado',
      datos: { puerto: 4321, pid: 777, nombre: 'ajeno.exe', alternativo: 4322 },
    });
  });

  it('libre (o del propio OmniRoute): sin avisos', async () => {
    expect(await validarPuertoLocalIa('lmstudio', 5555, config(), libre)).toBe(5555);
    expect(
      await validarPuertoLocalIa('omniroute', 21000, config(), {
        quienUsaPuerto: async () => ({ pid: 42, nombre: 'node.exe' }),
        pidPropio: () => 42,
      }),
    ).toBe(21000);
  });

  it('la URL del proveedor sigue al puerto y siempre es 127.0.0.1', () => {
    expect(urlBaseLocalIa(5555)).toBe('http://127.0.0.1:5555/v1');
  });

  it('el config guarda puerto y autoIniciar; un puerto raro vuelve al de por defecto', () => {
    const c = config({ lmstudio: { puerto: 5555, autoIniciar: true }, omniroute: { puerto: 80 } });
    expect(c.servicios.localesIa.lmstudio).toEqual({ puerto: 5555, autoIniciar: true });
    expect(c.servicios.localesIa.omniroute).toEqual({ puerto: 20128, autoIniciar: false });
  });
});

describe('LM Studio: siempre 127.0.0.1 en cualquier puerto', () => {
  it('los argumentos fijan --bind 127.0.0.1 para cualquier puerto válido', () => {
    for (const p of [1024, 1234, 5555, 65535]) {
      const a = argsServidorLmStudio(p);
      expect(a).toEqual(['server', 'start', '--port', String(p), '--bind', '127.0.0.1']);
      exigirSeguro(a, {});
    }
    expect(() => argsServidorLmStudio(80)).toThrow();
  });
});

describe('OmniRoute: siempre 127.0.0.1 y con clave en cualquier puerto', () => {
  it('el proceso lleva 127.0.0.1, REQUIRE_API_KEY=true y la clave; no hereda los del usuario', () => {
    for (const puerto of [20128, 21000, 65535]) {
      const def = defProcesoOmniRoute({
        node: 'C:\\node\\node.exe',
        paquete: { dir: 'C:\\p', script: 'C:\\p\\bin\\omniroute.mjs' },
        log: 'C:\\log',
        clave: CLAVE,
        puerto,
      });
      expect(def.args).toEqual(['C:\\p\\bin\\omniroute.mjs', ...argumentosOmniRoute(puerto)]);
      expect(def.env).toMatchObject({
        OMNIROUTE_SERVER_HOST: '127.0.0.1',
        REQUIRE_API_KEY: 'true',
        OMNIROUTE_API_KEY: CLAVE,
      });
      expect(def.quitarEntorno).toEqual(
        expect.arrayContaining(['OMNIROUTE_SERVER_HOST', 'REQUIRE_API_KEY', 'OMNIROUTE_API_KEY']),
      );
      exigirSeguro([def.comando, ...def.args], def.env ?? {});
    }
  });
});

describe('arranque automático: el mismo camino seguro que los botones', () => {
  function prefijoConOmniRoute(): string {
    const d = mkdtempSync(path.join(os.tmpdir(), 'wolf-omni-auto-'));
    temporales.push(d);
    const dir = path.join(d, 'node_modules', 'omniroute');
    mkdirSync(path.join(dir, 'bin'), { recursive: true });
    writeFileSync(
      path.join(dir, 'package.json'),
      JSON.stringify({ name: 'omniroute', version: '1.0.0', bin: { omniroute: 'bin/o.mjs' } }),
    );
    writeFileSync(path.join(dir, 'bin', 'o.mjs'), '');
    return d;
  }

  function crear(o: { clave: (() => Promise<string>) | undefined; lmsCodigo?: number }) {
    const iniciados: DefProceso[] = [];
    let estado: EstadoProceso = 'apagado';
    const sup: SupervisorOmniRoute = {
      iniciar: async (def) => {
        iniciados.push(def);
        estado = 'encendido';
      },
      detener: async () => undefined,
      estado: () => estado,
      pid: () => (estado === 'encendido' ? 1 : null),
      sinAtar: () => false,
    };
    const prefijo = prefijoConOmniRoute();
    const omni = new GestorOmniRoute({
      carpetasNpmGlobal: () => [prefijo],
      sondear: async () => false,
      supervisor: sup,
      // Absoluta en cualquier sistema (la CI corre también en Linux y macOS).
      node: async () => path.resolve('/node/node.exe'),
      log: path.join(prefijo, 'o.log'),
      cola: async () => [],
      puerto: async () => 21000,
      ...(o.clave ? { clave: o.clave } : {}),
    });
    const ejecutados: { args: string[]; env: Record<string, string | undefined> }[] = [];
    const lms = 'C:\\Users\\ana\\.lmstudio\\bin\\lms.exe';
    const lm = new LmStudioLocal({
      rutas: () => ({ apps: [], lms }),
      existe: async (r) => r === lms,
      ejecutar: async (_a, args, _p, env) => {
        ejecutados.push({ args, env });
        return { codigo: o.lmsCodigo ?? 0, salida: '' };
      },
      fetch: async () => {
        throw new Error('apagado');
      },
      puerto: async () => 5555,
    });
    return { omni, lm, iniciados, ejecutados };
  }

  const cfgAuto = config({ lmstudio: { autoIniciar: true }, omniroute: { autoIniciar: true } });

  it('arranca los dos ligados a 127.0.0.1 y OmniRoute con su clave', async () => {
    const { omni, lm, iniciados, ejecutados } = crear({ clave: async () => CLAVE });
    const errores = await arrancarLocalesIa(cfgAuto, {
      lmStudio: lm,
      omniRoute: omni,
      hayClaveOmniRoute: () => true,
      seguir: () => true,
      mensajeDe: String,
    });
    expect(errores).toEqual([]);
    expect(ejecutados[0]!.args).toEqual(argsServidorLmStudio(5555));
    expect(ejecutados[0]!.env).toEqual({ LMS_SERVER_HOST: undefined });
    exigirSeguro(ejecutados[0]!.args, {});
    const def = iniciados[0]!;
    expect(def.args).toContain('21000');
    expect(def.env).toMatchObject({
      OMNIROUTE_SERVER_HOST: '127.0.0.1',
      REQUIRE_API_KEY: 'true',
      OMNIROUTE_API_KEY: CLAVE,
    });
    exigirSeguro(def.args, def.env ?? {});
  });

  it('sin clave OmniRoute NO arranca (nunca con valores por defecto sin clave)', async () => {
    const { omni, lm, iniciados } = crear({ clave: undefined });
    const esperar = vi.fn(async () => undefined);
    const errores = await arrancarLocalesIa(cfgAuto, {
      lmStudio: lm,
      omniRoute: omni,
      hayClaveOmniRoute: () => false,
      seguir: () => true,
      esperar,
      mensajeDe: (e) => (e as { codigo?: string }).codigo ?? String(e),
    });
    expect(iniciados).toHaveLength(0);
    expect(errores).toEqual(['OmniRoute: secretos.sin_cifrado']);
    // Esperó a la clave antes de rendirse.
    expect(esperar).toHaveBeenCalled();
  });

  it('sin «Encender al iniciar» no arranca nada', async () => {
    const { omni, lm, iniciados, ejecutados } = crear({ clave: async () => CLAVE });
    await arrancarLocalesIa(config(), {
      lmStudio: lm,
      omniRoute: omni,
      hayClaveOmniRoute: () => true,
      seguir: () => true,
      mensajeDe: String,
    });
    expect(iniciados).toHaveLength(0);
    expect(ejecutados).toHaveLength(0);
  });
});
