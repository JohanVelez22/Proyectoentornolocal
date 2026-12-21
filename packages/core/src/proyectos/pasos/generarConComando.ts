import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../../errores';
import { existe } from '../archivos';
import { separadorPath } from '../../plataforma/sistema';
import { esPlantillaCli, PLANTILLAS_CLI, type DefPlantillaCli } from '../generadores/cli';
import type { ImplementacionPaso } from '../pasos';
import {
  argsDe,
  comprobarSenal,
  herramientas,
  lanzar,
  pythonVenv,
  resolverPrograma,
  type DepsPasos,
} from './comun';

/** Mismo patrón que valida `Nucleo.crearProyecto`: minúsculas, dígitos y guiones. */
const NOMBRE = /^[a-z0-9][a-z0-9-]{0,39}$/;

/** Variables que quitan avisos de telemetría y preguntas: los generadores no deben quedarse esperando. */
const ENTORNO_NO_INTERACTIVO: Readonly<Record<string, string>> = {
  CI: 'true',
  NG_CLI_ANALYTICS: 'false',
  NEXT_TELEMETRY_DISABLED: '1',
  NUXT_TELEMETRY_DISABLED: '1',
  ASTRO_TELEMETRY_DISABLED: '1',
  DOTNET_CLI_TELEMETRY_OPTOUT: '1',
  DOTNET_NOLOGO: '1',
  DOTNET_SKIP_FIRST_TIME_EXPERIENCE: '1',
  npm_config_update_notifier: 'false',
  PIP_DISABLE_PIP_VERSION_CHECK: '1',
};

/**
 * Rails: `gem install` escribiría en el Ruby compartido del catálogo. Las gemas de la herramienta
 * van a `<carpeta>/vendor/gems` (GEM_HOME y GEM_PATH) y sus ejecutables (`rails`) entran al PATH
 * para los comandos siguientes. Las del proyecto ya van a `vendor/bundle` (BUNDLE_PATH).
 */
export function entornoGemas(
  env: Readonly<Record<string, string>>,
  carpeta: string,
): Record<string, string> {
  const gemas = path.join(carpeta, 'vendor', 'gems');
  const clave =
    Object.keys(env).find((k) => k.toLowerCase() === 'path') ??
    (separadorPath() === ';' ? 'Path' : 'PATH');
  const actual = env[clave];
  return {
    GEM_HOME: gemas,
    GEM_PATH: gemas,
    [clave]: actual
      ? `${path.join(gemas, 'bin')}${separadorPath()}${actual}`
      : path.join(gemas, 'bin'),
  };
}

/** Angular, Nest y .NET piden nombres que no empiecen por un número. */
export const nombreSeguro = (nombre: string): string =>
  /^\d/.test(nombre) ? `app-${nombre}` : nombre;

/** Carpeta sin archivos, o solo con el `.venv` que ya creó la receta (Python). */
async function listaParaGenerar(ruta: string): Promise<boolean> {
  try {
    return (await readdir(ruta)).filter((n) => n !== '.venv').length === 0;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return true;
    throw e;
  }
}

/**
 * El nombre tal como lo pide cada herramienta: sin número delante y, en Django, un identificador de
 * Python (guiones bajos en lugar de guiones).
 */
export function nombreParaPlantilla(def: DefPlantillaCli, nombre: string): string {
  if (def.parche === 'django-hosts') {
    const id = nombre.replace(/-/g, '_');
    return /^\d/.test(id) ? `app_${id}` : id;
  }
  return nombreSeguro(nombre);
}

/** El comando de verdad: la constante de la plantilla con `{nombre}` puesto. */
export function comandoDePlantilla(def: DefPlantillaCli, indice: number, nombre: string): string[] {
  const c = def.comandos[indice];
  if (!c) throw new Error('El paso no corresponde a ningún comando de la plantilla.');
  return c.map((a) => a.split('{nombre}').join(nombreParaPlantilla(def, nombre)));
}

/**
 * Parches fijos tras generar: el servidor de desarrollo de Django y de Rails rechaza el dominio
 * `.test` con el que Nginx lo sirve, y sin esto el sitio abriría con un error de «host no permitido».
 */
async function parchear(
  ctx: Parameters<ImplementacionPaso>[0],
  def: DefPlantillaCli,
  nombre: string,
): Promise<void> {
  if (def.parche === 'django-hosts') {
    const ruta = path.join(ctx.carpeta, nombreParaPlantilla(def, nombre), 'settings.py');
    const t = await readFile(ruta, 'utf8').catch(() => null);
    if (t === null || !t.includes('ALLOWED_HOSTS = []')) {
      ctx.linea(
        'Aviso: no se encontró ALLOWED_HOSTS en settings.py; añada su dominio .test a mano.',
      );
      return;
    }
    await writeFile(
      ruta,
      t.replace(
        'ALLOWED_HOSTS = []',
        `ALLOWED_HOSTS = ['.test', '.localhost', 'localhost', '127.0.0.1']`,
      ),
      'utf8',
    );
    ctx.linea('Se permitieron los dominios .test y .localhost en ALLOWED_HOSTS.');
  } else if (def.parche === 'nest-host') {
    await reemplazarFijo(
      ctx,
      ['src', 'main.ts'],
      'app.listen(process.env.PORT ?? 3000)',
      "app.listen(process.env.PORT ?? 3000, '127.0.0.1')",
      'Aviso: no se encontró app.listen en src/main.ts; el servidor podría escuchar en todas las interfaces: use 127.0.0.1 a mano.',
      'El servidor de NestJS escucha solo en 127.0.0.1.',
    );
  } else if (def.parche === 'rails-hosts') {
    const ruta = path.join(ctx.carpeta, 'config', 'environments', 'development.rb');
    const t = await readFile(ruta, 'utf8').catch(() => null);
    if (t === null || t.includes('config.hosts << ".test"')) return;
    const i = t.lastIndexOf('end');
    if (i < 0) return;
    await writeFile(ruta, `${t.slice(0, i)}  config.hosts << ".test"\n${t.slice(i)}`, 'utf8');
    ctx.linea('Se permitió el dominio .test en config.hosts.');
  }
}

/** Reemplaza un texto fijo de un archivo del proyecto; avisa en el log si no lo encuentra. */
async function reemplazarFijo(
  ctx: Parameters<ImplementacionPaso>[0],
  archivo: string[],
  buscado: string,
  nuevo: string,
  aviso: string,
  hecho: string,
): Promise<void> {
  const ruta = path.join(ctx.carpeta, ...archivo);
  const t = await readFile(ruta, 'utf8').catch(() => null);
  if (t === null || !t.includes(buscado)) {
    ctx.linea(aviso);
    return;
  }
  await writeFile(ruta, t.replace(buscado, nuevo), 'utf8');
  ctx.linea(hecho);
}

/**
 * Ejecuta el comando OFICIAL de una plantilla de «Nuevo proyecto» (G2e). Recibe solo
 * `args.plantilla` (id de la lista cerrada), `args.indice` (qué comando de esa plantilla) y
 * `args.nombre`; el comando sale de una constante, nunca de los argumentos. Se lanza sin shell, con
 * la ruta absoluta del runtime del catálogo (Node, Python, Go, .NET o Ruby) y en la carpeta del
 * proyecto, que debe estar vacía para el primer comando (o solo con el `.venv`): nunca pisa un
 * proyecto. Si falta el runtime, el error dice cuál instalar desde Servicios.
 */
export function pasoGenerarConComando(d: DepsPasos): ImplementacionPaso {
  return async (ctx) => {
    comprobarSenal(ctx);
    const args = argsDe(ctx);
    if (!esPlantillaCli(args.plantilla)) {
      throw new Error(`Plantilla desconocida: ${String(args.plantilla).slice(0, 40)}`);
    }
    const def: DefPlantillaCli = PLANTILLAS_CLI[args.plantilla];
    const nombre = args.nombre;
    if (typeof nombre !== 'string' || !NOMBRE.test(nombre)) {
      throw new Error('El nombre del proyecto no es válido para la plantilla.');
    }
    const indice = args.indice;
    if (typeof indice !== 'number' || !Number.isInteger(indice) || indice < 0) {
      throw new Error('El paso no corresponde a ningún comando de la plantilla.');
    }
    const comando = comandoDePlantilla(def, indice, nombre);
    if (
      indice === 0 &&
      !(await listaParaGenerar(ctx.carpeta)) &&
      !ctx.marcas?.includes('generado')
    ) {
      throw new ErrorWolf(
        'proyectos.carpeta_no_vacia',
        'La carpeta ya tiene archivos: vacíela para crear el proyecto de nuevo.',
      );
    }
    // Django y Flask se instalan en el .venv del proyecto: sin él, `python` caería al del runtime
    // del catálogo y `pip install` escribiría en el Python compartido.
    if (def.runtime === 'python' && !(await existe(pythonVenv(ctx.carpeta)))) {
      throw new ErrorWolf(
        'proyectos.sin_venv',
        'Falta el entorno virtual .venv: ejecute antes "Crear el entorno virtual".',
      );
    }
    // El runtime sale del catálogo aunque la carpeta aún no tenga ningún archivo que lo pida.
    const sitio = {
      ...ctx.sitio,
      runtimes: {
        ...ctx.sitio.runtimes,
        [def.runtime]: ctx.sitio.runtimes?.[def.runtime] ?? 'latest',
      },
    };
    const h = await herramientas({ ...ctx, sitio }, d);
    Object.assign(h.env, ENTORNO_NO_INTERACTIVO);
    if (def.runtime === 'ruby') Object.assign(h.env, entornoGemas(h.env, ctx.carpeta));
    const { cmd, args: argv } = await resolverPrograma(comando, ctx.carpeta, d, h);
    ctx.marcar?.('generado');
    try {
      await lanzar(ctx, d, h, cmd, argv, comando.join(' '));
    } catch (e) {
      if (def.runtime === 'ruby') {
        ctx.linea(
          separadorPath() === ';'
            ? 'Si el error habla de «extconf» o «native extensions», faltan las herramientas de compilación (Devkit): abra una terminal desde el proyecto, ejecute «ridk install» y reintente este paso.'
            : 'Si el error habla de «extconf» o «native extensions», faltan las herramientas de compilación. En macOS se instalan ejecutando «xcode-select --install» en una terminal; en Linux vienen con Ruby: reinstálelo desde Versiones. Después, reintente este paso.',
        );
      }
      throw e;
    }
    if (indice === def.comandos.length - 1) await parchear(ctx, def, nombre);
  };
}
