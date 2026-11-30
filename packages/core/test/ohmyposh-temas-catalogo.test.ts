import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { beforeEach, describe, expect, it } from 'vitest';
import { ejecutableDe } from '../src/catalogo/catalogo';
import {
  ACTIVO_TEMAS_OHMYPOSH,
  fuenteOhMyPoshTemas,
  RELEASE_OHMYPOSH,
  SHA256_TEMAS_OHMYPOSH,
  VERSION_OHMYPOSH,
} from '../src/catalogo/fuentes/ohmyposh';
import { huellaFuerte } from '../src/catalogo/huellas';
import { Instalador } from '../src/catalogo/instalador';
import { validarIndice } from '../src/catalogo/vivo';
import { Eventos, type EventosNucleo } from '../src/eventos';
import { Rutas } from '../src/rutas';
import { fetchFalso, fixture, zipDe } from './catalogo-falso';
import { carpetaTemporal } from './temporales';

// Temas oficiales de Oh My Posh (G2t): themes.zip del MISMO release que el programa, con la
// huella que GitHub publica para ese activo. Sin red: el fixture copia esos campos.
const ctx = {
  f: (() => Promise.reject(new Error('sin red'))) as typeof fetch,
  idCatalogo: 'win-x64' as const,
};

let rutas: Rutas;
beforeEach(async () => {
  rutas = new Rutas(await carpetaTemporal('pel-omp-temas-'));
  await rutas.asegurar();
});

describe('catálogo de temas de Oh My Posh', () => {
  it('la huella fijada es la que GitHub publica para themes.zip de este release', () => {
    const j = JSON.parse(fixture('ohmyposh-temas-digest.json')) as {
      assets: { name: string; digest: string }[];
    };
    const a = j.assets.find((x) => x.name === ACTIVO_TEMAS_OHMYPOSH);
    expect(a?.digest).toBe(`sha256:${SHA256_TEMAS_OHMYPOSH}`);
    expect(SHA256_TEMAS_OHMYPOSH).toMatch(/^[0-9a-f]{64}$/);
  });

  it('una sola entrada: themes.zip del release oficial, con huella fuerte y sin red', async () => {
    const v = await fuenteOhMyPoshTemas.listar(ctx);
    expect(v).toHaveLength(1);
    expect(v[0]!.url).toBe(`${RELEASE_OHMYPOSH}v${VERSION_OHMYPOSH}/themes.zip`);
    expect(v[0]!.url).toMatch(
      /^https:\/\/github\.com\/JanDeDobbeleer\/oh-my-posh\/releases\/download\/v[\d.]+\/themes\.zip$/,
    );
    expect(v[0]!.formato).toBe('zip');
    expect(huellaFuerte(v[0]!.huella ?? null)).toBe(true);
    expect(validarIndice('ohmyposhtemas', v)).toHaveLength(1);
    expect(ejecutableDe('ohmyposhtemas')).toBe('jandedobbeleer.omp.json');
    expect(await fuenteOhMyPoshTemas.listar({ ...ctx, idCatalogo: 'linux-x64' as never })).toEqual(
      [],
    );
  });

  it('sin huella: catalogo.sin_huella antes de pedir nada', async () => {
    const v = { ...(await fuenteOhMyPoshTemas.listar(ctx))[0]!, sha256: null, huella: null };
    const ff = fetchFalso({ [v.url]: Buffer.from('x') });
    const inst = new Instalador(rutas, new Eventos<EventosNucleo>(), ff.f, {
      esperasReintentoMs: [],
    });
    await expect(inst.instalar(v)).rejects.toMatchObject({ codigo: 'catalogo.sin_huella' });
    expect(ff.pedidas).toEqual([]);
  });

  it('un zip que no coincide con la huella fijada no se instala', async () => {
    const v = (await fuenteOhMyPoshTemas.listar(ctx))[0]!;
    const ff = fetchFalso({ [v.url]: zipDe({ 'jandedobbeleer.omp.json': '{}' }) });
    const inst = new Instalador(rutas, new Eventos<EventosNucleo>(), ff.f, {
      esperasReintentoMs: [],
    });
    await expect(inst.instalar(v)).rejects.toMatchObject({ codigo: 'catalogo.huella_no_coincide' });
    expect(existsSync(rutas.bin('ohmyposhtemas', v.version))).toBe(false);
  });

  it('con un zip que coincide (doble de prueba) instala y vigila toda la carpeta', async () => {
    const zip = zipDe({ 'jandedobbeleer.omp.json': '{"blocks":[]}', 'agnoster.omp.json': '{}' });
    const huella = createHash('sha256').update(zip).digest('hex');
    const v = {
      ...(await fuenteOhMyPoshTemas.listar(ctx))[0]!,
      sha256: huella,
      huella: { algoritmo: 'sha256' as const, valor: huella },
    };
    const ff = fetchFalso({ [v.url]: zip });
    const inst = new Instalador(rutas, new Eventos<EventosNucleo>(), ff.f, {
      esperasReintentoMs: [],
    });
    await inst.instalar(v);
    const carpeta = rutas.bin('ohmyposhtemas', v.version);
    expect(await inst.integridadEjecutable('ohmyposhtemas', v.version)).toBe('ok');
    // Un archivo cambiado, y uno de más, cuentan como alterado.
    const { writeFile } = await import('node:fs/promises');
    await writeFile(path.join(carpeta, 'agnoster.omp.json'), '{"x":1}');
    expect(await inst.integridadEjecutable('ohmyposhtemas', v.version, { sinCache: true })).toBe(
      'alterado',
    );
    expect((await readFile(path.join(carpeta, 'jandedobbeleer.omp.json'), 'utf8')).length).toBe(
      '{"blocks":[]}'.length,
    );
  });
});
