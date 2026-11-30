import { nombreEjecutable } from '../../plataforma/sistema';
import type { VersionDisponible } from '../catalogo';
import type { FuenteVersiones } from './tipos';

/**
 * Texto a voz con Piper (G2d), con voces neuronales de `rhasspy/piper-voices` (Hugging Face).
 *
 * PROGRAMA — BLOQUEADO (sin huella oficial verificable). Piper pasó de `rhasspy/piper` (archivado,
 * MIT) a `OHF-Voice/piper1-gpl` (GPL). El sucesor solo publica paquetes de Python (`.whl`), no un
 * ejecutable para Windows. El último ejecutable es `piper_windows_amd64.zip` del release
 * `2023.11.14-2` de `rhasspy/piper`, y GitHub NO publica `digest` para ese activo (ni el
 * release trae sumas): calcular el SHA-256 descargando el zip sería confiar en la primera descarga,
 * no una huella oficial (fixture `test/fixtures/catalogo/piper-release.json`). Por eso la entrada va
 * con `sha256: null`: `Instalador.instalar` falla con `catalogo.sin_huella` ANTES de descargar
 * nada y la aplicación nunca pasa `confirmarSinHuella`. Para activarlo: poner aquí `sha256` y
 * `huella` cuando exista una fuente oficial (un `digest` de GitHub o un ejecutable firmado) y
 * actualizar `motores-locales-catalogo.test.ts`.
 *
 * VOCES (listas para cuando el programa se desbloquee): el `.onnx` de cada voz, pedido por REVISIÓN
 * (commit), con el `oid sha256` de su puntero LFS que publica la API de Hugging Face para esa
 * revisión (fixture `test/fixtures/catalogo/piper-voces.json`). Su configuración `.onnx.json` NO es
 * LFS (4 a 6 KB): de ella la API solo da el SHA-1 de Git del blob, que se fija aquí y se comprueba
 * en `herramientas/vocesPiper.ts` (huella débil, sin confirmar nada: el archivo es JSON validado y
 * acotado, y nunca se ejecuta).
 */
export const URL_PIPER_ARCHIVADO =
  'https://github.com/rhasspy/piper/releases/download/2023.11.14-2/piper_windows_amd64.zip';
export const VERSION_PIPER = '2023.11.14-2';
/** Por qué el programa de Piper no se puede instalar (se muestra en la pantalla). */
export const MOTIVO_BLOQUEO_PIPER =
  'Piper no publica una huella oficial para su programa de Windows: el proyecto original está archivado y su sucesor solo distribuye paquetes de Python.';

/** Revisión de `rhasspy/piper-voices` de la que salen las huellas de las voces. */
export const REVISION_VOCES_PIPER = 'a2a2ad2739cb8a08e4fca97d6d08cd635d8333b7';
/** Versión de la clave de las voces (no tienen número propio): `1.0.0-es_ES-davefx-medium`. */
export const VERSION_VOCES_PIPER = '1.0.0';

export interface VozPiper {
  /** `<idioma>-<nombre>-<calidad>`. */
  id: string;
  /** `es_ES`, `es_MX` o `en_US`. */
  idioma: string;
  nombre: string;
  /** `x_low`, `low`, `medium` o `high`. */
  calidad: string;
  /** Ruta dentro del repositorio, sin extensión. */
  ruta: string;
  onnxBytes: number;
  /** SHA-256 del `.onnx` según el puntero LFS oficial. */
  onnxSha256: string;
  jsonBytes: number;
  /** SHA-1 de Git del `.onnx.json` según la API de Hugging Face. */
  jsonGitSha1: string;
}

export const VOCES_PIPER: readonly VozPiper[] = [
  {
    id: 'es_ES-davefx-medium',
    idioma: 'es_ES',
    nombre: 'Davefx',
    calidad: 'medium',
    ruta: 'es/es_ES/davefx/medium/es_ES-davefx-medium',
    onnxBytes: 63_221_984,
    onnxSha256: 'd2c9224e122321aac3c33343957fff4d0f465226cb74c66b0f520ca3f8c0dd07',
    jsonBytes: 6175,
    jsonGitSha1: 'ad50e483216781ad2393d17d941446320a8f97d4',
  },
  {
    id: 'es_ES-sharvard-medium',
    idioma: 'es_ES',
    nombre: 'Sharvard',
    calidad: 'medium',
    ruta: 'es/es_ES/sharvard/medium/es_ES-sharvard-medium',
    onnxBytes: 76_753_841,
    onnxSha256: '234dc4cf0fdb53ccb76b9b2c4d7ef1330364762674c1b78c1b62d8608c528a54',
    jsonBytes: 6160,
    jsonGitSha1: '2ed302207c55e22b9d5faf17ff2c65ca88a8c867',
  },
  {
    id: 'es_ES-carlfm-x_low',
    idioma: 'es_ES',
    nombre: 'Carlfm',
    calidad: 'x_low',
    ruta: 'es/es_ES/carlfm/x_low/es_ES-carlfm-x_low',
    onnxBytes: 28_130_791,
    onnxSha256: 'd69677323a907cd4963f42b29c20a98b5d6bfa7f3e64df339915e4650c00d125',
    jsonBytes: 4159,
    jsonGitSha1: '42bf487ce5404ae12c88618de06a857122360130',
  },
  {
    id: 'es_ES-mls_10246-low',
    idioma: 'es_ES',
    nombre: 'MLS 10246',
    calidad: 'low',
    ruta: 'es/es_ES/mls_10246/low/es_ES-mls_10246-low',
    onnxBytes: 63_104_526,
    onnxSha256: '3f9d76d2778778942297aab052aa7b2e67248d3f43614c889ee82901a230e197',
    jsonBytes: 4160,
    jsonGitSha1: '00c55b5faedf5bfb51270a91b6bb70f16283cbeb',
  },
  {
    id: 'es_MX-ald-medium',
    idioma: 'es_MX',
    nombre: 'Ald',
    calidad: 'medium',
    ruta: 'es/es_MX/ald/medium/es_MX-ald-medium',
    onnxBytes: 63_221_984,
    onnxSha256: '6ca4b9bc22b3fa19792c212822186fa0f34cb73c1bdced6be83e4038aa946e10',
    jsonBytes: 6173,
    jsonGitSha1: '18f809d146f02b128884259ae7bd1d3e3186fdf2',
  },
  {
    id: 'es_MX-claude-high',
    idioma: 'es_MX',
    nombre: 'Claude',
    calidad: 'high',
    ruta: 'es/es_MX/claude/high/es_MX-claude-high',
    onnxBytes: 63_122_309,
    onnxSha256: '3ef40a71ea63852cd8ab7e6fa7d2ecdcfa67a0b47c9c48e3f10e02ee02083ea0',
    jsonBytes: 4963,
    jsonGitSha1: '4a98b7593bd91a1522f893b66d5bab1f517d5068',
  },
  {
    id: 'en_US-amy-medium',
    idioma: 'en_US',
    nombre: 'Amy',
    calidad: 'medium',
    ruta: 'en/en_US/amy/medium/en_US-amy-medium',
    onnxBytes: 63_221_984,
    onnxSha256: 'cf9ccdec59f05adee47173f6fb4d89e8b0c5f30c178748d2572fe4efd1d2724c',
    jsonBytes: 6289,
    jsonGitSha1: '6f9b52957f0d17a3a2b1716d1b028c8b37452b20',
  },
  {
    id: 'en_US-lessac-medium',
    idioma: 'en_US',
    nombre: 'Lessac',
    calidad: 'medium',
    ruta: 'en/en_US/lessac/medium/en_US-lessac-medium',
    onnxBytes: 63_201_294,
    onnxSha256: '5efe09e69902187827af646e1a6e9d269dee769f9877d17b16b1b46eeaaf019f',
    jsonBytes: 4885,
    jsonGitSha1: 'c67cea2c9a7a6501d89f7b2cdff411bc49e54a28',
  },
  {
    id: 'en_US-lessac-high',
    idioma: 'en_US',
    nombre: 'Lessac',
    calidad: 'high',
    ruta: 'en/en_US/lessac/high/en_US-lessac-high',
    onnxBytes: 113_895_201,
    onnxSha256: '4cabf7c3a638017137f34a1516522032d4fe3f38228a843cc9b764ddcbcd9e09',
    jsonBytes: 4883,
    jsonGitSha1: '9a525d5a00bddbd71db1dc8d97c543fb20b5dc7e',
  },
  {
    id: 'en_US-hfc_female-medium',
    idioma: 'en_US',
    nombre: 'HFC female',
    calidad: 'medium',
    ruta: 'en/en_US/hfc_female/medium/en_US-hfc_female-medium',
    onnxBytes: 63_221_984,
    onnxSha256: '5b3d6e36a33a1eb0e50b54900c229127e3059400885eb5e8f128ff04b31cd73c',
    jsonBytes: 6385,
    jsonGitSha1: '70757cd147b3a4a3b777b141c965c0f4bd3eefb5',
  },
  {
    id: 'en_US-joe-medium',
    idioma: 'en_US',
    nombre: 'Joe',
    calidad: 'medium',
    ruta: 'en/en_US/joe/medium/en_US-joe-medium',
    onnxBytes: 63_221_984,
    onnxSha256: 'abf4b998e34045cbd00eaf050de2de620f81ded6eb8b85a24b022a1c2b3f08d2',
    jsonBytes: 6284,
    jsonGitSha1: '90f6ac5044e52f9353bb80d0dd61839b89d89d26',
  },
  {
    id: 'en_US-kristin-medium',
    idioma: 'en_US',
    nombre: 'Kristin',
    calidad: 'medium',
    ruta: 'en/en_US/kristin/medium/en_US-kristin-medium',
    onnxBytes: 63_531_379,
    onnxSha256: '5849957f929cbf720c258f8458692d6103fff2f0e3d3b19c8259474bb06a18d4',
    jsonBytes: 4968,
    jsonGitSha1: 'e94be84ab0dc3532b4b2b48cbb1f5d4a8746bedd',
  },
];

export const claveVozPiper = (id: string): string => `${VERSION_VOCES_PIPER}-${id}`;

export const urlVozPiper = (v: Pick<VozPiper, 'ruta'>, extension: 'onnx' | 'onnx.json'): string =>
  `https://huggingface.co/rhasspy/piper-voices/resolve/${REVISION_VOCES_PIPER}/${v.ruta}.${extension}`;

export const fuentePiper: FuenteVersiones = {
  servicio: 'piper',
  hostsIndice: [],
  async listar(ctx) {
    if (ctx.idCatalogo !== 'win-x64') return [];
    const v: VersionDisponible = {
      servicio: 'piper',
      version: VERSION_PIPER,
      rama: '2023.11',
      url: URL_PIPER_ARCHIVADO,
      // SIN HUELLA: bloqueado (ver arriba).
      sha256: null,
      huella: null,
      formato: 'zip',
      ejecutable: nombreEjecutable('piper'),
      soporte: 'fin',
      finSoporte: null,
      origen: 'fija',
    };
    return [v];
  },
};

export const fuenteVocesPiper: FuenteVersiones = {
  servicio: 'vocespiper',
  hostsIndice: [],
  async listar(ctx) {
    if (ctx.idCatalogo !== 'win-x64') return [];
    return VOCES_PIPER.map((v): VersionDisponible => ({
      servicio: 'vocespiper',
      version: claveVozPiper(v.id),
      rama: '1.0',
      url: urlVozPiper(v, 'onnx'),
      sha256: v.onnxSha256,
      huella: { algoritmo: 'sha256', valor: v.onnxSha256 },
      formato: 'archivo',
      ejecutable: `${v.id}.onnx`,
      soporte: 'actual',
      finSoporte: null,
      origen: 'fija',
      espejos: true,
      bytes: v.onnxBytes,
    }));
  },
};
