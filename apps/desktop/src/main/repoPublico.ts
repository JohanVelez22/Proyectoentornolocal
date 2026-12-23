/**
 * Repositorio PÚBLICO de instaladores de WolfCore Dev (solo ejecutables, sin código): de ahí lee el
 * actualizador las versiones y ahí abre el usuario la lista de errores y peticiones. El código vive en
 * otro repositorio, privado, que la app no nombra en ningún sitio.
 *
 * ÚNICA fuente: el feed del actualizador, la validación de URLs de descarga, la descarga de
 * `latest.yml.sig`, la página de versiones, la de incidencias y el `publish` de
 * `electron-builder.yml` salen de esta constante (una prueba lo vigila). Para cambiar el nombre del
 * repositorio, cámbielo aquí y en `electron-builder.yml` (la prueba avisa si no coinciden).
 */
export const REPO_PUBLICO_RELEASES = {
  owner: 'lacuevadezenpas',
  repo: 'WolfCore-Dev',
} as const;

const BASE = `https://github.com/${REPO_PUBLICO_RELEASES.owner}/${REPO_PUBLICO_RELEASES.repo}`;

/** Página de las versiones: lo único que se abre en el navegador mientras no haya clave. */
export const URL_RELEASES = `${BASE}/releases`;

/** «Reportar un problema o pedir una función»: elige entre las plantillas del repositorio público. */
export const URL_ISSUES_NUEVO = `${BASE}/issues/new/choose`;

/** Ruta (en github.com) de las descargas de las releases del repositorio público. */
export const PREFIJO_DESCARGAS = `/${REPO_PUBLICO_RELEASES.owner}/${REPO_PUBLICO_RELEASES.repo}/releases/download/`;

/** Carpeta de descargas de una versión (`latest.yml`, `latest.yml.sig` e instalador). */
export const urlDescargaVersion = (version: string): string =>
  `${BASE}/releases/download/v${version}`;
