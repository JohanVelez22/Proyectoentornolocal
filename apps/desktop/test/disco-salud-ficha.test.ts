import { describe, expect, it } from 'vitest';
import type { ContadoresDisco, DiscoSalud } from '@pel/core';
import { IDIOMAS_UI } from '@pel/core';
import { diccionarios } from '../src/renderer/i18n';
import { es } from '../src/renderer/i18n/es';
import { fichaDeDisco } from '../src/renderer/utilidades/saludDiscos';

const t = es.herramientas.entorno.discos;
const nulos: ContadoresDisco = {
  temperaturaC: null,
  temperaturaMaxC: null,
  desgastePct: null,
  erroresLecturaCorregidos: null,
  erroresLecturaNoCorregidos: null,
  erroresEscrituraCorregidos: null,
  erroresEscrituraNoCorregidos: null,
  horasEncendido: null,
};
const disco = (extra: Partial<DiscoSalud> = {}): DiscoSalud => ({
  clave: 'd0',
  numero: 0,
  modelo: 'Disco de ejemplo',
  medio: 'ssd',
  bus: 'nvme',
  tamanoBytes: 1_000_204_886_016,
  salud: 'healthy',
  operacional: ['OK'],
  contadores: { ...nulos, temperaturaC: 38, desgastePct: 5, horasEncendido: 8760 },
  motivoSinContadores: null,
  prediccionFallo: false,
  unidades: ['C:'],
  veredicto: 'bien',
  motivos: [],
  contieneDatos: true,
  contieneProyectos: false,
  ...extra,
});
const dato = (f: ReturnType<typeof fichaDeDisco>, clave: string) =>
  f.datos.find((x) => x.clave === clave)!;

describe('fichaDeDisco (G1b)', () => {
  it('un SSD sano: salud alta, nivel, explicación y recomendación en lenguaje claro', () => {
    const f = fichaDeDisco(disco(), 'ok', t);
    expect(f.saludPct).toBe(96);
    expect(f.nivel).toBe('excelente');
    expect(f.nivelTexto).toBe('Excelente');
    expect(f.rendimientoPct).toBe(100);
    expect(f.explicacion).toContain('muy buen estado');
    expect(f.recomendacion).toContain('copia de seguridad');
  });

  it('muestra temperatura, tiempo encendido y vida usada, y calcula la vida restante', () => {
    const f = fichaDeDisco(disco(), 'ok', t);
    expect(dato(f, 'temperatura')).toMatchObject({ valor: '38 °C', disponible: true });
    expect(dato(f, 'encendido').valor).toContain('365');
    expect(dato(f, 'vidaUsada').valor).toBe('5 %');
    // 5 % en 1 año → unos 19 años.
    expect(dato(f, 'vida')).toMatchObject({ valor: '19', disponible: true });
  });

  it('los datos escritos no se inventan: «No disponible» con su motivo, sin pedir administrador', () => {
    const e = dato(fichaDeDisco(disco(), 'ok', t), 'escrito');
    expect(e.disponible).toBe(false);
    expect(e.valor).toBe('No disponible');
    expect(e.nota).toContain('no instala nada');
  });

  it('sin contadores (falta de permisos) todo sale «No disponible» con el motivo y sin cifras inventadas', () => {
    const f = fichaDeDisco(
      disco({
        contadores: null,
        motivoSinContadores: 'admin',
        veredicto: 'no_disponible',
        salud: null,
        prediccionFallo: null,
      }),
      'sin_acceso',
      t,
    );
    expect(f.saludPct).toBeNull();
    expect(f.nivel).toBe('no_disponible');
    expect(f.rendimientoPct).toBeNull();
    expect(f.rendimientoNota).toContain('no hay base');
    expect(dato(f, 'temperatura')).toMatchObject({ disponible: false });
    expect(dato(f, 'temperatura').nota).toContain('administrador');
    expect(f.atributos.every((a) => a.estado === 'sinDato')).toBe(true);
  });

  it('un HDD: vida usada y restante «No aplica», no un cero', () => {
    const f = fichaDeDisco(
      disco({
        medio: 'hdd',
        bus: 'sata',
        contadores: { ...nulos, temperaturaC: 40, horasEncendido: 20000 },
      }),
      'ok',
      t,
    );
    expect(dato(f, 'vidaUsada').valor).toBe(t.noAplicaHdd);
    expect(dato(f, 'vida').nota).toBe(t.ficha.vidaHdd);
  });

  it('un disco crítico: salud baja, «Mala», con la recomendación de copia de seguridad ya', () => {
    const f = fichaDeDisco(
      disco({
        veredicto: 'critico',
        motivos: ['prediccion_fallo'],
        prediccionFallo: true,
        contadores: { ...nulos, temperaturaC: 40, erroresLecturaNoCorregidos: 3 },
      }),
      'ok',
      t,
    );
    expect(f.saludPct).toBe(15);
    expect(f.nivel).toBe('mala');
    expect(f.recomendacion).toContain('ahora');
    const estados = Object.fromEntries(f.atributos.map((a) => [a.clave, a.estado]));
    expect(estados['lecturaNoCorregidos']).toBe('critico');
    expect(estados['prediccion']).toBe('critico');
    expect(estados['temperatura']).toBe('ok');
  });

  it('un desgaste de 80 % o más y una temperatura alta marcan «Atención» en la tabla', () => {
    const f = fichaDeDisco(
      disco({
        veredicto: 'atencion',
        motivos: ['desgaste', 'temperatura'],
        contadores: { ...nulos, temperaturaC: 72, desgastePct: 85, horasEncendido: 1000 },
      }),
      'ok',
      t,
    );
    const estados = Object.fromEntries(f.atributos.map((a) => [a.clave, a.estado]));
    expect(estados['desgaste']).toBe('atencion');
    expect(estados['temperatura']).toBe('atencion');
    expect(f.nivel).toBe('mala');
  });

  it('la ficha existe en los 16 idiomas con las mismas claves y sin vacíos', () => {
    const claves = (o: object): string[] => Object.keys(o).sort();
    const ref = t.ficha;
    for (const id of IDIOMAS_UI) {
      const f = diccionarios[id].herramientas.entorno.discos.ficha;
      expect(claves(f), id).toEqual(claves(ref));
      for (const k of ['niveles', 'explicacion', 'recomendacion', 'estados'] as const) {
        expect(claves(f[k]), `${id}.${k}`).toEqual(claves(ref[k]));
        for (const v of Object.values(f[k])) expect(String(v).length, id).toBeGreaterThan(1);
      }
    }
  });
});

describe('fichaDeDisco sin datos (G1b)', () => {
  it('los textos del nivel «no disponible» existen (nunca undefined)', () => {
    const f = fichaDeDisco(
      disco({ contadores: null, veredicto: 'no_disponible', salud: null, prediccionFallo: null }),
      'no_disponible',
      t,
    );
    expect(f.nivelTexto).toBe('No disponible');
    expect(f.explicacion).toContain('no dio datos suficientes');
    expect(f.recomendacion.length).toBeGreaterThan(10);
  });
});
