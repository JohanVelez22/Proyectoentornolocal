/**
 * Prueba real de «Nuevo proyecto» con TODOS los tipos (`npm run test:win`), por el mismo camino que
 * el asistente: pregunta los requisitos, instala lo que falta con la versión que se propone, crea
 * el proyecto y abre su página a través de Nginx (con su dominio en la cabecera Host).
 *
 * `WOLF_TIPOS=laravel,next` limita los tipos. Todo va a una carpeta temporal con puertos altos:
 * nunca toca el hosts, el almacén de certificados, el PATH ni la carpeta de datos real. Nada se
 * detiene por nombre: solo los procesos de la carpeta temporal.
 */
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Nucleo } from '../../src/nucleo';
import { TIPOS_GENERADOR, type TipoGenerador } from '../../src/proyectos/generadores/comun';
import { puertoLibreAhora } from '../../src/proyectos/resumen';
import {
  CARPETA_CACHE,
  esperar,
  fetchConCache,
  limpiarBase,
  plataformaSegura,
  ventanasDeBase,
} from './comun';

const MIN = 60_000;
/** `WOLF_DESFASE=1` cambia los puertos: permite correr varios grupos de tipos a la vez. */
const D = Number(process.env.WOLF_DESFASE ?? 0);
const PUERTOS = {
  nginx: 18289 + D,
  https: 18643 + D,
  mysql: 13506 + D,
  postgresql: 15532 + D,
  mcp: 17890 + D,
} as const;
const base = path.join(os.tmpdir(), `pel-leng-${randomBytes(4).toString('hex')}`);
const proyectos = `${base}-proyectos`;
const documentos = path.join(base, 'Documentos');
const hostsCopia = path.join(base, 'hosts-copia');
const log = (...a: unknown[]): void => console.log('[lenguajes]', ...a);

const pedidos = (process.env.WOLF_TIPOS ?? '').split(',').filter(Boolean);
const TIPOS = TIPOS_GENERADOR.filter((t) => pedidos.length === 0 || pedidos.includes(t));

const ENV_PRUEBA: Record<string, string> = {
  COMPOSER_HOME: path.join(CARPETA_CACHE, 'composer-home'),
  COMPOSER_CACHE_DIR: path.join(CARPETA_CACHE, 'composer-cache'),
  npm_config_cache: path.join(CARPETA_CACHE, 'npm-cache'),
  PIP_CACHE_DIR: path.join(CARPETA_CACHE, 'pip-cache'),
  CARGO_HOME: path.join(CARPETA_CACHE, 'cargo'),
  GOPATH: path.join(CARPETA_CACHE, 'gopath'),
  NUGET_PACKAGES: path.join(CARPETA_CACHE, 'nuget'),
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

interface Respuesta {
  status: number;
  cuerpo: string;
}
/** GET http://<dominio>/ contra el Nginx de la prueba. */
const pedir = (dominio: string, ruta = '/'): Promise<Respuesta> =>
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

/** Como «Instalar lo que falta» del asistente: en orden y con la versión propuesta. */
async function instalarFalta(tipo: TipoGenerador): Promise<void> {
  const x = nucleo!;
  // Las versiones salen de fuentes externas (conda-forge, nodejs.org…). Si una parpadea (200 vacío
  // o 429), el requisito sale como 'sin_version' y el asistente no puede proponer nada. Se reintenta
  // antes de rendirse: si de verdad no hay versión, sigue en 'sin_version' y el test falla igual.
  let filas = await x.requisitosProyecto({ tipo } as never);
  for (let i = 1; i < 4 && filas.some((f) => f.estado === 'sin_version'); i++) {
    await new Promise((r) => setTimeout(r, 3000 * i));
    filas = await x.requisitosProyecto({ tipo } as never);
  }
  for (const f of filas) {
    if (f.estado === 'listo') continue;
    log(tipo, 'requisito', f.servicio, f.estado, f.version);
    expect(f.estado, `${f.servicio} no se puede instalar desde el asistente`).toBe('instalar');
    if (f.servicio === 'composer') {
      await x.instalarComposer();
      expect(await x.versionComposer(), 'el asistente anuncia otra versión').toBe(f.version);
      continue;
    }
    const v = await x.buscarVersion(f.servicio as never, f.version!);
    expect(v, `${f.servicio} ${f.version}`).not.toBeNull();
    await x.instalador.instalar(v!);
  }
}

async function encenderWeb(php: string | null): Promise<void> {
  const x = nucleo!;
  const ver = async (id: string): Promise<string | undefined> =>
    (await x.estadoGeneral()).servicios.find((s) => s.id === id)?.estado;
  if (php && (await ver(`php-${php}`)) !== 'encendido')
    await x.servicios.iniciar(`php-${php}` as never);
  if ((await ver('nginx')) !== 'encendido') await x.servicios.iniciar('nginx');
}

describe('Nuevo proyecto: cada tipo se crea y abre de verdad', () => {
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
    for (const d of [proyectos, documentos]) mkdirSync(d, { recursive: true });
    writeFileSync(hostsCopia, '127.0.0.1 localhost\r\n');
    nucleo = await Nucleo.crear({
      barrerHuerfanos: false,
      base,
      plataforma: plataformaSegura(hostsCopia, documentos),
      fetch: fetchConCache(log),
      // Cada grupo en su tramo de puertos: dos grupos a la vez elegirían el mismo «libre».
      probarPuerto: (p) =>
        p >= 8000 + D * 10 && p < 8100 + D * 10 ? puertoLibreAhora(p) : Promise.resolve(false),
    });
    await nucleo.guardarAjustes({ puerto: PUERTOS.nginx, trabajadores: 1 });
    await nucleo.cambiarPuertoHttps(PUERTOS.https);
    await nucleo.cambiarPuertoServicio('mysql', PUERTOS.mysql);
    await nucleo.cambiarPuertoServicio('postgresql', PUERTOS.postgresql);
    await nucleo.cambiarPuertoMcp(PUERTOS.mcp);
  }, 5 * MIN);

  afterAll(async () => {
    if (nucleo) await nucleo.cerrar({ detenerServicios: true }).catch((e) => log('cerrar:', e));
    if (process.env.PEL_INT_CONSERVAR !== '1') {
      limpiarBase(base, log);
      limpiarBase(proyectos, log);
      rmSync(proyectos, { recursive: true, force: true, maxRetries: 10, retryDelay: 500 });
    }
    for (const [k, v] of Object.entries(envPrevio)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }, 10 * MIN);

  for (const tipo of TIPOS) {
    it(
      tipo,
      async () => {
        const x = nucleo!;
        const t0 = Date.now();
        await instalarFalta(tipo);
        const nombre = `p-${tipo}`;
        const conBase = tipo === 'wordpress';
        if (conBase) {
          const v = (await x.listarVersiones('mysql')).find((m) => m.soporte === 'lts')!;
          await x.instalador.instalar(v);
          await x.servicios.iniciar('mysql');
          await esperar(
            'mysql',
            async () =>
              (await x.estadoGeneral()).servicios.find((s) => s.id === 'mysql')?.estado ===
              'encendido'
                ? true
                : null,
            2 * MIN,
          );
        }
        const r = await x.crearProyecto(
          {
            tipo,
            nombre,
            carpeta: path.join(proyectos, nombre),
            base: conBase ? { instancia: null, nombre: 'wp_prueba' } : null,
            opciones: tipo === 'wordpress' ? { confirmarHuellaDebil: true } : {},
          },
          { secretos: { claveBd: `Pw${randomBytes(12).toString('hex')}` } } as never,
        );
        if (r.receta.estado !== 'lista') {
          for (const p of x.estadoReceta(r.sitio.id).pasos)
            log(tipo, p.id, p.estado, p.mensaje ?? '', '\n' + p.log.slice(-25).join('\n'));
        }
        expect(r.receta, JSON.stringify(r.receta)).toMatchObject({ estado: 'lista' });
        expect(r.avisos).toEqual([]);
        await encenderWeb(r.sitio.php);
        // Compilar por primera vez (Rust, .NET, Angular) puede tardar; un 502 es «aún arrancando».
        let ultimo: Respuesta | null = null;
        await esperar(
          `${tipo} responde`,
          async () => {
            ultimo = await pedir(r.sitio.dominio);
            // La bienvenida de Symfony (aún sin rutas) contesta 404 a propósito.
            const bienvenida = tipo === 'symfony' && /Welcome to Symfony/.test(ultimo.cuerpo);
            return bienvenida || (ultimo.status >= 200 && ultimo.status < 400) ? true : null;
          },
          ['rust', 'dotnet', 'angular'].includes(tipo) ? 6 * MIN : 2 * MIN,
          2000,
        ).catch(async (e: unknown) => {
          log(tipo, 'última respuesta', ultimo?.status, ultimo?.cuerpo.slice(0, 1200));
          for (const p of await x.estadosProcesos(r.sitio.id)) {
            const f = x.rutas.logs('proyectos', `${r.sitio.id}-${p.id}.log`);
            const texto = existsSync(f) ? readFileSync(f, 'utf8').slice(-3000) : '(sin log)';
            log(tipo, p.id, p.estado, p.mensaje ?? '', '\n' + texto);
          }
          throw e;
        });
        log(tipo, 'OK', ultimo!.status, `${Math.round((Date.now() - t0) / 1000)} s`);
        expect(ventanasDeBase(base), 'quedó una ventana a la vista').toEqual([]);
        // Se apaga su servidor: con 20 a la vez la memoria del equipo no alcanza.
        for (const p of await x.estadosProcesos(r.sitio.id))
          await x.detenerProceso(r.sitio.id, p.id).catch(() => undefined);
      },
      30 * MIN,
    );
  }
});
