import { describe, expect, it } from 'vitest';
import {
  aniosEncendido,
  nivelDeSalud,
  NIVELES_SALUD,
  rendimientoPorcentaje,
  saludPorcentaje,
  vidaRestanteEstimada,
} from '../src/discos/puntuacion';
import type { ContadoresDisco, DiscoSalud } from '../src/discos/tipos';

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

type Entrada = Pick<
  DiscoSalud,
  'veredicto' | 'motivos' | 'contadores' | 'datoConservado' | 'medio' | 'bus'
>;
const disco = (e: Partial<Entrada>): Entrada => ({
  veredicto: 'bien',
  motivos: [],
  contadores: { ...nulos },
  datoConservado: null,
  medio: 'ssd',
  bus: 'nvme',
  ...e,
});

describe('nivelDeSalud', () => {
  it('los límites son 90, 70 y 40', () => {
    expect(nivelDeSalud(100)).toBe('excelente');
    expect(nivelDeSalud(NIVELES_SALUD.excelente)).toBe('excelente');
    expect(nivelDeSalud(89)).toBe('buena');
    expect(nivelDeSalud(70)).toBe('buena');
    expect(nivelDeSalud(69)).toBe('regular');
    expect(nivelDeSalud(40)).toBe('regular');
    expect(nivelDeSalud(39)).toBe('mala');
    expect(nivelDeSalud(0)).toBe('mala');
    expect(nivelDeSalud(null)).toBe('no_disponible');
  });
});

describe('saludPorcentaje', () => {
  it('sin datos (veredicto no disponible) es null: nunca un número inventado', () => {
    expect(saludPorcentaje(disco({ veredicto: 'no_disponible', contadores: null }))).toBeNull();
  });

  it('un disco bien y sin desgaste medido es 100 %', () => {
    expect(saludPorcentaje(disco({ contadores: null }))).toBe(100);
  });

  it('el desgaste de un SSD baja la salud (0,75 puntos por punto de desgaste)', () => {
    expect(saludPorcentaje(disco({ contadores: { ...nulos, desgastePct: 4 } }))).toBe(97);
    expect(saludPorcentaje(disco({ contadores: { ...nulos, desgastePct: 40 } }))).toBe(70);
  });

  it('«Bien» nunca baja de 70 aunque el desgaste sea alto', () => {
    expect(saludPorcentaje(disco({ contadores: { ...nulos, desgastePct: 79 } }))).toBe(70);
  });

  it('«Atención» nunca llega a 70 y 80 % de desgaste queda en «Regular» (40)', () => {
    const d = disco({
      veredicto: 'atencion',
      motivos: ['desgaste'],
      contadores: { ...nulos, desgastePct: 80 },
    });
    expect(saludPorcentaje(d)).toBe(40);
    expect(nivelDeSalud(saludPorcentaje(d))).toBe('regular');
    expect(saludPorcentaje(disco({ veredicto: 'atencion', motivos: ['temperatura'] }))).toBe(69);
  });

  it('un desgaste de 100 % o más (NVMe) no pasa de 25 y nunca da negativo', () => {
    const d = disco({
      veredicto: 'atencion',
      motivos: ['desgaste'],
      contadores: { ...nulos, desgastePct: 255 },
    });
    expect(saludPorcentaje(d)).toBe(25);
  });

  it('los motivos graves limitan: errores sin corregir, estado de Windows y predicción de fallo', () => {
    const critico = (m: DiscoSalud['motivos']): number | null =>
      saludPorcentaje(disco({ veredicto: 'critico', motivos: m }));
    expect(critico(['estado_warning'])).toBe(39);
    expect(critico(['errores_sin_corregir'])).toBe(35);
    expect(critico(['estado_unhealthy'])).toBe(20);
    expect(critico(['estado_operacional'])).toBe(20);
    expect(critico(['prediccion_fallo'])).toBe(15);
    expect(critico(['estado_warning', 'prediccion_fallo'])).toBe(15);
  });

  it('un crítico nunca llega a 40, ni siquiera con un disco sin desgaste', () => {
    expect(saludPorcentaje(disco({ veredicto: 'critico', motivos: [] }))).toBe(39);
  });

  it('usa los contadores de la lectura anterior si la actual no los trae', () => {
    const d = disco({
      contadores: null,
      datoConservado: {
        en: '2026-11-01T00:00:00Z',
        origen: 'admin',
        contadores: { ...nulos, desgastePct: 20 },
      },
    });
    expect(saludPorcentaje(d)).toBe(85);
  });

  it('la temperatura alta y los errores corregidos que suben restan 10 cada uno', () => {
    const d = disco({
      veredicto: 'atencion',
      motivos: ['temperatura', 'errores_corregidos_suben'],
      contadores: { ...nulos, desgastePct: 0 },
    });
    expect(saludPorcentaje(d)).toBe(69);
  });
});

describe('rendimientoPorcentaje', () => {
  it('sin contadores o sin temperatura ni errores leídos es null', () => {
    expect(rendimientoPorcentaje(disco({ contadores: null }))).toBeNull();
    expect(rendimientoPorcentaje(disco({ contadores: { ...nulos, desgastePct: 5 } }))).toBeNull();
    expect(rendimientoPorcentaje(disco({ veredicto: 'no_disponible' }))).toBeNull();
  });

  it('con la temperatura dentro de lo normal y sin errores es 100', () => {
    expect(rendimientoPorcentaje(disco({ contadores: { ...nulos, temperaturaC: 42 } }))).toBe(100);
  });

  it('por encima del límite de temperatura baja 2 puntos por grado, hasta 40', () => {
    // SSD sin máximo declarado: el límite es 60 °C (≥ 60 ya cuenta).
    expect(rendimientoPorcentaje(disco({ contadores: { ...nulos, temperaturaC: 60 } }))).toBe(98);
    expect(rendimientoPorcentaje(disco({ contadores: { ...nulos, temperaturaC: 65 } }))).toBe(88);
    expect(rendimientoPorcentaje(disco({ contadores: { ...nulos, temperaturaC: 110 } }))).toBe(60);
  });

  it('los errores corregidos son reintentos: restan poco y con tope', () => {
    const base = { ...nulos, temperaturaC: 40 };
    expect(
      rendimientoPorcentaje(disco({ contadores: { ...base, erroresLecturaCorregidos: 0 } })),
    ).toBe(100);
    expect(
      rendimientoPorcentaje(disco({ contadores: { ...base, erroresLecturaCorregidos: 3 } })),
    ).toBe(95);
    expect(
      rendimientoPorcentaje(disco({ contadores: { ...base, erroresLecturaCorregidos: 1e9 } })),
    ).toBe(80);
  });

  it('un disco crítico no pasa de 50', () => {
    expect(
      rendimientoPorcentaje(
        disco({ veredicto: 'critico', contadores: { ...nulos, temperaturaC: 30 } }),
      ),
    ).toBe(50);
  });
});

describe('vidaRestanteEstimada', () => {
  it('extrapola con las horas encendido y el desgaste', () => {
    // 10 % en 8760 h (1 año) → quedan 9 años.
    expect(vidaRestanteEstimada(10, 8760)).toEqual({ tipo: 'anios', anios: 9 });
    // 50 % en 8760 h → queda 1 año.
    expect(vidaRestanteEstimada(50, 8760)).toEqual({ tipo: 'anios', anios: 1 });
  });

  it('si saldría más de 20 años dice «más de 20», y con 100 % está agotada', () => {
    expect(vidaRestanteEstimada(1, 8760)).toEqual({ tipo: 'mas', anios: 20 });
    expect(vidaRestanteEstimada(100, 500)).toEqual({ tipo: 'agotada' });
    expect(vidaRestanteEstimada(180, 500)).toEqual({ tipo: 'agotada' });
  });

  it('sin base para extrapolar (HDD, desgaste 0, sin horas) es null', () => {
    expect(vidaRestanteEstimada(null, 100)).toBeNull();
    expect(vidaRestanteEstimada(10, null)).toBeNull();
    expect(vidaRestanteEstimada(0, 5000)).toBeNull();
    expect(vidaRestanteEstimada(10, 0)).toBeNull();
  });
});

describe('aniosEncendido', () => {
  it('pasa horas a días y años', () => {
    expect(aniosEncendido(8760)).toEqual({ dias: 365, anios: 1 });
    expect(aniosEncendido(100)).toEqual({ dias: 4, anios: 0 });
  });
});
