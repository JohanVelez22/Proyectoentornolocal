import { describe, expect, it } from 'vitest';
import { esErrorWolf } from '../src/errores';
import { instanteDeLocal } from '../src/agenda/fechas';
import { analizarIcs, generarIcs } from '../src/agenda/ics';
import { LIMITES_AGENDA } from '../src/agenda/tipos';

const BOG = 'America/Bogota';
const NY = 'America/New_York';
const AHORA = Date.UTC(2026, 11, 7, 12, 0, 0);
const VENTANA = { desde: AHORA - 30 * 86_400_000, hasta: AHORA + 366 * 86_400_000 };
const op = { zona: BOG, ventana: VENTANA };

const calendario = (...eventos: string[]): string =>
  ['BEGIN:VCALENDAR', 'VERSION:2.0', ...eventos, 'END:VCALENDAR'].join('\r\n');
const evento = (...l: string[]): string => ['BEGIN:VEVENT', ...l, 'END:VEVENT'].join('\r\n');

describe('.ics: lectura', () => {
  it('lee un evento con hora UTC, duración y texto escapado', () => {
    const r = analizarIcs(
      calendario(
        evento(
          'UID:a1@x',
          'DTSTART:20261210T140000Z',
          'DTEND:20261210T153000Z',
          'SUMMARY:Reunión\\, con equipo',
          'DESCRIPTION:Línea 1\\nLínea 2',
          'LOCATION:Sala 3',
        ),
      ),
      op,
    );
    expect(r.eventos).toHaveLength(1);
    const e = r.eventos[0]!;
    expect(e.titulo).toBe('Reunión, con equipo');
    expect(e.inicio).toBe(Date.UTC(2026, 11, 10, 14, 0, 0));
    expect(e.duracionMin).toBe(90);
    expect(e.todoElDia).toBe(false);
    expect(e.notas).toBe('Sala 3\nLínea 1\nLínea 2');
    expect(e.uid).toBe('a1@x');
  });

  it('desdobla líneas largas y entiende TZID', () => {
    const r = analizarIcs(
      calendario(
        evento(
          'DTSTART;TZID=America/New_York:20261210T090000',
          'SUMMARY:Un título muy lar',
          ' go que continúa',
        ),
      ),
      op,
    );
    expect(r.eventos[0]!.titulo).toBe('Un título muy largo que continúa');
    expect(r.eventos[0]!.inicio).toBe(instanteDeLocal(2026, 12, 10, 9, 0, NY));
  });

  it('evento de todo el día en días enteros', () => {
    const r = analizarIcs(
      calendario(
        evento('DTSTART;VALUE=DATE:20261224', 'DTEND;VALUE=DATE:20261226', 'SUMMARY:Fiesta'),
      ),
      op,
    );
    const e = r.eventos[0]!;
    expect(e.todoElDia).toBe(true);
    expect(e.duracionMin).toBe(2 * 1440);
    expect(e.inicio).toBe(instanteDeLocal(2026, 12, 24, 0, 0, BOG));
  });

  it('DURATION cuando no hay DTEND', () => {
    const r = analizarIcs(calendario(evento('DTSTART:20261210T140000Z', 'DURATION:PT45M')), op);
    expect(r.eventos[0]!.duracionMin).toBe(45);
  });

  it('omite lo ilegible y lo cancelado sin tumbar el resto', () => {
    const r = analizarIcs(
      calendario(
        evento('DTSTART:basura', 'SUMMARY:Roto'),
        evento('DTSTART:20261210T140000Z', 'STATUS:CANCELLED', 'SUMMARY:Cancelado'),
        evento('DTSTART:20261211T140000Z', 'SUMMARY:Bueno'),
        evento('DTSTART:20261399T250000Z', 'SUMMARY:Mes y hora imposibles'),
      ),
      op,
    );
    expect(r.eventos.map((e) => e.titulo)).toEqual(['Bueno']);
    expect(r.omitidos).toBe(3);
  });

  it('ignora propiedades desconocidas, alarmas y adjuntos (nunca descarga nada)', () => {
    const r = analizarIcs(
      calendario(
        evento(
          'DTSTART:20261210T140000Z',
          'SUMMARY:Con extras',
          'X-INVENTADA:valor',
          'ATTACH:https://malo.example/virus.exe',
          'URL:http://malo.example',
          'BEGIN:VALARM',
          'ACTION:AUDIO',
          'SUMMARY:No debe mezclarse',
          'TRIGGER:-PT15M',
          'END:VALARM',
        ),
      ),
      op,
    );
    expect(r.eventos).toHaveLength(1);
    expect(r.eventos[0]!.titulo).toBe('Con extras');
    expect(r.eventos[0]!.notas).toBe('');
  });

  it('un título sin SUMMARY recibe uno por omisión y los controles se limpian', () => {
    const r = analizarIcs(
      calendario(evento('DTSTART:20261210T140000Z', 'DESCRIPTION:a\u0007b\u0000c')),
      op,
    );
    expect(r.eventos[0]!.titulo).toBe('(sin título)');
    expect(r.eventos[0]!.notas).toBe('abc');
  });

  it('rechaza lo que no es un calendario', () => {
    expect(() => analizarIcs('hola mundo', op)).toThrowError();
    try {
      analizarIcs('<html>no soy un calendario</html>', op);
    } catch (e) {
      expect(esErrorWolf(e) && e.codigo).toBe('agenda.ics_invalido');
    }
  });

  it('rechaza un archivo que pasa del límite de tamaño', () => {
    const enorme = calendario(
      evento('SUMMARY:x', 'DESCRIPTION:' + 'a'.repeat(LIMITES_AGENDA.icsBytes)),
    );
    try {
      analizarIcs(enorme, op);
      expect.unreachable();
    } catch (e) {
      expect(esErrorWolf(e) && e.codigo).toBe('agenda.ics_grande');
    }
  });

  it('un archivo con miles de eventos se corta en el tope', () => {
    const muchos = Array.from({ length: LIMITES_AGENDA.eventos + 50 }, (_, i) =>
      evento(`UID:u${i}`, 'DTSTART:20261210T140000Z', `SUMMARY:E${i}`),
    );
    const r = analizarIcs(calendario(...muchos), op);
    expect(r.eventos).toHaveLength(LIMITES_AGENDA.eventos);
    expect(r.truncado).toBe(true);
  });

  it('anidamiento exagerado y líneas gigantes no cuelgan ni revientan', () => {
    const anidado = 'BEGIN:VCALENDAR\r\n' + 'BEGIN:X\r\n'.repeat(500) + 'END:VCALENDAR';
    expect(() => analizarIcs(anidado, op)).toThrowError();
    const larga = calendario(evento('DTSTART:20261210T140000Z', 'SUMMARY:' + 'z'.repeat(500_000)));
    const r = analizarIcs(larga, op);
    expect(r.eventos[0]!.titulo.length).toBeLessThanOrEqual(LIMITES_AGENDA.titulo);
  });

  const dias = (inicio: string, regla: string): string[] =>
    analizarIcs(calendario(evento(`DTSTART:${inicio}`, `RRULE:${regla}`)), {
      zona: 'UTC',
      ventana: VENTANA,
    }).eventos.map((e) => new Date(e.inicio).toISOString().slice(0, 10));

  it.each([
    [
      'segundo martes',
      '20261208T140000Z',
      'FREQ=MONTHLY;BYDAY=2TU;COUNT=3',
      '2026-12-08 2027-01-12 2027-02-09',
    ],
    [
      'último viernes',
      '20261225T140000Z',
      'FREQ=MONTHLY;BYDAY=-1FR;COUNT=3',
      '2026-12-25 2027-01-29 2027-02-26',
    ],
    [
      'quinto lunes, solo si lo hay',
      '20261130T140000Z',
      'FREQ=MONTHLY;BYDAY=5MO;COUNT=2',
      '2026-11-30 2027-03-29',
    ],
    [
      'último día del mes',
      '20261231T140000Z',
      'FREQ=MONTHLY;BYMONTHDAY=-1;COUNT=3',
      '2026-12-31 2027-01-31 2027-02-28',
    ],
    [
      'días 1 y 15',
      '20261215T140000Z',
      'FREQ=MONTHLY;BYMONTHDAY=1,15;COUNT=3',
      '2026-12-15 2027-01-01 2027-01-15',
    ],
    [
      'cuarto jueves de noviembre',
      '20261126T140000Z',
      'FREQ=YEARLY;BYMONTH=11;BYDAY=4TH;COUNT=2',
      '2026-11-26 2027-11-25',
    ],
    [
      'entre semana, diaria',
      '20261211T140000Z',
      'FREQ=DAILY;BYDAY=MO,TU,WE,TH,FR;COUNT=3',
      '2026-12-11 2026-12-14 2026-12-15',
    ],
    [
      'otro mes que el de inicio: no se inventa',
      '20261208T140000Z',
      'FREQ=YEARLY;BYMONTH=3',
      '2026-12-08',
    ],
  ])('repeticiones: %s', (_n, inicio, regla, esperado) => {
    expect(dias(inicio, regla).join(' ')).toBe(esperado);
  });

  it('una serie exportada conserva todas sus ocurrencias', () => {
    const base = {
      titulo: 'Clase',
      duracionMin: 60,
      todoElDia: false,
      notas: '',
      uidIcs: 'serie@x',
    };
    const texto = generarIcs(
      [0, 7].map((n) => ({ ...base, id: `e${n}`, inicio: AHORA + n * 86_400_000 })),
      { ahora: AHORA, zona: BOG },
    );
    expect(texto.match(/^RECURRENCE-ID:/gm)).toHaveLength(2);
    expect(analizarIcs(texto, op).eventos.map((e) => e.inicio)).toEqual([
      AHORA,
      AHORA + 7 * 86_400_000,
    ]);
    const sola = generarIcs([{ ...base, id: 'a', inicio: AHORA }], { ahora: AHORA, zona: BOG });
    expect(sola).not.toContain('RECURRENCE-ID');
  });

  it('un RRULE que no se entiende deja solo la primera ocurrencia', () => {
    const r = analizarIcs(
      calendario(
        evento(
          'DTSTART:20261210T140000Z',
          'RRULE:FREQ=MONTHLY;BYDAY=2TU;BYSETPOS=1',
          'SUMMARY:Rara',
        ),
      ),
      op,
    );
    expect(r.eventos).toHaveLength(1);
  });
});

describe('.ics: repeticiones', () => {
  it('diaria con COUNT', () => {
    const r = analizarIcs(
      calendario(
        evento('UID:d', 'DTSTART:20261208T140000Z', 'RRULE:FREQ=DAILY;COUNT=3', 'SUMMARY:Diario'),
      ),
      op,
    );
    expect(r.eventos.map((e) => e.inicio)).toEqual([
      Date.UTC(2026, 11, 8, 14),
      Date.UTC(2026, 11, 9, 14),
      Date.UTC(2026, 11, 10, 14),
    ]);
  });

  it('semanal con días, UNTIL y EXDATE', () => {
    const r = analizarIcs(
      calendario(
        evento(
          'UID:s',
          'DTSTART:20261207T140000Z', // lunes
          'RRULE:FREQ=WEEKLY;BYDAY=MO,WE;UNTIL=20261216T000000Z',
          'EXDATE:20261209T140000Z',
          'SUMMARY:Semanal',
        ),
      ),
      op,
    );
    // lun 7, (mié 9 excluido), lun 14
    expect(r.eventos.map((e) => e.inicio)).toEqual([
      Date.UTC(2026, 11, 7, 14),
      Date.UTC(2026, 11, 14, 14),
    ]);
  });

  it('mensual por día del mes y anual', () => {
    const m = analizarIcs(
      calendario(
        evento('DTSTART:20261231T140000Z', 'RRULE:FREQ=MONTHLY;COUNT=4', 'SUMMARY:Fin de mes'),
      ),
      op,
    );
    // 31 dic, (ene 31), (feb no tiene 31: se salta), mar 31
    expect(m.eventos.map((e) => new Date(e.inicio).toISOString().slice(0, 10))).toEqual([
      '2026-12-31',
      '2027-01-31',
      '2027-03-31',
      '2027-05-31',
    ]);
    const a = analizarIcs(
      calendario(
        evento('DTSTART:20261207T140000Z', 'RRULE:FREQ=YEARLY;COUNT=2', 'SUMMARY:Aniversario'),
      ),
      op,
    );
    expect(a.eventos).toHaveLength(2);
  });

  it('una serie sin fin tiene tope por serie y por ventana', () => {
    const r = analizarIcs(
      calendario(evento('DTSTART:20200101T140000Z', 'RRULE:FREQ=DAILY', 'SUMMARY:Sin fin')),
      op,
    );
    expect(r.eventos.length).toBeLessThanOrEqual(400);
    expect(r.eventos.length).toBeGreaterThan(300);
    expect(r.eventos.every((e) => e.inicio >= VENTANA.desde && e.inicio <= VENTANA.hasta)).toBe(
      true,
    );
  });

  it('la instancia modificada reemplaza a la original', () => {
    const r = analizarIcs(
      calendario(
        evento('UID:z', 'DTSTART:20261208T140000Z', 'RRULE:FREQ=DAILY;COUNT=2', 'SUMMARY:Serie'),
        evento(
          'UID:z',
          'RECURRENCE-ID:20261208T140000Z',
          'DTSTART:20261208T180000Z',
          'SUMMARY:Movida',
        ),
      ),
      op,
    );
    expect(r.eventos.map((e) => e.titulo).sort()).toEqual(['Movida', 'Serie']);
    expect(r.eventos.find((e) => e.titulo === 'Serie')!.inicio).toBe(Date.UTC(2026, 11, 9, 14));
  });

  it('con soloVentana descarta lo suelto fuera de la ventana', () => {
    const r = analizarIcs(
      calendario(
        evento('DTSTART:20150101T140000Z', 'SUMMARY:Viejo'),
        evento('DTSTART:20261210T140000Z', 'SUMMARY:Actual'),
      ),
      { ...op, soloVentana: true },
    );
    expect(r.eventos.map((e) => e.titulo)).toEqual(['Actual']);
  });
});

describe('.ics: exportación y vuelta', () => {
  const eventos = [
    {
      id: 'aaaaaaaaaaaaaaaa',
      titulo: 'Reunión; importante, urgente',
      inicio: Date.UTC(2026, 11, 10, 14, 0, 0),
      duracionMin: 60,
      todoElDia: false,
      notas: 'Línea 1\nLínea 2 con \\ barra',
      uidIcs: null,
    },
    {
      id: 'bbbbbbbbbbbbbbbb',
      titulo: 'Navidad',
      inicio: instanteDeLocal(2026, 12, 25, 0, 0, BOG),
      duracionMin: 1440,
      todoElDia: true,
      notas: '',
      uidIcs: 'externo-77@google.com',
    },
  ];

  it('genera un calendario válido con CRLF y líneas plegadas a 75 octetos', () => {
    const texto = generarIcs([{ ...eventos[0]!, titulo: 'ñ'.repeat(120) }, eventos[1]!], {
      ahora: AHORA,
      zona: BOG,
    });
    expect(texto.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(texto.endsWith('END:VCALENDAR\r\n')).toBe(true);
    for (const l of texto.split('\r\n'))
      expect(Buffer.byteLength(l, 'utf8')).toBeLessThanOrEqual(75);
    expect(texto).toContain('UID:externo-77@google.com');
    expect(texto).toContain('DTSTART;VALUE=DATE:20261225');
    expect(texto).toContain('DTEND;VALUE=DATE:20261226');
  });

  it('exportar e importar devuelve lo mismo', () => {
    const texto = generarIcs(eventos, { ahora: AHORA, zona: BOG });
    const r = analizarIcs(texto, op);
    expect(r.omitidos).toBe(0);
    expect(r.eventos).toHaveLength(2);
    const [a, b] = r.eventos;
    expect(a).toMatchObject({
      titulo: 'Reunión; importante, urgente',
      inicio: eventos[0]!.inicio,
      duracionMin: 60,
      todoElDia: false,
      notas: 'Línea 1\nLínea 2 con \\ barra',
    });
    expect(b).toMatchObject({
      titulo: 'Navidad',
      inicio: eventos[1]!.inicio,
      duracionMin: 1440,
      todoElDia: true,
      uid: 'externo-77@google.com',
    });
  });

  it('un título con saltos de línea no puede inyectar propiedades', () => {
    const texto = generarIcs(
      [{ ...eventos[0]!, titulo: 'x\r\nATTENDEE:mailto:malo@x.com\r\nEND:VEVENT' }],
      { ahora: AHORA, zona: BOG },
    );
    const lineas = texto.split('\r\n');
    expect(lineas.filter((l) => l.startsWith('ATTENDEE'))).toEqual([]);
    expect(lineas.filter((l) => l === 'END:VEVENT')).toHaveLength(1);
  });
});
