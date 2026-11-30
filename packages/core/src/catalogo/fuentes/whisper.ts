import { nombreEjecutable } from '../../plataforma/sistema';
import type { VersionDisponible } from '../catalogo';
import type { FuenteVersiones } from './tipos';

/**
 * Voz a texto con whisper.cpp (G2d): el programa y los modelos son OPCIONALES; nada se descarga si
 * el usuario no lo pide.
 *
 * PROGRAMA: el zip `whisper-bin-x64.zip` (CPU) del release OFICIAL `v1.9.2` de `ggml-org/whisper.cpp`
 * (licencia MIT). Se elige la última versión ESTABLE con binarios (las compilaciones `bNNNN` de la
 * integración continua son «prerelease» y las versiones `v1.9.3` a `v1.9.6` no traen activos). El
 * SHA-256 es el `digest` que GitHub publica para ese activo (fixture
 * `test/fixtures/catalogo/whisper-release.json`).
 *
 * MODELOS: los `ggml-*.bin` de `ggerganov/whisper.cpp` en Hugging Face, pedidos por REVISIÓN
 * (commit) y no por rama. El SHA-256 de cada uno es el `oid sha256` de su puntero LFS que publica
 * la API de Hugging Face para esa revisión (fixture `test/fixtures/catalogo/whisper-modelos.json`).
 * Hugging Face redirige las descargas a su CDN: `espejos: true`, que solo vale con huella fuerte.
 *
 * NUNCA se calcula una huella descargando ni se pide `confirmarSinHuella`. Para subir de versión:
 * leer el digest o el oid nuevos, actualizar las constantes y los fixtures y correr
 * `motores-locales-catalogo.test.ts`.
 */
export const VERSION_WHISPER = '1.9.2';
export const URL_WHISPER_X64 = `https://github.com/ggml-org/whisper.cpp/releases/download/v${VERSION_WHISPER}/whisper-bin-x64.zip`;
export const SHA256_WHISPER_X64 =
  '49dcc16de826f20bd53d44f947a1ae49dfa81f86cad67a64d80820cb192d674a';
export const BYTES_WHISPER_X64 = 8_194_445;

/** Revisión de `ggerganov/whisper.cpp` de la que salen las huellas de los modelos. */
export const REVISION_MODELOS_WHISPER = '5359861c739e955e79d9a303bcbc70fb988958b1';
/** Versión de la clave de los modelos (no tienen número propio): `1.0.0-tiny`. */
export const VERSION_MODELOS_WHISPER = '1.0.0';

export interface ModeloWhisper {
  id: 'tiny' | 'base' | 'small';
  /** Archivo `ggml-<id>.bin`. */
  archivo: string;
  bytes: number;
  sha256: string;
}

export const MODELOS_WHISPER: readonly ModeloWhisper[] = [
  {
    id: 'tiny',
    archivo: 'ggml-tiny.bin',
    bytes: 77_691_713,
    sha256: 'be07e048e1e599ad46341c8d2a135645097a538221678b7acdd1b1919c6e1b21',
  },
  {
    id: 'base',
    archivo: 'ggml-base.bin',
    bytes: 147_951_465,
    sha256: '60ed5bc3dd14eea856493d334349b405782ddcaf0028d4b5df4088345fba2efe',
  },
  {
    id: 'small',
    archivo: 'ggml-small.bin',
    bytes: 487_601_967,
    sha256: '1be3a9b2063867b937e64e2ec7483364a79917e157fa98c5d94b5c1fffea987b',
  },
];

export const claveModeloWhisper = (id: string): string => `${VERSION_MODELOS_WHISPER}-${id}`;

export const fuenteWhisperCpp: FuenteVersiones = {
  servicio: 'whispercpp',
  hostsIndice: [],
  async listar(ctx) {
    if (ctx.idCatalogo !== 'win-x64') return [];
    const v: VersionDisponible = {
      servicio: 'whispercpp',
      version: VERSION_WHISPER,
      rama: VERSION_WHISPER.split('.').slice(0, 2).join('.'),
      url: URL_WHISPER_X64,
      sha256: SHA256_WHISPER_X64,
      huella: { algoritmo: 'sha256', valor: SHA256_WHISPER_X64 },
      formato: 'zip',
      // El zip trae el programa dentro de una carpeta: el instalador la busca.
      ejecutable: nombreEjecutable('whisper-cli'),
      soporte: 'actual',
      finSoporte: null,
      origen: 'fija',
      bytes: BYTES_WHISPER_X64,
    };
    return [v];
  },
};

export const fuenteWhisperModelos: FuenteVersiones = {
  servicio: 'whispermodelos',
  hostsIndice: [],
  async listar(ctx) {
    if (ctx.idCatalogo !== 'win-x64') return [];
    return MODELOS_WHISPER.map((m): VersionDisponible => ({
      servicio: 'whispermodelos',
      version: claveModeloWhisper(m.id),
      rama: '1.0',
      url: `https://huggingface.co/ggerganov/whisper.cpp/resolve/${REVISION_MODELOS_WHISPER}/${m.archivo}`,
      sha256: m.sha256,
      huella: { algoritmo: 'sha256', valor: m.sha256 },
      formato: 'archivo',
      ejecutable: m.archivo,
      soporte: 'actual',
      finSoporte: null,
      origen: 'fija',
      espejos: true,
      bytes: m.bytes,
    }));
  },
};
