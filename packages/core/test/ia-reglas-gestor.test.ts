import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ErrorWolf } from '../src/errores';
import { GestorIa } from '../src/ia/gestorIa';
import { bloqueReglas, MARCA_INICIO_REGLAS, MAX_BYTES_REGLAS } from '../src/ia/reglasIa';
import { ConfigSchema, type Config } from '../src/tipos';

const temporales: string[] = [];
const temporal = (): string => {
  const d = mkdtempSync(path.join(os.tmpdir(), 'pel-ia-reglas-'));
  temporales.push(d);
  return d;
};
afterEach(() => {
  for (const d of temporales.splice(0)) rmSync(d, { recursive: true, force: true });
});

function montar() {
  const proyecto = temporal();
  const respaldos = path.join(temporal(), 'respaldos-reglas');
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
  });
  const gestor = new GestorIa({
    leerConfig: async () => config,
    modificarConfig: async (fn) => {
      const copia = structuredClone(config);
      fn(copia);
      config = ConfigSchema.parse(copia);
    },
    versionado: vi.fn(async () => false),
    carpetaRespaldos: () => respaldos,
  });
  return { gestor, proyecto, respaldos };
}

const codigo = async (p: Promise<unknown>): Promise<string | undefined> => {
  try {
    await p;
  } catch (e) {
    return (e as ErrorWolf).codigo;
  }
  return undefined;
};

describe('GestorIa: reglas de IA en el proyecto', () => {
  it('la vista previa no escribe nada y devuelve las líneas y la huella', async () => {
    const { gestor, proyecto, respaldos } = montar();
    const v = await gestor.previsualizarReglas('tienda', 'AGENTS.md', 'es');
    expect(v).toMatchObject({
      archivo: 'AGENTS.md',
      existe: false,
      accion: 'crear',
      sinCambios: false,
    });
    expect(v.lineas.some((l) => l.tipo === 'mas' && l.texto.includes('127.0.0.1'))).toBe(true);
    expect(v.huella).toMatch(/^[0-9a-f]{64}$/);
    expect(existsSync(path.join(proyecto, 'AGENTS.md'))).toBe(false);
    expect(existsSync(respaldos)).toBe(false);
  });

  it('sin confirmado === true no escribe', async () => {
    const { gestor, proyecto } = montar();
    const v = await gestor.previsualizarReglas('tienda', 'AGENTS.md', 'es');
    expect(
      await codigo(
        gestor.escribirReglas('tienda', 'AGENTS.md', 'es', {
          confirmado: false as never,
          huella: v.huella,
        }),
      ),
    ).toBe('ia.reglas_sin_confirmar');
    expect(existsSync(path.join(proyecto, 'AGENTS.md'))).toBe(false);
  });

  it('crea el archivo si no existe y no deja temporales ni respaldo', async () => {
    const { gestor, proyecto, respaldos } = montar();
    const v = await gestor.previsualizarReglas('tienda', 'CLAUDE.md', 'en');
    const r = await gestor.escribirReglas('tienda', 'CLAUDE.md', 'en', {
      confirmado: true,
      huella: v.huella,
    });
    expect(r).toEqual({ respaldo: false, accion: 'crear' });
    expect(readFileSync(path.join(proyecto, 'CLAUDE.md'), 'utf8')).toBe(bloqueReglas('en'));
    expect(readdirSync(proyecto)).toEqual(['CLAUDE.md']);
    expect(existsSync(respaldos)).toBe(false);
  });

  it('con un archivo del usuario: solo agrega el bloque y deja una copia con fecha', async () => {
    const { gestor, proyecto, respaldos } = montar();
    const propio = '# Reglas mías\n\n- No tocar `legacy/`.\n';
    writeFileSync(path.join(proyecto, 'AGENTS.md'), propio);
    const v = await gestor.previsualizarReglas('tienda', 'AGENTS.md', 'es');
    expect(v).toMatchObject({ existe: true, accion: 'agregar' });
    const r = await gestor.escribirReglas('tienda', 'AGENTS.md', 'es', {
      confirmado: true,
      huella: v.huella,
    });
    expect(r.respaldo).toBe(true);
    const final = readFileSync(path.join(proyecto, 'AGENTS.md'), 'utf8');
    expect(final.startsWith(propio)).toBe(true);
    expect(final).toContain(MARCA_INICIO_REGLAS);
    const copias = readdirSync(respaldos);
    expect(copias).toHaveLength(1);
    expect(copias[0]).toMatch(/^reglas-tienda-AGENTS-\d{8}-\d{6}-\d{3}-[0-9a-f]{6}\.respaldo$/);
    expect(readFileSync(path.join(respaldos, copias[0]!), 'utf8')).toBe(propio);
    // Una segunda vez ya no hay nada que cambiar.
    const v2 = await gestor.previsualizarReglas('tienda', 'AGENTS.md', 'es');
    expect(v2.sinCambios).toBe(true);
    expect(v2.lineas).toEqual([]);
  });

  it('si el archivo cambió después de la vista previa, no escribe (ia.reglas_cambio)', async () => {
    const { gestor, proyecto } = montar();
    writeFileSync(path.join(proyecto, 'AGENTS.md'), 'uno\n');
    const v = await gestor.previsualizarReglas('tienda', 'AGENTS.md', 'es');
    writeFileSync(path.join(proyecto, 'AGENTS.md'), 'dos, escrito por el usuario\n');
    expect(
      await codigo(
        gestor.escribirReglas('tienda', 'AGENTS.md', 'es', { confirmado: true, huella: v.huella }),
      ),
    ).toBe('ia.reglas_cambio');
    expect(readFileSync(path.join(proyecto, 'AGENTS.md'), 'utf8')).toBe(
      'dos, escrito por el usuario\n',
    );
  });

  it('marcas rotas: la vista previa avisa y no se escribe', async () => {
    const { gestor, proyecto } = montar();
    writeFileSync(path.join(proyecto, 'AGENTS.md'), `${MARCA_INICIO_REGLAS}\nsin fin\n`);
    expect(await codigo(gestor.previsualizarReglas('tienda', 'AGENTS.md', 'es'))).toBe(
      'ia.reglas_marcas_rotas',
    );
  });

  it('un enlace o una carpeta llamada AGENTS.md no se toca', async () => {
    const { gestor, proyecto } = montar();
    mkdirSync(path.join(proyecto, 'AGENTS.md'));
    expect(await codigo(gestor.previsualizarReglas('tienda', 'AGENTS.md', 'es'))).toBe(
      'ia.argumento_invalido',
    );
    const ajeno = path.join(temporal(), 'ajeno.md');
    writeFileSync(ajeno, 'ajeno\n');
    try {
      symlinkSync(ajeno, path.join(proyecto, 'CLAUDE.md'));
    } catch {
      return; // sin permiso para crear enlaces: el caso de la carpeta ya cubre lstat
    }
    expect(await codigo(gestor.previsualizarReglas('tienda', 'CLAUDE.md', 'es'))).toBe(
      'ia.argumento_invalido',
    );
    expect(readFileSync(ajeno, 'utf8')).toBe('ajeno\n');
  });

  it('más de 1 MiB: ia.reglas_demasiado_grande', async () => {
    const { gestor, proyecto } = montar();
    writeFileSync(path.join(proyecto, 'AGENTS.md'), 'x'.repeat(MAX_BYTES_REGLAS + 1));
    expect(await codigo(gestor.previsualizarReglas('tienda', 'AGENTS.md', 'es'))).toBe(
      'ia.reglas_demasiado_grande',
    );
  });

  it('un nombre de archivo fuera de la lista, o un proyecto inexistente, falla', async () => {
    const { gestor } = montar();
    expect(await codigo(gestor.previsualizarReglas('tienda', '../.env' as never, 'es'))).toBe(
      'ia.argumento_invalido',
    );
    expect(await codigo(gestor.previsualizarReglas('tienda', '.env' as never, 'es'))).toBe(
      'ia.argumento_invalido',
    );
    expect(await codigo(gestor.previsualizarReglas('nada', 'AGENTS.md', 'es'))).toBe(
      'proyectos.no_existe',
    );
  });

  it('el sexto respaldo borra el más viejo', async () => {
    const { gestor, proyecto, respaldos } = montar();
    for (let i = 0; i < 7; i++) {
      writeFileSync(path.join(proyecto, 'AGENTS.md'), `versión ${i}\n`);
      const v = await gestor.previsualizarReglas('tienda', 'AGENTS.md', 'es');
      await gestor.escribirReglas('tienda', 'AGENTS.md', 'es', {
        confirmado: true,
        huella: v.huella,
      });
    }
    expect(readdirSync(respaldos)).toHaveLength(5);
  });
});

describe('GestorIa: quitar el bloque y .cursor/rules', () => {
  it('quitar: vista previa, huella, confirmación y respaldo; deja lo del usuario', async () => {
    const { gestor, proyecto, respaldos } = montar();
    const propio = '# Reglas mías\n';
    writeFileSync(path.join(proyecto, 'AGENTS.md'), propio);
    const ponerV = await gestor.previsualizarReglas('tienda', 'AGENTS.md', 'es');
    await gestor.escribirReglas('tienda', 'AGENTS.md', 'es', {
      confirmado: true,
      huella: ponerV.huella,
    });

    const v = await gestor.previsualizarReglas('tienda', 'AGENTS.md', 'es', 'quitar');
    expect(v).toMatchObject({ accion: 'quitar', sinCambios: false });
    expect(v.lineas.some((l) => l.tipo === 'menos')).toBe(true);
    expect(
      await codigo(
        gestor.escribirReglas('tienda', 'AGENTS.md', 'es', {
          confirmado: false as never,
          huella: v.huella,
          modo: 'quitar',
        }),
      ),
    ).toBe('ia.reglas_sin_confirmar');
    // La huella de «poner» no sirve para «quitar».
    expect(
      await codigo(
        gestor.escribirReglas('tienda', 'AGENTS.md', 'es', {
          confirmado: true,
          huella: ponerV.huella,
          modo: 'quitar',
        }),
      ),
    ).toBe('ia.reglas_cambio');
    const r = await gestor.escribirReglas('tienda', 'AGENTS.md', 'es', {
      confirmado: true,
      huella: v.huella,
      modo: 'quitar',
    });
    expect(r).toEqual({ respaldo: true, accion: 'quitar' });
    expect(readFileSync(path.join(proyecto, 'AGENTS.md'), 'utf8')).toBe(propio);
    expect(readdirSync(respaldos)).toHaveLength(2);
    // Ya no hay nada que quitar.
    const v2 = await gestor.previsualizarReglas('tienda', 'AGENTS.md', 'es', 'quitar');
    expect(v2.sinCambios).toBe(true);
  });

  it('quitar sin archivo no crea nada', async () => {
    const { gestor, proyecto } = montar();
    const v = await gestor.previsualizarReglas('tienda', 'CLAUDE.md', 'es', 'quitar');
    expect(v).toMatchObject({ existe: false, sinCambios: true });
    const r = await gestor.escribirReglas('tienda', 'CLAUDE.md', 'es', {
      confirmado: true,
      huella: v.huella,
      modo: 'quitar',
    });
    expect(r).toEqual({ respaldo: false, accion: 'sin_cambios' });
    expect(readdirSync(proyecto)).toEqual([]);
  });

  it('crea .cursor/rules/wolfcore.mdc con su encabezado y sin tocar otras reglas de Cursor', async () => {
    const { gestor, proyecto } = montar();
    const reglas = path.join(proyecto, '.cursor', 'rules');
    mkdirSync(reglas, { recursive: true });
    writeFileSync(path.join(reglas, 'mias.mdc'), 'regla del usuario\n');
    const v = await gestor.previsualizarReglas('tienda', '.cursor/rules/wolfcore.mdc', 'es');
    expect(v).toMatchObject({ existe: false, accion: 'crear' });
    await gestor.escribirReglas('tienda', '.cursor/rules/wolfcore.mdc', 'es', {
      confirmado: true,
      huella: v.huella,
    });
    const texto = readFileSync(path.join(reglas, 'wolfcore.mdc'), 'utf8');
    expect(texto.startsWith('---\n')).toBe(true);
    expect(texto).toContain(MARCA_INICIO_REGLAS);
    expect(readFileSync(path.join(reglas, 'mias.mdc'), 'utf8')).toBe('regla del usuario\n');
    expect(readdirSync(reglas).sort()).toEqual(['mias.mdc', 'wolfcore.mdc']);
  });

  it('crea las carpetas .cursor/rules si faltan', async () => {
    const { gestor, proyecto } = montar();
    const v = await gestor.previsualizarReglas('tienda', '.cursor/rules/wolfcore.mdc', 'en');
    await gestor.escribirReglas('tienda', '.cursor/rules/wolfcore.mdc', 'en', {
      confirmado: true,
      huella: v.huella,
    });
    expect(existsSync(path.join(proyecto, '.cursor', 'rules', 'wolfcore.mdc'))).toBe(true);
  });

  it('si .cursor es un archivo o un enlace, no escribe', async () => {
    const { gestor, proyecto } = montar();
    writeFileSync(path.join(proyecto, '.cursor'), 'soy un archivo');
    expect(
      await codigo(gestor.previsualizarReglas('tienda', '.cursor/rules/wolfcore.mdc', 'es')),
    ).toBe('ia.argumento_invalido');
    expect(readFileSync(path.join(proyecto, '.cursor'), 'utf8')).toBe('soy un archivo');
  });

  it('si .cursor/rules apunta a otra carpeta (enlace), no escribe', async () => {
    const { gestor, proyecto } = montar();
    const ajena = temporal();
    mkdirSync(path.join(proyecto, '.cursor'));
    try {
      symlinkSync(ajena, path.join(proyecto, '.cursor', 'rules'), 'junction');
    } catch {
      return;
    }
    expect(
      await codigo(gestor.previsualizarReglas('tienda', '.cursor/rules/wolfcore.mdc', 'es')),
    ).toBe('ia.argumento_invalido');
    expect(readdirSync(ajena)).toEqual([]);
  });
});
