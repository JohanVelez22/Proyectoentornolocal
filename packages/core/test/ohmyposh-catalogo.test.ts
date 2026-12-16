import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { stat, utimes, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { ejecutableDe, type VersionDisponible } from '../src/catalogo/catalogo';
import {
  ACTIVO_OHMYPOSH_X64,
  fuenteOhMyPosh,
  huellaOficial,
  RELEASE_OHMYPOSH,
  SHA256_OHMYPOSH_X64,
  VERSION_OHMYPOSH,
} from '../src/catalogo/fuentes/ohmyposh';
import { huellaFuerte } from '../src/catalogo/huellas';
import { Instalador } from '../src/catalogo/instalador';
import { validarIndice } from '../src/catalogo/vivo';
import { Eventos, type EventosNucleo } from '../src/eventos';
import { Rutas } from '../src/rutas';
import { fetchFalso, fixture } from './catalogo-falso';
import { carpetaTemporal } from './temporales';

// Oh My Posh (F6, idea 27): URL y SHA-256 fijados, con la huella leída del `checksums.txt` oficial
// del release. Sin red: el fixture es una copia literal de ese archivo.
let rutas: Rutas;
beforeEach(async () => {
  rutas = new Rutas(await carpetaTemporal('pel-omp-'));
  await rutas.asegurar();
});

const ctx = {
  f: (() => Promise.reject(new Error('sin red'))) as typeof fetch,
  idCatalogo: 'win-x64' as const,
};

describe('catálogo de Oh My Posh', () => {
  it('la huella fijada es la del checksums.txt oficial del release', () => {
    const oficial = huellaOficial(fixture('ohmyposh-checksums.txt'), ACTIVO_OHMYPOSH_X64);
    expect(oficial).toBe(SHA256_OHMYPOSH_X64);
    expect(SHA256_OHMYPOSH_X64).toMatch(/^[0-9a-f]{64}$/);
  });

  it('huellaOficial: sin la línea del activo, o con otra forma, da null', () => {
    expect(huellaOficial('', ACTIVO_OHMYPOSH_X64)).toBeNull();
    expect(
      huellaOficial(`${'a'.repeat(63)}  ${ACTIVO_OHMYPOSH_X64}`, ACTIVO_OHMYPOSH_X64),
    ).toBeNull();
    expect(huellaOficial(`${'a'.repeat(64)}  otro.exe`, ACTIVO_OHMYPOSH_X64)).toBeNull();
    expect(
      huellaOficial(`${'A'.repeat(64)}  ${ACTIVO_OHMYPOSH_X64}\r\n`, ACTIVO_OHMYPOSH_X64),
    ).toBe('a'.repeat(64));
  });

  it('una sola versión, del release oficial, con huella SHA-256 fuerte y sin consultar la red', async () => {
    const v = await fuenteOhMyPosh.listar(ctx);
    expect(v).toHaveLength(1);
    expect(v[0]!.url).toBe(`${RELEASE_OHMYPOSH}v${VERSION_OHMYPOSH}/${ACTIVO_OHMYPOSH_X64}`);
    expect(v[0]!.url).toMatch(
      /^https:\/\/github\.com\/JanDeDobbeleer\/oh-my-posh\/releases\/download\/v[\d.]+\/posh-windows-amd64\.exe$/,
    );
    expect(v[0]!.sha256).toBe(SHA256_OHMYPOSH_X64);
    expect(huellaFuerte(v[0]!.huella ?? null)).toBe(true);
    expect(validarIndice('ohmyposh', v)).toHaveLength(1);
    expect(ejecutableDe('ohmyposh')).toBe('oh-my-posh.exe');
  });

  it('no ofrece nada fuera de Windows x64', async () => {
    expect(await fuenteOhMyPosh.listar({ ...ctx, idCatalogo: 'linux-x64' as never })).toEqual([]);
  });
});

describe('Instalador con la entrada de Oh My Posh', () => {
  const EXE = Buffer.from('binario falso de prueba');
  const sha = (b: Buffer): string => createHash('sha256').update(b).digest('hex');
  const eventos = new Eventos<EventosNucleo>();
  const entrada = async (): Promise<VersionDisponible> => (await fuenteOhMyPosh.listar(ctx))[0]!;
  const exe = (v: VersionDisponible): string =>
    path.join(rutas.bin('ohmyposh', v.version), 'oh-my-posh.exe');

  it('sin huella (entrada sin sha256): catalogo.sin_huella ANTES de pedir nada, sin confirmarSinHuella', async () => {
    const v = { ...(await entrada()), sha256: null, huella: null };
    const ff = fetchFalso({ [v.url]: EXE });
    const inst = new Instalador(rutas, eventos, ff.f, { esperasReintentoMs: [] });
    await expect(inst.instalar(v)).rejects.toMatchObject({ codigo: 'catalogo.sin_huella' });
    expect(ff.pedidas).toEqual([]);
    expect(existsSync(exe(v))).toBe(false);
  });

  it('con un binario que no coincide con la huella fijada no instala', async () => {
    const v = await entrada();
    const ff = fetchFalso({ [v.url]: EXE });
    const inst = new Instalador(rutas, eventos, ff.f, { esperasReintentoMs: [] });
    await expect(inst.instalar(v)).rejects.toMatchObject({ codigo: 'catalogo.huella_no_coincide' });
    expect(existsSync(exe(v))).toBe(false);
  });

  it('con el binario que coincide (doble de prueba) instala y comprueba su integridad', async () => {
    const v = {
      ...(await entrada()),
      sha256: sha(EXE),
      huella: { algoritmo: 'sha256' as const, valor: sha(EXE) },
    };
    const ff = fetchFalso({ [v.url]: EXE });
    const inst = new Instalador(rutas, eventos, ff.f, { esperasReintentoMs: [] });
    await inst.instalar(v);
    expect(existsSync(exe(v))).toBe(true);
    expect(await inst.integridadEjecutable('ohmyposh', v.version)).toBe('ok');
  });
});

describe('integridad sin caché (B3)', () => {
  it('con el mismo tamaño y fecha la caché da ok; sinCache rehashea y detecta el cambio', async () => {
    const EXE = Buffer.from('binario falso de prueba');
    const sha = createHash('sha256').update(EXE).digest('hex');
    const ctxV = (await fuenteOhMyPosh.listar(ctx))[0]!;
    const v = { ...ctxV, sha256: sha, huella: { algoritmo: 'sha256' as const, valor: sha } };
    const ff = fetchFalso({ [v.url]: EXE });
    const inst = new Instalador(rutas, new Eventos<EventosNucleo>(), ff.f, {
      esperasReintentoMs: [],
    });
    await inst.instalar(v);
    expect(await inst.integridadEjecutable('ohmyposh', v.version)).toBe('ok');
    const ruta = path.join(rutas.bin('ohmyposh', v.version), 'oh-my-posh.exe');
    const antes = await stat(ruta);
    await writeFile(ruta, Buffer.from('binario FALSO de prueba')); // mismo largo
    await utimes(ruta, antes.atimeMs / 1000, antes.mtimeMs / 1000);
    expect(await inst.integridadEjecutable('ohmyposh', v.version)).toBe('ok'); // caché
    expect(await inst.integridadEjecutable('ohmyposh', v.version, { sinCache: true })).toBe(
      'alterado',
    );
  });
});
