import { describe, expect, it } from 'vitest';
import {
  CambiosPreferenciasUiSchema,
  huecoTemaPropio,
  IDS_TEMAS_PROPIOS,
  MAX_NOMBRE_TEMA,
  MAX_TEMAS_PROPIOS,
  PreferenciasUiSchema,
  sinTemasHuerfanos,
  temaEsOscuro,
  type TemaPropio,
} from '../src/tipos';

/** Temas creados por la persona (19 dic): lo guardado se valida y nada apunta a uno borrado. */
const tema = (id: TemaPropio['id'], extra: Partial<TemaPropio> = {}): TemaPropio => ({
  id,
  nombre: 'Mi tema',
  fondo: '#101820',
  fondo2: null,
  tarjeta: '#182430',
  acento: '#ff8800',
  texto: '#f0f0f0',
  ...extra,
});

describe('temas propios en la configuración', () => {
  it('una configuración anterior no trae ninguno', () => {
    expect(PreferenciasUiSchema.parse({ tema: 'nord' }).temasPropios).toEqual([]);
  });

  it('el id dice la base', () => {
    for (const id of IDS_TEMAS_PROPIOS) expect(temaEsOscuro(id)).toBe(id.includes('oscuro'));
  });

  it('uno mal escrito o repetido se descarta sin llevarse a los demás ni el resto de ajustes', () => {
    const bueno = tema('propio-oscuro-1');
    const p = PreferenciasUiSchema.parse({
      tema: 'propio-oscuro-1',
      acento: '#16a34a',
      temasPropios: [
        bueno,
        tema('propio-oscuro-1', { nombre: 'Repetido' }),
        tema('propio-claro-1', { fondo: 'red' }),
        tema('propio-claro-2', { fondo: '#fff;background:url(//x)' }),
        { ...tema('propio-claro-3'), extra: 1 },
        { ...tema('propio-claro-4'), id: 'dracula' },
        null,
      ],
    });
    expect(p.temasPropios).toEqual([bueno]);
    expect(p.tema).toBe('propio-oscuro-1');
    expect(p.acento).toBe('#16a34a');
    expect(PreferenciasUiSchema.parse({ temasPropios: 'x' }).temasPropios).toEqual([]);
  });

  it('apuntar a uno que no existe vuelve al de WolfCore de la misma base', () => {
    const p = PreferenciasUiSchema.parse({
      tema: 'propio-claro-2',
      temaSistemaClaro: 'propio-claro-3',
      temaSistemaOscuro: 'propio-oscuro-4',
      temasFavoritos: ['nord', 'propio-claro-2'],
    });
    expect([p.tema, p.temaSistemaClaro, p.temaSistemaOscuro]).toEqual(['claro', 'claro', 'oscuro']);
    expect(p.temasFavoritos).toEqual(['nord']);
    expect(sinTemasHuerfanos({ ...p, tema: 'propio-oscuro-6' }).tema).toBe('oscuro');
    expect(sinTemasHuerfanos({ ...p, tema: 'sistema' }).tema).toBe('sistema');
  });

  it('guardar es estricto: nombre, colores, base, repetidos', () => {
    const ok = (temasPropios: unknown): boolean =>
      CambiosPreferenciasUiSchema.safeParse({ temasPropios }).success;
    expect(ok([tema('propio-claro-1'), tema('propio-claro-2', { fondo2: '#abcdef' })])).toBe(true);
    expect(ok([tema('propio-claro-1'), tema('propio-claro-1')])).toBe(false);
    expect(ok([tema('propio-claro-1', { nombre: '   ' })])).toBe(false);
    expect(ok([tema('propio-claro-1', { nombre: 'a\nb' })])).toBe(false);
    expect(ok([tema('propio-claro-1', { nombre: 'x'.repeat(MAX_NOMBRE_TEMA + 1) })])).toBe(false);
    expect(ok([tema('propio-claro-1', { texto: '#fff' })])).toBe(false);
    const cambia = (c: object): boolean => CambiosPreferenciasUiSchema.safeParse(c).success;
    expect(cambia({ temaSistemaClaro: 'propio-oscuro-1' })).toBe(false);
    expect(cambia({ temasOcultos: ['propio-claro-1'] })).toBe(false);
  });

  it('los huecos se reutilizan y se acaban', () => {
    expect(huecoTemaPropio([], true)).toBe('propio-oscuro-1');
    expect(huecoTemaPropio([{ id: 'propio-oscuro-1' }, { id: 'propio-oscuro-3' }], true)).toBe(
      'propio-oscuro-2',
    );
    const todos = IDS_TEMAS_PROPIOS.map((id) => ({ id }));
    expect(huecoTemaPropio(todos, false)).toBeNull();
    expect(todos).toHaveLength(MAX_TEMAS_PROPIOS * 2);
  });
});
