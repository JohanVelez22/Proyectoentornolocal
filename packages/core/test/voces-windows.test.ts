import { mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { leerCabeceraWav } from '../src/herramientas/audioWav';
import type { Ejecutor } from '../src/plataforma/tipos';
import {
  esIdVozWindows,
  interpretarVocesWindows,
  prepararTextoWindows,
  ritmoSapi,
  SCRIPT_HABLAR_WINDOWS,
  SCRIPT_LISTAR_VOCES,
  VocesWindows,
} from '../src/plataforma/vocesWin';

/**
 * Voces de Windows sin descarga (P4a). Nunca se lanza la PowerShell de verdad ni suena nada: el
 * ejecutor es un doble que anota lo recibido y escribe el WAV que escribiría Windows.
 */
const ENV = { SystemRoot: 'C:\\Windows' };
const POWERSHELL = 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe';

const SALIDA_LISTA = JSON.stringify([
  {
    o: 'sapi',
    id: 'Microsoft Sabina Desktop',
    n: 'Microsoft Sabina Desktop',
    l: 'es-MX',
    g: 'Female',
  },
  {
    o: 'onecore',
    id: 'HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Speech_OneCore\\Voices\\Tokens\\MSTTS_V110_esMX_RaulM',
    n: 'Microsoft Raul',
    l: 'es-MX',
    g: 'Male',
  },
  { o: 'onecore', id: 'x\\MSTTS_V110_esMX_RaulM', n: 'Repetida', l: 'es-MX', g: 'Male' },
  { o: 'sapi', id: "Voz'; Remove-Item C:\\ -Recurse", n: 'Mala', l: 'es-ES', g: 'Male' },
  { o: 'otra', id: 'X', n: 'X', l: 'es-ES', g: 'Male' },
  { o: 'sapi', id: 'Sin idioma', n: 'Sin idioma', l: '../..', g: 'Male' },
]);

/** WAV como el de Windows: `fmt ` de 18 bytes (cabecera de 46). */
function wavWindows(muestras = 1600, hz = 16_000): Buffer {
  const datos = muestras * 2;
  const b = Buffer.alloc(46 + datos);
  b.write('RIFF', 0, 'latin1');
  b.writeUInt32LE(38 + datos, 4);
  b.write('WAVEfmt ', 8, 'latin1');
  b.writeUInt32LE(18, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(hz, 24);
  b.writeUInt32LE(hz * 2, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.writeUInt16LE(0, 36);
  b.write('data', 38, 'latin1');
  b.writeUInt32LE(datos, 42);
  return b;
}

interface Llamada {
  cmd: string;
  args: string[];
  entrada?: string;
  cwd?: string;
}

describe('voces de Windows (SAPI y OneCore)', () => {
  let base: string;
  beforeEach(async () => {
    base = await mkdtemp(path.join(os.tmpdir(), 'pel-vozwin-'));
  });
  afterEach(async () => {
    await rm(base, { recursive: true, force: true });
  });

  function crear(
    responder: (l: Llamada) => Promise<number> | number = () => 0,
    plataforma: NodeJS.Platform = 'win32',
  ) {
    const llamadas: Llamada[] = [];
    const ejecutar: Ejecutor = async (cmd, args, opts) => {
      const l: Llamada = {
        cmd,
        args,
        ...(opts?.entrada !== undefined ? { entrada: opts.entrada } : {}),
        ...(opts?.cwd !== undefined ? { cwd: opts.cwd } : {}),
      };
      llamadas.push(l);
      if (args.includes(SCRIPT_LISTAR_VOCES)) {
        return { codigo: 0, stdout: SALIDA_LISTA, stderr: '' } as Awaited<ReturnType<Ejecutor>>;
      }
      const codigo = await responder(l);
      return { codigo, stdout: '', stderr: '' } as Awaited<ReturnType<Ejecutor>>;
    };
    const v = new VocesWindows({
      ejecutar,
      env: ENV,
      plataforma,
      carpetaTemporal: async () => base,
    });
    return { v, llamadas };
  }
  const peticionDe = (l: Llamada): Record<string, unknown> =>
    JSON.parse(Buffer.from(l.entrada ?? '', 'base64').toString('utf8')) as Record<string, unknown>;
  const escribeWav = async (l: Llamada): Promise<number> => {
    await writeFile(String(peticionDe(l)['f']), wavWindows());
    return 0;
  };

  it('los scripts son constantes, sin compilar nada y sin nada de fuera dentro', () => {
    for (const s of [SCRIPT_LISTAR_VOCES, SCRIPT_HABLAR_WINDOWS]) {
      expect(s).not.toMatch(/Add-Type|csc\.exe|LoadFile|LoadFrom|Invoke-Expression|iex\b/i);
      expect(s).not.toContain('"');
      expect(s).toContain("[Reflection.Assembly]::LoadWithPartialName('System.Speech')");
    }
    // El texto y la voz se leen de la entrada estándar como datos, nunca del propio script.
    expect(SCRIPT_HABLAR_WINDOWS).toContain('[Console]::In.ReadToEnd()');
    expect(SCRIPT_HABLAR_WINDOWS).toContain('FromBase64String');
  });

  it('lista las voces instaladas por la PowerShell de System32 y descarta lo que no tiene buena forma', async () => {
    const { v, llamadas } = crear();
    const voces = await v.listar();
    expect(voces).toEqual([
      {
        id: 'sapi:Microsoft Sabina Desktop',
        origen: 'sapi',
        nombre: 'Microsoft Sabina Desktop',
        idioma: 'es-MX',
        genero: 'f',
      },
      {
        id: 'onecore:MSTTS_V110_esMX_RaulM',
        origen: 'onecore',
        nombre: 'Microsoft Raul',
        idioma: 'es-MX',
        genero: 'm',
      },
    ]);
    expect(llamadas[0]!.cmd).toBe(POWERSHELL);
    expect(llamadas[0]!.args).toEqual([
      '-NoProfile',
      '-NonInteractive',
      '-Command',
      SCRIPT_LISTAR_VOCES,
    ]);
    // Se recuerda un rato: la segunda vez no se lanza nada.
    await v.listar();
    expect(llamadas).toHaveLength(1);
    await v.listar(true);
    expect(llamadas).toHaveLength(2);
    expect(interpretarVocesWindows('no es json')).toEqual([]);
    expect(interpretarVocesWindows('{"o":"sapi"}')).toEqual([]);
  });

  it('fuera de Windows no hay voces ni se lanza nada', async () => {
    const { v, llamadas } = crear(() => 0, 'linux');
    expect(v.disponible).toBe(false);
    expect(await v.listar()).toEqual([]);
    await expect(
      v.sintetizar({ voz: 'sapi:Microsoft Sabina Desktop', texto: 'hola', velocidad: 1 }),
    ).rejects.toMatchObject({ codigo: 'herramientas.voz_no_instalada' });
    expect(llamadas).toHaveLength(0);
  });

  it('lee con una voz: el texto, la voz y el archivo viajan por la entrada estándar, y el WAV sale canónico', async () => {
    const { v, llamadas } = crear(escribeWav);
    const texto = 'Hola \'señor\'; $(calc.exe) `n "comillas" 你好';
    const r = await v.sintetizar({ voz: 'onecore:MSTTS_V110_esMX_RaulM', texto, velocidad: 1.5 });
    const l = llamadas[0]!;
    expect(l.cmd).toBe(POWERSHELL);
    expect(l.args).toEqual(['-NoProfile', '-NonInteractive', '-Command', SCRIPT_HABLAR_WINDOWS]);
    // Nada del texto ni de la voz en la línea de comandos.
    expect(l.args.join(' ')).not.toContain('calc.exe');
    expect(l.args.join(' ')).not.toContain('RaulM');
    expect(l.entrada).toMatch(/^[A-Za-z0-9+/=]+$/);
    const p = peticionDe(l);
    expect(p).toMatchObject({ o: 'onecore', id: 'MSTTS_V110_esMX_RaulM', t: texto, v: 1.5 });
    expect(path.dirname(String(p['f']))).toBe(l.cwd);
    expect(path.relative(base, String(p['f'])).startsWith('..')).toBe(false);
    // Cabecera de 44 bytes aunque Windows escriba 46.
    expect(leerCabeceraWav(r.wav)).toMatchObject({ canales: 1, frecuenciaHz: 16_000 });
    expect(r.wav.byteLength).toBe(44 + 3200);
    expect(r.segundos).toBeCloseTo(0.1, 5);
    // La carpeta temporal propia ya no existe.
    expect(await readdir(base)).toEqual([]);

    const sapi = crear(escribeWav);
    await sapi.v.sintetizar({ voz: 'sapi:Microsoft Sabina Desktop', texto: 'Hola', velocidad: 2 });
    expect(peticionDe(sapi.llamadas[0]!)).toMatchObject({
      o: 'sapi',
      id: 'Microsoft Sabina Desktop',
      r: ritmoSapi(2),
    });
  });

  it('rechaza ids, textos y velocidades fuera de lo admitido sin lanzar nada', async () => {
    const { v, llamadas } = crear(escribeWav);
    for (const voz of [
      'Microsoft Sabina',
      "sapi:x'; calc",
      'onecore:..\\..\\x',
      'onecore:',
      'sapi:' + 'a'.repeat(81),
    ]) {
      expect(esIdVozWindows(voz), voz).toBe(false);
      await expect(v.sintetizar({ voz, texto: 'hola', velocidad: 1 })).rejects.toMatchObject({
        codigo: 'herramientas.voz_no_instalada',
      });
    }
    const voz = 'sapi:Microsoft Sabina Desktop';
    await expect(v.sintetizar({ voz, texto: ' \n\t ', velocidad: 1 })).rejects.toMatchObject({
      codigo: 'herramientas.voz_texto_vacio',
    });
    await expect(
      v.sintetizar({ voz, texto: 'a'.repeat(5001), velocidad: 1 }),
    ).rejects.toMatchObject({ codigo: 'herramientas.voz_texto_largo' });
    for (const velocidad of [0.4, 2.1, Number.NaN]) {
      await expect(v.sintetizar({ voz, texto: 'hola', velocidad })).rejects.toMatchObject({
        codigo: 'herramientas.voz_fallo',
      });
    }
    expect(llamadas).toHaveLength(0);
    expect(prepararTextoWindows('a\u0000b\r\n  c\u0085d')).toBe('a b c d');
    expect(ritmoSapi(1)).toBe(0);
    expect(ritmoSapi(0.5)).toBe(-6);
    expect(ritmoSapi(2)).toBe(6);
  });

  it('una voz que ya no está, un fallo del programa o un WAV que no lo es dan su error y limpian', async () => {
    const falta = crear(() => 3);
    await expect(
      falta.v.sintetizar({ voz: 'sapi:Microsoft Sabina Desktop', texto: 'hola', velocidad: 1 }),
    ).rejects.toMatchObject({ codigo: 'herramientas.voz_no_instalada' });
    const falla = crear(() => 1);
    await expect(
      falla.v.sintetizar({ voz: 'sapi:Microsoft Sabina Desktop', texto: 'hola', velocidad: 1 }),
    ).rejects.toMatchObject({ codigo: 'herramientas.voz_fallo' });
    const raro = crear(async (l) => {
      await writeFile(
        String(peticionDe(l)['f']),
        'esto no es un WAV, ni de lejos, de verdad que no',
      );
      return 0;
    });
    await expect(
      raro.v.sintetizar({ voz: 'sapi:Microsoft Sabina Desktop', texto: 'hola', velocidad: 1 }),
    ).rejects.toMatchObject({ codigo: 'herramientas.voz_fallo' });
    expect(await readdir(base)).toEqual([]);
  });

  it('una síntesis a la vez y cancelar corta solo la de la ventana', async () => {
    let soltar: () => void = () => undefined;
    const { v } = crear(
      () =>
        new Promise<number>((res) => {
          soltar = () => res(1);
        }),
    );
    const voz = 'sapi:Microsoft Sabina Desktop';
    const primera = v.sintetizar({ voz, texto: 'hola', velocidad: 1 });
    await new Promise((r) => setTimeout(r, 20));
    await expect(v.sintetizar({ voz, texto: 'otra', velocidad: 1 })).rejects.toMatchObject({
      codigo: 'herramientas.voz_ocupada',
    });
    v.cancelar();
    soltar();
    await expect(primera).rejects.toMatchObject({ codigo: 'herramientas.voz_cancelada' });
    // Ya libre: una señal ya abortada no llega a lanzar nada.
    const ctl = new AbortController();
    ctl.abort();
    await expect(
      v.sintetizar({ voz, texto: 'hola', velocidad: 1, senal: ctl.signal }),
    ).rejects.toMatchObject({ codigo: 'herramientas.voz_cancelada' });
  });
});
