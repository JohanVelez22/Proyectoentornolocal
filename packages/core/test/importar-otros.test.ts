import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { detectarConProblemas, type CandidatoImportar } from '../src/importar/detectar';
import { phpDeNumero, phpDeVhost, sitiosDeJson } from '../src/importar/sitiosCrudos';
import { ajenasDeRegistro, candidatasAjenasWin } from '../src/plataforma/ajenasWin';
import { hashArbol } from './importar-ayuda';
import { carpetaTemporal } from './temporales';

/**
 * FlyEnv, WampServer, ServBay y EnvKit con estructuras simuladas en carpetas temporales: nunca se
 * lee una instalación real. Cada prueba comprueba además que la carpeta del otro programa queda
 * idéntica (solo lectura).
 */

async function escribir(raiz: string, archivos: Record<string, string>): Promise<void> {
  for (const [rel, texto] of Object.entries(archivos)) {
    const ruta = path.join(raiz, ...rel.split('/'));
    await mkdir(path.dirname(ruta), { recursive: true });
    await writeFile(ruta, texto.replaceAll('@RAIZ@', raiz.replace(/\\/g, '/')));
  }
}

const porNombre = (l: CandidatoImportar[], n: string): CandidatoImportar => {
  const c = l.find((x) => x.nombre === n);
  if (!c) throw new Error(`falta ${n}: ${l.map((x) => x.nombre).join(', ')}`);
  return c;
};

const VHOST_FLYENV = (id: string, nombre: string, root: string, php: string): string => `
server {
    listen 80;
    server_name ${id} ${nombre} www.${nombre};
    root "${root}";
    index index.php index.html;
    include enable-php-${php}.conf;
    location / { try_files $uri $uri/ /index.php?$query_string; }
}
`;

describe('importar: FlyEnv', () => {
  it('lee los vhosts de server/vhost (nombrados por id), el PHP de enable-php-XX y la base del .env', async () => {
    const raiz = path.join(await carpetaTemporal('pel-fly-'), 'FlyEnv-Data');
    await escribir(raiz, {
      // host.json cifrado (base64), como lo guardan las versiones actuales: no se descifra.
      'server/host.json': 'ZXN0byBubyBlcyBKU09OIHNpbm8gY2lmcmFkbw==',
      'server/vhost/nginx/1712345678.conf': VHOST_FLYENV(
        '1712345678',
        'tienda.test',
        '@RAIZ@/www/tienda/public',
        '83',
      ),
      'server/vhost/apache/1712345679.conf': `<VirtualHost *:80>
    ServerName blog.test
    DocumentRoot "@RAIZ@/www/blog"
</VirtualHost>`,
      'www/tienda/artisan': '',
      'www/tienda/composer.json': '{"require":{"laravel/framework":"^11.0"}}',
      'www/tienda/public/index.php': '<?php',
      'www/tienda/.env': 'DB_CONNECTION=mysql\nDB_HOST=127.0.0.1\nDB_DATABASE=tienda\n',
      'www/blog/index.php': '<?php',
    });
    const antes = await hashArbol(raiz);
    const r = await detectarConProblemas(raiz, 'flyenv');
    const tienda = porNombre(r.candidatos, 'tienda');
    expect(tienda).toMatchObject({
      programa: 'flyenv',
      dominio: 'tienda.test',
      php: '8.3',
      base: { motor: 'mysql', nombre: 'tienda' },
    });
    expect(tienda.id).toMatch(/^flyenv-[0-9a-f]{12}$/);
    expect(porNombre(r.candidatos, 'blog')).toMatchObject({ dominio: 'blog.test', php: null });
    expect(r.problemas).toEqual([]);
    expect(await hashArbol(raiz)).toBe(antes);
  });

  it('un host.json en claro (versiones antiguas) aporta nombre, alias y phpVersion; uno roto se anota', async () => {
    const raiz = await carpetaTemporal('pel-fly-');
    await escribir(raiz, {
      'server/host.json': JSON.stringify([
        { id: 1, name: 'api.test', alias: 'www.api.test', root: '@RAIZ@/www/api', phpVersion: 82 },
        { id: 2, name: 'sin-ruta.test' },
        'basura',
      ]),
      'server/host.back.json': '[{ roto',
      'www/api/index.php': '<?php',
    });
    const r = await detectarConProblemas(raiz, 'flyenv');
    expect(r.candidatos).toHaveLength(1);
    expect(r.candidatos[0]).toMatchObject({ nombre: 'api', dominio: 'api.test', php: '8.2' });
    expect(r.problemas).toEqual([
      { codigo: 'importar.archivo_ilegible', donde: path.join('server', 'host.back.json') },
    ]);
  });

  it('sin carpeta de datos no hay nada y un root que no existe se anota', async () => {
    expect(
      await detectarConProblemas(path.join(await carpetaTemporal('pel-fly-'), 'no'), 'flyenv'),
    ).toEqual({
      candidatos: [],
      problemas: [],
    });
    const raiz = await carpetaTemporal('pel-fly-');
    await escribir(raiz, {
      'server/vhost/nginx/9.conf': VHOST_FLYENV('9', 'ido.test', '@RAIZ@/www/ido', '84'),
    });
    const r = await detectarConProblemas(raiz, 'flyenv');
    expect(r.candidatos).toEqual([]);
    expect(r.problemas.map((p) => p.codigo)).toEqual(['importar.carpeta_invalida']);
  });
});

describe('importar: WampServer', () => {
  it('versiones de wampmanager.conf, vhosts con ${INSTALL_DIR}, alias y www sin las carpetas de Wamp', async () => {
    const raiz = await carpetaTemporal('pel-wamp-');
    await escribir(raiz, {
      'wampmanager.conf': `[main]
installDir ="@RAIZ@"
[php]
phpVersion ="8.2.18"
[apache]
apacheVersion ="2.4.59"
[mysql]
mysqlVersion ="8.3.0"
`,
      'bin/apache/apache2.4.59/conf/extra/httpd-vhosts.conf': `# Virtual Hosts
<VirtualHost *:80>
  ServerName localhost
  DocumentRoot "\${INSTALL_DIR}/www"
</VirtualHost>
<VirtualHost *:80>
  ServerName crm.test
  ServerAlias www.crm.test
  DocumentRoot "\${INSTALL_DIR}/www/crm/public"
</VirtualHost>
`,
      'alias/phpmyadmin.conf': 'Alias /phpmyadmin "@RAIZ@/apps/phpmyadmin5.2.1/"\n',
      'alias/notas.conf': 'Alias /notas "@RAIZ@/proyectos/notas/"\n',
      'apps/phpmyadmin5.2.1/index.php': '<?php',
      'proyectos/notas/index.php': '<?php',
      'www/crm/artisan': '',
      'www/crm/composer.json': '{"require":{"laravel/framework":"^11.0"}}',
      'www/crm/public/index.php': '<?php',
      'www/suelto/index.php': '<?php',
      'www/wamplangues/es.php': '<?php',
      'www/wampthemes/x.css': '',
    });
    const antes = await hashArbol(raiz);
    const r = await detectarConProblemas(raiz, 'wampserver');
    expect(r.candidatos.map((c) => c.nombre).sort()).toEqual(['crm', 'notas', 'suelto']);
    expect(porNombre(r.candidatos, 'crm')).toMatchObject({
      programa: 'wampserver',
      dominio: 'crm.test',
      php: '8.2.18',
    });
    expect(porNombre(r.candidatos, 'notas').avisos).toContain('sin_dominio');
    expect(porNombre(r.candidatos, 'suelto').avisos).toContain('sin_vhost');
    expect(await hashArbol(raiz)).toBe(antes);
  });

  it('sin wampmanager.conf usa la versión de Apache más nueva de bin/apache', async () => {
    const raiz = await carpetaTemporal('pel-wamp-');
    await escribir(raiz, {
      'bin/apache/apache2.4.9/conf/extra/httpd-vhosts.conf': '',
      'bin/apache/apache2.4.62/conf/extra/httpd-vhosts.conf': `<VirtualHost *:80>
  ServerName nuevo.test
  DocumentRoot "\${INSTALL_DIR}/www/nuevo"
</VirtualHost>`,
      'www/nuevo/index.php': '<?php',
    });
    const r = await detectarConProblemas(raiz, 'wampserver');
    expect(porNombre(r.candidatos, 'nuevo')).toMatchObject({ dominio: 'nuevo.test', php: null });
  });
});

describe('importar: ServBay', () => {
  it('vhosts de Nginx bajo etc/ (sin binarios ni datos) y carpetas de www', async () => {
    const raiz = await carpetaTemporal('pel-servbay-');
    await escribir(raiz, {
      'etc/nginx/nginx.conf': 'http { include vhosts/*.conf; }',
      'etc/nginx/vhosts/shop.conf': `server {
  server_name shop.servbay.demo;
  root @RAIZ@/www/shop;
  location ~ \\.php$ { fastcgi_pass unix:@RAIZ@/tmp/php-cgi-8.3.sock; }
}`,
      // Lo que hay bajo `package/` (binarios) nunca se lee como vhost.
      'package/etc/nginx/raro.conf': `server {
  server_name raro.test;
  root @RAIZ@/www/raro;
}
`,
      'www/shop/index.php': '<?php',
      'www/raro/index.php': '<?php',
    });
    const antes = await hashArbol(raiz);
    const r = await detectarConProblemas(raiz, 'servbay');
    expect(porNombre(r.candidatos, 'shop')).toMatchObject({
      programa: 'servbay',
      dominio: 'shop.servbay.demo',
      php: '8.3',
    });
    expect(porNombre(r.candidatos, 'raro')).toMatchObject({ dominio: null });
    expect(await hashArbol(raiz)).toBe(antes);
  });
});

describe('importar: EnvKit', () => {
  it('JSON de sitios tolerante, vhosts generados y envkit.json del proyecto', async () => {
    const raiz = await carpetaTemporal('pel-envkit-');
    await escribir(raiz, {
      'sites.json': JSON.stringify({
        sites: [
          {
            domain: 'https://panel.test/',
            path: '@RAIZ@/proyectos/panel',
            php: { version: '8.4' },
          },
          { nombre: 'sin campos' },
        ],
      }),
      'config/settings.json': '{ esto no es json',
      'nginx/sites/docs.conf': `server {
  server_name docs.test;
  root "@RAIZ@/proyectos/docs";
}
`,
      'services/php/8.4.21/php.exe': '',
      'services/nginx/1.27/conf/x.conf': `server {
  server_name binario.test;
  root /x;
}
`,
      'proyectos/panel/index.php': '<?php',
      'proyectos/docs/index.html': '',
      'proyectos/docs/envkit.json': JSON.stringify({
        schema: 3,
        domain: 'docs.test',
        php: { version: '8.3' },
      }),
    });
    const antes = await hashArbol(raiz);
    const r = await detectarConProblemas(raiz, 'envkit');
    expect(r.candidatos.map((c) => c.nombre).sort()).toEqual(['docs', 'panel']);
    expect(porNombre(r.candidatos, 'panel')).toMatchObject({ dominio: 'panel.test', php: '8.4' });
    expect(porNombre(r.candidatos, 'docs')).toMatchObject({ dominio: 'docs.test', php: '8.3' });
    expect(r.problemas).toEqual([
      { codigo: 'importar.archivo_ilegible', donde: path.join('config', 'settings.json') },
    ]);
    expect(await hashArbol(raiz)).toBe(antes);
  });
});

describe('importar: piezas comunes de los lectores nuevos', () => {
  it('phpDeNumero y phpDeVhost', () => {
    expect(phpDeNumero(83)).toBe('8.3');
    expect(phpDeNumero('74')).toBe('7.4');
    expect(phpDeNumero('8.2.1')).toBe('8.2.1');
    expect(phpDeNumero(8.3)).toBeNull();
    expect(phpDeNumero('abc')).toBeNull();
    expect(phpDeVhost('include enable-php-84.conf;')).toBe('8.4');
    expect(phpDeVhost('include enable-php-8.1.conf;')).toBe('8.1');
    expect(phpDeVhost('fastcgi_pass unix:/tmp/php-cgi-8.2.sock;')).toBe('8.2');
    expect(phpDeVhost('root /var/www;')).toBeNull();
  });

  it('sitiosDeJson tolera formas raras y no se pierde en estructuras profundas', () => {
    expect(sitiosDeJson(null, 'x')).toEqual([]);
    expect(sitiosDeJson('texto', 'x')).toEqual([]);
    let profundo: unknown = { root: '/p', name: 'hondo.test' };
    for (let i = 0; i < 10; i++) profundo = { a: profundo };
    expect(sitiosDeJson(profundo, 'x')).toEqual([]);
    expect(sitiosDeJson([{ root: '/p', name: 'a.test', alias: ['b.test', 3] }], 'x')).toEqual([
      { nombres: ['a.test', 'b.test'], documentRoot: '/p', php: null, archivo: 'x' },
    ]);
  });

  it('sitiosDeJson no trae como PHP los proyectos Node, Java, Go o Python de FlyEnv', () => {
    const hosts = [
      { name: 'api.test', root: 'C:/www/api', type: 'node' },
      { name: 'erp.test', root: 'C:/www/erp', type: 'java' },
      { name: 'tienda.test', root: 'C:/www/tienda', type: 'php', phpVersion: 83 },
      { name: 'web.test', root: 'C:/www/web' },
    ];
    expect(sitiosDeJson(hosts, 'x').map((s) => s.nombres[0])).toEqual(['tienda.test', 'web.test']);
  });
});

describe('instalaciones ajenas en Windows (solo rutas)', () => {
  it('candidatas de FlyEnv, WampServer, ServBay y EnvKit a partir del entorno', () => {
    const c = candidatasAjenasWin(
      {
        LOCALAPPDATA: 'D:\\Perfil\\AppData\\Local',
        ProgramFiles: 'D:\\Programas',
        ProgramData: 'D:\\Datos',
        FLYENV_DATA_ROOT: 'E:\\Fly',
      },
      'D:',
      'D:\\Perfil',
    );
    expect(c).toEqual([
      { programa: 'flyenv', raiz: 'E:\\Fly' },
      { programa: 'flyenv', raiz: 'D:\\Perfil\\AppData\\Local\\Programs\\FlyEnv-Data' },
      { programa: 'flyenv', raiz: 'D:\\Perfil\\AppData\\Local\\Programs\\PhpWebStudy-Data' },
      { programa: 'flyenv', raiz: 'D:\\Programas\\FlyEnv-Data' },
      { programa: 'flyenv', raiz: 'D:\\Programas\\PhpWebStudy-Data' },
      { programa: 'wampserver', raiz: 'D:\\wamp64' },
      { programa: 'wampserver', raiz: 'D:\\wamp' },
      { programa: 'servbay', raiz: 'D:\\ServBay' },
      { programa: 'envkit', raiz: 'D:\\Datos\\envkit' },
    ]);
    // Una variable con una ruta de red no cuenta.
    expect(
      candidatasAjenasWin({ FLYENV_DATA_ROOT: '\\\\srv\\fly' }, 'C:', 'C:\\U').some(
        (x) => x.raiz === '\\\\srv\\fly',
      ),
    ).toBe(false);
  });

  it('del registro: FlyEnv en otra carpeta da su FlyEnv-Data hermana; rutas raras se ignoran', () => {
    expect(
      ajenasDeRegistro([
        { DisplayName: 'FlyEnv 4.21.1', InstallLocation: 'F:\\Apps\\FlyEnv' },
        { DisplayName: 'Wampserver64', InstallLocation: '"G:\\wamp64\\"' },
        { DisplayName: 'ServBay', DisplayIcon: 'H:\\ServBay\\ServBay.exe,0' },
        { DisplayName: 'FlyEnv', InstallLocation: '\\\\red\\FlyEnv' },
        { DisplayName: 'Otro programa', InstallLocation: 'C:\\Otro' },
      ]),
    ).toEqual([
      { programa: 'flyenv', raiz: 'F:\\Apps\\FlyEnv-Data' },
      { programa: 'flyenv', raiz: 'F:\\Apps\\PhpWebStudy-Data' },
      { programa: 'wampserver', raiz: 'G:\\wamp64' },
      { programa: 'servbay', raiz: 'H:\\ServBay' },
    ]);
  });
});
