/**
 * Manual de usuario dentro de la app (G1): los capítulos de `docs/manual/` se empaquetan con la
 * aplicación por importación estática (como el manual de Lobo y las guías), sin red ni lectura de
 * archivos. La búsqueda es la misma de Lobo (`buscarSecciones`, que no distingue tildes ni plurales).
 * El texto se muestra sin los marcadores de redacción `[CAPTURA: …]` y con sus enlaces entre
 * capítulos convertidos en navegación interna.
 */
import { anclaManual, buscarSecciones, trocearManual, type SeccionManual } from '@pel/core';
import { renderizarMarkdown } from './herramientas';

const capitulos = import.meta.glob('../../../../../docs/manual/[0-9][0-9]-*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export interface CapituloManual {
  /** Nombre sin extensión (`05-bases-de-datos`). */
  id: string;
  /** Título del capítulo (`# …` de su primera línea). */
  titulo: string;
  texto: string;
}

/** Capítulo del índice: no es de lectura, es la portada del manual. */
export const ID_INDICE = '00-indice';

/** Líneas `[CAPTURA: …]`: notas de redacción para las capturas, no son contenido. */
const LINEA_CAPTURA = /^[ \t]*\[CAPTURA:[^\n]*\][ \t]*$/gm;

/** Enlaces `NN-nombre.md#ancla` entre capítulos → ruta interna de Ayuda. */
const ENLACE_CAPITULO = /\]\((?:\.\/)?([0-9]{2}-[a-z0-9-]+)\.md(#[A-Za-z0-9_-]+)?\)/g;

/** Un título sin las comillas invertidas del código en línea (en un título no se pintan). */
export const sinComillasDeCodigo = (titulo: string): string => titulo.replace(/`([^`]*)`/g, '$1');

/** Texto listo para mostrar: sin marcadores de captura y con los enlaces entre capítulos vivos. */
export function limpiarManual(texto: string): string {
  return texto
    .replace(/\r\n/g, '\n')
    .replace(LINEA_CAPTURA, '')
    .replace(ENLACE_CAPITULO, (_m, id: string, ancla?: string) => `](#/ayuda/${id}${ancla ?? ''})`)
    .replace(/\n{3,}/g, '\n\n');
}

function ordenados(): { id: string; texto: string }[] {
  return Object.entries(capitulos)
    .map(([ruta, texto]) => ({
      id: (ruta.split('/').pop() ?? ruta).replace(/\.md$/, ''),
      texto,
    }))
    .sort((a, b) => a.id.localeCompare(b.id));
}

let lista: CapituloManual[] | null = null;
/** Todos los capítulos en orden, con el índice (`00-indice`) primero. */
export function capitulosManual(): CapituloManual[] {
  lista ??= ordenados().map((c) => ({
    id: c.id,
    titulo: sinComillasDeCodigo(
      /^# (.+)$/m.exec(c.texto.replace(/\r\n/g, '\n'))?.[1]?.trim() ?? c.id,
    ),
    texto: c.texto,
  }));
  return lista;
}

export function capituloPorId(id: string): CapituloManual | undefined {
  return capitulosManual().find((c) => c.id === id);
}

let troceado: SeccionManual[] | null = null;
function secciones(): SeccionManual[] {
  troceado ??= trocearManual(ordenados().filter((c) => c.id !== ID_INDICE));
  return troceado;
}

export interface ResultadoManual {
  /** `capitulo#ancla`, único. */
  id: string;
  capituloId: string;
  capitulo: string;
  titulo: string;
  /** Fragmento del texto alrededor de lo buscado, sin marcas de formato. */
  contexto: string;
  /** Ancla de la sección dentro del capítulo (vacía si es el comienzo del capítulo). */
  ancla: string;
}

const sinTildes = (s: string): string => s.normalize('NFD').replace(/[̀-ͯ]/g, '');

/** Quita el formato del markdown para mostrar un fragmento como texto. */
function aTextoPlano(md: string): string {
  return md
    .replace(LINEA_CAPTURA, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\*\*?([^*]+)\*\*?/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^[#>*\-|\s]+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Unas 160 letras alrededor de la primera palabra buscada que aparezca en el texto. */
export function fragmentoDe(texto: string, consulta: string, ancho = 160): string {
  const plano = aTextoPlano(texto);
  const base = sinTildes(plano.toLowerCase());
  const palabras = sinTildes(consulta.toLowerCase())
    .split(/[^a-z0-9]+/)
    .filter((p) => p.length >= 3);
  let pos = -1;
  for (const p of palabras) {
    const i = base.indexOf(p);
    if (i >= 0 && (pos < 0 || i < pos)) pos = i;
  }
  let ini = Math.max(0, (pos < 0 ? 0 : pos) - Math.floor(ancho / 4));
  let fin = Math.min(plano.length, ini + ancho);
  // Por palabras enteras (QA final, M2): «…ensiones de terceros… la compilación co…» no se leía.
  if (ini > 0 && /\S/.test(plano[ini - 1] ?? '')) {
    const sig = plano.indexOf(' ', ini);
    if (sig >= 0 && sig < (pos < 0 ? fin : pos)) ini = sig + 1;
  }
  if (fin < plano.length && /\S/.test(plano[fin] ?? '')) {
    const ant = plano.lastIndexOf(' ', fin);
    if (ant > ini) fin = ant;
  }
  const trozo = plano.slice(ini, fin).trim();
  return `${ini > 0 ? '…' : ''}${trozo}${fin < plano.length ? '…' : ''}`;
}

/** Secciones del manual que responden a la consulta (vacío si no hay nada parecido). */
export function buscarEnManual(consulta: string, maximo = 12): ResultadoManual[] {
  const q = consulta.trim();
  if (q.length < 2) return [];
  const { secciones: halladas } = buscarSecciones(secciones(), q, {
    maxBytes: Number.MAX_SAFE_INTEGER,
    maxSecciones: maximo,
  });
  return halladas.map((s) => {
    const [capituloId = '', ancla = ''] = s.id.split('#');
    const ultimo = s.titulo.split(': ').pop() ?? s.titulo;
    return {
      id: s.id,
      capituloId,
      capitulo: sinComillasDeCodigo(s.capitulo),
      titulo: sinComillasDeCodigo(s.titulo),
      contexto: fragmentoDe(s.texto, q),
      // La primera parte de un capítulo (`intro`) es el comienzo: sin ancla.
      ancla: ancla === 'intro' || ultimo === s.capitulo ? '' : anclaManual(ultimo),
    };
  });
}

const entidades: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
};

/** HTML del capítulo (markdown sin HTML crudo) con un `id` en cada título `##` y `###`. */
export function htmlDeCapitulo(id: string): string {
  const cap = capituloPorId(id);
  if (!cap) return '';
  const html = renderizarMarkdown(limpiarManual(cap.texto).replace(/^# .+\n?/m, ''));
  const usados = new Set<string>();
  return html.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_m, n: string, interior: string) => {
    const texto = interior
      .replace(/<[^>]+>/g, '')
      .replace(/&(?:amp|lt|gt|quot|#39);/g, (e) => entidades[e] ?? e);
    const base = anclaManual(texto);
    let a = base;
    for (let i = 2; usados.has(a); i++) a = `${base}-${i}`;
    usados.add(a);
    return `<h${n} id="${a}">${interior}</h${n}>`;
  });
}

export interface TramoResaltado {
  texto: string;
  marca: boolean;
}

/**
 * Parte un fragmento en tramos con y sin marca según las palabras de la consulta (sin distinguir
 * tildes ni mayúsculas). Sirve para pintar `<mark>` sin inyectar HTML.
 */
export function resaltar(texto: string, consulta: string): TramoResaltado[] {
  const palabras = [
    ...new Set(
      sinTildes(consulta.toLowerCase())
        .split(/[^a-z0-9]+/)
        .filter((p) => p.length >= 3),
    ),
  ];
  if (palabras.length === 0) return [{ texto, marca: false }];
  const base = sinTildes(texto.toLowerCase());
  // Si quitar tildes cambió el largo, no se puede alinear: sin marcas antes que marcas corridas.
  if (base.length !== texto.length) return [{ texto, marca: false }];
  const marcado = new Array<boolean>(texto.length).fill(false);
  for (const p of palabras) {
    for (let i = base.indexOf(p); i >= 0; i = base.indexOf(p, i + p.length)) {
      for (let j = i; j < i + p.length; j++) marcado[j] = true;
    }
  }
  const tramos: TramoResaltado[] = [];
  let ini = 0;
  for (let i = 1; i <= texto.length; i++) {
    if (i === texto.length || marcado[i] !== marcado[ini]) {
      tramos.push({ texto: texto.slice(ini, i), marca: marcado[ini] === true });
      ini = i;
    }
  }
  return tramos;
}
