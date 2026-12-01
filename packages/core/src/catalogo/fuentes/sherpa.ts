import { nombreEjecutable } from '../../plataforma/sistema';
import type { VersionDisponible } from '../catalogo';
import type { FuenteVersiones } from './tipos';

/**
 * Texto a voz (G2d) con sherpa-onnx y voces neuronales de Piper (VITS), todo local.
 *
 * PROGRAMA: `sherpa-onnx-v1.13.8-win-x64-shared-MT-Release.tar.bz2` del release OFICIAL `v1.13.8` de
 * `k2-fsa/sherpa-onnx` (licencia Apache-2.0). Trae `bin/sherpa-onnx-offline-tts.exe` con sus DLL
 * (la variante `MT` lleva el runtime de C enlazado: no pide instalar Visual C++; las que se llaman
 * `no-tts` no traen el programa de voz). El SHA-256 es el `digest` que GitHub publica para ese
 * activo (fixture `test/fixtures/catalogo/sherpa-release.json`).
 *
 * POR QUÉ v1.13.8 Y NO v2.0.3: desde la v2.0.0 el programa quitó espeak-ng y ignora
 * `--vits-data-dir`; las voces `vits-piper-*` fonetizan con el `espeak-ng-data` que traen y, sin
 * él, no hablan. La v1.13.8 es la última con espeak-ng. Para subir de versión hay que volver a
 * comprobar que las voces siguen sonando (el fixture lo dice) y no solo cambiar el número.
 *
 * VOCES: los `vits-piper-<idioma>-<voz>-<calidad>.tar.bz2` de la release `tts-models` (cada una
 * trae el modelo `.onnx`, `tokens.txt` y `espeak-ng-data/`, todo en el mismo archivo). El SHA-256
 * de cada una es el `digest` que GitHub publica para ese activo (fixture
 * `test/fixtures/catalogo/sherpa-voces.json`). Esa release es «rodante»: si su dueño reemplaza un
 * archivo, el `digest` cambia y la instalación falla cerrada con `catalogo.huella_no_coincide`
 * hasta que se actualice aquí.
 *
 * NUNCA se calcula una huella descargando ni se pide `confirmarSinHuella`. Para subir de versión:
 * leer el `digest` nuevo con `gh api repos/k2-fsa/sherpa-onnx/releases/tags/<tag>`, actualizar las
 * constantes y los fixtures y correr `motores-locales-catalogo.test.ts`.
 */
export const VERSION_SHERPA = '1.13.8';
export const ACTIVO_SHERPA_X64 = `sherpa-onnx-v${VERSION_SHERPA}-win-x64-shared-MT-Release.tar.bz2`;
export const URL_SHERPA_X64 = `https://github.com/k2-fsa/sherpa-onnx/releases/download/v${VERSION_SHERPA}/${ACTIVO_SHERPA_X64}`;
export const SHA256_SHERPA_X64 = '6dffdc715a4465b989446a6105265d2cb345e7101591a17d35534b6758f6e8df';
export const BYTES_SHERPA_X64 = 24_805_859;
export const EJECUTABLE_SHERPA = 'sherpa-onnx-offline-tts';

/** Versión de la clave de las voces (no tienen número propio): `1.0.0-es_ES-davefx-medium`. */
export const VERSION_VOCES_SHERPA = '1.0.0';

export interface VozSherpa {
  /** `<idioma>-<nombre>-<calidad>`; también el nombre del `.onnx` dentro del archivo. */
  id: string;
  /** `es_ES`, `es_MX` o `en_US`. */
  idioma: string;
  nombre: string;
  /** `x_low`, `low`, `medium` o `high`. */
  calidad: string;
  bytes: number;
  /** SHA-256 del `.tar.bz2` según el `digest` de GitHub. */
  sha256: string;
}

export const VOCES_SHERPA: readonly VozSherpa[] = [
  {
    id: 'es_ES-davefx-medium',
    idioma: 'es_ES',
    nombre: 'Davefx',
    calidad: 'medium',
    bytes: 67_184_952,
    sha256: 'a3f6beb54a9cb893279f72978a22f807a4d9fc9c7848157b524d5cc7b7f58b22',
  },
  {
    id: 'es_ES-sharvard-medium',
    idioma: 'es_ES',
    nombre: 'Sharvard',
    calidad: 'medium',
    bytes: 80_318_184,
    sha256: 'b30a7a83df0518f0ee1c7039506648cade99f1f9b498fc49ed2ced2e2536bb5a',
  },
  {
    id: 'es_ES-miro-high',
    idioma: 'es_ES',
    nombre: 'Miro',
    calidad: 'high',
    bytes: 67_162_898,
    sha256: '15c7593c9e6eed29b48df983708672091c6ce3556485f351c2eb917cf3e5c2db',
  },
  {
    id: 'es_ES-carlfm-x_low',
    idioma: 'es_ES',
    nombre: 'Carlfm',
    calidad: 'x_low',
    bytes: 26_520_563,
    sha256: '15585c5add2ab1915ce69e8c966c7c9fb0b6afb21f9b92f18110fda5a4787f99',
  },
  {
    id: 'es_MX-ald-medium',
    idioma: 'es_MX',
    nombre: 'Ald',
    calidad: 'medium',
    bytes: 67_196_497,
    sha256: 'c60cf7bc853eb01a875fba0756523fecf9d9f46c763b19785d223fc981fb4fb6',
  },
  {
    id: 'es_MX-claude-high',
    idioma: 'es_MX',
    nombre: 'Claude',
    calidad: 'high',
    bytes: 67_207_890,
    sha256: 'ec33fb689c248fe64810aab564cba97babf0f506672cfd404928d46e751a4721',
  },
  {
    id: 'en_US-amy-medium',
    idioma: 'en_US',
    nombre: 'Amy',
    calidad: 'medium',
    bytes: 67_223_746,
    sha256: '9a5d1fc497f85e8022b785bff5f8105203b1e33099ee6265203efc70b0cb0264',
  },
  {
    id: 'en_US-lessac-medium',
    idioma: 'en_US',
    nombre: 'Lessac',
    calidad: 'medium',
    bytes: 67_230_653,
    sha256: '9e3febfacf0abf4270172d2958bcec246032b7e88efc2720840cc80c93de334e',
  },
  {
    id: 'en_US-lessac-high',
    idioma: 'en_US',
    nombre: 'Lessac',
    calidad: 'high',
    bytes: 115_545_841,
    sha256: '8619d204c7005866fe4f420181dfa79622af6a6222389f0b0818d2af31e0db0e',
  },
  {
    id: 'en_US-ryan-high',
    idioma: 'en_US',
    nombre: 'Ryan',
    calidad: 'high',
    bytes: 115_630_708,
    sha256: '6a71edf4d308b9cb2eaeadc8d1f3c6bf96120ecb7fe52c29a2b6e139c59760ed',
  },
  {
    id: 'en_US-hfc_female-medium',
    idioma: 'en_US',
    nombre: 'HFC female',
    calidad: 'medium',
    bytes: 67_228_166,
    sha256: '3fffdceb0c65bd9415a085d09c3cb88cc82f9d74a6ca453f8ce7fc5eaee81ff8',
  },
  {
    id: 'en_US-joe-medium',
    idioma: 'en_US',
    nombre: 'Joe',
    calidad: 'medium',
    bytes: 67_169_394,
    sha256: '261b903a1fb2ce621e2b5b14233cd41223c3b9f9590f896c11daee4df22d9bd3',
  },
  {
    id: 'en_US-kristin-medium',
    idioma: 'en_US',
    nombre: 'Kristin',
    calidad: 'medium',
    bytes: 67_259_230,
    sha256: 'c2206f572df2956c50b1ae3367eebce3853c663e890cba8048cd62b1e4dbe6c7',
  },
];

export const claveVozSherpa = (id: string): string => `${VERSION_VOCES_SHERPA}-${id}`;

export const urlVozSherpa = (v: Pick<VozSherpa, 'id'>): string =>
  `https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-${v.id}.tar.bz2`;

export const fuenteSherpa: FuenteVersiones = {
  servicio: 'sherpatts',
  hostsIndice: [],
  async listar(ctx) {
    if (ctx.idCatalogo !== 'win-x64') return [];
    const v: VersionDisponible = {
      servicio: 'sherpatts',
      version: VERSION_SHERPA,
      rama: VERSION_SHERPA.split('.').slice(0, 2).join('.'),
      url: URL_SHERPA_X64,
      sha256: SHA256_SHERPA_X64,
      huella: { algoritmo: 'sha256', valor: SHA256_SHERPA_X64 },
      formato: 'tbz2',
      // El archivo trae el programa dentro de `bin/`: el instalador busca esa carpeta.
      ejecutable: nombreEjecutable(EJECUTABLE_SHERPA),
      soporte: 'actual',
      finSoporte: null,
      origen: 'fija',
      bytes: BYTES_SHERPA_X64,
    };
    return [v];
  },
};

export const fuenteVocesSherpa: FuenteVersiones = {
  servicio: 'vocessherpa',
  hostsIndice: [],
  async listar(ctx) {
    if (ctx.idCatalogo !== 'win-x64') return [];
    return VOCES_SHERPA.map((v): VersionDisponible => ({
      servicio: 'vocessherpa',
      version: claveVozSherpa(v.id),
      rama: '1.0',
      url: urlVozSherpa(v),
      sha256: v.sha256,
      huella: { algoritmo: 'sha256', valor: v.sha256 },
      formato: 'tbz2',
      // La carpeta del archivo (`vits-piper-<id>/`) se busca por el modelo que lleva dentro.
      ejecutable: `${v.id}.onnx`,
      soporte: 'actual',
      finSoporte: null,
      origen: 'fija',
      bytes: v.bytes,
    }));
  },
};
