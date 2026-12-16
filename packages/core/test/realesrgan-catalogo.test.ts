import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readFile, rm, utimes, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { ejecutableDe, type VersionDisponible } from '../src/catalogo/catalogo';
import { fuenteRealesrgan, RELEASE_REALESRGAN } from '../src/catalogo/fuentes/realesrgan';
import { Instalador } from '../src/catalogo/instalador';
import { validarIndice } from '../src/catalogo/vivo';
import { Eventos, type EventosNucleo } from '../src/eventos';
import { Rutas } from '../src/rutas';
import { fetchFalso } from './catalogo-falso';
import { carpetaTemporal } from './temporales';
import { zip } from './zip-prueba';

let rutas: Rutas;
beforeEach(async () => {
  rutas = new Rutas(await carpetaTemporal('pel-resrgan-'));
  await rutas.asegurar();
});

const ctx = {
  f: (() => Promise.reject(new Error('sin red'))) as typeof fetch,
  idCatalogo: 'win-x64' as const,
};

describe('catálogo de Real-ESRGAN', () => {
  it('el servicio es instalable y su ejecutable es el del release oficial', () => {
    expect(ejecutableDe('realesrgan')).toBe('realesrgan-ncnn-vulkan.exe');
  });

  it('ofrece una sola versión, del release oficial del proyecto, sin consultar la red', async () => {
    const v = await fuenteRealesrgan.listar(ctx);
    expect(v).toHaveLength(1);
    expect(v[0]!.url.startsWith(RELEASE_REALESRGAN)).toBe(true);
    expect(v[0]!.url).toMatch(/\/xinntao\/Real-ESRGAN-ncnn-vulkan\/releases\/download\/v[\d.]+\//);
    expect(validarIndice('realesrgan', v)).toHaveLength(1);
  });

  it('no ofrece nada fuera de Windows x64', async () => {
    expect(await fuenteRealesrgan.listar({ ...ctx, idCatalogo: 'linux-x64' as never })).toEqual([]);
  });

  it('mientras no haya huella oficial fijada la entrada la exige: no hay forma de saltarla', async () => {
    const [v] = await fuenteRealesrgan.listar(ctx);
    expect(v!.sha256).toBeNull();
    expect(v!.huella ?? null).toBeNull();
  });
});

describe('Instalador con la entrada de Real-ESRGAN', () => {
  const EXE = 'binario falso de prueba';
  const PAQUETE = zip({ 'realesrgan-ncnn-vulkan.exe': EXE, 'models/a.param': 'x' });
  const sha = (b: Buffer): string => createHash('sha256').update(b).digest('hex');
  const eventos = new Eventos<EventosNucleo>();

  async function entrada(): Promise<VersionDisponible> {
    return (await fuenteRealesrgan.listar(ctx))[0]!;
  }
  const exe = (v: VersionDisponible): string =>
    path.join(rutas.bin('realesrgan', v.version), 'realesrgan-ncnn-vulkan.exe');

  it('sin huella: error del catálogo antes de descargar nada', async () => {
    const v = await entrada();
    const ff = fetchFalso({ [v.url]: PAQUETE });
    const inst = new Instalador(rutas, eventos, ff.f, { esperasReintentoMs: [] });
    await expect(inst.instalar(v)).rejects.toMatchObject({ codigo: 'catalogo.sin_huella' });
    expect(ff.pedidas).toEqual([]);
    expect(existsSync(exe(v))).toBe(false);
  });

  it('con una huella que no coincide no instala', async () => {
    const v = {
      ...(await entrada()),
      sha256: 'a'.repeat(64),
      huella: { algoritmo: 'sha256' as const, valor: 'a'.repeat(64) },
    };
    const ff = fetchFalso({ [v.url]: PAQUETE });
    const inst = new Instalador(rutas, eventos, ff.f, { esperasReintentoMs: [] });
    await expect(inst.instalar(v)).rejects.toMatchObject({ codigo: 'catalogo.huella_no_coincide' });
    expect(existsSync(exe(v))).toBe(false);
  });

  it('con la huella correcta (doble de prueba) instala el paquete falso', async () => {
    const base = await entrada();
    const v = {
      ...base,
      sha256: sha(PAQUETE),
      huella: { algoritmo: 'sha256' as const, valor: sha(PAQUETE) },
    };
    const ff = fetchFalso({ [v.url]: PAQUETE });
    const inst = new Instalador(rutas, eventos, ff.f, { esperasReintentoMs: [] });
    await inst.instalar(v);
    expect(existsSync(exe(v))).toBe(true);
  });

  describe('integridad de toda la carpeta (B1, B2)', () => {
    const PAQ = zip({
      'realesrgan-ncnn-vulkan.exe': EXE,
      'models/a.param': 'param',
      'models/a.bin': 'bin',
    });
    async function instalada() {
      const base = await entrada();
      const huella = { algoritmo: 'sha256' as const, valor: sha(PAQ) };
      const v = { ...base, sha256: sha(PAQ), huella };
      const ff = fetchFalso({ [v.url]: PAQ });
      const inst = new Instalador(rutas, eventos, ff.f, { esperasReintentoMs: [] });
      await inst.instalar(v);
      return { inst, v, dir: rutas.bin('realesrgan', v.version) };
    }

    it('recién instalada: ok', async () => {
      const { inst, v } = await instalada();
      expect(await inst.integridadEjecutable('realesrgan', v.version)).toBe('ok');
    });
    it('sin la marca del ejecutable: alterado, no ok', async () => {
      const { inst, v, dir } = await instalada();
      await rm(path.join(dir, '.pel-exe-sha256'));
      expect(await inst.integridadEjecutable('realesrgan', v.version)).toBe('alterado');
    });
    it('una DLL plantada junto al ejecutable: alterado', async () => {
      const { inst, v, dir } = await instalada();
      await writeFile(path.join(dir, 'vulkan-1.dll'), 'mala');
      expect(await inst.integridadEjecutable('realesrgan', v.version)).toBe('alterado');
    });
    it('un archivo extra dentro de models: alterado', async () => {
      const { inst, v, dir } = await instalada();
      await writeFile(path.join(dir, 'models', 'extra.bin'), 'x');
      expect(await inst.integridadEjecutable('realesrgan', v.version)).toBe('alterado');
    });
    it('un modelo cambiado o borrado: alterado', async () => {
      const { inst, v, dir } = await instalada();
      await writeFile(path.join(dir, 'models', 'a.bin'), 'otro');
      expect(await inst.integridadEjecutable('realesrgan', v.version)).toBe('alterado');
      await writeFile(path.join(dir, 'models', 'a.bin'), 'bin');
      expect(await inst.integridadEjecutable('realesrgan', v.version)).toBe('ok');
      await rm(path.join(dir, 'models', 'a.param'));
      expect(await inst.integridadEjecutable('realesrgan', v.version)).toBe('alterado');
    });
    it.each([['null'], ['[]'], ['5'], ['"texto"'], ['{"a": 5}']])(
      'un manifiesto que no es un objeto de textos (%s): alterado, sin excepción',
      async (contenido) => {
        const { inst, v, dir } = await instalada();
        await writeFile(path.join(dir, '.pel-manifiesto.json'), contenido);
        expect(await inst.integridadEjecutable('realesrgan', v.version)).toBe('alterado');
      },
    );
    it('el resultado se recuerda mientras no cambie el tamaño ni la fecha de ningún archivo (N4)', async () => {
      const { inst, v, dir } = await instalada();
      const f = path.join(dir, 'models', 'a.bin');
      // Segundos enteros: `utimes` con decimales redondea a 100 ns y el `Math.floor(mtimeMs)` de
      // la firma de la caché podía caer un milisegundo abajo al restaurar la fecha (fallo raro).
      const T = 1_767_225_600;
      await utimes(f, T, T);
      expect(await inst.integridadEjecutable('realesrgan', v.version)).toBe('ok');
      // Mismo tamaño y misma fecha: el contenido no se vuelve a leer (el resultado sale de la caché).
      await writeFile(f, 'xxx');
      await utimes(f, T, T);
      expect(await inst.integridadEjecutable('realesrgan', v.version)).toBe('ok');
      // Otra fecha invalida la caché y se vuelve a comprobar.
      await utimes(f, T, T + 5);
      expect(await inst.integridadEjecutable('realesrgan', v.version)).toBe('alterado');
    });
    it('un cambio de tamaño, un archivo nuevo o uno borrado invalidan la caché (N4)', async () => {
      const { inst, v, dir } = await instalada();
      expect(await inst.integridadEjecutable('realesrgan', v.version)).toBe('ok');
      await writeFile(path.join(dir, 'models', 'a.bin'), 'mas largo que antes');
      expect(await inst.integridadEjecutable('realesrgan', v.version)).toBe('alterado');
      await writeFile(path.join(dir, 'models', 'a.bin'), 'bin');
      const f2 = path.join(dir, 'x.dll');
      await writeFile(f2, 'x');
      expect(await inst.integridadEjecutable('realesrgan', v.version)).toBe('alterado');
      await rm(f2);
      // Vuelve el contenido original (otra fecha, pero hash igual): se recalcula y es ok.
      expect(await inst.integridadEjecutable('realesrgan', v.version)).toBe('ok');
    });
    it('el manifiesto lista todos los archivos con rutas relativas', async () => {
      const { dir } = await instalada();
      const m = JSON.parse(await readFile(path.join(dir, '.pel-manifiesto.json'), 'utf8'));
      expect(Object.keys(m).sort()).toEqual([
        'models/a.bin',
        'models/a.param',
        'realesrgan-ncnn-vulkan.exe',
      ]);
    });
  });
});
