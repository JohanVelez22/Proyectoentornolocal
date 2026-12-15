import { describe, expect, it } from 'vitest';
import {
  MAX_VUELTAS,
  corriendo,
  cronometroNuevo,
  desfaseRespectoLocal,
  diaRespectoLocal,
  duracionDe,
  extremos,
  faltaTexto,
  formatoCronometro,
  formatoTemporizador,
  iniciar,
  marcarVuelta,
  pausar,
  reiniciar,
  textoDeVueltas,
  textoDesfase,
  transcurrido,
} from '../src/renderer/utilidades/reloj';

describe('cronómetro', () => {
  it('mide con precisión de milisegundos, se pausa y se reanuda', () => {
    let e = cronometroNuevo();
    expect(corriendo(e)).toBe(false);
    expect(transcurrido(e, 5000)).toBe(0);
    e = iniciar(e, 1000);
    expect(corriendo(e)).toBe(true);
    expect(transcurrido(e, 1123)).toBe(123);
    e = pausar(e, 2500);
    expect(transcurrido(e, 99_999)).toBe(1500); // en pausa no corre
    e = iniciar(e, 10_000);
    expect(transcurrido(e, 10_001)).toBe(1501);
    // iniciar de nuevo no reinicia la tanda ni suma dos veces
    expect(iniciar(e, 12_000)).toBe(e);
    expect(pausar(pausar(e, 10_500), 20_000).acumuladoMs).toBe(2000);
  });

  it('las vueltas guardan el parcial y el total', () => {
    let e = iniciar(cronometroNuevo(), 0);
    e = marcarVuelta(e, 12_345);
    e = marcarVuelta(e, 20_000);
    e = pausar(e, 31_000);
    expect(e.vueltas).toEqual([
      { n: 1, parcialMs: 12_345, totalMs: 12_345 },
      { n: 2, parcialMs: 7655, totalMs: 20_000 },
    ]);
    // en pausa no se marcan vueltas
    expect(marcarVuelta(e, 40_000)).toBe(e);
  });

  it('tiene un tope de vueltas y se reinicia a cero', () => {
    let e = iniciar(cronometroNuevo(), 0);
    for (let i = 1; i <= MAX_VUELTAS + 5; i++) e = marcarVuelta(e, i);
    expect(e.vueltas).toHaveLength(MAX_VUELTAS);
    expect(reiniciar()).toEqual({ acumuladoMs: 0, inicioMs: null, vueltas: [] });
  });

  it('una marca de tiempo anterior al inicio no da tiempo negativo', () => {
    const e = iniciar(cronometroNuevo(), 1000);
    expect(transcurrido(e, 500)).toBe(0);
  });

  it('mejor y peor vuelta', () => {
    expect(extremos([])).toBeNull();
    expect(extremos([{ n: 1, parcialMs: 5, totalMs: 5 }])).toBeNull();
    const v = [
      { n: 1, parcialMs: 30, totalMs: 30 },
      { n: 2, parcialMs: 10, totalMs: 40 },
      { n: 3, parcialMs: 50, totalMs: 90 },
    ];
    expect(extremos(v)).toEqual({ mejor: 1, peor: 2 });
  });

  it('copia las vueltas como texto con tabuladores', () => {
    const texto = textoDeVueltas(
      [
        { n: 1, parcialMs: 61_005, totalMs: 61_005 },
        { n: 2, parcialMs: 3_540_000, totalMs: 3_601_005 },
      ],
      ['N.º', 'Parcial', 'Total'],
    );
    expect(texto.split('\n')).toEqual([
      'N.º\tParcial\tTotal',
      '1\t01:01.005\t01:01.005',
      '2\t59:00.000\t1:00:01.005',
    ]);
  });
});

describe('formatos de tiempo', () => {
  it('cronómetro: mm:ss.mmm y h:mm:ss.mmm', () => {
    expect(formatoCronometro(0)).toBe('00:00.000');
    expect(formatoCronometro(999)).toBe('00:00.999');
    expect(formatoCronometro(61_005)).toBe('01:01.005');
    expect(formatoCronometro(3_661_007)).toBe('1:01:01.007');
    expect(formatoCronometro(-5)).toBe('00:00.000');
  });

  it('temporizador: redondea hacia arriba', () => {
    expect(formatoTemporizador(25 * 60_000)).toBe('25:00');
    expect(formatoTemporizador(400)).toBe('00:01');
    expect(formatoTemporizador(0)).toBe('00:00');
    expect(formatoTemporizador(3_725_000)).toBe('1:02:05');
  });

  it('duración a medida: de 1 segundo a 24 horas', () => {
    expect(duracionDe(0, 5, 0)).toBe(300_000);
    expect(duracionDe(1, 30, 15)).toBe(5_415_000);
    expect(duracionDe(0, 0, 0)).toBeNull();
    expect(duracionDe(24, 0, 1)).toBeNull();
    expect(duracionDe(24, 0, 0)).toBe(86_400_000);
    expect(duracionDe(Number.NaN, 0, 5)).toBeNull();
  });

  it('cuánto falta para una alarma', () => {
    const ahora = 0;
    expect(faltaTexto(45 * 60_000, ahora)).toBe('45 min');
    expect(faltaTexto(80 * 60_000, ahora)).toBe('1 h 20 min');
    expect(faltaTexto(120 * 60_000, ahora)).toBe('2 h');
    expect(faltaTexto((26 * 60 + 5) * 60_000, ahora)).toBe('1 d 2 h');
    expect(faltaTexto(-5, ahora)).toBe('0 min');
  });
});

describe('zonas', () => {
  it('desfase de una zona respecto de la de este equipo', () => {
    const local = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const ahora = Date.UTC(2026, 6, 1, 12, 0, 0);
    expect(desfaseRespectoLocal(ahora, local)).toBe(0);
    const bogota = desfaseRespectoLocal(ahora, 'America/Bogota');
    const tokio = desfaseRespectoLocal(ahora, 'Asia/Tokyo');
    expect(tokio - bogota).toBe(14 * 60); // Tokio UTC+9, Bogotá UTC-5
  });

  it('día de una zona respecto de otra: ayer, hoy o mañana', () => {
    const tarde = Date.UTC(2026, 0, 10, 20, 0, 0); // 15:00 en Bogotá, 05:00 del 11 en Tokio
    expect(diaRespectoLocal(tarde, 'Asia/Tokyo', 'America/Bogota')).toBe(1);
    expect(diaRespectoLocal(tarde, 'America/Bogota', 'Asia/Tokyo')).toBe(-1);
    expect(diaRespectoLocal(tarde, 'Europe/Madrid', 'America/Bogota')).toBe(0);
    expect(diaRespectoLocal(tarde, 'UTC', 'UTC')).toBe(0);
    // Cambio de mes y de año, y la zona más adelantada (UTC+14) contra la más atrasada.
    expect(diaRespectoLocal(Date.UTC(2026, 11, 31, 20), 'Asia/Tokyo', 'America/Bogota')).toBe(1);
    expect(diaRespectoLocal(Date.UTC(2026, 2, 1, 2), 'America/Bogota', 'UTC')).toBe(-1);
    expect(diaRespectoLocal(tarde, 'Pacific/Kiritimati', 'Pacific/Pago_Pago')).toBe(1);
  });

  it('texto del desfase', () => {
    expect(textoDesfase(120)).toBe('+2 h');
    expect(textoDesfase(-330)).toBe('-5 h 30 min');
    expect(textoDesfase(45)).toBe('+45 min');
  });
});
