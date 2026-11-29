import { describe, expect, it } from 'vitest';
import {
  fraseRespaldoNube,
  nombreRespaldoNube,
  RutasElegidas,
  validarGuardarRespaldoNube,
  validarRespaldarNube,
} from '../src/main/validacion';

describe('IPC del respaldo en la nube (F9): validación', () => {
  it('la carpeta solo vale si salió de un diálogo (o de una sugerencia registrada)', () => {
    const e = new RutasElegidas();
    expect(() => validarGuardarRespaldoNube({ carpeta: 'C:\\Users\\x\\Dropbox' }, e)).toThrow(
      'Elija la carpeta desde el diálogo',
    );
    e.registrar('C:\\Users\\x\\Dropbox', 'respaldoNube');
    expect(validarGuardarRespaldoNube({ carpeta: 'C:\\Users\\x\\Dropbox' }, e)).toEqual({
      carpeta: 'C:\\Users\\x\\Dropbox',
    });
    expect(validarGuardarRespaldoNube({ carpeta: null, conservar: 3 }, e)).toEqual({
      carpeta: null,
      conservar: 3,
    });
  });

  it('B4: una carpeta elegida para otra cosa (abrir, guardar…) no vale para el respaldo', () => {
    const e = new RutasElegidas();
    for (const otro of ['abrir', 'guardar', 'editor', 'compartir', 'info'] as const) {
      e.registrar('C:/Users/x/Otra', otro);
    }
    expect(() => validarGuardarRespaldoNube({ carpeta: 'C:/Users/x/Otra' }, e)).toThrow(
      'Elija la carpeta desde el diálogo',
    );
  });

  it('claves cerradas y copias entre 1 y 50', () => {
    const e = new RutasElegidas();
    expect(() => validarGuardarRespaldoNube({ conservar: 0 }, e)).toThrow();
    expect(() => validarGuardarRespaldoNube({ conservar: 51 }, e)).toThrow();
    expect(() => validarGuardarRespaldoNube({ conservar: 1.5 }, e)).toThrow();
    expect(() => validarGuardarRespaldoNube({ otra: 1 }, e)).toThrow();
    expect(() => validarGuardarRespaldoNube('x', e)).toThrow();
  });

  it('respaldar: frase, bases y ca obligatorios y solo esas claves', () => {
    expect(validarRespaldarNube({ frase: 'una frase larga', bases: true, ca: false })).toEqual({
      frase: 'una frase larga',
      bases: true,
      ca: false,
    });
    expect(() => validarRespaldarNube({ frase: 'una frase larga', bases: true })).toThrow();
    expect(() => validarRespaldarNube({ frase: '', bases: true, ca: true })).toThrow();
    expect(() =>
      validarRespaldarNube({ frase: 'una frase larga', bases: true, ca: true, carpeta: 'C:\\' }),
    ).toThrow();
    expect(() => fraseRespaldoNube('x'.repeat(1025))).toThrow();
  });

  it('los archivos se piden por nombre exacto, nunca por ruta', () => {
    expect(nombreRespaldoNube('wolfcore-respaldo-20261129-100000.wolfnube')).toBe(
      'wolfcore-respaldo-20261129-100000.wolfnube',
    );
    expect(nombreRespaldoNube('wolfcore-respaldo-20261129-100000-2.wolfnube')).toBeTruthy();
    expect(nombreRespaldoNube('wolfcore-respaldo-20261129-100000-0a1b2c3d.wolfnube')).toBeTruthy();
    expect(
      nombreRespaldoNube('wolfcore-respaldo-20261129-100000-0a1b2c3d-2.wolfnube'),
    ).toBeTruthy();
    for (const malo of [
      'C:\\Windows\\wolfcore-respaldo-20261129-100000.wolfnube',
      '../wolfcore-respaldo-20261129-100000.wolfnube',
      'wolfcore-respaldo-20261129-100000.wolfnube.parcial',
      'notas.wolfnube',
      '',
      42,
    ]) {
      expect(() => nombreRespaldoNube(malo)).toThrow();
    }
  });
});
