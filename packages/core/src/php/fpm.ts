import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Plataforma } from '../plataforma/tipos';
import { sistemaBinarios } from '../plataforma/sistema';
import type { Rutas } from '../rutas';

/** En Linux y macOS PHP atiende con `php-fpm`; en Windows, con `php-cgi`. */
export const usaPhpFpm = (): boolean => sistemaBinarios() !== 'win32';

export interface OpcionesArranquePhp {
  /** Id del proceso en el supervisor (da nombre a su archivo de php-fpm). */
  id: string;
  bin: string;
  ini: string;
  puerto: number;
}

/**
 * Configuración de php-fpm de un trabajador: solo escucha en 127.0.0.1, abre procesos cuando
 * llegan peticiones y los errores salen por la salida del proceso (los guarda el supervisor).
 */
export function contenidoFpm(puerto: number): string {
  return [
    '[global]',
    'error_log = /dev/stderr',
    'daemonize = no',
    '[www]',
    `listen = 127.0.0.1:${puerto}`,
    'listen.allowed_clients = 127.0.0.1',
    'pm = ondemand',
    'pm.max_children = 8',
    'pm.process_idle_timeout = 60s',
    'clear_env = no',
    'catch_workers_output = yes',
    'decorate_workers_output = no',
    // Los sitios admiten rutas `archivo.php/ruta`; el archivo lo decide Nginx.
    'security.limit_extensions = .php',
    '',
  ].join('\n');
}

/** Programa y argumentos con los que se enciende un trabajador de PHP en este sistema. */
export async function arranquePhp(
  rutas: Rutas,
  plataforma: Pick<Plataforma, 'ejecutable'>,
  o: OpcionesArranquePhp,
): Promise<{ comando: string; args: string[]; env: Record<string, string> }> {
  if (!usaPhpFpm()) {
    return {
      comando: path.join(o.bin, plataforma.ejecutable('php-cgi')),
      args: ['-c', o.ini, '-b', `127.0.0.1:${o.puerto}`],
      env: { PHP_FCGI_MAX_REQUESTS: '0' },
    };
  }
  const conf = path.join(rutas.base, 'etc', 'php-fpm', `${o.id}.conf`);
  await mkdir(path.dirname(conf), { recursive: true });
  await writeFile(conf, contenidoFpm(o.puerto), 'utf8');
  return {
    comando: path.join(o.bin, 'php-fpm'),
    args: ['-F', '-y', conf, '-c', o.ini, '-p', o.bin],
    env: {},
  };
}
