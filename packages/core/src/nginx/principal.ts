import { sistemaBinarios } from '../plataforma/sistema';
import { nombreUpstream } from './plantillas';

export function puertosPhp(version: string, trabajadores: number): number[] {
  const [mayor, menor] = version.split('.').map(Number);
  const base = 9000 + (mayor ?? 0) * 100 + (menor ?? 0) * 10;
  return Array.from({ length: trabajadores }, (_, i) => base + i);
}

const PAGINA_404 =
  '<!doctype html><html lang="es"><meta charset="utf-8"><title>Sitio no encontrado</title>' +
  '<body style="font-family:system-ui,sans-serif;margin:3em;color:#333">' +
  '<h1>Sitio no encontrado en WolfCore Dev</h1>' +
  '<p>Ningún sitio de WolfCore Dev responde a este nombre. Revise la dirección o el dominio del sitio.</p>' +
  '</body></html>';

/** Puerto del vhost interno de Adminer (solo 127.0.0.1). */
export const PUERTO_ADMINER = 8090;

/** Puerto del vhost interno de phpMyAdmin (solo 127.0.0.1). */
export const PUERTO_PHPMYADMIN = 8091;

const limpiar = (ruta: string): string => ruta.replace(/\\/g, '/').replace(/\/+$/, '');

/**
 * Lo común de los vhosts internos (Adminer y phpMyAdmin): sin registro de accesos (la URL de
 * entrada lleva un token), solo errores graves en el registro, y solo atienden un `Host` que sea
 * `127.0.0.1` o `localhost` con su puerto: cualquier otro (DNS rebinding desde una página web)
 * recibe 421 sin llegar a PHP.
 */
function guardiaInterna(puerto: number, logs: string): string[] {
  return [
    '        access_log off;',
    `        error_log "${logs}/nginx-error.log" crit;`,
    `        if ($http_host !~* "^(127\\.0\\.0\\.1|localhost):${puerto}$") { return 421; }`,
  ];
}

/** Solo index.php (y estáticos); lo demás, 404. Escucha únicamente en 127.0.0.1. */
function bloqueAdminer(a: { raiz: string; puertos: number[] }, logs: string): string[] {
  const raiz = limpiar(a.raiz);
  const php = [
    '            fastcgi_pass adminer_php;',
    '            include fastcgi_params;',
    `            fastcgi_param SCRIPT_FILENAME "${raiz}/index.php";`,
    '            fastcgi_param SCRIPT_NAME /index.php;',
  ];
  return [
    '    upstream adminer_php {',
    ...a.puertos.map((p) => `        server 127.0.0.1:${p};`),
    '    }',
    '    server {',
    `        listen 127.0.0.1:${PUERTO_ADMINER};`,
    '        server_name 127.0.0.1 localhost;',
    ...guardiaInterna(PUERTO_ADMINER, logs),
    `        root "${raiz}";`,
    '        index index.php;',
    '        location = / {',
    ...php,
    '        }',
    '        location = /index.php {',
    ...php,
    '        }',
    '        location ~* \\.(css|js|png|gif|ico|svg|woff2?)$ { try_files $uri =404; }',
    '        location / {',
    '            return 404;',
    '        }',
    '    }',
  ];
}

/**
 * phpMyAdmin: solo `index.php`, `url.php`, `js/messages.php` y el script de entrada ejecutan PHP; los
 * estáticos salen únicamente de `js/` y `themes/`. Nada más se sirve (ni `setup/`, `libraries/`,
 * `vendor/`, `config.inc.php`). Escucha únicamente en 127.0.0.1 y no registra los accesos.
 */
function bloquePhpMyAdmin(a: { raiz: string; puertos: number[] }, logs: string): string[] {
  const raiz = limpiar(a.raiz);
  const php = (archivo: string): string[] => [
    '            fastcgi_pass pma_php;',
    '            include fastcgi_params;',
    `            fastcgi_param SCRIPT_FILENAME "${raiz}/${archivo}";`,
    `            fastcgi_param SCRIPT_NAME /${archivo};`,
  ];
  const exacta = (ruta: string, archivo: string): string[] => [
    `        location = ${ruta} {`,
    ...php(archivo),
    '        }',
  ];
  return [
    '    upstream pma_php {',
    ...a.puertos.map((p) => `        server 127.0.0.1:${p};`),
    '    }',
    '    server {',
    `        listen 127.0.0.1:${PUERTO_PHPMYADMIN};`,
    '        server_name 127.0.0.1 localhost;',
    ...guardiaInterna(PUERTO_PHPMYADMIN, logs),
    `        root "${raiz}";`,
    '        index index.php;',
    ...exacta('/', 'index.php'),
    ...exacta('/index.php', 'index.php'),
    ...exacta('/url.php', 'url.php'),
    ...exacta('/js/messages.php', 'js/messages.php'),
    ...exacta('/wolfcore-signon.php', 'wolfcore-signon.php'),
    '        location = /favicon.ico { try_files $uri =404; }',
    '        location ~* ^/(js|themes)/.+\\.(css|js|map|png|gif|jpe?g|ico|svg|woff2?|ttf|eot)$ { try_files $uri =404; }',
    '        location / {',
    '            return 404;',
    '        }',
    '    }',
  ];
}

export function generarNginxPrincipal(o: {
  prefijo: string;
  sitesDir: string;
  phpUpstreams: { version: string; puertos: number[]; nombre?: string }[];
  logsDir: string;
  /** Puerto de escucha: el servidor por defecto atiende los Host desconocidos. */
  puerto: number;
  /** También escucha por HTTPS con el certificado de localhost (solo si el HTTPS es usable). */
  https?: { puerto: number; crt: string; key: string };
  /** macOS: puertos por debajo del 1024 que hay que abrir en todas las direcciones (ver tipos). */
  enTodas?: boolean;
  /** De qué sistema es el programa de Nginx (el del equipo si no se dice). */
  sistema?: NodeJS.Platform;
  /** Carpeta de los vhosts auxiliares (túneles, red local); sin ella no se incluye ninguno. */
  extrasDir?: string;
  /** Vhost interno de Adminer: carpeta con index.php y puertos del PHP que lo atiende. */
  adminer?: { raiz: string; puertos: number[] };
  /** Vhost interno de phpMyAdmin: carpeta instalada y puertos del PHP que lo atiende. */
  phpmyadmin?: { raiz: string; puertos: number[] };
}): string {
  const prefijo = limpiar(o.prefijo);
  const logs = limpiar(o.logsDir);
  const upstreams = o.phpUpstreams.flatMap((u) => [
    `    upstream ${u.nombre ?? nombreUpstream(u.version)} {`,
    ...u.puertos.map((p) => `        server 127.0.0.1:${p};`),
    '    }',
  ]);
  return (
    [
      'worker_processes 1;',
      // El Nginx de conda-forge para macOS se compiló dando por hecho un defecto antiguo del
      // sistema: cada espera con milisegundos falla («kevent() failed»), el proceso gasta un núcleo
      // entero y escribe miles de líneas por segundo en su registro. Con un reloj fijo no usa esas
      // esperas.
      ...((o.sistema ?? sistemaBinarios()) === 'darwin' ? ['timer_resolution 100ms;'] : []),
      `error_log "${logs}/nginx-error.log";`,
      `pid "${logs}/nginx.pid";`,
      '',
      'events {',
      '    worker_connections 1024;',
      '}',
      '',
      'http {',
      '    include mime.types;',
      '    default_type application/octet-stream;',
      '    sendfile on;',
      '    keepalive_timeout 65;',
      '    client_max_body_size 64m;',
      // Con el valor por defecto (32 en muchos equipos) un dominio de ~22 letras o más, como
      // wolfcore-diamantes.test, hace fallar `nginx -t` (could not build server_names_hash).
      '    server_names_hash_bucket_size 128;',
      `    client_body_temp_path "${prefijo}/temp/client_body";`,
      `    proxy_temp_path "${prefijo}/temp/proxy";`,
      `    fastcgi_temp_path "${prefijo}/temp/fastcgi";`,
      `    uwsgi_temp_path "${prefijo}/temp/uwsgi";`,
      `    scgi_temp_path "${prefijo}/temp/scgi";`,
      ...upstreams,
      // Host desconocido (un túnel mal dirigido o un dominio mal escrito): 404 propio en vez
      // de servir el primer sitio que encuentre nginx.
      '    server {',
      `        listen 127.0.0.1:${o.puerto} default_server;`,
      ...(o.https
        ? [
            `        listen 127.0.0.1:${o.https.puerto} ssl default_server;`,
            `        ssl_certificate "${limpiar(o.https.crt)}";`,
            `        ssl_certificate_key "${limpiar(o.https.key)}";`,
          ]
        : []),
      '        server_name _;',
      '        charset utf-8;',
      '        default_type text/html;',
      `        return 404 '${PAGINA_404}';`,
      '    }',
      // Lo que llegue por otra dirección que no sea 127.0.0.1 se corta sin responder.
      ...(o.enTodas && o.puerto < 1024
        ? [
            '    server {',
            `        listen ${o.puerto} default_server;`,
            '        server_name _;',
            '        return 444;',
            '    }',
          ]
        : []),
      ...(o.enTodas && o.https && o.https.puerto < 1024
        ? [
            '    server {',
            `        listen ${o.https.puerto} ssl default_server;`,
            '        server_name _;',
            '        ssl_reject_handshake on;',
            '        return 444;',
            '    }',
          ]
        : []),
      ...(o.adminer ? bloqueAdminer(o.adminer, logs) : []),
      ...(o.phpmyadmin ? bloquePhpMyAdmin(o.phpmyadmin, logs) : []),
      `    include "${limpiar(o.sitesDir)}/*.conf";`,
      ...(o.extrasDir ? [`    include "${limpiar(o.extrasDir)}/*.conf";`] : []),
      '}',
    ].join('\n') + '\n'
  );
}
