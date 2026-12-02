import type { VersionDisponible } from '../catalogo';
import type { FuenteVersiones } from './tipos';

/**
 * Datos de idioma de Tesseract para la imagen a texto (G2d). La lectura la hace `tesseract.js`
 * (WASM, dependencia fijada de la aplicación); aquí solo están los DATOS de cada idioma, que son
 * OPCIONALES: nada se descarga si el usuario no lo pide.
 *
 * Fuente: los paquetes `@tesseract.js-data/<idioma>` 1.0.0 del registro de npm (licencia MIT, los
 * datos «best» enteros de Tesseract 4). El repositorio `tesseract-ocr/tessdata_fast` no publica
 * SHA-256 (solo el SHA-1 de Git de cada blob, que el catálogo cuenta como huella débil), mientras
 * que el registro publica el SHA-512 de cada paquete (`dist.integrity`). Se fijó ESE SHA-512, tal
 * como lo publica el registro (fixture `test/fixtures/catalogo/ocr-npm.json`); NUNCA se calcula
 * descargando ni se pide `confirmarSinHuella`. Para otro idioma: leer `dist.integrity` del paquete
 * nuevo, añadirlo aquí y al fixture, y correr `motores-locales-catalogo.test.ts`.
 *
 * El paquete es un `.tgz` con dos variantes (`4.0.0` y `4.0.0_best_int`): se guarda solo la
 * segunda (mejor relación tamaño/calidad), como `<idioma>.traineddata.gz`, que es lo que lee
 * Tesseract.js con `gzip: true`.
 */
export const VERSION_OCR_PAQUETE = '1.0.0';
export const CARPETA_OCR_PAQUETE = 'package/4.0.0_best_int';

export interface IdiomaOcr {
  /** Código de Tesseract (`spa`, `eng`…). */
  idioma: string;
  /** SHA-512 del `.tgz` según el `dist.integrity` del registro, en hex. */
  sha512: string;
  /** Tamaño del `.tgz` (lo que se descarga), para avisar antes. */
  bytes: number;
}

export const IDIOMAS_OCR: readonly IdiomaOcr[] = [
  {
    idioma: 'spa',
    sha512:
      'f4b9fe40aabf4cdbb81f2e1a3a9e5be275e8f54d02e88a89333343a402597bf7cdb73ea35c6f46fe142047f22bc63f9119fd0ced7cb530dc75ca5e3041421f7a',
    bytes: 10_436_372,
  },
  {
    idioma: 'eng',
    sha512:
      '99b4ee9a6e8a40f507cb34cf41a17739b5d89f1d12aaa7d5da769ba855500700fa2a5ecf84648b4b33a57c54d6cb43f7063821692280d96f46075f4993e65c4e',
    bytes: 13_839_644,
  },
  {
    idioma: 'fra',
    sha512:
      'a69e7c80c6a8ca27680412dde72e6b9dfd165b4635f7de10ac6a99ad86ad213a8853f01179424cca40fe618dc90e0be79a0cfbb80c755268638eec84995f0910',
    bytes: 6_959_264,
  },
  {
    idioma: 'deu',
    sha512:
      'ded7abd69da014088277908c0be3e8759f58636503a2690a8fecad94a79e66a3949a12f1d520e760f7f9ce88348393016f162f796fbca262373d47e5a877d9e1',
    bytes: 8_411_089,
  },
  {
    idioma: 'por',
    sha512:
      'b10ec6a9852029a326574bcdba36285cb957529d9ee51186909c50dcbe7d91439aba922e80b25e6f576a86b7e0c9bef55d0c3b96d752b977502286a84bfae9b1',
    bytes: 8_124_452,
  },
  {
    idioma: 'ita',
    sha512:
      '4b1d7d35562f7b9540c440432fa0964d7f9ebe5bf357e8804b97a3272c1c1d5b268abfc2f53cf0d9f131a21f7b405734eade3cb58640f15acca1bb01ccc00484',
    bytes: 8_567_364,
  },
];

export const claveOcr = (idioma: string): string => `${VERSION_OCR_PAQUETE}-${idioma}`;

export const urlOcr = (idioma: string): string =>
  `https://registry.npmjs.org/@tesseract.js-data/${idioma}/-/${idioma}-${VERSION_OCR_PAQUETE}.tgz`;

export const fuenteOcrDatos: FuenteVersiones = {
  servicio: 'ocrdatos',
  hostsIndice: [],
  // Los datos de idioma son los mismos en todos los sistemas (Tesseract.js es WASM).
  async listar() {
    return IDIOMAS_OCR.map((i): VersionDisponible => ({
      servicio: 'ocrdatos',
      version: claveOcr(i.idioma),
      rama: VERSION_OCR_PAQUETE.split('.').slice(0, 2).join('.'),
      url: urlOcr(i.idioma),
      sha256: null,
      huella: { algoritmo: 'sha512', valor: i.sha512 },
      formato: 'tgz',
      subcarpeta: CARPETA_OCR_PAQUETE,
      ejecutable: `${i.idioma}.traineddata.gz`,
      soporte: 'actual',
      finSoporte: null,
      origen: 'fija',
      bytes: i.bytes,
    }));
  },
};
