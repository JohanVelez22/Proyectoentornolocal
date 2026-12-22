import { describe, expect, it } from 'vitest';
import type { VersionDisponible } from '../src/catalogo/catalogo';
import { heredarAsistenteConfig } from '../src/almacen';
import {
  comprobarSitio,
  estadoPrimerosPasos,
  planPrimerosPasos,
  type DepsComprobarSitio,
  type DepsEstadoPrimerosPasos,
} from '../src/primerosPasos/estado';
import {
  BASE_POR_OMISION,
  COMPONENTES_STACK,
  PERFILES,
  PERFILES_STACK,
  SERVICIOS_PRIMEROS_PASOS,
  serviciosDeEleccion,
  tieneHuellaOficial,
  versionPrimerosPasos,
} from '../src/primerosPasos/perfiles';
import { CambiosPreferenciasUiSchema, ConfigSchema, PreferenciasUiSchema } from '../src/tipos';
import { archivosNode } from '../src/proyectos/generadores/plantillas/node';
import { archivosPhp } from '../src/proyectos/generadores/plantillas/php';
import { generador, TIPOS_GENERADOR } from '../src/proyectos/generadores';
import { generarVhost } from '../src/nginx/plantillas';

const H = 'a'.repeat(64);
const v = (
  servicio: VersionDisponible['servicio'],
  version: string,
  extra: Partial<VersionDisponible> = {},
): VersionDisponible => ({
  servicio,
  version,
  url: `https://ejemplo.org/${servicio}-${version}.zip`,
  sha256: H,
  formato: 'zip',
  ...extra,
});

describe('primeros pasos: perfiles como datos', () => {
  it('cada perfil solo usa componentes y bases conocidos; la base por omisión es MySQL', () => {
    expect(BASE_POR_OMISION).toBe('mysql');
    expect(PERFILES_STACK).toEqual([
      'php',
      'wordpress',
      'node',
      'python',
      'go',
      'rust',
      'personalizado',
    ]);
    for (const p of PERFILES_STACK) {
      for (const c of PERFILES[p].componentes) expect(COMPONENTES_STACK).toContain(c);
    }
    expect(PERFILES.php).toEqual({ componentes: ['php', 'composer'], base: 'mysql' });
    expect(PERFILES.personalizado.componentes).toEqual([]);
  });

  it('los perfiles Go y Rust solo premarcan su runtime, sin base', () => {
    expect(PERFILES.go).toEqual({ componentes: ['go'], base: 'ninguna' });
    expect(PERFILES.rust).toEqual({ componentes: ['rust'], base: 'ninguna' });
    expect(serviciosDeEleccion(['rust', 'go'], 'ninguna')).toEqual(['go', 'rust']);
  });

  it('Go y Rust se instalan solo desde el catálogo con huella oficial (Rust: la diferida de rustup)', () => {
    expect(versionPrimerosPasos('go', [v('go', '1.25.1', { sha256: null, huella: null })])).toBe(
      null,
    );
    expect(versionPrimerosPasos('go', [v('go', '1.25.1')])?.version).toBe('1.25.1');
    const rust = v('rust', '1.90.0', { sha256: null, huella: null, huellaDiferida: true });
    expect(versionPrimerosPasos('rust', [rust])?.version).toBe('1.90.0');
    expect(
      versionPrimerosPasos('rust', [v('rust', '1.90.0', { sha256: null, huella: null })]),
    ).toBe(null);
  });

  it('serviciosDeEleccion respeta el orden (PHP antes que Composer) y añade la base', () => {
    expect(serviciosDeEleccion(['composer', 'php'], 'mysql')).toEqual(['php', 'composer', 'mysql']);
    expect(serviciosDeEleccion(['node'], 'ninguna')).toEqual(['node']);
    for (const s of serviciosDeEleccion([...COMPONENTES_STACK], 'postgresql')) {
      expect(SERVICIOS_PRIMEROS_PASOS).toContain(s);
    }
  });

  it('nunca ofrece una versión sin huella oficial, ni previews ni ramas sin soporte', () => {
    const sinHuella = v('mysql', '9.1.0', { sha256: null, huella: null });
    const md5 = v('mysql', '9.0.0', {
      sha256: null,
      huella: { algoritmo: 'md5', valor: 'b'.repeat(32) },
    });
    const preview = v('mysql', '9.2.0', { soporte: 'preview' });
    const fin = v('mysql', '5.7.44', { soporte: 'fin' });
    expect(tieneHuellaOficial(sinHuella)).toBe(false);
    expect(tieneHuellaOficial(md5)).toBe(false);
    expect(versionPrimerosPasos('mysql', [sinHuella, md5, preview, fin])).toBeNull();
    // La huella diferida (se pide a la fuente) y la firma PGP de la fuente sí cuentan.
    expect(tieneHuellaOficial(v('php', '8.4.1', { sha256: null, huellaDiferida: true }))).toBe(
      true,
    );
    expect(tieneHuellaOficial(v('node', '24.1.0', { sha256: null }))).toBe(true);
  });

  it('MySQL prefiere la rama 8.4 LTS aunque haya otra más nueva; los demás, la LTS o la más nueva', () => {
    const lista = [v('mysql', '9.4.0', { rama: '9.4' }), v('mysql', '8.4.13', { rama: '8.4' })];
    expect(versionPrimerosPasos('mysql', lista)?.version).toBe('8.4.13');
    expect(versionPrimerosPasos('mysql', [v('mysql', '9.4.0', { rama: '9.4' })])?.version).toBe(
      '9.4.0',
    );
    const node = [
      v('node', '26.1.0', { rama: '26', soporte: 'actual' }),
      v('node', '24.22.3', { rama: '24', soporte: 'lts' }),
    ];
    expect(versionPrimerosPasos('node', node)?.version).toBe('24.22.3');
    const php = [v('php', '8.3.20', { rama: '8.3' }), v('php', '8.5.1', { rama: '8.5' })];
    expect(versionPrimerosPasos('php', php)?.version).toBe('8.5.1');
  });
});

describe('primeros pasos: preferencia y migración', () => {
  it('asistenteConfigVisto: false por omisión, un valor raro vuelve a false y se puede guardar', () => {
    expect(PreferenciasUiSchema.parse({}).asistenteConfigVisto).toBe(false);
    expect(PreferenciasUiSchema.parse({ asistenteConfigVisto: 'si' }).asistenteConfigVisto).toBe(
      false,
    );
    expect(CambiosPreferenciasUiSchema.parse({ asistenteConfigVisto: true })).toEqual({
      asistenteConfigVisto: true,
    });
  });

  it('un config anterior con sitios lo recibe visto; sin sitios, o con el campo, queda como viene', () => {
    const conSitios = { sitios: [{ id: 'a' }], ui: { tema: 'oscuro' } };
    expect(heredarAsistenteConfig(conSitios)).toEqual({
      sitios: [{ id: 'a' }],
      ui: { tema: 'oscuro', asistenteConfigVisto: true },
    });
    expect(heredarAsistenteConfig({ sitios: [{ id: 'a' }] })).toMatchObject({
      ui: { asistenteConfigVisto: true },
    });
    const sinSitios = { sitios: [], ui: {} };
    expect(heredarAsistenteConfig(sinSitios)).toBe(sinSitios);
    const elegido = { sitios: [{ id: 'a' }], ui: { asistenteConfigVisto: false } };
    expect(heredarAsistenteConfig(elegido)).toBe(elegido);
    expect(heredarAsistenteConfig(null)).toBeNull();
    expect(ConfigSchema.parse({}).ui.asistenteConfigVisto).toBe(false);
  });
});

const depsEstado = (o: Partial<DepsEstadoPrimerosPasos> = {}): DepsEstadoPrimerosPasos => ({
  instalados: async () => [],
  ca: async () => ({ caCreada: false, caInstalada: false }),
  puertosWeb: async () => ({ http: 80, https: 443 }),
  duenos: async () => new Map(),
  pidsPropios: async () => new Set([1]),
  importables: async () => ({ programas: [], filas: [] }),
  carpetaVigilada: async () => null,
  sitios: async () => 0,
  ...o,
});

describe('estadoPrimerosPasos (solo lectura)', () => {
  it('equipo nuevo: nada hecho y nada en uso (el asistente se abre solo)', async () => {
    const e = await estadoPrimerosPasos(depsEstado());
    expect(e.enUso).toBe(false);
    expect(e.hechos).toEqual({ servidor: false, stack: false, https: false, sitio: false });
    expect(e.servidorWeb).toBeNull();
    expect(e.puertos).toEqual([
      { puerto: 80, uso: 'http', ocupadoPor: null },
      { puerto: 443, uso: 'https', ocupadoPor: null },
    ]);
  });

  it('al reabrir marca lo hecho: servidor, lenguaje, CA y sitios', async () => {
    const e = await estadoPrimerosPasos(
      depsEstado({
        instalados: async (s) => (s === 'nginx' ? ['1.30.6'] : s === 'php' ? ['8.4'] : []),
        ca: async () => ({ caCreada: true, caInstalada: true }),
        sitios: async () => 2,
      }),
    );
    expect(e.hechos).toEqual({ servidor: true, stack: true, https: true, sitio: true });
    expect(e.servidorWeb).toBe('nginx');
    expect(e.enUso).toBe(true);
    expect(e.instalados.php).toEqual(['8.4']);
  });

  it('puertos: un dueño ajeno se informa; uno propio cuenta como libre', async () => {
    const e = await estadoPrimerosPasos(
      depsEstado({
        duenos: async () =>
          new Map([
            [80, { pid: 4, nombre: 'System' }],
            [443, { pid: 1, nombre: 'nginx.exe' }],
          ]),
      }),
    );
    expect(e.puertos[0]!.ocupadoPor).toEqual({ pid: 4, nombre: 'System' });
    expect(e.puertos[1]!.ocupadoPor).toBeNull();
  });

  it('importables: solo los programas con sitios aún no vinculados', async () => {
    const e = await estadoPrimerosPasos(
      depsEstado({
        importables: async () => ({
          programas: ['laragon', 'xampp'],
          filas: [
            { programa: 'laragon', yaVinculado: false },
            { programa: 'laragon', yaVinculado: false },
            { programa: 'xampp', yaVinculado: true },
          ],
        }),
      }),
    );
    expect(e.importables).toEqual([{ programa: 'laragon', sitios: 2 }]);
  });

  it('una lectura que falla cae a un valor neutro (no rompe el asistente)', async () => {
    const e = await estadoPrimerosPasos(
      depsEstado({
        instalados: async () => {
          throw new Error('sin disco');
        },
        ca: async () => {
          throw new Error('sin almacén');
        },
        duenos: async () => {
          throw new Error('sin netstat');
        },
      }),
    );
    expect(e.enUso).toBe(false);
    expect(e.ca).toEqual({ creada: false, instalada: false });
    expect(e.puertos.every((p) => p.ocupadoPor === null)).toBe(true);
  });
});

describe('planPrimerosPasos («Listo / Se instalará»)', () => {
  it('lo instalado queda listo, lo demás con su versión con huella y su tamaño; sin huella no se ofrece', async () => {
    const plan = await planPrimerosPasos(['nginx', 'php', 'mysql', 'mysql'], {
      instalados: async (s) => (s === 'nginx' ? ['1.30.6'] : []),
      listar: async (s) =>
        s === 'php'
          ? [v('php', '8.5.1', { rama: '8.5', bytes: 32 * 1024 * 1024 })]
          : [v('mysql', '8.4.13', { rama: '8.4', sha256: null, huella: null })],
    });
    expect(plan).toEqual([
      { servicio: 'nginx', estado: 'listo', version: '1.30.6', rama: null, bytes: null },
      { servicio: 'php', estado: 'instalar', version: '8.5.1', rama: '8.5', bytes: 33554432 },
      { servicio: 'mysql', estado: 'sin_version', version: null, rama: null, bytes: null },
    ]);
  });

  it('un catálogo que no responde deja el servicio sin versión en vez de fallar', async () => {
    const plan = await planPrimerosPasos(['redis'], {
      instalados: async () => [],
      listar: async () => {
        throw new Error('sin red');
      },
    });
    expect(plan[0]!.estado).toBe('sin_version');
  });
});

const depsSitio = (o: Partial<DepsComprobarSitio> = {}): DepsComprobarSitio => ({
  sitio: { dominio: 'hola.test', https: true, php: '8.4' },
  encendidos: async () => new Set(['nginx', 'php-8.4']),
  caInstalada: async () => true,
  puertosWeb: async () => ({ http: 80, https: 443 }),
  ocupantes: async () => new Map(),
  responde: async () => true,
  ...o,
});

describe('comprobarSitio (final del asistente)', () => {
  it('todo bien: sin bloqueos y la URL https', async () => {
    expect(await comprobarSitio(depsSitio())).toEqual({ url: 'https://hola.test/', bloqueos: [] });
  });

  it('dice qué bloquea: servicio apagado, puerto ajeno y CA sin instalar', async () => {
    const r = await comprobarSitio(
      depsSitio({
        encendidos: async () => new Set(),
        caInstalada: async () => false,
        ocupantes: async () => new Map([[80, 'httpd.exe']]),
      }),
    );
    expect(r.url).toBe('http://hola.test/');
    expect(r.bloqueos).toEqual([
      { tipo: 'puerto', puerto: 80, programa: 'httpd.exe' },
      { tipo: 'servicio_apagado', servicio: 'nginx' },
      { tipo: 'servicio_apagado', servicio: 'php-8.4' },
      { tipo: 'ca' },
    ]);
  });

  it('la versión que pide el proyecto y falta: la dice, y con su PHP sin instalar no dice «PHP apagado»', async () => {
    const r = await comprobarSitio(
      depsSitio({
        encendidos: async () => new Set(['nginx']),
        faltantes: async () => [
          { servicio: 'php', pide: '8.4' },
          { servicio: 'python', pide: '3.12' },
        ],
      }),
    );
    expect(r.bloqueos).toEqual([
      { tipo: 'falta_version', servicio: 'php', pide: '8.4' },
      { tipo: 'falta_version', servicio: 'python', pide: '3.12' },
    ]);
  });

  it('sin bloqueos conocidos pero sin respuesta: lo dice con el puerto; un puerto propio va en la URL', async () => {
    const r = await comprobarSitio(
      depsSitio({
        responde: async () => false,
        puertosWeb: async () => ({ http: 80, https: 8443 }),
      }),
    );
    expect(r).toEqual({
      url: 'https://hola.test:8443/',
      bloqueos: [{ tipo: 'no_responde', puerto: 8443 }],
    });
  });
});

describe('primer sitio sin descargas', () => {
  it('los generadores php y node existen y no descargan nada', () => {
    expect(TIPOS_GENERADOR).toContain('php');
    expect(TIPOS_GENERADOR).toContain('node');
    const base = { nombre: 'hola', carpeta: 'C:/P/hola', base: null, opciones: {} } as const;
    const php = generador('php').pasos({ ...base, tipo: 'php', php: '8.4' });
    expect(php.map((p) => p.tipo)).toEqual(['copiar-plantilla-interna', 'sitio-crear']);
    expect(generador('php').tipoSitio).toBe('personalizado');
    const node = generador('node').pasos({ ...base, tipo: 'node' });
    expect(node.map((p) => p.tipo)).toEqual(['copiar-plantilla-interna', 'sitio-crear']);
    expect(JSON.stringify(node)).toContain('server.js');
    expect(JSON.stringify(node)).not.toContain('npm');
  });

  it('las plantillas escapan el nombre y el servidor Node solo escucha en 127.0.0.1', () => {
    const php = archivosPhp({ nombre: 'hola' })['index.php']!;
    expect(php).toContain('PHP_VERSION');
    expect(php).toContain('htmlspecialchars');
    expect(archivosNode({ nombre: 'hola' })['server.js']).toContain("'127.0.0.1'");
    expect(archivosNode({ nombre: 'a"b' })['package.json']).toContain('"name": "ab"');
  });

  it('un sitio personalizado con PHP abre index.php en «/»; sin repetir un index propio', () => {
    const sitio = {
      id: 'x',
      nombre: 'hola',
      dominio: 'hola.test',
      alias: [],
      carpeta: 'C:/P/hola',
      tipo: 'personalizado',
      php: '8.4',
      https: false,
      reglasExtra: '',
    };
    const o = { puertoNginx: 80, rutasLogs: { acceso: 'a.log', error: 'e.log' } };
    const conf = generarVhost(ConfigSchema.parse({ sitios: [sitio] }).sitios[0]!, o as never);
    expect(conf).toContain('index index.php index.html;');
    const propio = ConfigSchema.parse({ sitios: [{ ...sitio, reglasExtra: 'index inicio.php;' }] })
      .sitios[0]!;
    expect(generarVhost(propio, o as never).match(/index index\.php/g)).toBeNull();
  });
});
