/**
 * Exportar e importar un proyecto (`.wolfcore`): lógica pura de la interfaz, sin Vue ni IPC. El
 * núcleo vuelve a validar todo; aquí solo se decide qué se puede pulsar y qué se envía.
 */
import type {
  OpcionesImportarProyecto,
  ResultadoImportarProyecto,
  VistaExportarProyecto,
  VistaImportarProyecto,
} from '../../shared/api';

/** Mínimo de la contraseña (el mismo que exige el núcleo al cifrar). */
export const LARGO_MINIMO_CLAVE = 10;

export interface CasillasExportar {
  base: boolean;
  archivos: boolean;
  env: boolean;
}

/** Casillas con las que se abre el diálogo: el `.env` SIEMPRE desmarcado. */
export function casillasIniciales(v: VistaExportarProyecto | null): CasillasExportar {
  return { archivos: true, base: v?.base?.disponible === true, env: false };
}

/** Lo que no se puede marcar se desmarca (base apagada, proyecto sin `.env`). */
export function casillasPosibles(c: CasillasExportar, v: VistaExportarProyecto): CasillasExportar {
  return {
    archivos: c.archivos,
    base: c.base && v.base?.disponible === true,
    env: c.env && v.env.existe,
  };
}

export type ProblemaClave = 'corta' | 'distinta';

/**
 * La contraseña de exportar: obligatoria con el `.env`; opcional si solo va la base (la cifra).
 * Vacía y sin `.env` vale (no se cifra nada).
 */
export function problemaClaveExportar(
  c: CasillasExportar,
  clave: string,
  repetida: string,
): ProblemaClave | null {
  if (!c.env && clave === '') return null;
  if ([...clave].length < LARGO_MINIMO_CLAVE) return 'corta';
  return clave === repetida ? null : 'distinta';
}

/** ¿Se pide contraseña en el diálogo de exportar? */
export const pideClaveExportar = (c: CasillasExportar): boolean => c.env || c.base;

/** Las líneas de la vista previa: qué entra en el archivo con esas casillas. */
export type LineaVista =
  | { clave: 'datos' | 'base' | 'baseCifrada' | 'repositorio' | 'envCifrado' | 'envEjemplo' }
  | { clave: 'archivos'; total: number };

/**
 * Avisos de lo que viaja sin cifrar entre los archivos y conviene revisar antes de compartir el
 * `.wolfcore`: el historial de git (cuando la carpeta `.git` entra) y las plantillas del `.env`.
 */
export function avisosArchivosExportar(
  v: VistaExportarProyecto,
  t: { avisoHistorial: string; avisoPlantillaEnv: string },
): string[] {
  const res: string[] = [];
  if (v.archivos.repositorio) res.push(t.avisoHistorial);
  const plantillas = v.archivos.plantillasEnv;
  if (plantillas.length > 0) {
    res.push(t.avisoPlantillaEnv.split('{archivos}').join(plantillas.join(', ')));
  }
  return res;
}

export function lineasVista(
  v: VistaExportarProyecto,
  c: CasillasExportar,
  conClave: boolean,
): LineaVista[] {
  const res: LineaVista[] = [{ clave: 'datos' }];
  if (c.archivos) {
    res.push({ clave: 'archivos', total: v.archivos.total });
    if (v.archivos.repositorio) res.push({ clave: 'repositorio' });
  }
  if (c.base && v.base?.disponible) res.push({ clave: conClave ? 'baseCifrada' : 'base' });
  if (c.env && v.env.existe) res.push({ clave: 'envCifrado' });
  else if (v.env.ejemplo !== 'ninguno') res.push({ clave: 'envEjemplo' });
  return res;
}

/* ───────────── Importar ───────────── */

const RESERVADOS = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i;

/** Un solo tramo de carpeta, sin barras, dos puntos ni punto o espacio al final. */
export function nombreCarpetaValido(n: string): boolean {
  return (
    n.length > 0 &&
    n.length <= 100 &&
    n === n.trim() &&
    !/[<>:"/\\|?*]/.test(n) &&
    ![...n].some((c) => c.charCodeAt(0) < 0x20) &&
    !n.endsWith('.') &&
    n !== '..' &&
    !RESERVADOS.test(n)
  );
}

/** `tienda-2.test` con extensión `test` → `tienda-2`. */
export function nombreDeDominio(dominio: string, extension: string): string {
  const fin = `.${extension.toLowerCase()}`;
  const d = dominio.toLowerCase();
  return d.endsWith(fin) ? d.slice(0, -fin.length) : d;
}

/** Nombre del dominio (lo que va antes de la extensión): etiquetas con letras, números y guiones. */
export function nombreDominioValido(n: string): boolean {
  return (
    n.length <= 200 &&
    /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)*$/.test(n)
  );
}

export const nombreBaseValido = (n: string): boolean => /^[A-Za-z0-9_$-]{1,64}$/.test(n);

/** La ruta que se va a crear, con el separador que ya usa la carpeta elegida. */
export function rutaDestino(padre: string, nombre: string): string {
  const sep = padre.includes('\\') ? '\\' : '/';
  return `${padre.replace(/[\\/]+$/, '')}${sep}${nombre}`;
}

export interface EstadoImportarProyecto {
  vista: VistaImportarProyecto;
  origen: OpcionesImportarProyecto['origen'];
  carpeta: string | null;
  nombreCarpeta: string;
  nombreDominio: string;
  sufijo: string;
  /** La extensión es pública y hace falta marcar la confirmación. */
  pideConfirmarPublico: boolean;
  dominioPublico: boolean;
  restaurarBase: boolean;
  nombreBase: string;
  usarEnv: boolean;
  clave: string;
  instalarComposer: boolean;
  instalarNpm: boolean;
  confirmado: boolean;
}

/** ¿El archivo trae un volcado de la base? */
export const traeBase = (v: VistaImportarProyecto): boolean =>
  v.manifiesto.base !== null && v.manifiesto.incluye.base;

/** ¿El archivo trae el `.env` cifrado? */
export const traeEnv = (v: VistaImportarProyecto): boolean =>
  v.manifiesto.incluye.env === 'cifrado';

/** Con lo marcado, ¿hace falta la contraseña del archivo? */
export function claveNecesaria(e: EstadoImportarProyecto): boolean {
  const m = e.vista.manifiesto;
  return (
    (e.usarEnv && traeEnv(e.vista)) ||
    (e.restaurarBase && traeBase(e.vista) && m.incluye.baseCifrada)
  );
}

export type BloqueoArchivos = 'sin_carpeta' | 'nombre_invalido';
export function bloqueoArchivos(e: EstadoImportarProyecto): BloqueoArchivos | null {
  if (!e.carpeta) return 'sin_carpeta';
  if (e.origen !== 'carpeta' && !nombreCarpetaValido(e.nombreCarpeta)) return 'nombre_invalido';
  return null;
}

export type BloqueoDominio = 'invalido' | 'falta_confirmar';
export function bloqueoDominio(e: EstadoImportarProyecto): BloqueoDominio | null {
  if (!nombreDominioValido(e.nombreDominio)) return 'invalido';
  if (e.pideConfirmarPublico && !e.dominioPublico) return 'falta_confirmar';
  return null;
}

export type BloqueoOpciones = 'base_invalida' | 'falta_clave' | 'falta_confirmar';
export function bloqueoOpciones(e: EstadoImportarProyecto): BloqueoOpciones | null {
  if (e.restaurarBase && traeBase(e.vista) && !nombreBaseValido(e.nombreBase)) {
    return 'base_invalida';
  }
  if (claveNecesaria(e) && e.clave === '') return 'falta_clave';
  return e.confirmado ? null : 'falta_confirmar';
}

export const dominioDe = (e: EstadoImportarProyecto): string =>
  `${e.nombreDominio}.${e.sufijo}`.toLowerCase();

/** Lo que se envía al proceso principal. Solo se llama con `confirmado` marcado. */
export function opcionesImportarProyecto(e: EstadoImportarProyecto): OpcionesImportarProyecto {
  const m = e.vista.manifiesto;
  const restaurarBase = e.restaurarBase && traeBase(e.vista);
  const usarEnv = e.usarEnv && traeEnv(e.vista);
  const o: OpcionesImportarProyecto = {
    origen: e.origen,
    carpeta: e.carpeta ?? '',
    dominio: dominioDe(e),
    restaurarBase,
    usarEnv,
    clave: claveNecesaria(e) ? e.clave : null,
    instalarComposer: e.instalarComposer && m.proyecto.tieneComposer,
    instalarNpm: e.instalarNpm && m.proyecto.tienePackageJson,
    confirmado: true,
  };
  if (e.origen !== 'carpeta') o.nombreCarpeta = e.nombreCarpeta;
  if (e.pideConfirmarPublico && e.dominioPublico) o.dominioPublico = true;
  if (restaurarBase && m.base && e.nombreBase !== m.base.nombre) o.nombreBase = e.nombreBase;
  return o;
}

/** Cómo terminó: todo listo, con cosas por revisar o sin sitio. */
export function balanceImportar(r: ResultadoImportarProyecto): 'listo' | 'parcial' | 'sin_sitio' {
  if (r.sitioId === null) return 'sin_sitio';
  return r.pasos.some((p) => p.estado === 'fallo') ? 'parcial' : 'listo';
}

/** ¿Es un `.wolfcore` lo que se soltó? (solo por el nombre; el proceso principal lo valida). */
export const esArchivoProyecto = (nombre: string): boolean => /\.wolfcore$/i.test(nombre);
