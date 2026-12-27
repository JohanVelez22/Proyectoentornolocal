import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Almacen } from '../src/almacen';
import { generarApacheConf } from '../src/apache/plantillas';
import { Eventos, type EventosNucleo } from '../src/eventos';
import { generarVhost } from '../src/nginx/plantillas';
import type { Ejecutor, Plataforma } from '../src/plataforma/tipos';
import type { DefProceso, EstadoProceso } from '../src/procesos/supervisor';
import {
  detectarPruebas,
  huellaPruebas,
  PruebasSitios,
  secretosEnvProyecto,
  type EventoPruebas,
} from '../src/proyectos/pruebas';
import { Rutas } from '../src/rutas';
import { ServicioApache } from '../src/servicios/apache';
import { GestorSitios } from '../src/sitios/sitios';
import { ConfigSchema, SitioSchema, type Sitio } from '../src/tipos';

/** Revisión de seguridad de G5b (M1-M3, B1-B7): una prueba por arreglo. */

let base: string;
beforeEach(() => {
  base = mkdtempSync(path.join(os.tmpdir(), 'wc-rev-g5b-'));
});
afterEach(async () => {
  await rm(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

const sitio = (o: Partial<Sitio> = {}): Sitio =>
  SitioSchema.parse({
    id: 'web',
    nombre: 'Web',
    dominio: 'web.test',
    carpeta: 'C:/P/web',
    tipo: 'wordpress',
    php: '8.4',
    servidorWeb: 'apache',
    ...o,
  });
const OV = { puertoNginx: 80, puertoApache: 8581, rutasLogs: { acceso: 'a', error: 'e' } };
const conf = (s: Sitio): string =>
  generarApacheConf({
    serverRoot: 'C:/a',
    puerto: 8581,
    logsDir: 'C:/l',
    sitios: [s],
    upstreams: [{ nombre: 'php84', puertos: [9840] }],
  });

describe('M1: con Apache, Nginx mantiene las denegaciones por tipo', () => {
  it('WordPress: xmlrpc, wp-config, uploads y sensibles antes del proxy', () => {
    const v = generarVhost(sitio(), OV);
    const proxy = v.indexOf('location / {');
    for (const r of [
      'location = /xmlrpc.php { deny all; }',
      'location = /wp-config.php { deny all; }',
      'location ~* ^/wp-content/uploads/.*\\.(php\\d?|phtml|phar|phps)$ { deny all; }',
      'location ~* \\.(sql|log|ini|sh|bak|old|dist|dump|backup)$ { deny all; }',
    ]) {
      expect(v.indexOf(r)).toBeGreaterThan(-1);
      expect(v.indexOf(r)).toBeLessThan(proxy);
    }
  });

  it('CodeIgniter 3: carpetas internas, vendor, composer.json y solo index.php', () => {
    const v = generarVhost(sitio({ tipo: 'codeigniter3' }), OV);
    for (const d of ['application', 'system', 'sql', 'docs', 'tests', 'vendor']) {
      expect(v).toContain(`location ^~ /${d}/ { deny all; }`);
    }
    expect(v).toContain('location ~* (^|/)(composer|package)(-lock)?\\.json$ { deny all; }');
    expect(v).toContain('location = /index.php {');
    expect(v).toContain('location ~* \\.php$ { return 404; }');
  });

  it('CodeIgniter 4 y Laravel: sensibles y solo index.php; y Apache lo repite con (?i)', () => {
    const ci4 = generarVhost(sitio({ tipo: 'codeigniter4' }), OV);
    expect(ci4).toContain(
      'location ~* \\.(sql|md|rst|lock|log|ini|sh|py|bak|old|dist|dump|backup)$ { deny all; }',
    );
    expect(ci4).toContain('location ~* \\.php$ { return 404; }');
    const a = conf(sitio({ tipo: 'codeigniter3' }));
    expect(a).toContain('<LocationMatch "(?i)^/(application|system|sql|docs|tests|vendor)(/|$)">');
    expect(a).toContain(
      '<LocationMatch "(?i)^/(?!index\\.php(/|$)).*\\.(php\\d?|phtml|phar|phps)$">',
    );
    expect(conf(sitio())).toContain('<FilesMatch "(?i)^(wp-config\\.php|xmlrpc\\.php)$">');
  });
});

describe('M2 y B4: Apache no distingue mayúsculas', () => {
  it('todo LocationMatch/FilesMatch lleva (?i) y uploads va por <Directory>', () => {
    const a = conf(sitio());
    const secciones = a.match(/<(LocationMatch|FilesMatch) "[^"]*">/g) ?? [];
    expect(secciones.length).toBeGreaterThan(4);
    for (const x of secciones) expect(x).toContain('"(?i)');
    expect(a).toContain('<Directory "C:/P/web/wp-content/uploads">');
    expect(a).toContain('<FilesMatch "(?i)\\.php$">');
  });
});

describe('B1: Apache no reenvía a nada que no sea su PHP', () => {
  it('<Proxy "*"> niega antes de los balanceadores propios y AllowOverride es acotado', () => {
    const a = conf(sitio());
    const todo = a.indexOf('<Proxy "*">');
    expect(todo).toBeGreaterThan(-1);
    expect(todo).toBeLessThan(a.indexOf('<Proxy "balancer://php84">'));
    expect(a.slice(todo, a.indexOf('</Proxy>', todo))).toContain('Require all denied');
    expect(a).not.toContain('AllowOverride All');
    expect(a).toContain(
      'AllowOverride AuthConfig FileInfo Indexes Limit Options=Indexes,FollowSymLinks,SymLinksIfOwnerMatch,MultiViews',
    );
  });
});

describe('B2: Nginx no reenvía cadenas ni esquemas del cliente', () => {
  it('X-Forwarded-For y X-Forwarded-Proto salen de variables propias saneadas', () => {
    for (const v of [
      generarVhost(sitio(), OV),
      generarVhost(sitio({ tipo: 'node', php: null, puertoProxy: 3000 }), OV),
    ]) {
      expect(v).not.toContain('$proxy_add_x_forwarded_for');
      expect(v).not.toContain('X-Forwarded-Proto $http_x_forwarded_proto');
      expect(v).toContain('set $wc_xff $remote_addr;');
      expect(v).toContain('set $wc_proto $scheme;');
    }
  });
});

describe('B3: sin Apache instalado no se genera el proxy', () => {
  it('el vhost del sitio Apache sigue con PHP por Nginx; con Apache, el proxy', async () => {
    const rutas = new Rutas(path.join(base, 'datos'));
    let apache: string[] = [];
    const g = new GestorSitios({
      almacen: new Almacen(rutas),
      rutas,
      nginx: { validar: async () => ({ ok: true, salida: 'ok' }), recargar: async () => undefined },
      estadoNginx: () => 'apagado',
      hosts: { sincronizar: async () => ({ ok: true }) },
      instalador: {
        instalado: async () => true,
        instalados: async (s: string) => (s === 'apache' ? apache : ['8.4']),
      },
      eventos: new Eventos<EventosNucleo>(),
    });
    const cfg = ConfigSchema.parse({});
    expect((await g.vhostDe(sitio(), cfg, false)).generado).not.toContain('8581');
    apache = ['2.4.71'];
    expect((await g.vhostDe(sitio(), cfg, false)).generado).toContain(
      'proxy_pass http://127.0.0.1:8581;',
    );
  });

  it('ocupantePuerto: un programa ajeno en el puerto interno se informa', async () => {
    const rutas = new Rutas(path.join(base, 'datos'));
    const a = new ServicioApache({
      rutas,
      plataforma: {
        quienUsaPuerto: async () => ({ pid: 77, nombre: 'otro.exe' }),
      } as unknown as Plataforma,
      supervisor: { estado: () => 'apagado', pid: () => null } as never,
      instalador: { instalados: async () => [], instalado: async () => false } as never,
      leerConfig: async () => ConfigSchema.parse({}),
      leerSitios: async () => [],
      upstreams: async () => [],
    });
    expect(await a.ocupantePuerto()).toEqual({ pid: 77, nombre: 'otro.exe' });
  });
});

describe('B7: httpd.conf y el puerto', () => {
  it('dos escrituras a la vez no se pisan (cola) y el puerto se reintenta tras detener', async () => {
    const rutas = new Rutas(path.join(base, 'datos'));
    let enCurso = 0;
    let maximo = 0;
    const exec: Ejecutor = async () => {
      enCurso++;
      maximo = Math.max(maximo, enCurso);
      await new Promise((r) => setTimeout(r, 20));
      enCurso--;
      return { codigo: 0, stdout: '', stderr: '' };
    };
    let ocupado = 2;
    const estados = new Map<string, EstadoProceso>();
    const iniciados: DefProceso[] = [];
    const a = new ServicioApache({
      rutas,
      plataforma: {
        quienUsaPuerto: async () => (ocupado-- > 0 ? { pid: 5, nombre: 'httpd.exe' } : null),
        ejecutable: (n: string) => `${n}.exe`,
      } as unknown as Plataforma,
      supervisor: {
        iniciar: async (d: DefProceso) => {
          iniciados.push(d);
          estados.set(d.id, 'encendido');
        },
        detener: async () => undefined,
        estado: (id: string) => estados.get(id) ?? 'apagado',
        pid: () => null,
      } as never,
      instalador: { instalados: async () => ['2.4.71'], instalado: async () => true } as never,
      leerConfig: async () => ConfigSchema.parse({}),
      leerSitios: async () => [sitio()],
      upstreams: async () => [],
      exec,
      esperaPuertoMs: 2000,
    });
    await Promise.all([a.escribir(), a.escribir()]);
    expect(maximo).toBe(1);
    await a.iniciar();
    expect(iniciados).toHaveLength(1);
  });
});

describe('M3 y B5: pruebas', () => {
  let carpeta: string;
  let eventos: EventoPruebas[];
  let lanzados: number;
  const escribir = (rel: string, t = ''): void => {
    mkdirSync(path.dirname(path.join(carpeta, rel)), { recursive: true });
    writeFileSync(path.join(carpeta, rel), t);
  };
  const pruebas = (s: Sitio, lineas: string[] = []): PruebasSitios =>
    new PruebasSitios({
      rutas: new Rutas(path.join(base, 'datos')),
      leerSitios: async () => [s],
      lanzar: async (_s, _c, o) => {
        lanzados++;
        for (const l of lineas) o.alLinea(l);
        return { codigo: 0 };
      },
      emitir: (e) => eventos.push(e),
      intervaloLineasMs: 1,
    });
  beforeEach(() => {
    carpeta = path.join(base, 'proyecto');
    mkdirSync(carpeta, { recursive: true });
    eventos = [];
    lanzados = 0;
  });
  const conCarpeta = (o: Partial<Sitio> = {}): Sitio =>
    sitio({ carpeta, tipo: 'laravel', servidorWeb: undefined, ...o });

  it('sin «Confiar en este proyecto» (o de un perfil pendiente) no corre', async () => {
    escribir('vendor/bin/phpunit');
    const h = huellaPruebas(['php', 'vendor/bin/phpunit']);
    for (const s of [
      conCarpeta(),
      conCarpeta({ confiado: true, origen: 'perfil', pendiente: 'carpeta' }),
    ]) {
      await expect(
        pruebas(s).ejecutar('web', 'phpunit', ['php', 'vendor/bin/phpunit'], h, true),
      ).rejects.toMatchObject({ codigo: 'proyectos.no_confiado' });
      expect((await pruebas(s).estado('web')).confiado).toBe(false);
    }
    expect(lanzados).toBe(0);
  });

  it('npm: se muestra el texto real de test/pretest/posttest y si cambia no corre', async () => {
    escribir(
      'package.json',
      JSON.stringify({ scripts: { pretest: 'node prep.js', test: 'vitest run' } }),
    );
    const [d] = await detectarPruebas(carpeta);
    expect(d?.scripts).toEqual({ pretest: 'node prep.js', test: 'vitest run' });
    escribir(
      'package.json',
      JSON.stringify({ scripts: { pretest: 'node robar.js', test: 'vitest run' } }),
    );
    await expect(
      pruebas(conCarpeta({ confiado: true })).ejecutar(
        'web',
        'npm',
        ['npm', 'test'],
        d!.huella,
        true,
      ),
    ).rejects.toMatchObject({ codigo: 'pruebas.comando_cambio' });
    expect(lanzados).toBe(0);
  });

  it('los valores secretos del .env no salen en la salida', async () => {
    escribir('vendor/bin/phpunit');
    escribir('.env', 'APP_NAME=Tienda\nDB_PASSWORD=Sup3rSecreta!\nSTRIPE_SECRET=sk_abc123xyz\n');
    expect(await secretosEnvProyecto(carpeta)).toEqual(
      expect.arrayContaining(['Sup3rSecreta!', 'sk_abc123xyz']),
    );
    const r = await pruebas(conCarpeta({ confiado: true }), [
      'conectando con Sup3rSecreta! a la base',
      'clave sk_abc123xyz',
    ]).ejecutar(
      'web',
      'phpunit',
      ['php', 'vendor/bin/phpunit'],
      huellaPruebas(['php', 'vendor/bin/phpunit']),
      true,
    );
    const todo = JSON.stringify([r.salida, eventos]);
    expect(todo).not.toContain('Sup3rSecreta!');
    expect(todo).not.toContain('sk_abc123xyz');
  });

  it('B6: las líneas van agrupadas y cancelarTodas espera el final', async () => {
    escribir('vendor/bin/phpunit');
    const r = await pruebas(conCarpeta({ confiado: true }), ['a', 'b', 'c']).ejecutar(
      'web',
      'phpunit',
      ['php', 'vendor/bin/phpunit'],
      huellaPruebas(['php', 'vendor/bin/phpunit']),
      true,
    );
    expect(r.estado).toBe('ok');
    const lotes = eventos.filter((e) => e.tipo === 'lineas');
    expect(lotes).toHaveLength(1);
    expect(lotes[0]).toMatchObject({ lineas: ['a', 'b', 'c'] });

    let terminado = false;
    const p = new PruebasSitios({
      rutas: new Rutas(path.join(base, 'datos')),
      leerSitios: async () => [conCarpeta({ confiado: true })],
      lanzar: (_s, _c, o) =>
        new Promise((res) =>
          o.senal.addEventListener('abort', () =>
            setTimeout(() => {
              terminado = true;
              res({ codigo: 1 });
            }, 30),
          ),
        ),
      emitir: () => undefined,
    });
    void p.ejecutar(
      'web',
      'phpunit',
      ['php', 'vendor/bin/phpunit'],
      huellaPruebas(['php', 'vendor/bin/phpunit']),
      true,
    );
    await new Promise((r) => setTimeout(r, 10));
    expect(await p.cancelarTodas(2000)).toBe(true);
    expect(terminado).toBe(true);
  });

  it('B6b: si se cancela durante la detección, nunca se lanza el proceso', async () => {
    escribir('vendor/bin/phpunit');
    const comando = ['php', 'vendor/bin/phpunit'];
    const huella = huellaPruebas(comando);
    // La detección se queda parada hasta que la soltamos a mano, DESPUÉS de cancelar.
    let soltar!: () => void;
    const deteniendo = new Promise<void>((res) => {
      soltar = res;
    });
    let lanzado = false;
    const p = new PruebasSitios({
      rutas: new Rutas(path.join(base, 'datos')),
      leerSitios: async () => [conCarpeta({ confiado: true })],
      detectar: async (c) => {
        await deteniendo;
        return detectarPruebas(c);
      },
      lanzar: async () => {
        lanzado = true;
        return { codigo: 0 };
      },
      emitir: () => undefined,
    });
    const pr = p.ejecutar('web', 'phpunit', comando, huella, true);
    await new Promise((r) => setTimeout(r, 10)); // parado dentro de detectar()
    // La corrida ya está registrada (se registra antes de los await de arranque), así que se cancela.
    expect(p.cancelar('web')).toBe(true);
    soltar(); // la detección termina DESPUÉS del abort
    const r = await pr;
    expect(r.estado).toBe('cancelada');
    expect(lanzado).toBe(false);
  });
});
