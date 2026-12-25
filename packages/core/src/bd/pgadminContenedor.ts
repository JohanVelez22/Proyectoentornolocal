/**
 * pgAdmin 4 en un contenedor de ESTE equipo (Linux y macOS, 1.0.1), para cuando no está el pgAdmin
 * del sistema pero sí hay Docker o Podman. Imagen OFICIAL `dpage/pgadmin4` fijada por huella (una
 * sola referencia multi-arquitectura: amd64 y arm64). El contenedor:
 * - publica SOLO en 127.0.0.1 (nunca 0.0.0.0);
 * - recibe las credenciales iniciales por un FICHERO DE ENTORNO con permisos restringidos que
 *   escribe el proceso principal, NUNCA por `-e` en la línea de órdenes (la vería `ps`) ni en los
 *   registros del motor;
 * - guarda su configuración en un volumen propio;
 * - se detiene con un botón.
 * La contraseña inicial la genera WolfCore al azar y se la muestra al usuario en su propia interfaz
 * (no es una fuga: es el dueño del equipo quien necesita entrar); nunca viaja por la red ni a logs.
 */

/** Imagen oficial fijada por huella (pgAdmin 4 9.20.0; amd64 y arm64 en la misma referencia). */
export const IMAGEN_PGADMIN =
  'docker.io/dpage/pgadmin4@sha256:be5b963a2c81bef2aef121e88d0258842b9594f096d83eb95ab6b11f071e1077';

/** Versión de la imagen fijada arriba, para mostrarla en la interfaz. */
export const VERSION_PGADMIN = '9.20.0';

/** Nombre del contenedor y de su volumen (uno solo por equipo). */
export const NOMBRE_PGADMIN = 'wolfcore-pgadmin';

/** Puerto en el que pgAdmin escucha DENTRO del contenedor. */
export const PUERTO_INTERNO_PGADMIN = 80;

/** Correo de la cuenta inicial (no es secreto; la contraseña sí). */
export const CORREO_PGADMIN = 'admin@wolfcore.local';

/**
 * Contenido del fichero `--env-file` con las credenciales iniciales, una línea `CLAVE=valor` sin
 * comillas (docker/podman las tomarían literales). Rechaza saltos de línea en los valores: el
 * fichero es de líneas, un salto inyectaría otra variable.
 */
export function contenidoEnvPgAdmin(correo: string, clave: string): string {
  if (/[\r\n]/.test(correo) || /[\r\n]/.test(clave)) {
    throw new Error('Las credenciales de pgAdmin no pueden tener saltos de línea.');
  }
  return (
    [
      `PGADMIN_DEFAULT_EMAIL=${correo}`,
      `PGADMIN_DEFAULT_PASSWORD=${clave}`,
      // Contenedor local de un solo usuario: sin aviso de actualizaciones ni correo saliente.
      'PGADMIN_CONFIG_UPGRADE_CHECK_ENABLED=False',
      'PGADMIN_DISABLE_POSTFIX=True',
    ].join('\n') + '\n'
  );
}

/** Etiqueta del contenedor con su puerto, para cuando usa la red del equipo y no publica ninguno. */
export const ETIQUETA_PUERTO_PGADMIN = 'dev.wolfcore.pgadmin.puerto';

/**
 * Cómo llega pgAdmin al PostgreSQL de este equipo, que solo escucha en 127.0.0.1. En Linux el
 * contenedor usa la red del equipo (desde una red propia, 127.0.0.1 sería el propio contenedor) y
 * escucha él también solo en 127.0.0.1. En macOS el motor corre en una máquina virtual y ofrece un
 * nombre que lleva al equipo.
 */
export function redPgAdmin(
  sistema: NodeJS.Platform,
  motor: 'docker' | 'podman',
): { redDelEquipo: boolean; host: string } {
  if (sistema === 'linux') return { redDelEquipo: true, host: '127.0.0.1' };
  return {
    redDelEquipo: false,
    host: motor === 'podman' ? 'host.containers.internal' : 'host.docker.internal',
  };
}

/**
 * Puerto de 127.0.0.1 con el que se publicó el puerto interno de pgAdmin, leído de las
 * publicaciones del contenedor (`127.0.0.1:5050->80/tcp`), o null si no está publicado en local.
 */
export function puertoPgAdminPublicado(puertos: readonly string[]): number | null {
  const re = new RegExp(`^127\\.0\\.0\\.1:(\\d{1,5})->${PUERTO_INTERNO_PGADMIN}/tcp$`);
  for (const p of puertos) {
    const m = p.trim().match(re);
    if (m) {
      const n = Number(m[1]);
      if (Number.isInteger(n) && n >= 1 && n <= 65535) return n;
    }
  }
  return null;
}
