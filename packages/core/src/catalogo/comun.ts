/**
 * Orígenes permitidos del catálogo: de dónde se leen índices y de dónde se descarga. Listas
 * explícitas, sin comodines ni subdominios: un host que no está aquí no se usa, ni siquiera como
 * salto de una redirección.
 */

/** Descargas de binarios (cada salto de una redirección también se revisa contra esta lista). */
export const HOSTS_PERMITIDOS: readonly string[] = [
  'nginx.org',
  // Apache para Windows (G5b): Apache Lounge publica el zip y, al lado, sus sumas SHA-256 en
  // `<zip>.txt`; la huella va fijada en catalogo.json (no hay índice en vivo).
  'www.apachelounge.com',
  'github.com',
  // Destinos de las redirecciones de las descargas de GitHub Releases.
  'release-assets.githubusercontent.com',
  'objects.githubusercontent.com',
  // Código fuente de pgvector: `github.com/…/archive/refs/tags/…` redirige aquí (ver RUTAS_ACOTADAS).
  'codeload.github.com',
  'windows.php.net',
  'downloads.php.net',
  'dev.mysql.com',
  'cdn.mysql.com',
  'archive.mariadb.org',
  // Servidor de MariaDB al que redirige `archive.mariadb.org` (visto el 15 dic 2026).
  'hasky.mariadb.org',
  'get.enterprisedb.com',
  'fastdl.mongodb.org',
  'downloads.mongodb.com',
  'getcomposer.org',
  'nodejs.org',
  'api.nuget.org',
  // phpMyAdmin: zip y firma de su servidor oficial de descargas.
  'files.phpmyadmin.net',
  // Java (Temurin) baja de GitHub Releases (ya permitido); .NET, Go y Rust de sus sitios oficiales.
  'builds.dotnet.microsoft.com',
  'go.dev',
  // go.dev/dl/… redirige aquí.
  'dl.google.com',
  'static.rust-lang.org',
  // Zig (zip y firma) y Dart (bucket `dart-archive` de Google Cloud Storage; solo esa ruta).
  'ziglang.org',
  'storage.googleapis.com',
  // Maven (zip y .sha512 en el archivo de Apache) y Gradle (services.gradle.org redirige a GitHub Releases).
  'archive.apache.org',
  'services.gradle.org',
  // ngrok: el zip versionado que enlaza su archivo oficial de descargas (SHA-256 publicado allí).
  'bin.equinox.io',
  // Xdebug: DLL oficiales por rama y variante (catálogo de extensiones de PHP).
  'xdebug.org',
  // LibreOffice (motor opcional del conversor, G1d): el MSI y su .sha256 salen de los servidores
  // de The Document Foundation, que redirigen a un espejo (ver `urlEspejoPermitida`).
  'downloadarchive.documentfoundation.org',
  'download.documentfoundation.org',
  // Imagen a texto, texto a voz y voz a texto (G2d). Son hosts COMPARTIDOS por muchos dueños: solo
  // valen las rutas de `RUTAS_ACOTADAS` (datos de idioma de Tesseract en npm; modelos de
  // whisper.cpp en Hugging Face, que redirige a su CDN: ver `urlEspejoPermitida`). El programa de
  // voz y sus voces (sherpa-onnx) salen de GitHub Releases, ya permitido arriba.
  'registry.npmjs.org',
  'huggingface.co',
  // Programas de Linux y macOS (conda-forge): solo ese canal (ver RUTAS_ACOTADAS).
  'conda.anaconda.org',
];

/**
 * Índices de versiones (catálogo en vivo). `downloads.php.net` está porque `windows.php.net`
 * redirige ahí su `releases.json`. Los sondeos `HEAD` (MySQL, PostgreSQL) también van contra esta
 * lista.
 */
export const HOSTS_INDICE: readonly string[] = [
  // Índice de conda-forge (programas de Linux y macOS).
  'api.anaconda.org',
  'windows.php.net',
  'downloads.php.net',
  'nodejs.org',
  'api.nuget.org',
  'getcomposer.org',
  'api.github.com',
  // MySQL: sin índice; sondeo `HEAD` en el CDN y la página de descargas (MD5) si responde.
  'dev.mysql.com',
  'cdn.mysql.com',
  // MariaDB: REST de versiones y sumas del archivo.
  'downloads.mariadb.org',
  'archive.mariadb.org',
  'hasky.mariadb.org',
  // PostgreSQL: versions.json y sondeo `HEAD` de los binarios de EDB.
  'www.postgresql.org',
  'get.enterprisedb.com',
  'downloads.mongodb.org',
  'nginx.org',
  // Java (Temurin), .NET, Go y Rust: índices y sumas.
  'api.adoptium.net',
  'builds.dotnet.microsoft.com',
  'go.dev',
  'static.rust-lang.org',
  // Zig: index.json; Dart: listado JSON del bucket y sumas (solo las rutas de `RUTAS_ACOTADAS`).
  'ziglang.org',
  'storage.googleapis.com',
  // ngrok: archivo oficial de descargas con el SHA-256 de cada versión (lo cita su FAQ).
  'dl.equinox.io',
];

/**
 * Hosts compartidos por muchos dueños (un bucket cualquiera de Google Cloud Storage cuelga del
 * mismo host): además del host se exige que la ruta empiece por uno de estos prefijos. Se aplica
 * a cada salto de una redirección.
 */
export const RUTAS_ACOTADAS: Readonly<Record<string, readonly string[]>> = {
  'storage.googleapis.com': [
    '/dart-archive/channels/stable/release/',
    '/storage/v1/b/dart-archive/o',
  ],
  // ngrok: solo su archivo de descargas y sus zips (el host es de Equinox, que sirve a otras apps).
  'dl.equinox.io': ['/ngrok/ngrok-v3/stable/archive'],
  'bin.equinox.io': ['/a/'],
  // GitHub sirve aquí el código de cualquier repositorio: solo el de pgvector, por etiqueta.
  'codeload.github.com': ['/pgvector/pgvector/zip/refs/tags/'],
  // Datos de idioma de Tesseract (paquetes `@tesseract.js-data/*`, SHA-512 del registro fijado).
  'registry.npmjs.org': ['/@tesseract.js-data/'],
  'conda.anaconda.org': ['/conda-forge/'],
  'api.anaconda.org': ['/package/conda-forge/'],
  // Solo el repositorio de modelos de whisper.cpp, por revisión (`resolve/<commit>/…`) y no por rama.
  'huggingface.co': ['/ggerganov/whisper.cpp/resolve/'],
};

/**
 * Hosts compartidos en los que, además, el NOMBRE del archivo (último tramo de la ruta) debe tener
 * una forma exacta: en `bin.equinox.io` solo el archivo de ngrok de cada sistema.
 */
export const NOMBRES_ACOTADOS: Readonly<Record<string, RegExp>> = {
  'bin.equinox.io':
    /^ngrok-v3-\d{1,3}\.\d{1,3}\.\d{1,3}-(?:windows-amd64\.zip|linux-(?:amd64|arm64)\.tar\.gz|darwin-(?:amd64|arm64)\.zip)$/,
  // Datos de idioma de Tesseract: `<idioma>-<versión>.tgz`.
  'registry.npmjs.org': /^[a-z]{3}-\d{1,3}\.\d{1,3}\.\d{1,3}\.tgz$/,
  // Modelos ggml de whisper.cpp.
  'huggingface.co': /^ggml-(?:tiny|base|small|medium-q5_0|large-v3-turbo(?:-q5_0)?)\.bin$/,
};

/** Con `/` final, prefijo; sin él, la ruta exacta o una subruta (`/o` y `/o/…`, nunca `/otro`). */
function rutaDentro(ruta: string, prefijo: string): boolean {
  return prefijo.endsWith('/')
    ? ruta.startsWith(prefijo)
    : ruta === prefijo || ruta.startsWith(`${prefijo}/`);
}

function nombreAcotadoValido(u: URL): boolean {
  const patron = Object.hasOwn(NOMBRES_ACOTADOS, u.hostname)
    ? NOMBRES_ACOTADOS[u.hostname]
    : undefined;
  return patron === undefined || patron.test(u.pathname.slice(u.pathname.lastIndexOf('/') + 1));
}

function urlEn(texto: string, hosts: readonly string[]): boolean {
  try {
    const u = new URL(texto);
    const prefijos = Object.hasOwn(RUTAS_ACOTADAS, u.hostname)
      ? RUTAS_ACOTADAS[u.hostname]
      : undefined;
    // En un host compartido, nada de barras codificadas ni parámetros de ruta (`;`).
    if (prefijos !== undefined && /%2f|%5c|;/i.test(u.pathname)) return false;
    return (
      u.protocol === 'https:' &&
      hosts.includes(u.hostname) &&
      u.username === '' &&
      u.password === '' &&
      u.port === '' &&
      (prefijos === undefined || prefijos.some((p) => rutaDentro(u.pathname, p))) &&
      nombreAcotadoValido(u)
    );
  } catch {
    return false;
  }
}

/** URL https de un host de descarga permitido. */
export function urlOficial(texto: string): boolean {
  return urlEn(texto, HOSTS_PERMITIDOS);
}

/**
 * Salto de una redirección hacia un ESPEJO. Solo lo usan las descargas con `espejos: true`, que
 * traen una huella SHA-256 fijada en el código (el espejo no puede cambiar lo que se instala:
 * si el contenido no coincide, no se instala). Aun así se exige https, un nombre de host (ni IP,
 * ni `localhost`, ni nombres internos), sin usuario ni contraseña y sin puerto.
 */
export function urlEspejoPermitida(texto: string): boolean {
  try {
    const u = new URL(texto);
    const h = u.hostname.toLowerCase();
    return (
      u.protocol === 'https:' &&
      u.username === '' &&
      u.password === '' &&
      u.port === '' &&
      /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(h) &&
      !/^\d+(\.\d+)*$/.test(h) &&
      !/\.(local|localhost|internal|lan|home|corp|test|invalid)$/.test(h) &&
      h !== 'localhost'
    );
  } catch {
    return false;
  }
}

/** URL https de un host de índice permitido. */
export function urlIndice(texto: string): boolean {
  return urlEn(texto, HOSTS_INDICE);
}

/** Clave de carpeta: "8.4", "1.28.0", "2026.10.1"… nunca separadores ni "..". */
export const CLAVE_VALIDA = /^\d+\.\d+(\.[\w.-]+)?$/;

export function claveValida(c: unknown): c is string {
  return typeof c === 'string' && CLAVE_VALIDA.test(c) && !c.includes('..');
}

/** Rama de un servicio: "22" (Node), "8.4" (PHP), "3.13" (Python). */
export const RAMA_VALIDA = /^\d{1,4}(\.\d{1,4})?$/;

/** Ruta relativa sin unidad, raíz ni "..". */
export function rutaRelativaSegura(r: unknown): r is string {
  if (typeof r !== 'string' || r === '' || r.includes('\0')) return false;
  if (/^([a-zA-Z]:|[\\/])/.test(r)) return false;
  return !r.split(/[\\/]/).some((p) => p === '..' || p === '');
}

/** Orden de versiones de mayor a menor por sus números ("8.10.3" > "8.8.3"; previas al final). */
export function compararVersionesDesc(a: string, b: string): number {
  const partes = (v: string): number[] =>
    v
      .split(/[.-]/)
      .map((x) => (/^\d+$/.test(x) ? Number(x) : -1))
      .slice(0, 6);
  const pa = partes(a);
  const pb = partes(b);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    // Sin componente cuenta como estable: "1.2.0" va antes que "1.2.0-rc1".
    const x = pa[i] ?? Number.MAX_SAFE_INTEGER;
    const y = pb[i] ?? Number.MAX_SAFE_INTEGER;
    if (x !== y) return y - x;
  }
  return 0;
}
