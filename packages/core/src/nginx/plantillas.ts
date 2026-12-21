import { necesitaPoolPropio, nombreUpstreamSitio } from '../php/poolSitio';
import { puertoDelProxy, raizDeSitio, TIPOS_CON_PHP, usaApache, type Sitio } from '../tipos';
import { exigirRutaAptaParaConfig } from '../rutaConfig';
import { nombresServidor } from '../sitios/subdominios';

export interface OpcionesVhost {
  puertoNginx: number;
  rutasLogs: { acceso: string; error: string };
  /** Solo si el HTTPS es usable (CA creada, puerto libre o propio, certificado emitido). */
  https?: { puerto: number; crt: string; key: string };
  /** Puerto interno del Apache (G5b): los sitios con `servidorWeb: 'apache'` van hacia él. */
  puertoApache?: number;
}

/**
 * Redirige a HTTPS salvo en los túneles: Cloudflare entra por HTTP con Cf-Connecting-Ip (y
 * X-Forwarded-Proto https) y redirigirlo crearía un bucle.
 */
function redireccion(puertoHttps: number): string {
  const destino = puertoHttps === 443 ? '$host' : `$host:${puertoHttps}`;
  return (
    'set $pel_redir 1; if ($http_cf_connecting_ip) { set $pel_redir 0; } ' +
    'if ($http_x_forwarded_proto = "https") { set $pel_redir 0; } ' +
    `if ($pel_redir) { return 301 https://${destino}$request_uri; }`
  );
}

/**
 * Muchos proyectos escriben su dirección completa con `http://` (`base_url` de CodeIgniter, `APP_URL`,
 * WordPress). Abiertos con https, el navegador bloquea esos estilos y scripts y la página sale en
 * blanco y descolocada. Con esta cabecera los pide por https sin tocar el proyecto. Solo va en las
 * respuestas https: una cabecera vacía Nginx no la envía. Se suma a la CSP del proyecto, no la quita.
 */
const SUBIR_A_HTTPS = [
  'set $wc_subir ""; if ($https) { set $wc_subir upgrade-insecure-requests; }',
  'add_header Content-Security-Policy $wc_subir always;',
];

/** Nombre del upstream de una rama de PHP (`8.4` → `php84`): solo dígitos, venga lo que venga. */
export function nombreUpstream(version: string): string {
  return `php${version.replace(/[^0-9]/g, '')}`;
}

const barras = (ruta: string): string => ruta.replace(/\\/g, '/');
/** Una ruta que va entre comillas en el vhost: nunca con `$`, comillas, `;`, llaves ni saltos. */
const rutaApta = (ruta: string): string => {
  exigirRutaAptaParaConfig(ruta);
  return ruta;
};

/** Niega archivos y carpetas ocultos (.env, .git…) salvo .well-known. */
const OCULTOS = 'location ~* /\\.(?!well-known) { deny all; }';

function bloqueFastcgi(up: string): string[] {
  return [
    `    fastcgi_pass ${up};`,
    '    include fastcgi_params;',
    '    fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;',
  ];
}

function bloqueIndexPhp(up: string): string[] {
  return ['location = /index.php {', ...bloqueFastcgi(up), '}'];
}

/** Extensiones que nunca se sirven (respaldos, registros, configuración). */
const SENSIBLES =
  'location ~* \\.(sql|md|rst|lock|log|ini|sh|py|bak|old|dist|dump|backup)$ { deny all; }';

/** Lo único PHP que se ejecuta en Laravel, CodeIgniter 3 y 4 es index.php: el resto, 404. */
const SOLO_INDEX_PHP = 'location ~* \\.php$ { return 404; }';

/**
 * Denegaciones por tipo de proyecto (G5b, compartidas): las usa el vhost con PHP en Nginx y el
 * proxy hacia Apache, para que elegir Apache no quite ninguna. No incluyen lo que ejecuta PHP.
 */
export function denegacionesTipo(tipo: Sitio['tipo'], o: { apache?: boolean } = {}): string[] {
  switch (tipo) {
    case 'laravel':
      return [OCULTOS];
    case 'codeigniter3':
      return [
        ...['application', 'system', 'sql', 'docs', 'tests'].map(
          (d) => `location ^~ /${d}/ { deny all; }`,
        ),
        'location ~* /\\. { deny all; }',
        SENSIBLES,
        'location ~* (^|/)(composer|package)(-lock)?\\.json$ { deny all; }',
        // Con Apache detrás, vendor/ no se sirve entero (Nginx no puede filtrar lo que Apache
        // ejecutaría); con Nginx solo, sus estáticos sí (ver `bloqueCi3`).
        ...(o.apache ? ['location ^~ /vendor/ { deny all; }'] : []),
      ];
    case 'codeigniter4':
      return [OCULTOS, SENSIBLES];
    case 'wordpress':
      return [
        'location = /wp-config.php { deny all; }',
        'location = /xmlrpc.php { deny all; }',
        OCULTOS,
        'location ~* ^/wp-content/uploads/.*\\.(php\\d?|phtml|phar|phps)$ { deny all; }',
        'location ~* \\.(sql|log|ini|sh|bak|old|dist|dump|backup)$ { deny all; }',
      ];
    default:
      return [OCULTOS];
  }
}

/** ¿Solo index.php ejecuta PHP en este tipo? */
const soloIndexPhp = (tipo: Sitio['tipo']): boolean =>
  tipo === 'laravel' || tipo === 'codeigniter3' || tipo === 'codeigniter4';

function bloqueLaravel(up: string): string[] {
  return [
    'index index.php index.html;',
    'location / { try_files $uri $uri/ /index.php?$query_string; }',
    ...bloqueIndexPhp(up),
    SOLO_INDEX_PHP,
    ...denegacionesTipo('laravel'),
  ];
}

function bloqueCi3(up: string): string[] {
  return [
    'index index.php index.html;',
    ...denegacionesTipo('codeigniter3'),
    'location ^~ /vendor/ {',
    '    location ~* /\\. { deny all; }',
    '    location ~* \\.(php\\d?|phtml|phar|phps)$ { deny all; }',
    '    location ~* \\.(sql|md|rst|lock|log|ini|sh|py|bak|old|dist|dump|backup)$ { deny all; }',
    '    location ~* (^|/)(composer|package)(-lock)?\\.json$ { deny all; }',
    '    try_files $uri =404;',
    '}',
    'location / { try_files $uri $uri/ /index.php$is_args$query_string; }',
    ...bloqueIndexPhp(up),
    SOLO_INDEX_PHP,
  ];
}

/** CodeIgniter 4: raíz en public/ (app/ y writable/ quedan fuera), index.php como único PHP. */
function bloqueCi4(up: string): string[] {
  return [
    'index index.php index.html;',
    'location / { try_files $uri $uri/ /index.php$is_args$query_string; }',
    ...bloqueIndexPhp(up),
    ...denegacionesTipo('codeigniter4'),
    SOLO_INDEX_PHP,
  ];
}

/**
 * WordPress ejecuta muchos .php (wp-admin, wp-login…), así que se permite PHP en general salvo
 * wp-config.php, xmlrpc.php y cualquier PHP dentro de uploads.
 */
function bloqueWordpress(up: string): string[] {
  return [
    'index index.php index.html;',
    ...denegacionesTipo('wordpress'),
    'location / { try_files $uri $uri/ /index.php?$args; }',
    'location ~* \\.php$ {',
    '    try_files $uri =404;',
    ...bloqueFastcgi(up),
    '}',
  ];
}

/**
 * Cabeceras de reenvío (G5b, B2): nunca se pasa una cadena `X-Forwarded-For` ni un esquema
 * arbitrario. Nginx solo escucha en 127.0.0.1, así que lo que llega con estas cabeceras es un
 * agente local (túnel o red local); de él solo se acepta UNA IP bien formada y el paso a `https`.
 */
const REENVIO = [
  'set $wc_xff $remote_addr;',
  'if ($http_x_forwarded_for ~ "^([0-9A-Fa-f.:]{2,45})$") { set $wc_xff $1; }',
  'if ($http_cf_connecting_ip ~ "^([0-9A-Fa-f.:]{2,45})$") { set $wc_xff $1; }',
  'set $wc_proto $scheme;',
  'if ($http_x_forwarded_proto = "https") { set $wc_proto https; }',
];

const CABECERAS_PROXY = [
  '    proxy_set_header Host $host;',
  '    proxy_set_header X-Forwarded-For $wc_xff;',
  '    proxy_set_header X-Forwarded-Proto $wc_proto;',
];

function bloqueProxy(puerto: number): string[] {
  return [
    ...REENVIO,
    'location / {',
    `    proxy_pass http://127.0.0.1:${puerto};`,
    '    proxy_http_version 1.1;',
    '    proxy_set_header Upgrade $http_upgrade;',
    '    proxy_set_header Connection "upgrade";',
    ...CABECERAS_PROXY,
    '}',
  ];
}

/**
 * Sitio servido por Apache (G5b): Nginx pasa al Apache interno de 127.0.0.1 lo que el tipo de
 * proyecto permite (las mismas denegaciones que con Nginx solo, delante), con el Host original
 * (subdominios incluidos) y el esquema. En Laravel y CodeIgniter solo index.php llega como PHP.
 */
function bloqueApache(puerto: number, tipo: Sitio['tipo']): string[] {
  const proxy = [
    `    proxy_pass http://127.0.0.1:${puerto};`,
    '    proxy_http_version 1.1;',
    ...CABECERAS_PROXY,
    '    proxy_set_header X-Forwarded-Host $host;',
    '    proxy_read_timeout 300s;',
  ];
  return [
    ...denegacionesTipo(tipo, { apache: true }),
    ...REENVIO,
    ...(soloIndexPhp(tipo) ? ['location = /index.php {', ...proxy, '}', SOLO_INDEX_PHP] : []),
    'location / {',
    ...proxy,
    '}',
  ];
}

export function generarVhost(s: Sitio, o: OpcionesVhost): string {
  const necesitaPhp = TIPOS_CON_PHP.includes(s.tipo) && s.tipo !== 'personalizado';
  if (necesitaPhp && !s.php) throw new Error(`El sitio ${s.dominio} necesita una versión de PHP`);
  // Con ajustes propios o Xdebug, el sitio va a su propio pool; si no, al de la rama.
  const up = !s.php
    ? ''
    : necesitaPoolPropio(s)
      ? nombreUpstreamSitio(s.id)
      : nombreUpstream(s.php);

  let cuerpo: string[];
  if (usaApache(s) && o.puertoApache !== undefined) {
    cuerpo = bloqueApache(o.puertoApache, s.tipo);
  } else
    switch (s.tipo) {
      case 'laravel':
        cuerpo = bloqueLaravel(up);
        break;
      case 'codeigniter3':
        cuerpo = bloqueCi3(up);
        break;
      case 'codeigniter4':
        cuerpo = bloqueCi4(up);
        break;
      case 'wordpress':
        cuerpo = bloqueWordpress(up);
        break;
      case 'estatico':
        cuerpo = ['index index.html;', 'location / { try_files $uri $uri/ =404; }', OCULTOS];
        break;
      case 'proxy':
        if (s.puertoProxy === null)
          throw new Error(`El sitio ${s.dominio} necesita un puerto de proxy`);
        cuerpo = bloqueProxy(s.puertoProxy);
        break;
      case 'fastapi':
      case 'node':
      case 'rails':
      case 'springboot':
      case 'aspnet':
      case 'go':
      case 'rust':
      case 'bun':
      case 'deno': {
        const puerto = puertoDelProxy(s);
        if (puerto === null) {
          throw new Error(
            `El sitio ${s.dominio} necesita un puerto de proxy o un proceso con puerto`,
          );
        }
        cuerpo = bloqueProxy(puerto);
        break;
      }
      case 'personalizado':
        cuerpo = [
          // Con PHP, `/` abre index.php (sin esto Nginx solo prueba index.html y da 403). Si las
          // reglas propias ya dicen su `index`, no se repite.
          ...(s.php && !/(^|\n)\s*index\s/.test(s.reglasExtra)
            ? ['index index.php index.html;']
            : []),
          // Rutas propias (`/clientes/3`) al index.php, como hacen los .htaccess de estos
          // proyectos; si las reglas propias ya dicen qué hacer con `/`, mandan ellas.
          ...(s.php && !/(^|\n)\s*(location\s+(\^~\s+)?\/\s*\{|try_files\s)/.test(s.reglasExtra)
            ? ['location / { try_files $uri $uri/ /index.php?$query_string; }']
            : []),
          OCULTOS,
          ...(s.php ? ['location ~* \\.php$ {', ...bloqueFastcgi(up), '}'] : []),
        ];
        break;
    }

  const hosts = [`server_name ${nombresServidor(s).join(' ')};`];
  const resto = [
    'charset utf-8;',
    `root "${barras(rutaApta(raizDeSitio(s)))}";`,

    `access_log "${barras(o.rutasLogs.acceso)}";`,
    `error_log "${barras(o.rutasLogs.error)}";`,
  ];
  const extra = s.reglasExtra.trim() ? s.reglasExtra.replace(/\r\n/g, '\n').trim().split('\n') : [];
  const servidor = (escuchas: string[], previo: string[] = []): string =>
    [
      'server {',
      ...[...escuchas, ...hosts, ...resto, ...previo, ...extra, ...cuerpo].map((l) => `    ${l}`),
      '}',
    ].join('\n') + '\n';

  const http = [`listen 127.0.0.1:${o.puertoNginx};`];
  const https = o.https && s.https ? o.https : null;
  if (!https) return servidor(http);
  const ssl = [
    `listen 127.0.0.1:${https.puerto} ssl;`,
    'http2 on;',
    `ssl_certificate "${barras(https.crt)}";`,
    `ssl_certificate_key "${barras(https.key)}";`,
  ];
  // El ascenso conserva el puerto: solo sirve con los de siempre (80 y 443).
  const subir = o.puertoNginx === 80 && https.puerto === 443 ? SUBIR_A_HTTPS : [];
  if (!s.redirigirHttps) return servidor([...http, ...ssl], subir);
  // Dos servidores: el HTTP redirige (salvo túnel) y el HTTPS nunca, para no crear un bucle.
  return servidor(http, [redireccion(https.puerto)]) + '\n' + servidor(ssl, subir);
}
