/**
 * Índice fijo de Ajustes (F1, idea 3): lógica pura de qué sección está a la vista y de cuándo cabe
 * el índice lateral. Nada de aquí toca el DOM salvo `observarSecciones`, que recibe el
 * `IntersectionObserver` y la búsqueda de elementos por parámetro (así se prueba sin navegador).
 */

/** Las tarjetas de Ajustes, en el orden en que aparecen. Cada una es `<section id="ajustes-<id>">`. */
export const SECCIONES_AJUSTES = [
  'apariencia',
  'perfilUso',
  'avisos',
  'telegram',
  'funciones',
  'general',
  'arranque',
  'servicios',
  'https',
  'herramientas',
  'cli',
  'captura',
  'mcp',
  'perfiles',
  'copias',
  'actualizaciones',
  'acerca',
] as const;
export type SeccionAjustes = (typeof SECCIONES_AJUSTES)[number];

/** Ancho de la columna del índice. */
export const ANCHO_INDICE_PX = 180;
/** Ancho de la columna de tarjetas. */
export const ANCHO_TARJETAS_PX = 760;
export const SEPARACION_INDICE_PX = 24;
/**
 * Ancho de contenedor (no de ventana: el Marco ya resta la barra lateral) desde el que cabe el
 * índice (180 + 24 + ≈ 700 de tarjetas). Por debajo, pestañas fijas arriba. Con la ventana a
 * 1280 px el contenido mide ≈ 950 px: el índice se ve en el tamaño más corriente.
 */
export const ANCHO_MINIMO_INDICE_PX = 900;

export const idDeSeccion = (id: SeccionAjustes): string => `ajustes-${id}`;

export function modoIndice(anchoContenedor: number): 'indice' | 'pestanas' {
  return anchoContenedor >= ANCHO_MINIMO_INDICE_PX ? 'indice' : 'pestanas';
}

export interface CajaSeccion {
  id: SeccionAjustes;
  /** Borde superior respecto a la ventana (negativo = ya pasó por arriba). */
  arriba: number;
  abajo: number;
}

/**
 * Sección que corresponde a la posición actual: la que cruza la línea `margenSuperior`; si
 * ninguna la cruza (hueco entre tarjetas), la última que quedó por encima; si todas están más
 * abajo (arriba del todo), la primera. Con `alFinal` (la página llegó abajo) gana la última aunque
 * no llegue a la línea: una tarjeta corta nunca podría activarse de otro modo. Lista vacía → null.
 */
export function seccionActiva(
  cajas: readonly CajaSeccion[],
  margenSuperior: number,
  alFinal = false,
): SeccionAjustes | null {
  if (cajas.length === 0) return null;
  if (alFinal) return cajas[cajas.length - 1]!.id;
  let porEncima: SeccionAjustes | null = null;
  for (const c of cajas) {
    if (c.arriba <= margenSuperior && c.abajo > margenSuperior) return c.id;
    if (c.abajo <= margenSuperior) porEncima = c.id;
  }
  return porEncima ?? cajas[0]!.id;
}

type CrearObservador = (
  cb: IntersectionObserverCallback,
  o: IntersectionObserverInit,
) => Pick<IntersectionObserver, 'observe' | 'disconnect'>;

interface ElementoObservable {
  getBoundingClientRect(): { top: number; bottom: number };
  closest?(selector: string): {
    /** Caja del contenedor que se desplaza: la línea de las secciones cuenta desde SU borde. */
    getBoundingClientRect?(): { top: number };
    scrollTop: number;
    clientHeight: number;
    scrollHeight: number;
    addEventListener?: (n: string, f: () => void, o?: { passive: boolean }) => void;
    removeEventListener?: (n: string, f: () => void) => void;
  } | null;
}

/** Margen del `IntersectionObserver` (solo avisa de que hay que recalcular). */
export const MARGEN_SECCION_PX = 24;
/** Lo que la línea queda por debajo de la barra de pestañas fijas (su `scroll-margin` + 8 px). */
export const HOLGURA_PESTANAS_PX = 24;
/** Línea con pestañas fijas de `alto` px (una, dos o tres filas). */
export const lineaConPestanas = (alto: number): number =>
  Math.max(LINEA_SECCION_PX, Math.round(alto) + HOLGURA_PESTANAS_PX);
/**
 * Línea (px por debajo del borde superior del contenedor que se desplaza) desde la que una sección
 * «empieza» a contar como la actual. Cubre el `scroll-margin-top` con que se llega a una sección
 * (12 px con índice y 56 px con pestañas fijas): antes se medía desde la ventana, sin restar la
 * cabecera, y al elegir «General» quedaba resaltada «Avisos» (F24).
 */
export const LINEA_SECCION_PX = 64;
/** Lo que la cabecera flotante ocupa sobre el contenido (`--wc-cabecera-hueco` de estilos.css). */
export const HUECO_CABECERA_PX = 64;

/**
 * Observa las secciones y llama a `alCambiar` con la que corresponde (solo cuando cambia).
 * Devuelve la función que desconecta. Sin `IntersectionObserver` (y sin uno inyectado) no hace
 * nada y devuelve una función vacía. `linea` da la línea de cada momento: con pestañas que pasan a
 * dos o tres filas (cierre) la barra fija es más alta y la línea baja con ella.
 */
export function observarSecciones(
  ids: readonly SeccionAjustes[],
  alCambiar: (id: SeccionAjustes) => void,
  crear?: CrearObservador,
  obtener: (id: SeccionAjustes) => ElementoObservable | null = (id) =>
    typeof document === 'undefined'
      ? null
      : (document.getElementById(idDeSeccion(id)) as unknown as ElementoObservable | null),
  linea: () => number = () => LINEA_SECCION_PX,
): () => void {
  const fabrica: CrearObservador | null =
    crear ??
    (typeof IntersectionObserver === 'undefined'
      ? null
      : (cb, o) => new IntersectionObserver(cb, o));
  if (!fabrica) return () => undefined;

  let ultima: SeccionAjustes | null = null;
  const elementos: { id: SeccionAjustes; el: ElementoObservable }[] = [];
  for (const id of ids) {
    const el = obtener(id);
    if (el) elementos.push({ id, el });
  }

  const recalcular = (): void => {
    const cajas = elementos.map(({ id, el }) => {
      const r = el.getBoundingClientRect();
      return { id, arriba: r.top, abajo: r.bottom };
    });
    const cont = elementos[0]?.el.closest?.('.n-scrollbar-container') ?? null;
    const alFinal =
      !!cont && cont.scrollTop > 0 && cont.scrollTop + cont.clientHeight >= cont.scrollHeight - 2;
    const base = cont?.getBoundingClientRect?.().top ?? 0;
    const id = seccionActiva(cajas, base + linea(), alFinal);
    if (id !== null && id !== ultima) {
      ultima = id;
      alCambiar(id);
    }
  };

  const observador = fabrica(() => recalcular(), {
    // Solo cuenta la franja de arriba: una sección «entra» al cruzar la línea del margen.
    rootMargin: `-${MARGEN_SECCION_PX}px 0px -60% 0px`,
    threshold: [0, 1],
  });
  for (const { el } of elementos) observador.observe(el as unknown as Element);

  // Llegar al final de la página no cruza ninguna línea: se mira también al desplazar.
  const cont = elementos[0]?.el.closest?.('.n-scrollbar-container') ?? null;
  cont?.addEventListener?.('scroll', recalcular, { passive: true });
  recalcular();

  return () => {
    observador.disconnect();
    cont?.removeEventListener?.('scroll', recalcular);
  };
}
