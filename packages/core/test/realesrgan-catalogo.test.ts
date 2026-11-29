import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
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
});
