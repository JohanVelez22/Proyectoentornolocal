import { open, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { causaDeTexto, type CausaRespuesta } from '../primerosPasos/respuesta';
import { existe } from '../proyectos/archivos';
import type { PasoReceta, TipoPaso } from '../proyectos/config';
import { ARREGLOS_REVISION } from './constantes';
import type { ArregloRevision, HallazgoRevision, ResultadoRevision, TipoHallazgo } from './tipos';

/**
 * Qué se puede arreglar de lo que encontró la revisión. Solo fallos de causa conocida, con pasos
 * que WolfCore Dev ya sabe dar (los de preparar un proyecto). El código de la persona no se toca.
 */

const POR_CAUSA: Partial<Record<CausaRespuesta, ArregloRevision>> = {
  base_apagada: 'encender_base',
  dependencias: 'dependencias',
  clave_app: 'clave_app',
  base_falta: 'base',
  base_tablas: 'tablas',
  compilar: 'compilar',
};

/** Pasos de la receta de cada arreglo. `encender_base` no es un paso: enciende el servicio. */
const PASOS: Record<ArregloRevision, readonly TipoPaso[]> = {
  encender_base: [],
  dependencias: ['composer-install', 'npm-ci', 'pip-install'],
  clave_app: ['env-crear', 'key-generate'],
  base: ['bd-crear', 'migrar'],
  tablas: ['migrar'],
  compilar: ['npm-ci', 'npm-build'],
  imagenes: ['storage-link'],
};

/** Cambian la base: antes se guarda una copia. */
export const cambiaLaBase = (a: ArregloRevision): boolean => a === 'base' || a === 'tablas';

/** Arreglos que pide un hallazgo según lo que se vio. */
export function arreglosDeHallazgo(
  h: HallazgoRevision,
  /** Causa que la página calla (errores ocultos), sacada del registro o de la carpeta. */
  oculta: CausaRespuesta | null = null,
): ArregloRevision[] {
  const r = new Set<ArregloRevision>();
  const interno = h.tipo === 'error_servidor' || h.tipo === 'error_visible' || h.tipo === 'no_abre';
  for (const c of h.casos) {
    const d = c.detalle ?? '';
    if (interno) {
      const causa = causaDeTexto(d) ?? oculta;
      const a = causa && POR_CAUSA[causa];
      if (a) r.add(a);
    } else if (h.tipo === 'imagen_rota' && /^\/storage\//.test(d)) r.add('imagenes');
    else if (h.tipo === 'recurso_falta' && /^\/build\//.test(d)) r.add('compilar');
    else if (h.tipo === 'recurso_falta' && /^\/storage\//.test(d)) r.add('imagenes');
  }
  return [...r];
}

export function arreglosDeResultado(
  r: ResultadoRevision,
  oculta: CausaRespuesta | null = null,
): { arreglo: ArregloRevision; tipos: TipoHallazgo[] }[] {
  const por = new Map<ArregloRevision, TipoHallazgo[]>();
  for (const h of r.hallazgos)
    for (const a of arreglosDeHallazgo(h, oculta)) por.set(a, [...(por.get(a) ?? []), h.tipo]);
  return ARREGLOS_REVISION.filter((a) => por.has(a)).map((arreglo) => ({
    arreglo,
    tipos: por.get(arreglo)!,
  }));
}

/**
 * Los pasos que se darían en este proyecto: los de la receta de WolfCore Dev (nunca los que escriba
 * un repositorio), sin datos de ejemplo y sin repetir lo que ya está puesto.
 */
export async function pasosDeArreglo(
  arreglo: ArregloRevision,
  carpeta: string,
  receta: readonly PasoReceta[],
  destino: { instancia: string; base: string } | null = null,
): Promise<PasoReceta[]> {
  const pasos: PasoReceta[] = [];
  // La receta sale del `.env.example`, que puede nombrar otro motor: manda el `.env` en uso.
  if (arreglo === 'base' && destino)
    pasos.push({
      id: 'bd-crear',
      tipo: 'bd-crear',
      titulo: 'Crear la base de datos',
      // La instancia predeterminada se nombra solo con su motor.
      args: {
        [destino.instancia.includes('@') ? 'instancia' : 'motor']: destino.instancia,
        base: destino.base,
      },
    });
  for (const p of receta) {
    if (!PASOS[arreglo].includes(p.tipo) || p.tipo === 'bd-crear') continue;
    const sub = typeof p.args?.['carpeta'] === 'string' ? p.args['carpeta'] : '';
    if (p.tipo === 'npm-ci' && (await existe(path.join(carpeta, 'node_modules')))) continue;
    if (
      p.tipo === 'composer-install' &&
      (await existe(path.join(carpeta, 'vendor', 'autoload.php')))
    )
      continue;
    // Si faltaba lo de PHP, era eso; lo de Node se pide aparte, al compilar los estilos.
    if (arreglo === 'dependencias' && pasos.some((x) => x.tipo === 'composer-install')) continue;
    if (p.tipo === 'env-crear' && (await existe(path.join(carpeta, sub, '.env')))) continue;
    const args = { ...p.args };
    delete args['semilla'];
    pasos.push({ ...p, ...(p.args ? { args } : {}) });
  }
  // Si lo principal no está (p. ej. un proyecto sin «build»), no hay arreglo que ofrecer.
  const principal: Partial<Record<ArregloRevision, TipoPaso>> = {
    clave_app: 'key-generate',
    base: 'bd-crear',
    compilar: 'npm-build',
  };
  const p = principal[arreglo];
  return p && !pasos.some((x) => x.tipo === p) ? [] : pasos;
}

const COLA_REGISTRO = 256 * 1024;

const ENTRADA =
  /^\[(\d{4}-\d\d-\d\d)[ T](\d\d:\d\d:\d\d)[^\]]*\] \S+\.(?:ERROR|CRITICAL|ALERT|EMERGENCY): (.*)/;

/**
 * Causa conocida que dejó escrita Laravel durante la revisión: con los errores ocultos
 * (APP_DEBUG=false) la página solo dice «Server Error». Se toma la más reciente que se reconozca;
 * lo anterior a la revisión no cuenta.
 */
export async function causaDelRegistro(
  carpeta: string,
  desde: Date,
): Promise<CausaRespuesta | null> {
  const dir = path.join(carpeta, 'storage', 'logs');
  try {
    let elegido: { ruta: string; m: number; t: number } | null = null;
    for (const n of await readdir(dir)) {
      if (!/^laravel.*\.log$/.test(n)) continue;
      const s = await stat(path.join(dir, n));
      if (s.isFile() && (!elegido || s.mtimeMs > elegido.m))
        elegido = { ruta: path.join(dir, n), m: s.mtimeMs, t: s.size };
    }
    if (!elegido || elegido.m < desde.getTime()) return null;
    const f = await open(elegido.ruta, 'r');
    try {
      const n = Math.min(COLA_REGISTRO, elegido.t);
      const b = Buffer.alloc(n);
      await f.read(b, 0, n, elegido.t - n);
      const entradas = b
        .toString('utf8')
        .split('\n')
        .map((l) => ENTRADA.exec(l))
        .filter((x) => x !== null)
        .map((x) => ({ t: Date.parse(`${x[1]}T${x[2]}Z`), texto: x[3]!.slice(0, 2000) }));
      const ultima = entradas.at(-1);
      if (!ultima) return null;
      // Las horas van en la zona del proyecto: se miden contra la última, que es la del archivo.
      const limite = ultima.t - (elegido.m - desde.getTime()) - 1000;
      for (const e of entradas.reverse()) {
        const causa = e.t >= limite ? causaDeTexto(e.texto) : null;
        if (causa) return causa;
      }
      return null;
    } finally {
      await f.close();
    }
  } catch {
    return null;
  }
}
