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
  ACTIVO_SHERPA_X64,
  BYTES_SHERPA_X64,
  fuenteSherpa,
  fuenteVocesSherpa,
  nivelDeVoz,
  SHA256_SHERPA_X64,
  urlVozSherpa,
  URL_SHERPA_X64,
  PAQUETES_KOKORO,
  VERSION_SHERPA,
  IDIOMAS_SIN_VOZ_LOCAL,
  PAQUETE_SUPERTONIC,
  VOCES_RECOMENDADAS,
  VOCES_DISPONIBLES,
  VOCES_KOKORO,
  VOCES_SHERPA,
} from '../src/catalogo/fuentes/sherpa';
import { MUESTRAS_VOZ } from '../src/herramientas/vozSherpa';
import {
  BYTES_WHISPER_X64,
  fuenteWhisperCpp,
  fuenteWhisperModelos,
  MODELOS_WHISPER,
  modeloWhisperRecomendado,
  REVISION_MODELOS_WHISPER,
  SHA256_WHISPER_X64,
  URL_WHISPER_X64,
  VERSION_WHISPER,
} from '../src/catalogo/fuentes/whisper';
import { MODELOS_LOCALES_DICTADO } from '../src/voz/config';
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

  it('sherpa-onnx: el digest que GitHub publica para el programa de voz de la v1.13.8', () => {
    const f = json<{
      repo: string;
      tag: string;
      prerelease: boolean;
      activo: { name: string; size: number; digest: string; url: string };
    }>('sherpa-release.json');
    expect(f.repo).toBe('k2-fsa/sherpa-onnx');
    expect(f.prerelease).toBe(false);
    expect(f.tag).toBe(`v${VERSION_SHERPA}`);
    // La variante con programa de voz (sin `no-tts`) y con el runtime de C enlazado (`MT`).
    expect(f.activo.name).toBe(ACTIVO_SHERPA_X64);
    expect(f.activo.name).not.toContain('no-tts');
    expect(f.activo.digest).toBe(`sha256:${SHA256_SHERPA_X64}`);
    expect(f.activo.size).toBe(BYTES_SHERPA_X64);
    expect(f.activo.url).toBe(URL_SHERPA_X64);
  });

  it('voces de Piper para sherpa-onnx: el digest que GitHub publica para cada .tar.bz2', () => {
    const f = json<{
      repo: string;
      tag: string;
      voces: { id: string; name: string; size: number; digest: string; url: string }[];
    }>('sherpa-voces.json');
    expect(f.repo).toBe('k2-fsa/sherpa-onnx');
    expect(f.tag).toBe('tts-models');
    expect(f.voces).toHaveLength(VOCES_SHERPA.length);
    for (const v of VOCES_SHERPA) {
      const o = f.voces.find((x) => x.id === v.id);
      expect(o, v.id).toBeDefined();
      expect(o!.name, v.id).toBe(`vits-piper-${v.id}.tar.bz2`);
      expect(o!.digest, v.id).toBe(`sha256:${v.sha256}`);
      expect(o!.size, v.id).toBe(v.bytes);
      expect(o!.url, v.id).toBe(urlVozSherpa(v));
    }
  });

  it('Kokoro: el digest que GitHub publica para el paquete y los hablantes de su tabla', () => {
    const f = json<{
      repo: string;
      tag: string;
      paquetes: { id: string; name: string; size: number; digest: string; url: string }[];
      hablantes: Record<string, number>;
    }>('sherpa-kokoro.json');
    expect(f.repo).toBe('k2-fsa/sherpa-onnx');
    expect(f.tag).toBe('tts-models');
    expect(f.paquetes).toHaveLength(PAQUETES_KOKORO.length);
    for (const p of PAQUETES_KOKORO) {
      const o = f.paquetes.find((x) => x.id === p.id)!;
      expect(o.name).toBe(`${p.id}.tar.bz2`);
      expect(o.digest).toBe(`sha256:${p.sha256}`);
      expect(o.size).toBe(p.bytes);
      expect(o.url).toBe(urlVozSherpa(p));
    }
    const sids = Object.values(f.hablantes);
    for (const v of VOCES_KOKORO) {
      expect(sids, v.id).toContain(v.sid);
      expect(PAQUETES_KOKORO.some((p) => p.id === v.paquete)).toBe(true);
      // Solo idiomas que espeak-ng fonetiza y que tienen frase de muestra; el chino va con léxico.
      if (v.lexico) {
        expect(v.lang, v.id).toBeUndefined();
        expect(v.idioma, v.id).toBe('zh_CN');
        expect(v.lexico, v.id).toEqual(['lexicon-us-en.txt', 'lexicon-zh.txt']);
        expect(v.reglas, v.id).toEqual(['phone-zh.fst', 'date-zh.fst', 'number-zh.fst']);
      } else {
        expect(['es', 'en-us', 'en-gb', 'fr', 'it', 'pt-br', 'hi']).toContain(v.lang);
      }
    }
    // P4a: hindi y chino con los sid de la tabla oficial; el japonés existe pero no se ofrece.
    const sidDe = (id: string): number | undefined => VOCES_KOKORO.find((v) => v.id === id)?.sid;
    expect(sidDe('kokoro-hi-alpha')).toBe(f.hablantes['hf_alpha']);
    expect(sidDe('kokoro-hi-beta')).toBe(f.hablantes['hf_beta']);
    expect(sidDe('kokoro-hi-omega')).toBe(f.hablantes['hm_omega']);
    expect(sidDe('kokoro-hi-psi')).toBe(f.hablantes['hm_psi']);
    expect(sidDe('kokoro-zh-xiaoxiao')).toBe(f.hablantes['zf_xiaoxiao']);
    expect(sidDe('kokoro-zh-xiaoyi')).toBe(f.hablantes['zf_xiaoyi']);
    expect(sidDe('kokoro-zh-yunxi')).toBe(f.hablantes['zm_yunxi']);
    expect(sidDe('kokoro-zh-yunjian')).toBe(f.hablantes['zm_yunjian']);
    expect(VOCES_KOKORO.some((v) => v.idioma.startsWith('ja'))).toBe(false);
    // Desde Supertonic 3, los 16 idiomas de la app tienen alguna voz local.
    expect(IDIOMAS_SIN_VOZ_LOCAL).toEqual({});
    for (const base of 'es en fr pt de it ru uk zh ja ko hi tr id pl nl'.split(' ')) {
      expect(
        VOCES_DISPONIBLES.some((v) => !v.retirada && v.idioma.startsWith(`${base}_`)),
        base,
      ).toBe(true);
    }
    for (const base of Object.keys(IDIOMAS_SIN_VOZ_LOCAL)) {
      expect(VOCES_DISPONIBLES.some((v) => v.idioma.startsWith(`${base}_`))).toBe(false);
    }
    // Cada idioma de la lista de voces tiene su frase de muestra; los ids no se repiten.
    for (const v of VOCES_DISPONIBLES) expect(MUESTRAS_VOZ[v.idioma], v.id).toBeTruthy();
    expect(new Set(VOCES_DISPONIBLES.map((v) => v.id)).size).toBe(VOCES_DISPONIBLES.length);
  });

  it('Supertonic 3: el digest que GitHub publica, sus hablantes y sin chino', async () => {
    const f = json<{ name: string; size: number; digest: string; url: string }>(
      'sherpa-supertonic.json',
    );
    expect(f.digest).toBe(`sha256:${PAQUETE_SUPERTONIC.sha256}`);
    expect(f.size).toBe(PAQUETE_SUPERTONIC.bytes);
    expect(f.url).toBe(urlVozSherpa(PAQUETE_SUPERTONIC));
    const suyas = VOCES_DISPONIBLES.filter((v) => v.motor === 'supertonic');
    expect(suyas).toHaveLength(15 * 4);
    expect(suyas.every((v) => v.sid! >= 0 && v.sid! <= 9 && v.nivel === 'natural')).toBe(true);
    expect(suyas.some((v) => v.idioma.startsWith('zh'))).toBe(false);
    expect(ejecutableDe('vocessherpa', `1.0.0-${PAQUETE_SUPERTONIC.id}`)).toBe('voice.bin');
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
});

describe('entradas del catálogo', () => {
  const entradas = async (): Promise<Record<string, VersionDisponible[]>> => ({
    ocrdatos: await fuenteOcrDatos.listar(ctx),
    whispercpp: await fuenteWhisperCpp.listar(ctx),
    whispermodelos: await fuenteWhisperModelos.listar(ctx),
    sherpatts: await fuenteSherpa.listar(ctx),
    vocessherpa: await fuenteVocesSherpa.listar(ctx),
  });

  it('todas pasan la validación del índice, con URL oficial y huella fuerte', async () => {
    for (const [servicio, v] of Object.entries(await entradas())) {
      expect(validarIndice(servicio as never, v), servicio).toHaveLength(v.length);
      for (const x of v) {
        expect(urlOficial(x.url), x.url).toBe(true);
        expect(huellaFuerte(x.huella ?? null), x.version).toBe(true);
        expect(x.bytes, x.version).toBeGreaterThan(0);
      }
    }
    expect((await entradas()).ocrdatos!.map((x) => x.version)).toContain('1.0.0-spa');
    expect((await entradas()).ocrdatos!.every((x) => x.huella?.algoritmo === 'sha512')).toBe(true);
    // Programa y voces salen de GitHub Releases (host propio, sin espejos de terceros).
    for (const x of [...(await entradas()).sherpatts!, ...(await entradas()).vocessherpa!]) {
      expect(x.formato).toBe('tbz2');
      expect(x.espejos).toBeUndefined();
      expect(new URL(x.url).hostname).toBe('github.com');
    }
    expect((await entradas()).whispermodelos!.every((x) => x.espejos === true)).toBe(true);
  });

  it('los idiomas de la imagen a texto se ofrecen en todos los sistemas (son datos, no programas)', async () => {
    for (const id of ['linux-x64', 'linux-arm64', 'mac-x64', 'mac-arm64', 'win-arm64'] as const) {
      const r = await fuenteOcrDatos.listar({ ...ctx, idCatalogo: id as never });
      expect(
        r.map((x) => x.version),
        id,
      ).toContain('1.0.0-spa');
      expect(r.every((x) => x.huella?.algoritmo === 'sha512')).toBe(true);
    }
  });

  it('los programas son de cada sistema; los modelos de voz, los mismos en todos', async () => {
    for (const f of [fuenteWhisperCpp, fuenteSherpa]) {
      expect(await f.listar({ ...ctx, idCatalogo: 'linux-x64' as never })).toEqual([]);
    }
    for (const f of [fuenteWhisperModelos, fuenteVocesSherpa]) {
      const l = await f.listar({ ...ctx, idCatalogo: 'linux-x64' as never });
      expect(l.length).toBeGreaterThan(0);
    }
  });

  it('cada modelo de whisper se pide por revisión (commit), nunca por rama; el programa y las voces, por etiqueta de release', async () => {
    for (const v of VOCES_SHERPA) {
      expect(urlVozSherpa(v)).toContain('/releases/download/tts-models/');
      expect(urlOficial(urlVozSherpa(v))).toBe(true);
    }
    expect(urlOficial(URL_SHERPA_X64)).toBe(true);
    for (const x of (await entradas()).whispermodelos!) {
      expect(x.url).toContain(`/resolve/${REVISION_MODELOS_WHISPER}/`);
    }
  });

  it('modelos de whisper: ordenados de menor a mayor calidad, con RAM creciente, hash hex de 64 y nombre de archivo permitido', () => {
    const niveles = ['rapido', 'equilibrado', 'preciso', 'muyPreciso'];
    let anterior = -1;
    let ramAnterior = 0;
    for (const m of MODELOS_WHISPER) {
      expect(m.sha256, m.id).toMatch(/^[0-9a-f]{64}$/);
      expect(m.archivo).toBe(`ggml-${m.id}.bin`);
      expect(m.bytes).toBeGreaterThan(1_000_000);
      expect(niveles.indexOf(m.nivel), m.id).toBeGreaterThanOrEqual(anterior);
      anterior = niveles.indexOf(m.nivel);
      expect(m.ramMb, m.id).toBeGreaterThan(ramAnterior);
      ramAnterior = m.ramMb;
      expect(
        urlOficial(
          `https://huggingface.co/ggerganov/whisper.cpp/resolve/${REVISION_MODELOS_WHISPER}/${m.archivo}`,
        ),
        m.id,
      ).toBe(true);
    }
    expect(MODELOS_WHISPER.map((m) => m.id)).toEqual([...MODELOS_LOCALES_DICTADO]);
  });

  it('modelo de whisper recomendado según la RAM del equipo', () => {
    const gb = (n: number): number => n * 1024 ** 3;
    expect(modeloWhisperRecomendado(null)).toBe('base');
    expect(modeloWhisperRecomendado(Number.NaN)).toBe('base');
    expect(modeloWhisperRecomendado(gb(2))).toBe('tiny');
    expect(modeloWhisperRecomendado(gb(4))).toBe('base');
    expect(modeloWhisperRecomendado(gb(8))).toBe('small');
    expect(modeloWhisperRecomendado(gb(16))).toBe('large-v3-turbo-q5_0');
    expect(MODELOS_WHISPER.some((m) => m.id === modeloWhisperRecomendado(gb(32)))).toBe(true);
  });

  it('voces: cada una trae licencia, nivel coherente con su motor y calidad, y su hash es hex de 64', () => {
    for (const v of VOCES_SHERPA) {
      expect(v.sha256, v.id).toMatch(/^[0-9a-f]{64}$/);
      expect(v.bytes, v.id).toBeGreaterThan(10_000_000);
      expect(v.licencia.length, v.id).toBeGreaterThan(2);
    }
    for (const p of PAQUETES_KOKORO) expect(p.sha256).toMatch(/^[0-9a-f]{64}$/);
    for (const v of VOCES_DISPONIBLES) {
      expect(v.licencia, v.id).toBeTruthy();
      expect(v.nivel, v.id).toBe(nivelDeVoz(v.motor, v.calidad));
      if (v.motor === 'kokoro') {
        expect(v.nivel).toBe('natural');
        expect(v.licencia).toBe('Apache-2.0');
        expect(v.genero, v.id).toMatch(/^[fm]$/);
      }
    }
    expect(nivelDeVoz('piper', 'high')).toBe('alta');
    expect(nivelDeVoz('piper', 'medium')).toBe('media');
    expect(nivelDeVoz('piper', 'x_low')).toBe('basica');
    // Las de uso solo no comercial están marcadas y retiradas, igual que la AGPL.
    expect(VOCES_DISPONIBLES.filter((v) => v.noComercial).map((v) => v.id)).toEqual([
      'en_US-ryan-high',
      'en_US-hfc_female-medium',
      'en_GB-alan-medium',
    ]);
    expect(VOCES_DISPONIBLES.filter((v) => v.retirada).map((v) => v.id)).toEqual([
      'en_US-ryan-high',
      'en_US-hfc_female-medium',
      'en_GB-alan-medium',
      'fr_FR-tom-medium',
    ]);
    // Las nuevas de ruso, ucraniano y polaco son CC0 (MODEL_CARD de rhasspy/piper-voices).
    for (const id of [
      'ru_RU-denis-medium',
      'ru_RU-dmitri-medium',
      'uk_UA-ukrainian_tts-medium',
      'pl_PL-gosia-medium',
      'pl_PL-darkman-medium',
      'pl_PL-mc_speech-medium',
    ]) {
      expect(
        VOCES_SHERPA.find((v) => v.id === id),
        id,
      ).toMatchObject({ licencia: 'CC0' });
    }
    // Las neerlandesas y la mexicana de alta calidad (Apache-2.0) están en el catálogo.
    expect(VOCES_SHERPA.find((v) => v.id === 'es_MX-claude-high')).toMatchObject({
      calidad: 'high',
      licencia: 'Apache-2.0',
    });
    expect(
      VOCES_SHERPA.filter((v) => v.idioma === 'nl_NL').every((v) => v.licencia === 'CC0'),
    ).toBe(true);
    // P4a: la china de Piper es CC0 y va con léxico; ninguna descartada (NC, sin ficha) se cuela.
    expect(VOCES_SHERPA.find((v) => v.id === 'zh_CN-chaowen-medium')).toMatchObject({
      licencia: 'CC0',
      lexico: true,
    });
    const descartadas = json<{ descartadas: Record<string, unknown> }>('sherpa-voces.json');
    for (const id of Object.keys(descartadas.descartadas).filter((k) => k !== 'nota')) {
      expect(
        VOCES_SHERPA.some((v) => v.id === id),
        id,
      ).toBe(false);
    }
    expect(Object.keys(descartadas.descartadas)).toContain('tr_TR-dfki-medium');
    // La «Recomendada» de cada idioma es la más natural que se ofrece (Kokoro donde lo hay).
    expect(VOCES_RECOMENDADAS['es']).toBe('kokoro-es-dora');
    expect(VOCES_RECOMENDADAS['hi']).toBe('kokoro-hi-alpha');
    expect(VOCES_RECOMENDADAS['zh']).toBe('kokoro-zh-xiaoxiao');
    for (const l of ['de', 'ru', 'ja', 'ko', 'tr', 'id']) {
      expect(VOCES_RECOMENDADAS[l]).toBe(`supertonic-${l}-alba`);
    }
    for (const id of Object.values(VOCES_RECOMENDADAS)) {
      expect(VOCES_DISPONIBLES.find((v) => v.id === id)?.retirada, id).toBe(false);
    }
  });

  it('los ejecutables de cada servicio y las voces de Piper en diez variantes de idioma y Kokoro por su voices.bin', () => {
    expect(ejecutableDe('whispercpp')).toBe('whisper-cli.exe');
    expect(ejecutableDe('sherpatts')).toBe('sherpa-onnx-offline-tts.exe');
    expect(ejecutableDe('vocessherpa', '1.0.0-es_ES-davefx-medium')).toBe(
      'es_ES-davefx-medium.onnx',
    );
    expect(ejecutableDe('piper')).toBeUndefined();
    expect(ejecutableDe('vocessherpa', '1.0.0-kokoro-multi-lang-v1_0')).toBe('voices.bin');
    const idiomas = [
      'es_ES',
      'es_MX',
      'es_AR',
      'en_US',
      'en_GB',
      'pt_BR',
      'pt_PT',
      'fr_FR',
      'de_DE',
      'it_IT',
      'nl_NL',
      'ru_RU',
      'uk_UA',
      'pl_PL',
      'zh_CN',
    ];
    expect(new Set(VOCES_SHERPA.map((v) => v.idioma))).toEqual(new Set(idiomas));
    // Al menos una voz de calidad media o alta por idioma.
    for (const idioma of idiomas) {
      expect(
        VOCES_SHERPA.some((v) => v.idioma === idioma && ['medium', 'high'].includes(v.calidad)),
        idioma,
      ).toBe(true);
    }
    // Los ids son únicos y son el nombre del modelo dentro de cada archivo.
    expect(new Set(VOCES_SHERPA.map((v) => v.id)).size).toBe(VOCES_SHERPA.length);
    expect(IDIOMAS_OCR.map((i) => i.idioma).slice(0, 2)).toEqual(['spa', 'eng']);
  });
});

describe('hosts compartidos: solo las rutas de estos modelos', () => {
  it('Hugging Face: solo el repositorio de whisper.cpp, por resolve y con nombre de archivo esperado', () => {
    const base = 'https://huggingface.co';
    expect(urlOficial(`${base}/ggerganov/whisper.cpp/resolve/abc/ggml-tiny.bin`)).toBe(true);
    for (const mal of [
      `${base}/otro/modelo/resolve/abc/ggml-tiny.bin`,
      // Las voces de rhasspy ya no se descargan: sus rutas dejaron de ser del catálogo.
      `${base}/rhasspy/piper-voices/resolve/abc/x.onnx`,
      `${base}/rhasspy/piper-voices/raw/abc/x.onnx.json`,
      `${base}/ggerganov/whisper.cpp/blob/abc/ggml-tiny.bin`,
      `${base}/ggerganov/whisper.cpp/resolve/abc/x.exe`,
      `${base}/ggerganov/whisper.cpp/resolve/abc/x.onnx`,
      `${base}/ggerganov/whisper.cpp/resolve/abc/ggml-large.bin`,
      `${base}/ggerganov/whisper.cpp/resolve/abc%2f..%2fggml-tiny.bin`,
      'http://huggingface.co/ggerganov/whisper.cpp/resolve/abc/ggml-tiny.bin',
      'https://huggingface.co:8443/ggerganov/whisper.cpp/resolve/abc/ggml-tiny.bin',
      'https://cdn-lfs.huggingface.co/ggml-tiny.bin',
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

  it('sherpa-onnx: el .tar.bz2 se verifica, se extrae con tar y se guarda solo la carpeta bin/ con su programa', async () => {
    const base = (await fuenteSherpa.listar(ctx))[0]!;
    expect(base.huella).toEqual({ algoritmo: 'sha256', valor: SHA256_SHERPA_X64 });
    const cuerpo = Buffer.from('tar.bz2 falso del programa de voz');
    const v = {
      ...base,
      sha256: sha(cuerpo),
      huella: { algoritmo: 'sha256' as const, valor: sha(cuerpo) },
    };
    const raiz = `sherpa-onnx-v${VERSION_SHERPA}-win-x64-shared-MT-Release`;
    const llamadas: string[][] = [];
    const exec: Ejecutor = async (_cmd, args) => {
      llamadas.push(args);
      if (args[0] === '--version') {
        return { codigo: 0, stdout: 'bsdtar 3.7.7 - libarchive 3.7.7 bz2lib/1.0.8', stderr: '' };
      }
      if (args[0] === '-tf') {
        return {
          codigo: 0,
          stdout: [
            `${raiz}/bin/sherpa-onnx-offline-tts.exe`,
            `${raiz}/bin/onnxruntime.dll`,
            `${raiz}/LICENSE`,
          ].join('\n'),
          stderr: '',
        };
      }
      if (args[0] === '-tvf') {
        return {
          codigo: 0,
          stdout: [
            `-rw-r--r--  0 0      0          10 oct. 26  1985 ${raiz}/bin/sherpa-onnx-offline-tts.exe`,
            `-rw-r--r--  0 0      0          10 oct. 26  1985 ${raiz}/bin/onnxruntime.dll`,
            `-rw-r--r--  0 0      0          10 oct. 26  1985 ${raiz}/LICENSE`,
          ].join('\n'),
          stderr: '',
        };
      }
      const destino = args[args.indexOf('-C') + 1]!;
      await mkdir(path.join(destino, raiz, 'bin'), { recursive: true });
      await writeFile(path.join(destino, raiz, 'bin', 'sherpa-onnx-offline-tts.exe'), 'EXE');
      await writeFile(path.join(destino, raiz, 'bin', 'onnxruntime.dll'), 'DLL');
      await writeFile(path.join(destino, raiz, 'LICENSE'), 'x');
      return { codigo: 0, stdout: '', stderr: '' };
    };
    const ff = fetchFalso({ [v.url]: cuerpo });
    const inst = new Instalador(rutas, eventos, ff.f, {
      esperasReintentoMs: [],
      exec,
      rutaTar: 'tar-falso',
    });
    await inst.instalar(v);
    const carpeta = rutas.bin('sherpatts', VERSION_SHERPA);
    expect(existsSync(path.join(carpeta, 'sherpa-onnx-offline-tts.exe'))).toBe(true);
    expect(existsSync(path.join(carpeta, 'onnxruntime.dll'))).toBe(true);
    expect(existsSync(path.join(carpeta, 'LICENSE'))).toBe(false);
    expect(llamadas.map((a) => a[0])).toEqual(['--version', '-tf', '-tvf', '-xf']);
    expect(await inst.integridadEjecutable('sherpatts', VERSION_SHERPA)).toBe('ok');
    // Una DLL plantada junto al programa cuenta como alteración (manifiesto de toda la carpeta).
    await writeFile(path.join(carpeta, 'plantada.dll'), 'mala');
    expect(await inst.integridadEjecutable('sherpatts', VERSION_SHERPA, { sinCache: true })).toBe(
      'alterado',
    );
  });

  it('sherpa-onnx con otra suma: no se extrae ni se instala nada', async () => {
    const v = (await fuenteSherpa.listar(ctx))[0]!;
    let extrajo = false;
    const exec: Ejecutor = async () => {
      extrajo = true;
      return { codigo: 0, stdout: '', stderr: '' };
    };
    const ff = fetchFalso({ [v.url]: Buffer.from('otro contenido') });
    const inst = new Instalador(rutas, eventos, ff.f, {
      esperasReintentoMs: [],
      exec,
      rutaTar: 'tar-falso',
    });
    await expect(inst.instalar(v)).rejects.toMatchObject({ codigo: 'catalogo.huella_no_coincide' });
    expect(extrajo).toBe(false);
    expect(await inst.instalados('sherpatts')).toEqual([]);
  });

  it('una voz: .tar.bz2 con SHA-256, se guarda su carpeta con el modelo, tokens y espeak-ng-data', async () => {
    const base = (await fuenteVocesSherpa.listar(ctx)).find(
      (x) => x.version === '1.0.0-es_ES-davefx-medium',
    )!;
    const cuerpo = Buffer.from('tar.bz2 falso de la voz');
    const v = {
      ...base,
      sha256: sha(cuerpo),
      huella: { algoritmo: 'sha256' as const, valor: sha(cuerpo) },
    };
    const raiz = 'vits-piper-es_ES-davefx-medium';
    const archivos = [
      'es_ES-davefx-medium.onnx',
      'tokens.txt',
      'espeak-ng-data/phontab',
      'MODEL_CARD',
    ];
    const exec: Ejecutor = async (_cmd, args) => {
      if (args[0] === '--version') {
        return { codigo: 0, stdout: 'bsdtar 3.7.7 - libarchive 3.7.7 bz2lib/1.0.8', stderr: '' };
      }
      if (args[0] === '-tf') {
        return {
          codigo: 0,
          stdout: archivos.map((a) => `${raiz}/${a}`).join('\n'),
          stderr: '',
        };
      }
      if (args[0] === '-tvf') {
        return {
          codigo: 0,
          stdout: archivos
            .map((a) => `-rw-r--r--  0 0      0          10 oct. 26  1985 ${raiz}/${a}`)
            .join('\n'),
          stderr: '',
        };
      }
      const destino = args[args.indexOf('-C') + 1]!;
      for (const a of archivos) {
        await mkdir(path.dirname(path.join(destino, raiz, a)), { recursive: true });
        await writeFile(path.join(destino, raiz, a), 'datos');
      }
      return { codigo: 0, stdout: '', stderr: '' };
    };
    const inst = new Instalador(rutas, eventos, fetchFalso({ [v.url]: cuerpo }).f, {
      esperasReintentoMs: [],
      exec,
      rutaTar: 'tar-falso',
    });
    await inst.instalar(v);
    const carpeta = rutas.bin('vocessherpa', v.version);
    for (const a of archivos) expect(existsSync(path.join(carpeta, a)), a).toBe(true);
    expect(existsSync(path.join(carpeta, raiz))).toBe(false);
    expect(await inst.integridadEjecutable('vocessherpa', v.version)).toBe('ok');
    // Cualquier archivo de la voz que cambie (también los datos de espeak-ng) se detecta.
    await writeFile(path.join(carpeta, 'espeak-ng-data', 'phontab'), 'cambiado');
    expect(await inst.integridadEjecutable('vocessherpa', v.version, { sinCache: true })).toBe(
      'alterado',
    );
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

  it('una voz redirigida a una IP, a un host interno, por http o a otro sitio se corta', async () => {
    const v = (await fuenteVocesSherpa.listar(ctx))[0]!;
    for (const destino of [
      'https://127.0.0.1/voz.tar.bz2',
      'https://servidor.local/voz.tar.bz2',
      'http://cdn.example.org/voz.tar.bz2',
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
