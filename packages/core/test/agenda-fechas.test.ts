import { describe, expect, it } from 'vitest';
import {
  diasDelMes,
  instanteDeLocal,
  ocurrencia,
  partesEnZona,
  proximaAlarma,
  proximaOcurrencia,
  zonaValida,
} from '../src/agenda/fechas';

const NY = 'America/New_York';
const BOG = 'America/Bogota';
const hora = (ms: number, zona: string): string => {
  const p = partesEnZona(ms, zona);
  const d = (n: number): string => String(n).padStart(2, '0');
  return `${p.a}-${d(p.m)}-${d(p.d)} ${d(p.h)}:${d(p.mi)}`;
};

describe('fechas de la Agenda: zonas y hora de pared', () => {
  it('valida zonas IANA', () => {
    expect(zonaValida('America/Bogota')).toBe(true);
    expect(zonaValida('UTC')).toBe(true);
    expect(zonaValida('Marte/Olimpo')).toBe(false);
    expect(zonaValida('')).toBe(false);
  });

  it('convierte hora de pared a instante y de vuelta', () => {
    const t = instanteDeLocal(2026, 12, 7, 9, 30, BOG);
    expect(new Date(t).toISOString()).toBe('2026-12-07T14:30:00.000Z');
    expect(hora(t, BOG)).toBe('2026-12-07 09:30');
  });

  it('salto de primavera: la hora que no existe pasa a la siguiente que sí existe', () => {
    // 8 de marzo de 2026: en Nueva York 02:30 no existe (02:00 salta a 03:00).
    const t = instanteDeLocal(2026, 3, 8, 2, 30, NY);
    expect(hora(t, NY)).toBe('2026-03-08 03:30');
  });

  it('retroceso de otoño: la hora repetida toma la primera', () => {
    // 1 de noviembre de 2026: 01:30 ocurre dos veces en Nueva York.
    const t = instanteDeLocal(2026, 11, 1, 1, 30, NY);
    expect(new Date(t).toISOString()).toBe('2026-11-01T05:30:00.000Z'); // EDT, la primera
  });

  it('largo de los meses', () => {
    expect(diasDelMes(2026, 2)).toBe(28);
    expect(diasDelMes(2028, 2)).toBe(29);
    expect(diasDelMes(2026, 4)).toBe(30);
  });
});

describe('fechas de la Agenda: repeticiones', () => {
  it('diaria conserva la hora de pared al cruzar el cambio de horario', () => {
    const inicio = instanteDeLocal(2026, 3, 7, 9, 0, NY); // sábado antes del salto
    const lunes = ocurrencia(inicio, 'diaria', 2, NY); // 9 de marzo, ya en horario de verano
    expect(hora(lunes, NY)).toBe('2026-03-09 09:00');
    // 24 h después de la primera no serían las 09:00 en pared.
    expect(lunes - inicio).toBe(2 * 86_400_000 - 3_600_000);
  });

  it('diaria cuyo día cae en el salto: pasa a la hora siguiente que existe', () => {
    const inicio = instanteDeLocal(2026, 3, 7, 2, 30, NY);
    const dia = ocurrencia(inicio, 'diaria', 1, NY); // 8 de marzo 02:30 no existe
    expect(hora(dia, NY)).toBe('2026-03-08 03:30');
    // al día siguiente vuelve a ser 02:30
    expect(hora(ocurrencia(inicio, 'diaria', 2, NY), NY)).toBe('2026-03-09 02:30');
  });

  it('semanal suma 7 días de pared', () => {
    const inicio = instanteDeLocal(2026, 10, 28, 18, 0, NY);
    expect(hora(ocurrencia(inicio, 'semanal', 1, NY), NY)).toBe('2026-11-04 18:00');
  });

  it('mensual recorta al largo del mes pero parte siempre del día original', () => {
    const inicio = instanteDeLocal(2026, 1, 31, 8, 0, BOG);
    expect(hora(ocurrencia(inicio, 'mensual', 1, BOG), BOG)).toBe('2026-02-28 08:00');
    expect(hora(ocurrencia(inicio, 'mensual', 2, BOG), BOG)).toBe('2026-03-31 08:00');
    expect(hora(ocurrencia(inicio, 'mensual', 13, BOG), BOG)).toBe('2027-02-28 08:00');
  });

  it('la próxima ocurrencia es estrictamente posterior', () => {
    const inicio = instanteDeLocal(2026, 12, 1, 9, 0, BOG);
    expect(proximaOcurrencia(inicio, 'ninguna', BOG, inicio - 1)).toBe(inicio);
    expect(proximaOcurrencia(inicio, 'ninguna', BOG, inicio)).toBeNull();
    const siguiente = proximaOcurrencia(inicio, 'diaria', BOG, inicio);
    expect(hora(siguiente as number, BOG)).toBe('2026-12-02 09:00');
    // Mucho tiempo después (la app estuvo cerrada meses)
    const tarde = instanteDeLocal(2027, 6, 15, 9, 0, BOG);
    expect(hora(proximaOcurrencia(inicio, 'diaria', BOG, tarde) as number, BOG)).toBe(
      '2027-06-16 09:00',
    );
    expect(hora(proximaOcurrencia(inicio, 'mensual', BOG, tarde) as number, BOG)).toBe(
      '2027-07-01 09:00',
    );
  });

  it('semanal: el día de la semana se conserva', () => {
    const inicio = instanteDeLocal(2026, 12, 1, 9, 0, BOG); // martes
    const s = proximaOcurrencia(
      inicio,
      'semanal',
      BOG,
      instanteDeLocal(2027, 6, 15, 9, 0, BOG),
    ) as number;
    expect(partesEnZona(s, BOG).dow).toBe(2);
    expect(s).toBeGreaterThan(instanteDeLocal(2027, 6, 15, 9, 0, BOG));
  });
});

describe('fechas de la Agenda: alarmas de hora fija', () => {
  it('la próxima hora de hoy o de mañana', () => {
    const lunes7 = instanteDeLocal(2026, 12, 7, 6, 0, BOG); // 7 dic 2026 es lunes
    expect(hora(proximaAlarma('07:00', [], BOG, lunes7) as number, BOG)).toBe('2026-12-07 07:00');
    expect(hora(proximaAlarma('05:00', [], BOG, lunes7) as number, BOG)).toBe('2026-12-08 05:00');
  });

  it('respeta los días de la semana', () => {
    const lunes7 = instanteDeLocal(2026, 12, 7, 12, 0, BOG);
    const t = proximaAlarma('07:00', [3, 5], BOG, lunes7) as number; // miércoles o viernes
    expect(hora(t, BOG)).toBe('2026-12-09 07:00');
    expect(partesEnZona(t, BOG).dow).toBe(3);
  });

  it('una hora con formato inválido no tiene próxima', () => {
    expect(proximaAlarma('25:00', [], BOG, 0)).toBeNull();
    expect(proximaAlarma('7:00', [], BOG, 0)).toBeNull();
  });

  it('en la zona con salto de primavera la alarma sigue siendo a la misma hora de pared', () => {
    const sabado = instanteDeLocal(2026, 3, 7, 12, 0, NY);
    const t = proximaAlarma('07:00', [], NY, sabado) as number;
    expect(hora(t, NY)).toBe('2026-03-08 07:00');
    expect(new Date(t).toISOString()).toBe('2026-03-08T11:00:00.000Z'); // ya EDT (UTC-4)
  });
});
