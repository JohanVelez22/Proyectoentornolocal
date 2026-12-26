import { describe, expect, it, vi } from 'vitest';
import { esErrorWolf } from '../src/errores';
import {
  bajarIcal,
  validarUrlGoogleIcal,
  type FetchIcal,
  type RespuestaIcal,
} from '../src/agenda/google';
import { LIMITES_AGENDA } from '../src/agenda/tipos';

const BUENA =
  'https://calendar.google.com/calendar/ical/persona%40gmail.com/private-abc123def456/basic.ics';

describe('Google Calendar: validación de la dirección secreta', () => {
  it('acepta la dirección secreta de Google y la de un calendario público', () => {
    expect(validarUrlGoogleIcal(BUENA)).toBe(BUENA);
    expect(validarUrlGoogleIcal(`  ${BUENA}  `)).toBe(BUENA);
    expect(
      validarUrlGoogleIcal(
        'https://calendar.google.com/calendar/ical/es.co%23holiday%40group.v.calendar.google.com/public/basic.ics',
      ),
    ).not.toBeNull();
  });

  it.each([
    ['http en vez de https', BUENA.replace('https:', 'http:')],
    ['otro servidor', 'https://example.com/calendar/ical/a%40b.com/private-abc/basic.ics'],
    [
      'subdominio engañoso',
      'https://calendar.google.com.evil.com/calendar/ical/a%40b.com/private-abc/basic.ics',
    ],
    [
      'dominio con sufijo',
      'https://evilcalendar.google.com/calendar/ical/a%40b.com/private-abc/basic.ics',
    ],
    [
      'credenciales en la URL',
      'https://usuario:clave@calendar.google.com/calendar/ical/a%40b.com/private-abc/basic.ics',
    ],
    [
      'usuario sin clave',
      'https://calendar.google.com@evil.com/calendar/ical/a%40b.com/private-abc/basic.ics',
    ],
    ['puerto', 'https://calendar.google.com:8443/calendar/ical/a%40b.com/private-abc/basic.ics'],
    ['parámetros', `${BUENA}?redirect=https://evil.com`],
    ['ancla', `${BUENA}#x`],
    ['ruta que no es de iCal', 'https://calendar.google.com/calendar/u/0/r'],
    ['recorrido de rutas', 'https://calendar.google.com/calendar/ical/../../evil/basic.ics'],
    ['sin extensión .ics', 'https://calendar.google.com/calendar/ical/a%40b.com/private-abc/basic'],
    ['esquema de archivo', 'file:///C:/calendario.ics'],
    ['javascript', 'javascript:alert(1)'],
    [
      'barra invertida',
      'https://calendar.google.com\\@evil.com/calendar/ical/a%40b.com/private-abc/basic.ics',
    ],
    ['salto de línea', `${BUENA}\nX-Header: 1`],
    ['vacía', ''],
    ['solo espacios', '   '],
    ['no es una URL', 'calendario de google'],
    [
      'demasiado larga',
      `https://calendar.google.com/calendar/ical/${'a'.repeat(3000)}/private-abc/basic.ics`,
    ],
  ])('rechaza %s', (_motivo, url) => {
    expect(validarUrlGoogleIcal(url)).toBeNull();
  });

  it('rechaza lo que no es texto', () => {
    expect(validarUrlGoogleIcal(undefined)).toBeNull();
    expect(validarUrlGoogleIcal(42)).toBeNull();
    expect(validarUrlGoogleIcal({ toString: () => BUENA })).toBeNull();
  });
});

function respuesta(
  cuerpo: string | Uint8Array[],
  extra: Partial<RespuestaIcal> & { status?: number } = {},
): RespuestaIcal {
  const trozos = typeof cuerpo === 'string' ? [new TextEncoder().encode(cuerpo)] : cuerpo;
  return {
    status: extra.status ?? 200,
    headers: extra.headers ?? { get: () => null },
    body:
      extra.body !== undefined
        ? extra.body
        : new ReadableStream<Uint8Array>({
            start(c) {
              for (const t of trozos) c.enqueue(t);
              c.close();
            },
          }),
  };
}

describe('Google Calendar: descarga', () => {
  it('baja el texto con las opciones seguras (sin seguir redirecciones)', async () => {
    const buscar = vi.fn<FetchIcal>(async () => respuesta('BEGIN:VCALENDAR\r\nEND:VCALENDAR'));
    const texto = await bajarIcal(BUENA, buscar);
    expect(texto).toContain('BEGIN:VCALENDAR');
    const [url, init] = buscar.mock.calls[0]!;
    expect(url).toBe(BUENA);
    expect(init.redirect).toBe('manual');
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it('una redirección o un error HTTP fallan sin mencionar la dirección', async () => {
    for (const status of [301, 302, 403, 404, 500]) {
      const buscar: FetchIcal = async () => respuesta('', { status });
      try {
        await bajarIcal(BUENA, buscar);
        expect.unreachable();
      } catch (e) {
        expect(esErrorWolf(e) && e.codigo).toBe('agenda.google_fallo');
        expect(String((e as Error).message)).not.toContain('private-');
        expect(JSON.stringify((e as { datos?: unknown }).datos ?? {})).not.toContain('private-');
      }
    }
  });

  it('un fallo de red no filtra la dirección en el error', async () => {
    const buscar: FetchIcal = async (url) => {
      throw new Error(`ECONNREFUSED ${url}`);
    };
    try {
      await bajarIcal(BUENA, buscar);
      expect.unreachable();
    } catch (e) {
      expect(esErrorWolf(e) && e.codigo).toBe('agenda.google_fallo');
      expect((e as Error).message).not.toContain('calendar.google.com');
      expect((e as Error).cause).toBeUndefined();
    }
  });

  it('corta por el tamaño declarado y por el recibido', async () => {
    const declarado: FetchIcal = async () =>
      respuesta('x', {
        headers: {
          get: (n) => (n === 'content-length' ? String(LIMITES_AGENDA.googleBytes + 1) : null),
        },
      });
    await expect(bajarIcal(BUENA, declarado)).rejects.toMatchObject({
      codigo: 'agenda.google_grande',
    });
    const trozo = new Uint8Array(1024 * 1024);
    const sinAviso: FetchIcal = async () => respuesta(Array.from({ length: 12 }, () => trozo));
    await expect(bajarIcal(BUENA, sinAviso)).rejects.toMatchObject({
      codigo: 'agenda.google_grande',
    });
  });

  it('el plazo se cumple: sin respuesta, falla con su código', async () => {
    vi.useFakeTimers();
    try {
      const colgado: FetchIcal = (_u, init) =>
        new Promise((_res, rej) =>
          init.signal.addEventListener('abort', () => rej(new Error('abortado'))),
        );
      const p = bajarIcal(BUENA, colgado).catch((e: unknown) => e);
      await vi.advanceTimersByTimeAsync(LIMITES_AGENDA.googlePlazoMs + 10);
      const e = await p;
      expect(esErrorWolf(e) && e.codigo).toBe('agenda.google_plazo');
    } finally {
      vi.useRealTimers();
    }
  });

  it('una respuesta sin cuerpo es un fallo', async () => {
    const buscar: FetchIcal = async () => respuesta('', { body: null });
    await expect(bajarIcal(BUENA, buscar)).rejects.toMatchObject({ codigo: 'agenda.google_fallo' });
  });
});
