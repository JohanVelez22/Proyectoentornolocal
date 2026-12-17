import { describe, expect, it } from 'vitest';
import { buscarParecida, consultaDeFrase, type LoQueHay } from '../src/lobo/parecidas';

const AHORA = Date.UTC(2026, 11, 17, 12);
const DIA = 86_400_000;
const hay = (o: Partial<LoQueHay> = {}): LoQueHay => ({
  recordatorios: [],
  eventos: [],
  notas: [],
  alarmas: [],
  ...o,
});

describe('Zen-Pas mira antes de repetir', () => {
  const fiesta = { tipo: 'recordatorio', titulo: 'Fiesta de Ana', cuando: AHORA + DIA, repetir: 'ninguna' } as const; // prettier-ignore

  it('encuentra el mismo recordatorio aunque se escriba distinto', () => {
    const r = { id: 'a', titulo: 'la fiesta de ANA', proximo: AHORA + DIA };
    expect(buscarParecida(fiesta, hay({ recordatorios: [r] }), AHORA)).toMatchObject({
      tipo: 'recordatorio',
      id: 'a',
      cuando: AHORA + DIA,
    });
  });
  it('también si ya es un evento del calendario, y elige el de fecha más cercana', () => {
    const h = hay({
      recordatorios: [{ id: 'lejos', titulo: 'Fiesta Ana', proximo: AHORA + 30 * DIA }],
      eventos: [{ id: 'cerca', titulo: 'Fiesta de Ana', inicio: AHORA + DIA }],
    });
    expect(buscarParecida(fiesta, h, AHORA)).toMatchObject({ tipo: 'evento', id: 'cerca' });
  });
  it('no confunde otra cosa ni algo que ya pasó', () => {
    const h = hay({
      recordatorios: [
        { id: 'a', titulo: 'Fiesta de Luis', proximo: AHORA + DIA },
        { id: 'b', titulo: 'Fiesta de Ana', proximo: null },
      ],
      eventos: [{ id: 'c', titulo: 'Fiesta de Ana', inicio: AHORA - DIA }],
    });
    expect(buscarParecida(fiesta, h, AHORA)).toBeNull();
  });
  it('alarmas por la hora (si están encendidas) y notas por lo que dicen', () => {
    const h = hay({
      alarmas: [
        { id: 'x', hora: '07:00', etiqueta: 'Gimnasio', activa: true },
        { id: 'y', hora: '08:00', etiqueta: '', activa: false },
      ],
      notas: [{ id: 'n', titulo: '', cuerpo: 'Comprar café' }],
    });
    expect(buscarParecida({ tipo: 'alarma', hora: '07:00', etiqueta: '' }, h, AHORA)?.id).toBe('x');
    expect(buscarParecida({ tipo: 'alarma', hora: '08:00', etiqueta: '' }, h, AHORA)).toBeNull();
    expect(
      buscarParecida({ tipo: 'nota', titulo: 'x', cuerpo: 'comprar CAFE' }, h, AHORA)?.id,
    ).toBe('n');
    expect(buscarParecida({ tipo: 'temporizador', minutos: 5, etiqueta: '' }, h, AHORA)).toBeNull();
  });
});

describe('«¿qué tengo?» sin modelo', () => {
  it.each([
    ['¿Qué recordatorios tengo?', 'recordatorio', [], null],
    ['muéstrame mis notas', 'nota', [], null],
    ['¿tengo alguna alarma?', 'alarma', [], null],
    ['¿ya tengo un recordatorio de la fiesta?', 'recordatorio', ['fiesta'], null],
    ['¿qué tengo para mañana?', 'agenda', [], 1],
    ['qué tengo hoy', 'agenda', [], 0],
    ['what reminders do I have?', 'recordatorio', [], null],
    ['do I have any meetings tomorrow?', 'evento', [], 1],
    ['show me my calendar', 'agenda', [], null],
  ] as const)('%s', (p, tipo, busca, dias) =>
    expect(consultaDeFrase(p)).toEqual({ tipo, busca, dias }),
  );
  it.each([
    '¿cómo creo una alarma?',
    '¿qué es una alarma?',
    'qué tengo que instalar para Laravel',
    'tengo un error en MySQL',
    'recuérdame llamar a Ana mañana a las 5',
    'explícame las notas de versión de PHP',
    'hola',
  ])('no es una consulta: %s', (p) => expect(consultaDeFrase(p)).toBeNull());
});
