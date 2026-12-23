import { ErrorWolf } from '../errores';
import type { ComprobacionSitio } from '../primerosPasos/estado';

/**
 * «Reparar» de un proyecto con un clic: lo mismo para el diálogo «¿Abre…?», Revisar el proyecto,
 * el Doctor y Zen-Pas. Hace, en orden, lo que suele impedir que un proyecto abra:
 *  1. instala la versión que pide y falta (PHP de su rama, Python, Node…), siempre desde el
 *     catálogo con su huella oficial: sin huella no se descarga;
 *  2. regenera la configuración de Nginx de los sitios;
 *  3. enciende lo que necesita y está parado (sus bases, su PHP, Nginx, Apache);
 *  4. inicia sus procesos principales parados (el del proxy y los de arranque automático);
 *  5. vuelve a comprobar si abre y devuelve el resultado.
 * Un paso que falla no detiene los demás: queda en el resultado con su error.
 */

export type AccionReparacion = 'instalar' | 'configuracion' | 'encender' | 'proceso';

export interface PasoReparacion {
  accion: AccionReparacion;
  /** Qué se tocó, para mostrarlo: «Python 3.12.8», «PHP 8.3», «Nginx», «uvicorn». */
  nombre: string;
  ok: boolean;
  /** Si falló: el código del catálogo de errores (para traducirlo) y el mensaje. */
  error?: { codigo: string | null; mensaje: string };
}

export interface ResultadoRepararProyecto {
  pasos: PasoReparacion[];
  comprobacion: ComprobacionSitio;
}

export interface FaltanteReparable {
  /** Servicio del catálogo (`php`, `python`, `node`…). */
  servicio: string;
  /** Lo que pide el proyecto (`8.3`, `3.12`, `>=20`). */
  pide: string;
  nombre: string;
}

export interface DepsReparar {
  /** Versiones que pide el proyecto y no están instaladas. */
  faltantes(): Promise<FaltanteReparable[]>;
  /** Versión del catálogo con huella que cumple lo pedido (la más nueva), o null. */
  versionParaInstalar(servicio: string, pide: string): Promise<string | null>;
  instalar(servicio: string, version: string): Promise<void>;
  regenerar(): Promise<void>;
  /** Servicios que el proyecto necesita y están parados, en orden de dependencias. */
  parados(): Promise<{ id: string; nombre: string }[]>;
  iniciar(id: string): Promise<void>;
  /** Procesos principales del proyecto que están parados. */
  procesosParados(): Promise<{ id: string; nombre: string }[]>;
  iniciarProceso(id: string): Promise<void>;
  comprobar(): Promise<ComprobacionSitio>;
}

const fallo = (e: unknown): { codigo: string | null; mensaje: string } => ({
  codigo: e instanceof ErrorWolf ? e.codigo : null,
  mensaje: e instanceof Error ? e.message : String(e),
});

async function paso(
  pasos: PasoReparacion[],
  accion: AccionReparacion,
  nombre: string,
  hacer: () => Promise<void>,
): Promise<boolean> {
  try {
    await hacer();
    pasos.push({ accion, nombre, ok: true });
    return true;
  } catch (e) {
    pasos.push({ accion, nombre, ok: false, error: fallo(e) });
    return false;
  }
}

export async function repararProyecto(d: DepsReparar): Promise<ResultadoRepararProyecto> {
  const pasos: PasoReparacion[] = [];
  for (const f of await d.faltantes().catch(() => [])) {
    const version = await d.versionParaInstalar(f.servicio, f.pide).catch(() => null);
    if (!version) {
      pasos.push({
        accion: 'instalar',
        nombre: `${f.nombre} ${f.pide}`,
        ok: false,
        error: {
          codigo: 'catalogo.version_no_encontrada',
          mensaje: `No hay una versión de ${f.nombre} ${f.pide} con huella oficial en el catálogo.`,
        },
      });
      continue;
    }
    await paso(pasos, 'instalar', `${f.nombre} ${version}`, () => d.instalar(f.servicio, version));
  }
  await paso(pasos, 'configuracion', 'Nginx', () => d.regenerar());
  for (const s of await d.parados().catch(() => [])) {
    await paso(pasos, 'encender', s.nombre, () => d.iniciar(s.id));
  }
  for (const p of await d.procesosParados().catch(() => [])) {
    await paso(pasos, 'proceso', p.nombre, () => d.iniciarProceso(p.id));
  }
  return { pasos, comprobacion: await d.comprobar() };
}

/** Lo que «Reparar» arreglaría ahora (solo lee): para mostrar el botón solo cuando hay algo. */
export interface PendientesReparacion {
  /** Versiones que pide y faltan («Python 3.12»). */
  instalar: string[];
  /** Servicios que necesita y están parados («PostgreSQL»). */
  encender: string[];
  /** Procesos principales parados o con error («uvicorn»). */
  procesos: string[];
}

export async function pendientesReparacion(
  d: Pick<DepsReparar, 'faltantes' | 'parados' | 'procesosParados'>,
): Promise<PendientesReparacion> {
  const [faltan, parados, procesos] = await Promise.all([
    d.faltantes().catch(() => []),
    d.parados().catch(() => []),
    d.procesosParados().catch(() => []),
  ]);
  return {
    instalar: faltan.map((f) => `${f.nombre} ${f.pide}`),
    encender: parados.map((s) => s.nombre),
    procesos: procesos.map((p) => p.nombre),
  };
}
