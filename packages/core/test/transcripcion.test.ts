import { mkdir, readdir, readFile, symlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  carpetaTemporalTranscripcion,
  FORMATOS_AUDIO,
  Transcripcion,
  type DependenciasTranscripcion,
} from '../src/herramientas/transcripcion';
import { lanzadorFalso, type ContextoFalso } from './proceso-falso';
import { carpetaTemporal } from './temporales';

/** Voz a texto (G2d): sin whisper.cpp real; el proceso es un doble. */

/** WAV de 16 kHz, mono, 16 bits, de `segundos` segundos de silencio. */
function wav(segundos: number, hz = 16_000, canales = 1): Uint8Array {
  const datos = Math.floor(segundos * hz) * canales * 2;
  const b = Buffer.alloc(44 + datos);
  b.write('RIFF', 0, 'latin1');
  b.writeUInt32LE(36 + datos, 4);
  b.write('WAVEfmt ', 8, 'latin1');
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(canales, 22);
  b.writeUInt32LE(hz, 24);
  b.writeUInt32LE(hz * canales * 2, 28);
  b.writeUInt16LE(canales * 2, 32);
  b.writeUInt16LE(16, 34);
  b.write('data', 36, 'latin1');
  b.writeUInt32LE(datos, 40);
  return new Uint8Array(b);
}

describe('Transcripcion', () => {
  let base: string;
  let carpetaAudio: string;
  const exe = path.resolve('whisper-cli-falso.exe');
  const modelo = path.resolve('ggml-tiny-falso.bin');
  beforeEach(async () => {
    base = await carpetaTemporal('pel-stt-');
    carpetaAudio = await carpetaTemporal('pel-stt-audio-');
  });

  /** Comportamiento de whisper-cli: deja el `.txt` y el `.srt` en el prefijo de `-of` y sale. */
  const respuestaOk =
    (txt = 'Hola mundo.', srt = '1\n00:00:00,000 --> 00:00:02,000\nHola mundo.\n') =>
    async (c: ContextoFalso): Promise<void> => {
      // `-of` es relativo a la carpeta propia (el cwd del proceso).
      const prefijo = path.join(c.llamada.cwd, c.llamada.args[c.llamada.args.indexOf('-of') + 1]!);
      c.errorEstandar('whisper_full: auto-detected language: es (p = 0.97)\n');
      c.errorEstandar('whisper_print_progress_callback: progress =  10%\n');
      c.errorEstandar('whisper_print_progress_callback: progress = 100%\n');
      await writeFile(`${prefijo}.txt`, txt);
      await writeFile(`${prefijo}.srt`, srt);
      c.salir(0);
    };

  const crear = (
    comportamiento: (c: ContextoFalso) => void | Promise<void>,
    extra: Partial<DependenciasTranscripcion> = {},
  ): { t: Transcripcion; llamadas: ReturnType<typeof lanzadorFalso>['llamadas'] } => {
    const f = lanzadorFalso(comportamiento);
    return {
      llamadas: f.llamadas,
      t: new Transcripcion({
        rutaWhisper: async () => exe,
        integridadWhisper: async () => 'ok',
        rutaModelo: async () => modelo,
        integridadModelo: async () => 'ok',
        carpetaTemporal: () => carpetaTemporalTranscripcion(base),
        hilos: () => 4,
        lanzar: f.lanzar,
        ...extra,
      }),
    };
  };
  const audio = async (nombre = 'nota.wav', contenido: Uint8Array = wav(1)): Promise<string> => {
    const ruta = path.join(carpetaAudio, nombre);
    await writeFile(ruta, contenido);
    return ruta;
  };

  it('transcribe un archivo: copia el audio a la carpeta propia y pasa rutas relativas a ella, texto, subtítulos y progreso', async () => {
    const { t, llamadas } = crear(respuestaOk());
    const ruta = await audio();
    const avances: number[] = [];
    const r = await t.transcribirArchivo(ruta, {
      modelo: 'tiny',
      idioma: 'auto',
      alProgreso: (p) => avances.push(p),
    });
    expect(r.texto).toBe('Hola mundo.');
    expect(r.srt).toContain('00:00:00,000 --> 00:00:02,000');
    expect(r.idiomaDetectado).toBe('es');
    expect(avances).toEqual([10, 100]);
    expect(llamadas).toHaveLength(1);
    const l = llamadas[0]!;
    expect(l.exe).toBe(exe);
    expect(l.conEntrada).toBe(false);
    // Argumentos FIJOS: ni el nombre ni la ruta del audio del usuario viajan en la línea de comandos
    // (en Windows la página de códigos ANSI los estropearía): se copia como `entrada.<ext>`.
    expect(l.args.slice(0, 8)).toEqual([
      '-m',
      modelo,
      '-f',
      'entrada.wav',
      '-l',
      'auto',
      '-t',
      '4',
    ]);
    expect(l.args.slice(8)).toEqual(['-of', 'salida', '-otxt', '-osrt', '-pp', '-np']);
    // La salida va a una carpeta propia que ya no existe; el audio original queda intacto.
    expect(path.relative(base, l.cwd).startsWith('..')).toBe(false);
    expect(l.cwd).not.toBe(path.resolve(base));
    expect(await readdir(base)).toEqual([]);
    expect(await readdir(carpetaAudio)).toEqual(['nota.wav']);
  });

  it('el audio del usuario se copia a la carpeta propia con su extensión; su ruta (con tildes o emojis) no viaja al programa', async () => {
    let copiado: Buffer | null = null;
    const { t, llamadas } = crear(async (c) => {
      copiado = await readFile(path.join(c.llamada.cwd, 'entrada.mp3'));
      await respuestaOk()(c);
    });
    const ruta = await audio('reunión ñandú 🎤.MP3', wav(1));
    await t.transcribirArchivo(ruta, { modelo: 'tiny', idioma: 'es' });
    expect(llamadas[0]!.args[llamadas[0]!.args.indexOf('-f') + 1]).toBe('entrada.mp3');
    expect(llamadas[0]!.args.join(' ')).not.toContain('reunión');
    expect(copiado).toEqual(await readFile(ruta));
    expect(await readdir(carpetaAudio)).toEqual(['reunión ñandú 🎤.MP3']);
    expect(await readdir(base)).toEqual([]);
  });

  it('un modelo en una ruta que la página de códigos ANSI no representa da un error claro y no se copia ni se lanza nada', async () => {
    const { t, llamadas } = crear(respuestaOk(), {
      rutaModelo: async () => path.join(base, 'Usuarios', '日本語', 'ggml-tiny.bin'),
    });
    await expect(
      t.transcribirArchivo(await audio(), { modelo: 'tiny', idioma: 'es' }),
    ).rejects.toMatchObject({ codigo: 'herramientas.transcripcion_ruta_modelo' });
    expect(llamadas).toEqual([]);
    expect(await readdir(base)).toEqual([]);
    // Con tildes de Europa occidental (Windows-1252) sí vale.
    const bien = crear(respuestaOk(), {
      rutaModelo: async () => path.join(base, 'Usuarios', 'José Peña', 'ggml-tiny.bin'),
    });
    await bien.t.transcribirArchivo(await audio(), { modelo: 'tiny', idioma: 'es' });
    expect(bien.llamadas).toHaveLength(1);
  });

  it('el modelo se valida contra la página ANSI real del sistema (1251: cirílico sí, ñ no)', async () => {
    const con = (d: string) =>
      crear(respuestaOk(), {
        rutaModelo: async () => path.join(base, 'Usuarios', d, 'ggml-tiny.bin'),
        paginaAnsi: async () => 1251,
      });
    const ok = con('Иван');
    await ok.t.transcribirArchivo(await audio(), { modelo: 'tiny', idioma: 'es' });
    expect(ok.llamadas).toHaveLength(1);
    const mal = con('Peña');
    await expect(
      mal.t.transcribirArchivo(await audio(), { modelo: 'tiny', idioma: 'es' }),
    ).rejects.toMatchObject({ codigo: 'herramientas.transcripcion_ruta_modelo' });
    expect(mal.llamadas).toEqual([]);
  });

  it('solo acepta los formatos que whisper.cpp decodifica y explica los demás', async () => {
    const { t, llamadas } = crear(respuestaOk());
    expect([...FORMATOS_AUDIO]).toEqual(['wav', 'mp3', 'ogg', 'flac']);
    for (const nombre of ['nota.m4a', 'video.mp4', 'a.aac', 'sin-extension']) {
      const ruta = await audio(nombre);
      await expect(
        t.transcribirArchivo(ruta, { modelo: 'tiny', idioma: 'es' }),
        nombre,
      ).rejects.toMatchObject({
        codigo: 'herramientas.transcripcion_formato',
        datos: { formatos: 'wav, mp3, ogg, flac' },
      });
    }
    for (const bien of ['a.MP3', 'b.ogg', 'c.flac']) {
      const ruta = await audio(bien);
      await t.transcribirArchivo(ruta, { modelo: 'tiny', idioma: 'es' });
    }
    expect(llamadas).toHaveLength(3);
  });

  it('rechaza rutas relativas, archivos que no existen, vacíos, carpetas y enlaces', async () => {
    const { t, llamadas } = crear(respuestaOk());
    const opciones = { modelo: 'tiny', idioma: 'es' };
    for (const mala of ['nota.wav', '..\\nota.wav', '', 'C:\\x\0.wav']) {
      await expect(t.transcribirArchivo(mala, opciones), mala).rejects.toMatchObject({
        codigo: 'herramientas.transcripcion_archivo',
      });
    }
    await expect(
      t.transcribirArchivo(path.join(carpetaAudio, 'no-existe.wav'), opciones),
    ).rejects.toMatchObject({ codigo: 'herramientas.transcripcion_archivo' });
    await expect(
      t.transcribirArchivo(await audio('vacio.wav', new Uint8Array()), opciones),
    ).rejects.toMatchObject({ codigo: 'herramientas.transcripcion_vacia' });
    const carpeta = path.join(carpetaAudio, 'carpeta.wav');
    await mkdir(carpeta);
    await expect(t.transcribirArchivo(carpeta, opciones)).rejects.toMatchObject({
      codigo: 'herramientas.transcripcion_archivo',
    });
    const real = await audio('real.wav');
    const enlace = path.join(carpetaAudio, 'enlace.wav');
    try {
      await symlink(real, enlace);
      await expect(t.transcribirArchivo(enlace, opciones)).rejects.toMatchObject({
        codigo: 'herramientas.transcripcion_archivo',
      });
    } catch (e) {
      // Sin permiso para crear enlaces (Windows sin modo de desarrollador): no hay caso que probar.
      if ((e as NodeJS.ErrnoException).code !== 'EPERM') throw e;
    }
    expect(llamadas).toEqual([]);
  });

  it('modelo e idioma salen de listas cerradas; sin programa, sin modelo o alterados no se lanza nada', async () => {
    const { t, llamadas } = crear(respuestaOk());
    const ruta = await audio();
    for (const [modelo, idioma] of [
      ['../x', 'es'],
      ['large', 'es'],
      ['tiny', 'es; calc'],
      ['tiny', '--help'],
      ['tiny', 'xx'],
    ] as const) {
      await expect(
        t.transcribirArchivo(ruta, { modelo, idioma }),
        `${modelo} ${idioma}`,
      ).rejects.toMatchObject({
        codigo: 'herramientas.transcripcion_fallo',
      });
    }
    const sinMotor = crear(respuestaOk(), { rutaWhisper: async () => null });
    await expect(
      sinMotor.t.transcribirArchivo(ruta, { modelo: 'tiny', idioma: 'es' }),
    ).rejects.toMatchObject({ codigo: 'herramientas.transcripcion_sin_motor' });
    const sinModelo = crear(respuestaOk(), { rutaModelo: async () => null });
    await expect(
      sinModelo.t.transcribirArchivo(ruta, { modelo: 'tiny', idioma: 'es' }),
    ).rejects.toMatchObject({ codigo: 'herramientas.transcripcion_sin_modelo' });
    for (const extra of [
      { integridadWhisper: async () => 'alterado' as const },
      { integridadModelo: async () => 'ausente' as const },
      { rutaWhisper: async () => 'whisper-relativo.exe' },
    ]) {
      const c = crear(respuestaOk(), extra);
      await expect(
        c.t.transcribirArchivo(ruta, { modelo: 'tiny', idioma: 'es' }),
      ).rejects.toMatchObject({ codigo: 'herramientas.transcripcion_fallo' });
      expect(c.llamadas).toEqual([]);
    }
    expect(llamadas).toEqual([]);
  });

  it('un código de salida distinto de cero es un fallo sin el detalle del programa', async () => {
    const { t } = crear((c) => {
      c.errorEstandar('error: no se pudo abrir C:\\Users\\secreto\\modelo.bin\n');
      c.salir(3);
    });
    const e = await t
      .transcribirArchivo(await audio(), { modelo: 'tiny', idioma: 'es' })
      .catch((x: unknown) => x);
    expect(e).toMatchObject({ codigo: 'herramientas.transcripcion_fallo' });
    expect(String((e as Error).message)).not.toContain('secreto');
    expect(await readdir(base)).toEqual([]);
  });

  it('cancelar mata solo ese proceso y limpia; una segunda transcripción espera su turno', async () => {
    const { t, llamadas } = crear(() => undefined);
    const ruta = await audio();
    const primera = t.transcribirArchivo(ruta, { modelo: 'tiny', idioma: 'es' }).then(
      () => null,
      (e: unknown) => e,
    );
    await new Promise((r) => setTimeout(r, 30));
    await expect(
      t.transcribirArchivo(ruta, { modelo: 'tiny', idioma: 'es' }),
    ).rejects.toMatchObject({ codigo: 'herramientas.transcripcion_ocupada' });
    t.cancelar();
    expect(await primera).toMatchObject({ codigo: 'herramientas.transcripcion_cancelada' });
    expect(llamadas).toHaveLength(1);
    expect(llamadas[0]!.killed).toBe(true);
    expect(await readdir(base)).toEqual([]);
  });

  it('cancelar() (la herramienta de la ventana) no mata una transcripción con señal propia (dictado o Telegram)', async () => {
    const { t, llamadas } = crear(() => undefined);
    const ruta = await audio();
    const ctl = new AbortController();
    const ajena = t
      .transcribirArchivo(ruta, { modelo: 'tiny', idioma: 'es', senal: ctl.signal })
      .then(
        () => null,
        (e: unknown) => e,
      );
    await new Promise((r) => setTimeout(r, 30));
    t.cancelar();
    await new Promise((r) => setTimeout(r, 30));
    expect(llamadas[0]!.killed).toBe(false);
    ctl.abort();
    expect(await ajena).toMatchObject({ codigo: 'herramientas.transcripcion_cancelada' });
    expect(llamadas[0]!.killed).toBe(true);
    expect(await readdir(base)).toEqual([]);
  });

  it('el plazo mata el proceso y dice cuántos segundos eran', async () => {
    const { t, llamadas } = crear(() => undefined, { plazoMs: 40 });
    await expect(
      t.transcribirArchivo(await audio(), { modelo: 'tiny', idioma: 'es' }),
    ).rejects.toMatchObject({ codigo: 'herramientas.transcripcion_plazo' });
    expect(llamadas[0]!.killed).toBe(true);
    expect(await readdir(base)).toEqual([]);
  });

  it('una señal ya cancelada no lanza nada', async () => {
    const { t, llamadas } = crear(respuestaOk());
    const c = new AbortController();
    c.abort();
    await expect(
      t.transcribirArchivo(await audio(), { modelo: 'tiny', idioma: 'es', senal: c.signal }),
    ).rejects.toMatchObject({ codigo: 'herramientas.transcripcion_cancelada' });
    expect(llamadas).toEqual([]);
  });

  it('grabación del micrófono: solo un WAV mono de 16 kHz, escrito en la carpeta propia', async () => {
    const { t, llamadas } = crear(respuestaOk('Texto grabado.'));
    const r = await t.transcribirGrabacion(wav(2), { modelo: 'base', idioma: 'es' });
    expect(r.texto).toBe('Texto grabado.');
    expect(llamadas[0]!.args[llamadas[0]!.args.indexOf('-f') + 1]).toBe('entrada.wav');
    expect(path.relative(base, llamadas[0]!.cwd).startsWith('..')).toBe(false);
    expect(await readdir(base)).toEqual([]);
    for (const [bytes, codigo] of [
      [new TextEncoder().encode('no es un wav'.repeat(10)), 'herramientas.transcripcion_archivo'],
      [wav(2, 44_100), 'herramientas.transcripcion_archivo'],
      [wav(2, 16_000, 2), 'herramientas.transcripcion_archivo'],
      [wav(0.1), 'herramientas.transcripcion_vacia'],
    ] as const) {
      await expect(
        t.transcribirGrabacion(bytes, { modelo: 'base', idioma: 'es' }),
      ).rejects.toMatchObject({ codigo });
    }
    expect(llamadas).toHaveLength(1);
  });
});
