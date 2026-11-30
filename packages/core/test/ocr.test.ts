import { existsSync } from 'node:fs';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  carpetaTemporalOcr,
  LIMITES_OCR,
  limpiarTextoOcr,
  Ocr,
  type DependenciasOcr,
  type EjecutorOcr,
  type TrabajoOcr,
} from '../src/herramientas/ocr';
import { muestraPng } from '../src/herramientas/mejoraIa';
import { carpetaTemporal } from './temporales';

/** Imagen a texto (G2d): sin Tesseract real; el proceso aparte es un doble. */
describe('Ocr', () => {
  let base: string;
  let datos: string;
  beforeEach(async () => {
    base = await carpetaTemporal('pel-ocr-');
    datos = await carpetaTemporal('pel-ocr-datos-');
    await writeFile(path.join(datos, 'spa.traineddata.gz'), 'datos spa');
    await writeFile(path.join(datos, 'eng.traineddata.gz'), 'datos eng');
  });

  const instalados = (): DependenciasOcr['idiomasInstalados'] => async () => [
    { idioma: 'spa', archivo: path.join(datos, 'spa.traineddata.gz') },
    { idioma: 'eng', archivo: path.join(datos, 'eng.traineddata.gz') },
  ];
  const crear = (ejecutor: EjecutorOcr | undefined, extra: Partial<DependenciasOcr> = {}): Ocr =>
    new Ocr({
      ejecutor,
      idiomasInstalados: instalados(),
      integridad: async () => 'ok',
      carpetaTemporal: () => carpetaTemporalOcr(base),
      ...extra,
    });
  const png = (): Uint8Array => muestraPng(32);

  it('lee la imagen en una carpeta propia con copias de los datos y la borra al terminar', async () => {
    let visto: { trabajo: TrabajoOcr; imagen: number; datos: string[] } | null = null;
    const ocr = crear(async (t) => {
      visto = {
        trabajo: t,
        imagen: (await readFile(t.archivoImagen)).length,
        datos: (await readdir(t.carpetaDatos)).sort(),
      };
      return { ok: true, texto: 'Hola\r\nmundo\0', confianza: 91.5 };
    });
    const r = await ocr.reconocer({ bytes: png(), idiomas: ['spa', 'eng', 'spa'] });
    expect(r.texto).toBe('Hola\nmundo');
    expect(r.confianza).toBe(91.5);
    expect(r.idiomas).toEqual(['spa', 'eng']);
    expect(visto!.trabajo.idiomas).toEqual(['spa', 'eng']);
    expect(visto!.trabajo.archivoImagen.endsWith('imagen.png')).toBe(true);
    expect(visto!.imagen).toBe(png().length);
    expect(visto!.datos).toEqual(['eng.traineddata.gz', 'spa.traineddata.gz']);
    // Todo dentro de la carpeta temporal propia, y ya borrada.
    expect(path.relative(base, visto!.trabajo.archivoImagen).startsWith('..')).toBe(false);
    expect(await readdir(base)).toEqual([]);
    // Los datos originales del catálogo no se tocan.
    expect(existsSync(path.join(datos, 'spa.traineddata.gz'))).toBe(true);
  });

  it('rechaza lo que no es una imagen admitida, la que es enorme y los idiomas mal elegidos', async () => {
    const ocr = crear(async () => ({ ok: true, texto: 'x', confianza: 1 }));
    await expect(
      ocr.reconocer({ bytes: new TextEncoder().encode('no soy una imagen'), idiomas: ['spa'] }),
    ).rejects.toMatchObject({ codigo: 'herramientas.imagen_tipo' });
    // PNG que declara 20000 x 20000 píxeles (bomba de descompresión): ni se intenta.
    const bomba = png().slice();
    new DataView(bomba.buffer).setUint32(16, 20_000);
    new DataView(bomba.buffer).setUint32(20, 20_000);
    await expect(ocr.reconocer({ bytes: bomba, idiomas: ['spa'] })).rejects.toMatchObject({
      codigo: 'herramientas.ocr_imagen_grande',
    });
    for (const idiomas of [[], ['spa', 'eng', 'fra', 'deu'], ['../x'], ['SPA'], ['es']]) {
      await expect(ocr.reconocer({ bytes: png(), idiomas }), idiomas.join()).rejects.toMatchObject({
        codigo: 'herramientas.ocr_idioma',
      });
    }
    await expect(ocr.reconocer({ bytes: png(), idiomas: ['fra'] })).rejects.toMatchObject({
      codigo: 'herramientas.ocr_idioma_no_instalado',
    });
    expect(LIMITES_OCR.idiomasMax).toBe(3);
  });

  it('sin proceso aparte o con un idioma alterado no lee nada', async () => {
    await expect(
      crear(undefined).reconocer({ bytes: png(), idiomas: ['spa'] }),
    ).rejects.toMatchObject({ codigo: 'herramientas.ocr_sin_motor' });
    let llamado = false;
    const alterado = crear(
      async () => {
        llamado = true;
        return { ok: true, texto: 'x', confianza: 1 };
      },
      { integridad: async () => 'alterado' },
    );
    await expect(alterado.reconocer({ bytes: png(), idiomas: ['spa'] })).rejects.toMatchObject({
      codigo: 'herramientas.ocr_fallo',
    });
    expect(llamado).toBe(false);
  });

  it('solo una lectura a la vez y cancelar mata ese proceso y limpia la carpeta', async () => {
    let avisar!: () => void;
    const empezo = new Promise<void>((r) => (avisar = r));
    const ocr = crear(
      (_t, o) =>
        new Promise((_res, rej) => {
          avisar();
          o.senal.addEventListener('abort', () => rej(new Error('abortado')), { once: true });
        }),
    );
    const primera = ocr.reconocer({ bytes: png(), idiomas: ['spa'] });
    const resultado = primera.then(
      () => null,
      (e: unknown) => e,
    );
    await empezo;
    await expect(ocr.reconocer({ bytes: png(), idiomas: ['spa'] })).rejects.toMatchObject({
      codigo: 'herramientas.ocr_ocupada',
    });
    ocr.cancelar();
    expect(await resultado).toMatchObject({ codigo: 'herramientas.ocr_cancelada' });
    expect(await readdir(base)).toEqual([]);
    // Después se puede leer otra vez.
    const otra = crear(async () => ({ ok: true, texto: 'ok', confianza: 5 }));
    expect((await otra.reconocer({ bytes: png(), idiomas: ['eng'] })).texto).toBe('ok');
  });

  it('una señal ya cancelada no lanza nada; el plazo y los fallos del proceso tienen su código', async () => {
    let llamado = false;
    const ocr = crear(async () => {
      llamado = true;
      return { ok: true, texto: 'x', confianza: 1 };
    });
    const c = new AbortController();
    c.abort();
    await expect(
      ocr.reconocer({ bytes: png(), idiomas: ['spa'], senal: c.signal }),
    ).rejects.toMatchObject({ codigo: 'herramientas.ocr_cancelada' });
    expect(llamado).toBe(false);

    const lento = crear(
      async () => {
        const e = new Error('plazo');
        e.name = 'TimeoutError';
        throw e;
      },
      { plazoMs: 5000 },
    );
    await expect(lento.reconocer({ bytes: png(), idiomas: ['spa'] })).rejects.toMatchObject({
      codigo: 'herramientas.ocr_plazo',
      datos: { segundos: 5 },
    });
    const roto = crear(async () => ({ ok: false, error: 'detalle interno con C:\\ruta\\secreta' }));
    const e = await roto.reconocer({ bytes: png(), idiomas: ['spa'] }).catch((x: unknown) => x);
    expect(e).toMatchObject({ codigo: 'herramientas.ocr_fallo' });
    // El detalle del proceso aparte no llega al usuario.
    expect(String((e as Error).message)).not.toContain('secreta');
    expect(await readdir(base)).toEqual([]);
  });

  it('limpiarTextoOcr unifica saltos de línea, quita NUL y acota el tamaño', () => {
    expect(limpiarTextoOcr('a\r\nb\rc\0d  \n\n')).toBe('a\nb\ncd');
    expect(limpiarTextoOcr('x'.repeat(LIMITES_OCR.textoMax + 10)).length).toBe(
      LIMITES_OCR.textoMax,
    );
  });

  it('una carpeta temporal nueva por lectura', async () => {
    const a = await carpetaTemporalOcr(base);
    const b = await carpetaTemporalOcr(base);
    expect(a).not.toBe(b);
    await mkdir(path.join(a, 'x'));
  });
});
