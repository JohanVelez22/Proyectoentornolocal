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
export function etiquetaDe(version: string): string;
export function tituloDe(version: string, producto?: string): string;
export function armarNotas(o: {
  version: string;
  nombreInstalador: string;
  sha256: string;
}): string;
export function argumentosGh(o: {
  repo: string;
  version: string;
  archivoNotas: string;
  archivos: string[];
  producto?: string;
}): string[];
export function confirmacionEsperada(version: string, repo: string): string;
export function nombreDeRuta(r: string): string;
