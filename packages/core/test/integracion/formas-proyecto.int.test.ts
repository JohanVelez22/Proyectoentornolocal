/**
 * Prueba real de las demás formas de tener un proyecto (además de «Nuevo proyecto», que está en
 * `proyectos-lenguajes.int.test.ts`): una carpeta que ya existía, elegir su `public`, un zip que
 * quedó con una carpeta dentro de otra, clonar, plantilla propia, `.wolfcore`, la consola y
 * restaurar una copia de PostgreSQL (`.sql` y `.dump`). Siempre se abre la página y una ruta suya:
 * un 404 ahí es la carpeta pública mal elegida.
 *
 * Carpeta temporal y puertos altos; nunca el hosts, los certificados, el PATH ni los datos reales.
 */
import { randomBytes } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Nucleo } from '../../src/nucleo';
import { versionPrimerosPasos } from '../../src/primerosPasos/perfiles';
import type { PasoReceta } from '../../src/proyectos/config';
import { puertoLibreAhora } from '../../src/proyectos/resumen';
import type { Sitio } from '../../src/tipos';
import {
  CARPETA_CACHE,
  esWindows,
  esperar,
  fetchConCache,
  limpiarBase,
  plataformaSegura,
  ventanasDeBase,
} from './comun';

const MIN = 60_000;
const D = Number(process.env.WOLF_DESFASE ?? 0);
const PUERTOS = { nginx: 18389 + D, https: 18743 + D, postgresql: 15632 + D, mcp: 17990 + D };
const base = path.join(os.tmpdir(), `pel-formas-${randomBytes(4).toString('hex')}`);
const proyectos = `${base}-proyectos`;
// Importar rechaza AppData (y con razón): su carpeta va en el perfil, como la de un usuario.
const importados = path.join(os.homedir(), `${path.basename(base)}-importados`);
const hostsCopia = path.join(base, 'hosts-copia');
const log = (...a: unknown[]): void => console.log('[formas]', ...a);
const ENV_PRUEBA: Record<string, string> = {
  COMPOSER_HOME: path.join(CARPETA_CACHE, 'composer-home'),
  COMPOSER_CACHE_DIR: path.join(CARPETA_CACHE, 'composer-cache'),
  npm_config_cache: path.join(CARPETA_CACHE, 'npm-cache'),
};
/** Marcas de Vitest que heredarían los servidores: Astro y Vite cambian su conducta con ellas. */
const MARCAS_VITEST = [
  'VITEST',
  'VITEST_MODE',
  'VITEST_POOL_ID',
  'VITEST_WORKER_ID',
  'NODE_ENV',
  'TEST',
];
const envPrevio: Record<string, string | undefined> = {};
let nucleo: Nucleo | null = null;
const n = (): Nucleo => nucleo!;
let origen: Sitio | null = null;

const pedir = (dominio: string, ruta: string): Promise<{ status: number; cuerpo: string }> =>
  new Promise((resolve, reject) => {
    const req = http.get(
      {
        host: '127.0.0.1',
        port: PUERTOS.nginx,
        path: ruta,
        headers: { Host: dominio, Accept: 'text/html' },
        timeout: 60_000,
      },
      (res) => {
        let cuerpo = '';
        res.setEncoding('utf8');
        res.on('data', (t: string) => (cuerpo += t));
        res.on('end', () => resolve({ status: res.statusCode ?? 0, cuerpo }));
      },
    );
    req.on('timeout', () => req.destroy(new Error('tiempo agotado')));
    req.on('error', reject);
  });

/** La portada y una ruta propia: la segunda solo funciona con la carpeta pública y las reglas bien. */
async function abre(dominio: string, ruta = '/wolf', texto = 'hola wolf'): Promise<void> {
  let ultimo = { status: 0, cuerpo: '' };
  await esperar(
    `${dominio} responde`,
    async () => ((ultimo = await pedir(dominio, ruta)).status === 200 ? true : null),
    MIN,
    1000,
  ).catch((e: unknown) => {
    log(dominio, ruta, ultimo.status, ultimo.cuerpo.replace(/<[^>]+>/g, ' ').slice(0, 900));
    throw e;
  });
  expect(ultimo.cuerpo).toContain(texto);
  expect((await pedir(dominio, '/')).status).toBe(200);
  expect(ventanasDeBase(base), 'quedó una ventana a la vista').toEqual([]);
}

/** Como el asistente con una carpeta: detecta, crea el sitio y ejecuta la receta propuesta. */
async function montar(
  elegida: string,
  dominio: string,
  cambiar: (r: PasoReceta[]) => PasoReceta[] = (r) => r,
): Promise<Sitio> {
  const x = n();
  const { receta, deteccion, carpeta, motivoCarpeta } = await x.recetaPropuesta(elegida);
  log(path.basename(elegida), '→', deteccion.tipo, deteccion.raizWeb ?? '-', motivoCarpeta ?? '-');
  const php = (await x.instalador.instalados('php'))[0]!;
  const pasos = cambiar(receta).map((p) =>
    p.tipo === 'sitio-crear' ? { ...p, args: { ...p.args, php, dominio } } : p,
  );
  // Como el asistente: lo que la receta necesita y falta se instala antes de empezar.
  for (const f of await x.requisitosReceta({ receta: pasos, tipo: deteccion.tipo })) {
    if (f.estado === 'listo') continue;
    log('falta', f.servicio, f.version);
    expect(f.estado, f.servicio).toBe('instalar');
    if (f.servicio === 'composer') await x.instalarComposer();
    else await x.instalador.instalar((await x.buscarVersion(f.servicio as never, f.version!))!);
  }
  const { sitio } = await x.crearSitioProyecto(
    {
      nombre: dominio.split('.')[0]!,
      dominio,
      alias: [],
      carpeta,
      ...(deteccion.raizWeb ? { raizWeb: deteccion.raizWeb } : {}),
      tipo: deteccion.tipo,
      php,
      puertoProxy: null,
      reglasExtra: '',
      urlBaseVar: deteccion.urlBaseVar,
      datosReales: false,
      https: true,
      redirigirHttps: false,
      confiado: true,
      git: null,
      procesos: [],
      runtimes: {},
      nota: '',
    },
    pasos,
  );
  const r = await x.ejecutarReceta(sitio.id, { receta: pasos });
  if (r.estado !== 'lista') {
    for (const p of x.estadoReceta(sitio.id).pasos)
      if (p.estado === 'error') log(p.id, p.mensaje, '\n' + p.log.slice(-25).join('\n'));
  }
  expect(r, JSON.stringify(r)).toMatchObject({ estado: 'lista' });
  return (await x.sitios.listar()).find((s) => s.id === sitio.id)!;
}

/** Copia del Laravel de origen como llega de un repositorio: sin vendor, .env ni base. */
function copiar(nombre: string): string {
  const destino = path.join(proyectos, nombre);
  const de = origen!.carpeta;
  cpSync(de, destino, {
    recursive: true,
    filter: (o) =>
      !/^(vendor|node_modules|\.env|database[\\/]database\.sqlite)$/.test(path.relative(de, o)),
  });
  return destino;
}

const rutaWolf = "\nRoute::get('/wolf', fn () => 'hola wolf');\n";

describe.skipIf(!esWindows)('Las demás formas de tener un proyecto (real)', () => {
  beforeAll(async () => {
    for (const k of MARCAS_VITEST) {
      envPrevio[k] = process.env[k];
      delete process.env[k];
    }
    for (const [k, v] of Object.entries(ENV_PRUEBA)) {
      envPrevio[k] = process.env[k];
      process.env[k] = v;
      mkdirSync(v, { recursive: true });
    }
    for (const d of [proyectos, path.join(base, 'Documentos')]) mkdirSync(d, { recursive: true });
    writeFileSync(hostsCopia, '127.0.0.1 localhost\r\n');
    nucleo = await Nucleo.crear({
      barrerHuerfanos: false,
      base,
      plataforma: plataformaSegura(hostsCopia, path.join(base, 'Documentos')),
      fetch: fetchConCache(log),
      probarPuerto: (p) =>
        p >= 8700 + D && p < 8700 + D + 50 ? puertoLibreAhora(p) : Promise.resolve(false),
    });
    const x = n();
    await x.guardarAjustes({ puerto: PUERTOS.nginx, trabajadores: 1 });
    await x.cambiarPuertoHttps(PUERTOS.https);
    await x.cambiarPuertoServicio('postgresql', PUERTOS.postgresql);
    await x.cambiarPuertoMcp(PUERTOS.mcp);
    for (const f of await x.requisitosProyecto({ tipo: 'laravel' })) {
      if (f.servicio === 'composer') await x.instalarComposer();
      else {
        // Dos tandas a la vez no pueden compartir PHP: su puerto sale de la versión.
        const rama = f.servicio === 'php' ? process.env.WOLF_PHP : undefined;
        const otra = rama ? (await x.listarVersiones('php')).find((v) => v.rama === rama) : null;
        await x.instalador.instalar(
          otra ?? (await x.buscarVersion(f.servicio as never, f.version!))!,
        );
      }
    }
    await x.instalador.instalar(
      versionPrimerosPasos('postgresql', await x.listarVersiones('postgresql'))!,
    );
    await x.servicios.iniciar('postgresql');
    await esperar(
      'postgresql',
      async () =>
        (await x.estadoGeneral()).servicios.find((s) => s.id === 'postgresql')?.estado ===
        'encendido'
          ? true
          : null,
      2 * MIN,
    );
    const r = await x.crearProyecto(
      {
        tipo: 'laravel',
        nombre: 'origen',
        carpeta: path.join(proyectos, 'origen'),
        base: null,
        opciones: {},
      },
      {} as never,
    );
    expect(r.receta, JSON.stringify(r.receta)).toMatchObject({ estado: 'lista' });
    const web = path.join(r.sitio.carpeta, 'routes', 'web.php');
    writeFileSync(web, readFileSync(web, 'utf8') + rutaWolf);
    origen = r.sitio;
    await x.servicios.iniciar(`php-${r.sitio.php}` as never);
    await x.servicios.iniciar('nginx');
    await abre(r.sitio.dominio);
  }, 25 * MIN);

  afterAll(async () => {
    await nucleo?.cerrar({ detenerServicios: true }).catch((e: unknown) => log('cerrar:', e));
    if (esWindows) {
      limpiarBase(base, log);
      limpiarBase(proyectos, log);
      limpiarBase(importados, log);
      for (const d of [proyectos, importados])
        rmSync(d, { recursive: true, force: true, maxRetries: 10, retryDelay: 500 });
    }
    for (const [k, v] of Object.entries(envPrevio)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }, 10 * MIN);

  it(
    'una carpeta que ya existía, como llega de un repositorio',
    async () => {
      await montar(copiar('existente'), 'existente.test');
      await abre('existente.test');
    },
    10 * MIN,
  );

  it(
    'eligiendo la carpeta public por error',
    async () => {
      const carpeta = copiar('con-public');
      const s = await montar(path.join(carpeta, 'public'), 'con-public.test');
      expect(s.carpeta.toLowerCase()).toBe(carpeta.toLowerCase());
      await abre('con-public.test');
    },
    10 * MIN,
  );

  it(
    'un zip que quedó con una carpeta dentro de otra',
    async () => {
      const carpeta = copiar(path.join('envuelto', 'envuelto-main'));
      const s = await montar(path.dirname(carpeta), 'envuelto.test');
      expect(s.carpeta.toLowerCase()).toBe(carpeta.toLowerCase());
      await abre('envuelto.test');
    },
    10 * MIN,
  );

  it(
    'clonado de Internet',
    async () => {
      const carpeta = path.join(proyectos, 'clonado');
      await n().clonarRepo('https://github.com/laravel/laravel.git', carpeta);
      const web = path.join(carpeta, 'routes', 'web.php');
      writeFileSync(web, readFileSync(web, 'utf8') + rutaWolf);
      // Sin compilar los recursos de Node: aquí se mira la carpeta pública y las rutas.
      await montar(carpeta, 'clonado.test', (r) => r.filter((p) => !p.tipo.startsWith('npm')));
      await abre('clonado.test');
    },
    10 * MIN,
  );

  it(
    'desde una plantilla propia',
    async () => {
      const x = n();
      const p = await x.plantillas.guardar(origen!.id, {
        nombre: 'Mi plantilla',
        conArchivos: true,
        excluirExtra: [],
      });
      // «Instalar lo que falta», como el asistente.
      for (const f of await x.requisitosProyecto({ tipo: 'laravel', plantilla: p.id })) {
        if (f.estado === 'listo') continue;
        expect(f.estado, f.servicio).toBe('instalar');
        log('falta', f.servicio, f.version);
        await x.instalador.instalar((await x.buscarVersion(f.servicio as never, f.version!))!);
      }
      const r = await x.crearProyecto(
        {
          tipo: 'laravel',
          nombre: 'de-plantilla',
          carpeta: path.join(proyectos, 'de-plantilla'),
          plantilla: p.id,
          base: null,
          opciones: {},
        },
        {} as never,
      );
      if (r.receta.estado !== 'lista')
        for (const q of x.estadoReceta(r.sitio.id).pasos)
          log(q.id, q.estado, q.mensaje ?? '', q.log.slice(-15).join('\n'));
      expect(r.receta, JSON.stringify(r.receta)).toMatchObject({ estado: 'lista' });
      await abre(r.sitio.dominio);
    },
    10 * MIN,
  );

  it(
    'importando un .wolfcore',
    async () => {
      const x = n();
      const archivo = path.join(base, 'origen.wolfcore');
      await x.exportarProyecto({
        sitioId: origen!.id,
        base: false,
        archivos: true,
        env: true,
        destino: archivo,
        clave: 'Clave-de-prueba-1',
      });
      mkdirSync(importados, { recursive: true });
      const r = await x.importarProyecto(archivo, {
        origen: 'paquete',
        carpeta: importados,
        nombreCarpeta: 'importado',
        dominio: 'importado.test',
        restaurarBase: false,
        usarEnv: true,
        clave: 'Clave-de-prueba-1',
        instalarComposer: true,
        instalarNpm: false,
        confirmado: true,
      });
      log('importado:', JSON.stringify(r).slice(0, 800));
      await abre('importado.test');
    },
    10 * MIN,
  );

  it(
    'restaurando copias de PostgreSQL (.sql y .dump) en el proyecto',
    async () => {
      const x = n();
      const sql = path.join(base, 'copia.sql');
      writeFileSync(
        sql,
        [
          'CREATE TABLE public.clientes (id serial PRIMARY KEY, nombre text NOT NULL);',
          "INSERT INTO public.clientes (nombre) VALUES ('Ana'), ('Luis'), ('Eva');",
          '',
        ].join('\n'),
      );
      // El .dump (formato propio de pg_dump) sale de una base hecha con el .sql.
      await x.crearBase('postgresql', 'fuente');
      await x.restaurarBase('postgresql', sql, 'fuente');
      const { archivo: dump } = await x.respaldarBase('postgresql', 'fuente');
      log('copia propia:', path.basename(dump));
      for (const [nombre, archivo] of [
        ['tienda-sql', sql],
        ['tienda-dump', dump],
      ] as const) {
        const carpeta = copiar(nombre);
        const ejemplo = path.join(carpeta, '.env.example');
        writeFileSync(
          ejemplo,
          readFileSync(ejemplo, 'utf8')
            .replace(/^DB_CONNECTION=.*$/m, 'DB_CONNECTION=pgsql')
            .replace(/^#\s*DB_HOST=.*$/m, 'DB_HOST=127.0.0.1')
            .replace(/^#\s*DB_PORT=.*$/m, 'DB_PORT=5432')
            .replace(/^#\s*DB_DATABASE=.*$/m, `DB_DATABASE=${nombre.replace('-', '_')}`)
            .replace(/^#\s*DB_USERNAME=.*$/m, 'DB_USERNAME=postgres')
            .replace(/^#\s*DB_PASSWORD=.*$/m, 'DB_PASSWORD='),
        );
        const web = path.join(carpeta, 'routes', 'web.php');
        writeFileSync(
          web,
          readFileSync(web, 'utf8') +
            "Route::get('/clientes', fn () => 'clientes: '.DB::table('clientes')->count());\n",
        );
        await montar(carpeta, `${nombre}.test`, (r) => {
          const i = r.findIndex((p) => p.tipo === 'bd-crear');
          expect(i, 'la receta crea la base').toBeGreaterThanOrEqual(0);
          const paso: PasoReceta = {
            id: 'bd-restaurar',
            tipo: 'bd-restaurar',
            titulo: 'Restaurar',
            opcional: true,
            args: { archivo },
          };
          return [...r.slice(0, i + 1), paso, ...r.slice(i + 1)];
        });
        await abre(`${nombre}.test`, '/clientes', 'clientes: 3');
      }
    },
    15 * MIN,
  );
});
