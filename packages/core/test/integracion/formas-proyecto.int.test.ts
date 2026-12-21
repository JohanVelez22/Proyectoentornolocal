/**
 * Prueba real de las demás formas de tener un proyecto (además de «Nuevo proyecto», que está en
 * `proyectos-lenguajes.int.test.ts`): una carpeta que ya existía, elegir su `public`, un zip que
 * quedó con una carpeta dentro de otra, clonar, plantilla propia, `.wolfcore`, la consola y
 * restaurar una copia de PostgreSQL (`.sql` y `.dump`). Siempre se abre la página y una ruta suya:
 * un 404 ahí es la carpeta pública mal elegida.
 *
 * Carpeta temporal y puertos altos; nunca el hosts, los certificados, el PATH ni los datos reales.
 */
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import {
  cpSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Nucleo } from '../../src/nucleo';
import type { NavegadorRevision, VisitaPagina } from '../../src/revision/tipos';
import { versionPrimerosPasos } from '../../src/primerosPasos/perfiles';
import type { PasoReceta } from '../../src/proyectos/config';
import { puertoLibreAhora } from '../../src/proyectos/resumen';
import type { Sitio } from '../../src/tipos';
import {
  CARPETA_CACHE,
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

/** Si una página no contesta, deja en el registro qué está haciendo cada proceso de PHP (macOS). */
function quienSeCuelga(): void {
  if (process.platform !== 'darwin') return;
  const correr = (cmd: string, args: string[]): string => {
    try {
      return execFileSync(cmd, args, { encoding: 'utf8', timeout: 20_000 });
    } catch (e) {
      return String((e as { stdout?: string }).stdout ?? e);
    }
  };
  const lineas = correr('/bin/ps', ['-axo', 'pid,ppid,pcpu,stat,etime,command'])
    .split('\n')
    .filter((l) => /php-fpm|nginx|postgres/.test(l));
  log(lineas.map((l) => l.slice(0, 200)).join('\n'));
  const dir = n().rutas.logs();
  for (const f of readdirSync(dir)) {
    const ruta = path.join(dir, f);
    const { size } = statSync(ruta);
    log('registro', f, size);
    if (/php|nginx/.test(f) && size > 0) log(f, correr('/usr/bin/tail', ['-c', '1500', ruta]));
  }
  for (const pid of lineas
    .filter((l) => /php-fpm|nginx/.test(l))
    .map((l) => l.trim().split(/\s+/)[0]!)) {
    log(pid, correr('/usr/sbin/lsof', ['-nP', '-a', '-iTCP', '-p', pid]).slice(0, 3000));
    log(correr('/usr/bin/sample', [pid, '1', '-mayDie']).split('Binary Images')[0]!.slice(0, 3500));
  }
}

/** Un registro que crece sin parar llena el disco: se avisa con lo que dice y quién lo escribe. */
let vigia: NodeJS.Timeout | null = null;
function vigilarRegistros(): void {
  let avisado = false;
  vigia = setInterval(() => {
    if (avisado || !nucleo) return;
    const dir = nucleo.rutas.logs();
    const grande = readdirSync(dir).find((f) => statSync(path.join(dir, f)).size > 5e6);
    if (!grande) return;
    avisado = true;
    log('REGISTRO DESBOCADO', grande);
    quienSeCuelga();
  }, 2000);
}

const pedir = (dominio: string, ruta: string): Promise<{ status: number; cuerpo: string }> =>
  new Promise((resolve, reject) => {
    const req = http.get(
      {
        host: '127.0.0.1',
        port: PUERTOS.nginx,
        path: ruta,
        headers: { Host: dominio, Accept: 'text/html' },
        timeout: 45_000,
      },
      (res) => {
        let cuerpo = '';
        res.setEncoding('utf8');
        res.on('data', (t: string) => (cuerpo += t));
        res.on('end', () => {
          if (res.statusCode === 504) quienSeCuelga();
          resolve({ status: res.statusCode ?? 0, cuerpo });
        });
      },
    );
    req.on('timeout', () => {
      quienSeCuelga();
      req.destroy(new Error(`tiempo agotado: ${ruta}`));
    });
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

/** El navegador de la revisión, por HTTP: basta para páginas sin JavaScript. */
function navegadorHttp(dominio: string): NavegadorRevision {
  const ruta = (u: string): string => new URL(u).pathname;
  return {
    pedirSesion: async () => undefined,
    cerrar: async () => undefined,
    consultar: async (u) => {
      const r = await pedir(dominio, ruta(u));
      return { codigo: r.status, texto: r.cuerpo.slice(0, 2000), fallo: null };
    },
    visitar: async (u): Promise<VisitaPagina> => {
      const r = await pedir(dominio, ruta(u));
      const de = (patron: RegExp): string[] =>
        [...r.cuerpo.matchAll(patron)].map((m) => new URL(m[1]!, u).href);
      const recursos: VisitaPagina['recursos'] = [];
      for (const i of de(/<img[^>]+src="([^"]+)"/g)) {
        const c = (await pedir(dominio, ruta(i))).status;
        if (c >= 400) recursos.push({ url: i, tipo: 'image', codigo: c, fallo: null });
      }
      const texto = r.cuerpo
        .replace(/<(script|style)[\s\S]*?<\/\1>/g, '')
        .replace(/<[^>]+>/g, '\n');
      return {
        urlFinal: u,
        codigo: r.status,
        fallo: null,
        saleFuera: false,
        ms: 10,
        certificadoInvalido: false,
        consola: [],
        recursos,
        enviosCortados: false,
        desborde: null,
        dom: {
          titulo: 'x',
          idioma: 'es',
          viewport: true,
          texto: texto.slice(0, 20_000),
          largoTexto: texto.trim().length,
          medios: 0,
          encabezado: '',
          enlaces: de(/<a[^>]+href="([^"]+)"/g),
          imagenesRotas: [],
          imagenesSinTexto: [],
          sinNombre: [],
          inseguros: [],
          pideClave: false,
          pesados: [],
          bytes: r.cuerpo.length,
        },
      };
    },
  };
}

const rutaWolf = "\nRoute::get('/wolf', fn () => 'hola wolf');\n";

describe('Las demás formas de tener un proyecto (real)', () => {
  beforeAll(async () => {
    vigilarRegistros();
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
    if (vigia) clearInterval(vigia);
    await nucleo?.cerrar({ detenerServicios: true }).catch((e: unknown) => log('cerrar:', e));
    limpiarBase(base, log);
    limpiarBase(proyectos, log);
    limpiarBase(importados, log);
    for (const d of [proyectos, importados])
      rmSync(d, { recursive: true, force: true, maxRetries: 10, retryDelay: 500 });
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

  it(
    'lo que encuentra «Revisar mi proyecto» se arregla con un clic',
    async () => {
      const x = n();
      const s = origen!;
      const en = (...p: string[]): string => path.join(s.carpeta, ...p);
      x.revision.fijarNavegador(() => navegadorHttp(s.dominio));
      const revisar = () =>
        x.revision.iniciar(s.id, { maxPaginas: 10, externos: false, conSesion: false });
      const propuestos = async () => {
        const e = await x.revision.estado(s.id);
        log(JSON.stringify(e.ultimo?.hallazgos), JSON.stringify(e.arreglos));
        return e.arreglos.map((a) => a.arreglo);
      };

      // Faltan una tabla (con su migración sin correr) y el enlace de las imágenes subidas.
      const web = en('routes', 'web.php');
      writeFileSync(
        web,
        readFileSync(web, 'utf8').replace(/Route::get\('\/', [\s\S]*?\}\);/, '') +
          '\nRoute::get(\'/\', fn () => \'<h1>Hola</h1><a href="/pedidos">p</a><img src="/storage/foto.txt">\');' +
          "\nRoute::get('/pedidos', fn () => 'pedidos: '.\\Illuminate\\Support\\Facades\\DB::table('pedidos')->count());\n",
      );
      const migracion = (n: number, tabla: string): void =>
        writeFileSync(
          en('database', 'migrations', `2026_01_01_00000${n}_crear_${tabla}.php`),
          '<?php\nuse Illuminate\\Database\\Migrations\\Migration; use Illuminate\\Support\\Facades\\Schema;\n' +
            `return new class extends Migration { public function up(): void { Schema::create('${tabla}', fn ($t) => $t->id()); } };\n`,
        );
      /** Otra ruta cuya tabla solo existe en una migración que aún no se ha ejecutado. */
      const otraTabla = (n: number, tabla: string): void => {
        migracion(n, tabla);
        writeFileSync(
          web,
          readFileSync(web, 'utf8').replace(
            '<h1>Hola</h1>',
            `<h1>Hola</h1><a href="/${tabla}">x</a>`,
          ) +
            `Route::get('/${tabla}', fn () => 'van '.\\Illuminate\\Support\\Facades\\DB::table('${tabla}')->count());\n`,
        );
      };
      const arreglar = async (...que: Parameters<typeof x.revision.arreglar>[1][]) => {
        const r = await x.revision.arreglar(s.id, que.flat(), true);
        log(JSON.stringify(r));
        expect(r).toMatchObject({ ok: true, hechos: que.flat() });
        expect((await revisar()).hallazgos).toEqual([]);
        return r;
      };
      migracion(0, 'pedidos');
      mkdirSync(en('storage', 'app', 'public'), { recursive: true });
      writeFileSync(en('storage', 'app', 'public', 'foto.txt'), 'foto');
      rmSync(en('public', 'storage'), { recursive: true, force: true });

      const antes = await revisar();
      log(JSON.stringify(antes.hallazgos));
      expect(await propuestos()).toEqual(['tablas', 'imagenes']);
      await expect(x.revision.arreglar(s.id, ['tablas'], false)).rejects.toMatchObject({
        codigo: 'revision.sin_confirmar',
      });
      // SQLite todavía sin archivo: no hay nada que copiar y las migraciones lo crean.
      expect((await arreglar(['tablas', 'imagenes'])).copia).toBeUndefined();
      otraTabla(1, 'clientes');
      await revisar();
      expect(await propuestos()).toEqual(['tablas']);
      expect(readFileSync((await arreglar(['tablas'])).copia!).length).toBeGreaterThan(0);

      // Con los errores ocultos la página no dice nada: la causa sale del registro.
      const env = en('.env');
      writeFileSync(
        env,
        readFileSync(env, 'utf8')
          .replace(/^APP_DEBUG=.*$/m, 'APP_DEBUG=false')
          .replace(/^APP_KEY=.*$/m, 'APP_KEY='),
      );
      writeFileSync(web, readFileSync(web, 'utf8') + "Route::get('/c', fn () => encrypt('x'));\n");
      await revisar();
      expect(await propuestos()).toEqual(['clave_app']);
      await arreglar(['clave_app']);

      // PostgreSQL: la base del .env no existe; después, le falta una tabla; después, está apagado.
      const pg = (await x.credenciales('postgresql'))!;
      writeFileSync(
        env,
        readFileSync(env, 'utf8').replace(/^#?\s*DB_.*\r?\n?/gm, '') +
          `\nDB_CONNECTION=pgsql\nDB_HOST=127.0.0.1\nDB_PORT=${PUERTOS.postgresql}\n` +
          `DB_DATABASE=tienda_nueva\nDB_USERNAME=${pg.usuario}\nDB_PASSWORD="${pg.clave}"\n`,
      );
      await revisar();
      expect(await propuestos()).toEqual(['base']);
      expect((await arreglar(['base'])).copia).toBeUndefined();
      otraTabla(2, 'facturas');
      await revisar();
      expect(await propuestos()).toEqual(['tablas']);
      expect(readFileSync((await arreglar(['tablas'])).copia!).length).toBeGreaterThan(0);
      await x.servicios.detener('postgresql');
      await revisar();
      expect(await propuestos()).toEqual(['encender_base']);
      await arreglar(['encender_base']);

      rmSync(en('vendor'), { recursive: true, force: true, maxRetries: 5 });
      await revisar();
      expect(await propuestos()).toEqual(['dependencias']);
      await arreglar(['dependencias']);
      expect(ventanasDeBase(base), 'quedó una ventana a la vista').toEqual([]);
    },
    25 * MIN,
  );
});
