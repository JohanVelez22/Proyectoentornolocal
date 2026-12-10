/**
 * La ✕ de Naive UI (cajones, modales, avisos cerrables, etiquetas) lleva `aria-label="close"` fijo
 * en inglés y no sale del `locale` (QA 0.2.2, H-21). Aquí se traduce al idioma de la interfaz:
 * una pasada sobre lo que ya está y un observador para lo que se abra después.
 */
const SELECTOR = '.n-base-close';

/** Pone `texto` como etiqueta accesible de todas las ✕ de Naive bajo `raiz`. */
export function traducirBotonesCerrar(raiz: ParentNode, texto: string): void {
  if (raiz instanceof Element && raiz.matches(SELECTOR)) raiz.setAttribute('aria-label', texto);
  for (const el of raiz.querySelectorAll(SELECTOR)) {
    if (el.getAttribute('aria-label') !== texto) el.setAttribute('aria-label', texto);
  }
}

/**
 * Vigila el documento y traduce cada ✕ nueva (o la que Naive vuelva a pintar con «close»).
 * `texto` se lee en cada pasada, así que sigue al cambio de idioma. Devuelve cómo dejar de vigilar.
 */
export function vigilarBotonesCerrar(texto: () => string, raiz: Node = document.body): () => void {
  traducirBotonesCerrar(raiz as ParentNode, texto());
  const obs = new MutationObserver((cambios) => {
    const t = texto();
    for (const c of cambios) {
      if (c.type === 'attributes') {
        if (c.target instanceof Element && c.target.matches(SELECTOR)) {
          if (c.target.getAttribute('aria-label') !== t) c.target.setAttribute('aria-label', t);
        }
        continue;
      }
      for (const n of c.addedNodes) {
        if (n instanceof Element) traducirBotonesCerrar(n, t);
      }
    }
  });
  obs.observe(raiz, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['aria-label'],
  });
  return () => obs.disconnect();
}
