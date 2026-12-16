import { describe, expect, it } from 'vitest';
import {
  analizarCron,
  armarCron,
  diasAlternativos,
  EJEMPLOS_CRON,
  lineasLaravel,
  metodoLaravel,
  notasCron,
  proximasEjecuciones,
  resumirCron,
  type CronAnalizado,
} from '../src/renderer/utilidades/cron';

const cron = (e: string): CronAnalizado => {
  const r = analizarCron(e);
  if (!r.ok) throw new Error(`no se pudo leer «${e}»: ${r.error.codigo}`);
  return r.cron;
};
const error = (e: string) => {
  const r = analizarCron(e);
  return r.ok ? null : r.error;
};
/** Próximas ejecuciones como texto ISO en UTC. */
const proximas = (e: string, desde: string, zona: string, n = 5): string[] =>
  proximasEjecuciones(cron(e), new Date(desde), n, zona).map((x) => x.fecha.toISOString());

describe('cron: leer la expresión', () => {
  it('lee listas, rangos, pasos y nombres, y el domingo vale 0 o 7', () => {
    const c = cron('*/15 9-17 1,15 jan-mar MON-FRI');
    expect(c.campos.minuto.valores).toEqual([0, 15, 30, 45]);
    expect(c.campos.hora.valores).toEqual([9, 10, 11, 12, 13, 14, 15, 16, 17]);
    expect(c.campos.diaMes.valores).toEqual([1, 15]);
    expect(c.campos.mes.valores).toEqual([1, 2, 3]);
    expect(c.campos.diaSemana.valores).toEqual([1, 2, 3, 4, 5]);
    expect(cron('0 0 * * 7').campos.diaSemana.valores).toEqual([0]);
    expect(cron('5/20 * * * *').campos.minuto.valores).toEqual([5, 25, 45]);
    expect(cron('10-40/10 * * * *').campos.minuto.partes[0]).toMatchObject({
      tipo: 'rangoCada',
      desde: 10,
      hasta: 40,
      paso: 10,
    });
  });

  it('quita los espacios de más y traduce los atajos', () => {
    expect(cron('  0   3  * * *  ').expresion).toBe('0 3 * * *');
    expect(cron('@daily')).toMatchObject({ expresion: '0 0 * * *', atajo: '@daily' });
    expect(cron('@HOURLY').expresion).toBe('0 * * * *');
  });

  it('dice qué está mal y en qué campo', () => {
    expect(error('')).toEqual({ codigo: 'vacia' });
    expect(error('* * * *')).toEqual({ codigo: 'campos', cuantos: 4 });
    expect(error('0 0 * * * *')).toEqual({ codigo: 'campos', cuantos: 6 });
    expect(error('60 * * * *')).toMatchObject({
      codigo: 'fuera',
      campo: 'minuto',
      minimo: 0,
      maximo: 59,
    });
    expect(error('* 24 * * *')).toMatchObject({ codigo: 'fuera', campo: 'hora' });
    expect(error('* * 0 * *')).toMatchObject({ codigo: 'fuera', campo: 'diaMes' });
    expect(error('* * * 13 *')).toMatchObject({ codigo: 'fuera', campo: 'mes' });
    expect(error('* * * * 8')).toMatchObject({ codigo: 'fuera', campo: 'diaSemana' });
    expect(error('* * * * lunes')).toMatchObject({ codigo: 'valor', campo: 'diaSemana' });
    expect(error('30-10 * * * *')).toMatchObject({ codigo: 'rango', campo: 'minuto' });
    expect(error('*/0 * * * *')).toMatchObject({ codigo: 'paso', campo: 'minuto' });
    expect(error('*/x * * * *')).toMatchObject({ codigo: 'paso' });
    expect(error('1,,2 * * * *')).toMatchObject({ codigo: 'valor' });
    expect(error('@reboot')).toEqual({ codigo: 'reboot' });
    expect(error('@siempre')).toMatchObject({ codigo: 'valor' });
    expect(error('x'.repeat(201))).toEqual({ codigo: 'larga' });
  });

  it('no adivina la sintaxis de Quartz: la nombra', () => {
    expect(error('0 0 ? * MON')).toMatchObject({ codigo: 'quartz', campo: 'diaMes' });
    expect(error('0 0 L * *')).toMatchObject({ codigo: 'quartz', campo: 'diaMes' });
    expect(error('0 0 15W * *')).toMatchObject({ codigo: 'quartz' });
    expect(error('0 0 * * 5#2')).toMatchObject({ codigo: 'quartz', campo: 'diaSemana' });
    // JUL y WED llevan L y W y son nombres corrientes.
    expect(cron('0 0 * JUL WED').campos.mes.valores).toEqual([7]);
  });
});

describe('cron: resumen y Laravel', () => {
  it.each([
    ['* * * * *', { tipo: 'cadaMinuto' }, 'everyMinute()'],
    ['*/5 * * * *', { tipo: 'cadaNMinutos', n: 5 }, 'everyFiveMinutes()'],
    ['*/7 * * * *', { tipo: 'cadaNMinutos', n: 7 }, null],
    ['0 * * * *', { tipo: 'cadaHora', minuto: 0 }, 'hourly()'],
    ['17 * * * *', { tipo: 'cadaHora', minuto: 17 }, 'hourlyAt(17)'],
    ['0 */2 * * *', { tipo: 'cadaNHoras', n: 2, minuto: 0 }, 'everyTwoHours()'],
    ['0 0 * * *', { tipo: 'diario', hora: 0, minuto: 0 }, 'daily()'],
    ['0 13 * * *', { tipo: 'diario', hora: 13, minuto: 0 }, "dailyAt('13:00')"],
    ['0 0 * * 0', { tipo: 'semanal', dias: [0], hora: 0, minuto: 0 }, 'weekly()'],
    ['0 8 * * 1', { tipo: 'semanal', dias: [1], hora: 8, minuto: 0 }, "weeklyOn(1, '08:00')"],
    ['30 8 * * 1-5', { tipo: 'semanal', dias: [1, 2, 3, 4, 5], hora: 8, minuto: 30 }, null],
    ['0 0 1 * *', { tipo: 'mensual', dia: 1, hora: 0, minuto: 0 }, 'monthly()'],
    ['0 15 4 * *', { tipo: 'mensual', dia: 4, hora: 15, minuto: 0 }, "monthlyOn(4, '15:00')"],
    ['0 0 1 1 *', { tipo: 'anual', mes: 1, dia: 1, hora: 0, minuto: 0 }, 'yearly()'],
    [
      '0 17 1 6 *',
      { tipo: 'anual', mes: 6, dia: 1, hora: 17, minuto: 0 },
      "yearlyOn(6, 1, '17:00')",
    ],
    ['0 9,17 * * *', { tipo: 'general' }, null],
    ['0 0 13 * 5', { tipo: 'general' }, null],
  ])('%s', (expresion, resumen, metodo) => {
    expect(resumirCron(cron(expresion))).toEqual(resumen);
    expect(metodoLaravel(cron(expresion))).toBe(metodo);
  });

  it('la línea con cron() sale siempre; la del método, solo si existe', () => {
    expect(lineasLaravel(cron('0 13 * * *'))).toEqual({
      cron: "Schedule::command('inspire')->cron('0 13 * * *');",
      metodo: "Schedule::command('inspire')->dailyAt('13:00');",
    });
    expect(lineasLaravel(cron('@weekly'))).toEqual({
      cron: "Schedule::command('inspire')->cron('0 0 * * 0');",
      metodo: "Schedule::command('inspire')->weekly();",
    });
    expect(lineasLaravel(cron('0 9,17 * * *')).metodo).toBeNull();
  });

  it('día del mes y día de la semana juntos: basta con uno de los dos', () => {
    expect(diasAlternativos(cron('0 0 13 * 5'))).toBe(true);
    expect(diasAlternativos(cron('0 0 13 * *'))).toBe(false);
    expect(diasAlternativos(cron('0 0 * * 5'))).toBe(false);
    // Martes 6 de enero de 2026: el próximo viernes es el 9 y el próximo día 13 es martes.
    expect(proximas('0 0 13 * 5', '2026-01-06T12:00:00Z', 'UTC', 3)).toEqual([
      '2026-01-09T00:00:00.000Z',
      '2026-01-13T00:00:00.000Z',
      '2026-01-16T00:00:00.000Z',
    ]);
  });
});

describe('cron: próximas ejecuciones en la hora local', () => {
  it('cinco, después del momento dado y sin repetir el minuto actual', () => {
    expect(proximas('*/15 * * * *', '2026-03-10T10:15:00Z', 'UTC')).toEqual([
      '2026-03-10T10:30:00.000Z',
      '2026-03-10T10:45:00.000Z',
      '2026-03-10T11:00:00.000Z',
      '2026-03-10T11:15:00.000Z',
      '2026-03-10T11:30:00.000Z',
    ]);
    expect(proximas('* * * * *', '2026-03-10T10:15:30Z', 'UTC', 1)).toEqual([
      '2026-03-10T10:16:00.000Z',
    ]);
  });

  it('usa la hora de la zona, no la de UTC', () => {
    // Bogotá no cambia de hora: las 03:00 de allí son las 08:00 UTC todo el año.
    expect(proximas('0 3 * * *', '2026-07-01T00:00:00Z', 'America/Bogota', 2)).toEqual([
      '2026-07-01T08:00:00.000Z',
      '2026-07-02T08:00:00.000Z',
    ]);
    // Madrid: 08:30 son las 07:30 UTC en invierno y las 06:30 UTC en verano.
    expect(proximas('30 8 * * *', '2026-01-10T12:00:00Z', 'Europe/Madrid', 1)).toEqual([
      '2026-01-11T07:30:00.000Z',
    ]);
    expect(proximas('30 8 * * *', '2026-07-10T12:00:00Z', 'Europe/Madrid', 1)).toEqual([
      '2026-07-11T06:30:00.000Z',
    ]);
  });

  it('al adelantar la hora, la hora que no existe ese día no se ejecuta', () => {
    // Madrid, domingo 29 de marzo de 2026: de las 02:00 se pasa a las 03:00.
    const r = proximasEjecuciones(
      cron('30 2 * * *'),
      new Date('2026-03-27T12:00:00Z'),
      3,
      'Europe/Madrid',
    );
    expect(r.map((x) => x.fecha.toISOString())).toEqual([
      '2026-03-28T01:30:00.000Z',
      '2026-03-30T00:30:00.000Z',
      '2026-03-31T00:30:00.000Z',
    ]);
    expect(r.map((x) => x.cambioHorario)).toEqual([false, false, false]);
    // Una hora que sí existe ese día sale marcada.
    const d = proximasEjecuciones(
      cron('0 12 * * *'),
      new Date('2026-03-28T12:00:00Z'),
      2,
      'Europe/Madrid',
    );
    expect(d.map((x) => [x.fecha.toISOString(), x.cambioHorario])).toEqual([
      ['2026-03-29T10:00:00.000Z', true],
      ['2026-03-30T10:00:00.000Z', false],
    ]);
  });

  it('al atrasar la hora, la hora que se repite se ejecuta dos veces', () => {
    // Madrid, domingo 25 de octubre de 2026: a las 03:00 vuelven a ser las 02:00.
    const r = proximasEjecuciones(
      cron('30 2 * * *'),
      new Date('2026-10-24T12:00:00Z'),
      3,
      'Europe/Madrid',
    );
    expect(r.map((x) => [x.fecha.toISOString(), x.cambioHorario])).toEqual([
      ['2026-10-25T00:30:00.000Z', true],
      ['2026-10-25T01:30:00.000Z', true],
      ['2026-10-26T01:30:00.000Z', false],
    ]);
  });

  it('salta a la fecha correcta aunque falten años, y no inventa fechas que no existen', () => {
    expect(proximas('0 0 29 2 *', '2026-03-01T00:00:00Z', 'UTC', 2)).toEqual([
      '2028-02-29T00:00:00.000Z',
      '2032-02-29T00:00:00.000Z',
    ]);
    expect(proximas('0 0 31 2 *', '2026-03-01T00:00:00Z', 'UTC')).toEqual([]);
    expect(proximas('0 0 31 * *', '2026-01-31T00:00:00Z', 'UTC', 2)).toEqual([
      '2026-03-31T00:00:00.000Z',
      '2026-05-31T00:00:00.000Z',
    ]);
  });

  it('todos los ejemplos se leen y tienen próximas ejecuciones', () => {
    for (const e of EJEMPLOS_CRON) {
      expect(proximas(e, '2026-01-01T00:00:00Z', 'America/Bogota'), e).toHaveLength(5);
    }
  });
});

describe('cron: armar con opciones', () => {
  it('cada forma da su expresión', () => {
    expect(armarCron({ tipo: 'minutos', cada: 1 })).toBe('* * * * *');
    expect(armarCron({ tipo: 'minutos', cada: 5 })).toBe('*/5 * * * *');
    expect(armarCron({ tipo: 'horas', cada: 1, minuto: 15 })).toBe('15 * * * *');
    expect(armarCron({ tipo: 'horas', cada: 6, minuto: 0 })).toBe('0 */6 * * *');
    expect(armarCron({ tipo: 'diario', hora: 3, minuto: 30 })).toBe('30 3 * * *');
    expect(armarCron({ tipo: 'semanal', dias: [5, 1, 3], hora: 9, minuto: 0 })).toBe(
      '0 9 * * 1,3,5',
    );
    expect(armarCron({ tipo: 'semanal', dias: [1, 2, 3, 4, 5], hora: 8, minuto: 30 })).toBe(
      '30 8 * * 1-5',
    );
    expect(armarCron({ tipo: 'semanal', dias: [], hora: 8, minuto: 0 })).toBe('0 8 * * *');
    expect(armarCron({ tipo: 'mensual', dia: 15, hora: 0, minuto: 0 })).toBe('0 0 15 * *');
  });

  it('acota los números fuera de rango y lo que arma siempre se puede leer', () => {
    expect(armarCron({ tipo: 'minutos', cada: 500 })).toBe('*/59 * * * *');
    expect(armarCron({ tipo: 'diario', hora: 99, minuto: -3 })).toBe('0 23 * * *');
    expect(armarCron({ tipo: 'mensual', dia: Number.NaN, hora: 1.7, minuto: 2 })).toBe('2 1 1 * *');
    for (const cada of [1, 2, 30, 59]) {
      expect(analizarCron(armarCron({ tipo: 'minutos', cada })).ok).toBe(true);
    }
  });
});

describe('cron: notas que evitan una frase engañosa', () => {
  it('«cada N minutos» con N que no divide a 60: la cuenta vuelve a empezar en cada hora', () => {
    expect(notasCron(cron('*/45 * * * *'))).toEqual([{ tipo: 'reinicioHora', minutos: [0, 45] }]);
    expect(notasCron(cron('*/7 * * * *'))).toEqual([
      { tipo: 'reinicioHora', minutos: [0, 7, 14, 21, 28, 35, 42, 49, 56] },
    ]);
    for (const n of [1, 2, 3, 4, 5, 6, 10, 12, 15, 20, 30]) {
      expect(notasCron(cron(`*/${n} * * * *`)), String(n)).toEqual([]);
    }
  });

  it('«cada N horas» con N que no divide a 24: la cuenta vuelve a empezar cada día', () => {
    expect(notasCron(cron('0 */5 * * *'))).toEqual([
      { tipo: 'reinicioDia', horas: [0, 5, 10, 15, 20], minuto: 0 },
    ]);
    expect(notasCron(cron('30 */7 * * *'))).toEqual([
      { tipo: 'reinicioDia', horas: [0, 7, 14, 21], minuto: 30 },
    ]);
    for (const n of [2, 3, 4, 6, 8, 12]) {
      expect(notasCron(cron(`0 */${n} * * *`)), String(n)).toEqual([]);
    }
  });

  it('mensual con día 29, 30 o 31: los meses sin ese día se saltan', () => {
    for (const dia of [29, 30, 31]) {
      expect(notasCron(cron(`0 9 ${dia} * *`)), String(dia)).toEqual([
        { tipo: 'mesesSinDia', dia },
      ]);
    }
    expect(notasCron(cron('0 9 28 * *'))).toEqual([]);
    expect(notasCron(cron('0 9 1 * *'))).toEqual([]);
  });

  it('lo que arman las opciones guiadas lleva la misma nota', () => {
    expect(notasCron(cron(armarCron({ tipo: 'minutos', cada: 45 })))).toEqual([
      { tipo: 'reinicioHora', minutos: [0, 45] },
    ]);
    expect(notasCron(cron(armarCron({ tipo: 'horas', cada: 5, minuto: 0 })))[0]?.tipo).toBe(
      'reinicioDia',
    );
    expect(notasCron(cron(armarCron({ tipo: 'mensual', dia: 31, hora: 8, minuto: 0 })))).toEqual([
      { tipo: 'mesesSinDia', dia: 31 },
    ]);
    expect(notasCron(cron('0 8 * * 1'))).toEqual([]);
  });
});
