import { nombreUpstream } from '../nginx/plantillas';
import { necesitaPoolPropio, nombreUpstreamSitio } from '../php/poolSitio';
import { nombresServidor } from '../sitios/subdominios';
import { exigirRutaAptaParaConfig } from '../rutaConfig';
import { raizDeSitio, TIPOS_CON_PHP, usaApache, type Sitio } from '../tipos';

/**
 * Configuración del Apache interno (G5b). Diseño:
 *
 * - Apache escucha SOLO en `127.0.0.1:<puerto interno>`; Nginx sigue en 80/443 con TLS, dominios,
 *   subdominios y registros de acceso, y hace de proxy hacia aquí para los sitios marcados como
 *   Apache. Así el certificado de la CA local, el archivo hosts y el arranque bajo demanda no cambian.
 * - Un `VirtualHost` por sitio con `AllowOverride All` solo en la raíz de ese sitio: sus
 *   `.htaccess` funcionan; fuera de ellas, `Require all denied` y `AllowOverride None`.
 * - PHP por `mod_proxy_fcgi` hacia el php-cgi de la rama del sitio (o su pool propio), con
 *   `ProxyFCGIBackendType GENERIC` (php-cgi no es php-fpm) y solo si el archivo existe.
 * - Módulos mínimos y `ServerTokens Prod`, sin firma, sin TRACE y sin listados de carpetas.
 */

/** Módulos que se cargan (los de `modules/` de Apache Lounge). Nada de mod_php, cgi ni status. */
export const MODULOS_APACHE = [
  'authz_core',
  'authz_host',
  'authz_user',
  'authn_core',
  'authn_file',
  'auth_basic',
  // Las reglas antiguas (`Order`, `Allow`, `Deny`) de muchos .htaccess de WordPress y plugins.
  'access_compat',
  'mime',
  'dir',
  'alias',
  'env',
  'setenvif',
  'log_config',
  'rewrite',
  'headers',
  'expires',
  'filter',
  'deflate',
  'remoteip',
  'proxy',
  'proxy_fcgi',
  'proxy_balancer',
  'slotmem_shm',
  'lbmethod_byrequests',
] as const;

export interface UpstreamApache {
  /** Nombre del balanceador (el mismo que el upstream de Nginx). */
  nombre: string;
  puertos: number[];
}

export interface OpcionesApache {
  /** Carpeta de Apache instalada (ServerRoot: `bin/`, `modules/`, `conf/mime.types`). */
  serverRoot: string;
  puerto: number;
  logsDir: string;
  sitios: readonly Sitio[];
  /** Upstreams de PHP disponibles (ramas y pools propios de los sitios). */
  upstreams: readonly UpstreamApache[];
}

const barras = (ruta: string): string => ruta.replace(/\\/g, '/').replace(/\/+$/, '');

/** Ruta para una directiva entre comillas: nada de comillas, saltos ni caracteres de control. */
function ruta(r: string): string {
  // Tampoco `$` (Apache expande `${VAR}`), `;` ni llaves: la misma regla que en Nginx.
  exigirRutaAptaParaConfig(r);
  return barras(r);
}

/** Nombres de servidor: letras, dígitos, puntos, guiones y el comodín inicial `*.` (nada más). */
const NOMBRE_VALIDO = /^(\*\.)?[a-z0-9](?:[a-z0-9.-]{0,251}[a-z0-9])?$/i;

/** Upstream de PHP del sitio (su pool propio o el de su rama), o null si no usa PHP. */
export function upstreamApacheDe(
  s: Sitio,
  upstreams: readonly UpstreamApache[],
): UpstreamApache | null {
  if (!s.php || !TIPOS_CON_PHP.includes(s.tipo)) return null;
  const nombre = necesitaPoolPropio(s) ? nombreUpstreamSitio(s.id) : nombreUpstream(s.php);
  return upstreams.find((u) => u.nombre === nombre && u.puertos.length > 0) ?? null;
}

function balanceador(u: UpstreamApache): string[] {
  return [
    `<Proxy "balancer://${u.nombre}">`,
    ...u.puertos.map((p) => `    BalancerMember "fcgi://127.0.0.1:${p}"`),
    // Solo los upstreams propios: `<Proxy "*">` niega todo lo demás (ver `generarApacheConf`).
    '    Require all granted',
    '</Proxy>',
  ];
}

/**
 * Lo que un `.htaccess` puede cambiar (G5b, B1): reescrituras, cabeceras, autenticación, `Order`/
 * `Deny` y unas pocas opciones; nunca `ExecCGI`, `Includes` ni nada fuera de estas clases.
 */
export const ALLOW_OVERRIDE =
  'AuthConfig FileInfo Indexes Limit Options=Indexes,FollowSymLinks,SymLinksIfOwnerMatch,MultiViews';

const denegar = (abre: string, cierra: string): string[] => [
  `    ${abre}`,
  '        Require all denied',
  `    ${cierra}`,
];

/** Extensiones de PHP (sin distinguir mayúsculas: Windows no las distingue). */
const EXT_PHP = '\\.(php\\d?|phtml|phar|phps)$';
const EXT_SENSIBLES = '\\.(sql|md|rst|lock|log|ini|sh|py|bak|old|dist|dump|backup)$';

/**
 * Segunda capa de las denegaciones por tipo (G5b, M1/M2): las mismas que pone Nginx delante,
 * repetidas en Apache y siempre con `(?i)` (en Windows `WP-CONFIG.PHP` es el mismo archivo).
 */
function denegacionesApache(s: Sitio): string[] {
  const res = [
    // Ocultos (.env, .git, .htaccess) nunca se sirven, salvo .well-known.
    ...denegar('<LocationMatch "(?i)/\\.(?!well-known)">', '</LocationMatch>'),
  ];
  switch (s.tipo) {
    case 'wordpress':
      res.push(
        ...denegar('<FilesMatch "(?i)^(wp-config\\.php|xmlrpc\\.php)$">', '</FilesMatch>'),
        ...denegar(
          '<FilesMatch "(?i)\\.(sql|log|ini|sh|bak|old|dist|dump|backup)$">',
          '</FilesMatch>',
        ),
        `    <Directory "${barras(s.carpeta)}/wp-content/uploads">`,
        `        <FilesMatch "(?i)${EXT_PHP}">`,
        '            Require all denied',
        '        </FilesMatch>',
        '    </Directory>',
      );
      break;
    case 'codeigniter3':
      res.push(
        ...denegar(
          '<LocationMatch "(?i)^/(application|system|sql|docs|tests|vendor)(/|$)">',
          '</LocationMatch>',
        ),
        ...denegar(`<FilesMatch "(?i)${EXT_SENSIBLES}">`, '</FilesMatch>'),
        ...denegar('<FilesMatch "(?i)^(composer|package)(-lock)?\\.json$">', '</FilesMatch>'),
      );
      break;
    case 'codeigniter4':
      res.push(...denegar(`<FilesMatch "(?i)${EXT_SENSIBLES}">`, '</FilesMatch>'));
      break;
    default:
      break;
  }
  if (s.tipo === 'laravel' || s.tipo === 'codeigniter3' || s.tipo === 'codeigniter4') {
    // Solo index.php ejecuta PHP (también tras la reescritura del .htaccess, que llega como /index.php).
    res.push(
      ...denegar(`<LocationMatch "(?i)^/(?!index\\.php(/|$)).*${EXT_PHP}">`, '</LocationMatch>'),
    );
  }
  return res;
}

/** El `VirtualHost` de un sitio (vacío si el sitio no se sirve con Apache). */
export function vhostApache(s: Sitio, o: Pick<OpcionesApache, 'puerto' | 'upstreams'>): string[] {
  if (!usaApache(s)) return [];
  const nombres = nombresServidor(s).filter((n) => NOMBRE_VALIDO.test(n));
  const [principal, ...alias] = nombres;
  if (!principal) return [];
  const raiz = ruta(raizDeSitio(s));
  ruta(s.carpeta);
  const up = upstreamApacheDe(s, o.upstreams);
  return [
    `# ${s.id}`,
    `<VirtualHost 127.0.0.1:${o.puerto}>`,
    `    ServerName ${principal}`,
    ...(alias.length > 0 ? [`    ServerAlias ${alias.join(' ')}`] : []),
    `    DocumentRoot "${raiz}"`,
    `    <Directory "${raiz}">`,
    '        Options -Indexes +FollowSymLinks',
    // Solo aquí: los .htaccess del proyecto mandan dentro de su raíz y en ningún otro sitio.
    `        AllowOverride ${ALLOW_OVERRIDE}`,
    '        Require all granted',
    '    </Directory>',
    ...denegacionesApache(s),
    ...(up
      ? [
          '    <FilesMatch "(?i)\\.php$">',
          '        <If "-f %{REQUEST_FILENAME}">',
          `            SetHandler "proxy:balancer://${up.nombre}"`,
          '        </If>',
          '    </FilesMatch>',
        ]
      : []),
    // Lo PHP que no va a PHP (otra extensión, o sin PHP disponible) nunca sale como texto.
    ...(up
      ? denegar('<FilesMatch "(?i)\\.(php\\d|phtml|phar|phps)$">', '</FilesMatch>')
      : denegar(`<FilesMatch "(?i)${EXT_PHP}">`, '</FilesMatch>')),
    '</VirtualHost>',
  ];
}

/** httpd.conf completo. Lanza si una ruta no se puede escribir sin riesgo en la configuración. */
export function generarApacheConf(o: OpcionesApache): string {
  const raizServidor = ruta(o.serverRoot);
  const logs = ruta(o.logsDir);
  const sitios = o.sitios.filter((s) => usaApache(s));
  const usados = new Map<string, UpstreamApache>();
  for (const s of sitios) {
    const u = upstreamApacheDe(s, o.upstreams);
    if (u) usados.set(u.nombre, u);
  }
  return (
    [
      '# Generado por WolfCore Dev. No lo edite: se reescribe al aplicar los sitios.',
      `ServerRoot "${raizServidor}"`,
      `Listen 127.0.0.1:${o.puerto}`,
      `ServerName 127.0.0.1:${o.puerto}`,
      'ServerTokens Prod',
      'ServerSignature Off',
      'TraceEnable Off',
      'AcceptFilter http none',
      'Timeout 300',
      `PidFile "${logs}/apache.pid"`,
      `ErrorLog "${logs}/apache-error.log"`,
      'LogLevel warn',
      '',
      ...MODULOS_APACHE.map((m) => `LoadModule ${m}_module modules/mod_${m}.so`),
      '',
      'TypesConfig conf/mime.types',
      'DirectoryIndex index.php index.html',
      // Las peticiones llegan de Nginx: la IP real, el esquema (HTTPS) y el host vienen de él.
      'RemoteIPHeader X-Forwarded-For',
      'RemoteIPInternalProxy 127.0.0.1',
      'SetEnvIf X-Forwarded-Proto "^https$" HTTPS=on',
      'ProxyFCGIBackendType GENERIC',
      '',
      '<Directory />',
      '    Options None',
      '    AllowOverride None',
      '    Require all denied',
      '</Directory>',
      '<FilesMatch "(?i)^\\.ht">',
      '    Require all denied',
      '</FilesMatch>',
      '',
      // Nada se reenvía salvo a los PHP propios (un `RewriteRule [P]` de un .htaccess no llega a
      // otro FastCGI): `<Proxy "*">` primero y cada balanceador propio después lo permite.
      '<Proxy "*">',
      '    Require all denied',
      '</Proxy>',
      ...[...usados.values()].flatMap(balanceador),
      '',
      // Un Host desconocido no cae en el primer sitio: 403 sin contenido.
      `<VirtualHost 127.0.0.1:${o.puerto}>`,
      '    ServerName wolfcore-apache.invalid',
      '    <Location "/">',
      '        Require all denied',
      '    </Location>',
      '</VirtualHost>',
      '',
      ...sitios.flatMap((s) => [...vhostApache(s, o), '']),
    ].join('\n') + '\n'
  );
}
