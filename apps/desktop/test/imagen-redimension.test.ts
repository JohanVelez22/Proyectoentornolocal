import { describe, expect, it, vi } from 'vitest';
import {
  formatoDeSalida,
  procesarLote,
  redimensionarArchivo,
  type ApiRedimension,
} from '../src/renderer/utilidades/imagenRedimension';

function api(sobre: Partial<ApiRedimension> = {}): ApiRedimension & {
  guardarImagenJunto: ReturnType<typeof vi.fn>;
} {
  return {
    leerImagen: vi.fn(async (ruta: string) => ({
      nombre: ruta.split(/[\\/]/).pop()!,
      tipo: 'jpeg',
      ancho: 1000,
      alto: 500,
      bytes: new Uint8Array([1, 2, 3]),
    })),
    tamanoRedimensionado: vi.fn(async (o, modo) => {
      const f = modo.tipo === 'porcentaje' ? modo.porcentaje / 100 : 1;
      return { ancho: Math.round(o.ancho * f), alto: Math.round(o.alto * f) };
    }),
    guardarImagenJunto: vi.fn(async (_o: string, _s: string, d: Uint8Array) => ({
      archivo: 'copia.jpg',
      bytes: d.byteLength,
    })),
    ...sobre,
  } as never;
}

const bitmap = { width: 1000, height: 500, close: vi.fn() } as unknown as ImageBitmap;

describe('redimensionarArchivo', () => {
  it('lee, remuestrea al tamaño del núcleo y guarda una copia junto al original', async () => {
    const a = api();
    const remuestrear = vi.fn(async (_b: ImageBitmap, w: number, h: number) => ({ w, h }) as never);
    const codificar = vi.fn(async () => new Uint8Array([9, 9]));
    const r = await redimensionarArchivo(
      'C:\\fotos\\gato.jpg',
      { tipo: 'porcentaje', porcentaje: 50 },
      '-redim',
      { api: a, decodificar: async () => bitmap, remuestrear, codificar },
    );
    expect(remuestrear).toHaveBeenCalledWith(bitmap, 500, 250);
    expect(codificar).toHaveBeenCalledWith({ w: 500, h: 250 }, 'jpeg');
    expect(a.guardarImagenJunto).toHaveBeenCalledWith(
      'C:\\fotos\\gato.jpg',
      '-redim',
      new Uint8Array([9, 9]),
    );
    expect(r).toMatchObject({ ancho: 500, alto: 250, archivo: 'copia.jpg' });
    expect(bitmap.close).toHaveBeenCalled();
  });

  it('si el núcleo rechaza el tamaño no decodifica ni guarda nada', async () => {
    const decodificar = vi.fn();
    const a = api({
      tamanoRedimensionado: async () => {
        throw new Error('herramientas.redimension_salida');
      },
    });
    await expect(
      redimensionarArchivo('a.png', { tipo: 'porcentaje', porcentaje: 9999 }, '-r', {
        api: a,
        decodificar,
      }),
    ).rejects.toThrow('redimension_salida');
    expect(decodificar).not.toHaveBeenCalled();
    expect(a.guardarImagenJunto).not.toHaveBeenCalled();
  });

  it('libera el bitmap aunque falle al codificar', async () => {
    const cerrar = vi.fn();
    const b = { width: 1, height: 1, close: cerrar } as unknown as ImageBitmap;
    await expect(
      redimensionarArchivo('a.png', { tipo: 'porcentaje', porcentaje: 50 }, '-r', {
        api: api(),
        decodificar: async () => b,
        remuestrear: async () => ({}) as never,
        codificar: async () => {
          throw new Error('boom');
        },
      }),
    ).rejects.toThrow('boom');
    expect(cerrar).toHaveBeenCalled();
  });
});

describe('formatoDeSalida', () => {
  it('conserva jpeg y webp; el resto sale en png', () => {
    expect(formatoDeSalida('jpeg')).toBe('jpeg');
    expect(formatoDeSalida('webp')).toBe('webp');
    for (const t of ['png', 'gif', 'bmp', 'ico']) expect(formatoDeSalida(t)).toBe('png');
  });
});

describe('procesarLote', () => {
  const copia = (ruta: string) => ({ ruta, archivo: `${ruta}.copia`, ancho: 1, alto: 1, bytes: 1 });

  it('procesa en orden, sigue tras un fallo y avisa del progreso', async () => {
    const orden: string[] = [];
    const progreso: [number, number][] = [];
    const r = await procesarLote(
      ['a', 'b', 'c'],
      async (ruta) => {
        orden.push(ruta);
        if (ruta === 'b') throw new Error('mala');
        return copia(ruta);
      },
      { alProgreso: (h, t) => progreso.push([h, t]) },
    );
    expect(orden).toEqual(['a', 'b', 'c']);
    expect(r.map((x) => !!x.copia)).toEqual([true, false, true]);
    expect(progreso).toEqual([
      [1, 3],
      [2, 3],
      [3, 3],
    ]);
  });

  it('nunca lanza dos a la vez', async () => {
    let en = 0;
    let maximo = 0;
    await procesarLote(['a', 'b', 'c', 'd'], async (ruta) => {
      en++;
      maximo = Math.max(maximo, en);
      await new Promise((r) => setTimeout(r, 2));
      en--;
      return copia(ruta);
    });
    expect(maximo).toBe(1);
  });

  it('la señal corta el lote entre una imagen y la siguiente', async () => {
    const c = new AbortController();
    const r = await procesarLote(
      ['a', 'b', 'c'],
      async (ruta) => {
        if (ruta === 'a') c.abort();
        return copia(ruta);
      },
      { senal: c.signal },
    );
    expect(r).toHaveLength(1);
  });
});
