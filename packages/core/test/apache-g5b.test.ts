import { existsSync, mkdtempSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { generarApacheConf, upstreamApacheDe, vhostApache } from '../src/apache/plantillas';
import { catalogo, HOSTS_PERMITIDOS } from '../src/catalogo/catalogo';
import { generarVhost } from '../src/nginx/plantillas';
import type { Ejecutor, Plataforma } from '../src/plataforma/tipos';
import type { DefProceso, EstadoProceso } from '../src/procesos/supervisor';
import { Rutas } from '../src/rutas';
import { ServicioApache } from '../src/servicios/apache';
import { ConfigSchema, SitioSchema, usaApache, type Config, type Sitio } from '../src/tipos';

const sitio = (o: Partial<Sitio> = {}): Sitio =>
  SitioSchema.parse({
    id: 'tienda',
    nombre: 'Tienda',
    dominio: 'tienda.test',
    carpeta: 'C:/Proyectos/tienda',
    tipo: 'laravel',
    php: '8.4',
    ...o,
  });

const UPS = [
  { nombre: 'php84', puertos: [9840, 9841] },
  { nombre: 'phpsitio_blog', puertos: [9950] },
];

describe('Apache: plantillas (G5b)', () => {
  it('solo escucha en 127.0.0.1, ServerTokens Prod, módulos mínimos y raíz cerrada', () => {
    const conf = generarApacheConf({
      serverRoot: 'C:\\wc\\bin\\apache\\2.4.71',
      puerto: 8581,
      logsDir: 'C:\\wc\\logs',
      sitios: [sitio({ servidorWeb: 'apache' })],
      upstreams: UPS,
    });
    expect(conf).toContain('Listen 127.0.0.1:8581');
    expect(conf).not.toMatch(/^Listen (?!127\.0\.0\.1:)/m);
    expect(conf).toContain('ServerTokens Prod');
    expect(conf).toContain('ServerSignature Off');
    expect(conf).toContain('TraceEnable Off');
    expect(conf).toContain('ServerRoot "C:/wc/bin/apache/2.4.71"');
    expect(conf).toMatch(
      /<Directory \/>\n {4}Options None\n {4}AllowOverride None\n {4}Require all denied/,
    );
    expect(conf).not.toMatch(/mod_(php|cgi|status|info|autoindex|userdir)/);
    expect(conf).toContain('ProxyFCGIBackendType GENERIC');
    // AllowOverride All solo en la raíz del sitio (public/ en Laravel).
    expect(conf.match(/AllowOverride AuthConfig FileInfo/g)).toHaveLength(1);
    expect(conf).not.toContain('AllowOverride All');
    expect(conf).toContain('<Directory "C:/Proyectos/tienda/public">');
    expect(conf).toContain('<Proxy "balancer://php84">');
    expect(conf).toContain('BalancerMember "fcgi://127.0.0.1:9841"');
    expect(conf).toContain('SetHandler "proxy:balancer://php84"');
    expect(conf).toContain('<If "-f %{REQUEST_FILENAME}">');
  });

  it('los sitios con Nginx no aparecen; los pools propios y los estáticos se respetan', () => {
    const conf = generarApacheConf({
      serverRoot: '/wc/apache',
      puerto: 8581,
      logsDir: '/wc/logs',
      sitios: [
        sitio(),
        sitio({
          id: 'blog',
          dominio: 'blog.test',
          tipo: 'wordpress',
          servidorWeb: 'apache',
          phpIni: { memory_limit: '512M' },
          subdominios: { comodin: true, lista: [] },
        }),
        sitio({
          id: 'web',
          dominio: 'web.test',
          tipo: 'estatico',
          php: null,
          servidorWeb: 'apache',
        }),
      ],
      upstreams: UPS,
    });
    expect(conf).not.toContain('tienda.test');
    expect(conf).toContain('ServerName blog.test');
    expect(conf).toContain('ServerAlias *.blog.test');
    expect(conf).toContain('SetHandler "proxy:balancer://phpsitio_blog"');
    expect(conf).not.toContain('balancer://php84');
    expect(conf).toContain('(wp-config');
    // El estático no lleva PHP.
    const web = conf.slice(conf.indexOf('# web'));
    expect(web).not.toContain('SetHandler');
    // Sin PHP, un .php nunca se entrega como texto.
    expect(web).toContain('<FilesMatch "(?i)\\.(php\\d?|phtml|phar|phps)$">');
  });

  const LOGS = { acceso: 'C:/l/a.log', error: 'C:/l/e.log' };
  it('estático con Apache: los ocultos (.env, .git) se niegan en Nginx delante y en Apache', () => {
    const s = sitio({ tipo: 'estatico', servidorWeb: 'apache', php: null });
    const apache = vhostApache(s, { puerto: 8581, upstreams: [] }).join('\n');
    expect(apache).toContain('<LocationMatch "(?i)/\\.(?!well-known)">');
    const nginx = generarVhost(s, { puertoNginx: 80, puertoApache: 8581, rutasLogs: LOGS });
    expect(nginx).toContain('location ~* /\\.(?!well-known) { deny all; }');
    // Y con Nginx solo, igual.
    const solo = generarVhost({ ...s, servidorWeb: 'nginx' }, { puertoNginx: 80, rutasLogs: LOGS });
    expect(solo).toContain('location ~* /\\.(?!well-known) { deny all; }');
  });

  it('un proxy no se sirve con Apache aunque lo pida; una ruta con comillas se rechaza', () => {
    expect(usaApache(sitio({ tipo: 'node', servidorWeb: 'apache', php: null }))).toBe(false);
    expect(
      vhostApache(sitio({ tipo: 'node', servidorWeb: 'apache', php: null }), {
        puerto: 1,
        upstreams: [],
      }),
    ).toEqual([]);
    expect(() =>
      generarApacheConf({
        serverRoot: 'C:/a"b',
        puerto: 8581,
        logsDir: 'C:/l',
        sitios: [],
        upstreams: [],
      }),
    ).toThrow();
    expect(upstreamApacheDe(sitio({ php: '8.3' }), UPS)).toBeNull();
  });

  it('Nginx pasa el sitio Apache al puerto interno con Host, esquema e IP', () => {
    const v = generarVhost(sitio({ servidorWeb: 'apache' }), {
      puertoNginx: 80,
      puertoApache: 8581,
      rutasLogs: { acceso: 'C:/l/a.log', error: 'C:/l/e.log' },
    });
    expect(v).toContain('proxy_pass http://127.0.0.1:8581;');
    expect(v).toContain('proxy_set_header Host $host;');
    expect(v).toContain('proxy_set_header X-Forwarded-Proto $wc_proto;');
    expect(v).not.toContain('fastcgi_pass');
    // El registro de acceso sigue en Nginx (arranque bajo demanda).
    expect(v).toContain('access_log "C:/l/a.log";');
    const normal = generarVhost(sitio(), {
      puertoNginx: 80,
      puertoApache: 8581,
      rutasLogs: { acceso: 'a', error: 'e' },
    });
    expect(normal).toContain('fastcgi_pass php84;');
    expect(normal).not.toContain('8581');
  });

  it('el catálogo trae Apache Lounge con su SHA-256 oficial y el host permitido', () => {
    const [a] = catalogo.apache;
    expect(a?.url).toMatch(/^https:\/\/www\.apachelounge\.com\/download\//);
    expect(a?.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(a?.subcarpeta).toBe('Apache24');
    expect(HOSTS_PERMITIDOS).toContain('www.apachelounge.com');
  });

  it('la configuración guarda el puerto interno (80 y 443 también) y lo corrige si no es válido', () => {
    const puerto = (p: unknown): number =>
      ConfigSchema.parse({ servicios: { apache: { puerto: p } } }).servicios.apache.puerto;
    expect(ConfigSchema.parse({}).servicios.apache.puerto).toBe(8581);
    expect([80, 443, 1024, 8600, 65535].map(puerto)).toEqual([80, 443, 1024, 8600, 65535]);
    expect([22, 0, 1023, 70000, 'x'].map(puerto)).toEqual([8581, 8581, 8581, 8581, 8581]);
  });
});

describe('ServicioApache (G5b)', () => {
  let base: string;
  let rutas: Rutas;
  let cfg: Config;
  let sitios: Sitio[];
  let iniciados: DefProceso[];
  let detenidos: string[];
  let estados: Map<string, EstadoProceso>;
  let llamadas: { cmd: string; args: string[] }[];
  let codigoExec: number;
  let instaladas: string[];

  const supervisor = () =>
    ({
      iniciar: async (d: DefProceso) => {
        iniciados.push(d);
        estados.set(d.id, 'encendido');
      },
      detener: async (id: string) => {
        detenidos.push(id);
        estados.delete(id);
      },
      estado: (id: string) => estados.get(id) ?? 'apagado',
      pid: () => null,
    }) as never;
  const plataforma = {
    quienUsaPuerto: async () => null,
    ejecutable: (n: string) => `${n}.exe`,
  } as unknown as Plataforma;
  const exec: Ejecutor = async (cmd, args) => {
    llamadas.push({ cmd, args });
    return {
      codigo: codigoExec,
      stdout: '',
      stderr: codigoExec ? 'AH00526: Syntax error' : 'Syntax OK',
    };
  };
  const servicio = (): ServicioApache =>
    new ServicioApache({
      rutas,
      plataforma,
      supervisor: supervisor(),
      instalador: {
        instalados: async (s: string) => (s === 'apache' ? instaladas : []),
        instalado: async () => true,
      } as never,
      leerConfig: async () => cfg,
      leerSitios: async () => sitios,
      upstreams: async () => [{ version: '8.4', puertos: [9840] }],
      exec,
    });

  beforeEach(() => {
    base = mkdtempSync(path.join(os.tmpdir(), 'wc-apache-'));
    rutas = new Rutas(base);
    cfg = ConfigSchema.parse({});
    sitios = [sitio({ servidorWeb: 'apache' })];
    iniciados = [];
    detenidos = [];
    estados = new Map();
    llamadas = [];
    codigoExec = 0;
    instaladas = ['2.4.71'];
  });
  afterEach(async () => {
    await rm(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  });

  it('iniciar prueba con -t, escribe httpd.conf y lanza su propio proceso en el puerto interno', async () => {
    await servicio().iniciar();
    const bin = rutas.bin('apache', '2.4.71');
    expect(llamadas[0]?.cmd).toBe(path.join(bin, 'bin', 'httpd.exe'));
    expect(llamadas[0]?.args.slice(0, 2)).toEqual(['-t', '-f']);
    expect(existsSync(rutas.apacheConf())).toBe(true);
    expect(existsSync(`${rutas.apacheConf()}.nuevo`)).toBe(false);
    expect(iniciados[0]).toMatchObject({
      id: 'apache',
      args: ['-f', rutas.apacheConf(), '-d', bin],
      puerto: 8581,
    });
    expect(readFileSync(rutas.apacheConf(), 'utf8')).toContain('ServerName tienda.test');
  });

  it('si httpd -t falla conserva la configuración anterior y borra el candidato', async () => {
    mkdirSync(path.dirname(rutas.apacheConf()), { recursive: true });
    writeFileSync(rutas.apacheConf(), '# anterior\n');
    codigoExec = 1;
    await expect(servicio().iniciar()).rejects.toThrow(/Syntax error/);
    expect(readFileSync(rutas.apacheConf(), 'utf8')).toBe('# anterior\n');
    expect(existsSync(`${rutas.apacheConf()}.nuevo`)).toBe(false);
    expect(iniciados).toHaveLength(0);
  });

  it('al reemplazar guarda una copia de la anterior', async () => {
    mkdirSync(path.dirname(rutas.apacheConf()), { recursive: true });
    writeFileSync(rutas.apacheConf(), '# anterior\n');
    await servicio().escribir();
    expect(readFileSync(`${rutas.apacheConf()}.anterior`, 'utf8')).toBe('# anterior\n');
  });

  it('aplicar: sin instalar avisa solo si algún sitio lo usa; encendido y sin sitios, se apaga', async () => {
    instaladas = [];
    expect((await servicio().aplicar()).ok).toBe(false);
    sitios = [sitio()];
    expect(await servicio().aplicar()).toEqual({ ok: true, salida: '' });
    instaladas = ['2.4.71'];
    estados.set('apache', 'encendido');
    const r = await servicio().aplicar();
    expect(r.ok).toBe(true);
    expect(detenidos).toEqual(['apache']);
    expect(llamadas).toHaveLength(0);
  });

  it('aplicar con Apache encendido y en uso lo reinicia con la configuración nueva', async () => {
    estados.set('apache', 'encendido');
    const r = await servicio().aplicar();
    expect(r).toEqual({ ok: true, salida: 'Apache reiniciado.' });
    expect(detenidos).toEqual(['apache']);
    expect(iniciados).toHaveLength(1);
  });

  it('versionActiva falla con servicios.no_instalado sin Apache', async () => {
    instaladas = [];
    await expect(servicio().versionActiva()).rejects.toMatchObject({
      codigo: 'servicios.no_instalado',
    });
  });

  it('vistaSitio muestra el VirtualHost del sitio aunque aún use Nginx', async () => {
    const v = await servicio().vistaSitio(sitio());
    expect(v).toContain('<VirtualHost 127.0.0.1:8581>');
    expect(v).toContain('AllowOverride AuthConfig FileInfo');
  });
});
