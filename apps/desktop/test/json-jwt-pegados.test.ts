import { describe, expect, it } from 'vitest';
import {
  decodificarJwt,
  formatearJson,
  minificarJson,
} from '../src/renderer/utilidades/herramientas';

// Lo que se pega tal cual: un JSON copiado de un archivo con BOM y un token copiado de la cabecera
// `Authorization` no deben dar un error que no dice qué pasa.
describe('JSON pegado de un archivo con BOM', () => {
  it('el BOM inicial no cuenta como error de sintaxis', () => {
    const r = formatearJson('﻿{"a":1}');
    expect(r.ok && r.texto).toBe('{\n  "a": 1\n}');
    expect(minificarJson('﻿[1]')).toMatchObject({ ok: true, texto: '[1]' });
  });

  it('un error posterior sigue señalando su sitio en lo que se ve', () => {
    expect(formatearJson('﻿{"a":}')).toMatchObject({ ok: false, linea: 1, columna: 6 });
  });
});

describe('JWT pegado con «Bearer»', () => {
  const token = 'eyJhbGciOiJIUzI1NiJ9.eyJleHAiOjF9.x';
  it('se lee igual con el prefijo de la cabecera Authorization', () => {
    for (const pegado of [
      `Bearer ${token}`,
      `bearer  ${token}\n`,
      `Authorization: Bearer ${token}`,
    ]) {
      expect(decodificarJwt(pegado).carga).toEqual({ exp: 1 });
    }
  });

  it('y entre comillas, como sale de un JSON', () => {
    expect(decodificarJwt(`"${token}"`).cabecera).toEqual({ alg: 'HS256' });
  });

  it('otra cosa con espacios sigue sin ser un JWT', () => {
    expect(() => decodificarJwt('hola a.b.c')).toThrow();
  });
});
