/**
 * Notificaciones sin repetir. Cuando un mismo fallo llega por dos caminos a la vez (por ejemplo la
 * acción que falló y el aviso que la propia ventana recibe del núcleo), la persona veía el MISMO
 * error dos veces («No se pudo completar la acción… Acceso denegado»). Aquí, una notificación o un
 * mensaje idéntico (mismo tipo, título y contenido) que llega antes de `VENTANA_MS` de la anterior
 * no se vuelve a mostrar: se devuelve la que ya está en pantalla.
 *
 * Se instala UNA vez sobre los objetos de Naive UI (`useNotification()` y `useMessage()` devuelven
 * siempre el mismo objeto, así que lo cambia para todos los componentes a la vez).
 */

/** Dos avisos iguales con menos tiempo entre sí que esto cuentan como uno. */
export const VENTANA_MS = 2000;

const TIPOS = ['error', 'warning', 'info', 'success'] as const;

/** Lo mínimo que se usa de las APIs de notificación y de mensaje de Naive UI. */
type ApiAviso = Partial<Record<(typeof TIPOS)[number], (...args: never[]) => unknown>>;

/** Lo que identifica un aviso: tipo, título y contenido (si son texto; si no, no se compara). */
function claveDe(tipo: string, args: unknown[]): string | null {
  const a = args[0];
  if (typeof a === 'string') return `${tipo}\u0000${a}`;
  if (a !== null && typeof a === 'object') {
    const { title, content } = a as { title?: unknown; content?: unknown };
    const t = title === undefined ? '' : title;
    const c = content === undefined ? '' : content;
    if (typeof t === 'string' && typeof c === 'string') return `${tipo}\u0000${t}\u0000${c}`;
  }
  return null;
}

/**
 * Cambia en el sitio los métodos `error`, `warning`, `info` y `success` de `api`. Devuelve una
 * función que los deja como estaban (para las pruebas).
 */
export function sinAvisosRepetidos(
  api: ApiAviso,
  ahora: () => number = Date.now,
  ventanaMs: number = VENTANA_MS,
): () => void {
  const recientes = new Map<string, { en: number; resultado: unknown }>();
  const originales: Partial<Record<string, unknown>> = {};
  for (const tipo of TIPOS) {
    const original = api[tipo] as ((...args: unknown[]) => unknown) | undefined;
    if (typeof original !== 'function') continue;
    originales[tipo] = original;
    (api as Record<string, unknown>)[tipo] = (...args: unknown[]): unknown => {
      const clave = claveDe(tipo, args);
      if (clave === null) return original(...args);
      const t = ahora();
      const previo = recientes.get(clave);
      if (previo && t - previo.en < ventanaMs) return previo.resultado;
      // Lo viejo se olvida para que el mapa no crezca con avisos que ya no se repiten.
      for (const [k, v] of recientes) if (t - v.en >= ventanaMs) recientes.delete(k);
      const resultado = original(...args);
      recientes.set(clave, { en: t, resultado });
      return resultado;
    };
  }
  return () => {
    for (const tipo of TIPOS) {
      if (originales[tipo]) (api as Record<string, unknown>)[tipo] = originales[tipo];
    }
  };
}
