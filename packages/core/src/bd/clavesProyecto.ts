import { createHash } from 'node:crypto';
import path from 'node:path';
import { leerVariablesEnv } from '../proyectos/detectar';
import { leerEnvAcotado } from './baseProyecto';
import { leerBaseDeclarada, valorWpConfig } from './relacionProyectos';

/**
 * Claves con las que los proyectos entran en `base`, tal como las declaran en su `.env` (con
 * `.env.local`) o en su `wp-config.php`. Sirven para una sola cosa: volver a crear, en una versión de
 * MySQL que ya no admite la huella antigua (`mysql_native_password`), la cuenta que el proyecto ya
 * usaba. No se muestran, no se guardan y no salen del núcleo; solo se usa la que coincide con la
 * huella del servidor de origen (`coincideNativa`).
 */
export async function clavesDeProyectos(
  sitios: readonly { carpeta: string }[],
  base: string,
): Promise<string[]> {
  const claves = new Set<string>();
  for (const s of sitios) {
    const declarada = await leerBaseDeclarada(s.carpeta).catch(() => null);
    if (!declarada || declarada.nombre !== base || declarada.motor === 'postgresql') continue;
    const anotar = (v: string | null | undefined): void => {
      if (v) claves.add(v);
    };
    for (const nombre of ['.env', '.env.local']) {
      const texto = await leerEnvAcotado(path.join(s.carpeta, nombre));
      if (texto === null) continue;
      const vars = leerVariablesEnv(texto);
      anotar(vars.get('DB_PASSWORD'));
      anotar(vars.get('DB_PASS'));
      anotar(vars.get('database.default.password'));
      try {
        const url = vars.get('DATABASE_URL');
        if (url) anotar(decodeURIComponent(new URL(url.trim()).password));
      } catch {
        // URL ilegible: no aporta ninguna clave.
      }
    }
    const wp = await leerEnvAcotado(path.join(s.carpeta, 'wp-config.php'));
    if (wp !== null) anotar(valorWpConfig(wp, 'DB_PASSWORD'));
  }
  return [...claves];
}

/** `CREATE USER … IDENTIFIED WITH 'mysql_native_password' AS …`, en texto o en hexadecimal. */
const NATIVA =
  /IDENTIFIED WITH ['"`]?mysql_native_password['"`]? AS (?:'(\*[0-9A-F]{40})'|0x([0-9A-F]{82}))/i;

/** Huella antigua (`*` y 40 cifras hexadecimales) de un `CREATE USER`, o null si usa otra. */
export function huellaNativa(crear: string | null): string | null {
  const m = NATIVA.exec(crear ?? '');
  if (!m) return null;
  const huella = m[1] ?? Buffer.from(m[2]!, 'hex').toString('latin1');
  return /^\*[0-9A-F]{40}$/i.test(huella) ? huella.toUpperCase() : null;
}

/** ¿`clave` es la de esa huella? `mysql_native_password` guarda SHA1(SHA1(clave)). */
export function coincideNativa(clave: string, huella: string): boolean {
  const una = createHash('sha1').update(clave, 'utf8').digest();
  return `*${createHash('sha1').update(una).digest('hex').toUpperCase()}` === huella;
}
