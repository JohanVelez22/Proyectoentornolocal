/**
 * Nombres accesibles que Naive UI no pone (F43): los botones «+» y «−» de los campos numéricos no
 * tienen texto, y un campo suelto solo con `placeholder` o con una etiqueta que no está enlazada se
 * lee como «editar texto». Un solo repaso sobre el DOM de la ventana, sin tocar cada pantalla:
 * - los botones de `.n-input-number` reciben «Aumentar» y «Disminuir»;
 * - un campo (`input`, `textarea`) sin nombre toma el de su `placeholder`, el de la etiqueta del
 *   formulario más cercana o el texto corto que lo antecede;
 * - el selector de Naive UI se declara `combobox` con ese mismo nombre.
 * Lo que ya tiene `aria-label`, `aria-labelledby` o `<label for>` puesto por el código no se toca.
 * Lo que pone este repaso queda marcado con `data-a11y-auto` y se recalcula en cada repaso (cambio
 * de idioma, placeholder reutilizado…).
 */

export interface TextosRefuerzo {
  aumentar: string;
  disminuir: string;
}

const MAX_NOMBRE = 80;
/** Tope de nodos que se recorren para leer un texto vecino (una tabla o un registro no se leen). */
const MAX_NODOS_TEXTO = 60;
/** Marca de los nombres que puso este repaso (los únicos que se recalculan). */
const AUTO = 'data-a11y-auto';
const limpio = (s: string | null | undefined): string => (s ?? '').replace(/\s+/g, ' ').trim();
const CAMPO_DENTRO = 'input, textarea, select';

function tieneNombre(el: Element): boolean {
  if (el.hasAttribute(AUTO)) return false;
  if (limpio(el.getAttribute('aria-label')) || limpio(el.getAttribute('aria-labelledby')))
    return true;
  // `labels` lo da el navegador sin buscar en todo el documento (`<label for>` y `<label>` que lo
  // envuelve).
  const etiquetas = (el as HTMLInputElement).labels;
  if (etiquetas && etiquetas.length > 0) return true;
  return el.closest('label') !== null;
}

/** Pone el nombre calculado (y la marca) o, si ya no hay ninguno, quita el que se había puesto. */
function ponerNombre(el: Element, nombre: string): void {
  if (nombre) {
    if (el.getAttribute('aria-label') !== nombre) el.setAttribute('aria-label', nombre);
    el.setAttribute(AUTO, '');
  } else if (el.hasAttribute(AUTO)) {
    el.removeAttribute('aria-label');
    el.removeAttribute(AUTO);
  }
}

/**
 * Texto de `raiz` leído con tope: recorre como mucho `MAX_NODOS_TEXTO` nodos y para en cuanto pasa
 * de `max` caracteres (nunca `textContent`, que en un registro o una tabla arma cadenas enormes).
 * `completo` es falso si se cortó; `conCampo`, si dentro hay un campo.
 */
function leerTexto(
  raiz: Element,
  max: number,
): { texto: string; completo: boolean; conCampo: boolean } {
  const doc = raiz.ownerDocument;
  // 1 = elementos, 4 = textos (NodeFilter no existe fuera del navegador en algunas pruebas).
  const recorrido = doc.createTreeWalker(raiz, 0x1 | 0x4);
  let bruto = '';
  let nodos = 0;
  for (let n: Node | null = recorrido.currentNode; n; n = recorrido.nextNode()) {
    if (++nodos > MAX_NODOS_TEXTO)
      return { texto: limpio(bruto), completo: false, conCampo: false };
    if (n.nodeType === 1) {
      if (n !== raiz && (n as Element).matches(CAMPO_DENTRO))
        return { texto: '', completo: false, conCampo: true };
      continue;
    }
    // Se toma solo un trozo de cada texto: basta para saber si cabe en `max`.
    bruto += (n.nodeValue ?? '').slice(0, max * 4);
    if (limpio(bruto).length > max)
      return { texto: limpio(bruto), completo: false, conCampo: false };
  }
  return { texto: limpio(bruto), completo: true, conCampo: false };
}

/** Nombre probable de un campo: etiqueta del formulario, placeholder o el texto corto que lo antecede. */
export function nombreProbable(el: Element): string {
  const formulario = el.closest('.n-form-item');
  const etiqueta = formulario?.querySelector('.n-form-item-label');
  const deFormulario = etiqueta ? leerTexto(etiqueta, MAX_NOMBRE).texto : '';
  if (deFormulario) return deFormulario.slice(0, MAX_NOMBRE);
  const marcador = limpio(el.getAttribute('placeholder'));
  if (marcador) return marcador.slice(0, MAX_NOMBRE);
  // El envoltorio de Naive UI (`.n-input`, `.n-select`…) es el que tiene vecinos.
  let nodo: Element | null = el.closest('.n-input, .n-input-number, .n-select') ?? el;
  for (let subida = 0; nodo && subida < 3; subida++, nodo = nodo.parentElement) {
    const previo = nodo.previousElementSibling;
    if (!previo) continue;
    const { texto, completo, conCampo } = leerTexto(previo, MAX_NOMBRE);
    if (texto && completo && !conCampo) return texto.replace(/[:：]\s*$/, '');
  }
  return '';
}

const CAMPOS = 'input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]), textarea';

/** Los elementos de `raiz` que cumplen `selector`, `raiz` incluida si es un elemento. */
function buscar<T extends Element>(raiz: ParentNode, selector: string): T[] {
  const dentro = [...raiz.querySelectorAll<T>(selector)];
  return raiz instanceof Element && raiz.matches(selector)
    ? [raiz as unknown as T, ...dentro]
    : dentro;
}

/** Repasa `raiz` y completa lo que falte. Idempotente: se puede llamar tras cada cambio del DOM. */
export function reforzarAccesibilidad(raiz: ParentNode, t: TextosRefuerzo): void {
  for (const numero of buscar(raiz, '.n-input-number')) {
    const botones = [...numero.querySelectorAll<HTMLElement>('.n-button')];
    // Con los botones a la derecha el orden es siempre «menos» y «más».
    const [menos, mas] = botones;
    if (menos && !tieneNombre(menos)) ponerNombre(menos, t.disminuir);
    if (mas && !tieneNombre(mas)) ponerNombre(mas, t.aumentar);
  }
  for (const campo of buscar<HTMLElement>(raiz, CAMPOS)) {
    if (tieneNombre(campo) || campo.closest('.n-base-selection')) continue;
    ponerNombre(campo, nombreProbable(campo));
  }
  for (const sel of buscar<HTMLElement>(raiz, '.n-base-selection')) {
    if (!sel.getAttribute('role')) sel.setAttribute('role', 'combobox');
    if (!sel.getAttribute('aria-haspopup')) sel.setAttribute('aria-haspopup', 'listbox');
    if (!tieneNombre(sel)) ponerNombre(sel, nombreProbable(sel));
  }
}

export interface OpcionesVigilancia {
  /** Milisegundos que se juntan los cambios antes de repasar (por omisión 150). */
  espera?: number;
  /** Aviso de cada repaso (`completo`: toda la raíz). Solo para las pruebas. */
  alRepasar?: (completo: boolean) => void;
}

/** Hasta dónde repasar por un nodo nuevo: su campo numérico o su elemento de formulario, si los hay. */
function ambitoDe(n: Node): Element | null {
  const el = n.nodeType === 1 ? (n as Element) : n.parentElement;
  return el?.closest('.n-form-item, .n-input-number') ?? el ?? null;
}

/**
 * Vigila la ventana y repasa lo que cambia: solo los nodos añadidos (y lo que llevan dentro), juntos
 * en un repaso cada `espera` ms. La raíz entera se repasa al empezar y al cambiar el idioma
 * (`lang` del documento o textos distintos). `leerTextos` se llama en cada repaso para seguir el
 * idioma activo. Devuelve la función que deja de vigilar.
 */
export function vigilarAccesibilidad(
  raiz: HTMLElement,
  leerTextos: () => TextosRefuerzo,
  opciones: OpcionesVigilancia = {},
): () => void {
  const espera = opciones.espera ?? 150;
  const pendientes = new Set<Element>();
  let todo = false;
  let reloj: ReturnType<typeof setTimeout> | null = null;
  let previos = '';

  const pasar = (): void => {
    reloj = null;
    const t = leerTextos();
    const clave = `${t.aumentar}\u0000${t.disminuir}`;
    const completo = todo || clave !== previos;
    previos = clave;
    todo = false;
    const lista = [...pendientes];
    pendientes.clear();
    if (completo) reforzarAccesibilidad(raiz, t);
    else for (const el of lista) if (el.isConnected) reforzarAccesibilidad(el, t);
    opciones.alRepasar?.(completo);
  };
  const programar = (): void => {
    reloj ??= setTimeout(pasar, espera);
  };

  const observador = new MutationObserver((cambios) => {
    for (const c of cambios) {
      if (c.type === 'attributes') {
        const a = ambitoDe(c.target);
        if (a) pendientes.add(a);
        continue;
      }
      for (const n of c.addedNodes) {
        const a = ambitoDe(n);
        if (a) pendientes.add(a);
      }
    }
    if (pendientes.size > 0) programar();
  });
  observador.observe(raiz, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['placeholder'],
  });
  // Cambio de idioma: `cambiarIdioma` fija `lang` en <html>.
  const idioma = new MutationObserver(() => {
    todo = true;
    programar();
  });
  const html = raiz.ownerDocument.documentElement;
  idioma.observe(html, { attributes: true, attributeFilter: ['lang'] });

  todo = true;
  pasar();
  return () => {
    observador.disconnect();
    idioma.disconnect();
    if (reloj) clearTimeout(reloj);
    reloj = null;
  };
}
