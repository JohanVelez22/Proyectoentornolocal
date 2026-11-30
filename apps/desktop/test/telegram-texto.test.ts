import { describe, expect, it } from 'vitest';
import { rellenarIdentidad } from '../src/renderer/utilidades/telegramTexto';

const P = '{nombre} ({usuario}, id {id}) podrá ver sus servicios.';

describe('rellenarIdentidad', () => {
  it('rellena los tres campos', () => {
    expect(rellenarIdentidad(P, { nombre: 'Ana', usuario: '@ana', id: '42' })).toBe(
      'Ana (@ana, id 42) podrá ver sus servicios.',
    );
  });

  it('un nombre con marcadores o patrones de reemplazo no maquilla el texto', () => {
    const v = { nombre: '{usuario} {id} $& $\' $` $1', usuario: '@mala', id: '666' };
    expect(rellenarIdentidad(P, v)).toBe(
      "{usuario} {id} $& $' $` $1 (@mala, id 666) podrá ver sus servicios.",
    );
  });

  it('un usuario con {id} tampoco se vuelve a sustituir', () => {
    expect(rellenarIdentidad(P, { nombre: 'X', usuario: '@{id}', id: '7' })).toBe(
      'X (@{id}, id 7) podrá ver sus servicios.',
    );
  });
});
