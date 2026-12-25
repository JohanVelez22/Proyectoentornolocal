import { describe, expect, it } from 'vitest';
import {
  type ReglaPersonalizada,
  ReglaMalFormada,
  ejecutarReglas,
  parsearRegla,
  serializarRegla,
} from '../src/auditoria/personalizadas';
import type { RespuestaSonda } from '../src/auditoria/tipos';

function respuesta(p: Partial<RespuestaSonda>): RespuestaSonda {
  return { codigo: 200, cabeceras: {}, cuerpo: '', fallo: null, ...p };
}

const EJEMPLO = `# Auditoría: Panel de administración expuesto
Nivel: alto
Pedir: /admin
Si aparece: «phpMyAdmin»
Mensaje: Hay un panel de administración accesible sin restricción.
Arreglo: Protégelo con autenticación.
`;

describe('parsearRegla / serializarRegla', () => {
  it('parsea un .md completo', () => {
    const r = parsearRegla(EJEMPLO);
    expect(r.nombre).toBe('Panel de administración expuesto');
    expect(r.nivel).toBe('alto');
    expect(r.ruta).toBe('/admin');
    expect(r.condicion).toEqual({ tipo: 'aparece', texto: 'phpMyAdmin' });
    expect(r.mensaje).toContain('panel de administración');
    expect(r.arreglo).toContain('autenticación');
  });

  it('ida y vuelta: parsear(serializar(r)) === r', () => {
    const r = parsearRegla(EJEMPLO);
    expect(parsearRegla(serializarRegla(r))).toEqual(r);
  });

  it('acepta cada tipo de condición', () => {
    const base = '# Auditoría: X\nNivel: medio\nPedir: /x\nMensaje: m\n';
    expect(parsearRegla(base + 'Si no aparece: «Acceso denegado»').condicion).toEqual({
      tipo: 'no_aparece',
      texto: 'Acceso denegado',
    });
    expect(parsearRegla(base + 'Si responde: 200').condicion).toEqual({
      tipo: 'responde',
      codigo: 200,
    });
    expect(parsearRegla(base + 'Si falta la cabecera: «X-Frame-Options»').condicion).toEqual({
      tipo: 'falta_cabecera',
      cabecera: 'X-Frame-Options',
    });
  });

  it('rechaza una ruta con host (no sale del sitio)', () => {
    const md =
      '# Auditoría: X\nNivel: alto\nPedir: http://malo.example/x\nSi responde: 200\nMensaje: m';
    expect(() => parsearRegla(md)).toThrow(ReglaMalFormada);
  });

  it('rechaza una ruta que empieza por //', () => {
    const md = '# Auditoría: X\nNivel: alto\nPedir: //malo\nSi responde: 200\nMensaje: m';
    expect(() => parsearRegla(md)).toThrow(ReglaMalFormada);
  });

  it('rechaza una ruta con «\\» (acabaría en otro host/puerto)', () => {
    for (const pedir of ['/\\127.0.0.1:3306/', '/\\/otro.test/', '/\\\\malo']) {
      const md = `# Auditoría: X\nNivel: alto\nPedir: ${pedir}\nSi responde: 200\nMensaje: m`;
      expect(() => parsearRegla(md)).toThrow(ReglaMalFormada);
    }
  });

  it('exige cabecera, condición y mensaje', () => {
    expect(() => parsearRegla('Nivel: alto\nPedir: /x\nSi responde: 200\nMensaje: m')).toThrow(
      /Auditoría/,
    );
    expect(() => parsearRegla('# Auditoría: X\nNivel: alto\nPedir: /x\nMensaje: m')).toThrow(
      /condición/i,
    );
  });

  it('da el número de línea de una condición mal escrita', () => {
    const md = '# Auditoría: X\nNivel: alto\nPedir: /x\nSi acaso: «y»\nMensaje: m';
    try {
      parsearRegla(md);
      expect.fail('debía lanzar');
    } catch (e) {
      expect(e).toBeInstanceOf(ReglaMalFormada);
      expect((e as ReglaMalFormada).linea).toBe(4);
    }
  });
});

describe('ejecutarReglas', () => {
  const regla = (p: Partial<ReglaPersonalizada>): ReglaPersonalizada => ({
    nombre: 'R',
    nivel: 'alto',
    ruta: '/x',
    condicion: { tipo: 'aparece', texto: 'phpMyAdmin' },
    mensaje: 'm',
    ...p,
  });
  const senal = new AbortController().signal;

  it('avisa cuando la condición «aparece» se cumple', async () => {
    const r = await ejecutarReglas(
      [regla({})],
      async () => respuesta({ cuerpo: '<h1>phpMyAdmin</h1>' }),
      {
        senal,
      },
    );
    expect(r).toHaveLength(1);
    expect(r[0]!.donde).toBe('/x');
    expect(r[0]!.nivel).toBe('alto');
  });

  it('no avisa cuando no se cumple', async () => {
    const r = await ejecutarReglas([regla({})], async () => respuesta({ cuerpo: 'otra cosa' }), {
      senal,
    });
    expect(r).toEqual([]);
  });

  it('«no_aparece» no avisa si la sonda falló (no por un fallo de red)', async () => {
    const regs = [regla({ condicion: { tipo: 'no_aparece', texto: 'ok' } })];
    const conFallo = await ejecutarReglas(
      regs,
      async () => respuesta({ codigo: null, fallo: 'ECONNREFUSED' }),
      { senal },
    );
    expect(conFallo).toEqual([]);
    const respondio = await ejecutarReglas(regs, async () => respuesta({ cuerpo: 'nada' }), {
      senal,
    });
    expect(respondio).toHaveLength(1);
  });

  it('«falta_cabecera» avisa solo si respondió y falta', async () => {
    const regs = [regla({ condicion: { tipo: 'falta_cabecera', cabecera: 'X-Frame-Options' } })];
    const falta = await ejecutarReglas(regs, async () => respuesta({ cabeceras: {} }), { senal });
    expect(falta).toHaveLength(1);
    const esta = await ejecutarReglas(
      regs,
      async () => respuesta({ cabeceras: { 'x-frame-options': 'DENY' } }),
      { senal },
    );
    expect(esta).toEqual([]);
  });

  it('una sonda que lanza no rompe el resto', async () => {
    let n = 0;
    const regs = [regla({ ruta: '/a' }), regla({ ruta: '/b' })];
    const r = await ejecutarReglas(
      regs,
      async (ruta) => {
        n++;
        if (ruta === '/a') throw new Error('red');
        return respuesta({ cuerpo: 'phpMyAdmin' });
      },
      { senal },
    );
    expect(n).toBe(2);
    expect(r).toHaveLength(1);
    expect(r[0]!.donde).toBe('/b');
  });

  it('limpia el detalle de secretos', async () => {
    const r = await ejecutarReglas(
      [regla({})],
      async () => respuesta({ cuerpo: 'phpMyAdmin clave=SECRETO' }),
      { senal, limpiar: (t) => t.replace('SECRETO', '•••') },
    );
    expect(r[0]!.detalle).toContain('•••');
    expect(r[0]!.detalle).not.toContain('SECRETO');
  });

  it('respeta la señal de cancelación', async () => {
    const ac = new AbortController();
    ac.abort();
    const r = await ejecutarReglas([regla({})], async () => respuesta({ cuerpo: 'phpMyAdmin' }), {
      senal: ac.signal,
    });
    expect(r).toEqual([]);
  });
});
