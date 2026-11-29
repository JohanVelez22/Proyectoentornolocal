import { describe, expect, it } from 'vitest';
import { ErrorWolf } from '../src/errores';
import {
  aplicarBloqueReglas,
  ARCHIVOS_REGLAS,
  bloqueReglas,
  huellaReglas,
  MARCA_FIN_REGLAS,
  MARCA_INICIO_REGLAS,
} from '../src/ia/reglasIa';
import { enmascararSecretos } from '../src/patronesSecretos';

const BOM = String.fromCharCode(0xfeff);
const bloque = bloqueReglas('es');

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
    expect([...ARCHIVOS_REGLAS]).toEqual(['AGENTS.md', 'CLAUDE.md']);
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
    expect(r.texto).toBe(`${propio}\n${bloque}`);
  });

  it('sin salto final añade solo el necesario', () => {
    const r = aplicarBloqueReglas('# Mi proyecto', bloque);
    expect(r.texto).toBe(`# Mi proyecto\n\n${bloque}`);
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
