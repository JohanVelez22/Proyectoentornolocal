/**
 * Lo que el modelo escribe para trabajar en un proyecto. Es texto con unas pocas etiquetas, no
 * «herramientas» de cada proveedor: así sirve igual para una clave de la nube que para un modelo
 * pequeño del equipo. Aquí solo se interpreta; quién puede leer o cambiar qué lo decide `proyecto.ts`.
 */
export interface Reemplazo {
  buscar: string;
  poner: string;
}
export type OrdenAgente =
  | { tipo: 'leer'; ruta: string; desde?: number }
  | { tipo: 'buscar'; texto: string }
  | { tipo: 'editar'; ruta: string; cambios: Reemplazo[] }
  | { tipo: 'crear'; ruta: string; contenido: string }
  | { tipo: 'borrar'; ruta: string };

export interface RespuestaInterpretada {
  ordenes: OrdenAgente[];
  /** Lo que se le dice a la persona, sin las órdenes. */
  texto: string;
  /** Una orden quedó abierta: la respuesta se cortó a la mitad. */
  aMedias: boolean;
  /** Órdenes que no se entendieron (ruta o qué faltaba), para pedirlas otra vez. */
  malas: string[];
}

const ETIQUETA = /<(read|search|edit|create|delete)(\s[^>\n]*?)?(\/>|>)/i;
const MAX_ORDENES = 60;

const atributo = (a: string): string =>
  /(?:path|file|ruta)\s*=\s*["']([^"'\n]+)["']/i.exec(a)?.[1]?.trim() ?? '';

/** Quita el salto tras la etiqueta y el de antes del cierre, y un ```bloque``` que lo envuelva todo. */
const EN_BLOQUE = /^\s*(`{3,})[^\n`]*\n([\s\S]*?)\n?\1\s*$/;
function cuerpoLimpio(t: string): string {
  let c = t
    .replace(/\r\n/g, '\n')
    .replace(/^[ \t]*\n/, '')
    .replace(/\n[ \t]*$/, '\n');
  const cerca = EN_BLOQUE.exec(c);
  if (cerca && !cerca[2]!.includes(`\n${cerca[1]!}`)) c = `${cerca[2]!}\n`;
  return c;
}

const ABRE = /^[ \t]*<{5,9}[ \t]*(?:SEARCH|ORIGINAL|HEAD|BUSCAR)?[ \t]*$/i;
const MITAD = /^[ \t]*={5,9}[ \t]*$/;
const CIERRA = /^[ \t]*>{5,9}[ \t]*(?:REPLACE|UPDATED|CAMBIAR)?[ \t]*$/i;

function reemplazos(cuerpo: string): Reemplazo[] | null {
  const r: Reemplazo[] = [];
  let fase: 'fuera' | 'buscar' | 'poner' = 'fuera';
  let a: string[] = [];
  let b: string[] = [];
  for (const l of cuerpo.split('\n')) {
    if (fase === 'fuera') {
      if (ABRE.test(l)) [fase, a, b] = ['buscar', [], []];
    } else if (fase === 'buscar') {
      if (MITAD.test(l)) fase = 'poner';
      else a.push(l);
    } else if (CIERRA.test(l)) {
      r.push({ buscar: a.join('\n'), poner: b.join('\n') });
      fase = 'fuera';
    } else b.push(l);
  }
  return fase === 'fuera' && r.length > 0 ? r : null;
}

/**
 * Dónde acaba una orden con contenido. Los modelos pequeños olvidan a menudo el cierre: se da por
 * terminada donde empieza la siguiente orden (o al final), pero solo si lo de dentro está entero, es
 * decir, un bloque ``` cerrado o todos los cambios con su final. Si no, se pide de nuevo.
 */
function cortarOrden(tipo: string, resto: string): { cuerpo: string; sigue: number } | null {
  const fin = new RegExp(`</${tipo}\\s*>`, 'i').exec(resto);
  const otra = /^[ \t]*<(?:read|edit|create|delete)\s+path\s*=/im.exec(resto);
  const hasta = otra?.index ?? resto.length;
  if (!fin || hasta < fin.index) {
    const c = resto.slice(0, hasta);
    const cerca = tipo === 'create' ? EN_BLOQUE.exec(c) : null;
    const entero =
      tipo === 'edit'
        ? reemplazos(cuerpoLimpio(c)) !== null
        : cerca !== null && !/^\s*```/m.test(cerca[2]!);
    if (entero) return { cuerpo: c, sigue: hasta };
  }
  return fin ? { cuerpo: resto.slice(0, fin.index), sigue: fin.index + fin[0].length } : null;
}

export function interpretar(respuesta: string): RespuestaInterpretada {
  // Los modelos que «piensan» en voz alta: eso ni se ejecuta ni se muestra.
  let resto = respuesta.replace(/<think(?:ing)?>[\s\S]*?(?:<\/think(?:ing)?>|$)/gi, '');
  const ordenes: OrdenAgente[] = [];
  const malas: string[] = [];
  let texto = '';
  let aMedias = false;
  for (;;) {
    const m = ETIQUETA.exec(resto);
    if (!m || ordenes.length >= MAX_ORDENES) {
      texto += resto;
      break;
    }
    texto += resto.slice(0, m.index);
    const tipo = m[1]!.toLowerCase();
    const ruta = atributo(m[2] ?? '');
    resto = resto.slice(m.index + m[0].length);
    let cuerpo = '';
    if (m[3] !== '/>') {
      const c = cortarOrden(tipo, resto);
      if (!c) {
        aMedias = true;
        break;
      }
      cuerpo = c.cuerpo;
      resto = resto.slice(c.sigue);
    }
    const suelta = ruta || cuerpo.trim();
    if (tipo === 'read' || tipo === 'delete') {
      const varias = suelta
        .split('\n')
        .map((x) => x.trim())
        .filter(Boolean);
      if (varias.length === 0) malas.push(tipo);
      const desde = Number(/from\s*=\s*["']?(\d{1,7})/i.exec(m[2] ?? '')?.[1] ?? 1);
      for (const r of varias)
        ordenes.push(
          tipo === 'read'
            ? { tipo: 'leer', ruta: r, ...(desde > 1 ? { desde } : {}) }
            : { tipo: 'borrar', ruta: r },
        );
    } else if (tipo === 'search') {
      if (cuerpo.trim()) ordenes.push({ tipo: 'buscar', texto: cuerpo.trim().slice(0, 200) });
      else malas.push(tipo);
    } else if (!ruta) malas.push(tipo);
    else if (tipo === 'create')
      ordenes.push({ tipo: 'crear', ruta, contenido: cuerpoLimpio(cuerpo) });
    else {
      const cambios = reemplazos(cuerpoLimpio(cuerpo));
      if (cambios) ordenes.push({ tipo: 'editar', ruta, cambios });
      else malas.push(ruta);
    }
  }
  return {
    ordenes,
    texto: texto
      .replace(/^\s*(?:```[a-z]*|<\/(?:read|search|edit|create|delete)>)\s*$/gim, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim(),
    aMedias,
    malas,
  };
}

/** Lo que se puede enseñar mientras la respuesta va llegando: nada desde la primera orden abierta. */
export function textoVisible(parcial: string): string {
  const r = interpretar(parcial).texto;
  const abierta = r.lastIndexOf('<');
  return abierta >= 0 && /^<(?:\/?[a-z]+(?:\s[^>]*)?|\/)?$/i.test(r.slice(abierta))
    ? r.slice(0, abierta).trimEnd()
    : r;
}

export type ResultadoEdicion =
  { texto: string } | { fallo: 'no_esta' | 'repetido' | 'vacio'; parte: string };

const sangria = (l: string): string => /^[ \t]*/.exec(l)![0];

/**
 * Cambia un trozo por otro. Primero exacto; si no, sin mirar los espacios del final de cada línea; y
 * por último sin mirar la sangría (los modelos pequeños la pierden), ajustando la de lo nuevo. Si el
 * trozo no está o está repetido no se adivina: se dice, y el modelo lo corrige.
 */
export function aplicarReemplazos(texto: string, cambios: readonly Reemplazo[]): ResultadoEdicion {
  let t = texto;
  for (const c of cambios) {
    if (c.buscar.trim() === '') {
      if (t.trim() !== '') return { fallo: 'vacio', parte: '' };
      t = c.poner.endsWith('\n') ? c.poner : `${c.poner}\n`;
      continue;
    }
    const lineas = t.split('\n');
    const buscadas = c.buscar.split('\n');
    const encontrar = (igual: (a: string, b: string) => boolean): number[] => {
      const r: number[] = [];
      for (let i = 0; i + buscadas.length <= lineas.length; i++)
        if (buscadas.every((b, j) => igual(lineas[i + j]!, b))) r.push(i);
      return r;
    };
    let sitios = encontrar((a, b) => a === b);
    let ajustar = false;
    if (sitios.length === 0) sitios = encontrar((a, b) => a.trimEnd() === b.trimEnd());
    if (sitios.length === 0) {
      sitios = encontrar((a, b) => a.trim() === b.trim());
      ajustar = true;
    }
    if (sitios.length === 0) {
      // Un trozo de una sola línea puede ser solo parte de ella.
      const pos = buscadas.length === 1 ? t.split(c.buscar).length - 1 : 0;
      if (pos === 1) {
        const i = t.indexOf(c.buscar);
        t = t.slice(0, i) + c.poner + t.slice(i + c.buscar.length);
        continue;
      }
      return { fallo: pos > 1 ? 'repetido' : 'no_esta', parte: c.buscar.slice(0, 400) };
    }
    if (sitios.length > 1) return { fallo: 'repetido', parte: c.buscar.slice(0, 400) };
    const i = sitios[0]!;
    let nuevas = c.poner === '' ? [] : c.poner.split('\n');
    if (ajustar) {
      const j = buscadas.findIndex((b) => b.trim() !== '');
      const real = sangria(lineas[i + j]!);
      const dada = sangria(buscadas[j]!);
      nuevas = nuevas.map((l) =>
        l.trim() === '' ? l : l.startsWith(dada) ? real + l.slice(dada.length) : l,
      );
    }
    lineas.splice(i, buscadas.length, ...nuevas);
    t = lineas.join('\n');
  }
  return { texto: t };
}

const PLAN =
  /^\s*(?:\*\*)?(?:PLAN|Plan)(?:\*\*)?\s*:?\s*(?:\*\*)?\s*\n((?:[ \t]*(?:[-*•]|\d+[.)])[ \t]+.+\n?){1,8})/;

/**
 * Separa el plan con el que el modelo empieza («PLAN:» y unas viñetas) del resto de lo que dice.
 * Sin plan, devuelve el texto tal cual.
 */
export function separarPlan(texto: string): { plan: string[]; resto: string } {
  const m = PLAN.exec(texto);
  if (!m) return { plan: [], resto: texto };
  const plan = m[1]!
    .split('\n')
    .map((l) => l.replace(/^[ \t]*(?:[-*•]|\d+[.)])[ \t]+/, '').trim())
    .filter(Boolean)
    .slice(0, 8)
    .map((l) => l.slice(0, 200));
  return { plan, resto: texto.slice(m.index + m[0].length).trim() };
}

/** El archivo que el modelo está escribiendo ahora mismo (una `<edit>` o `<create>` sin cerrar). */
export function archivoEnCurso(parcial: string): string | null {
  let ultimo: string | null = null;
  for (const m of parcial.matchAll(
    /<(edit|create)\s[^>\n]*?path\s*=\s*["']([^"'\n]{1,300})["'][^>\n]*>/gi,
  )) {
    const cierre = new RegExp(`</${m[1]!}>`, 'i');
    ultimo = cierre.test(parcial.slice(m.index + m[0].length)) ? null : m[2]!;
  }
  return ultimo;
}
