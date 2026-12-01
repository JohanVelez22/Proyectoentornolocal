import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ErrorWolf } from '../src/errores';
import {
  bloqueEnvCombo,
  escribirEnvIa,
  huellaEnvCombo,
  MARCA_FIN_IA,
  MARCA_INICIO_IA,
} from '../src/ia/envIa';
import { GestorIa } from '../src/ia/gestorIa';
import { ComboIaSchema, type ConfigProveedorIa, type TipoProveedorIa } from '../src/ia/proveedores';
import { ConfigSchema, type Config } from '../src/tipos';

const CENTINELA = 'sk-falso-CENTINELA-combos-0000000000abcd';

const temporales: string[] = [];
const temporal = (): string => {
  const d = mkdtempSync(path.join(os.tmpdir(), 'pel-ia-combos-'));
  temporales.push(d);
  return d;
};
afterEach(() => {
  for (const d of temporales.splice(0))
    rmSync(d, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

const OPENAI = { id: 'openai', tipo: 'openai', nombre: 'OpenAI', urlBase: null, modelo: 'gpt-4o' };
const ANTHROPIC = {
  id: 'anthropic',
  tipo: 'anthropic',
  nombre: 'Anthropic',
  urlBase: null,
  modelo: null,
};

function montar() {
  const proyecto = temporal();
  const respaldos = path.join(temporal(), 'respaldos-env');
  let config: Config = ConfigSchema.parse({
    sitios: [
      {
        id: 'tienda',
        nombre: 'Tienda',
        carpeta: proyecto,
        tipo: 'laravel',
        dominio: 'tienda.test',
      },
    ],
    ia: { proveedores: [OPENAI, ANTHROPIC] },
  });
  const versionado = vi.fn(async () => true as boolean | null);
  const gestor = new GestorIa({
    leerConfig: async () => config,
    modificarConfig: async (fn) => {
      const copia = structuredClone(config);
      fn(copia);
      config = ConfigSchema.parse(copia);
    },
    versionado,
    carpetaRespaldos: () => respaldos,
  });
  return { gestor, proyecto, respaldos, versionado, leer: () => config };
}

const codigo = async (p: Promise<unknown>): Promise<string | undefined> => {
  try {
    await p;
  } catch (e) {
    return (e as ErrorWolf).codigo;
  }
  return undefined;
};

/** Guarda `COMBO` y devuelve el id que generó el núcleo. */
async function crear(gestor: GestorIa): Promise<string> {
  const lista = await gestor.guardarCombo(COMBO);
  return lista[lista.length - 1]!.id;
}

const HUELLA_X = 'a'.repeat(64);

/** Vista previa y luego aplicar con su huella (como hace la interfaz). */
async function aplicarVista(
  gestor: GestorIa,
  id: string,
  o: { reemplazarAjenas?: boolean; quitarClave?: boolean } = {},
) {
  const v = await gestor.previsualizarCombo('tienda', id);
  return gestor.aplicarCombo('tienda', id, { confirmado: true, huella: v.huella, ...o });
}

const COMBO = {
  nombre: 'Trabajo',
  proveedorId: 'openai',
  modelo: 'gpt-4o',
  agente: 'claude-code' as const,
};

describe('esquema de combos', () => {
  it('descarta combos rotos o repetidos sin perder los demás, y quita campos de más', () => {
    const c = ConfigSchema.parse({
      ia: {
        proveedores: [OPENAI],
        combos: [
          {
            id: 'a1',
            nombre: 'Uno',
            proveedorId: 'openai',
            modelo: null,
            agente: null,
            clave: CENTINELA,
          },
          { id: 'a1', nombre: 'Repetido', proveedorId: 'openai', modelo: null, agente: null },
          { id: 'b2', nombre: '', proveedorId: 'openai', modelo: null, agente: null },
          {
            id: 'c3',
            nombre: 'Modelo raro',
            proveedorId: 'openai',
            modelo: 'a/../b',
            agente: null,
          },
          {
            id: 'd4',
            nombre: 'Agente raro',
            proveedorId: 'openai',
            modelo: null,
            agente: 'Mal Id!',
          },
          'basura',
        ],
      },
    });
    expect(c.ia.combos.map((x) => x.id)).toEqual(['a1']);
    expect(JSON.stringify(c)).not.toContain(CENTINELA);
  });

  it('B6: un agente con forma válida pero desconocido descarta el combo al leer', () => {
    const c = ConfigSchema.parse({
      ia: {
        proveedores: [OPENAI],
        combos: [
          { id: 'x1', nombre: 'Raro', proveedorId: 'openai', modelo: null, agente: 'otro-agente' },
          { id: 'x2', nombre: 'Bueno', proveedorId: 'openai', modelo: null, agente: 'codex' },
        ],
      },
    });
    expect(c.ia.combos.map((x) => x.id)).toEqual(['x2']);
  });

  it('un config viejo sin combos arranca con la lista vacía y no pierde proveedores', () => {
    const c = ConfigSchema.parse({ ia: { proveedores: [OPENAI] } });
    expect(c.ia.combos).toEqual([]);
    expect(c.ia.proveedores).toHaveLength(1);
  });

  it('el esquema acepta un combo válido', () => {
    expect(ComboIaSchema.safeParse({ id: 'x1', ...COMBO }).success).toBe(true);
  });
});

describe('bloqueEnvCombo', () => {
  const cfg = (tipo: TipoProveedorIa): ConfigProveedorIa => ({
    id: `p-${tipo}`,
    tipo,
    nombre: tipo,
    urlBase: tipo === 'compatible' ? 'http://127.0.0.1:1234/v1' : null,
    modelo: null,
  });

  it.each(['ollama', 'anthropic', 'gemini', 'openai', 'hermes', 'compatible'] as const)(
    '(%s) nunca lleva una variable de clave y sí el modelo y el agente',
    (tipo) => {
      const b = bloqueEnvCombo(cfg(tipo), 'modelo-x', 'claude-code');
      expect(b.startsWith(`${MARCA_INICIO_IA}\n`)).toBe(true);
      expect(b.endsWith(`${MARCA_FIN_IA}\n`)).toBe(true);
      expect(b).not.toMatch(/_API_KEY/);
      expect(b).toContain('AI_MODEL=modelo-x');
      expect(b).toContain('AI_AGENT=claude-code');
    },
  );

  it('sin agente no escribe AI_AGENT; sin modelo, tampoco AI_MODEL', () => {
    const b = bloqueEnvCombo(cfg('openai'), undefined, null);
    expect(b).not.toContain('AI_AGENT');
    expect(b).not.toContain('AI_MODEL');
    expect(b).toContain('OPENAI_BASE_URL=');
  });

  it('un modelo con caracteres raros o un agente con saltos de línea lanza', () => {
    expect(() => bloqueEnvCombo(cfg('openai'), 'a/../b', null)).toThrow();
    expect(() => bloqueEnvCombo(cfg('openai'), 'ok', 'x\nOPENAI_API_KEY=1')).toThrow();
  });
});

describe('GestorIa: combos', () => {
  it('guarda, lista, edita y borra; el id lo genera el núcleo', async () => {
    const { gestor, leer } = montar();
    const lista = await gestor.guardarCombo(COMBO);
    expect(lista).toHaveLength(1);
    const id = lista[0]!.id;
    expect(id).toMatch(/^combo-[0-9a-f]{8}$/);
    await gestor.guardarCombo({ ...COMBO, id, nombre: 'Trabajo 2' });
    expect((await gestor.combos()).map((c) => c.nombre)).toEqual(['Trabajo 2']);
    await gestor.borrarCombo(id);
    expect(await gestor.combos()).toEqual([]);
    expect(await codigo(gestor.borrarCombo(id))).toBe('ia.combo_no_existe');
    expect(leer().ia.combos).toEqual([]);
  });

  it('nunca guarda una clave aunque venga en el objeto', async () => {
    const { gestor, leer } = montar();
    await gestor.guardarCombo({ ...COMBO, clave: CENTINELA } as never);
    expect(JSON.stringify(leer())).not.toContain(CENTINELA);
  });

  it.each([
    ['proveedor inexistente', { ...COMBO, proveedorId: 'nada' }],
    ['agente desconocido', { ...COMBO, agente: 'otro-agente' }],
    ['modelo raro', { ...COMBO, modelo: 'a/../b' }],
    ['nombre vacío', { ...COMBO, nombre: '   ' }],
  ])('no guarda un combo con %s', async (_n, combo) => {
    const { gestor } = montar();
    expect(await codigo(gestor.guardarCombo(combo as never))).toMatch(
      /^ia\.(combo_invalido|modelo_invalido|proveedor_no_existe)$/,
    );
    expect(await gestor.combos()).toEqual([]);
  });

  it('no deja pasar de 50 combos', async () => {
    const { gestor } = montar();
    for (let i = 0; i < 50; i++) await gestor.guardarCombo({ ...COMBO, nombre: `C${i}` });
    expect(await codigo(gestor.guardarCombo(COMBO))).toBe('ia.combo_invalido');
  });

  it('la vista previa no escribe, no lleva claves y avisa si el proveedor necesita una', async () => {
    const { gestor, proyecto, respaldos } = montar();
    const id = await crear(gestor);
    const v = await gestor.previsualizarCombo('tienda', id);
    expect(v).toMatchObject({
      existeEnv: false,
      conflictos: [],
      proveedor: 'OpenAI',
      avisoClave: true,
    });
    expect(v.bloque).toContain('AI_AGENT=claude-code');
    expect(v.bloque).not.toMatch(/_API_KEY|\*\*\*\*/);
    expect(existsSync(path.join(proyecto, '.env'))).toBe(false);
    expect(existsSync(respaldos)).toBe(false);
  });

  it('aplicar sin confirmado === true no escribe', async () => {
    const { gestor, proyecto } = montar();
    const id = await crear(gestor);
    expect(
      await codigo(
        gestor.aplicarCombo('tienda', id, { confirmado: false as never, huella: HUELLA_X }),
      ),
    ).toBe('ia.combo_sin_confirmar');
    expect(existsSync(path.join(proyecto, '.env'))).toBe(false);
  });

  it('aplicar escribe solo el bloque en el .env, con respaldo y sin tocar lo del usuario ni el .gitignore', async () => {
    const { gestor, proyecto, respaldos } = montar();
    const propio = `APP_NAME=Tienda\nDB_PASSWORD=secreto-del-usuario\n`;
    writeFileSync(path.join(proyecto, '.env'), propio);
    const id = await crear(gestor);
    const r = await aplicarVista(gestor, id);
    expect(r).toEqual({ respaldo: true, conflictos: [] });
    const env = readFileSync(path.join(proyecto, '.env'), 'utf8');
    expect(env.startsWith(propio)).toBe(true);
    expect(env).toContain('AI_MODEL=gpt-4o');
    expect(env).toContain('AI_AGENT=claude-code');
    expect(env).not.toMatch(/_API_KEY/);
    expect(readdirSync(proyecto).sort()).toEqual(['.env']);
    const copias = readdirSync(respaldos);
    expect(copias).toHaveLength(1);
    expect(readFileSync(path.join(respaldos, copias[0]!), 'utf8')).toBe(propio);
  });

  it('un .env que ya trae otro valor da ia.env_conflicto y no escribe; con confirmación aparte, sí', async () => {
    const { gestor, proyecto } = montar();
    writeFileSync(path.join(proyecto, '.env'), 'OPENAI_BASE_URL=http://otro.test/v1\n');
    const id = await crear(gestor);
    const v = await gestor.previsualizarCombo('tienda', id);
    expect(v.conflictos).toEqual(['OPENAI_BASE_URL']);
    expect(await codigo(aplicarVista(gestor, id))).toBe('ia.env_conflicto');
    expect(readFileSync(path.join(proyecto, '.env'), 'utf8')).toBe(
      'OPENAI_BASE_URL=http://otro.test/v1\n',
    );
    const r = await aplicarVista(gestor, id, { reemplazarAjenas: true });
    expect(r.conflictos).toEqual(['OPENAI_BASE_URL']);
  });

  it('si el proveedor se borró después, no se aplica', async () => {
    const { gestor } = montar();
    const id = await crear(gestor);
    await gestor.borrarProveedor('openai');
    expect(await codigo(gestor.previsualizarCombo('tienda', id))).toBe('ia.proveedor_no_existe');
    expect(
      await codigo(gestor.aplicarCombo('tienda', id, { confirmado: true, huella: HUELLA_X })),
    ).toBe('ia.proveedor_no_existe');
  });

  it('un combo inexistente o un proyecto inexistente fallan con su código', async () => {
    const { gestor } = montar();
    expect(await codigo(gestor.previsualizarCombo('tienda', 'combo-00000000'))).toBe(
      'ia.combo_no_existe',
    );
    const id = await crear(gestor);
    expect(await codigo(gestor.previsualizarCombo('nada', id))).toBe('proyectos.no_existe');
  });

  describe('M1: no borra en silencio una clave que dejó «Usar en un proyecto»', () => {
    const CLAVE_ENV = 'sk-falso-CENTINELA-env-0000000000abcd';
    const conClave = (): string =>
      `APP_NAME=Tienda\n${MARCA_INICIO_IA}\nOPENAI_API_KEY=${CLAVE_ENV}\nOPENAI_BASE_URL=https://api.openai.com/v1\n${MARCA_FIN_IA}\n`;

    it('la vista previa marca quitaClave y no repite la clave', async () => {
      const { gestor, proyecto } = montar();
      writeFileSync(path.join(proyecto, '.env'), conClave());
      const id = await crear(gestor);
      const v = await gestor.previsualizarCombo('tienda', id);
      expect(v.quitaClave).toBe(true);
      expect(JSON.stringify(v)).not.toContain(CLAVE_ENV);
    });

    it('sin clave en el bloque anterior (o una clave fuera del bloque) no marca nada', async () => {
      const { gestor, proyecto } = montar();
      const id = await crear(gestor);
      expect((await gestor.previsualizarCombo('tienda', id)).quitaClave).toBe(false);
      writeFileSync(
        path.join(proyecto, '.env'),
        `OPENAI_API_KEY=${CLAVE_ENV}\n${MARCA_INICIO_IA}\nAI_MODEL=x\n${MARCA_FIN_IA}\n`,
      );
      expect((await gestor.previsualizarCombo('tienda', id)).quitaClave).toBe(false);
    });

    it('aplicar sin la confirmación aparte no escribe (ia.combo_quita_clave)', async () => {
      const { gestor, proyecto } = montar();
      const original = conClave();
      writeFileSync(path.join(proyecto, '.env'), original);
      const id = await crear(gestor);
      expect(await codigo(aplicarVista(gestor, id))).toBe('ia.combo_quita_clave');
      expect(readFileSync(path.join(proyecto, '.env'), 'utf8')).toBe(original);
    });

    it('con la confirmación aparte la quita, y la copia previa la conserva', async () => {
      const { gestor, proyecto, respaldos } = montar();
      const original = conClave();
      writeFileSync(path.join(proyecto, '.env'), original);
      const id = await crear(gestor);
      await aplicarVista(gestor, id, { quitarClave: true });
      const env = readFileSync(path.join(proyecto, '.env'), 'utf8');
      expect(env).not.toContain(CLAVE_ENV);
      expect(env).toContain('AI_AGENT=claude-code');
      const copia = readdirSync(respaldos)[0]!;
      expect(readFileSync(path.join(respaldos, copia), 'utf8')).toBe(original);
    });
  });

  describe('M2: lo que se escribe es lo que se mostró (huella)', () => {
    it('la vista previa trae una huella estable', async () => {
      const { gestor } = montar();
      const id = await crear(gestor);
      const a = await gestor.previsualizarCombo('tienda', id);
      const b = await gestor.previsualizarCombo('tienda', id);
      expect(a.huella).toMatch(/^[0-9a-f]{64}$/);
      expect(a.huella).toBe(b.huella);
    });

    it('si el .env cambió después de la vista previa, no escribe (ia.combo_cambio)', async () => {
      const { gestor, proyecto } = montar();
      writeFileSync(path.join(proyecto, '.env'), 'APP_NAME=Uno\n');
      const id = await crear(gestor);
      const v = await gestor.previsualizarCombo('tienda', id);
      writeFileSync(
        path.join(proyecto, '.env'),
        'APP_NAME=Dos\nOPENAI_BASE_URL=http://otro.test\n',
      );
      expect(
        await codigo(
          gestor.aplicarCombo('tienda', id, {
            confirmado: true,
            huella: v.huella,
            reemplazarAjenas: true,
          }),
        ),
      ).toBe('ia.combo_cambio');
      const env = readFileSync(path.join(proyecto, '.env'), 'utf8');
      expect(env).toContain('APP_NAME=Dos');
      expect(env).not.toContain('AI_AGENT');
    });

    it('una huella ausente o inventada no escribe', async () => {
      const { gestor, proyecto } = montar();
      const id = await crear(gestor);
      for (const huella of [undefined, 'zz', HUELLA_X]) {
        expect(
          await codigo(
            gestor.aplicarCombo('tienda', id, { confirmado: true, huella: huella as never }),
          ),
        ).toBe('ia.combo_cambio');
      }
      expect(existsSync(path.join(proyecto, '.env'))).toBe(false);
    });
  });

  describe('N1: escribirEnvIa comprueba la huella sobre su propia lectura', () => {
    const opciones = (respaldos: string, huellaEsperada: string) => ({
      confirmado: true as const,
      carpetaRespaldos: respaldos,
      sitioId: 'tienda',
      versionado: async () => false,
      huellaEsperada,
    });
    const BLOQUE = bloqueEnvCombo(
      { id: 'openai', tipo: 'openai', nombre: 'OpenAI', urlBase: null, modelo: 'gpt-4o' },
      'gpt-4o',
      null,
    );

    it('si el .env cambió entre la huella y la escritura, no escribe (ia.combo_cambio)', async () => {
      const { proyecto, respaldos } = montar();
      const ruta = path.join(proyecto, '.env');
      writeFileSync(ruta, 'APP_NAME=Uno\n');
      const huella = huellaEnvCombo('APP_NAME=Uno\n', BLOQUE).huella;
      writeFileSync(ruta, 'APP_NAME=Dos\n');
      await expect(
        escribirEnvIa(proyecto, BLOQUE, opciones(respaldos, huella)),
      ).rejects.toMatchObject({
        codigo: 'ia.combo_cambio',
      });
      expect(readFileSync(ruta, 'utf8')).toBe('APP_NAME=Dos\n');
      expect(existsSync(respaldos)).toBe(false);
    });

    it('con la huella correcta escribe; sin .env previo la huella es la de «sin archivo»', async () => {
      const { proyecto, respaldos } = montar();
      const huella = huellaEnvCombo(null, BLOQUE).huella;
      await escribirEnvIa(proyecto, BLOQUE, opciones(respaldos, huella));
      expect(readFileSync(path.join(proyecto, '.env'), 'utf8')).toContain('AI_MODEL=gpt-4o');
    });
  });
});
