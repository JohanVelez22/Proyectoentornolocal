import { describe, expect, it } from 'vitest';
import { arbolJson, formatearJson, minificarJson } from '../src/renderer/utilidades/herramientas';

describe('JSON: los números se conservan como se escribieron', () => {
  it('un entero más grande que el máximo seguro no cambia al formatear', () => {
    const r = formatearJson('{"id":9007199254740993,"otro":12345678901234567890}');
    expect(r.ok && r.texto).toBe('{\n  "id": 9007199254740993,\n  "otro": 12345678901234567890\n}');
  });

  it('ni al minificar, y los decimales conservan sus ceros y su exponente', () => {
    const r = minificarJson('[ 9007199254740993, 1.10, 1E2, -0, 0.1000000000000000055 ]');
    expect(r.ok && r.texto).toBe('[9007199254740993,1.10,1E2,-0,0.1000000000000000055]');
  });

  it('el árbol muestra el número escrito, no un objeto', () => {
    const r = formatearJson('{"id":9007199254740993,"n":[1.50]}');
    if (!r.ok) throw new Error('debía ser válido');
    const arbol = arbolJson(r.valor);
    expect(arbol[0]).toEqual({ key: '/id', label: 'id: 9007199254740993' });
    expect(arbol[1]?.children).toEqual([{ key: '/n/0', label: '0: 1.50' }]);
  });

  it('un número suelto también', () => {
    const r = formatearJson('12345678901234567890');
    expect(r.ok && r.texto).toBe('12345678901234567890');
    if (r.ok) expect(arbolJson(r.valor)).toEqual([{ key: '/', label: '12345678901234567890' }]);
  });

  it('un texto con forma de número sigue siendo texto', () => {
    const r = minificarJson('{"a":"9007199254740993","b":1}');
    expect(r.ok && r.texto).toBe('{"a":"9007199254740993","b":1}');
  });
});
