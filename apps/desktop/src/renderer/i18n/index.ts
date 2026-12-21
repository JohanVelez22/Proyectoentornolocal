/**
 * Idioma de la interfaz. `textos` tiene la forma de `es` (y de `en`), pero cada acceso lee el
 * idioma activo: `textos.nav.inicio` en una plantilla o un `computed` se vuelve a pintar solo al
 * cambiar de idioma, y `const t = textos.proyectos` sigue siendo "vivo" (es otro nodo del mismo
 * proxy, no una copia). Lo único que no se actualiza es un texto ya copiado a una variable; por
 * eso las vistas se vuelven a montar al cambiar de idioma (ver Marco.vue).
 */
import { DE_OTRO_SISTEMA, SUSTITUTOS_UNIX, adaptarHoja, sistemaVentana } from './sistema';
import { IDIOMAS_UI, type FormatoHora, type IdiomaUi } from '@pel/core';
import { computed, ref } from 'vue';
import { IDIOMAS, esIdiomaBase } from '../../shared/idiomas';
import { de } from './de';
import { en } from './en';
import { es, type Textos, type TextosParciales } from './es';
import { fr } from './fr';
import { hi } from './hi';
import { id } from './id';
import { it } from './it';
import { ja } from './ja';
import { ko } from './ko';
import { nl } from './nl';
import { pl } from './pl';
import { pt } from './pt';
import { ru } from './ru';
import { tr } from './tr';
import { uk } from './uk';
import { zh } from './zh';
import { deExtra } from './extra/de';
import { hiExtra } from './extra/hi';
import { idExtra } from './extra/id';
import { itExtra } from './extra/it';
import { jaExtra } from './extra/ja';
import { koExtra } from './extra/ko';
import { nlExtra } from './extra/nl';
import { plExtra } from './extra/pl';
import { ruExtra } from './extra/ru';
import { trExtra } from './extra/tr';
import { ukExtra } from './extra/uk';
import { zhExtra } from './extra/zh';
import { viExtra } from './extra/vi';
import { thExtra } from './extra/th';
import { svExtra } from './extra/sv';
import { csExtra } from './extra/cs';
import { roExtra } from './extra/ro';
import { elExtra } from './extra/el';

export type { Textos, TextosParciales } from './es';

export {
  IDIOMAS,
  IDIOMAS_BASE,
  esIdiomaBase,
  esIdiomaParcial,
  idiomaDeLocale,
  type InfoIdioma,
} from '../../shared/idiomas';
export type Idioma = IdiomaUi;

const esObjeto = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === 'object' && !Array.isArray(v);

/**
 * Diccionario completo a partir de uno parcial: cada clave que falte en `parcial` sale de `base`
 * (el inglés). Las claves que `base` no conoce se descartan; los arreglos y las funciones se
 * toman enteros, sin mezclar. Devuelve un objeto nuevo (no toca `parcial` ni `base`).
 */
export function completar<T extends object>(base: T, parcial: unknown): T {
  const res: Record<string, unknown> = {};
  const p = esObjeto(parcial) ? parcial : {};
  for (const [k, vBase] of Object.entries(base)) {
    const v = p[k];
    if (esObjeto(vBase)) res[k] = completar(vBase, v);
    else res[k] = v !== undefined && typeof v === typeof vBase ? v : vBase;
  }
  return res as T;
}

/**
 * Fusión profunda de dos diccionarios parciales: lo de `extra` pisa a `base` hoja a hoja (los
 * arreglos y las funciones se toman enteros). Devuelve un objeto nuevo.
 */
export function fusionar(base: unknown, extra: unknown): TextosParciales {
  const b = esObjeto(base) ? base : {};
  const e = esObjeto(extra) ? extra : {};
  const res: Record<string, unknown> = { ...b };
  for (const [k, v] of Object.entries(e)) {
    res[k] = esObjeto(v) && esObjeto(b[k]) ? fusionar(b[k], v) : v;
  }
  return res as TextosParciales;
}

/**
 * Objeto con una propiedad por idioma que se calcula al leerla por primera vez y se recuerda.
 * Se ve igual que un objeto normal (`d[i]`, `Object.entries`), pero no gasta nada en los idiomas
 * que nadie usa.
 */
function perezoso<T>(crear: Record<IdiomaUi, () => T>): Record<IdiomaUi, T> {
  const guardados = new Map<string, T>();
  const res = {} as Record<IdiomaUi, T>;
  for (const [clave, fabrica] of Object.entries(crear)) {
    Object.defineProperty(res, clave, {
      enumerable: true,
      configurable: true,
      get: () => {
        if (!guardados.has(clave)) guardados.set(clave, fabrica());
        return guardados.get(clave) as T;
      },
      // Se puede reemplazar como cualquier propiedad (las pruebas cambian un diccionario).
      set: (valor: T) => {
        guardados.set(clave, valor);
      },
    });
  }
  return res;
}

/**
 * Diccionarios tal como se escribieron: es, en, pt y fr completos (el compilador lo exige) y los
 * demás idiomas con `TextosParciales`, que pueden dejar claves sin traducir. Las claves añadidas
 * después de su traducción inicial viven en `extra/<idioma>.ts` y se fusionan encima.
 */
export const fuentes: Record<IdiomaUi, TextosParciales> = perezoso<TextosParciales>({
  es: () => es,
  en: () => en,
  pt: () => pt,
  fr: () => fr,
  de: () => fusionar(de, deExtra),
  it: () => fusionar(it, itExtra),
  ru: () => fusionar(ru, ruExtra),
  zh: () => fusionar(zh, zhExtra),
  ja: () => fusionar(ja, jaExtra),
  ko: () => fusionar(ko, koExtra),
  hi: () => fusionar(hi, hiExtra),
  tr: () => fusionar(tr, trExtra),
  id: () => fusionar(id, idExtra),
  pl: () => fusionar(pl, plExtra),
  nl: () => fusionar(nl, nlExtra),
  uk: () => fusionar(uk, ukExtra),
  // Sin diccionario principal (F6): solo su extra, sobre el que se completa con el inglés.
  vi: () => fusionar({}, viExtra),
  th: () => fusionar({}, thExtra),
  sv: () => fusionar({}, svExtra),
  cs: () => fusionar({}, csExtra),
  ro: () => fusionar({}, roExtra),
  el: () => fusionar({}, elExtra),
});

/**
 * Diccionarios listos para usar. Los cuatro idiomas base se usan tal cual; los demás se completan
 * una sola vez con el inglés, así una clave sin traducir muestra el texto en inglés. Se arman la
 * primera vez que se lee cada idioma (Q12): antes se fusionaban los 22 al arrancar, con una tarea
 * larga de más de 400 ms para usar uno solo.
 */
export const diccionarios: Record<IdiomaUi, Textos> = perezoso<Textos>(
  Object.fromEntries(
    IDIOMAS_UI.map((i) => [
      i,
      () => (esIdiomaBase(i) ? (fuentes[i] as Textos) : completar(en, fuentes[i])),
    ]),
  ) as Record<IdiomaUi, () => Textos>,
);

/** Idioma activo (lo fija la tienda de preferencias). */
export const idioma = ref<Idioma>('es');

/** «Formato de hora» (Reloj y Ajustes): el del idioma, 12 horas o 24 horas. */
export const formatoHora = ref<FormatoHora>('sistema');

/** Locale de `Intl` para fechas y números del idioma activo. */
export const localeIntl = computed(() => {
  const base = IDIOMAS.find((i) => i.id === idioma.value)?.localeIntl ?? 'es-AR';
  // La extensión «hc» hace que toda fecha con hora de la app obedezca a «Formato de hora».
  if (formatoHora.value === 'sistema') return base;
  return `${base}-u-hc-${formatoHora.value === '12' ? 'h12' : 'h23'}`;
});

/** ¿La hora se lee con a. m. y p. m.? (lo elegido o, en automático, la costumbre del idioma). */
export const usa12Horas = computed(
  () =>
    new Intl.DateTimeFormat(localeIntl.value, { hour: 'numeric' }).resolvedOptions().hour12 ===
    true,
);

export function cambiarFormatoHora(f: FormatoHora): void {
  formatoHora.value = f;
}

/** «07:30» como se lee con el formato elegido («7:30 a. m.» o «07:30»). */
export function formatearHora(hhmm: string): string {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm);
  if (!m) return hhmm;
  return new Intl.DateTimeFormat(localeIntl.value, { timeStyle: 'short' }).format(
    new Date(2026, 0, 5, Number(m[1]), Number(m[2])),
  );
}

export function cambiarIdioma(i: Idioma): void {
  idioma.value = i;
  if (typeof document !== 'undefined') document.documentElement.lang = i;
}

function resolver(ruta: readonly string[]): unknown {
  let v: unknown = diccionarios[idioma.value];
  for (const k of ruta) {
    if (v === null || typeof v !== 'object') return undefined;
    v = (v as Record<string, unknown>)[k];
  }
  return v;
}

const SISTEMA = sistemaVentana();

/** Una hoja con lo que corresponde al sistema: su texto propio si lo tiene, o el adaptado. */
function hoja(ruta: readonly string[], k: string, v: unknown): unknown {
  if (SISTEMA === 'windows') return v;
  const completa = [...ruta, k].join('.');
  if (DE_OTRO_SISTEMA.test(completa)) return v;
  const clave = SUSTITUTOS_UNIX[completa];
  if (clave === undefined || v === undefined) return adaptarHoja(v, SISTEMA);
  const propio = resolver(['r21', 'unix', clave]);
  if (typeof propio !== 'string') return adaptarHoja(v, SISTEMA);
  return typeof v === 'function' ? () => propio : propio;
}

const esNodo = (v: unknown): v is object =>
  v !== null && typeof v === 'object' && !Array.isArray(v);

const nodos = new Map<string, object>();

function nodo(ruta: readonly string[]): object {
  const clave = ruta.join('\u0000');
  const previo = nodos.get(clave);
  if (previo) return previo;
  const p = new Proxy(
    {},
    {
      get(_t, k) {
        // Vue no debe envolverlo en reactive(): la reactividad la da `idioma`.
        if (k === '__v_skip') return true;
        if (typeof k !== 'string') return undefined;
        const v = resolver([...ruta, k]);
        return esNodo(v) ? nodo([...ruta, k]) : hoja(ruta, k, v);
      },
      has(_t, k) {
        const o = resolver(ruta);
        return esNodo(o) && k in o;
      },
      ownKeys() {
        const o = resolver(ruta);
        return esNodo(o) ? Reflect.ownKeys(o) : [];
      },
      getOwnPropertyDescriptor(_t, k) {
        const o = resolver(ruta);
        if (!esNodo(o) || typeof k !== 'string' || !(k in o)) return undefined;
        const v = (o as Record<string, unknown>)[k];
        return {
          value: esNodo(v) ? nodo([...ruta, k]) : hoja(ruta, k, v),
          writable: false,
          enumerable: true,
          configurable: true,
        };
      },
      set() {
        return false;
      },
    },
  );
  nodos.set(clave, p);
  return p;
}

/** Textos del idioma activo (ver la nota de arriba). */
export const textos = nodo([]) as Textos;

/** Fecha (y hora, según `opciones`) en el idioma activo; '' si no es una fecha válida. */
export function formatearFecha(
  valor: Date | string | number,
  opciones: Intl.DateTimeFormatOptions = { dateStyle: 'medium' },
): string {
  const d = valor instanceof Date ? valor : new Date(valor);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString(localeIntl.value, opciones);
}

/** Número en el idioma activo (separador de miles y decimales). */
export function formatearNumero(n: number, opciones?: Intl.NumberFormatOptions): string {
  return n.toLocaleString(localeIntl.value, opciones);
}

/**
 * Número con un número fijo de decimales y el separador del idioma activo («1,5» en español,
 * «1.5» en inglés): sustituye a `toFixed`, que siempre pone punto.
 */
export function formatearDecimal(n: number, decimales: number): string {
  return formatearNumero(n, {
    minimumFractionDigits: decimales,
    maximumFractionDigits: decimales,
    useGrouping: false,
  });
}
