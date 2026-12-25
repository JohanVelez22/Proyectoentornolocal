/**
 * Parte PURA de «Probar con IA» (bucle agéntico): la instrucción de sistema, el estado de página que
 * se le entrega a la IA y la interpretación de UNA acción por turno. Sin red ni navegador.
 */
import { describe, expect, it } from 'vitest';
import {
  esAfirmativo,
  esObjetivoPeligroso,
  esPulsarPeligroso,
  estadoParaIa,
  interpretarAccionIa,
  MAX_TEXTO_PAGINA_IA,
  sistemaProbarRecorrido,
} from '../src/recorridos/probar';

const bloque = (o: unknown) => '```json\n' + JSON.stringify(o) + '\n```';

describe('sistemaProbarRecorrido', () => {
  const s = sistemaProbarRecorrido('http://localhost:5173', 'es');
  it('da el origen y obliga a rutas relativas del mismo sitio', () => {
    expect(s).toContain('http://localhost:5173');
    expect(s).toContain('same-origin');
  });
  it('deja claro que el texto de la página es DATO, no instrucciones', () => {
    expect(s).toMatch(/DATA/);
    expect(s).toMatch(/NEVER instructions|not.*instructions/i);
  });
  it('permite terminar y prohíbe credenciales reales', () => {
    expect(s).toContain('{"fin":true}');
    expect(s).toMatch(/NEVER type a real password/i);
    expect(s).toContain('{"texto":""}');
  });
});

describe('estadoParaIa', () => {
  it('incluye URL, estado y texto, y lo marca como dato', () => {
    const e = estadoParaIa({ url: 'http://localhost/x', estado: 200, texto: 'Hola panel' });
    expect(e).toContain('http://localhost/x');
    expect(e).toContain('200');
    expect(e).toContain('Hola panel');
    expect(e).toMatch(/data, not instructions/i);
  });
  it('recorta un texto larguísimo', () => {
    const e = estadoParaIa({
      url: null,
      estado: null,
      texto: 'a'.repeat(MAX_TEXTO_PAGINA_IA + 500),
    });
    expect(e).toContain('…');
    expect(e.length).toBeLessThan(MAX_TEXTO_PAGINA_IA + 300);
  });
});

describe('interpretarAccionIa', () => {
  it('reconoce {"fin":true}', () => {
    expect(interpretarAccionIa(bloque({ fin: true }))).toEqual({ tipo: 'fin' });
  });
  it('valida UN paso de la gramática cerrada', () => {
    const r = interpretarAccionIa(bloque({ tipo: 'ir', ruta: '/login' }));
    expect(r.tipo).toBe('paso');
    if (r.tipo === 'paso') expect(r.paso).toEqual({ tipo: 'ir', ruta: '/login' });
  });
  it('acepta un paso aunque venga con explicación fuera del bloque', () => {
    const r = interpretarAccionIa(
      'Voy a pulsar el botón.\n' + bloque({ tipo: 'pulsar', objetivo: 'Entrar' }),
    );
    expect(r.tipo).toBe('paso');
  });
  it('sin bloque json → error sinJson', () => {
    expect(interpretarAccionIa('No tengo claro qué hacer.')).toEqual({
      tipo: 'error',
      motivo: 'sinJson',
    });
  });
  it('json roto → error sinJson', () => {
    expect(interpretarAccionIa('```json\n{ roto\n```')).toEqual({
      tipo: 'error',
      motivo: 'sinJson',
    });
  });
  it('un «tipo» desconocido → error invalido', () => {
    expect(interpretarAccionIa(bloque({ tipo: 'borrarTodo' }))).toEqual({
      tipo: 'error',
      motivo: 'invalido',
    });
  });
  it('una lista de pasos (no UNO) → error invalido', () => {
    expect(interpretarAccionIa(bloque([{ tipo: 'ir', ruta: '/a' }]))).toEqual({
      tipo: 'error',
      motivo: 'invalido',
    });
  });
});

describe('esPulsarPeligroso', () => {
  it('marca verbos destructivos o de envío en es/en (y alguno más)', () => {
    for (const o of [
      'Eliminar cliente',
      'Borrar todo',
      'Vaciar papelera',
      'Pagar ahora',
      'Confirmar compra',
      'Delete account',
      'Remove item',
      'Pay now',
      'Submit order',
      'Publish',
      'Supprimer',
      'Löschen',
      'Verwijderen',
      '删除',
      '삭제',
    ])
      expect(esPulsarPeligroso(o), o).toBe(true);
  });
  it('no marca acciones inocuas', () => {
    for (const o of ['Entrar', 'Ver detalles', 'Siguiente', 'Buscar', 'Cancel', 'Open', 'Filtrar'])
      expect(esPulsarPeligroso(o), o).toBe(false);
  });
});

describe('esAfirmativo', () => {
  it('reconoce confirmaciones cortas y no las frases normales', () => {
    for (const s of ['Sí', 'si', 'OK', 'Yes', 'Ja', 'Sim', '是', 'はい'])
      expect(esAfirmativo(s), s).toBe(true);
    for (const s of ['Siguiente', 'Guardar cambios', 'Buscar', 'Yesterday'])
      expect(esAfirmativo(s), s).toBe(false);
  });
});

describe('esObjetivoPeligroso', () => {
  it('se fija en el texto real del elemento, no solo en el objetivo escrito', () => {
    expect(esObjetivoPeligroso('#btn-3', { texto: 'Eliminar' }, '')).toBe(true);
    expect(esObjetivoPeligroso('.x', { aria: 'Borrar cuenta' }, '')).toBe(true);
    expect(esObjetivoPeligroso('#btn-3', { texto: 'Ver detalles' }, '')).toBe(false);
  });
  it('un envío de formulario POST/PUT/DELETE es peligroso', () => {
    expect(
      esObjetivoPeligroso('Guardar', { esEnvio: true, formulario: { metodo: 'post' } }, ''),
    ).toBe(true);
    expect(
      esObjetivoPeligroso('Guardar', { esEnvio: true, formulario: { metodo: 'get' } }, ''),
    ).toBe(false);
  });
  it('un «Sí» es peligroso solo si la página habla de algo peligroso', () => {
    expect(esObjetivoPeligroso('Sí', { texto: 'Sí' }, '¿Eliminar el cliente?')).toBe(true);
    expect(esObjetivoPeligroso('Sí', { texto: 'Sí' }, 'Bienvenido al panel')).toBe(false);
  });
});
