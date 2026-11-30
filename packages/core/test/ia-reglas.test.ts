import { describe, expect, it } from 'vitest';
import { ErrorWolf } from '../src/errores';
import {
  aplicarBloqueReglas,
  ARCHIVOS_REGLAS,
  bloqueReglas,
  huellaReglas,
  MARCA_FIN_REGLAS,
  MARCA_INICIO_REGLAS,
  MARCA_INICIO_REGLAS_SEP,
  quitarBloqueReglas,
} from '../src/ia/reglasIa';
import { enmascararSecretos } from '../src/patronesSecretos';

const BOM = String.fromCharCode(0xfeff);
const bloque = bloqueReglas('es');
/** El mismo bloque con la marca que anota «la línea en blanco previa la puso WolfCore». */
const conSep = (b: string): string => b.replace(MARCA_INICIO_REGLAS, MARCA_INICIO_REGLAS_SEP);

const codigoDe = (f: () => unknown): string | undefined => {
  try {
    f();
  } catch (e) {
    return (e as ErrorWolf).codigo;
  }
  return undefined;
};

describe('bloqueReglas', () => {
  it.each(['es', 'en'] as const)(
    '(%s) va entre marcas, termina en salto y no lleva claves',
    (id) => {
      const b = bloqueReglas(id);
      expect(b.startsWith(`${MARCA_INICIO_REGLAS}\n`)).toBe(true);
      expect(b.endsWith(`${MARCA_FIN_REGLAS}\n`)).toBe(true);
      expect(b).not.toContain('\r');
      expect(enmascararSecretos(b)).toBe(b);
      expect(b).not.toMatch(/_API_KEY|sk-|Bearer/);
    },
  );

  it('dice lo esencial: 127.0.0.1, la CLI wolf, el .env fuera del repositorio y no escribir claves', () => {
    const b = bloqueReglas('es');
    expect(b).toContain('127.0.0.1');
    expect(b).toContain('wolf');
    expect(b).toContain('.env');
    expect(b.toLowerCase()).toContain('clave');
  });

  it('la lista de archivos es cerrada', () => {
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
});

describe('aplicarBloqueReglas', () => {
  it('sin archivo crea uno con solo el bloque', () => {
    const r = aplicarBloqueReglas(null, bloque);
    expect(r).toEqual({ texto: bloque, accion: 'crear' });
  });

  it('un archivo propio sin bloque recibe el bloque al final y lo suyo queda igual', () => {
    const propio = '# Mi proyecto\n\nReglas mías.\n';
    const r = aplicarBloqueReglas(propio, bloque);
    expect(r.accion).toBe('agregar');
    expect(r.texto).toBe(`${propio}\n${conSep(bloque)}`);
  });

  it('sin salto final añade solo el necesario', () => {
    const r = aplicarBloqueReglas('# Mi proyecto', bloque);
    expect(r.texto).toBe(`# Mi proyecto\n\n${conSep(bloque)}`);
  });

  it('reemplaza el bloque viejo en su sitio sin tocar lo de antes ni lo de después', () => {
    const viejo = `${MARCA_INICIO_REGLAS}\nregla vieja\n${MARCA_FIN_REGLAS}\n`;
    const actual = `# Arriba\n\n${viejo}\n## Abajo\nmás texto\n`;
    const r = aplicarBloqueReglas(actual, bloque);
    expect(r.accion).toBe('reemplazar');
    expect(r.texto).toBe(`# Arriba\n\n${bloque}\n## Abajo\nmás texto\n`);
  });

  it('conserva el BOM y el CRLF del archivo', () => {
    const actual = `${BOM}# Mi proyecto\r\n\r\nTexto.\r\n`;
    const r = aplicarBloqueReglas(actual, bloque);
    expect(r.texto.startsWith(`${BOM}# Mi proyecto\r\n`)).toBe(true);
    expect(r.texto).not.toMatch(/(?<!\r)\n/);
    expect(r.texto.endsWith(`${MARCA_FIN_REGLAS}\r\n`)).toBe(true);
  });

  it('un bloque ya igual no cambia nada', () => {
    const actual = `# Mi proyecto\n\n${bloque}`;
    const r = aplicarBloqueReglas(actual, bloque);
    expect(r.accion).toBe('sin_cambios');
    expect(r.texto).toBe(actual);
  });

  it.each([
    ['inicio sin fin', `x\n${MARCA_INICIO_REGLAS}\nreglas\n`],
    ['fin sin inicio', `x\n${MARCA_FIN_REGLAS}\n`],
    ['dos bloques', `${bloque}\n${bloque}`],
    ['fin antes del inicio', `${MARCA_FIN_REGLAS}\n${MARCA_INICIO_REGLAS}\n`],
  ])('marcas rotas (%s): no devuelve texto', (_n, actual) => {
    expect(codigoDe(() => aplicarBloqueReglas(actual, bloque))).toBe('ia.reglas_marcas_rotas');
  });

  it('un texto del usuario que menciona las marcas en una línea con otras cosas no es un bloque', () => {
    const actual = `Use ${MARCA_INICIO_REGLAS} como marca.\n`;
    const r = aplicarBloqueReglas(actual, bloque);
    expect(r.accion).toBe('agregar');
    expect(r.texto.startsWith(actual)).toBe(true);
  });
});

describe('huellaReglas', () => {
  it('es estable y distingue textos', () => {
    expect(huellaReglas('a')).toBe(huellaReglas('a'));
    expect(huellaReglas('a')).not.toBe(huellaReglas('b'));
    expect(huellaReglas('a')).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe('texto del bloque (condiciones de QA)', () => {
  it.each(['es', 'en'] as const)('(%s) no lleva claves ni rutas de datos reales', (id) => {
    const b = bloqueReglas(id);
    expect(b).not.toMatch(/LOCALAPPDATA|AppData|WolfCoreDev[\\/]|[A-Za-z]:\\|\/Users\/|\/home\//i);
    expect(b).not.toMatch(/[A-Za-z0-9_-]{32,}/);
  });
});

describe('quitarBloqueReglas', () => {
  it('quita solo el bloque y deja lo del usuario igual (ida y vuelta)', () => {
    const propio = '# Mi proyecto\n\nReglas mías.\n';
    const puesto = aplicarBloqueReglas(propio, bloque).texto;
    expect(quitarBloqueReglas(puesto)).toEqual({ texto: propio, accion: 'quitar' });
  });

  it('conserva lo que hay después del bloque, el BOM y el CRLF', () => {
    const actual = `${BOM}# Arriba\r\n\r\n${conSep(bloque).replace(/\n/g, '\r\n')}\r\n## Abajo\r\nTexto\r\n`;
    const r = quitarBloqueReglas(actual);
    expect(r.accion).toBe('quitar');
    expect(r.texto).toBe(`${BOM}# Arriba\r\n\r\n## Abajo\r\nTexto\r\n`);
  });

  it('un archivo que solo tenía el bloque queda vacío (no se borra)', () => {
    expect(quitarBloqueReglas(bloque)).toEqual({ texto: '', accion: 'quitar' });
  });

  it('sin bloque o sin archivo no hay nada que quitar', () => {
    expect(quitarBloqueReglas('# propio\n').accion).toBe('sin_cambios');
    expect(quitarBloqueReglas('# propio\n').texto).toBe('# propio\n');
    expect(quitarBloqueReglas(null).accion).toBe('sin_cambios');
  });

  it('marcas rotas: no devuelve texto', () => {
    expect(codigoDe(() => quitarBloqueReglas(`${MARCA_INICIO_REGLAS}\nsin fin\n`))).toBe(
      'ia.reglas_marcas_rotas',
    );
  });
});

describe('.cursor/rules/wolfcore.mdc', () => {
  it('está en la lista cerrada', () => {
    expect([...ARCHIVOS_REGLAS]).toContain('.cursor/rules/wolfcore.mdc');
  });

  it('un archivo nuevo lleva el encabezado de Cursor y el bloque', () => {
    const r = aplicarBloqueReglas(null, bloque, '.cursor/rules/wolfcore.mdc');
    expect(r.accion).toBe('crear');
    expect(r.texto.startsWith('---\n')).toBe(true);
    expect(r.texto).toContain('alwaysApply: true');
    expect(r.texto.endsWith(conSep(bloque))).toBe(true);
  });

  it('uno que ya existe sin marcas solo recibe el bloque al final', () => {
    const propio = '---\nalwaysApply: false\n---\nMi regla\n';
    const r = aplicarBloqueReglas(propio, bloque, '.cursor/rules/wolfcore.mdc');
    expect(r.accion).toBe('agregar');
    expect(r.texto.startsWith(propio)).toBe(true);
  });
});

describe('B3: el idioma se valida también en el núcleo', () => {
  it('bloqueReglas rechaza un idioma fuera de es y en', () => {
    for (const idioma of ['fr', 'ES', '', null, undefined, '../x']) {
      expect(codigoDe(() => bloqueReglas(idioma as never))).toBe('ia.argumento_invalido');
    }
  });
});

describe('B4: quitar solo borra la línea en blanco que puso WolfCore', () => {
  it('agregar anota la marca; el bloque de un archivo vacío o nuevo no lleva línea en blanco', () => {
    expect(aplicarBloqueReglas('# A\n', bloque).texto).toContain(MARCA_INICIO_REGLAS_SEP);
    expect(aplicarBloqueReglas('', bloque).texto).not.toContain(MARCA_INICIO_REGLAS_SEP);
    expect(aplicarBloqueReglas(null, bloque).texto).not.toContain(MARCA_INICIO_REGLAS_SEP);
  });

  it('actualizar conserva la anotación de la marca', () => {
    const puesto = aplicarBloqueReglas('# A\n', bloque).texto;
    const otra = aplicarBloqueReglas(puesto, bloque);
    expect(otra.accion).toBe('sin_cambios');
    expect(otra.texto).toBe(puesto);
  });

  it('una línea en blanco que puso el usuario (sin anotación) se queda al quitar', () => {
    const actual = `# A\n\n${bloque}\n## B\n`;
    expect(quitarBloqueReglas(actual).texto).toBe('# A\n\n\n## B\n');
  });

  it('un .mdc que creó WolfCore y queda solo con su encabezado se ofrece borrar', () => {
    const creado = aplicarBloqueReglas(null, bloque, '.cursor/rules/wolfcore.mdc').texto;
    expect(quitarBloqueReglas(creado, '.cursor/rules/wolfcore.mdc')).toEqual({
      texto: '',
      accion: 'borrar',
    });
  });

  it('un .mdc con algo más (o con el encabezado editado) no se borra', () => {
    const creado = aplicarBloqueReglas(null, bloque, '.cursor/rules/wolfcore.mdc').texto;
    const editado = creado.replace('alwaysApply: true', 'alwaysApply: false');
    expect(quitarBloqueReglas(editado, '.cursor/rules/wolfcore.mdc').accion).toBe('quitar');
    const conMas = `${creado}\nMi regla\n`;
    const r = quitarBloqueReglas(conMas, '.cursor/rules/wolfcore.mdc');
    expect(r.accion).toBe('quitar');
    expect(r.texto).toContain('Mi regla');
  });

  it('AGENTS.md que queda vacío no se borra (solo el .mdc de WolfCore)', () => {
    expect(quitarBloqueReglas(bloque, 'AGENTS.md')).toEqual({ texto: '', accion: 'quitar' });
  });
});
