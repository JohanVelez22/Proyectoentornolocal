import { mkdirSync, readFileSync, readdirSync, symlinkSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { ErrorWolf } from '../src/errores';
import {
  ARCHIVOS_REGLAS,
  bloqueReglas,
  escribirEdicionReglas,
  estadoReglas,
  huellaReglas,
  leerReglasEditables,
  prepararEdicionReglas,
} from '../src/ia/reglasIa';
import { carpetaTemporal } from './temporales';

const bloque = bloqueReglas('es');
const codigo = async (p: Promise<unknown> | (() => unknown)): Promise<string | undefined> => {
  try {
    await (typeof p === 'function' ? p() : p);
  } catch (e) {
    return (e as ErrorWolf).codigo;
  }
  return undefined;
};

describe('archivos de reglas reconocidos (G2k)', () => {
  it('CLAUDE.md, AGENTS.md, GEMINI.md, .cursorrules, .windsurfrules y copilot-instructions.md', () => {
    expect([...ARCHIVOS_REGLAS]).toEqual([
      'AGENTS.md',
      'CLAUDE.md',
      'GEMINI.md',
      '.cursorrules',
      '.windsurfrules',
      '.github/copilot-instructions.md',
      '.cursor/rules/wolfcore.mdc',
    ]);
  });

  it('estadoReglas dice cuáles existen, su tamaño y si traen el bloque de WolfCore', async () => {
    const dir = await carpetaTemporal('pel-reglas-estado-');
    writeFileSync(path.join(dir, 'CLAUDE.md'), `# Mis reglas\n\n${bloque}`);
    writeFileSync(path.join(dir, 'AGENTS.md'), '# Solo mío\n');
    mkdirSync(path.join(dir, '.github'));
    writeFileSync(
      path.join(dir, '.github', 'copilot-instructions.md'),
      `<!-- >>> WolfCore Dev reglas (no editar a mano) -->\nroto\n`,
    );
    const e = await estadoReglas(dir);
    const de = (a: string) => e.find((x) => x.archivo === a)!;
    expect(de('CLAUDE.md')).toMatchObject({ existe: true, bloque: 'si' });
    expect(de('AGENTS.md')).toMatchObject({ existe: true, bloque: 'no' });
    expect(de('.github/copilot-instructions.md')).toMatchObject({ existe: true, bloque: 'roto' });
    expect(de('GEMINI.md')).toMatchObject({ existe: false, bloque: 'no', bytes: 0 });
    expect(de('CLAUDE.md').bytes).toBeGreaterThan(10);
  });

  it('estadoReglas dice si el bloque está al día (y en qué idioma) o si hay una versión nueva', async () => {
    const dir = await carpetaTemporal('pel-reglas-al-dia-');
    writeFileSync(path.join(dir, 'CLAUDE.md'), `# Mis reglas\n\n${bloque}`);
    writeFileSync(
      path.join(dir, 'AGENTS.md'),
      `Mío\r\n\r\n${bloqueReglas('en').replace(/\n/g, '\r\n')}`,
    );
    // Un bloque de una versión anterior: mismas marcas, otro texto.
    writeFileSync(
      path.join(dir, 'GEMINI.md'),
      `${bloque.replace('127.0.0.1', '127.0.0.1 (antiguo)')}`,
    );
    writeFileSync(path.join(dir, '.cursorrules'), '# Sin bloque\n');
    const e = await estadoReglas(dir);
    const de = (a: string) => e.find((x) => x.archivo === a)!;
    expect(de('CLAUDE.md')).toMatchObject({ bloque: 'si', alDia: 'es' });
    expect(de('AGENTS.md')).toMatchObject({ bloque: 'si', alDia: 'en' });
    expect(de('GEMINI.md')).toMatchObject({ bloque: 'si', alDia: null });
    expect(de('.cursorrules')).toMatchObject({ bloque: 'no', alDia: null });
    expect(de('.windsurfrules')).toMatchObject({ existe: false, alDia: null });
  });
});

describe('editar el archivo dentro de la app (G2k)', () => {
  const actual = `# Mis reglas\n\nUsa tabs.\n\n${bloque}`;

  it('el bloque de WolfCore no se cambia entre sus marcas; sin ellas pasa a ser de la persona', () => {
    const cambiado = actual.replace('127.0.0.1', '0.0.0.0');
    expect(() => prepararEdicionReglas(actual, cambiado, 'CLAUDE.md')).toThrowError(
      expect.objectContaining({ codigo: 'ia.reglas_bloque_alterado' }),
    );
    // Sin las marcas las reglas pasan a ser de la persona: se pueden cambiar o quitar.
    const suyas = '# Mis reglas\n\nLas de WolfCore, a mi gusto.\n';
    expect(prepararEdicionReglas(actual, suyas, 'CLAUDE.md').texto).toBe(suyas);
    // Tampoco se puede inventar un bloque en un archivo que no lo tiene.
    expect(() => prepararEdicionReglas('# Mío\n', `# Mío\n\n${bloque}`, 'CLAUDE.md')).toThrowError(
      expect.objectContaining({ codigo: 'ia.reglas_bloque_alterado' }),
    );
  });

  it('lo de fuera del bloque se edita libremente y el bloque queda igual', () => {
    const nuevo = actual.replace('Usa tabs.', 'Usa espacios.\nY comenta poco.');
    const r = prepararEdicionReglas(actual, nuevo, 'CLAUDE.md');
    expect(r.texto).toContain('Usa espacios.');
    expect(r.texto).toContain(bloque.trimEnd());
  });

  it('conserva el fin de línea (CRLF) y el BOM del archivo', () => {
    const bom = String.fromCharCode(0xfeff);
    const original = `${bom}# A\r\n\r\nUsa tabs.\r\n`;
    const r = prepararEdicionReglas(original, '# A\n\nUsa espacios.\n', 'CLAUDE.md');
    expect(r.texto).toBe(`${bom}# A\r\n\r\nUsa espacios.\r\n`);
  });

  it('no deja pegar una clave o un secreto nuevo en el archivo', () => {
    expect(() =>
      prepararEdicionReglas(
        '# A\n',
        '# A\nOPENAI_API_KEY=sk-abcdefghijklmnopqrstuvwxyz0123456789\n',
        'AGENTS.md',
      ),
    ).toThrowError(expect.objectContaining({ codigo: 'ia.reglas_secreto' }));
  });

  it('rechaza lo que no es texto (NUL) o es demasiado grande', () => {
    expect(() =>
      prepararEdicionReglas('# A\n', `# A${String.fromCharCode(0)}\n`, 'AGENTS.md'),
    ).toThrowError(expect.objectContaining({ codigo: 'ia.argumento_invalido' }));
    expect(() =>
      prepararEdicionReglas('# A\n', 'x'.repeat(1024 * 1024 + 1), 'AGENTS.md'),
    ).toThrowError(expect.objectContaining({ codigo: 'ia.reglas_demasiado_grande' }));
  });

  it('leer para editar devuelve el texto con LF y dice si existe', async () => {
    const dir = await carpetaTemporal('pel-reglas-leer-');
    writeFileSync(path.join(dir, 'GEMINI.md'), '# G\r\nhola\r\n');
    expect(await leerReglasEditables(dir, 'GEMINI.md')).toMatchObject({
      existe: true,
      texto: '# G\nhola\n',
    });
    expect(await leerReglasEditables(dir, 'AGENTS.md')).toMatchObject({ existe: false, texto: '' });
  });

  it('escribir exige confirmación y la huella de la vista previa, hace copia y escribe atómico', async () => {
    const dir = await carpetaTemporal('pel-reglas-esc-');
    const respaldos = await carpetaTemporal('pel-reglas-resp-');
    const ruta = path.join(dir, 'CLAUDE.md');
    writeFileSync(ruta, actual);
    const nuevo = actual.replace('Usa tabs.', 'Usa espacios.');
    const preparado = prepararEdicionReglas(actual, nuevo, 'CLAUDE.md');
    const o = {
      carpetaRespaldos: respaldos,
      sitioId: 'mi-sitio',
      huella: huellaReglas(preparado.texto),
    };
    expect(
      await codigo(
        escribirEdicionReglas(dir, 'CLAUDE.md', nuevo, { ...o, confirmado: false as never }),
      ),
    ).toBe('ia.reglas_sin_confirmar');
    expect(
      await codigo(
        escribirEdicionReglas(dir, 'CLAUDE.md', nuevo, {
          ...o,
          huella: 'a'.repeat(64),
          confirmado: true,
        }),
      ),
    ).toBe('ia.reglas_cambio');
    expect(readFileSync(ruta, 'utf8')).toBe(actual);
    const r = await escribirEdicionReglas(dir, 'CLAUDE.md', nuevo, { ...o, confirmado: true });
    expect(r.accion).toBe('reemplazar');
    expect(r.respaldo).not.toBeNull();
    expect(readFileSync(ruta, 'utf8')).toContain('Usa espacios.');
    expect(readdirSync(respaldos).length).toBe(1);
  });

  it('si el archivo cambió desde que se abrió para editar, no se pisa', async () => {
    const dir = await carpetaTemporal('pel-reglas-carrera-');
    const respaldos = await carpetaTemporal('pel-reglas-resp2-');
    writeFileSync(path.join(dir, 'AGENTS.md'), '# A\n');
    const nuevo = '# A\nmás\n';
    const huella = huellaReglas(prepararEdicionReglas('# A\n', nuevo, 'AGENTS.md').texto);
    writeFileSync(path.join(dir, 'AGENTS.md'), '# A\nalguien escribió por fuera\n');
    expect(
      await codigo(
        escribirEdicionReglas(dir, 'AGENTS.md', nuevo, {
          carpetaRespaldos: respaldos,
          sitioId: 'x',
          huella,
          confirmado: true,
          baseHuella: huellaReglas('# A\n'),
        }),
      ),
    ).toBe('ia.reglas_cambio');
  });

  it('crea un archivo nuevo (y su carpeta) sin copia previa; no sigue enlaces de carpeta', async () => {
    const dir = await carpetaTemporal('pel-reglas-nuevo-');
    const respaldos = await carpetaTemporal('pel-reglas-resp3-');
    const nuevo = '# Copilot\n';
    const huella = huellaReglas(
      prepararEdicionReglas(null, nuevo, '.github/copilot-instructions.md').texto,
    );
    const r = await escribirEdicionReglas(dir, '.github/copilot-instructions.md', nuevo, {
      carpetaRespaldos: respaldos,
      sitioId: 'x',
      huella,
      confirmado: true,
    });
    expect(r).toMatchObject({ accion: 'crear', respaldo: null });
    expect(readFileSync(path.join(dir, '.github', 'copilot-instructions.md'), 'utf8')).toBe(nuevo);
    // Una carpeta intermedia que es un enlace se rechaza.
    const otro = await carpetaTemporal('pel-reglas-enlace-');
    const fuera = await carpetaTemporal('pel-reglas-fuera-');
    try {
      symlinkSync(fuera, path.join(otro, '.github'), 'junction');
    } catch {
      return; // sin permiso para enlaces en este sistema
    }
    expect(
      await codigo(
        escribirEdicionReglas(otro, '.github/copilot-instructions.md', nuevo, {
          carpetaRespaldos: respaldos,
          sitioId: 'x',
          huella,
          confirmado: true,
        }),
      ),
    ).toBe('ia.argumento_invalido');
  });
});
