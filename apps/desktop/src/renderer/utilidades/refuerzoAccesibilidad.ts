/**
 * Nombres accesibles que Naive UI no pone (F43): los botones «+» y «−» de los campos numéricos no
 * tienen texto, y un campo suelto solo con `placeholder` o con una etiqueta que no está enlazada se
 * lee como «editar texto». Un solo repaso sobre el DOM de la ventana, sin tocar cada pantalla:
 * - los botones de `.n-input-number` reciben «Aumentar» y «Disminuir»;
 * - un campo (`input`, `textarea`) sin nombre toma el de su `placeholder`, el de la etiqueta del
 *   formulario más cercana o el texto corto que lo antecede;
 * - el selector de Naive UI se declara `combobox` con ese mismo nombre.
 * Lo que ya tiene `aria-label`, `aria-labelledby` o `<label for>` no se toca.
 */

export interface TextosRefuerzo {
  aumentar: string;
  disminuir: string;
}

const MAX_NOMBRE = 80;
const limpio = (s: string | null | undefined): string => (s ?? '').replace(/\s+/g, ' ').trim();

function tieneNombre(el: Element): boolean {
  if (limpio(el.getAttribute('aria-label')) || limpio(el.getAttribute('aria-labelledby')))
    return true;
  const id = el.getAttribute('id');
  if (id && el.ownerDocument.querySelector(`label[for="${CSS.escape(id)}"]`)) return true;
  return el.closest('label') !== null;
}

/** Nombre probable de un campo: etiqueta del formulario, placeholder o el texto corto que lo antecede. */
export function nombreProbable(el: Element): string {
  const formulario = el.closest('.n-form-item');
  const deFormulario = limpio(formulario?.querySelector('.n-form-item-label')?.textContent);
  if (deFormulario) return deFormulario.slice(0, MAX_NOMBRE);
  const marcador = limpio(el.getAttribute('placeholder'));
  if (marcador) return marcador.slice(0, MAX_NOMBRE);
  // El envoltorio de Naive UI (`.n-input`, `.n-select`…) es el que tiene vecinos.
  let nodo: Element | null = el.closest('.n-input, .n-input-number, .n-select') ?? el;
  for (let subida = 0; nodo && subida < 3; subida++, nodo = nodo.parentElement) {
    const previo = nodo.previousElementSibling;
    if (!previo) continue;
    const texto = limpio(previo.textContent);
    if (
      texto &&
      texto.length <= MAX_NOMBRE &&
      previo.querySelector('input, textarea, select') === null
    )
      return texto.replace(/[:：]\s*$/, '');
  }
  return '';
}

const CAMPOS = 'input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]), textarea';

/** Repasa `raiz` y completa lo que falte. Idempotente: se puede llamar tras cada cambio del DOM. */
export function reforzarAccesibilidad(raiz: ParentNode, t: TextosRefuerzo): void {
  for (const numero of raiz.querySelectorAll('.n-input-number')) {
    const botones = [...numero.querySelectorAll<HTMLElement>('.n-button')];
    // Con los botones a la derecha el orden es siempre «menos» y «más».
    const [menos, mas] = botones;
    if (menos && !tieneNombre(menos)) menos.setAttribute('aria-label', t.disminuir);
    if (mas && !tieneNombre(mas)) mas.setAttribute('aria-label', t.aumentar);
  }
  for (const campo of raiz.querySelectorAll<HTMLElement>(CAMPOS)) {
    if (tieneNombre(campo) || campo.closest('.n-base-selection')) continue;
    const nombre = nombreProbable(campo);
    if (nombre) campo.setAttribute('aria-label', nombre);
  }
  for (const sel of raiz.querySelectorAll<HTMLElement>('.n-base-selection')) {
    if (!sel.getAttribute('role')) sel.setAttribute('role', 'combobox');
    if (!sel.getAttribute('aria-haspopup')) sel.setAttribute('aria-haspopup', 'listbox');
    if (!tieneNombre(sel)) {
      const nombre = nombreProbable(sel);
      if (nombre) sel.setAttribute('aria-label', nombre);
    }
  }
}

/**
 * Vigila la ventana y repasa tras cada cambio (una vez por fotograma). `leerTextos` se llama en cada
 * repaso para seguir el idioma activo. Devuelve la función que deja de vigilar.
 */
export function vigilarAccesibilidad(
  raiz: HTMLElement,
  leerTextos: () => TextosRefuerzo,
): () => void {
  let pendiente = false;
  const pasar = (): void => {
    pendiente = false;
    reforzarAccesibilidad(raiz, leerTextos());
  };
  const observador = new MutationObserver(() => {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(pasar);
  });
  observador.observe(raiz, { childList: true, subtree: true });
  pasar();
  return () => observador.disconnect();
}
