import { readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { ARCHIVOS_SUPERTONIC, VOCES_DISPONIBLES } from '../src/catalogo/fuentes/sherpa';
import {
  argumentoUtf8,
  carpetaTemporalVoz,
  LIMITES_VOZ,
  MUESTRAS_VOZ,
  prepararTextoVoz,
  TextoAVoz,
  utf8PorAnsi,
  type DependenciasVoz,
} from '../src/herramientas/vozSherpa';
import { lanzadorFalso, type ContextoFalso } from './proceso-falso';
import { carpetaTemporal } from './temporales';

/** Texto a voz (G2d): sin sherpa-onnx real, sin voces reales y sin red. */

/** Lo que recibe el programa: el argumento pasado a la página 1252 y leído como UTF-8. */
function desdeAnsi(arg: string): string {
  const inversa = new Map<string, number>();
  const dec = new TextDecoder('windows-1252');
  for (let b = 0x80; b <= 0xff; b++) inversa.set(dec.decode(Uint8Array.of(b)), b);
  const bytes = Uint8Array.from([...arg], (c) => {
    const n = c.codePointAt(0)!;
    if (n < 0x80) return n;
    const b = inversa.get(c);
    if (b === undefined) throw new Error(`letra fuera de la página 1252: ${c}`);
    return b;
  });
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

const VOZ = VOCES_DISPONIBLES.find((v) => v.motor === 'piper')!;
const KOKORO = VOCES_DISPONIBLES.find((v) => v.id === 'kokoro-es-dora')!;

/** WAV de 22,05 kHz, mono, 16 bits, de `segundos` segundos. */
function wav(segundos: number): Buffer {
  const datos = Math.floor(segundos * 22_050) * 2;
  const b = Buffer.alloc(44 + datos);
  b.write('RIFF', 0, 'latin1');
  b.writeUInt32LE(36 + datos, 4);
  b.write('WAVEfmt ', 8, 'latin1');
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(22_050, 24);
  b.writeUInt32LE(44_100, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.write('data', 36, 'latin1');
  b.writeUInt32LE(datos, 40);
  return b;
}

describe('TextoAVoz', () => {
  let base: string;
  let datos: string;
  const sherpa = path.resolve('sherpa-onnx-offline-tts-falso.exe');
  beforeEach(async () => {
    base = await carpetaTemporal('pel-tts-');
    datos = await carpetaTemporal('pel-tts-datos-');
  });

  /** Comportamiento del programa: escribe el WAV en `--output-filename` (relativo a su carpeta). */
  const sherpaOk =
    (segundos = 1.5) =>
    async (c: ContextoFalso): Promise<void> => {
      const nombre = c.llamada.args
        .find((a) => a.startsWith('--output-filename='))!
        .slice('--output-filename='.length);
      await writeFile(path.join(c.llamada.cwd, nombre), wav(segundos));
      c.salir(0);
    };

  const crear = (
    comportamiento: (c: ContextoFalso) => void | Promise<void>,
    extra: Partial<DependenciasVoz> = {},
  ): { v: TextoAVoz; llamadas: ReturnType<typeof lanzadorFalso>['llamadas'] } => {
    const f = lanzadorFalso(comportamiento);
    return {
      llamadas: f.llamadas,
      v: new TextoAVoz({
        rutaSherpa: async () => sherpa,
        integridadSherpa: async () => 'ok',
        archivosVoz: async () => ({
          modelo: path.join(datos, `${VOZ.id}.onnx`),
          tokens: path.join(datos, 'tokens.txt'),
          datosEspeak: path.join(datos, 'espeak-ng-data'),
        }),
        integridadVoz: async () => 'ok',
        carpetaTemporal: () => carpetaTemporalVoz(base),
        voces: [VOZ],
        lanzar: f.lanzar,
        ...extra,
      }),
    };
  };

  it('los argumentos son fijos y validados; el texto va como único argumento posicional', async () => {
    const { v, llamadas } = crear(sherpaOk(2));
    const r = await v.sintetizar({
      texto: 'Hola;  "mundo" & calc.exe\n\tsegunda línea\0',
      voz: VOZ.id,
      velocidad: 1.25,
    });
    expect(r.frecuenciaHz).toBe(22_050);
    expect(r.segundos).toBeCloseTo(2, 1);
    expect(r.wav.length).toBe(44 + 44_100 * 2);
    const l = llamadas[0]!;
    expect(l.exe).toBe(sherpa);
    expect(l.conEntrada).toBe(false);
    expect(l.args).toEqual([
      `--vits-model=${path.join(datos, `${VOZ.id}.onnx`)}`,
      `--vits-tokens=${path.join(datos, 'tokens.txt')}`,
      `--vits-data-dir=${path.join(datos, 'espeak-ng-data')}`,
      '--vits-length-scale=0.800',
      '--num-threads=2',
      '--output-filename=salida.wav',
      argumentoUtf8('Hola; mundo & calc.exe segunda línea', 1252),
    ]);
    // La salida va a la carpeta propia (el cwd del proceso), que ya no existe al terminar.
    expect(path.relative(base, l.cwd).startsWith('..')).toBe(false);
    expect(l.cwd).not.toBe(path.resolve(base));
    expect(await readdir(base)).toEqual([]);
  });

  it('Kokoro: los argumentos de su paquete, el hablante (--sid) y el idioma de espeak-ng', async () => {
    const { v, llamadas } = crear(sherpaOk(1), {
      voces: [KOKORO],
      archivosVoz: async () => ({
        modelo: path.join(datos, 'model.onnx'),
        voces: path.join(datos, 'voices.bin'),
        tokens: path.join(datos, 'tokens.txt'),
        datosEspeak: path.join(datos, 'espeak-ng-data'),
      }),
    });
    await v.sintetizar({ texto: 'Buenos días', voz: KOKORO.id, velocidad: 0.8 });
    expect(llamadas[0]!.args).toEqual([
      `--kokoro-model=${path.join(datos, 'model.onnx')}`,
      `--kokoro-voices=${path.join(datos, 'voices.bin')}`,
      `--kokoro-tokens=${path.join(datos, 'tokens.txt')}`,
      `--kokoro-data-dir=${path.join(datos, 'espeak-ng-data')}`,
      '--kokoro-lang=es',
      '--kokoro-length-scale=1.250',
      '--sid=28',
      '--num-threads=2',
      '--output-filename=salida.wav',
      argumentoUtf8('Buenos días', 1252),
    ]);
    // Sin voices.bin (o con un hablante o un idioma raros) no se lanza nada.
    const sinVoces = crear(sherpaOk(), { voces: [KOKORO] });
    await expect(
      sinVoces.v.sintetizar({ texto: 'hola', voz: KOKORO.id, velocidad: 1 }),
    ).rejects.toMatchObject({ codigo: 'herramientas.voz_fallo' });
    const raro = crear(sherpaOk(), {
      voces: [{ ...KOKORO, lang: 'es --x' }],
      archivosVoz: async () => ({
        modelo: path.join(datos, 'model.onnx'),
        voces: path.join(datos, 'voices.bin'),
        tokens: path.join(datos, 'tokens.txt'),
        datosEspeak: path.join(datos, 'espeak-ng-data'),
      }),
    });
    await expect(
      raro.v.sintetizar({ texto: 'hola', voz: KOKORO.id, velocidad: 1 }),
    ).rejects.toMatchObject({ codigo: 'herramientas.voz_fallo' });
    expect(sinVoces.llamadas).toHaveLength(0);
    expect(raro.llamadas).toHaveLength(0);
  });

  it('Supertonic: sus siete archivos, el idioma, el hablante y la velocidad tal cual', async () => {
    const voz = VOCES_DISPONIBLES.find((v) => v.id === 'supertonic-es-nora')!;
    const supertonic = Object.fromEntries(
      Object.entries(ARCHIVOS_SUPERTONIC).map(([o, n]) => [o, path.join(datos, n)]),
    );
    const archivosVoz = async () => ({ modelo: path.join(datos, 'voice.bin'), supertonic });
    const { v, llamadas } = crear(sherpaOk(1), { voces: [voz], archivosVoz });
    await v.sintetizar({ texto: 'Buenos días', voz: voz.id, velocidad: 1.25 });
    expect(llamadas[0]!.args).toEqual([
      ...Object.entries(supertonic).map(([o, r]) => `--${o}=${r}`),
      '--lang=es',
      '--sid=4',
      '--speed=1.250',
      '--num-threads=2',
      '--output-filename=salida.wav',
      argumentoUtf8('Buenos días', 1252),
    ]);
    // Le falta un archivo, o un idioma raro: no se lanza nada.
    const faltaUno = { ...supertonic };
    delete faltaUno['supertonic-vocoder'];
    for (const malo of [
      { voces: [voz], archivosVoz: async () => ({ modelo: 'x', supertonic: faltaUno }) },
      { voces: [{ ...voz, lang: 'es --x' }], archivosVoz },
      { voces: [{ ...voz, sid: 10 }], archivosVoz },
    ]) {
      const c = crear(sherpaOk(), malo);
      await expect(
        c.v.sintetizar({ texto: 'hola', voz: voz.id, velocidad: 1 }),
      ).rejects.toMatchObject({ codigo: 'herramientas.voz_fallo' });
      expect(c.llamadas).toHaveLength(0);
    }
  });

  it('P4a: el hindi de Kokoro va por espeak-ng; el chino, con el léxico y las reglas de su paquete y sin --kokoro-lang', async () => {
    const hindi = VOCES_DISPONIBLES.find((x) => x.id === 'kokoro-hi-alpha')!;
    const chino = VOCES_DISPONIBLES.find((x) => x.id === 'kokoro-zh-xiaoxiao')!;
    const base4 = {
      modelo: path.join(datos, 'model.onnx'),
      voces: path.join(datos, 'voices.bin'),
      tokens: path.join(datos, 'tokens.txt'),
      datosEspeak: path.join(datos, 'espeak-ng-data'),
    };
    const h = crear(sherpaOk(1), { voces: [hindi], archivosVoz: async () => base4 });
    await h.v.sintetizar({ texto: 'नमस्ते दुनिया', voz: hindi.id, velocidad: 1 });
    expect(h.llamadas[0]!.args).toContain('--kokoro-lang=hi');
    expect(h.llamadas[0]!.args).toContain('--sid=31');
    expect(h.llamadas[0]!.args.some((a) => a.startsWith('--kokoro-lexicon='))).toBe(false);
    expect(h.llamadas[0]!.args.at(-1)).toBe(argumentoUtf8('नमस्ते दुनिया', 1252));

    const lexico = ['lexicon-us-en.txt', 'lexicon-zh.txt'].map((n) => path.join(datos, n));
    const reglas = ['phone-zh.fst', 'date-zh.fst', 'number-zh.fst'].map((n) => path.join(datos, n));
    const z = crear(sherpaOk(1), {
      voces: [chino],
      archivosVoz: async () => ({ ...base4, lexico, reglas }),
    });
    await z.v.sintetizar({ texto: '你好，世界', voz: chino.id, velocidad: 1 });
    expect(z.llamadas[0]!.args).toEqual([
      `--kokoro-model=${base4.modelo}`,
      `--kokoro-voices=${base4.voces}`,
      `--kokoro-tokens=${base4.tokens}`,
      `--kokoro-data-dir=${base4.datosEspeak}`,
      `--kokoro-lexicon=${lexico.join(',')}`,
      '--kokoro-length-scale=1.000',
      '--sid=47',
      `--tts-rule-fsts=${reglas.join(',')}`,
      '--num-threads=2',
      '--output-filename=salida.wav',
      argumentoUtf8('你好，世界', 1252),
    ]);
    // Sin el léxico (paquete incompleto) no se lanza nada: sonaría en blanco.
    const sinLexico = crear(sherpaOk(), { voces: [chino], archivosVoz: async () => base4 });
    await expect(
      sinLexico.v.sintetizar({ texto: '你好', voz: chino.id, velocidad: 1 }),
    ).rejects.toMatchObject({ codigo: 'herramientas.voz_fallo' });
    expect(sinLexico.llamadas).toHaveLength(0);
  });

  it('P4a: la voz china de Piper usa su lexicon.txt y sus reglas en vez de espeak-ng', async () => {
    const chaowen = VOCES_DISPONIBLES.find((x) => x.id === 'zh_CN-chaowen-medium')!;
    expect(chaowen.lexico).toEqual(['lexicon.txt']);
    const archivos = {
      modelo: path.join(datos, 'zh_CN-chaowen-medium.onnx'),
      tokens: path.join(datos, 'tokens.txt'),
      lexico: [path.join(datos, 'lexicon.txt')],
      reglas: ['phone.fst', 'date.fst', 'number.fst'].map((n) => path.join(datos, n)),
    };
    const { v, llamadas } = crear(sherpaOk(1), {
      voces: [chaowen],
      archivosVoz: async () => archivos,
    });
    await v.sintetizar({ texto: '经济不断增长', voz: chaowen.id, velocidad: 1 });
    expect(llamadas[0]!.args).toEqual([
      `--vits-model=${archivos.modelo}`,
      `--vits-tokens=${archivos.tokens}`,
      `--vits-lexicon=${archivos.lexico[0]}`,
      '--vits-length-scale=1.000',
      `--tts-rule-fsts=${archivos.reglas.join(',')}`,
      '--num-threads=2',
      '--output-filename=salida.wav',
      argumentoUtf8('经济不断增长', 1252),
    ]);
    // Una coma en la carpeta partiría la lista de reglas: se dice claro y no se lanza.
    const conComa = crear(sherpaOk(), {
      voces: [chaowen],
      archivosVoz: async () => ({
        ...archivos,
        reglas: [path.join(datos, 'a,b', 'phone.fst'), archivos.reglas[1]!, archivos.reglas[2]!],
      }),
    });
    await expect(
      conComa.v.sintetizar({ texto: '你好', voz: chaowen.id, velocidad: 1 }),
    ).rejects.toMatchObject({ codigo: 'herramientas.voz_ruta_voz' });
    expect(conComa.llamadas).toHaveLength(0);
  });

  it('el texto no puede colarse como una opción y llega al programa en UTF-8 (también cirílico y polaco)', async () => {
    const { v, llamadas } = crear(sherpaOk());
    await v.sintetizar({ texto: '--vits-model=C:\\x.onnx hola', voz: VOZ.id, velocidad: 1 });
    await v.sintetizar({
      texto: '  - - ñandú, ¿cómo estás? Привет, żółć 日本語 🎤 fin',
      voz: VOZ.id,
      velocidad: 1,
    });
    expect(llamadas[0]!.args.at(-1)).toBe('vits-model=C: x.onnx hola');
    // Lo que el programa recibe (la línea de comandos en la página 1252) son los bytes UTF-8.
    expect(desdeAnsi(llamadas[1]!.args.at(-1)!)).toBe(
      'ñandú, ¿cómo estás? Привет, żółć 日本語 🎤 fin',
    );
    for (const l of llamadas) {
      expect(l.args.filter((a) => a.startsWith('--') || a.startsWith('-')).length).toBe(6);
    }
    // Un texto que solo tenía guiones y espacios queda vacío.
    await expect(v.sintetizar({ texto: '--- ', voz: VOZ.id, velocidad: 1 })).rejects.toMatchObject({
      codigo: 'herramientas.voz_texto_vacio',
    });
    expect(llamadas).toHaveLength(2);
  });

  it('argumentoUtf8: cada byte UTF-8 como la letra de la página ANSI que vuelve a ese byte', () => {
    // Bytes de «с» (D1 81): 0x81 es un hueco de la 1252 que Windows conserva como U+0081.
    expect(argumentoUtf8('с', 1252)).toBe('Ñ\u0081');
    expect(desdeAnsi(argumentoUtf8('Ґанок, łódź, «€»', 1252)!)).toBe('Ґанок, łódź, «€»');
    expect(argumentoUtf8('Привет', 65001)).toBe('Привет');
    expect(utf8PorAnsi(1252)).toBe(true);
    expect(utf8PorAnsi(1251)).toBe(true);
    // Páginas de dos bytes: no se puede; se filtra a lo que la página conserva.
    expect(utf8PorAnsi(932)).toBe(false);
    expect(argumentoUtf8('x', 932)).toBeNull();
    expect(prepararTextoVoz('日本語 ñ', 932)).toBe('日本語');
  });

  it('con la página cirílica (1251) el texto también llega en UTF-8', async () => {
    const { v, llamadas } = crear(sherpaOk(), { paginaAnsi: async () => 1251 });
    await v.sintetizar({ texto: 'Добрый день, ñ', voz: VOZ.id, velocidad: 1 });
    const arg = llamadas[0]!.args.at(-1)!;
    const bytes = Uint8Array.from([...arg], (c) => {
      const n = c.codePointAt(0)!;
      if (n < 0x80) return n;
      for (let b = 0x80; b <= 0xff; b++) {
        if (new TextDecoder('windows-1251').decode(Uint8Array.of(b)) === c) return b;
      }
      throw new Error('letra fuera de la página');
    });
    expect(new TextDecoder().decode(bytes)).toBe('Добрый день, ñ');
  });

  it('la velocidad se traduce a la escala de longitud y los hilos se acotan', async () => {
    const { v, llamadas } = crear(sherpaOk(), { hilos: () => 64 });
    await v.sintetizar({ texto: 'hola', voz: VOZ.id, velocidad: 0.5 });
    await v.sintetizar({ texto: 'hola', voz: VOZ.id, velocidad: 2 });
    expect(llamadas.map((l) => l.args[3])).toEqual([
      '--vits-length-scale=2.000',
      '--vits-length-scale=0.500',
    ]);
    expect(llamadas[0]!.args[4]).toBe('--num-threads=8');
  });

  it('la muestra usa la frase del idioma de la voz, no un texto del usuario', async () => {
    const { v, llamadas } = crear(sherpaOk());
    await v.sintetizar({ texto: 'ignorado', voz: VOZ.id, velocidad: 1, muestra: true });
    expect(desdeAnsi(llamadas[0]!.args.at(-1)!)).toBe(MUESTRAS_VOZ[VOZ.idioma]);
  });

  it('tope de texto, texto vacío, velocidad y voz fuera de lo permitido: no se lanza nada', async () => {
    const { v, llamadas } = crear(sherpaOk());
    await expect(
      v.sintetizar({ texto: '  \n\t ', voz: VOZ.id, velocidad: 1 }),
    ).rejects.toMatchObject({
      codigo: 'herramientas.voz_texto_vacio',
    });
    await expect(
      v.sintetizar({ texto: 'a'.repeat(LIMITES_VOZ.textoMax + 1), voz: VOZ.id, velocidad: 1 }),
    ).rejects.toMatchObject({
      codigo: 'herramientas.voz_texto_largo',
      datos: { maximo: LIMITES_VOZ.textoMax },
    });
    for (const velocidad of [0.4, 2.1, NaN, Infinity, '1' as unknown as number]) {
      await expect(
        v.sintetizar({ texto: 'hola', voz: VOZ.id, velocidad }),
        String(velocidad),
      ).rejects.toMatchObject({ codigo: 'herramientas.voz_fallo' });
    }
    for (const voz of ['no-existe', '../x', '', 'a b']) {
      await expect(v.sintetizar({ texto: 'hola', voz, velocidad: 1 }), voz).rejects.toMatchObject({
        codigo: 'herramientas.voz_no_instalada',
      });
    }
    expect(llamadas).toEqual([]);
  });

  it('sin programa, sin la voz o con algo alterado no se lanza nada', async () => {
    const entrada = { texto: 'hola', voz: VOZ.id, velocidad: 1 };
    const sinMotor = crear(sherpaOk(), { rutaSherpa: async () => null });
    await expect(sinMotor.v.sintetizar(entrada)).rejects.toMatchObject({
      codigo: 'herramientas.voz_sin_motor',
    });
    const sinVoz = crear(sherpaOk(), { archivosVoz: async () => null });
    await expect(sinVoz.v.sintetizar(entrada)).rejects.toMatchObject({
      codigo: 'herramientas.voz_no_instalada',
    });
    for (const extra of [
      { integridadSherpa: async () => 'alterado' as const },
      { integridadVoz: async () => 'alterado' as const },
      { integridadVoz: async () => 'ausente' as const },
      { rutaSherpa: async () => 'sherpa-relativo.exe' },
      {
        archivosVoz: async () => ({
          modelo: 'voz.onnx',
          tokens: path.join(datos, 'tokens.txt'),
          datosEspeak: path.join(datos, 'espeak-ng-data'),
        }),
      },
    ]) {
      const c = crear(sherpaOk(), extra);
      await expect(c.v.sintetizar(entrada)).rejects.toMatchObject({
        codigo: 'herramientas.voz_fallo',
      });
      expect(c.llamadas).toEqual([]);
    }
  });

  it('una voz en una carpeta con letras que la página ANSI no tiene da un error claro y no lanza nada', async () => {
    const c = crear(sherpaOk(), {
      archivosVoz: async () => ({
        modelo: path.join(datos, '日本語', `${VOZ.id}.onnx`),
        tokens: path.join(datos, '日本語', 'tokens.txt'),
        datosEspeak: path.join(datos, '日本語', 'espeak-ng-data'),
      }),
    });
    await expect(
      c.v.sintetizar({ texto: 'hola', voz: VOZ.id, velocidad: 1 }),
    ).rejects.toMatchObject({ codigo: 'herramientas.voz_ruta_voz' });
    expect(c.llamadas).toEqual([]);
    expect(await readdir(base)).toEqual([]);
  });

  it('con la página ANSI real del sistema (932) una carpeta japonesa vale y una con ñ no', async () => {
    const carpeta = (d: string) => async () => ({
      modelo: path.join(datos, d, `${VOZ.id}.onnx`),
      tokens: path.join(datos, d, 'tokens.txt'),
      datosEspeak: path.join(datos, d, 'espeak-ng-data'),
    });
    const ok = crear(sherpaOk(), { archivosVoz: carpeta('日本語'), paginaAnsi: async () => 932 });
    await ok.v.sintetizar({ texto: 'hola 日本', voz: VOZ.id, velocidad: 1 });
    expect(ok.llamadas).toHaveLength(1);
    expect(ok.llamadas[0]!.args.at(-1)).toBe('hola 日本');
    const mal = crear(sherpaOk(), { archivosVoz: carpeta('peña'), paginaAnsi: async () => 932 });
    await expect(
      mal.v.sintetizar({ texto: 'hola', voz: VOZ.id, velocidad: 1 }),
    ).rejects.toMatchObject({ codigo: 'herramientas.voz_ruta_voz' });
    expect(mal.llamadas).toEqual([]);
  });

  it('una salida que no es un WAV, o un código de error, es un fallo sin detalles', async () => {
    const basura = crear(async (c) => {
      await writeFile(path.join(c.llamada.cwd, 'salida.wav'), 'esto no es un wav'.repeat(10));
      c.salir(0);
    });
    await expect(
      basura.v.sintetizar({ texto: 'hola', voz: VOZ.id, velocidad: 1 }),
    ).rejects.toMatchObject({
      codigo: 'herramientas.voz_fallo',
    });
    const roto = crear((c) => {
      c.errorEstandar('error en C:\\Users\\secreto\\voz.onnx');
      c.salir(1);
    });
    const e = await roto.v
      .sintetizar({ texto: 'hola', voz: VOZ.id, velocidad: 1 })
      .catch((x: unknown) => x);
    expect(e).toMatchObject({ codigo: 'herramientas.voz_fallo' });
    expect(String((e as Error).message)).not.toContain('secreto');
    const sinArchivo = crear((c) => c.salir(0));
    await expect(
      sinArchivo.v.sintetizar({ texto: 'hola', voz: VOZ.id, velocidad: 1 }),
    ).rejects.toMatchObject({ codigo: 'herramientas.voz_fallo' });
    expect(await readdir(base)).toEqual([]);
  });

  it('cancelar y el plazo matan solo ese proceso; una a la vez', async () => {
    const colgado = crear(() => undefined);
    const primera = colgado.v.sintetizar({ texto: 'hola', voz: VOZ.id, velocidad: 1 }).then(
      () => null,
      (e: unknown) => e,
    );
    await new Promise((r) => setTimeout(r, 30));
    await expect(
      colgado.v.sintetizar({ texto: 'hola', voz: VOZ.id, velocidad: 1 }),
    ).rejects.toMatchObject({ codigo: 'herramientas.voz_ocupada' });
    colgado.v.cancelar();
    expect(await primera).toMatchObject({ codigo: 'herramientas.voz_cancelada' });
    expect(colgado.llamadas[0]!.killed).toBe(true);

    const lento = crear(() => undefined, { plazoMs: 40 });
    await expect(
      lento.v.sintetizar({ texto: 'hola', voz: VOZ.id, velocidad: 1 }),
    ).rejects.toMatchObject({ codigo: 'herramientas.voz_plazo' });
    expect(lento.llamadas[0]!.killed).toBe(true);
    expect(await readdir(base)).toEqual([]);
  });

  it('cada quien cancela solo lo suyo: cancelar() (la ventana) no mata la síntesis con señal propia (Telegram)', async () => {
    const colgado = crear(() => undefined);
    const ctl = new AbortController();
    const deTelegram = colgado.v
      .sintetizar({ texto: 'hola', voz: VOZ.id, velocidad: 1, senal: ctl.signal })
      .then(
        () => null,
        (e: unknown) => e,
      );
    await new Promise((r) => setTimeout(r, 30));
    // «Parar» en la ventana: no es su síntesis.
    colgado.v.cancelar();
    await new Promise((r) => setTimeout(r, 30));
    expect(colgado.llamadas[0]!.killed).toBe(false);
    // Mientras tanto, la ventana sigue viendo el motor ocupado (el texto de siempre).
    await expect(
      colgado.v.sintetizar({ texto: 'hola', voz: VOZ.id, velocidad: 1 }),
    ).rejects.toMatchObject({ codigo: 'herramientas.voz_ocupada' });
    // Su dueño (p. ej. al desvincular el chat) sí la corta en el acto.
    ctl.abort();
    expect(await deTelegram).toMatchObject({ codigo: 'herramientas.voz_cancelada' });
    expect(colgado.llamadas[0]!.killed).toBe(true);
  });

  it('prepararTextoVoz quita controles y unifica espacios', () => {
    expect(prepararTextoVoz(' a\r\n b\t\tc\u0001d ')).toBe('a b c d');
  });
});
