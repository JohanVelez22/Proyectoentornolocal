import type { IdCatalogo } from '../../plataforma/tipos';
import type { ServicioInstalable, VersionDisponible } from '../catalogo';
import { fuenteConda } from './conda';
import { fuenteGithub, type AssetUnix } from './github';
import { fuenteMariadb } from './mariadb';
import { RAMAS_MYSQL } from './mysql';
import { fuenteNgrok } from './ngrok';
import { fuenteComposer } from './composer';
import { fuenteNerdFonts } from './nerdfonts';
import { fuenteOcrDatos } from './ocr';
import { fuenteOhMyPoshTemas } from './ohmyposh';
import { paquetesPhpUnix } from './phpUnix';
import { fuenteRust } from './rust';
import { fuenteVocesSherpa, VERSION_SHERPA } from './sherpa';
import type { FuenteVersiones } from './tipos';
import { fuenteWhisperModelos } from './whisper';

const porSistema =
  (tabla: Partial<Record<IdCatalogo, AssetUnix>>) =>
  (_v: string, id: IdCatalogo): AssetUnix | null =>
    tabla[id] ?? null;

const BASE_SHERPA = `https://github.com/k2-fsa/sherpa-onnx/releases/download/v${VERSION_SHERPA}/`;
/** Huellas (`digest`) que publica GitHub en la misma versión que se usa en Windows. */
const SHERPA: Partial<Record<IdCatalogo, { activo: string; sha256: string; bytes: number }>> = {
  'linux-x64': {
    activo: 'linux-x64-shared',
    sha256: 'c0bdb7907d3a74bba1d55d22bf4d9fa75586cf1530614ebe88a27b9118e015c4',
    bytes: 28_156_791,
  },
  'linux-arm64': {
    activo: 'linux-aarch64-shared-cpu',
    sha256: '4e3734f82bc1379fd91f219f5869c7e9d03b7a4f7561907d8abca4849c51a789',
    bytes: 28_091_778,
  },
  'mac-x64': {
    activo: 'osx-x64-shared',
    sha256: '54aad64acee9d2d596535a6080d6f22602a720af5460e1d50461b1e1b06bee40',
    bytes: 22_846_038,
  },
  'mac-arm64': {
    activo: 'osx-arm64-shared',
    sha256: 'b10e5c7e2c30ea03de9c442655d14860d9edc475c6251d58a8f5f06e913a1d56',
    bytes: 20_314_448,
  },
};

const fuenteSherpaUnix: FuenteVersiones = {
  servicio: 'sherpatts',
  hostsIndice: [],
  async listar(ctx) {
    const p = SHERPA[ctx.idCatalogo];
    if (!p) return [];
    const v: VersionDisponible = {
      servicio: 'sherpatts',
      version: VERSION_SHERPA,
      rama: VERSION_SHERPA.split('.').slice(0, 2).join('.'),
      url: `${BASE_SHERPA}sherpa-onnx-v${VERSION_SHERPA}-${p.activo}.tar.bz2`,
      sha256: p.sha256,
      huella: { algoritmo: 'sha256', valor: p.sha256 },
      formato: 'tbz2',
      subcarpeta: `sherpa-onnx-v${VERSION_SHERPA}-${p.activo}`,
      ejecutable: 'bin/sherpa-onnx-offline-tts',
      soporte: 'actual',
      finSoporte: null,
      origen: 'fija',
      bytes: p.bytes,
    };
    return [v];
  },
};

const fuentePhpUnix: FuenteVersiones = {
  servicio: 'php',
  hostsIndice: [],
  async listar(ctx) {
    return paquetesPhpUnix(ctx.idCatalogo, ctx.ahora ?? new Date());
  },
};

const AMD_ARM = (s: 'linux' | 'darwin', id: IdCatalogo): string =>
  `${s}-${id.endsWith('arm64') ? 'arm64' : 'amd64'}`;

/** Ramas LTS de Java que se siguen manteniendo. */
const LTS_JAVA = { '8': null, '11': null, '17': null, '21': null, '25': null } as const;

/**
 * Fuentes de Linux y macOS. Lo que falta aquí no tiene un paquete oficial con huella para esos
 * sistemas: se dice en la pantalla en vez de ofrecer algo que fallaría.
 */
export const FUENTES_UNIX: Partial<Record<ServicioInstalable, FuenteVersiones>> = {
  // DBeaver Community portátil, anclado a la MISMA versión que Windows (catalogo.json): el .tar.gz
  // oficial en Linux (x86_64 trae su Java; aarch64 es «nojdk» y necesita el Java del sistema) y el
  // .dmg oficial en macOS (del que el instalador copia DBeaver.app). Huella del «digest» de GitHub.
  dbeaver: fuenteGithub({
    servicio: 'dbeaver',
    dueno: 'dbeaver',
    repo: 'dbeaver',
    tagFijo: '25.1.5',
    unix: (v, id) => {
      if (id === 'linux-x64') {
        return {
          asset: `dbeaver-ce-${v}-linux.gtk.x86_64.tar.gz`,
          formato: 'tgz',
          subcarpeta: 'dbeaver',
        };
      }
      if (id === 'linux-arm64') {
        return {
          asset: `dbeaver-ce-${v}-linux.gtk.aarch64-nojdk.tar.gz`,
          formato: 'tgz',
          subcarpeta: 'dbeaver',
        };
      }
      if (id === 'mac-x64') return { asset: `dbeaver-ce-${v}-macos-x86_64.dmg`, formato: 'dmg' };
      if (id === 'mac-arm64') return { asset: `dbeaver-ce-${v}-macos-aarch64.dmg`, formato: 'dmg' };
      return null;
    },
  }),
  nginx: fuenteConda({ servicio: 'nginx', paquete: 'nginx', vigentes: 2, ramas: 4 }),
  php: fuentePhpUnix,
  mysql: fuenteConda({
    servicio: 'mysql',
    paquete: 'mysql-server',
    vigentes: 3,
    lts: Object.fromEntries(RAMAS_MYSQL.filter((r) => r.lts).map((r) => [r.rama, r.fin])),
  }),
  mariadb: fuenteMariadb,
  postgresql: fuenteConda({
    servicio: 'postgresql',
    paquete: 'postgresql',
    ramaMayor: true,
    vigentes: 5,
  }),
  redis: fuenteConda({ servicio: 'redis', paquete: 'redis-server', vigentes: 3 }),
  mongodb: fuenteConda({ servicio: 'mongodb', paquete: 'mongodb', vigentes: 3 }),
  node: fuenteConda({ servicio: 'node', paquete: 'nodejs', ramaMayor: true }),
  python: fuenteConda({ servicio: 'python', paquete: 'python', vigentes: 5 }),
  java: fuenteConda({
    servicio: 'java',
    paquete: 'openjdk',
    ramaMayor: true,
    vigentes: 2,
    lts: LTS_JAVA,
  }),
  dotnet: fuenteConda({ servicio: 'dotnet', paquete: 'dotnet-sdk', vigentes: 3 }),
  go: fuenteConda({ servicio: 'go', paquete: 'go', vigentes: 2 }),
  // El de conda-forge no se puede resolver con micromamba: se usa la release oficial. Las variantes
  // «baseline» funcionan también en procesadores sin AVX2.
  bun: fuenteGithub({
    servicio: 'bun',
    prefijoTag: 'bun-v',
    dueno: 'oven-sh',
    repo: 'bun',
    ejecutable: 'bun',
    unix: (_v, id) => {
      const arq = id.endsWith('arm64') ? 'aarch64' : 'x64-baseline';
      const n = `bun-${id.startsWith('linux') ? 'linux' : 'darwin'}-${arq}`;
      return { asset: `${n}.zip`, formato: 'zip', subcarpeta: n };
    },
  }),
  deno: fuenteConda({ servicio: 'deno', paquete: 'deno', vigentes: 2 }),
  zig: fuenteConda({ servicio: 'zig', paquete: 'zig', vigentes: 3 }),
  kotlin: fuenteConda({
    servicio: 'kotlin',
    paquete: 'kotlin',
    vigentes: 2,
    ejecutable: 'bin/kotlinc',
  }),
  dart: fuenteConda({ servicio: 'dart', paquete: 'dart-sdk', vigentes: 2 }),
  ruby: fuenteConda({ servicio: 'ruby', paquete: 'ruby', vigentes: 3 }),
  maven: fuenteConda({ servicio: 'maven', paquete: 'maven', vigentes: 2, ejecutable: 'bin/mvn' }),
  gradle: fuenteConda({
    servicio: 'gradle',
    paquete: 'gradle',
    vigentes: 3,
    ejecutable: 'bin/gradle',
  }),
  rust: fuenteRust,
  mailpit: fuenteConda({ servicio: 'mailpit', paquete: 'mailpit' }),
  ollama: fuenteConda({ servicio: 'ollama', paquete: 'ollama' }),
  rclone: fuenteConda({ servicio: 'rclone', paquete: 'rclone' }),
  ohmyposh: fuenteConda({ servicio: 'ohmyposh', paquete: 'oh-my-posh' }),
  whispercpp: fuenteConda({ servicio: 'whispercpp', paquete: 'whisper.cpp' }),
  sherpatts: fuenteSherpaUnix,
  composer: fuenteComposer,
  nerdfonts: fuenteNerdFonts,
  ocrdatos: fuenteOcrDatos,
  ohmyposhtemas: fuenteOhMyPoshTemas,
  whispermodelos: fuenteWhisperModelos,
  vocessherpa: fuenteVocesSherpa,
  ngrok: fuenteNgrok,
  cloudflared: fuenteGithub({
    servicio: 'cloudflared',
    dueno: 'cloudflare',
    repo: 'cloudflared',
    ejecutable: 'cloudflared',
    unix: (_v, id) =>
      id.startsWith('linux')
        ? { asset: `cloudflared-${AMD_ARM('linux', id)}`, formato: 'exe' }
        : { asset: `cloudflared-${AMD_ARM('darwin', id)}.tgz`, formato: 'tgz' },
  }),
  meilisearch: fuenteGithub({
    servicio: 'meilisearch',
    dueno: 'meilisearch',
    repo: 'meilisearch',
    ejecutable: 'meilisearch',
    unix: porSistema({
      'linux-x64': { asset: 'meilisearch-linux-amd64', formato: 'exe' },
      'linux-arm64': { asset: 'meilisearch-linux-aarch64', formato: 'exe' },
      'mac-x64': { asset: 'meilisearch-macos-amd64', formato: 'exe' },
      'mac-arm64': { asset: 'meilisearch-macos-apple-silicon', formato: 'exe' },
    }),
  }),
  mongosh: fuenteGithub({
    servicio: 'mongosh',
    dueno: 'mongodb-js',
    repo: 'mongosh',
    ejecutable: 'bin/mongosh',
    unix: (v, id) => {
      const arq = id.endsWith('arm64') ? 'arm64' : 'x64';
      const n = `mongosh-${v}-${id.startsWith('linux') ? 'linux' : 'darwin'}-${arq}`;
      return id.startsWith('linux')
        ? { asset: `${n}.tgz`, formato: 'tgz', subcarpeta: n }
        : { asset: `${n}.zip`, formato: 'zip', subcarpeta: n };
    },
  }),
  inbucket: fuenteGithub({
    servicio: 'inbucket',
    dueno: 'inbucket',
    repo: 'inbucket',
    ejecutable: 'inbucket',
    unix: (v, id) => {
      const n = `inbucket_${v}_${AMD_ARM(id.startsWith('linux') ? 'linux' : 'darwin', id).replace('-', '_')}`;
      return { asset: `${n}.tar.gz`, formato: 'tgz', subcarpeta: n };
    },
  }),
  smtp4dev: fuenteGithub({
    servicio: 'smtp4dev',
    // Repositorio transferido a `smtp4dev/smtp4dev` (antes `rnwood/smtp4dev`). 1.0.1.
    dueno: 'smtp4dev',
    repo: 'smtp4dev',
    ejecutable: 'Rnwood.Smtp4dev',
    soloUltima: true,
    unix: (v, id) =>
      id.startsWith('linux')
        ? {
            asset: `Rnwood.Smtp4dev-linux-${id.endsWith('arm64') ? 'arm64' : 'x64'}-${v}.zip`,
            formato: 'zip',
          }
        : null,
  }),
};
