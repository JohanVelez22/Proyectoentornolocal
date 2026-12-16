import { describe, expect, it } from 'vitest';
import {
  convertirHtaccess,
  duracionNginx,
  MAX_LARGO_HTACCESS,
} from '../src/renderer/utilidades/htaccess';

/** El de WordPress, tal como lo escribe WordPress. */
const WORDPRESS = `# BEGIN WordPress
<IfModule mod_rewrite.c>
RewriteEngine On
RewriteRule .* - [E=HTTP_AUTHORIZATION:%{HTTP:Authorization}]
RewriteBase /
RewriteRule ^index\\.php$ - [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.php [L]
</IfModule>
# END WordPress`;

/** El de \`public/\` de Laravel. */
const LARAVEL = `<IfModule mod_rewrite.c>
    <IfModule mod_negotiation.c>
        Options -MultiViews -Indexes
    </IfModule>

    RewriteEngine On

    # Handle Authorization Header
    RewriteCond %{HTTP:Authorization} .
    RewriteRule .* - [E=HTTP_AUTHORIZATION:%{HTTP:Authorization}]

    # Handle X-XSRF-Token Header
    RewriteCond %{HTTP:x-xsrf-token} .
    RewriteRule .* - [E=HTTP_X_XSRF_TOKEN:%{HTTP:X-XSRF-Token}]

    # Redirect Trailing Slashes If Not A Folder...
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteCond %{REQUEST_URI} (.+)/$
    RewriteRule ^ %1 [L,R=301]

    # Send Requests To Front Controller...
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteRule ^ index.php [L]
</IfModule>`;

function bien(texto: string) {
  const r = convertirHtaccess(texto);
  if (!r.ok) throw new Error(r.motivo);
  return r;
}
const pendientes = (texto: string): string[] =>
  bien(texto).sinConvertir.map((s) => `${s.linea}:${s.motivo}`);

describe('.htaccess → Nginx', () => {
  it('vacío o enorme: no convierte', () => {
    expect(convertirHtaccess(' \n ')).toEqual({ ok: false, motivo: 'vacio' });
    expect(convertirHtaccess('a'.repeat(MAX_LARGO_HTACCESS + 1))).toEqual({
      ok: false,
      motivo: 'largo',
    });
  });

  it('WordPress entero', () => {
    const r = bien(WORDPRESS);
    expect(r.sinConvertir).toEqual([]);
    expect(r.nginx).toBe('location / {\n    try_files $uri $uri/ /index.php?$query_string;\n}');
    expect(r.notas).toEqual(['autorizacion']);
  });

  it('Laravel entero', () => {
    const r = bien(LARAVEL);
    expect(r.sinConvertir).toEqual([]);
    expect(r.nginx).toBe(
      [
        'autoindex off;',
        '',
        'if (!-d $request_filename) {',
        '    rewrite ^/(.+)/$ /$1 permanent;',
        '}',
        '',
        'location / {',
        '    try_files $uri $uri/ /index.php?$query_string;',
        '}',
      ].join('\n'),
    );
  });

  it('en una subcarpeta respeta RewriteBase', () => {
    const t =
      'RewriteBase /blog/\nRewriteCond %{REQUEST_FILENAME} !-f\nRewriteRule . index.php [L]';
    expect(bien(t).nginx).toContain('location /blog/ {\n    try_files $uri /blog/index.php?');
  });

  it('controlador con la ruta en la consulta: conserva $1 sin la barra inicial', () => {
    const t = 'RewriteCond %{REQUEST_FILENAME} !-f\nRewriteRule ^(.*)$ index.php?url=$1 [QSA,L]';
    expect(bien(t).nginx).toContain('rewrite ^/(.*)$ /index.php?url=$1 last;');
    expect(bien(t.replace('QSA,', '')).nginx).toContain('/index.php?url=$1? last;');
  });

  it.each([
    ['%{HTTPS} off', 'if ($scheme = http) {'],
    ['%{HTTPS} !=on', 'if ($scheme = http) {'],
    ['%{SERVER_PORT} 80', 'if ($scheme = http) {'],
    ['%{HTTP:X-Forwarded-Proto} !https', 'if ($http_x_forwarded_proto != "https") {'],
  ])('a HTTPS con %s', (cond, sale) => {
    const r = bien(`RewriteCond ${cond}
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]`);
    expect(r.nginx).toBe(`${sale}\n    return 301 https://$host$request_uri;\n}`);
  });

  it('HTTPS al revés (cuando YA es HTTPS) no se confunde con el paso a HTTPS', () => {
    const t = 'RewriteCond %{HTTPS} on\nRewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]';
    expect(pendientes(t)).toEqual(['1:reglas', '2:reglas']);
  });

  it('quitar y poner www', () => {
    expect(
      bien(
        'RewriteCond %{HTTP_HOST} ^www\\.(.+)$ [NC]\nRewriteRule ^ https://%1%{REQUEST_URI} [R=301,L]',
      ).nginx,
    ).toBe('if ($host ~* ^www\\.(.+)$) {\n    return 301 https://$1$request_uri;\n}');
    expect(
      bien(
        'RewriteCond %{HTTP_HOST} !^www\\. [NC]\nRewriteRule ^(.*)$ https://www.%{HTTP_HOST}/$1 [R=301,L]',
      ).nginx,
    ).toBe('if ($host !~* ^www\\.) {\n    return 301 https://www.$host$request_uri;\n}');
  });

  it('reglas sin condiciones: barra inicial, marcas, llaves y consulta', () => {
    const r = bien(
      [
        'RewriteRule ^viejo/(\\d{4})$ nuevo.php?a=$1 [L]',
        'RewriteRule ^blog$ https://example.com/b [R=301,NC]',
        'RewriteRule ^privado/ - [F]',
      ].join('\n'),
    );
    expect(r.nginx).toBe(
      [
        'rewrite "^/viejo/(\\d{4})$" /nuevo.php?a=$1? last;',
        'rewrite (?i)^/blog$ https://example.com/b permanent;',
        '',
        'location ~ ^/privado/ {',
        '    return 403;',
        '}',
      ].join('\n'),
    );
  });

  it('lo que no es seguro se deja, con su línea y el motivo', () => {
    const t = [
      'RewriteCond %{HTTP_USER_AGENT} bot [OR]',
      'RewriteCond %{REMOTE_ADDR} ^10\\.',
      'RewriteRule ^ - [F]',
      'RewriteRule ^a|b$ /c [L]',
      'RewriteRule ^(?i)x$ /y [L]',
      'php_value memory_limit 256M',
      'SetEnvIf Origin x y=1',
      'ErrorDocument 404 "No está',
      'RewriteCond %{HTTPS} off',
    ].join('\n');
    expect(pendientes(t)).toEqual([
      '1:reglas',
      '2:reglas',
      '3:reglas',
      '4:reglas',
      '5:reglas',
      '6:php',
      '7:desconocida',
      '8:sintaxis',
      '9:reglas',
    ]);
    const { nginx } = bien(t);
    expect(nginx.split('\n').every((l) => l.startsWith('# ['))).toBe(true);
  });

  it('Files y FilesMatch niegan solo lo que dicen', () => {
    const r = bien(`<Files .env>
Require all denied
</Files>
<FilesMatch "\\.(log|sql)$">
Order allow,deny
Deny from all
</FilesMatch>
<FilesMatch "^\\.">
Require all denied
</FilesMatch>`);
    expect(r.sinConvertir).toEqual([]);
    expect(r.nginx.match(/location .*/g)).toEqual([
      'location ~* /\\.env$ {',
      'location ~* \\.(log|sql)$ {',
      'location ~* /\\. {',
    ]);
    expect(r.notas).toEqual(['orden']);
  });

  it('lo que va dentro de un bloque no se aplica a todo el sitio', () => {
    const r = bien(`<FilesMatch "\\.php$">
Header set X-Uno "1"
</FilesMatch>
<Limit POST>
Require all denied
</Limit>
<IfModule !mod_authz_core.c>
Deny from all
</IfModule>`);
    expect(r.convertidas).toBe(0);
    expect(r.nginx).not.toMatch(/^(deny|add_header)/m);
    expect(r.sinConvertir.map((s) => s.motivo)).toEqual(['desconocida', 'desconocida', 'bloque']);
  });

  it('redirecciones, errores, índice, cabeceras, caché, compresión y subidas', () => {
    const r = bien(`Redirect 301 /viejo https://example.com/nuevo
Redirect gone /nada
RedirectMatch 302 ^/p/(\\d+)$ /producto/$1
ErrorDocument 404 /404.html
DirectoryIndex index.html
DirectoryIndex index.php index.html
Header always set X-Frame-Options "SAMEORIGIN"
ExpiresByType image/png "access plus 1 year"
ExpiresByType image/jpeg "access plus 1 year"
ExpiresByType text/css A604800
AddOutputFilterByType DEFLATE text/html text/css application/json
php_value post_max_size 64M`);
    expect(r.nginx).toBe(`error_page 404 /404.html;
index index.php index.html;
add_header X-Frame-Options "SAMEORIGIN" always;
client_max_body_size 64m;
gzip on;
gzip_types text/css application/json;

location ~ ^/viejo(/.*)?$ {
    return 301 https://example.com/nuevo$1$is_args$args;
}
location ~ ^/nada(/.*)?$ {
    return 410;
}
location ~ ^/p/(\\d+)$ {
    return 302 /producto/$1;
}
location ~* \\.(png|jpe?g)$ {
    expires 1y;
}
location ~* \\.(css)$ {
    expires 604800s;
}

# [12] php_value post_max_size 64M`);
    expect(r.notas).toEqual(['orden', 'cabeceras', 'subidas']);
  });

  it('contraseña básica', () => {
    const r = bien(`AuthType Basic
AuthName "Zona privada"
AuthUserFile C:\\sitios\\.htpasswd
Require valid-user`);
    expect(r.nginx).toBe('auth_basic "Zona privada";\nauth_basic_user_file "C:/sitios/.htpasswd";');
    expect(pendientes('Require valid-user')).toEqual(['1:sintaxis']);
  });

  it('nada de lo pegado se cuela como orden de Nginx', () => {
    const malos = [
      'ErrorDocument 404 /x;}include/etc/passwd;',
      'DirectoryIndex a;b',
      'Redirect 301 /a /b;return',
      'Header set X-A "$request_body"',
      'AuthName "a$b"\nAuthUserFile /x\nRequire valid-user',
      'RewriteRule ^a$ /b;c [L]',
      'RewriteRule ^a$ /b$uri [L]',
      'SetEnv A \u0085x\u0007;deny all;',
    ];
    for (const m of malos) {
      const { nginx } = bien(m);
      expect(
        nginx.split('\n').every((l) => l.startsWith('#')),
        m,
      ).toBe(true);
    }
    expect(bien('Header set X-A "a\\"; deny all; #"').nginx).toBe(
      'add_header X-A "a\\"; deny all; #" always;',
    );
  });

  it('una línea partida con \\ cuenta como una', () => {
    expect(bien('DirectoryIndex \\\n  index.php').nginx).toBe('index index.php;');
  });

  it('un texto hostil y largo no bloquea', () => {
    const inicio = performance.now();
    bien(`RewriteRule ${'('.repeat(40_000)} /x [L]`);
    bien('<IfModule a>\n'.repeat(7_000));
    bien(`ExpiresDefault "access${' 1 year'.repeat(10_000)}x"`);
    expect(performance.now() - inicio).toBeLessThan(2000);
  });
});

describe('duracionNginx', () => {
  it.each([
    ['access plus 1 month', '1M'],
    ['now plus 2 days', '2d'],
    ['access 1 year 6 months', '"1y 6M"'],
    ['A0', '-1'],
    ['access plus 0 seconds', '-1'],
    ['modification plus 1 day', null],
    ['M3600', null],
    ['mañana', null],
  ])('%s → %s', (entra, sale) => {
    expect(duracionNginx(entra)).toBe(sale);
  });
});
