import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { ejecutableDe, type VersionDisponible } from '../src/catalogo/catalogo';
import { urlOficial } from '../src/catalogo/comun';
import {
  CARPETA_OCR_PAQUETE,
  fuenteOcrDatos,
  IDIOMAS_OCR,
  urlOcr,
} from '../src/catalogo/fuentes/ocr';
import {
  fuentePiper,
  fuenteVocesPiper,
  MOTIVO_BLOQUEO_PIPER,
  REVISION_VOCES_PIPER,
  urlVozPiper,
  VOCES_PIPER,
} from '../src/catalogo/fuentes/piper';
import {
  BYTES_WHISPER_X64,
  fuenteWhisperCpp,
  fuenteWhisperModelos,
  MODELOS_WHISPER,
  REVISION_MODELOS_WHISPER,
  SHA256_WHISPER_X64,
  URL_WHISPER_X64,
  VERSION_WHISPER,
} from '../src/catalogo/fuentes/whisper';
import { huellaFuerte } from '../src/catalogo/huellas';
import { Instalador } from '../src/catalogo/instalador';
import { validarIndice } from '../src/catalogo/vivo';
import { Eventos, type EventosNucleo } from '../src/eventos';
import type { Ejecutor } from '../src/plataforma/tipos';
import { Rutas } from '../src/rutas';
import { fetchFalso, fixture, zipDe } from './catalogo-falso';
import { carpetaTemporal } from './temporales';

/**
 * Imagen a texto, texto a voz y voz a texto (G2d): las huellas fijadas en el código salen de las
 * fuentes oficiales (digest de GitHub, `oid sha256` LFS de Hugging Face, `dist.integrity` del
 * registro de npm) y se guardaron como fixtures. Ninguna prueba toca la red ni descarga un motor.
 */
const ctx = {
  f: (() => Promise.reject(new Error('sin red'))) as typeof fetch,
  idCatalogo: 'win-x64' as const,
};
const PUBLICO = async (): Promise<string[]> => ['93.184.216.34'];
const json = <T>(nombre: string): T => JSON.parse(fixture(nombre)) as T;
const sha = (b: Buffer, a: 'sha256' | 'sha512' = 'sha256'): string =>
  createHash(a).update(b).digest('hex');

describe('huellas fijadas = huellas oficiales (fixtures)', () => {
  it('whisper.cpp: el digest que GitHub publica para whisper-bin-x64.zip de la versión estable', () => {
    const f = json<{
      tag: string;
      prerelease: boolean;
      activo: { name: string; size: number; digest: string; url: string };
    }>('whisper-release.json');
    expect(f.prerelease).toBe(false);
    expect(f.tag).toBe(`v${VERSION_WHISPER}`);
    expect(f.activo.name).toBe('whisper-bin-x64.zip');
    expect(f.activo.digest).toBe(`sha256:${SHA256_WHISPER_X64}`);
    expect(f.activo.size).toBe(BYTES_WHISPER_X64);
    expect(f.activo.url).toBe(URL_WHISPER_X64);
  });

  it('modelos de whisper.cpp: el oid sha256 del puntero LFS, por revisión', () => {
    const f = json<{
      revision: string;
      modelos: { archivo: string; bytes: number; sha256: string }[];
    }>('whisper-modelos.json');
    expect(f.revision).toBe(REVISION_MODELOS_WHISPER);
    expect(f.modelos).toHaveLength(MODELOS_WHISPER.length);
    for (const m of MODELOS_WHISPER) {
      expect(
        f.modelos.find((x) => x.archivo === m.archivo),
        m.archivo,
      ).toEqual({
        archivo: m.archivo,
        bytes: m.bytes,
        sha256: m.sha256,
      });
    }
  });

  it('voces de Piper: el oid sha256 LFS de cada .onnx y el SHA-1 de Git de su .onnx.json', () => {
    const f = json<{
      revision: string;
      voces: {
        ruta: string;
        onnxBytes: number;
        onnxSha256: string;
        jsonBytes: number;
        jsonGitSha1: string;
        jsonLfs: boolean;
      }[];
    }>('piper-voces.json');
    expect(f.revision).toBe(REVISION_VOCES_PIPER);
    expect(f.voces).toHaveLength(VOCES_PIPER.length);
    for (const v of VOCES_PIPER) {
      const o = f.voces.find((x) => x.ruta === v.ruta);
      expect(o, v.id).toBeDefined();
      expect(o!.onnxSha256, v.id).toBe(v.onnxSha256);
      expect(o!.onnxBytes, v.id).toBe(v.onnxBytes);
      expect(o!.jsonGitSha1, v.id).toBe(v.jsonGitSha1);
      expect(o!.jsonBytes, v.id).toBe(v.jsonBytes);
      // Si algún día el .json pasara a LFS, habría que fijar su SHA-256 en su lugar.
      expect(o!.jsonLfs, v.id).toBe(false);
      expect(v.ruta.endsWith(v.id), v.id).toBe(true);
    }
  });

  it('datos de idioma de Tesseract: el SHA-512 del dist.integrity del registro de npm', () => {
    const f = json<{
      paquetes: {
        idioma: string;
        url: string;
        integrity: string;
        sha512: string;
        bytes: number;
        licencia: string;
      }[];
    }>('ocr-npm.json');
    expect(f.paquetes).toHaveLength(IDIOMAS_OCR.length);
    for (const i of IDIOMAS_OCR) {
      const o = f.paquetes.find((x) => x.idioma === i.idioma)!;
      expect(o.integrity.startsWith('sha512-')).toBe(true);
      expect(Buffer.from(o.integrity.slice(7), 'base64').toString('hex')).toBe(i.sha512);
      expect(o.sha512).toBe(i.sha512);
      expect(o.bytes).toBe(i.bytes);
      expect(o.url).toBe(urlOcr(i.idioma));
      expect(o.licencia).toBe('MIT');
    }
  });

  it('el programa de Piper no tiene huella oficial: el release archivado no publica digest', () => {
    const f = json<{
      antiguo: { archivado: boolean; activo: { name: string; digest: string | null } };
      sucesor: { activos: string[] };
    }>('piper-release.json');
    expect(f.antiguo.archivado).toBe(true);
    expect(f.antiguo.activo.name).toBe('piper_windows_amd64.zip');
    expect(f.antiguo.activo.digest).toBeNull();
    // El sucesor solo distribuye paquetes de Python, ningún ejecutable.
    expect(f.sucesor.activos.every((a) => /\.(whl|tar\.gz)$/.test(a))).toBe(true);
  });
});

describe('entradas del catálogo', () => {
  const entradas = async (): Promise<Record<string, VersionDisponible[]>> => ({
    ocrdatos: await fuenteOcrDatos.listar(ctx),
    whispercpp: await fuenteWhisperCpp.listar(ctx),
    whispermodelos: await fuenteWhisperModelos.listar(ctx),
    piper: await fuentePiper.listar(ctx),
    vocespiper: await fuenteVocesPiper.listar(ctx),
  });

  it('todas pasan la validación del índice, con URL oficial y huella fuerte (salvo Piper)', async () => {
    for (const [servicio, v] of Object.entries(await entradas())) {
      expect(validarIndice(servicio as never, v), servicio).toHaveLength(v.length);
      for (const x of v) {
        expect(urlOficial(x.url), x.url).toBe(true);
        if (servicio !== 'piper') {
          expect(huellaFuerte(x.huella ?? null), x.version).toBe(true);
          expect(x.bytes, x.version).toBeGreaterThan(0);
        }
      }
    }
    expect((await entradas()).ocrdatos!.map((x) => x.version)).toContain('1.0.0-spa');
    expect((await entradas()).ocrdatos!.every((x) => x.huella?.algoritmo === 'sha512')).toBe(true);
    expect((await entradas()).vocespiper!.every((x) => x.espejos === true)).toBe(true);
    expect((await entradas()).whispermodelos!.every((x) => x.espejos === true)).toBe(true);
  });

  it('en otro sistema no se ofrece nada', async () => {
    for (const f of [
      fuenteOcrDatos,
      fuenteWhisperCpp,
      fuenteWhisperModelos,
      fuentePiper,
      fuenteVocesPiper,
    ]) {
      expect(await f.listar({ ...ctx, idCatalogo: 'linux-x64' as never })).toEqual([]);
    }
  });

  it('cada voz y cada modelo se pide por revisión (commit), nunca por rama', async () => {
    for (const v of VOCES_PIPER) {
      expect(urlVozPiper(v, 'onnx')).toContain(`/resolve/${REVISION_VOCES_PIPER}/`);
      expect(urlOficial(urlVozPiper(v, 'onnx'))).toBe(true);
      expect(urlOficial(urlVozPiper(v, 'onnx.json'))).toBe(true);
    }
    for (const x of (await entradas()).whispermodelos!) {
      expect(x.url).toContain(`/resolve/${REVISION_MODELOS_WHISPER}/`);
    }
  });

  it('los ejecutables de cada servicio y las voces con cuatro calidades en es_ES, es_MX y en_US', () => {
    expect(ejecutableDe('whispercpp')).toBe('whisper-cli.exe');
    expect(ejecutableDe('piper')).toBe('piper.exe');
    expect(new Set(VOCES_PIPER.map((v) => v.idioma))).toEqual(new Set(['es_ES', 'es_MX', 'en_US']));
    expect(new Set(VOCES_PIPER.map((v) => v.calidad))).toEqual(
      new Set(['x_low', 'low', 'medium', 'high']),
    );
    expect(IDIOMAS_OCR.map((i) => i.idioma).slice(0, 2)).toEqual(['spa', 'eng']);
  });
});

describe('hosts compartidos: solo las rutas de estos modelos', () => {
  it('Hugging Face: solo los dos repositorios, por resolve y con nombre de archivo esperado', () => {
    const base = 'https://huggingface.co';
    expect(
      urlOficial(`${base}/rhasspy/piper-voices/resolve/${REVISION_VOCES_PIPER}/es/x.onnx`),
    ).toBe(true);
    expect(urlOficial(`${base}/ggerganov/whisper.cpp/resolve/abc/ggml-tiny.bin`)).toBe(true);
    for (const mal of [
      `${base}/otro/modelo/resolve/abc/ggml-tiny.bin`,
      `${base}/rhasspy/piper-voices/blob/abc/x.onnx`,
      `${base}/rhasspy/piper-voices/resolve/abc/x.exe`,
      `${base}/rhasspy/piper-voices/resolve/abc/x.pickle`,
      `${base}/ggerganov/whisper.cpp/resolve/abc/ggml-large.bin`,
      `${base}/rhasspy/piper-voices/resolve/abc%2f..%2fx.onnx`,
      `http://huggingface.co/rhasspy/piper-voices/resolve/abc/x.onnx`,
      'https://huggingface.co:8443/rhasspy/piper-voices/resolve/abc/x.onnx',
      'https://cdn-lfs.huggingface.co/x.onnx',
    ]) {
      expect(urlOficial(mal), mal).toBe(false);
    }
  });

  it('registro de npm: solo @tesseract.js-data; el resto del registro sigue sin ser del catálogo', () => {
    expect(urlOficial(urlOcr('spa'))).toBe(true);
    for (const mal of [
      'https://registry.npmjs.org/x.tgz',
      'https://registry.npmjs.org/express/-/express-4.18.2.tgz',
      'https://registry.npmjs.org/@tesseract.js-data/spa/-/spa-1.0.0.exe',
      'https://registry.npmjs.org/@tesseract.js-data/spa/-/..%2f..%2fx-1.0.0.tgz',
      'https://registry.npmjs.org/@otro/spa/-/spa-1.0.0.tgz',
    ]) {
      expect(urlOficial(mal), mal).toBe(false);
    }
  });
});

describe('instalación con el catálogo (fetch, tar y reloj falsos)', () => {
  const eventos = new Eventos<EventosNucleo>();
  let rutas: Rutas;
  beforeEach(async () => {
    rutas = new Rutas(await carpetaTemporal('pel-motores-'));
    await rutas.asegurar();
  });

  it('Piper: sin huella falla con catalogo.sin_huella ANTES de pedir nada', async () => {
    const v = (await fuentePiper.listar(ctx))[0]!;
    expect(v.sha256).toBeNull();
    expect(v.huella).toBeNull();
    expect(MOTIVO_BLOQUEO_PIPER.length).toBeGreaterThan(20);
    const ff = fetchFalso({ [v.url]: Buffer.from('zip') });
    const inst = new Instalador(rutas, eventos, ff.f, { esperasReintentoMs: [] });
    await expect(inst.instalar(v)).rejects.toMatchObject({ codigo: 'catalogo.sin_huella' });
    expect(ff.pedidas).toEqual([]);
  });

  it('datos de idioma: tgz con SHA-512, extraído con tar, deja solo la variante best_int', async () => {
    const base = (await fuenteOcrDatos.listar(ctx)).find((x) => x.version === '1.0.0-spa')!;
    const cuerpo = Buffer.from('tgz falso del idioma');
    const v = { ...base, huella: { algoritmo: 'sha512' as const, valor: sha(cuerpo, 'sha512') } };
    const llamadas: string[][] = [];
    const exec: Ejecutor = async (_cmd, args) => {
      llamadas.push(args);
      if (args[0] === '-tf') {
        return {
          codigo: 0,
          stdout: `package/4.0.0_best_int/spa.traineddata.gz\npackage/4.0.0/spa.traineddata.gz`,
          stderr: '',
        };
      }
      if (args[0] === '-tvf') {
        return {
          codigo: 0,
          stdout: [
            '-rw-r--r--  0 0      0          20 oct. 26  1985 package/4.0.0_best_int/spa.traineddata.gz',
            '-rw-r--r--  0 0      0          30 oct. 26  1985 package/4.0.0/spa.traineddata.gz',
          ].join('\n'),
          stderr: '',
        };
      }
      const destino = args[args.indexOf('-C') + 1]!;
      await mkdir(path.join(destino, CARPETA_OCR_PAQUETE), { recursive: true });
      await writeFile(path.join(destino, CARPETA_OCR_PAQUETE, 'spa.traineddata.gz'), 'datos');
      await mkdir(path.join(destino, 'package', '4.0.0'), { recursive: true });
      await writeFile(path.join(destino, 'package', '4.0.0', 'spa.traineddata.gz'), 'grande');
      return { codigo: 0, stdout: '', stderr: '' };
    };
    const ff = fetchFalso({ [v.url]: cuerpo });
    const inst = new Instalador(rutas, eventos, ff.f, {
      esperasReintentoMs: [],
      exec,
      rutaTar: 'tar-falso',
    });
    await inst.instalar(v);
    const carpeta = rutas.bin('ocrdatos', '1.0.0-spa');
    expect(existsSync(path.join(carpeta, 'spa.traineddata.gz'))).toBe(true);
    expect(existsSync(path.join(carpeta, 'package'))).toBe(false);
    expect(llamadas.map((a) => a[0])).toEqual(['-tf', '-tvf', '-xf']);
    expect(await inst.integridadEjecutable('ocrdatos', '1.0.0-spa')).toBe('ok');
    // Un archivo cambiado después se detecta antes de usarlo.
    await writeFile(path.join(carpeta, 'spa.traineddata.gz'), 'otro');
    expect(await inst.integridadEjecutable('ocrdatos', '1.0.0-spa', { sinCache: true })).toBe(
      'alterado',
    );
  });

  it('datos de idioma con otra suma: no se extrae ni se instala nada', async () => {
    const v = (await fuenteOcrDatos.listar(ctx))[0]!;
    let extrajo = false;
    const exec: Ejecutor = async () => {
      extrajo = true;
      return { codigo: 0, stdout: '', stderr: '' };
    };
    const inst = new Instalador(
      rutas,
      eventos,
      fetchFalso({ [v.url]: Buffer.from('otro contenido') }).f,
      { esperasReintentoMs: [], exec, rutaTar: 'tar-falso' },
    );
    await expect(inst.instalar(v)).rejects.toMatchObject({ codigo: 'catalogo.huella_no_coincide' });
    expect(extrajo).toBe(false);
    expect(await inst.instalados('ocrdatos')).toEqual([]);
  });

  it('whisper.cpp: el zip trae el programa dentro de Release/ y se guarda solo esa carpeta', async () => {
    const base = (await fuenteWhisperCpp.listar(ctx))[0]!;
    const zip = zipDe({
      'Release/whisper-cli.exe': 'EXE',
      'Release/ggml.dll': 'DLL',
      'Release/whisper.dll': 'DLL',
      'LEEME.txt': 'x',
    });
    const v = {
      ...base,
      sha256: sha(zip),
      huella: { algoritmo: 'sha256' as const, valor: sha(zip) },
    };
    const inst = new Instalador(rutas, eventos, fetchFalso({ [v.url]: zip }).f, {
      esperasReintentoMs: [],
    });
    await inst.instalar(v);
    const carpeta = rutas.bin('whispercpp', VERSION_WHISPER);
    expect(existsSync(path.join(carpeta, 'whisper-cli.exe'))).toBe(true);
    expect(existsSync(path.join(carpeta, 'ggml.dll'))).toBe(true);
    expect(existsSync(path.join(carpeta, 'LEEME.txt'))).toBe(false);
    expect(await inst.integridadEjecutable('whispercpp', VERSION_WHISPER)).toBe('ok');
    // Una DLL plantada junto al programa cuenta como alteración (manifiesto de toda la carpeta).
    await writeFile(path.join(carpeta, 'plantada.dll'), 'mala');
    expect(await inst.integridadEjecutable('whispercpp', VERSION_WHISPER, { sinCache: true })).toBe(
      'alterado',
    );
  });

  it('modelo de whisper: sigue la redirección al CDN de Hugging Face y verifica la huella', async () => {
    const base = (await fuenteWhisperModelos.listar(ctx))[0]!;
    const cuerpo = Buffer.from('modelo ggml falso');
    const v = {
      ...base,
      sha256: sha(cuerpo),
      huella: { algoritmo: 'sha256' as const, valor: sha(cuerpo) },
    };
    const cdn = 'https://cas-bridge.xethub.hf.co/xet-bridge-us/abc/ggml-tiny.bin';
    const ff = fetchFalso({ [v.url]: { ir: cdn }, [cdn]: cuerpo });
    const inst = new Instalador(rutas, eventos, ff.f, {
      esperasReintentoMs: [],
      resolverHost: PUBLICO,
    });
    await inst.instalar(v);
    expect(ff.pedidas).toEqual([v.url, cdn]);
    expect(existsSync(path.join(rutas.bin('whispermodelos', v.version), 'ggml-tiny.bin'))).toBe(
      true,
    );
    // Con otra suma no se instala.
    const malo = new Instalador(
      new Rutas(await carpetaTemporal('pel-motores2-')),
      eventos,
      fetchFalso({ [base.url]: { ir: cdn }, [cdn]: Buffer.from('otro') }).f,
      { esperasReintentoMs: [], resolverHost: PUBLICO },
    );
    await expect(malo.instalar(v)).rejects.toMatchObject({ codigo: 'catalogo.huella_no_coincide' });
  });

  it('una voz o un modelo redirigidos a una IP, a un host interno o por http se cortan', async () => {
    const v = (await fuenteVocesPiper.listar(ctx))[0]!;
    for (const destino of [
      'https://127.0.0.1/voz.onnx',
      'https://servidor.local/voz.onnx',
      'http://cdn.example.org/voz.onnx',
    ]) {
      const ff = fetchFalso({ [v.url]: { ir: destino }, [destino]: Buffer.from('x') });
      const inst = new Instalador(rutas, eventos, ff.f, { esperasReintentoMs: [] });
      await expect(inst.instalar(v), destino).rejects.toMatchObject({
        codigo: 'catalogo.redireccion_ajena',
      });
      expect(ff.pedidas).toEqual([v.url]);
    }
  });
});
