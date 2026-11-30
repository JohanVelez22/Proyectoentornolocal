import { readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import type { VozPiper } from '../src/catalogo/fuentes/piper';
import { VOCES_PIPER } from '../src/catalogo/fuentes/piper';
import { fuentePiper } from '../src/catalogo/fuentes/piper';
import { Instalador } from '../src/catalogo/instalador';
import { Eventos, type EventosNucleo } from '../src/eventos';
import { Rutas } from '../src/rutas';
import {
  bajarConfigVoz,
  MAX_CONFIG_VOZ_BYTES,
  sha1GitBlob,
  validarConfigVoz,
} from '../src/herramientas/configVozPiper';
import {
  carpetaTemporalVoz,
  LIMITES_VOZ,
  MUESTRAS_VOZ,
  prepararTextoVoz,
  TextoAVoz,
  type DependenciasVoz,
} from '../src/herramientas/vozPiper';
import { fetchFalso } from './catalogo-falso';
import { lanzadorFalso, type ContextoFalso } from './proceso-falso';
import { carpetaTemporal } from './temporales';

/** Texto a voz (G2d): sin Piper real, sin voces reales y sin red. */

const CONFIG = Buffer.from(
  JSON.stringify({
    audio: { sample_rate: 22_050 },
    num_speakers: 1,
    phoneme_id_map: { a: [1] },
  }),
);
const VOZ: VozPiper = {
  ...VOCES_PIPER[0]!,
  jsonBytes: CONFIG.length,
  jsonGitSha1: sha1GitBlob(CONFIG),
};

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

describe('huella de la configuración de una voz', () => {
  it('sha1GitBlob es el SHA-1 de Git de un blob', () => {
    // Valores de referencia de `git hash-object`.
    expect(sha1GitBlob(new Uint8Array())).toBe('e69de29bb2d1d6434b8b29ae775ad8c2e48c5391');
    expect(sha1GitBlob(Buffer.from('hello world\n'))).toBe(
      '3b18e512dba79e4c8300dd08aeb37f8e728b8dad',
    );
  });

  it('valida la huella y la forma de la configuración', () => {
    expect(validarConfigVoz(CONFIG, VOZ)).toEqual({ frecuenciaHz: 22_050, hablantes: 1 });
    // Otro contenido (aunque sea JSON válido) no coincide con la huella fijada.
    const otro = Buffer.from(JSON.stringify({ audio: { sample_rate: 22_050 }, num_speakers: 1 }));
    expect(() => validarConfigVoz(otro, VOZ)).toThrowError(
      expect.objectContaining({ codigo: 'herramientas.voz_config_invalida' }),
    );
    // La huella coincide pero la forma no vale: no es una configuración de Piper.
    for (const malo of [
      '[]',
      'no es json',
      '{"audio":{"sample_rate":"22050"},"num_speakers":1}',
      '{"audio":{"sample_rate":22050},"num_speakers":0}',
      '{"audio":{"sample_rate":1},"num_speakers":1}',
    ]) {
      const b = Buffer.from(malo);
      expect(() => validarConfigVoz(b, { ...VOZ, jsonGitSha1: sha1GitBlob(b) }), malo).toThrow();
    }
    const grande = Buffer.alloc(MAX_CONFIG_VOZ_BYTES + 1, 32);
    expect(() => validarConfigVoz(grande, { ...VOZ, jsonGitSha1: sha1GitBlob(grande) })).toThrow();
  });

  it('bajarConfigVoz la pide a la revisión oficial, la valida y la guarda sin dejar parciales', async () => {
    const carpeta = await carpetaTemporal('pel-cfg-');
    const url = `https://huggingface.co/rhasspy/piper-voices/resolve/`;
    const ff = fetchFalso({
      [`${url}${'a2a2ad2739cb8a08e4fca97d6d08cd635d8333b7'}/${VOZ.ruta}.onnx.json`]: CONFIG,
    });
    const destino = path.join(carpeta, 'v.onnx.json');
    const r = await bajarConfigVoz(ff.f, VOZ, destino);
    expect(r).toEqual({ frecuenciaHz: 22_050, hablantes: 1 });
    expect(ff.pedidas).toHaveLength(1);
    expect(ff.pedidas[0]).toContain('/resolve/a2a2ad2739cb8a08e4fca97d6d08cd635d8333b7/');
    expect(await readdir(carpeta)).toEqual(['v.onnx.json']);
    // Con otro contenido no se guarda nada.
    const malo = fetchFalso({ [ff.pedidas[0]!]: Buffer.from('{"otro":1}') });
    await expect(bajarConfigVoz(malo.f, VOZ, path.join(carpeta, 'w.json'))).rejects.toMatchObject({
      codigo: 'herramientas.voz_config_invalida',
    });
    expect(await readdir(carpeta)).toEqual(['v.onnx.json']);
    // Una redirección a otro sitio se corta antes de pedirla.
    const desvio = fetchFalso({ [ff.pedidas[0]!]: { ir: 'https://evil.example.org/x.json' } });
    await expect(bajarConfigVoz(desvio.f, VOZ, path.join(carpeta, 'z.json'))).rejects.toMatchObject(
      {
        codigo: 'catalogo.redireccion_ajena',
      },
    );
  });
});

describe('TextoAVoz', () => {
  let base: string;
  let datos: string;
  const piper = path.resolve('piper-falso.exe');
  beforeEach(async () => {
    base = await carpetaTemporal('pel-tts-');
    datos = await carpetaTemporal('pel-tts-datos-');
    await writeFile(path.join(datos, 'voz.onnx'), 'modelo');
    await writeFile(path.join(datos, 'voz.onnx.json'), CONFIG);
  });

  /** Comportamiento de Piper: lee el texto de la entrada estándar y escribe el WAV en `--output_file`. */
  const piperOk =
    (segundos = 1.5) =>
    async (c: ContextoFalso): Promise<void> => {
      const salida = c.llamada.args[c.llamada.args.indexOf('--output_file') + 1]!;
      await writeFile(salida, wav(segundos));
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
        rutaPiper: async () => piper,
        integridadPiper: async () => 'ok',
        archivosVoz: async () => ({
          modelo: path.join(datos, 'voz.onnx'),
          config: path.join(datos, 'voz.onnx.json'),
        }),
        integridadVoz: async () => 'ok',
        carpetaTemporal: () => carpetaTemporalVoz(base),
        voces: [VOZ],
        lanzar: f.lanzar,
        ...extra,
      }),
    };
  };

  it('el texto entra por la entrada estándar y los argumentos son fijos y validados', async () => {
    const { v, llamadas } = crear(piperOk(2));
    const r = await v.sintetizar({
      texto: 'Hola;  "mundo" & calc.exe\n\tsegunda línea\0',
      voz: VOZ.id,
      velocidad: 1.25,
    });
    expect(r.frecuenciaHz).toBe(22_050);
    expect(r.segundos).toBeCloseTo(2, 1);
    expect(r.wav.length).toBe(44 + 44_100 * 2);
    const l = llamadas[0]!;
    expect(l.exe).toBe(piper);
    expect(l.conEntrada).toBe(true);
    // Todo el texto, una sola línea, por la entrada estándar; ni una palabra en la línea de comandos.
    expect(l.entrada).toBe('Hola; "mundo" & calc.exe segunda línea\n');
    expect(l.args.join(' ')).not.toContain('Hola');
    expect(l.args).toEqual([
      '--model',
      path.join(datos, 'voz.onnx'),
      '--config',
      path.join(datos, 'voz.onnx.json'),
      '--output_file',
      expect.stringContaining('salida.wav'),
      '--length_scale',
      '0.800',
    ]);
    expect(await readdir(base)).toEqual([]);
  });

  it('la muestra usa la frase del idioma de la voz, no un texto del usuario', async () => {
    const { v, llamadas } = crear(piperOk());
    await v.sintetizar({ texto: 'ignorado', voz: VOZ.id, velocidad: 1, muestra: true });
    expect(llamadas[0]!.entrada).toBe(`${MUESTRAS_VOZ[VOZ.idioma]}\n`);
  });

  it('tope de texto, texto vacío, velocidad y voz fuera de lo permitido: no se lanza nada', async () => {
    const { v, llamadas } = crear(piperOk());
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

  it('sin programa, sin la voz, con algo alterado o con otra configuración no se lanza nada', async () => {
    const entrada = { texto: 'hola', voz: VOZ.id, velocidad: 1 };
    const sinMotor = crear(piperOk(), { rutaPiper: async () => null });
    await expect(sinMotor.v.sintetizar(entrada)).rejects.toMatchObject({
      codigo: 'herramientas.voz_sin_motor',
    });
    const sinVoz = crear(piperOk(), { archivosVoz: async () => null });
    await expect(sinVoz.v.sintetizar(entrada)).rejects.toMatchObject({
      codigo: 'herramientas.voz_no_instalada',
    });
    for (const extra of [
      { integridadPiper: async () => 'alterado' as const },
      { integridadVoz: async () => 'alterado' as const },
      { rutaPiper: async () => 'piper-relativo.exe' },
    ]) {
      const c = crear(piperOk(), extra);
      await expect(c.v.sintetizar(entrada)).rejects.toMatchObject({
        codigo: 'herramientas.voz_fallo',
      });
      expect(c.llamadas).toEqual([]);
    }
    // Alguien cambió la configuración después de instalar la voz: no se usa.
    await writeFile(
      path.join(datos, 'voz.onnx.json'),
      '{"audio":{"sample_rate":22050},"num_speakers":1}',
    );
    const c = crear(piperOk());
    await expect(c.v.sintetizar(entrada)).rejects.toMatchObject({
      codigo: 'herramientas.voz_config_invalida',
    });
    expect(c.llamadas).toEqual([]);
  });

  it('una salida que no es un WAV, o un código de error, es un fallo sin detalles', async () => {
    const basura = crear(async (c) => {
      const salida = c.llamada.args[c.llamada.args.indexOf('--output_file') + 1]!;
      await writeFile(salida, 'esto no es un wav'.repeat(10));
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

  it('prepararTextoVoz quita controles y unifica espacios', () => {
    expect(prepararTextoVoz(' a\r\n b\t\tc\u0001d ')).toBe('a b c d');
  });
});

describe('el programa de Piper está bloqueado en el catálogo', () => {
  it('sin huella oficial: ni se pide nada ni se instala, con o sin confirmación del usuario de la interfaz', async () => {
    const rutas = new Rutas(await carpetaTemporal('pel-piper-'));
    await rutas.asegurar();
    const v = (
      await fuentePiper.listar({
        f: (() => Promise.reject(new Error('sin red'))) as typeof fetch,
        idCatalogo: 'win-x64',
      })
    )[0]!;
    const ff = fetchFalso({ [v.url]: Buffer.from('zip') });
    const inst = new Instalador(rutas, new Eventos<EventosNucleo>(), ff.f, {
      esperasReintentoMs: [],
    });
    await expect(inst.instalar(v)).rejects.toMatchObject({ codigo: 'catalogo.sin_huella' });
    expect(ff.pedidas).toEqual([]);
  });
});
