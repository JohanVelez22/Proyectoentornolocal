import MarkdownIt, { type MarkdownIt as InstanciaMarkdown } from 'markdown-it';
import { cabeceraCodigo, nombrarBloquePedido } from '@pel/core';

/**
 * Markdown del Chat (G3c). Lo que escribe un modelo es texto no confiable, así que NUNCA se
 * convierte en HTML para insertarlo en la página: `markdown-it` (con `html: false`) solo da los
 * tokens y aquí se pasan a un árbol de datos que un componente dibuja con nodos de Vue. No hay
 * `v-html`, un `<script>` o un `<img onerror>` quedan como texto, las imágenes remotas no se
 * cargan nunca (un enlace al archivo, a lo sumo) y un enlace solo existe si es `http` o `https`
 * (sin usuario ni contraseña en la dirección); cualquier otro (`javascript:`, `data:`, `file:`,
 * `mailto:`…) queda como el texto del enlace.
 */

export type Enlinea =
  | { t: 'texto'; v: string }
  | { t: 'codigo'; v: string }
  | { t: 'enfasis' | 'fuerte' | 'tachado'; h: Enlinea[] }
  | { t: 'enlace'; href: string; h: Enlinea[] }
  | { t: 'salto' };

export type Alineacion = 'left' | 'center' | 'right' | null;

export type Bloque =
  | { t: 'parrafo'; h: Enlinea[] }
  | { t: 'encabezado'; nivel: 1 | 2 | 3 | 4 | 5 | 6; h: Enlinea[] }
  | { t: 'codigo'; lenguaje: string; v: string; archivo?: string }
  | { t: 'cita'; h: Bloque[] }
  | { t: 'lista'; ordenada: boolean; inicio: number; items: Bloque[][] }
  | { t: 'regla' }
  | { t: 'tabla'; cabecera: Enlinea[][]; alineacion: Alineacion[]; filas: Enlinea[][][] };

/** Más que esto no se interpreta como Markdown: se muestra como texto plano. */
export const MAX_MARKDOWN = 200_000;
const MAX_PROFUNDIDAD = 12;

type Token = ReturnType<InstanciaMarkdown['parse']>[number];

let md: InstanciaMarkdown | null = null;
function instancia(): InstanciaMarkdown {
  if (!md) {
    md = new MarkdownIt({ html: false, linkify: true, typographer: false, breaks: false });
    // Solo las direcciones con esquema (`https://…`): «README.md» o «main.py» no son enlaces.
    md.linkify.set({ fuzzyLink: false, fuzzyEmail: false, fuzzyIP: false });
  }
  return md;
}

/** La dirección normalizada si es `http(s)` sin credenciales; si no, null. */
export function enlaceSeguro(href: string | null | undefined): string | null {
  if (typeof href !== 'string' || href.length === 0 || href.length > 2000) return null;
  try {
    const u = new URL(href);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
    if (u.hostname === '' || u.username !== '' || u.password !== '') return null;
    return u.href;
  } catch {
    return null;
  }
}

const atributo = (t: Token, nombre: string): string | null => {
  const v: unknown = t.attrGet(nombre);
  // markdown-it guarda el número inicial de una lista como número, no como texto.
  return typeof v === 'string' || typeof v === 'number' ? String(v) : null;
};

function enLinea(tokens: readonly Token[]): Enlinea[] {
  const raiz: Enlinea[] = [];
  const pila: { h: Enlinea[]; cierra: string; href?: string | null }[] = [{ h: raiz, cierra: '' }];
  const actual = (): Enlinea[] => pila[pila.length - 1]!.h;
  const empujar = (n: Enlinea): void => {
    // Dos textos seguidos se juntan (el escape de markdown-it los parte).
    const lista = actual();
    const ult = lista[lista.length - 1];
    if (n.t === 'texto' && ult?.t === 'texto') ult.v += n.v;
    else lista.push(n);
  };
  for (const t of tokens) {
    switch (t.type) {
      case 'text':
        empujar({ t: 'texto', v: t.content });
        break;
      case 'code_inline':
        empujar({ t: 'codigo', v: t.content });
        break;
      case 'softbreak':
        empujar({ t: 'texto', v: '\n' });
        break;
      case 'hardbreak':
        empujar({ t: 'salto' });
        break;
      case 'strong_open':
      case 'em_open':
      case 's_open':
        pila.push({ h: [], cierra: t.type.replace('_open', '_close') });
        break;
      case 'link_open':
        pila.push({ h: [], cierra: 'link_close', href: enlaceSeguro(atributo(t, 'href')) });
        break;
      case 'strong_close':
      case 'em_close':
      case 's_close':
      case 'link_close': {
        const tope = pila[pila.length - 1]!;
        if (pila.length > 1 && tope.cierra === t.type) {
          pila.pop();
          if (t.type === 'link_close') {
            // Sin una dirección segura, queda solo el texto del enlace.
            if (tope.href) empujar({ t: 'enlace', href: tope.href, h: tope.h });
            else for (const x of tope.h) empujar(x);
          } else {
            empujar({
              t:
                t.type === 'strong_close'
                  ? 'fuerte'
                  : t.type === 'em_close'
                    ? 'enfasis'
                    : 'tachado',
              h: tope.h,
            });
          }
        }
        break;
      }
      case 'image': {
        // Nunca se carga una imagen remota: se ofrece el archivo como enlace (o su texto).
        const alt = t.content || '';
        const src = enlaceSeguro(atributo(t, 'src'));
        if (src) empujar({ t: 'enlace', href: src, h: [{ t: 'texto', v: alt || src }] });
        else if (alt) empujar({ t: 'texto', v: alt });
        break;
      }
      default:
        // `html_inline` y cualquier otra cosa: su texto, sin interpretar.
        if (t.content) empujar({ t: 'texto', v: t.content });
    }
  }
  // Un marcador sin cerrar (no debería pasar) no pierde su contenido.
  while (pila.length > 1) {
    const x = pila.pop()!;
    for (const n of x.h) empujar(n);
  }
  return raiz;
}

/** Índice del token que cierra al que se abre en `i` (mismo nivel). */
function cierreDe(tk: readonly Token[], i: number): number {
  const nivel = tk[i]!.level;
  for (let j = i + 1; j < tk.length; j++) {
    if (tk[j]!.level === nivel && tk[j]!.nesting === -1) return j;
  }
  return tk.length - 1;
}

function bloques(tk: readonly Token[], desde: number, hasta: number, nivel: number): Bloque[] {
  const salida: Bloque[] = [];
  if (nivel > MAX_PROFUNDIDAD) return salida;
  let i = desde;
  while (i < hasta) {
    const t = tk[i]!;
    switch (t.type) {
      case 'paragraph_open': {
        salida.push({ t: 'parrafo', h: enLinea(tk[i + 1]?.children ?? []) });
        i = cierreDe(tk, i) + 1;
        break;
      }
      case 'heading_open': {
        const n = Math.min(6, Math.max(1, Number(t.tag.slice(1)) || 1)) as 1 | 2 | 3 | 4 | 5 | 6;
        salida.push({ t: 'encabezado', nivel: n, h: enLinea(tk[i + 1]?.children ?? []) });
        i = cierreDe(tk, i) + 1;
        break;
      }
      case 'fence':
      case 'code_block': {
        const c = cabeceraCodigo(t.info ?? '');
        salida.push({
          t: 'codigo',
          lenguaje: c.lenguaje,
          v: t.content.replace(/\n$/, ''),
          ...(c.archivo ? { archivo: c.archivo } : {}),
        });
        i++;
        break;
      }
      case 'blockquote_open': {
        const fin = cierreDe(tk, i);
        salida.push({ t: 'cita', h: bloques(tk, i + 1, fin, nivel + 1) });
        i = fin + 1;
        break;
      }
      case 'bullet_list_open':
      case 'ordered_list_open': {
        const fin = cierreDe(tk, i);
        const items: Bloque[][] = [];
        let j = i + 1;
        while (j < fin) {
          if (tk[j]!.type === 'list_item_open') {
            const finItem = cierreDe(tk, j);
            items.push(bloques(tk, j + 1, finItem, nivel + 1));
            j = finItem + 1;
          } else j++;
        }
        const inicio = Number(atributo(t, 'start') ?? 1);
        salida.push({
          t: 'lista',
          ordenada: t.type === 'ordered_list_open',
          inicio: Number.isInteger(inicio) && inicio >= 0 && inicio < 1e9 ? inicio : 1,
          items,
        });
        i = fin + 1;
        break;
      }
      case 'hr':
        salida.push({ t: 'regla' });
        i++;
        break;
      case 'table_open': {
        const fin = cierreDe(tk, i);
        const cabecera: Enlinea[][] = [];
        const alineacion: Alineacion[] = [];
        const filas: Enlinea[][][] = [];
        let enCabecera = false;
        let fila: Enlinea[][] | null = null;
        for (let j = i + 1; j < fin; j++) {
          const c = tk[j]!;
          if (c.type === 'thead_open') enCabecera = true;
          else if (c.type === 'thead_close') enCabecera = false;
          else if (c.type === 'tr_open') fila = [];
          else if (c.type === 'tr_close') {
            if (fila && !enCabecera) filas.push(fila);
            fila = null;
          } else if (c.type === 'th_open' || c.type === 'td_open') {
            const celda = enLinea(tk[j + 1]?.children ?? []);
            if (enCabecera) {
              cabecera.push(celda);
              const estilo = atributo(c, 'style') ?? '';
              alineacion.push(
                /text-align:\s*center/.test(estilo)
                  ? 'center'
                  : /text-align:\s*right/.test(estilo)
                    ? 'right'
                    : /text-align:\s*left/.test(estilo)
                      ? 'left'
                      : null,
              );
            } else fila?.push(celda);
          }
        }
        salida.push({ t: 'tabla', cabecera, alineacion, filas });
        i = fin + 1;
        break;
      }
      default:
        // `html_block` y lo desconocido: el texto, como un párrafo.
        if (t.content && t.nesting === 0) {
          salida.push({ t: 'parrafo', h: [{ t: 'texto', v: t.content }] });
        }
        i++;
    }
  }
  return salida;
}

/** El texto a un árbol dibujable. Un texto enorme o un fallo del analizador salen como texto plano. */
export function parsearMarkdown(texto: string): Bloque[] {
  if (texto === '') return [];
  if (texto.length > MAX_MARKDOWN) return [{ t: 'codigo', lenguaje: '', v: texto }];
  try {
    const tk = instancia().parse(texto, {});
    return bloques(tk, 0, tk.length, 0);
  } catch {
    return [{ t: 'parrafo', h: [{ t: 'texto', v: texto }] }];
  }
}

/** Texto plano de un árbol (para copiar lo dibujado o probarlo). */
export function textoDeEnlinea(h: readonly Enlinea[]): string {
  return h
    .map((n) =>
      n.t === 'texto' || n.t === 'codigo' ? n.v : n.t === 'salto' ? '\n' : textoDeEnlinea(n.h),
    )
    .join('');
}

/**
 * Un razonamiento entre `<think>…</think>` al comienzo de una respuesta (algunos modelos locales lo
 * escriben así): se separa de la respuesta para mostrarlo plegado. Sin etiqueta de cierre (aún en
 * flujo), todo lo que sigue a `<think>` es razonamiento.
 */
export function separarRazonamiento(texto: string): { razonamiento: string; respuesta: string } {
  const m = /^\s*<think>([\s\S]*?)(?:<\/think>|$)/.exec(texto);
  if (!m) return { razonamiento: '', respuesta: texto };
  return { razonamiento: m[1]!.trim(), respuesta: texto.slice(m[0].length).replace(/^\s+/, '') };
}

export interface ArchivoDeRespuesta {
  nombre: string;
  contenido: string;
}

/**
 * Si la persona pidió un solo archivo con nombre y la respuesta trae un solo bloque sin él, el bloque
 * toma ese nombre (y pierde la primera línea si el modelo lo escribió dentro del contenido).
 */
export function nombrarPedido(l: Bloque[], pregunta: string | undefined): Bloque[] {
  if (!pregunta) return l;
  const codigos: (Bloque & { t: 'codigo' })[] = [];
  const mirar = (x: readonly Bloque[]): void => {
    for (const b of x) {
      if (b.t === 'codigo') codigos.push(b);
      else if (b.t === 'cita') mirar(b.h);
      else if (b.t === 'lista') b.items.forEach(mirar);
    }
  };
  mirar(l);
  const r = nombrarBloquePedido(
    pregunta,
    codigos.map((c) => ({
      codigo: c.v,
      lenguaje: c.lenguaje,
      ...(c.archivo ? { archivo: c.archivo } : {}),
    })),
  );
  if (r) {
    codigos[0]!.archivo = r.archivo;
    codigos[0]!.v = r.codigo;
  }
  return l;
}

/** Los archivos con nombre de una respuesta. Si uno se repite, vale la última versión. */
export function archivosDeRespuesta(texto: string, pregunta?: string): ArchivoDeRespuesta[] {
  const r = new Map<string, string>();
  const mirar = (l: readonly Bloque[]): void => {
    for (const b of l) {
      if (b.t === 'codigo' && b.archivo) r.set(b.archivo, b.v);
      else if (b.t === 'cita') mirar(b.h);
      else if (b.t === 'lista') b.items.forEach(mirar);
    }
  };
  mirar(nombrarPedido(parsearMarkdown(texto), pregunta));
  return [...r].map(([nombre, contenido]) => ({ nombre, contenido }));
}

/** Un nombre para guardar la respuesta: su primer título o, si no tiene, cómo empieza. */
export function tituloDeRespuesta(texto: string): string {
  const b = parsearMarkdown(texto);
  const t = b.find((x) => x.t === 'encabezado') ?? b.find((x) => x.t === 'parrafo');
  return t && 'h' in t ? textoDeEnlinea(t.h as Enlinea[]).slice(0, 60) : '';
}
