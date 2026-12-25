/**
 * Lógica pura de `scripts/publicar-release.mjs` (lo ejecuta el USUARIO): validar la versión, leer el
 * repositorio público del `publish` de `electron-builder.yml`, armar la lista de archivos de la
 * release y los argumentos de `gh`. Nada de aquí ejecuta `gh`, compila ni toca la red.
 */
/* global Buffer */
import { createPublicKey, verify } from 'node:crypto';
import path from 'node:path';

/** Versión de una release: X.Y.Z, sin prerelease ni metadatos (el actualizador no los acepta). */
const RE_VERSION = /^\d{1,6}\.\d{1,6}\.\d{1,6}$/;
const RE_DUENO = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
const RE_REPO = /^[A-Za-z0-9._-]{1,100}$/;
/** Nombre de archivo de una release: sin carpetas, espacios ni caracteres raros. */
const RE_ARCHIVO = /^[A-Za-z0-9][A-Za-z0-9._-]{0,150}$/;

/** ¿Es una versión publicable? */
export function versionValida(v) {
  return typeof v === 'string' && RE_VERSION.test(v);
}

/** Repositorio `dueño/nombre` válido para `gh --repo`. */
export function repoValido(repo) {
  if (typeof repo !== 'string') return false;
  const [dueno, nombre, ...resto] = repo.split('/');
  return (
    resto.length === 0 &&
    RE_DUENO.test(dueno ?? '') &&
    RE_REPO.test(nombre ?? '') &&
    nombre !== '.' &&
    nombre !== '..'
  );
}

/**
 * Repositorio público (`dueño/nombre`) del bloque `publish:` de `electron-builder.yml` (texto).
 * Devuelve null si falta o no es de GitHub.
 */
export function repoDePublish(ymlTexto) {
  const m = /^publish:[ \t]*\r?\n((?:[ \t]+[^\r\n]*\r?\n?)*)/m.exec(ymlTexto);
  if (!m) return null;
  const campo = (c) => new RegExp(`^[ \\t]+${c}:[ \\t]*([^\\s#]+)[ \\t]*$`, 'm').exec(m[1])?.[1];
  if (campo('provider') !== 'github') return null;
  const repo = `${campo('owner') ?? ''}/${campo('repo') ?? ''}`;
  return repoValido(repo) ? repo : null;
}

/** Clave pública embebida (`claveFirma.ts`, texto): la clave en base64 o null si no está configurada. */
export function clavePublicaEmbebida(tsTexto) {
  const m = /CLAVE_PUBLICA_RELEASES\s*(?::[^=]+)?=\s*(['"`])([^'"`]*)\1/.exec(tsTexto);
  const v = m?.[2] ?? '';
  return /^[A-Za-z0-9+/]{43}=$/.test(v) ? v : null;
}

const PREFIJO_SPKI = Buffer.from('302a300506032b6570032100', 'hex');

/** ¿Es `firmaBase64` una firma Ed25519 válida de `datos` con la pública cruda (base64)? */
export function firmaCoincide(datos, firmaBase64, publicaBase64) {
  try {
    const cruda = Buffer.from(publicaBase64, 'base64');
    if (cruda.length !== 32) return false;
    const clave = createPublicKey({
      key: Buffer.concat([PREFIJO_SPKI, cruda]),
      format: 'der',
      type: 'spki',
    });
    return verify(null, datos, clave, Buffer.from(firmaBase64.trim(), 'base64'));
  } catch {
    return false;
  }
}

/**
 * Archivos que se suben. `nombreRemoto` es el instalador tal como lo nombra `latest.yml` (con
 * guiones: electron-updater lo busca así); en disco electron-builder lo deja con espacios
 * (`<productName> Setup <versión>.exe`), por eso `locales` da los nombres posibles en disco.
 * `remoto` es el nombre con el que se sube cada archivo.
 */
export function listaArchivos({ version, nombreRemoto, productName }) {
  if (!versionValida(version)) throw new Error('Versión no válida.');
  if (!RE_ARCHIVO.test(nombreRemoto) || !nombreRemoto.endsWith('.exe')) {
    throw new Error('El instalador de latest.yml tiene un nombre no válido.');
  }
  const enDisco = `${productName} Setup ${version}.exe`;
  return [
    { tipo: 'instalador', locales: [nombreRemoto, enDisco], remoto: nombreRemoto },
    {
      tipo: 'blockmap',
      locales: [`${nombreRemoto}.blockmap`, `${enDisco}.blockmap`],
      remoto: `${nombreRemoto}.blockmap`,
    },
    { tipo: 'latest', locales: ['latest.yml'], remoto: 'latest.yml' },
    { tipo: 'firma', locales: ['latest.yml.sig'], remoto: 'latest.yml.sig' },
  ];
}

/** Artefactos del trabajo «instalador» de unix.yml: uno por sistema y arquitectura. */
export const ARTEFACTOS_UNIX = [
  { nombre: 'instalador-linux-x64', indice: 'latest-linux.yml', sistema: 'Linux (x64)' },
  { nombre: 'instalador-linux-arm64', indice: 'latest-linux-arm64.yml', sistema: 'Linux (ARM)' },
  { nombre: 'instalador-mac-arm64', indice: 'latest-mac.yml', sistema: 'macOS (chip de Apple)' },
  { nombre: 'instalador-mac-x64', indice: 'latest-mac.yml', sistema: 'macOS (Intel)' },
];

const RE_UNIX = /^WolfCore-Dev-\d+\.\d+\.\d+-(mac-)?[a-z0-9_]{3,8}\.(AppImage|deb|rpm|dmg)$/;

/** Instalador de Linux o macOS con un nombre de los nuestros (y no otro archivo del artefacto). */
export const esInstaladorUnix = (n, version) =>
  RE_UNIX.test(n) && n.startsWith(`WolfCore-Dev-${version}-`);

/**
 * Un solo `latest-mac.yml` con los archivos de los dos (cada arquitectura se empaqueta en su propio
 * equipo). `path` y `sha512` sueltos quedan los del primero.
 */
export function unirIndices(primero, segundo) {
  const lineas = (t) => String(t).replace(/\r\n/g, '\n').split('\n');
  const a = lineas(primero);
  const b = lineas(segundo);
  const bloque = (l) => {
    const i = l.findIndex((x) => /^files:\s*$/.test(x));
    if (i < 0) throw new Error('El índice no trae «files».');
    let j = i + 1;
    while (j < l.length && /^\s+\S/.test(l[j])) j++;
    return [i + 1, j];
  };
  const [, finA] = bloque(a);
  const [iniB, finB] = bloque(b);
  const version = (l) => l.find((x) => x.startsWith('version:'))?.trim();
  if (version(a) !== version(b)) throw new Error('Los índices son de versiones distintas.');
  return [...a.slice(0, finA), ...b.slice(iniB, finB), ...a.slice(finA)].join('\n');
}

/** Etiqueta y título de la release. */
export const etiquetaDe = (version) => `v${version}`;
export const tituloDe = (version, producto = 'WolfCore Dev') => `${producto} ${version}`;

/** Notas de la release (Markdown): instalador, huella SHA-256 y cómo verificarla. */
export function armarNotas({ version, nombreInstalador, sha256, cambios, otros = [] }) {
  if (!versionValida(version)) throw new Error('Versión no válida.');
  if (!/^[0-9a-f]{64}$/.test(sha256)) throw new Error('Huella SHA-256 no válida.');
  return [
    `## WolfCore Dev ${version}`,
    '',
    // Lo que cambió, tal como está en CHANGELOG.md: es lo que la app muestra al ofrecer la versión.
    ...(typeof cambios === 'string' && cambios.trim() !== '' ? [cambios.trim(), ''] : []),
    ...(otros.length
      ? [
          '| Sistema | Archivo |',
          '| --- | --- |',
          `| Windows 10 y 11 (x64) | \`${nombreInstalador}\` |`,
          ...otros.map((o) => `| ${o.sistema} | \`${o.nombre}\` |`),
        ]
      : [`Instalador para Windows: \`${nombreInstalador}\`.`]),
    '',
    '- Si ya tiene WolfCore Dev, la app le avisará sola de esta versión (Ajustes > Actualizaciones).',
    '- Windows puede mostrar SmartScreen («Windows protegió su PC»): elija «Más información» y «Ejecutar de todas formas».',
    ...(otros.length
      ? [
          '- Linux: en Debian y Ubuntu abra el `.deb`; en Fedora, el `.rpm`; en los demás, dé permiso de ejecución al `.AppImage` y ábralo.',
          '- macOS: arrastre la aplicación a Aplicaciones. La primera vez, como no está firmada por Apple, ábrala desde Ajustes del Sistema > Privacidad y seguridad > «Abrir igualmente».',
        ]
      : []),
    '',
    '### Verificar la descarga',
    '',
    otros.length ? 'Huellas SHA-256 de los instaladores:' : 'Huella SHA-256 del instalador:',
    '',
    '```',
    `${sha256}  ${nombreInstalador}`,
    ...otros.map((o) => `${o.sha256}  ${o.nombre}`),
    '```',
    '',
    `En PowerShell: \`Get-FileHash .\\${nombreInstalador} -Algorithm SHA256\``,
    '',
  ].join('\n');
}

/** Argumentos de `gh release create`. `archivos` son rutas locales (ya con el nombre final). */
export function argumentosGh({ repo, version, archivoNotas, archivos, producto }) {
  if (!repoValido(repo)) throw new Error('Repositorio no válido.');
  if (!versionValida(version)) throw new Error('Versión no válida.');
  if (!Array.isArray(archivos) || archivos.length === 0) throw new Error('Sin archivos que subir.');
  return [
    'release',
    'create',
    etiquetaDe(version),
    '--repo',
    repo,
    '--title',
    tituloDe(version, producto),
    '--notes-file',
    archivoNotas,
    ...archivos,
  ];
}

/**
 * Argumentos para REEMPLAZAR una release que ya existe (misma versión): primero `gh release upload
 * --clobber` con los archivos nuevos (mismos nombres, así que pisan a los de antes) y después
 * `gh release edit` con el título y las notas.
 */
export function argumentosReemplazo({ repo, version, archivoNotas, archivos, producto }) {
  if (!repoValido(repo)) throw new Error('Repositorio no válido.');
  if (!versionValida(version)) throw new Error('Versión no válida.');
  if (!Array.isArray(archivos) || archivos.length === 0) throw new Error('Sin archivos que subir.');
  const etiqueta = etiquetaDe(version);
  return {
    subir: ['release', 'upload', etiqueta, '--repo', repo, '--clobber', ...archivos],
    notas: [
      'release',
      'edit',
      etiqueta,
      '--repo',
      repo,
      '--title',
      tituloDe(version, producto),
      '--notes-file',
      archivoNotas,
    ],
  };
}

/** Texto que el usuario debe escribir para confirmar la subida (o el reemplazo). */
export const confirmacionEsperada = (version, repo, reemplazar = false) =>
  `${reemplazar ? 'reemplazar' : 'publicar'} ${etiquetaDe(version)} en ${repo}`;

/** Nombre de archivo (sin carpetas) de una ruta de `latest.yml`. */
export const nombreDeRuta = (r) => path.posix.basename(String(r).replace(/\\/g, '/'));

/** Entradas `files` de `latest.yml` (texto): `{ url, sha512, size }`. Sin dependencias de YAML. */
export function entradasDeYml(ymlTexto) {
  const lineas = String(ymlTexto).split(/\r?\n/);
  const entradas = [];
  let actual = null;
  let dentro = false;
  for (const l of lineas) {
    if (/^files:\s*$/.test(l)) {
      dentro = true;
      continue;
    }
    if (!dentro) continue;
    if (/^\S/.test(l)) break; // otra clave de primer nivel: termina `files`
    const u = /^\s+-\s+url:\s*['"]?([^\s'"]+)['"]?\s*$/.exec(l);
    if (u) {
      actual = { url: u[1], sha512: '', size: NaN };
      entradas.push(actual);
      continue;
    }
    const h = /^\s+sha512:\s*['"]?([^\s'"]+)['"]?\s*$/.exec(l);
    if (h && actual) actual.sha512 = h[1];
    const t = /^\s+size:\s*(\d+)\s*$/.exec(l);
    if (t && actual) actual.size = Number(t[1]);
  }
  return entradas;
}

/** ¿El archivo (`{ sha512 base64, size }`) es el que describe la entrada de `latest.yml`? */
export function huellaCoincide(entrada, archivo) {
  return (
    !!entrada &&
    entrada.sha512 !== '' &&
    entrada.sha512 === archivo.sha512 &&
    entrada.size === archivo.size
  );
}

/**
 * Archivos de `release/` (nombres) que se borran antes de compilar: instalador y blockmap de ESA
 * versión, en ambos nombres posibles, para no subir uno viejo por error.
 */
export function instaladoresABorrar(nombres, datos) {
  const propios = new Set(
    listaArchivos(datos)
      .filter((a) => a.tipo === 'instalador' || a.tipo === 'blockmap')
      .flatMap((a) => a.locales),
  );
  return nombres.filter((n) => propios.has(n));
}

/** Copia del entorno SIN la clave privada: solo `firmar-release.mjs` la recibe. */
export function entornoSinClave(env) {
  const resto = { ...env };
  delete resto.WOLF_CLAVE_PRIVADA;
  return resto;
}

/**
 * Entorno para `gh`: resuelve los nombres con Go y no con Windows, que a veces no encuentra el
 * almacén de GitHub (`productionresults….blob.core.windows.net`). Respeta un `netdns` ya elegido.
 */
export function entornoDeGh(env) {
  const actual = env.GODEBUG ?? '';
  if (/(^|,)netdns=/.test(actual)) return { ...env };
  return { ...env, GODEBUG: actual ? `${actual},netdns=go` : 'netdns=go' };
}
