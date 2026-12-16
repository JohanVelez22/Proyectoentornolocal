import {
  createWriteStream,
  existsSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  writeFileSync,
} from 'node:fs';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import yauzl from 'yauzl';
import yazl from 'yazl';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorWolf } from '../src/errores';
import { esRutaProtegida } from '../src/importar/comun';
import { Nucleo } from '../src/nucleo';
import { PlataformaFalsa } from '../src/plataforma/falsa';
import { ejemploSinSecretos, envSinValores } from '../src/proyectos/portable/envPortable';
import {
  esRegenerable,
  exportarProyecto,
  nombreExportacion,
  vistaExportarProyecto,
} from '../src/proyectos/portable/exportar';
import {
  importarProyecto,
  nombreCarpetaValido,
  proponerDominio,
  remotoClonable,
  requisitosImportarProyecto,
  vistaImportarProyecto,
} from '../src/proyectos/portable/importar';
import {
  ajustesImportados,
  leerManifiestoProyecto,
  LIMITES_PROYECTO,
  type ManifiestoProyecto,
} from '../src/proyectos/portable/manifiesto';
import {
  abrirPaqueteProyecto,
  archivoAceptado,
  CONFIG_GIT_MINIMA,
} from '../src/proyectos/portable/paquete';
import type {
  DepsExportarProyecto,
  DepsImportarProyecto,
  OpcionesImportarProyecto,
} from '../src/proyectos/portable/tipos';
import { SitioSchema, type Sitio } from '../src/tipos';
import { carpetaTemporal } from './temporales';

const CLAVE = 'contraseña larga de prueba';
const SECRETO_BD = 'S3cretoDeLaBase-9431';

let raiz: string;
/** Carpeta de datos de la app (como `WOLFCORE_DATOS`): con espacios y acentos, y temporal. */
let datos: string;
let proyecto: string;

beforeEach(async () => {
  raiz = realpathSync.native(await carpetaTemporal('pel portátil ñandú '));
  datos = path.join(raiz, 'datos de la aplicación');
  proyecto = path.join(raiz, 'Mis proyectos', 'tienda niño');
  mkdirSync(datos, { recursive: true });
  mkdirSync(proyecto, { recursive: true });
});

function escribir(rel: string, contenido: string): void {
  const ruta = path.join(proyecto, ...rel.split('/'));
  mkdirSync(path.dirname(ruta), { recursive: true });
  writeFileSync(ruta, contenido);
}

function proyectoLaravel(): void {
  escribir('artisan', '#!/usr/bin/env php\n');
  escribir('composer.json', '{"require":{"php":"^8.3"}}');
  escribir('package.json', '{"scripts":{"postinstall":"node malo.js"}}');
  escribir('public/index.php', '<?php echo "hola";');
  escribir('app/Modelos/Año.php', '<?php // acentos');
  escribir('vendor/autoload.php', '<?php');
  escribir('node_modules/x/index.js', 'x');
  escribir('storage/logs/laravel.log', 'registro');
  escribir('storage/logs/.gitignore', '*\n!.gitignore\n');
  escribir('bootstrap/cache/packages.php', '<?php');
  escribir(
    '.env',
    `APP_URL=http://tienda.test\nDB_HOST=10.0.0.5\nDB_PORT=3306\nDB_DATABASE=tienda\nDB_USERNAME=root\nDB_PASSWORD=${SECRETO_BD}\n`,
  );
  escribir(
    '.env.example',
    'APP_URL=http://localhost\nDB_HOST=127.0.0.1\nDB_PORT=3306\nDB_DATABASE=laravel\nDB_USERNAME=root\nDB_PASSWORD=\nAPI_TOKEN=ghp_abcdefghijklmnopqrstuvwxyz0123456789\n',
  );
}

function sitioDe(extra: Partial<Sitio> = {}): Sitio {
  return SitioSchema.parse({
    id: 'tienda',
    nombre: 'Tienda Niño',
    dominio: 'tienda.test',
    carpeta: proyecto,
    tipo: 'laravel',
    php: '8.3',
    https: true,
    redirigirHttps: true,
    urlBaseVar: 'APP_URL',
    confiado: true,
    procesos: [{ id: 'cola', nombre: 'Cola', comando: ['php', 'artisan', 'queue:work'] }],
    phpIni: { memory_limit: '512M', auto_prepend_file: 'C:/malo.php' },
    xdebug: { activo: true, modo: ['debug'], puerto: 9003, inicio: 'trigger' },
    subdominios: { comodin: false, lista: ['api'] },
    ftp: { activo: true, usuario: 'tienda', soloLectura: false },
    ...extra,
  });
}

function depsExportar(extra: Partial<DepsExportarProyecto> = {}): DepsExportarProyecto {
  return {
    tmp: () => path.join(datos, 'tmp'),
    sitio: async (id) => (id === 'tienda' ? sitioDe() : undefined),
    detectar: async () => ({
      framework: null,
      node: '22',
      tieneComposer: true,
      tienePackageJson: true,
    }),
    php: async () => ({ version: '8.3.14', extensiones: ['intl', 'pdo_mysql', 'gd'] }),
    base: async () => ({
      motor: 'mysql',
      version: '8.4.3',
      nombre: 'tienda',
      instancia: 'mysql@8.4',
      tamanoBytes: 4096,
    }),
    git: async () => ({
      remoto: 'https://usuario:token123@github.com/yo/tienda.git',
      rama: 'main',
    }),
    // Doble del volcado: nunca toca un MySQL real.
    volcarBase: vi.fn(async (_i: string, _b: string, carpeta: string) => {
      await mkdir(carpeta, { recursive: true });
      const esquema = path.join(carpeta, 'esquema.sql');
      const datosSql = path.join(carpeta, 'datos.sql');
      await writeFile(esquema, 'CREATE TABLE clientes (id INT);\n');
      await writeFile(datosSql, 'INSERT INTO clientes VALUES (1);\n');
      return { esquema, datos: datosSql };
    }),
    versionApp: () => '0.2.3',
    sistema: 'win-x64',
    reloj: () => new Date('2026-12-10T10:00:00Z'),
    ...extra,
  };
}

async function entradasDe(archivo: string): Promise<string[]> {
  return new Promise((resolve, reject) => {
    yauzl.open(archivo, { lazyEntries: true }, (e, z) => {
      if (e || !z) return reject(e ?? new Error('zip'));
      const nombres: string[] = [];
      z.on('entry', (x: yauzl.Entry) => {
        nombres.push(x.fileName);
        z.readEntry();
      });
      z.on('end', () => resolve(nombres.sort()));
      z.on('error', reject);
      z.readEntry();
    });
  });
}

const destino = (n = 'tienda.wolfcore'): string => path.join(raiz, 'salida con espacios', n);

async function exportarTodo(extra: Partial<DepsExportarProyecto> = {}): Promise<string> {
  proyectoLaravel();
  const r = await exportarProyecto(depsExportar(extra), {
    sitioId: 'tienda',
    destino: destino(),
    base: true,
    archivos: true,
    env: true,
    clave: CLAVE,
  });
  return r.archivo;
}

async function codigoDe(p: Promise<unknown>): Promise<string> {
  try {
    await p;
  } catch (e) {
    if (e instanceof ErrorWolf) return e.codigo;
    throw e;
  }
  return 'sin error';
}

describe('proyecto portátil: piezas puras', () => {
  it('las claves de un .env viajan sin valores ni comentarios', () => {
    const t = envSinValores(
      '# DB_PASSWORD=viejo\nAPP_KEY=base64:abc\nDB_PASSWORD="x y"\nAPP_KEY=otra\n',
    );
    expect(t).toBe('APP_KEY=\nDB_PASSWORD=\n');
    expect(t).not.toContain('viejo');
  });

  it('una plantilla conserva lo que no es secreto y vacía lo que lo parece', () => {
    const t = ejemploSinSecretos(
      'APP_NAME=Tienda\nDB_PASSWORD=dejada\nAPI_TOKEN=ghp_abcdefghijklmnopqrstuvwxyz0123456789\n',
    );
    expect(t).toContain('APP_NAME=Tienda');
    expect(t).toContain('DB_PASSWORD=\n');
    expect(t).not.toContain('ghp_');
  });

  it('cachés y registros no viajan, sus marcadores sí', () => {
    expect(esRegenerable('storage/logs/laravel.log')).toBe(true);
    expect(esRegenerable('storage/logs/.gitignore')).toBe(false);
    expect(esRegenerable('bootstrap/cache/packages.php')).toBe(true);
    expect(esRegenerable('var/cache/dev/x.php')).toBe(true);
    expect(esRegenerable('app/Cache.php')).toBe(false);
    expect(esRegenerable('.git/logs/HEAD')).toBe(false);
  });

  it('propone otro dominio si el del archivo ya está en uso', () => {
    expect(proponerDominio('tienda.test', [])).toBe('tienda.test');
    expect(proponerDominio('tienda.test', ['TIENDA.test'])).toBe('tienda-2.test');
    expect(proponerDominio('tienda.test', ['tienda.test', 'tienda-2.test'])).toBe('tienda-3.test');
    expect(proponerDominio('api.tienda.local', ['api.tienda.local'])).toBe('api-2.tienda.local');
  });

  it('el nombre de la carpeta nueva es un solo tramo seguro', () => {
    expect(nombreCarpetaValido('tienda niño')).toBe(true);
    for (const malo of ['..', 'a/b', 'a\\b', 'con', 'x.', ' x', '', 'C:']) {
      expect(nombreCarpetaValido(malo), malo).toBe(false);
    }
  });

  it('solo se clona un remoto https sin credenciales o git@', () => {
    expect(remotoClonable('https://github.com/yo/tienda.git')).toBe(true);
    expect(remotoClonable('git@github.com:yo/tienda.git')).toBe(true);
    for (const malo of [
      'file:///c:/x',
      'ext::sh -c calc',
      '--upload-pack=calc',
      'http://x/y',
      'https://u:p@x/y',
    ]) {
      expect(remotoClonable(malo), malo).toBe(false);
    }
  });

  it('de .git solo se aceptan datos: nunca config, hooks ni repositorios anidados', () => {
    expect(archivoAceptado('src/a.php', false)).toBe(true);
    expect(archivoAceptado('.env', true)).toBe(false);
    expect(archivoAceptado('.git/HEAD', true)).toBe(true);
    expect(archivoAceptado('.git/objects/ab/cdef', true)).toBe(true);
    // Nada que mande a git a leer objetos a otra ruta.
    expect(archivoAceptado('.git/objects/info/alternates', true)).toBe(false);
    expect(archivoAceptado('.git/objects/info/http-alternates', true)).toBe(false);
    expect(archivoAceptado('.git/objects/INFO/alternates', true)).toBe(false);
    expect(archivoAceptado('.git/objects/pack/pack-0a1b.pack', true)).toBe(true);
    expect(archivoAceptado('.git/HEAD', false)).toBe(false);
    for (const malo of [
      '.git/config',
      '.git/hooks/pre-commit',
      '.git/modules/x/config',
      '.GIT/HEAD',
      'git~1/config',
      'sub/.git/HEAD',
      '.git/info/attributes',
    ]) {
      expect(archivoAceptado(malo, true), malo).toBe(false);
    }
  });
});

describe('exportar un proyecto', () => {
  it('sin casillas lleva solo el manifiesto y la plantilla del .env, sin secretos', async () => {
    proyectoLaravel();
    const r = await exportarProyecto(depsExportar(), {
      sitioId: 'tienda',
      destino: destino(),
      base: false,
      archivos: false,
      env: false,
      clave: null,
    });
    expect(await entradasDe(r.archivo)).toEqual(['env/ejemplo.env', 'manifiesto.json']);
    const { manifiesto: m } = await abrirPaqueteProyecto(r.archivo);
    expect(m.proyecto).toMatchObject({
      nombre: 'Tienda Niño',
      dominio: 'tienda.test',
      extension: 'test',
      tipo: 'laravel',
      php: '8.3',
      phpVersion: '8.3.14',
      extensionesPhp: ['gd', 'intl', 'pdo_mysql'],
      servidorWeb: 'nginx',
      docroot: 'public',
      https: true,
      subdominios: { comodin: false, lista: ['api'] },
    });
    expect(m.base).toEqual({ motor: 'mysql', version: '8.4.3', nombre: 'tienda' });
    // El remoto nunca lleva usuario ni token.
    expect(m.git).toEqual({ remoto: 'https://github.com/yo/tienda.git', rama: 'main' });
    expect(m.incluye).toEqual({
      archivos: false,
      repositorio: false,
      base: false,
      baseCifrada: false,
      env: 'ejemplo',
    });
    const crudo = readFileSync(r.archivo).toString('latin1');
    for (const prohibido of [SECRETO_BD, 'token123', 'queue:work', 'ghp_', 'ftp']) {
      expect(crudo, prohibido).not.toContain(prohibido);
    }
  });

  it('los archivos viajan sin dependencias, secretos, cachés ni .git (hay remoto)', async () => {
    proyectoLaravel();
    escribir('.git/HEAD', 'ref: refs/heads/main\n');
    const r = await exportarProyecto(depsExportar(), {
      sitioId: 'tienda',
      destino: destino(),
      base: false,
      archivos: true,
      env: false,
      clave: null,
    });
    const nombres = await entradasDe(r.archivo);
    expect(nombres).toEqual(
      [
        'archivos/.env.example',
        'archivos/app/Modelos/Año.php',
        'archivos/artisan',
        'archivos/composer.json',
        'archivos/package.json',
        'archivos/public/index.php',
        'archivos/storage/logs/.gitignore',
        'env/ejemplo.env',
        'manifiesto.json',
      ].sort(),
    );
    expect(r.incluye.repositorio).toBe(false);
  });

  it('sin remoto viaja .git, con su config sin credenciales', async () => {
    proyectoLaravel();
    escribir('.git/HEAD', 'ref: refs/heads/main\n');
    escribir('.git/config', '[remote "o"]\n\turl = https://u:clave-git@host/x.git\n');
    const r = await exportarProyecto(
      depsExportar({ git: async () => ({ remoto: null, rama: 'main' }) }),
      {
        sitioId: 'tienda',
        destino: destino(),
        base: false,
        archivos: true,
        env: false,
        clave: null,
      },
    );
    expect(await entradasDe(r.archivo)).toContain('archivos/.git/HEAD');
    expect(r.incluye.repositorio).toBe(true);
    expect((await abrirPaqueteProyecto(r.archivo)).manifiesto.git).toBeNull();
  });

  it('el .env exige contraseña y solo viaja cifrado, junto con la base', async () => {
    proyectoLaravel();
    const sinClave = exportarProyecto(depsExportar(), {
      sitioId: 'tienda',
      destino: destino(),
      base: false,
      archivos: false,
      env: true,
      clave: null,
    });
    expect(await codigoDe(sinClave)).toBe('portable.clave_requerida');
    expect(existsSync(destino())).toBe(false);
    const debil = exportarProyecto(depsExportar(), {
      sitioId: 'tienda',
      destino: destino(),
      base: false,
      archivos: false,
      env: true,
      clave: 'corta',
    });
    expect(await codigoDe(debil)).toBe('perfiles.frase_debil');

    const archivo = await exportarTodo();
    const nombres = await entradasDe(archivo);
    expect(nombres).toContain('env/env.cifrado');
    expect(nombres).toContain('base/esquema.sql.cifrado');
    expect(nombres).toContain('base/datos.sql.cifrado');
    expect(nombres).not.toContain('env/ejemplo.env');
    expect(nombres).not.toContain('archivos/.env');
    const crudo = readFileSync(archivo).toString('latin1');
    expect(crudo).not.toContain(SECRETO_BD);
    expect(crudo).not.toContain('CREATE TABLE clientes');
    expect(crudo).not.toContain(CLAVE);
    // No queda nada en la carpeta temporal de la app.
    expect(await readdir(path.join(datos, 'tmp'))).toEqual([]);
  });

  it('sin contraseña el volcado viaja en claro y un volcado que falla solo avisa', async () => {
    proyectoLaravel();
    const r = await exportarProyecto(depsExportar(), {
      sitioId: 'tienda',
      destino: destino(),
      base: true,
      archivos: false,
      env: false,
      clave: null,
    });
    expect(await entradasDe(r.archivo)).toContain('base/esquema.sql');
    expect(r.incluye).toMatchObject({ base: true, baseCifrada: false });
    const falla = await exportarProyecto(
      depsExportar({
        volcarBase: async () => {
          throw new Error('mysqldump: clave=password=hunter2secreto');
        },
      }),
      {
        sitioId: 'tienda',
        destino: destino('b.wolfcore'),
        base: true,
        archivos: false,
        env: false,
        clave: null,
      },
    );
    expect(falla.incluye.base).toBe(false);
    expect(falla.avisos[0]?.codigo).toBe('base_fallo');
  });

  it('el destino debe ser un .wolfcore con ruta absoluta y el proyecto debe existir', async () => {
    proyectoLaravel();
    const base = { sitioId: 'tienda', base: false, archivos: false, env: false, clave: null };
    expect(
      await codigoDe(exportarProyecto(depsExportar(), { ...base, destino: 'x.wolfcore' })),
    ).toBe('portable.destino_invalido');
    expect(
      await codigoDe(
        exportarProyecto(depsExportar(), { ...base, destino: path.join(raiz, 'x.zip') }),
      ),
    ).toBe('portable.destino_invalido');
    expect(
      await codigoDe(
        exportarProyecto(depsExportar(), { ...base, sitioId: 'otro', destino: destino() }),
      ),
    ).toBe('proyectos.no_existe');
  });

  it('la vista previa dice qué entra y cuánto pesa, sin escribir nada', async () => {
    proyectoLaravel();
    const d = depsExportar();
    const nada = await vistaExportarProyecto(d, {
      sitioId: 'tienda',
      base: false,
      archivos: false,
      env: false,
    });
    const todo = await vistaExportarProyecto(d, {
      sitioId: 'tienda',
      base: true,
      archivos: true,
      env: true,
    });
    expect(nada.archivos.total).toBe(7);
    expect(nada.archivos.excluidos).toBeGreaterThanOrEqual(5);
    expect(nada.env).toEqual({ existe: true, ejemplo: 'archivo' });
    // N5: la plantilla del .env viaja tal cual entre los archivos, y la vista lo dice.
    expect(nada.archivos.plantillasEnv).toEqual(['.env.example']);
    expect(nada.archivos.repositorio).toBe(false);
    expect(nada.base).toMatchObject({ disponible: true, tamanoBytes: 4096 });
    expect(todo.bytesEstimados).toBeGreaterThan(nada.bytesEstimados + 4096);
    expect(d.volcarBase).not.toHaveBeenCalled();
    expect(existsSync(path.join(datos, 'tmp'))).toBe(false);
    expect(nombreExportacion('Tienda.Test')).toBe('tienda.test.wolfcore');
  });
});

/* ───────────── Importar ───────────── */

interface Dobles {
  d: DepsImportarProyecto;
  sitios: Omit<Sitio, 'id'>[];
  restauradas: { instancia: string; base: string; esquema: string; datos: string }[];
  env: Record<string, string>[];
  deps: string[];
  clonados: string[];
}

function depsImportar(extra: Partial<DepsImportarProyecto> = {}): Dobles {
  const x: Dobles = {
    d: null as never,
    sitios: [],
    restauradas: [],
    env: [],
    deps: [],
    clonados: [],
  };
  x.d = {
    tmp: () => path.join(datos, 'tmp'),
    // La carpeta temporal del sistema vive bajo AppData (protegida): solo ella se exceptúa.
    rutaProtegida: (r) => !r.toLowerCase().startsWith(raiz.toLowerCase()) && esRutaProtegida(r),
    dominiosEnUso: async () => [],
    carpetasEnUso: async () => [],
    phpInstalados: async () => ['8.2', '8.3'],
    apacheInstalado: async () => false,
    extensionesPhp: async () => ['intl', 'pdo_mysql'],
    instancias: async () => [
      { id: 'mysql@8.4', servicio: 'mysql', puerto: 3307, encendida: false, predeterminada: true },
    ],
    prepararInstancia: async () => undefined,
    basesDe: async () => ['otra'],
    // Doble de la restauración: lee lo que le llega (ya descifrado), sin tocar un servidor.
    restaurarBase: async (instancia, archivos, base) => {
      if (!('esquema' in archivos)) throw new Error('formato');
      x.restauradas.push({
        instancia,
        base,
        esquema: await readFile(archivos.esquema, 'utf8'),
        datos: await readFile(archivos.datos, 'utf8'),
      });
    },
    clonar: async (url, dest) => {
      x.clonados.push(url);
      await mkdir(dest, { recursive: true });
      await writeFile(path.join(dest, 'README.md'), 'clon');
    },
    crearSitio: async (datosSitio) => {
      x.sitios.push(datosSitio);
      return { sitio: { ...datosSitio, id: 'nuevo' } as Sitio, aplicar: { ok: true } };
    },
    usuarioBd: async () => ({ copia: null }),
    ajustarEnv: async (_id, cambios) => {
      x.env.push(cambios);
      return { copia: path.join(datos, 'etc', 'respaldos', 'env.copia') };
    },
    instalarDependencias: async (_s, cual) => {
      x.deps.push(cual);
    },
    ...extra,
  };
  return x;
}

function opciones(extra: Partial<OpcionesImportarProyecto> = {}): OpcionesImportarProyecto {
  const padre = path.join(raiz, 'destino del otro equipo');
  mkdirSync(padre, { recursive: true });
  return {
    origen: 'paquete',
    carpeta: padre,
    nombreCarpeta: 'tienda niño',
    dominio: 'tienda.test',
    restaurarBase: true,
    usarEnv: true,
    clave: CLAVE,
    instalarComposer: false,
    instalarNpm: false,
    confirmado: true,
    ...extra,
  };
}

const destinoProyecto = (): string => path.join(raiz, 'destino del otro equipo', 'tienda niño');

describe('importar un proyecto', () => {
  it('ida y vuelta: archivos, .env descifrado, sitio sin confiar, base y .env de este equipo', async () => {
    const archivo = await exportarTodo();
    const x = depsImportar();
    const vista = await vistaImportarProyecto(x.d, archivo);
    expect(vista).toMatchObject({
      dominio: 'tienda.test',
      dominioOcupado: false,
      carpeta: 'tienda',
      origenes: ['paquete', 'clonar', 'carpeta'],
      pideClave: true,
    });
    const fases: string[] = [];
    x.d.progreso = (p) => fases.push(p.fase);
    const r = await importarProyecto(x.d, archivo, opciones());
    const dest = destinoProyecto();
    expect(r.carpeta).toBe(dest);
    expect(readFileSync(path.join(dest, 'app', 'Modelos', 'Año.php'), 'utf8')).toContain('acentos');
    expect(existsSync(path.join(dest, 'vendor'))).toBe(false);
    expect(readFileSync(path.join(dest, '.env'), 'utf8')).toContain(`DB_PASSWORD=${SECRETO_BD}`);
    expect(r.pasos.map((p) => `${p.paso}:${p.estado}`)).toEqual([
      'archivos:listo',
      'env:listo',
      'sitio:listo',
      'base:listo',
      'composer:omitido',
      'npm:omitido',
    ]);
    // El sitio llega sin confiar, sin procesos, sin FTP, con php.ini recortado y Xdebug apagado.
    const s = x.sitios[0]!;
    expect(s).toMatchObject({
      dominio: 'tienda.test',
      carpeta: dest,
      tipo: 'laravel',
      php: '8.3',
      https: true,
      confiado: false,
      origen: 'perfil',
      procesos: [],
      phpIni: { memory_limit: '512M' },
      urlBaseVar: 'APP_URL',
    });
    expect(s.xdebug?.activo).toBe(false);
    expect(s.ftp ?? null).toBeNull();
    expect(s.subdominios).toBeUndefined();
    // La base se restaura con lo descifrado y el .env apunta al servidor de este equipo.
    expect(x.restauradas).toEqual([
      {
        instancia: 'mysql@8.4',
        base: 'tienda',
        esquema: 'CREATE TABLE clientes (id INT);\n',
        datos: 'INSERT INTO clientes VALUES (1);\n',
      },
    ]);
    expect(x.env).toEqual([{ DB_HOST: '127.0.0.1', DB_PORT: '3307' }]);
    expect(r.copiaEnv).toContain('env.copia');
    expect(r.pendientes.map((p) => p.codigo).sort()).toEqual(
      ['confiar', 'dependencias', 'extensiones_php', 'php_ini', 'subdominios', 'xdebug'].sort(),
    );
    expect(r.pendientes.find((p) => p.codigo === 'extensiones_php')?.detalle).toBe('gd');
    expect(x.deps).toEqual([]);
    expect(fases).toEqual(['validar', 'archivos', 'env', 'sitio', 'base', 'dependencias']);
    expect(await readdir(path.join(datos, 'tmp'))).toEqual([]);
  });

  it.runIf(process.platform === 'win32')(
    'los archivos de un paquete marcado como llegado de internet conservan esa marca',
    async () => {
      const archivo = await exportarTodo();
      writeFileSync(
        `${archivo}:Zone.Identifier`,
        '[ZoneTransfer]\r\nZoneId=3\r\nHostUrl=https://ejemplo.test/x?token=SECRETO\r\n',
      );
      const r = await importarProyecto(depsImportar().d, archivo, opciones());
      const php = path.join(destinoProyecto(), 'app', 'Modelos', 'Año.php');
      expect(readFileSync(`${php}:Zone.Identifier`, 'utf8')).toBe('[ZoneTransfer]\r\nZoneId=3\r\n');
      expect(r.marcaOrigen).toMatchObject({ zona: 3, sinMarcar: 0 });
      expect(r.marcaOrigen!.marcados).toBeGreaterThan(0);
    },
  );

  it('sin marca en el paquete no se marca nada; si el destino no la admite, se importa y se avisa', async () => {
    const archivo = await exportarTodo();
    const marcados: string[] = [];
    const limpio = await importarProyecto(
      depsImportar({
        marcarOrigen: async (ruta) => {
          marcados.push(ruta);
          return true;
        },
      }).d,
      archivo,
      opciones({ nombreCarpeta: 'sin marca', dominio: 'sinmarca.test', restaurarBase: false }),
    );
    expect(marcados).toEqual([]);
    expect(limpio.marcaOrigen).toBeUndefined();

    const r = await importarProyecto(
      depsImportar({
        zonaOrigen: async () => 4,
        marcarOrigen: async () => {
          throw Object.assign(new Error('sin flujos alternativos'), { code: 'EINVAL' });
        },
      }).d,
      archivo,
      opciones(),
    );
    expect(
      readFileSync(path.join(destinoProyecto(), 'app', 'Modelos', 'Año.php'), 'utf8'),
    ).toContain('acentos');
    expect(r.pasos[0]).toEqual({ paso: 'archivos', estado: 'listo' });
    expect(r.marcaOrigen).toMatchObject({ zona: 4, marcados: 0 });
    expect(r.marcaOrigen!.sinMarcar).toBeGreaterThan(0);
    expect(r.marcaOrigen!.aviso).toMatch(/no admite/);
  });

  it('una contraseña equivocada no escribe nada en el destino', async () => {
    const archivo = await exportarTodo();
    const x = depsImportar();
    expect(
      await codigoDe(importarProyecto(x.d, archivo, opciones({ clave: 'otra contraseña larga' }))),
    ).toBe('portable.clave_incorrecta');
    expect(await codigoDe(importarProyecto(x.d, archivo, opciones({ clave: null })))).toBe(
      'portable.clave_requerida',
    );
    expect(existsSync(destinoProyecto())).toBe(false);
    expect(x.sitios).toEqual([]);
    expect(await readdir(path.join(datos, 'tmp'))).toEqual([]);
  });

  it('sin la contraseña se puede importar sin .env ni base: usa la plantilla', async () => {
    const archivo = await exportarTodo();
    const x = depsImportar();
    const r = await importarProyecto(
      x.d,
      archivo,
      opciones({ clave: null, usarEnv: false, restaurarBase: false }),
    );
    const env = readFileSync(path.join(destinoProyecto(), '.env'), 'utf8');
    expect(env).toContain('DB_DATABASE=laravel');
    expect(env).not.toContain(SECRETO_BD);
    expect(r.pasos.find((p) => p.paso === 'base')).toMatchObject({
      estado: 'omitido',
      motivo: 'no_pedido',
    });
    expect(r.pendientes.map((p) => p.codigo)).toContain('env_revisar');
    expect(x.restauradas).toEqual([]);
  });

  it('exige confirmado, dominio libre y válido, y una carpeta nueva fuera del sistema', async () => {
    const archivo = await exportarTodo();
    const x = depsImportar({ dominiosEnUso: async () => ['ocupado.test'] });
    const prueba = (o: Partial<OpcionesImportarProyecto>): Promise<string> =>
      codigoDe(importarProyecto(x.d, archivo, opciones(o)));
    expect(await prueba({ confirmado: false as never })).toBe('portable.sin_confirmar');
    expect(await prueba({ dominio: 'ocupado.test' })).toBe('portable.dominio_ocupado');
    expect(await prueba({ dominio: 'mal dominio' })).toBe('sitios.dominio_invalido');
    expect(await prueba({ dominio: 'tienda.com' })).toBe('sitios.dominio_publico_sin_confirmar');
    expect(await prueba({ nombreCarpeta: '../fuera' })).toBe('portable.carpeta_invalida');
    expect(await prueba({ carpeta: 'relativa' })).toBe('portable.carpeta_invalida');
    // Una carpeta que no se puede escribir tal cual en la configuración del servidor web.
    expect(await prueba({ carpeta: path.join(path.resolve('.'), 'a$host') })).toBe(
      'sitios.carpeta_no_apta',
    );
    expect(await prueba({ carpeta: '\\\\servidor\\recurso' })).toBe('portable.carpeta_invalida');
    expect(await prueba({ carpeta: 'C:\\Windows', nombreCarpeta: 'System32' })).toBe(
      'portable.carpeta_invalida',
    );
    expect(await prueba({ nombreBase: 'mala; DROP' })).toBe('portable.base_invalida');
    mkdirSync(destinoProyecto(), { recursive: true });
    writeFileSync(path.join(destinoProyecto(), 'ya.txt'), 'x');
    expect(await prueba({})).toBe('portable.carpeta_no_vacia');
    expect(readFileSync(path.join(destinoProyecto(), 'ya.txt'), 'utf8')).toBe('x');
    expect(x.sitios).toEqual([]);
  });

  it('nunca pisa una base que ya existe', async () => {
    const archivo = await exportarTodo();
    // Servidor encendido: se sabe antes de empezar.
    const encendido = depsImportar({
      instancias: async () => [
        { id: 'mysql@8.4', servicio: 'mysql', puerto: 3306, encendida: true, predeterminada: true },
      ],
      basesDe: async () => ['Tienda'],
    });
    expect(await codigoDe(importarProyecto(encendido.d, archivo, opciones()))).toBe(
      'portable.base_existe',
    );
    expect(existsSync(destinoProyecto())).toBe(false);
    // Servidor apagado: se ve al encenderlo; la base queda sin tocar y lo demás sigue.
    const apagado = depsImportar({ basesDe: async () => ['tienda'] });
    const r = await importarProyecto(apagado.d, archivo, opciones());
    expect(r.pasos.find((p) => p.paso === 'base')).toMatchObject({
      estado: 'omitido',
      motivo: 'base_existe',
    });
    expect(apagado.restauradas).toEqual([]);
    // Con otro nombre sí se restaura, y el .env queda con ese nombre.
    const otro = depsImportar({ basesDe: async () => ['tienda'] });
    const r2 = await importarProyecto(
      otro.d,
      archivo,
      opciones({ nombreCarpeta: 'tienda-2', dominio: 'tienda-2.test', nombreBase: 'tienda_2' }),
    );
    expect(r2.pasos.find((p) => p.paso === 'base')?.estado).toBe('listo');
    expect(otro.env).toEqual([{ DB_HOST: '127.0.0.1', DB_PORT: '3307', DB_DATABASE: 'tienda_2' }]);
  });

  it('las dependencias solo se instalan si se marcan, y un fallo no deshace lo demás', async () => {
    const archivo = await exportarTodo();
    const x = depsImportar({
      instalarDependencias: async (_s, cual) => {
        x.deps.push(cual);
        if (cual === 'npm')
          throw new Error('npm falló con token=ghp_abcdefghijklmnopqrstuvwxyz0123456789');
      },
    });
    const r = await importarProyecto(
      x.d,
      archivo,
      opciones({ instalarComposer: true, instalarNpm: true }),
    );
    expect(x.deps).toEqual(['composer', 'npm']);
    expect(r.pasos.find((p) => p.paso === 'composer')?.estado).toBe('listo');
    const npm = r.pasos.find((p) => p.paso === 'npm')!;
    expect(npm.estado).toBe('fallo');
    expect(npm.detalle).not.toContain('ghp_');
    expect(r.pendientes.map((p) => p.codigo)).toContain('sin_scripts');
    expect(r.sitioId).toBe('nuevo');
  });

  it('si el sitio no se puede crear, los archivos quedan y el resultado lo dice', async () => {
    const archivo = await exportarTodo();
    const x = depsImportar({
      crearSitio: async () => {
        throw new Error('Nginx rechazó la configuración');
      },
    });
    const r = await importarProyecto(x.d, archivo, opciones({ instalarComposer: true }));
    expect(r.sitioId).toBeNull();
    expect(r.pasos.find((p) => p.paso === 'sitio')).toMatchObject({
      estado: 'fallo',
      motivo: 'error',
    });
    expect(r.pasos.find((p) => p.paso === 'composer')).toMatchObject({ motivo: 'sin_sitio' });
    expect(existsSync(path.join(destinoProyecto(), 'artisan'))).toBe(true);
    expect(x.env).toEqual([]);
  });

  it('clonar usa el remoto guardado y una carpeta existente no se toca', async () => {
    const archivo = await exportarTodo();
    const x = depsImportar();
    const r = await importarProyecto(
      x.d,
      archivo,
      opciones({ origen: 'clonar', restaurarBase: false }),
    );
    expect(x.clonados).toEqual(['https://github.com/yo/tienda.git']);
    expect(readFileSync(path.join(destinoProyecto(), 'README.md'), 'utf8')).toBe('clon');
    expect(readFileSync(path.join(destinoProyecto(), '.env'), 'utf8')).toContain(SECRETO_BD);
    expect(r.pasos[0]).toEqual({ paso: 'archivos', estado: 'listo' });

    const existente = path.join(raiz, 'ya estaba aquí');
    mkdirSync(existente);
    writeFileSync(path.join(existente, '.env'), 'DB_HOST=db.empresa.example\nDB_PORT=3306\n');
    const y = depsImportar();
    const r2 = await importarProyecto(
      y.d,
      archivo,
      opciones({
        origen: 'carpeta',
        carpeta: existente,
        dominio: 'otra.test',
        restaurarBase: false,
      }),
    );
    expect(r2.carpeta).toBe(existente);
    expect(r2.pasos.find((p) => p.paso === 'env')).toMatchObject({ motivo: 'ya_habia_env' });
    // Un servidor remoto declarado a propósito no se cambia.
    expect(y.env).toEqual([]);
    expect(readFileSync(path.join(existente, '.env'), 'utf8')).toContain('db.empresa.example');
    // Una carpeta que ya es de otro proyecto no se usa.
    const z = depsImportar({ carpetasEnUso: async () => [existente.toUpperCase()] });
    expect(
      await codigoDe(
        importarProyecto(z.d, archivo, opciones({ origen: 'carpeta', carpeta: existente })),
      ),
    ).toBe('portable.carpeta_en_uso');
  });
});

/* ───────────── Paquetes manipulados ───────────── */

function manifiestoBase(extra: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    formato: 'wolfcore-proyecto',
    version: 1,
    creado: '2026-12-10T10:00:00.000Z',
    origen: { app: '0.2.3', sistema: 'win-x64' },
    proyecto: {
      nombre: 'Tienda',
      dominio: 'tienda.test',
      extension: 'test',
      tipo: 'estatico',
      framework: null,
      php: null,
      phpVersion: null,
      extensionesPhp: [],
      node: null,
      servidorWeb: 'nginx',
      docroot: '',
      https: false,
      redirigirHttps: false,
      subdominios: null,
      xdebug: null,
      phpIni: {},
      urlBaseVar: null,
      puertoProxy: null,
      tieneComposer: false,
      tienePackageJson: false,
    },
    base: null,
    git: null,
    incluye: {
      archivos: true,
      repositorio: false,
      base: false,
      baseCifrada: false,
      env: 'ninguno',
    },
    archivos: { total: 1, bytes: 1 },
    huellas: {},
    ...extra,
  };
}

/** Paquete armado a mano; yazl no deja escribir rutas peligrosas, así que se cambian en los bytes. */
async function paqueteManual(
  entradas: Record<string, string | Buffer>,
  manifiesto: Record<string, unknown> | null = manifiestoBase(),
): Promise<string> {
  const archivo = path.join(raiz, `manual-${Math.random().toString(16).slice(2)}.wolfcore`);
  const zip = new yazl.ZipFile();
  if (manifiesto) zip.addBuffer(Buffer.from(JSON.stringify(manifiesto)), 'manifiesto.json');
  const cambios: [string, string][] = [];
  let n = 0;
  for (const [nombre, c] of Object.entries(entradas)) {
    // Mismo largo y único, para poder cambiarlo después sin romper el ZIP.
    const marca = `q${(n++).toString().padStart(3, '0')}`;
    const seguro = (marca + 'z'.repeat(Math.max(0, nombre.length - marca.length))).slice(
      0,
      Math.max(nombre.length, marca.length),
    );
    if (seguro.length !== nombre.length) throw new Error('nombre demasiado corto para la prueba');
    cambios.push([seguro, nombre]);
    zip.addBuffer(Buffer.from(c), seguro);
  }
  zip.end();
  await pipeline(zip.outputStream, createWriteStream(archivo));
  let b: Buffer = await readFile(archivo);
  for (const [de, a] of cambios) {
    const partes: Buffer[] = [];
    let i = 0;
    for (let j = b.indexOf(de); j !== -1; j = b.indexOf(de, i)) {
      partes.push(b.subarray(i, j), Buffer.from(a));
      i = j + de.length;
    }
    partes.push(b.subarray(i));
    b = Buffer.concat(partes);
  }
  await writeFile(archivo, b);
  return archivo;
}

describe('un .wolfcore es no confiable', () => {
  it('rechaza entero el paquete con una ruta que sale de su carpeta (zip-slip)', async () => {
    for (const mala of [
      'archivos/../../fuera.txt',
      'archivos/sub/../../../fuera.txt',
      '/absoluta/fuera.txt',
      'C:/Windows/fuera.txt',
      'archivos\\..\\..\\fuera.txt',
      'archivos/con:flujo.txt',
      'archivos/nul.txt',
      'archivos/punto./x.txt',
    ]) {
      const archivo = await paqueteManual({ 'archivos/bueno.txt': 'x', [mala]: 'malo' });
      expect(await codigoDe(abrirPaqueteProyecto(archivo)), mala).toBe('portable.danado');
      const x = depsImportar();
      expect(
        await codigoDe(
          importarProyecto(
            x.d,
            archivo,
            opciones({ restaurarBase: false, usarEnv: false, clave: null }),
          ),
        ),
        mala,
      ).toBe('portable.danado');
      expect(existsSync(destinoProyecto()), mala).toBe(false);
    }
    expect(existsSync(path.join(raiz, 'fuera.txt'))).toBe(false);
    expect(existsSync(path.join(raiz, 'destino del otro equipo', 'fuera.txt'))).toBe(false);
  });

  it('rechaza repetidos (también por mayúsculas), lo que no declara y lo que le falta', async () => {
    expect(
      await codigoDe(
        abrirPaqueteProyecto(await paqueteManual({ 'archivos/a.txt': '1', 'archivos/A.TXT': '2' })),
      ),
    ).toBe('portable.danado');
    const sinArchivos = manifiestoBase({
      incluye: {
        archivos: false,
        repositorio: false,
        base: false,
        baseCifrada: false,
        env: 'ninguno',
      },
      archivos: { total: 0, bytes: 0 },
    });
    expect(
      await codigoDe(
        abrirPaqueteProyecto(await paqueteManual({ 'archivos/a.txt': '1' }, sinArchivos)),
      ),
    ).toBe('portable.danado');
    const conEnv = manifiestoBase({
      incluye: {
        archivos: true,
        repositorio: false,
        base: false,
        baseCifrada: false,
        env: 'ejemplo',
      },
      huellas: { 'env/ejemplo.env': 'a'.repeat(64) },
    });
    expect(
      await codigoDe(abrirPaqueteProyecto(await paqueteManual({ 'archivos/a.txt': '1' }, conEnv))),
    ).toBe('portable.danado');
    expect(
      await codigoDe(abrirPaqueteProyecto(await paqueteManual({ 'archivos/a.txt': '1' }, null))),
    ).toBe('portable.danado');
    const noZip = path.join(raiz, 'no es un zip.wolfcore');
    writeFileSync(noZip, 'hola');
    expect(await codigoDe(abrirPaqueteProyecto(noZip))).toBe('portable.danado');
    expect(await codigoDe(abrirPaqueteProyecto(path.join(raiz, 'no existe.wolfcore')))).toBe(
      'portable.no_existe',
    );
  });

  it('una huella que no coincide detiene la importación antes de tocar el destino', async () => {
    const m = manifiestoBase({
      incluye: {
        archivos: true,
        repositorio: false,
        base: false,
        baseCifrada: false,
        env: 'ejemplo',
      },
      huellas: { 'env/ejemplo.env': 'a'.repeat(64) },
    });
    const archivo = await paqueteManual({ 'archivos/a.txt': '1', 'env/ejemplo.env': 'X=1\n' }, m);
    const x = depsImportar();
    expect(
      await codigoDe(
        importarProyecto(
          x.d,
          archivo,
          opciones({ restaurarBase: false, usarEnv: false, clave: null }),
        ),
      ),
    ).toBe('portable.danado');
    expect(existsSync(destinoProyecto())).toBe(false);
  });

  it('aplica los topes de entradas y de tamaño', async () => {
    const archivo = await paqueteManual({
      'archivos/a.txt': 'x'.repeat(2000),
      'archivos/b.txt': 'y',
    });
    expect(
      await codigoDe(abrirPaqueteProyecto(archivo, { ...LIMITES_PROYECTO, maxEntradas: 2 })),
    ).toBe('portable.demasiados_archivos');
    expect(
      await codigoDe(abrirPaqueteProyecto(archivo, { ...LIMITES_PROYECTO, maxBytesArchivo: 1000 })),
    ).toBe('portable.demasiado_grande');
    expect(
      await codigoDe(abrirPaqueteProyecto(archivo, { ...LIMITES_PROYECTO, maxBytes: 1500 })),
    ).toBe('portable.demasiado_grande');
    const x = depsImportar({ limites: { ...LIMITES_PROYECTO, maxBytes: 1500 } });
    expect(
      await codigoDe(
        importarProyecto(
          x.d,
          archivo,
          opciones({ restaurarBase: false, usarEnv: false, clave: null }),
        ),
      ),
    ).toBe('portable.demasiado_grande');
    expect(existsSync(destinoProyecto())).toBe(false);
    // Una bomba de descompresión: mucho más grande descomprimida que en el archivo.
    const bomba = await paqueteManual({ 'archivos/ceros.bin': Buffer.alloc(3 * 1024 * 1024) });
    expect(await codigoDe(abrirPaqueteProyecto(bomba))).toBe('portable.danado');
  });

  it('no extrae hooks, config de Git ni un .env suelto, e ignora lo que no es del formato', async () => {
    const m = manifiestoBase({
      incluye: {
        archivos: true,
        repositorio: true,
        base: false,
        baseCifrada: false,
        env: 'ninguno',
      },
      archivos: { total: 6, bytes: 6 },
    });
    const archivo = await paqueteManual(
      {
        'archivos/index.html': '<h1>hola</h1>',
        'archivos/.git/HEAD': 'ref: refs/heads/main\n',
        'archivos/.git/config': '[core]\n\tfsmonitor = calc.exe\n',
        'archivos/.git/hooks/post-checkout': '#!/bin/sh\ncalc\n',
        'archivos/sub/.git/config': '[core]\n\tsshCommand = calc\n',
        'archivos/.env': 'DB_PASSWORD=colado\n',
        'etc/secretos/clave.json': '{"x":1}',
        'scripts/instalar.cmd': 'calc',
      },
      m,
    );
    const abierto = await abrirPaqueteProyecto(archivo);
    expect(abierto.ignoradas).toBe(2);
    expect(abierto.archivos).toBe(2);
    const x = depsImportar();
    const r = await importarProyecto(
      x.d,
      archivo,
      opciones({ restaurarBase: false, usarEnv: false, clave: null }),
    );
    const dest = destinoProyecto();
    expect(readFileSync(path.join(dest, 'index.html'), 'utf8')).toBe('<h1>hola</h1>');
    expect(readFileSync(path.join(dest, '.git', 'config'), 'utf8')).toBe(CONFIG_GIT_MINIMA);
    expect(existsSync(path.join(dest, '.git', 'hooks'))).toBe(false);
    expect(existsSync(path.join(dest, 'sub'))).toBe(false);
    expect(existsSync(path.join(dest, '.env'))).toBe(false);
    expect(existsSync(path.join(dest, 'etc'))).toBe(false);
    expect(existsSync(path.join(dest, 'scripts'))).toBe(false);
    expect(r.pendientes.map((p) => p.codigo)).toContain('repositorio_sin_remoto');
    expect(x.sitios[0]).toMatchObject({ confiado: false, procesos: [] });
  });
});

describe('manifiesto: esquema estricto', () => {
  const leer = (extra: Record<string, unknown>): string => {
    try {
      leerManifiestoProyecto(manifiestoBase(extra));
    } catch (e) {
      return e instanceof ErrorWolf ? e.codigo : 'otro';
    }
    return 'ok';
  };
  const proyectoCon = (cambios: Record<string, unknown>): Record<string, unknown> => ({
    proyecto: { ...(manifiestoBase()['proyecto'] as object), ...cambios },
  });

  it('acepta el bueno y rechaza campos de más, tipos y valores fuera de la lista', () => {
    expect(leer({})).toBe('ok');
    expect(leer({ extra: 1 })).toBe('portable.danado');
    expect(leer(proyectoCon({ procesos: [{ comando: ['calc'] }] }))).toBe('portable.danado');
    expect(leer(proyectoCon({ reglasExtra: 'location / {}' }))).toBe('portable.danado');
    expect(leer(proyectoCon({ tipo: 'otro' }))).toBe('portable.danado');
    expect(leer(proyectoCon({ dominio: '../x.test' }))).toBe('portable.danado');
    expect(leer(proyectoCon({ dominio: 'otro.local' }))).toBe('portable.danado');
    expect(leer(proyectoCon({ docroot: '../../windows' }))).toBe('portable.danado');
    expect(leer(proyectoCon({ docroot: 'C:/x' }))).toBe('portable.danado');
    expect(leer(proyectoCon({ php: '8.3; rm' }))).toBe('portable.danado');
    expect(leer(proyectoCon({ urlBaseVar: 'A B' }))).toBe('portable.danado');
    expect(leer({ base: { motor: 'mysql', version: null, nombre: 'a`b' } })).toBe(
      'portable.danado',
    );
    expect(leer({ formato: 'wolfcore-perfil' })).toBe('portable.danado');
    expect(leer({ huellas: { 'env/ejemplo.env': 'a'.repeat(64) } })).toBe('portable.danado');
  });

  it('una versión más nueva se dice como tal', () => {
    expect(leer({ version: 2 })).toBe('portable.version_no_soportada');
    expect(leer({ version: 0 })).toBe('portable.danado');
  });

  it('php.ini de un archivo ajeno: solo los ajustes rápidos válidos', () => {
    const m = leerManifiestoProyecto(
      manifiestoBase(
        proyectoCon({
          phpIni: { memory_limit: '256M', auto_prepend_file: 'C:/malo.php', extension: 'malo.dll' },
          xdebug: { activo: true, modo: ['debug'], puerto: 9003, inicio: 'trigger' },
        }),
      ),
    ) as ManifiestoProyecto;
    const a = ajustesImportados(m);
    expect(a.phpIni).toEqual({ memory_limit: '256M' });
    expect(a.quitado).toEqual(['php_ini']);
    expect(a.xdebug?.puerto).toBe(9003);
  });
});

describe('requisitos de un proyecto importado', () => {
  const m = (cambios: Record<string, unknown>, base: unknown = null): ManifiestoProyecto =>
    leerManifiestoProyecto(
      manifiestoBase({
        proyecto: { ...(manifiestoBase()['proyecto'] as object), ...cambios },
        base,
      }),
    );

  it('pide la rama de PHP del archivo, Composer, Node y el motor de la base', async () => {
    const pedidos: string[][] = [];
    const filas = await requisitosImportarProyecto(
      {
        plan: async (s) => {
          pedidos.push(s);
          return s.map((servicio) => ({
            servicio,
            estado: servicio === 'nginx' ? ('listo' as const) : ('instalar' as const),
            version: '1.0',
            rama: null,
            bytes: 10,
          }));
        },
        instalados: async (s) => (s === 'php' ? ['8.3'] : s === 'mariadb' ? ['11.4'] : []),
        phpDeRama: async (rama) => ({ version: `${rama}.30`, bytes: 30_000_000 }),
      },
      m(
        {
          tipo: 'laravel',
          php: '8.1',
          docroot: 'public',
          tieneComposer: true,
          tienePackageJson: true,
        },
        { motor: 'mysql', version: '8.4.3', nombre: 'tienda' },
      ),
    );
    expect(filas.map((f) => `${f.servicio}:${f.estado}`)).toEqual([
      'nginx:listo',
      'php:instalar',
      'composer:instalar',
      'node:instalar',
      // Hay MariaDB: sirve para un proyecto de MySQL.
      'mariadb:instalar',
    ]);
    expect(filas[1]).toMatchObject({ version: '8.1.30', rama: '8.1', bytes: 30_000_000 });
    expect(pedidos[0]).toEqual(['nginx', 'composer', 'node', 'mariadb']);
  });

  it('con la rama instalada el PHP está listo; un estático solo pide Nginx', async () => {
    const d = {
      plan: async (s: string[]) =>
        s.map((servicio) => ({
          servicio,
          estado: 'listo' as const,
          version: '1',
          rama: null,
          bytes: null,
        })),
      instalados: async (s: string) => (s === 'php' ? ['8.3'] : []),
      phpDeRama: async () => null,
    };
    const php = await requisitosImportarProyecto(d, m({ tipo: 'personalizado', php: '8.3' }));
    expect(php.find((f) => f.servicio === 'php')).toMatchObject({
      estado: 'listo',
      version: '8.3',
    });
    const sinCatalogo = await requisitosImportarProyecto(
      d,
      m({ tipo: 'personalizado', php: '7.4' }),
    );
    expect(sinCatalogo.find((f) => f.servicio === 'php')).toMatchObject({ estado: 'sin_version' });
    expect((await requisitosImportarProyecto(d, m({}))).map((f) => f.servicio)).toEqual(['nginx']);
  });
});

/* ───────────── Núcleo aislado (WOLFCORE_DATOS) ───────────── */

describe('Nucleo: exportar y leer un proyecto con la carpeta de datos aislada', () => {
  let nucleo: Nucleo | null = null;
  afterEach(async () => {
    await nucleo?.cerrar({ detenerServicios: true }).catch(() => undefined);
    nucleo = null;
  });

  it('exporta un sitio de la configuración y lo vuelve a leer, sin tocar nada real', async () => {
    proyectoLaravel();
    nucleo = await Nucleo.crear({
      barrerHuerfanos: false,
      base: datos,
      aislado: true,
      plataforma: new PlataformaFalsa({ carpetaDatos: datos }),
      sonda: async () => false,
      fetch: (async () => new Response('{}')) as typeof fetch,
    });
    await nucleo.sitios.modificarConfig((c) => {
      c.sitios.push(sitioDe({ https: false, redirigirHttps: false }));
    });
    const pedido = { sitioId: 'tienda', base: true, archivos: true, env: true };
    const vista = await nucleo.vistaExportarProyecto(pedido);
    expect(vista.proyecto).toMatchObject({
      dominio: 'tienda.test',
      tipo: 'laravel',
      tieneComposer: true,
    });
    expect(vista.archivos.total).toBe(7);
    const r = await nucleo.exportarProyecto({ ...pedido, destino: destino(), clave: CLAVE });
    // La base del .env es de otro servidor (10.0.0.5): no se vuelca, se avisa.
    expect(r.avisos.map((a) => a.codigo)).toEqual(['base_no_incluida']);
    expect(r.incluye).toMatchObject({ archivos: true, base: false, env: 'cifrado' });
    const leido = await nucleo.vistaImportarProyecto(r.archivo);
    // El dominio ya es de un sitio de este equipo: se propone otro.
    expect(leido).toMatchObject({
      dominio: 'tienda-2.test',
      dominioOcupado: true,
      pideClave: true,
    });
    expect(leido.origenes).toContain('paquete');
    expect(
      await codigoDe(
        nucleo.importarProyecto(
          r.archivo,
          opciones({ dominio: 'tienda.test', restaurarBase: false }),
        ),
      ),
    ).toBe('portable.dominio_ocupado');
    expect(existsSync(destinoProyecto())).toBe(false);
  });
});
