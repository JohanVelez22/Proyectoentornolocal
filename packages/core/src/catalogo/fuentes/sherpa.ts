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
 * KOKORO: `kokoro-multi-lang-v1_0.tar.bz2` de la misma release (Apache-2.0): UN paquete con el modelo,
 * `voices.bin` (54 hablantes), `tokens.txt` y `espeak-ng-data/`. La v1.13.8 lo admite (registra
 * `--kokoro-model`, `--kokoro-voices`, `--kokoro-tokens`, `--kokoro-data-dir`, `--kokoro-lang` y
 * `--kokoro-length-scale`; con `--kokoro-lang` y sin léxico fonetiza con su espeak-ng), así que no
 * hace falta subir de versión. Suena bastante más natural que Piper; cada voz de la lista es un
 * hablante (`--sid`) del mismo paquete. Fixture `sherpa-kokoro.json` (los `sid` salen de la tabla
 * `id2speaker` de `scripts/kokoro/v1.0/generate_voices_bin.py` de la v1.13.8).
 *  - HINDI (P4a): espeak-ng lo fonetiza (`--kokoro-lang=hi`, el mismo camino que usa Kokoro-82M), y el
 *    texto llega en UTF-8 (`argumentoUtf8`).
 *  - CHINO MANDARÍN (P4a): el programa separa los ideogramas (U+4E00–U+9FFF) y los busca en un
 *    léxico; sin `--kokoro-lexicon` se los salta y no suena nada. Por eso esas voces llevan
 *    `lexico` (`lexicon-us-en.txt,lexicon-zh.txt`, del propio paquete) y `reglas` (las `.fst` de
 *    fechas y números), y NO llevan `--kokoro-lang`.
 *  - JAPONÉS: NO se ofrece. Los hablantes existen (`jf_alpha` 37 … `jm_kumo` 41), pero la v1.13.8 no
 *    trae fonetizador de japonés: manda los kanji (que caen en U+4E00–U+9FFF) al léxico chino, donde
 *    no están o se leen en mandarín, y solo el kana pasa por espeak-ng. El resultado no es japonés.
 *  - COREANO e INDONESIO: Kokoro v1.0 no trae hablantes de esos idiomas.
 *
 * LICENCIAS: cada voz de Piper lleva la de su ficha (`MODEL_CARD` de `rhasspy/piper-voices`); Kokoro-82M es
 * Apache-2.0. Los `espeak-ng-data` que trae cada paquete son archivos de datos de espeak-ng (GPL-3.0) que el
 * programa de sherpa-onnx (Apache-2.0) lee de otro proceso: no se enlaza código GPL ni se reparte aparte; se
 * descargan tal cual del release oficial. Las voces con licencia de uso no comercial se marcan con `noComercial`.
 * TEXTO EN UTF-8: el programa solo lee el texto de su línea de comandos (ni archivo ni entrada
 * estándar), que Windows le entrega en la página ANSI; `vozSherpa.ts` le hace llegar los bytes UTF-8
 * exactos (ver `argumentoUtf8`), así que el ruso, el ucraniano y el polaco ya suenan: sus voces CC0
 * (denis, dmitri, ukrainian_tts, gosia, darkman y mc_speech; licencia comprobada en cada MODEL_CARD
 * de `rhasspy/piper-voices`) están en el catálogo.
 *
 * P4a, idiomas que faltaban (licencias leídas el 10-dic-2026 en cada MODEL_CARD):
 *  - zh_CN-chaowen-medium: CC0 → SE OFRECE. No usa espeak-ng: trae `lexicon.txt` y las reglas
 *    `phone.fst`, `date.fst` y `number.fst` (`lexico: true`; ver `scripts/piper/generate.sh.in`).
 *  - zh_CN-xiao_ya-medium: «Non-commercial use» (BZNSYP) → fuera. zh_CN-huayan-medium: licencia
 *    «Unknown» y GitHub no publica `digest` de ese archivo → fuera.
 *  - tr_TR-dfki-medium: CC-BY-NC-SA-4.0 → fuera. tr_TR-fahrettin y tr_TR-fettah siguen en la release,
 *    pero `rhasspy/piper-voices` las retiró y ya no tienen ficha (sin licencia comprobable) → fuera.
 *  - hi_IN-pratham y hi_IN-priyamvada: CC-BY-NC-SA-4.0 → fuera; hi_IN-rohan: licencia propia de
 *    IndicTTS (un PDF, no un SPDX que permita redistribuir sin más) → fuera. El hindi va por Kokoro.
 *  - id_ID-news_tts-medium: la ficha solo dice «See URL» y enlaza un corpus de malabar → fuera.
 *  - Coreano: no hay voz de Piper.
 * Esos cuatro idiomas (turco, japonés, coreano e indonesio) los cubre Supertonic.
 *
 * SUPERTONIC 3 (17-dic-2026): `sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2` de la misma
 * release, con su `digest`. UN paquete (129 MB, menos de la mitad que Kokoro) con 10 hablantes que
 * hablan 31 idiomas sin espeak-ng ni léxicos; la v1.13.8 lo admite (`--supertonic-*`, `--lang`,
 * `--speed`). Comprobado con el programa real: 10 hablantes (`sid` 0 a 9; del 0 al 4, voces agudas de
 * mujer, y del 5 al 9, de hombre, por su tono medido) y 0,5 s de cálculo por segundo de audio. No
 * habla chino. Los nombres de las voces los pone WolfCore Dev (el paquete solo las numera). Licencia:
 * el código es MIT (el LICENSE del paquete) y los pesos del modelo, OpenRAIL-M.
 *
 * RETIRADAS: las de licencia solo no comercial (en_US-ryan-high, en_US-hfc_female-medium,
 * en_GB-alan-medium) y la AGPL (fr_FR-tom-medium) ya no se ofrecen (`retirada`); una copia ya
 * instalada sigue funcionando con un aviso.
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
  /** `es_ES`, `en_GB`, `pt_BR`… (idioma_PAÍS, como el nombre de la voz). */
  idioma: string;
  nombre: string;
  /** `x_low`, `low`, `medium` o `high`. */
  calidad: string;
  bytes: number;
  /** SHA-256 del `.tar.bz2` según el `digest` de GitHub. */
  sha256: string;
  /**
   * Licencia del conjunto de datos de la voz, según su ficha (MODEL_CARD) en `rhasspy/piper-voices`:
   * un identificador SPDX o uno de `public-domain`, `no-card` (sin ficha), `see-card` (la ficha solo
   * remite a una URL), `all-rights-reserved` o `Blizzard-2013`; la ventana los traduce.
   */
  licencia: string;
  /** La licencia limita la voz a uso no comercial. */
  noComercial?: boolean;
  /** Solo cuando la ficha o el nombre de la voz lo dejan claro. */
  genero?: GeneroVoz;
  /**
   * No fonetiza con espeak-ng: el paquete trae `lexicon.txt` y las reglas `phone.fst`, `date.fst` y
   * `number.fst` (las voces chinas de Piper).
   */
  lexico?: true;
  /**
   * Retirada del catálogo (ya no se ofrece ni se instala): `no-comercial` (licencia solo para uso
   * no comercial) o `agpl`. Una copia ya instalada sigue funcionando, con un aviso en la interfaz.
   */
  retirada?: 'no-comercial' | 'agpl';
}

export type GeneroVoz = 'f' | 'm';

export const VOCES_SHERPA: readonly VozSherpa[] = [
  {
    id: 'es_ES-davefx-medium',
    idioma: 'es_ES',
    nombre: 'Davefx',
    calidad: 'medium',
    bytes: 67_184_952,
    sha256: 'a3f6beb54a9cb893279f72978a22f807a4d9fc9c7848157b524d5cc7b7f58b22',
    licencia: 'CC0',
    genero: 'm',
  },
  {
    id: 'es_ES-sharvard-medium',
    idioma: 'es_ES',
    nombre: 'Sharvard',
    calidad: 'medium',
    bytes: 80_318_184,
    sha256: 'b30a7a83df0518f0ee1c7039506648cade99f1f9b498fc49ed2ced2e2536bb5a',
    licencia: 'CC-BY-3.0',
  },
  {
    id: 'es_ES-miro-high',
    idioma: 'es_ES',
    nombre: 'Miro',
    calidad: 'high',
    bytes: 67_162_898,
    sha256: '15c7593c9e6eed29b48df983708672091c6ce3556485f351c2eb917cf3e5c2db',
    licencia: 'no-card',
  },
  {
    id: 'es_ES-carlfm-x_low',
    idioma: 'es_ES',
    nombre: 'Carlfm',
    calidad: 'x_low',
    bytes: 26_520_563,
    sha256: '15585c5add2ab1915ce69e8c966c7c9fb0b6afb21f9b92f18110fda5a4787f99',
    licencia: 'public-domain',
    genero: 'm',
  },
  {
    id: 'es_MX-ald-medium',
    idioma: 'es_MX',
    nombre: 'Ald',
    calidad: 'medium',
    bytes: 67_196_497,
    sha256: 'c60cf7bc853eb01a875fba0756523fecf9d9f46c763b19785d223fc981fb4fb6',
    licencia: 'Unlicense',
  },
  {
    id: 'es_MX-claude-high',
    idioma: 'es_MX',
    nombre: 'Claude',
    calidad: 'high',
    bytes: 67_207_890,
    sha256: 'ec33fb689c248fe64810aab564cba97babf0f506672cfd404928d46e751a4721',
    licencia: 'Apache-2.0',
  },
  {
    id: 'en_US-amy-medium',
    idioma: 'en_US',
    nombre: 'Amy',
    calidad: 'medium',
    bytes: 67_223_746,
    sha256: '9a5d1fc497f85e8022b785bff5f8105203b1e33099ee6265203efc70b0cb0264',
    licencia: 'see-card',
    genero: 'f',
  },
  {
    id: 'en_US-lessac-medium',
    idioma: 'en_US',
    nombre: 'Lessac',
    calidad: 'medium',
    bytes: 67_230_653,
    sha256: '9e3febfacf0abf4270172d2958bcec246032b7e88efc2720840cc80c93de334e',
    licencia: 'Blizzard-2013',
    genero: 'f',
  },
  {
    id: 'en_US-lessac-high',
    idioma: 'en_US',
    nombre: 'Lessac',
    calidad: 'high',
    bytes: 115_545_841,
    sha256: '8619d204c7005866fe4f420181dfa79622af6a6222389f0b0818d2af31e0db0e',
    licencia: 'Blizzard-2013',
    genero: 'f',
  },
  {
    id: 'en_US-ryan-high',
    idioma: 'en_US',
    nombre: 'Ryan',
    calidad: 'high',
    bytes: 115_630_708,
    sha256: '6a71edf4d308b9cb2eaeadc8d1f3c6bf96120ecb7fe52c29a2b6e139c59760ed',
    licencia: 'CC-BY-NC-SA-4.0',
    noComercial: true,
    genero: 'm',
    retirada: 'no-comercial',
  },
  {
    id: 'en_US-hfc_female-medium',
    idioma: 'en_US',
    nombre: 'HFC female',
    calidad: 'medium',
    bytes: 67_228_166,
    sha256: '3fffdceb0c65bd9415a085d09c3cb88cc82f9d74a6ca453f8ce7fc5eaee81ff8',
    licencia: 'CC-BY-NC-SA-4.0',
    noComercial: true,
    genero: 'f',
    retirada: 'no-comercial',
  },
  {
    id: 'en_US-joe-medium',
    idioma: 'en_US',
    nombre: 'Joe',
    calidad: 'medium',
    bytes: 67_169_394,
    sha256: '261b903a1fb2ce621e2b5b14233cd41223c3b9f9590f896c11daee4df22d9bd3',
    licencia: 'CC0',
    genero: 'm',
  },
  {
    id: 'en_US-kristin-medium',
    idioma: 'en_US',
    nombre: 'Kristin',
    calidad: 'medium',
    bytes: 67_259_230,
    sha256: 'c2206f572df2956c50b1ae3367eebce3853c663e890cba8048cd62b1e4dbe6c7',
    licencia: 'public-domain',
    genero: 'f',
  },
  {
    id: 'es_AR-daniela-high',
    idioma: 'es_AR',
    nombre: 'Daniela',
    calidad: 'high',
    bytes: 115_562_134,
    sha256: '71cbf6b7f646ab74f3c51336151abef41e6c54467ac929ffdb19ed706a07dd7b',
    licencia: 'CC-BY-SA-4.0',
    genero: 'f',
  },
  {
    id: 'en_GB-cori-high',
    idioma: 'en_GB',
    nombre: 'Cori',
    calidad: 'high',
    bytes: 115_574_061,
    sha256: '42922f07738fcde2e49eed4e959635692f73b933de35a6b7c1010162ff566292',
    licencia: 'public-domain',
    genero: 'f',
  },
  {
    id: 'en_GB-alan-medium',
    idioma: 'en_GB',
    nombre: 'Alan',
    calidad: 'medium',
    bytes: 67_220_121,
    sha256: 'a48d4017da0f77668b27bed63fe6e04dd64c6397e1fadad4f460efb0ef7c9012',
    licencia: 'all-rights-reserved',
    noComercial: true,
    genero: 'm',
    retirada: 'no-comercial',
  },
  {
    id: 'en_GB-jenny_dioco-medium',
    idioma: 'en_GB',
    nombre: 'Jenny',
    calidad: 'medium',
    bytes: 67_225_842,
    sha256: 'a0888024569bafbefc05a4b48ddf8419d8dbbf3205f4af37cf7c6f1a87cc20c5',
    licencia: 'see-card',
    genero: 'f',
  },
  {
    id: 'en_US-ljspeech-high',
    idioma: 'en_US',
    nombre: 'LJSpeech',
    calidad: 'high',
    bytes: 115_817_679,
    sha256: '00c6408d2409050312193b0d40ae07fde28af7d3d45a56efcc55440db516b935',
    licencia: 'public-domain',
    genero: 'f',
  },
  {
    id: 'pt_BR-faber-medium',
    idioma: 'pt_BR',
    nombre: 'Faber',
    calidad: 'medium',
    bytes: 67_183_065,
    sha256: '7add3f923ad6bc25ca8a192805fd1a64d1b3893e4611c4a9719545a825039a83',
    licencia: 'CC0',
    genero: 'm',
  },
  {
    id: 'pt_BR-cadu-medium',
    idioma: 'pt_BR',
    nombre: 'Cadu',
    calidad: 'medium',
    bytes: 67_207_562,
    sha256: 'aba78157d4b89acc17ddef15a70f4b2474f4c189d4de6035002ac7fec9d5d303',
    licencia: 'CC0',
    genero: 'm',
  },
  {
    id: 'pt_BR-miro-high',
    idioma: 'pt_BR',
    nombre: 'Miro',
    calidad: 'high',
    bytes: 67_207_707,
    sha256: '7f30d1c3421362a60381807543aeafd7e1cd0acbcb92c349a29908526c6f4e6f',
    licencia: 'no-card',
  },
  {
    id: 'pt_PT-tugao-medium',
    idioma: 'pt_PT',
    nombre: 'Tugão',
    calidad: 'medium',
    bytes: 67_195_014,
    sha256: '6b4f0a7bfc957bef26d6ac0703a8fa1ba659c8ab2df8b294f20206551859070c',
    licencia: 'no-card',
    genero: 'm',
  },
  {
    id: 'fr_FR-siwis-medium',
    idioma: 'fr_FR',
    nombre: 'Siwis',
    calidad: 'medium',
    bytes: 67_207_459,
    sha256: '375909aa30842b3a4efa10b1beb1d761af792960ae6873b4d53889f96c66195b',
    licencia: 'CC-BY-4.0',
    genero: 'f',
  },
  {
    id: 'fr_FR-tom-medium',
    idioma: 'fr_FR',
    nombre: 'Tom',
    calidad: 'medium',
    bytes: 67_202_955,
    sha256: '3d8258ef8466b5d5f2cc46c06e1415d3d01c9cbaeed8b6d5b3d152073672472c',
    licencia: 'AGPL-3.0',
    genero: 'm',
    retirada: 'agpl',
  },
  {
    id: 'fr_FR-miro-high',
    idioma: 'fr_FR',
    nombre: 'Miro',
    calidad: 'high',
    bytes: 67_162_880,
    sha256: 'f65818287e55abd16d48b0a42ba9975ad8e0e3c02c40055fe65a75a46c183245',
    licencia: 'no-card',
  },
  {
    id: 'de_DE-thorsten-high',
    idioma: 'de_DE',
    nombre: 'Thorsten',
    calidad: 'high',
    bytes: 115_591_546,
    sha256: 'dd4ed1b0d42c30a1a4862fc2b243e8044d52b8889c9ff3d1e99e92028888bc4a',
    licencia: 'CC0',
    genero: 'm',
  },
  {
    id: 'de_DE-thorsten-medium',
    idioma: 'de_DE',
    nombre: 'Thorsten',
    calidad: 'medium',
    bytes: 67_214_254,
    sha256: '50487d9c95fdf2191f31d2588569381063ba1591dcd4c7d4bdd30f12b2191714',
    licencia: 'CC0',
    genero: 'm',
  },
  {
    id: 'de_DE-miro-high',
    idioma: 'de_DE',
    nombre: 'Miro',
    calidad: 'high',
    bytes: 67_160_790,
    sha256: '8226bb45d3684286981a55b3e0937e373f37673036a7eee27fc51def2d8c926d',
    licencia: 'no-card',
  },
  {
    id: 'it_IT-paola-medium',
    idioma: 'it_IT',
    nombre: 'Paola',
    calidad: 'medium',
    bytes: 67_221_173,
    sha256: '7541f75778afa164e44e34baaef63befad7698595df26a95ca944b63ef1a16b4',
    licencia: 'CC0',
    genero: 'f',
  },
  {
    id: 'it_IT-miro-high',
    idioma: 'it_IT',
    nombre: 'Miro',
    calidad: 'high',
    bytes: 67_162_890,
    sha256: '4612a986f49680b571b8fe0b03f0b292b34c843178fd6e07826bf52de10157c4',
    licencia: 'no-card',
  },
  {
    id: 'nl_NL-alex-medium',
    idioma: 'nl_NL',
    nombre: 'Alex',
    calidad: 'medium',
    bytes: 67_172_584,
    sha256: '52be645a8617eda0e592c604eb67f419fcb09376310c3ec7fc781beeb8e84bb6',
    licencia: 'CC0',
  },
  {
    id: 'nl_NL-pim-medium',
    idioma: 'nl_NL',
    nombre: 'Pim',
    calidad: 'medium',
    bytes: 67_240_538,
    sha256: 'e78ed301bf6fc66561a04c110754cd6928d772630a3b80b09a83f89410130171',
    licencia: 'CC0',
  },
  {
    id: 'ru_RU-denis-medium',
    idioma: 'ru_RU',
    nombre: 'Denis',
    calidad: 'medium',
    bytes: 67_190_991,
    sha256: 'efa4c18e0b5e32b81d1b6df36b9d312831e5d545200e27848ef926a4cd930300',
    licencia: 'CC0',
    genero: 'm',
  },
  {
    id: 'ru_RU-dmitri-medium',
    idioma: 'ru_RU',
    nombre: 'Dmitri',
    calidad: 'medium',
    bytes: 67_188_551,
    sha256: 'c86d0803737de13d441923ff3b3f309482fab8d7af3ec85949942809eb9a3660',
    licencia: 'CC0',
    genero: 'm',
  },
  {
    id: 'uk_UA-ukrainian_tts-medium',
    idioma: 'uk_UA',
    nombre: 'Ukrainian TTS',
    calidad: 'medium',
    bytes: 80_355_083,
    sha256: '92be6ff21ebb1cbcc0c71121a6437db8d060cee5785287aaa6a19a2548f59c03',
    licencia: 'CC0',
  },
  {
    id: 'pl_PL-gosia-medium',
    idioma: 'pl_PL',
    nombre: 'Gosia',
    calidad: 'medium',
    bytes: 67_211_182,
    sha256: '75bd34dcbdc4dd98d763954756b4b34b4208100497c836381542e4d73dcefa9c',
    licencia: 'CC0',
    genero: 'f',
  },
  {
    id: 'pl_PL-darkman-medium',
    idioma: 'pl_PL',
    nombre: 'Darkman',
    calidad: 'medium',
    bytes: 67_215_635,
    sha256: '444727aa46eb6db645a2bc88fe73868e4bd7596b7f56ca39fad5ef53c41210d4',
    licencia: 'CC0',
    genero: 'm',
  },
  {
    id: 'pl_PL-mc_speech-medium',
    idioma: 'pl_PL',
    nombre: 'MC Speech',
    calidad: 'medium',
    bytes: 67_234_285,
    sha256: '6252744660fb9d2e4c93589b88d8d738df5003b0c651e52ed1202539aed77649',
    licencia: 'CC0',
  },
  {
    id: 'zh_CN-chaowen-medium',
    idioma: 'zh_CN',
    nombre: 'Chaowen',
    calidad: 'medium',
    bytes: 60_443_846,
    sha256: '1b69bdcf10bb6331c7f8a7591940febeb175c6bb86caa3802d96531f8e4ad211',
    licencia: 'CC0',
    lexico: true,
  },
];

/** Archivos, dentro de la carpeta de una voz de Piper con léxico, que el programa necesita. */
export const LEXICO_PIPER = 'lexicon.txt';
export const REGLAS_PIPER: readonly string[] = ['phone.fst', 'date.fst', 'number.fst'];

/** Paquete de Kokoro (varias voces en un solo archivo). */
export interface PaqueteKokoro {
  /** También el nombre de la carpeta del archivo. */
  id: string;
  bytes: number;
  /** SHA-256 del `.tar.bz2` según el `digest` de GitHub. */
  sha256: string;
}

export const PAQUETES_KOKORO: readonly PaqueteKokoro[] = [
  {
    id: 'kokoro-multi-lang-v1_0',
    bytes: 349_886_476,
    sha256: '60703707bc05ccd48d60e1eb723f38b07d6e474795a0b6a588d7220400e0f7a4',
  },
];

/** Una voz de Kokoro: un hablante (`sid`) de un paquete, con el idioma con que fonetiza espeak-ng. */
export interface VozKokoro {
  /** `kokoro-<idioma>-<nombre>`. */
  id: string;
  paquete: string;
  idioma: string;
  nombre: string;
  /** Número del hablante dentro de `voices.bin`. */
  sid: number;
  /** Valor de `--kokoro-lang` (voz de espeak-ng). Sin él, la voz lleva `lexico`. */
  lang?: string;
  /** Archivos de léxico del paquete para `--kokoro-lexicon` (el chino no pasa por espeak-ng). */
  lexico?: readonly string[];
  /** Reglas (`.fst`) del paquete para `--tts-rule-fsts`: fechas, números y teléfonos. */
  reglas?: readonly string[];
  genero: GeneroVoz;
}

const K = 'kokoro-multi-lang-v1_0';
/** Léxicos y reglas del paquete para el chino (los de la orden de ejemplo de la documentación). */
const LEXICO_KOKORO_ZH: readonly string[] = ['lexicon-us-en.txt', 'lexicon-zh.txt'];
const REGLAS_KOKORO_ZH: readonly string[] = ['phone-zh.fst', 'date-zh.fst', 'number-zh.fst'];
/** Licencia del modelo Kokoro-82M (los datos de `espeak-ng` que trae son GPL-3.0, ver arriba). */
export const LICENCIA_KOKORO = 'Apache-2.0';
export const VOCES_KOKORO: readonly VozKokoro[] = [
  {
    id: 'kokoro-es-dora',
    paquete: K,
    idioma: 'es_ES',
    nombre: 'Dora',
    sid: 28,
    lang: 'es',
    genero: 'f',
  },
  {
    id: 'kokoro-es-alex',
    paquete: K,
    idioma: 'es_ES',
    nombre: 'Alex',
    sid: 29,
    lang: 'es',
    genero: 'm',
  },
  {
    id: 'kokoro-es-santa',
    paquete: K,
    idioma: 'es_ES',
    nombre: 'Santa',
    sid: 53,
    lang: 'es',
    genero: 'm',
  },
  {
    id: 'kokoro-en-heart',
    paquete: K,
    idioma: 'en_US',
    nombre: 'Heart',
    sid: 3,
    lang: 'en-us',
    genero: 'f',
  },
  {
    id: 'kokoro-en-bella',
    paquete: K,
    idioma: 'en_US',
    nombre: 'Bella',
    sid: 2,
    lang: 'en-us',
    genero: 'f',
  },
  {
    id: 'kokoro-en-michael',
    paquete: K,
    idioma: 'en_US',
    nombre: 'Michael',
    sid: 16,
    lang: 'en-us',
    genero: 'm',
  },
  {
    id: 'kokoro-en-fenrir',
    paquete: K,
    idioma: 'en_US',
    nombre: 'Fenrir',
    sid: 14,
    lang: 'en-us',
    genero: 'm',
  },
  {
    id: 'kokoro-gb-emma',
    paquete: K,
    idioma: 'en_GB',
    nombre: 'Emma',
    sid: 21,
    lang: 'en-gb',
    genero: 'f',
  },
  {
    id: 'kokoro-gb-george',
    paquete: K,
    idioma: 'en_GB',
    nombre: 'George',
    sid: 26,
    lang: 'en-gb',
    genero: 'm',
  },
  {
    id: 'kokoro-fr-siwis',
    paquete: K,
    idioma: 'fr_FR',
    nombre: 'Siwis',
    sid: 30,
    lang: 'fr',
    genero: 'f',
  },
  {
    id: 'kokoro-it-sara',
    paquete: K,
    idioma: 'it_IT',
    nombre: 'Sara',
    sid: 35,
    lang: 'it',
    genero: 'f',
  },
  {
    id: 'kokoro-it-nicola',
    paquete: K,
    idioma: 'it_IT',
    nombre: 'Nicola',
    sid: 36,
    lang: 'it',
    genero: 'm',
  },
  {
    id: 'kokoro-pt-dora',
    paquete: K,
    idioma: 'pt_BR',
    nombre: 'Dora',
    sid: 42,
    lang: 'pt-br',
    genero: 'f',
  },
  {
    id: 'kokoro-pt-alex',
    paquete: K,
    idioma: 'pt_BR',
    nombre: 'Alex',
    sid: 43,
    lang: 'pt-br',
    genero: 'm',
  },
  // Hindi: `hf_alpha`, `hf_beta`, `hm_omega` y `hm_psi` de Kokoro-82M.
  {
    id: 'kokoro-hi-alpha',
    paquete: K,
    idioma: 'hi_IN',
    nombre: 'Alpha',
    sid: 31,
    lang: 'hi',
    genero: 'f',
  },
  {
    id: 'kokoro-hi-beta',
    paquete: K,
    idioma: 'hi_IN',
    nombre: 'Beta',
    sid: 32,
    lang: 'hi',
    genero: 'f',
  },
  {
    id: 'kokoro-hi-omega',
    paquete: K,
    idioma: 'hi_IN',
    nombre: 'Omega',
    sid: 33,
    lang: 'hi',
    genero: 'm',
  },
  {
    id: 'kokoro-hi-psi',
    paquete: K,
    idioma: 'hi_IN',
    nombre: 'Psi',
    sid: 34,
    lang: 'hi',
    genero: 'm',
  },
  // Chino mandarín: `zf_xiaoxiao`, `zf_xiaoyi`, `zm_yunxi` y `zm_yunjian`, con el léxico del paquete.
  {
    id: 'kokoro-zh-xiaoxiao',
    paquete: K,
    idioma: 'zh_CN',
    nombre: 'Xiaoxiao',
    sid: 47,
    lexico: LEXICO_KOKORO_ZH,
    reglas: REGLAS_KOKORO_ZH,
    genero: 'f',
  },
  {
    id: 'kokoro-zh-xiaoyi',
    paquete: K,
    idioma: 'zh_CN',
    nombre: 'Xiaoyi',
    sid: 48,
    lexico: LEXICO_KOKORO_ZH,
    reglas: REGLAS_KOKORO_ZH,
    genero: 'f',
  },
  {
    id: 'kokoro-zh-yunxi',
    paquete: K,
    idioma: 'zh_CN',
    nombre: 'Yunxi',
    sid: 50,
    lexico: LEXICO_KOKORO_ZH,
    reglas: REGLAS_KOKORO_ZH,
    genero: 'm',
  },
  {
    id: 'kokoro-zh-yunjian',
    paquete: K,
    idioma: 'zh_CN',
    nombre: 'Yunjian',
    sid: 49,
    lexico: LEXICO_KOKORO_ZH,
    reglas: REGLAS_KOKORO_ZH,
    genero: 'm',
  },
];

/**
 * Idiomas de la app SIN voz local que se pueda ofrecer, y por qué: `licencia` (las que hay son de
 * uso no comercial o no tienen licencia comprobable), `motor` (el programa no fonetiza ese idioma)
 * o `ninguna` (no existe voz). La interfaz lo dice y propone las voces de Windows o un proveedor.
 */
export const IDIOMAS_SIN_VOZ_LOCAL: Readonly<Record<string, 'licencia' | 'motor' | 'ninguna'>> =
  // Desde Supertonic 3, los 16 idiomas de la app tienen alguna.
  {};

/** Paquete de Supertonic 3: un modelo con 10 hablantes que hablan todos los idiomas. */
export const PAQUETE_SUPERTONIC: PaqueteKokoro = {
  id: 'supertonic-3-int8',
  bytes: 128_774_318,
  sha256: '82fa96f91c4ef8abaae3a14a3f4153facf88bed821d1f7331cec2700f432c427',
};
const URL_SUPERTONIC =
  'https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2';
export const LICENCIA_SUPERTONIC = 'OpenRAIL-M';
/** Archivos del paquete, con la opción del programa que los recibe. */
export const ARCHIVOS_SUPERTONIC: Readonly<Record<string, string>> = {
  'supertonic-duration-predictor': 'duration_predictor.int8.onnx',
  'supertonic-text-encoder': 'text_encoder.int8.onnx',
  'supertonic-vector-estimator': 'vector_estimator.int8.onnx',
  'supertonic-vocoder': 'vocoder.int8.onnx',
  'supertonic-tts-json': 'tts.json',
  'supertonic-unicode-indexer': 'unicode_indexer.bin',
  'supertonic-voice-style': 'voice.bin',
};
/** Cuatro de los diez hablantes, bien distintos entre sí: dos de mujer y dos de hombre. */
const HABLANTES_SUPERTONIC: readonly { nombre: string; sid: number; genero: GeneroVoz }[] = [
  { nombre: 'Alba', sid: 0, genero: 'f' },
  { nombre: 'Nora', sid: 4, genero: 'f' },
  { nombre: 'Leo', sid: 8, genero: 'm' },
  { nombre: 'Hugo', sid: 6, genero: 'm' },
];
/** Los idiomas de la app que habla (todos menos el chino). */
const IDIOMAS_SUPERTONIC: readonly string[] = [
  'es_ES',
  'en_US',
  'fr_FR',
  'pt_BR',
  'de_DE',
  'it_IT',
  'ru_RU',
  'uk_UA',
  'ja_JP',
  'ko_KR',
  'hi_IN',
  'tr_TR',
  'id_ID',
  'pl_PL',
  'nl_NL',
];
export const esPaqueteSupertonic = (id: string): boolean => id === PAQUETE_SUPERTONIC.id;

/** ¿Es un paquete de Kokoro (y no una voz de Piper)? */
export const esPaqueteKokoro = (id: string): boolean => id.startsWith('kokoro-');

/** Motor con que suena una voz. */
export type MotorVoz = 'piper' | 'kokoro' | 'supertonic';

/** Una voz que se puede elegir, sea de Piper o de Kokoro, con el paquete del catálogo que la trae. */
export interface VozDisponible {
  id: string;
  idioma: string;
  nombre: string;
  /** `x_low`, `low`, `medium` o `high` (Kokoro cuenta como `high`). */
  calidad: string;
  motor: MotorVoz;
  /** Id del paquete del catálogo (en Piper, el de la propia voz). */
  paquete: string;
  /** Solo Kokoro: hablante y `--kokoro-lang`. */
  sid?: number;
  lang?: string;
  /** Archivos de léxico (nombres dentro de la carpeta de la voz) en vez de espeak-ng, o además. */
  lexico?: readonly string[];
  /** Reglas `.fst` (nombres dentro de la carpeta de la voz). */
  reglas?: readonly string[];
  /** Nivel con que se muestra: «Natural» (Kokoro), «Alta», «Media» o «Básica». */
  nivel: NivelVoz;
  licencia: string;
  noComercial: boolean;
  genero?: GeneroVoz;
  /** Ya no se ofrece en el catálogo; si está instalada se puede usar (con aviso) o quitar. */
  retirada: boolean;
}

export type NivelVoz = 'natural' | 'alta' | 'media' | 'basica';

/** Nivel de una voz: Kokoro y Supertonic son «natural»; en Piper, según su calidad (`high`, `medium`, `low`, `x_low`). */
export const nivelDeVoz = (motor: MotorVoz, calidad: string): NivelVoz =>
  motor !== 'piper'
    ? 'natural'
    : calidad === 'high'
      ? 'alta'
      : calidad === 'medium'
        ? 'media'
        : 'basica';

/** Todas las voces: primero las más naturales (Kokoro y Supertonic), luego las de Piper. */
export const VOCES_DISPONIBLES: readonly VozDisponible[] = [
  ...VOCES_KOKORO.map((v): VozDisponible => ({
    id: v.id,
    idioma: v.idioma,
    nombre: v.nombre,
    calidad: 'high',
    motor: 'kokoro',
    paquete: v.paquete,
    sid: v.sid,
    ...(v.lang ? { lang: v.lang } : {}),
    ...(v.lexico ? { lexico: v.lexico } : {}),
    ...(v.reglas ? { reglas: v.reglas } : {}),
    nivel: 'natural',
    licencia: LICENCIA_KOKORO,
    noComercial: false,
    genero: v.genero,
    retirada: false,
  })),
  ...IDIOMAS_SUPERTONIC.flatMap((idioma) =>
    HABLANTES_SUPERTONIC.map((h): VozDisponible => {
      const lang = idioma.split('_')[0]!;
      return {
        id: `supertonic-${lang}-${h.nombre.toLowerCase()}`,
        idioma,
        nombre: h.nombre,
        calidad: 'high',
        motor: 'supertonic',
        paquete: PAQUETE_SUPERTONIC.id,
        sid: h.sid,
        lang,
        nivel: 'natural',
        licencia: LICENCIA_SUPERTONIC,
        noComercial: false,
        genero: h.genero,
        retirada: false,
      };
    }),
  ),
  ...VOCES_SHERPA.map((v): VozDisponible => ({
    id: v.id,
    idioma: v.idioma,
    nombre: v.nombre,
    calidad: v.calidad,
    motor: 'piper',
    paquete: v.id,
    nivel: nivelDeVoz('piper', v.calidad),
    licencia: v.licencia,
    noComercial: v.noComercial === true,
    ...(v.genero ? { genero: v.genero } : {}),
    ...(v.lexico ? { lexico: [LEXICO_PIPER], reglas: REGLAS_PIPER } : {}),
    retirada: v.retirada !== undefined,
  })),
];

const ORDEN_NIVEL: Readonly<Record<NivelVoz, number>> = {
  natural: 0,
  alta: 1,
  media: 2,
  basica: 3,
};

/**
 * La voz local «Recomendada» de cada idioma (`es`, `en`, `zh`…): la más natural que se ofrece
 * (Kokoro antes que Piper y, en Piper, la de más calidad); a igualdad, la primera de la lista.
 */
export const VOCES_RECOMENDADAS: Readonly<Record<string, string>> = (() => {
  const mejor: Record<string, VozDisponible> = {};
  for (const v of VOCES_DISPONIBLES) {
    if (v.retirada) continue;
    const base = v.idioma.split('_')[0]!;
    const previa = mejor[base];
    if (!previa || ORDEN_NIVEL[v.nivel] < ORDEN_NIVEL[previa.nivel]) mejor[base] = v;
  }
  return Object.fromEntries(Object.entries(mejor).map(([k, v]) => [k, v.id]));
})();

/** Ids de los paquetes del catálogo de voces (cada voz de Piper y cada paquete de Kokoro). */
export const PAQUETES_VOZ: readonly string[] = [
  ...VOCES_SHERPA.map((v) => v.id),
  ...PAQUETES_KOKORO.map((p) => p.id),
  PAQUETE_SUPERTONIC.id,
];

export const claveVozSherpa = (id: string): string => `${VERSION_VOCES_SHERPA}-${id}`;

/** URL de una voz de Piper o de un paquete de Kokoro (`kokoro-…`). */
export const urlVozSherpa = (v: Pick<VozSherpa, 'id'>): string =>
  esPaqueteSupertonic(v.id)
    ? URL_SUPERTONIC
    : `https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/${esPaqueteKokoro(v.id) ? v.id : `vits-piper-${v.id}`}.tar.bz2`;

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
    // Las retiradas no se ofrecen (ni se pueden instalar); las ya instaladas se pueden quitar.
    const piper = VOCES_SHERPA.filter((v) => !v.retirada).map((v): VersionDisponible => ({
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
    const kokoro = [...PAQUETES_KOKORO, PAQUETE_SUPERTONIC].map((p): VersionDisponible => ({
      servicio: 'vocessherpa',
      version: claveVozSherpa(p.id),
      rama: '1.0',
      url: urlVozSherpa(p),
      sha256: p.sha256,
      huella: { algoritmo: 'sha256', valor: p.sha256 },
      formato: 'tbz2',
      // La carpeta del archivo se busca por sus voces (`voices.bin` en Kokoro, `voice.bin` en Supertonic).
      ejecutable: esPaqueteSupertonic(p.id) ? 'voice.bin' : 'voices.bin',
      soporte: 'actual',
      finSoporte: null,
      origen: 'fija',
      bytes: p.bytes,
    }));
    return [...piper, ...kokoro];
  },
};
