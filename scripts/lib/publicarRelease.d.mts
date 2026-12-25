export function versionValida(v: unknown): boolean;
export function repoValido(repo: unknown): boolean;
export function repoDePublish(ymlTexto: string): string | null;
export function clavePublicaEmbebida(tsTexto: string): string | null;
export function firmaCoincide(
  datos: Buffer | Uint8Array,
  firmaBase64: string,
  publicaBase64: string,
): boolean;
export interface ArchivoRelease {
  tipo: 'instalador' | 'blockmap' | 'latest' | 'firma';
  locales: string[];
  remoto: string;
}
export function listaArchivos(o: {
  version: string;
  nombreRemoto: string;
  productName: string;
}): ArchivoRelease[];
/** Artefactos de unix.yml con los instaladores de Linux y macOS. */
export const ARTEFACTOS_UNIX: { nombre: string; indice: string; sistema: string }[];
export function esInstaladorUnix(nombre: string, version: string): boolean;
export function unirIndices(primero: string, segundo: string): string;
export function etiquetaDe(version: string): string;
export function tituloDe(version: string, producto?: string): string;
export function armarNotas(o: {
  version: string;
  nombreInstalador: string;
  sha256: string;
  /** Sección del CHANGELOG de esa versión (Markdown). */
  cambios?: string | null;
  /** Instaladores de Linux y macOS, con su huella. */
  otros?: { sistema: string; nombre: string; sha256: string }[];
}): string;
export function argumentosGh(o: {
  repo: string;
  version: string;
  archivoNotas: string;
  archivos: string[];
  producto?: string;
}): string[];
export function argumentosReemplazo(o: {
  repo: string;
  version: string;
  archivoNotas: string;
  archivos: string[];
  producto?: string;
}): { subir: string[]; notas: string[] };
export function confirmacionEsperada(version: string, repo: string, reemplazar?: boolean): string;
export function nombreDeRuta(r: string): string;
export interface EntradaYml {
  url: string;
  sha512: string;
  size: number;
}
export function entradasDeYml(ymlTexto: string): EntradaYml[];
export function huellaCoincide(
  entrada: EntradaYml | undefined,
  archivo: { sha512: string; size: number },
): boolean;
export function instaladoresABorrar(
  nombres: string[],
  datos: { version: string; nombreRemoto: string; productName: string },
): string[];
export function entornoSinClave(
  env: Record<string, string | undefined>,
): Record<string, string | undefined>;
export function entornoDeGh(
  env: Record<string, string | undefined>,
): Record<string, string | undefined>;
