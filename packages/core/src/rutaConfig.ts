import { ErrorWolf } from './errores';

/**
 * «Ruta apta para configuración»: una ruta que se va a escribir entre comillas en la configuración
 * de un servidor web (Nginx, Apache) no puede llevar caracteres que ahí dejan de ser texto: `$`
 * (variables), `"` (cierra el valor), `;`, `{` y `}` (terminan o abren directivas) ni caracteres de
 * control (saltos de línea incluidos). Una sola regla para sitios, proyectos nuevos, importaciones
 * y la carpeta de datos.
 */
// eslint-disable-next-line no-control-regex
const NO_APTO = /[$";{}\x00-\x1f\x7f]/;

/** El primer carácter no apto de la ruta (`control` si no es imprimible), o null si es apta. */
export function caracterNoAptoParaConfig(ruta: string): string | null {
  const m = NO_APTO.exec(ruta);
  if (!m) return null;
  const c = m[0];
  return c.charCodeAt(0) < 0x20 || c.charCodeAt(0) === 0x7f ? 'control' : c;
}

export function esRutaAptaParaConfig(ruta: string): boolean {
  return caracterNoAptoParaConfig(ruta) === null;
}

/** Lanza `sitios.carpeta_no_apta` (con el carácter) si la ruta no es apta. */
export function exigirRutaAptaParaConfig(ruta: string): void {
  const caracter = caracterNoAptoParaConfig(ruta);
  if (caracter === null) return;
  throw new ErrorWolf(
    'sitios.carpeta_no_apta',
    `La carpeta tiene un carácter (${caracter}) que los servidores web no admiten en una ruta. Use una carpeta sin $ " ; { }.`,
    { caracter },
  );
}
