import { DESCRIPCIONES_FAMILIA } from '../i18n/descripcionesModelos';

/**
 * Qué descripción de un modelo se muestra según el idioma de la interfaz. El catálogo trae la de
 * ollama.com en inglés; para cada FAMILIA hay una versión corta en español e inglés escrita a mano
 * (`i18n/descripcionesModelos.ts`). En los demás idiomas se arma un resumen con las etiquetas que
 * ya están traducidas (para qué sirve y cuántos tamaños hay). La descripción original en inglés
 * queda disponible aparte, solo si el idioma no es el inglés. Sin red ni estado.
 */
export type OrigenDescripcion = 'curada' | 'resumen' | 'original';

export interface DescripcionMostrada {
  texto: string;
  origen: OrigenDescripcion;
  /** La descripción original en inglés, solo si se muestra otra cosa y el idioma no es el inglés. */
  original: string | null;
}

const clave = (s: string): string => s.trim().toLowerCase();

/**
 * Familia del catálogo a la que corresponde un nombre. Una familia de Ollama (`llama3.2`) es ella
 * misma; un repositorio de Hugging Face (`lmstudio-community/Qwen3-4B-Instruct-2507-GGUF`) se reduce
 * quitando el autor, `-GGUF` y las colas (`-Instruct-2507`, `-4B`) hasta dar con una familia
 * conocida, probando también sin el guion entre el nombre y la versión (`gemma-3` → `gemma3`).
 * null si no se reconoce ninguna.
 */
export function familiaDelCatalogo(nombre: string): string | null {
  let base = clave(nombre.split(':')[0] ?? '');
  base = base.split('/').pop() ?? base;
  base = base.replace(/-gguf$/, '');
  if (base === '') return null;
  const candidatos = (b: string): string[] => [
    b,
    b.replace(/^([a-z]+)-(\d)/, '$1$2'),
    b.replace(/-(\d)/g, '$1'),
  ];
  for (let cola = base; cola !== '';) {
    for (const c of candidatos(cola)) {
      if (Object.hasOwn(DESCRIPCIONES_FAMILIA, c)) return c;
    }
    const i = cola.lastIndexOf('-');
    if (i <= 0) break;
    cola = cola.slice(0, i);
  }
  return null;
}

export interface EntradaDescribible {
  familia: string;
  descripcion: string;
}

export interface EtiquetasResumen {
  /** Para qué sirve, ya en el idioma de la interfaz («Para conversar»). */
  uso: string;
  /** «7 tamaños» en el idioma de la interfaz. */
  tamanos: (n: number) => string;
}

/**
 * La descripción a mostrar. `idioma` es el código del idioma de la interfaz (`es`, `en`, `ja`…);
 * `tamanos` es cuántas variantes de tamaño tiene la familia en la lista (0 o 1: no se menciona).
 */
export function descripcionLocalizada(
  e: EntradaDescribible,
  idioma: string,
  tamanos: number,
  etiquetas: EtiquetasResumen,
): DescripcionMostrada {
  const fam = familiaDelCatalogo(e.familia);
  const original = e.descripcion.trim();
  const sinOriginalAparte = (texto: string): string | null =>
    idioma === 'en' || original === '' || original === texto ? null : original;
  if (fam && (idioma === 'es' || idioma === 'en')) {
    const texto = DESCRIPCIONES_FAMILIA[fam]![idioma === 'es' ? 0 : 1];
    return { texto, origen: 'curada', original: sinOriginalAparte(texto) };
  }
  if (idioma === 'en') return { texto: original, origen: 'original', original: null };
  // Un nombre suelto sin descripción ni familia conocida (fuera del catálogo): no hay qué resumir.
  if (!fam && original === '') return { texto: '', origen: 'original', original: null };
  const texto = [etiquetas.uso, tamanos > 1 ? etiquetas.tamanos(tamanos) : null]
    .filter((x): x is string => !!x)
    .join(' · ');
  return { texto, origen: 'resumen', original: sinOriginalAparte(texto) };
}

/** Cuántas variantes de tamaño tiene cada familia en una lista (clave: familia en minúsculas). */
export function contarTamanos(lista: readonly { familia: string }[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const e of lista) m.set(clave(e.familia), (m.get(clave(e.familia)) ?? 0) + 1);
  return m;
}
