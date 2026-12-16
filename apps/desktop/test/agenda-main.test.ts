import { describe, expect, it, vi } from 'vitest';
import { MANEJADORES_AGENDA } from '../src/main/agendaIpc';
import { AvisosAgenda } from '../src/main/avisosAgenda';
import { AlmacenSecretos, type CifradoSeguro } from '../src/main/secretos';
import { COMPLETOS, textosMain } from '../src/main/textos';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const URL_OK = 'https://calendar.google.com/calendar/ical/a%40b.com/private-abc123/basic.ics';

function notificacionFalsa() {
  const creadas: { title: string; body: string; silent: boolean }[] = [];
  const clics: (() => void)[] = [];
  const deps = {
    soportada: () => true,
    crear: (o: { title: string; body: string; silent: boolean }) => {
      creadas.push(o);
      return {
        show: vi.fn(),
        on: (e: string, fn: () => void) => {
          if (e === 'click') clics.push(fn);
        },
      };
    },
    textos: () => textosMain('es'),
    alClic: vi.fn(),
  };
  return { creadas, clics, deps };
}

describe('notificación del sistema de la Agenda y del Reloj', () => {
  it('suena (no silenciosa) también con la ventana con foco: no depende de ella', () => {
    const { creadas, deps } = notificacionFalsa();
    const a = new AvisosAgenda(deps);
    expect(
      a.recordatorio({
        id: 'x',
        recordatorioId: 'y',
        motivo: '',
        sonido: 'suave',
        titulo: 'Llamar',
        programado: 1,
        disparado: 2,
        perdido: false,
      }),
    ).toBe(true);
    expect(creadas[0]).toEqual({ title: 'Recordatorio', body: 'Llamar', silent: false });
  });

  it('distingue lo perdido, las alarmas y los temporizadores, con texto por omisión', () => {
    const { creadas, deps } = notificacionFalsa();
    const a = new AvisosAgenda(deps);
    a.recordatorio({
      id: 'x',
      recordatorioId: 'y',
      motivo: '',
      sonido: 'suave',
      titulo: 'Viejo',
      programado: 1,
      disparado: 2,
      perdido: true,
    });
    a.reloj({ tipo: 'alarma', id: 'a', etiqueta: '', sonido: 'campana', disparado: 1 });
    a.reloj({
      tipo: 'temporizador',
      id: 't',
      etiqueta: 'Té\nnegro',
      sonido: 'pulso',
      disparado: 1,
    });
    expect(creadas.map((c) => [c.title, c.body])).toEqual([
      ['Recordatorio perdido', 'Viejo'],
      ['Alarma', 'Es la hora.'],
      ['Temporizador terminado', 'Té negro'],
    ]);
  });

  it('el clic trae la ventana; sin soporte o con error no rompe', () => {
    const { clics, deps } = notificacionFalsa();
    new AvisosAgenda(deps).reloj({
      tipo: 'alarma',
      id: 'a',
      etiqueta: 'x',
      sonido: 'campana',
      disparado: 1,
    });
    clics[0]!();
    expect(deps.alClic).toHaveBeenCalled();
    expect(
      new AvisosAgenda({ ...deps, soportada: () => false }).reloj({
        tipo: 'alarma',
        id: 'a',
        etiqueta: 'x',
        sonido: 'campana',
        disparado: 1,
      }),
    ).toBe(false);
    const err = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const roto = new AvisosAgenda({
      ...deps,
      crear: () => {
        throw new Error('boom');
      },
    });
    expect(
      roto.reloj({ tipo: 'alarma', id: 'a', etiqueta: 'x', sonido: 'campana', disparado: 1 }),
    ).toBe(false);
    err.mockRestore();
  });

  it('los cuatro idiomas base tienen los textos', () => {
    for (const l of ['es', 'en', 'pt', 'fr'] as const) {
      const t = COMPLETOS[l];
      for (const k of ['recordatorioTitulo', 'alarmaTitulo', 'temporizadorTitulo'] as const)
        expect(t[k].length).toBeGreaterThan(2);
    }
  });
});

describe('IPC de la Agenda: validación de argumentos', () => {
  const n = {
    agenda: new Proxy({}, { get: () => vi.fn(async () => 'ok') }),
    reloj: new Proxy({}, { get: () => vi.fn(async () => 'ok') }),
  } as never;
  const s = { guardarArchivo: vi.fn(), elegirArchivo: vi.fn() };
  const llamar = (ruta: keyof typeof MANEJADORES_AGENDA, ...a: unknown[]): unknown =>
    (MANEJADORES_AGENDA[ruta] as (n: unknown, s: unknown, ...a: unknown[]) => unknown)(n, s, ...a);

  it.each([
    ['agenda.borrarEvento', ['no-es-un-id']],
    ['agenda.borrarNota', [42]],
    ['agenda.crearEvento', ['texto']],
    ['agenda.crearEvento', [{ titulo: 'x', inicio: 'ayer', duracionMin: 5 }]],
    ['agenda.crearEvento', [{ titulo: 'x'.repeat(500), inicio: 1, duracionMin: 5 }]],
    ['agenda.crearNota', [{ cuerpo: 'x', etiquetas: 'no' }]],
    ['agenda.posponer', ['a'.repeat(16), 7]],
    ['agenda.posponer', ['zz', 5]],
    ['agenda.googleConfigurar', [{ url: 'x' }]],
    ['agenda.googleConfigurar', ['x'.repeat(3000)]],
    ['reloj.crearAlarma', [{ hora: '07:00', dias: [9], sonido: 'campana', posponerMin: 5 }]],
    ['reloj.crearAlarma', [{ hora: '07:00', dias: [], sonido: 'campana', posponerMin: 0 }]],
    ['reloj.crearTemporizador', [{ duracionMs: 5, sonido: 'pulso' }]],
    ['reloj.guardarZonas', ['UTC']],
    ['reloj.guardarZonas', [Array.from({ length: 50 }, () => 'UTC')]],
    ['reloj.pausarTemporizador', ['../etc']],
  ] as [keyof typeof MANEJADORES_AGENDA, unknown[]][])('rechaza %s con %j', async (ruta, args) => {
    await expect((async () => llamar(ruta, ...args))()).rejects.toThrowError(/Argumento no válido/);
  });

  it('acepta argumentos correctos', async () => {
    const id = 'a1b2c3d4e5f60708';
    await expect(llamar('agenda.borrarEvento', id)).resolves.toBe('ok');
    await expect(llamar('agenda.posponer', id, 10)).resolves.toBe('ok');
    await expect(llamar('agenda.googleConfigurar', URL_OK)).resolves.toBe('ok');
    await expect(
      llamar('reloj.crearTemporizador', { etiqueta: '', duracionMs: 60_000, sonido: 'pulso' }),
    ).resolves.toBe('ok');
  });
});

describe('secreto de Google Calendar en el almacén cifrado', () => {
  const cifrado: CifradoSeguro = {
    isEncryptionAvailable: () => true,
    encryptString: (t) => Buffer.from(`cifrado:${Buffer.from(t).toString('base64')}`),
    decryptString: (b) => Buffer.from(b.toString().replace('cifrado:', ''), 'base64').toString(),
  };

  it('guarda cifrado (nunca en claro), rechaza lo que no es de Google y devuelve solo el final', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'sec-'));
    try {
      const a = new AlmacenSecretos(dir, null, cifrado);
      await expect(a.guardar('agenda:google', 'https://evil.example/x.ics')).rejects.toThrow();
      await expect(
        a.guardar(
          'agenda:google',
          'http://calendar.google.com/calendar/ical/a%40b.com/private-x/basic.ics',
        ),
      ).rejects.toThrow();
      await a.guardar('agenda:google', URL_OK);
      expect(await a.leer('agenda:google')).toBe(URL_OK);
      const { readFileSync, readdirSync } = await import('node:fs');
      const crudo = readFileSync(join(dir, readdirSync(dir)[0]!), 'utf8');
      expect(crudo).not.toContain('calendar.google.com');
      expect(a.hay('agenda:google')).toBe(true);
      await a.borrar('agenda:google');
      expect(a.hay('agenda:google')).toBe(false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
