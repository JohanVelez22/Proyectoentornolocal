import { copyFile, lstat, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { recopilarProyecto } from '../../copias/recopilar';
import { ErrorWolf } from '../../errores';
import type { ImplementacionPaso } from '../pasos';
import { argsDe, comprobarSenal, texto, type DepsPasos } from './comun';

/** Topes de la copia (muy altos: un proyecto normal no se acerca). */
const MAX_ARCHIVOS_COPIA = 60_000;
const MAX_BYTES_COPIA = 8 * 1024 * 1024 * 1024;

/**
 * Carpetas de datos puros (subidas, cachés, registros) que no se recorren siquiera: no llevan nada
 * que una copia nueva para un cliente deba tener, y pueden ser enormes.
 */
const EVITAR_DATOS = [
  'public/uploads',
  'public/media',
  'uploads',
  'storage/clockwork',
  'storage/debugbar',
  'var/cache',
  'var/log',
  'var/sessions',
  'wp-content/uploads',
  'wp-content/cache',
  'writable/uploads',
  'writable/cache',
  'writable/debugbar',
  'writable/logs',
  'writable/session',
];

/**
 * Carpetas de datos que SÍ se recorren para conservar su esqueleto (los marcadores `.gitignore` que
 * el framework necesita para que existan), pero de las que no se copia ningún archivo de datos.
 */
const DATOS_CON_ESQUELETO = [
  'storage/app',
  'storage/framework',
  'storage/logs',
  'bootstrap/cache',
  'database/data',
];

/** Extensiones de volcados y bases de datos sueltas: nunca se copian (el cliente empieza en blanco). */
const EXT_DATOS = ['.sql', '.sqlite', '.sqlite3', '.db', '.dump', '.bak', '.mdb', '.rdb'];

/** Marcadores de carpeta: lo único que se conserva dentro del esqueleto de datos. */
const MARCADORES = new Set(['.gitignore', '.gitkeep']);

/** ¿Es un archivo de datos del proyecto (no de código) que no debe viajar a la copia del cliente? */
function esDato(rel: string): boolean {
  const low = rel.toLowerCase();
  const base = low.split('/').pop() ?? '';
  if (EXT_DATOS.some((e) => low.endsWith(e))) return true;
  if (DATOS_CON_ESQUELETO.some((d) => low === d || low.startsWith(`${d}/`))) {
    // Dentro del esqueleto solo se conservan los marcadores de carpeta.
    return !MARCADORES.has(base);
  }
  return false;
}

/**
 * Copia el código de un proyecto de origen a la carpeta del proyecto nuevo, para «Nueva copia para
 * un cliente». NUNCA copia `.env` ni secretos (los descarta `recopilarProyecto`), ni dependencias
 * reinstalables (node_modules, vendor, venv), ni los datos del proyecto (subidas, cachés, registros,
 * volcados ni bases sueltas): el cliente empieza con una base vacía y un `.env` nuevo. Conserva el
 * esqueleto de carpetas (`storage/`, `bootstrap/cache`…) con sus marcadores para que el framework
 * arranque. Idempotente: si ya se copió, no vuelve a hacerlo.
 */
export function pasoCopiarProyecto(_d: DepsPasos): ImplementacionPaso {
  void _d;
  return async (ctx) => {
    comprobarSenal(ctx);
    if (ctx.marcas?.includes('archivos-copiados')) {
      ctx.linea('Los archivos ya se habían copiado.');
      return;
    }
    const origen = texto(argsDe(ctx).origen);
    if (!origen || !path.isAbsolute(origen)) {
      throw new ErrorWolf(
        'proyectos.carpeta_invalida',
        'La carpeta de origen de la copia no es válida.',
      );
    }
    const destino = path.resolve(ctx.carpeta);
    const orig = path.resolve(origen);
    const info = await lstat(orig).catch(() => null);
    if (!info?.isDirectory() || info.isSymbolicLink()) {
      throw new ErrorWolf(
        'proyectos.carpeta_invalida',
        'La carpeta del proyecto de origen no existe.',
      );
    }
    // El origen no puede ser el destino, ni contenerlo, ni estar dentro de él.
    const solapa = (a: string, b: string): boolean => {
      const rel = path.relative(a, b);
      return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
    };
    if (solapa(orig, destino) || solapa(destino, orig)) {
      throw new ErrorWolf(
        'proyectos.carpeta_invalida',
        'La carpeta de origen se solapa con la del proyecto nuevo.',
      );
    }
    comprobarSenal(ctx);
    const recopilado = await recopilarProyecto(orig, {
      git: false,
      evitar: EVITAR_DATOS.map((d) => path.join(orig, d)),
      maxArchivos: MAX_ARCHIVOS_COPIA,
      maxBytes: MAX_BYTES_COPIA,
    });
    let copiados = 0;
    let datos = 0;
    for (const a of recopilado.archivos) {
      comprobarSenal(ctx);
      if (esDato(a.rel)) {
        datos++;
        continue;
      }
      const dest = path.join(destino, a.rel);
      // Cinturón: nunca se escribe fuera de la carpeta del proyecto nuevo.
      if (path.relative(destino, dest).startsWith('..')) {
        datos++;
        continue;
      }
      await mkdir(path.dirname(dest), { recursive: true });
      await copyFile(a.abs, dest);
      copiados++;
    }
    ctx.linea(`Se copiaron ${copiados} archivos del proyecto de origen.`);
    const fuera = recopilado.excluidos + datos;
    if (fuera > 0) {
      ctx.linea(`Se dejaron fuera ${fuera} elementos (dependencias, secretos, datos y cachés).`);
    }
    if (recopilado.soloNube > 0) {
      ctx.linea(`${recopilado.soloNube} archivos «solo en la nube» no se copiaron.`);
    }
    ctx.marcar?.('archivos-copiados');
  };
}
