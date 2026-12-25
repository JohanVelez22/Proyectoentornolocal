/**
 * Funciones puras de «Generar con IA» (recorridos/ia.ts): la instrucción de sistema describe la
 * gramática cerrada, y el intérprete solo acepta lo que valida contra RecorridoSchema. El modelo
 * nunca impone la forma: WolfCore valida su texto antes de aceptarlo.
 */
import { describe, expect, it } from 'vitest';
import {
  interpretarRecorridoIa,
  MAX_DESCRIPCION_RECORRIDO_IA,
  sistemaGenerarRecorrido,
} from '../src/recorridos/ia';
import { MAX_PASOS } from '../src/recorridos/tipos';

const bloque = (json: string) => `Aquí tienes:\n\`\`\`json\n${json}\n\`\`\`\nListo.`;

describe('sistemaGenerarRecorrido', () => {
  it('nombra el origen, exige rutas relativas y prohíbe credenciales reales', () => {
    const s = sistemaGenerarRecorrido('http://localhost:8080', 'es');
    expect(s).toContain('http://localhost:8080');
    expect(s).toMatch(/start with "\/"/);
    expect(s).toMatch(/NEVER write a real password/);
    expect(s).toContain('español');
  });
  it('cae a English con un idioma desconocido', () => {
    expect(sistemaGenerarRecorrido('', 'xx')).toContain('English');
  });
});

describe('interpretarRecorridoIa', () => {
  const origen = 'http://localhost:8080';

  it('acepta un array de pasos en un bloque ```json', () => {
    const r = interpretarRecorridoIa(
      bloque(
        JSON.stringify([
          { tipo: 'ir', ruta: '/login' },
          { tipo: 'escribir', campo: 'correo', valor: { texto: 'demo@local.test' } },
          { tipo: 'pulsar', objetivo: 'Entrar' },
          { tipo: 'verTexto', texto: 'Bienvenido' },
        ]),
      ),
      'Iniciar sesión',
      origen,
    );
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.recorrido.nombre).toBe('Iniciar sesión');
      expect(r.recorrido.origen).toBe(origen);
      expect(r.recorrido.pasos).toHaveLength(4);
    }
  });

  it('acepta también un objeto { pasos: [...] }', () => {
    const r = interpretarRecorridoIa(
      bloque(JSON.stringify({ pasos: [{ tipo: 'ir', ruta: '/' }] })),
      'Inicio',
      origen,
    );
    expect(r.ok).toBe(true);
  });

  it('sin bloque de código → sinJson', () => {
    const r = interpretarRecorridoIa('No hay JSON aquí, lo siento.', 'X', origen);
    expect(r).toEqual({ ok: false, motivo: 'sinJson' });
  });

  it('JSON roto → sinJson', () => {
    const r = interpretarRecorridoIa(bloque('[{ tipo: ir'), 'X', origen);
    expect(r).toEqual({ ok: false, motivo: 'sinJson' });
  });

  it('un «tipo» fuera de la lista cerrada → invalido', () => {
    const r = interpretarRecorridoIa(
      bloque(JSON.stringify([{ tipo: 'ejecutar', orden: 'rm -rf /' }])),
      'X',
      origen,
    );
    expect(r).toEqual({ ok: false, motivo: 'invalido' });
  });

  it('una ruta que sale del origen local → invalido (lo rechaza el superRefine)', () => {
    const r = interpretarRecorridoIa(
      bloque(JSON.stringify([{ tipo: 'ir', ruta: 'https://evil.example.com/robar' }])),
      'X',
      origen,
    );
    expect(r).toEqual({ ok: false, motivo: 'invalido' });
  });

  it('recorta a MAX_PASOS', () => {
    const muchos = Array.from({ length: MAX_PASOS + 50 }, () => ({ tipo: 'esperar', ms: 0 }));
    const r = interpretarRecorridoIa(bloque(JSON.stringify(muchos)), 'X', origen);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.recorrido.pasos).toHaveLength(MAX_PASOS);
  });

  it('la descripción tiene un tope', () => {
    expect(MAX_DESCRIPCION_RECORRIDO_IA).toBeGreaterThan(100);
  });
});
