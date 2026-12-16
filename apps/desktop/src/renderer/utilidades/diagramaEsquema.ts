import type { EsquemaBase, TablaEsquema } from '../../shared/api';

/**
 * Modelo del diagrama de la base (F5, idea 17): tablas a nodos y claves foráneas a aristas. Es
 * puro y solo lee el `EsquemaBase` que ya entrega `bd.esquema` (metadatos; ninguna fila de datos).
 *
 * Una base grande no se dibuja entera: como mucho `MAX_NODOS_DIAGRAMA` tablas a la vez, las más
 * cercanas a la «tabla de enfoque» (la que se busca o, por omisión, la más conectada). Así el DOM
 * y el cálculo de posiciones quedan acotados aunque la base tenga las 2000 tablas del tope.
 */

/** Tablas que se dibujan a la vez como máximo. */
export const MAX_NODOS_DIAGRAMA = 250;
/** Columnas que se listan dentro de cada tabla (las claves primero); el resto se cuenta. */
export const MAX_COLUMNAS_NODO = 12;

export interface ColumnaDiagrama {
  nombre: string;
  tipo: string;
  pk: boolean;
  fk: boolean;
  nulo: boolean;
}

export interface NodoDiagrama {
  id: string;
  etiqueta: string;
  vista: boolean;
  columnas: ColumnaDiagrama[];
  /** Columnas que no caben en el nodo. */
  ocultas: number;
}

export interface AristaDiagrama {
  id: string;
  /** Tabla que tiene la clave foránea. */
  origen: string;
  /** Tabla a la que apunta. */
  destino: string;
  /** Nombre de la restricción. */
  etiqueta: string;
  /** «cliente_id → id». */
  columnas: string;
  /** Primera columna de la clave foránea (para dibujar la línea de campo a campo); null si no se dibuja en la tabla. */
  colOrigen: string | null;
  /** Columna a la que apunta; null si no se dibuja en su tabla. */
  colDestino: string | null;
  /** «pedidos.cliente_id → clientes.id». */
  campos: string;
  /**
   * Cardinalidad, del lado de la tabla con la clave foránea: «1:1» si esas columnas son únicas (la
   * clave primaria o un índice único que las cubre justo) y «1:N» si una fila de la tabla a la que
   * apunta puede tener muchas.
   */
  cardinalidad: '1:1' | '1:N';
}

const mismas = (a: string[], b: string[]): boolean =>
  a.length === b.length && a.every((c) => b.includes(c));

/** «tabla.campo» o, si son varias columnas, «tabla(campo1, campo2)». */
const campo = (tabla: string, columnas: string[]): string =>
  columnas.length === 1 ? `${tabla}.${columnas[0]}` : `${tabla}(${columnas.join(', ')})`;

/** Las columnas de la FK son únicas: la clave primaria o un índice único que las cubre justo. */
function esUnica(t: TablaEsquema, columnas: string[]): boolean {
  if (
    mismas(
      columnas,
      t.columnas.filter((c) => c.primaria).map((c) => c.nombre),
    )
  )
    return true;
  return t.indices.some((i) => (i.unico || i.primario) && mismas(columnas, i.columnas));
}

export interface DiagramaEsquema {
  nodos: NodoDiagrama[];
  aristas: AristaDiagrama[];
  /** Tablas que tiene la base (las que llegaron en el esquema). */
  total: number;
  mostradas: number;
  /** Había más tablas que el tope de dibujo. */
  recortado: boolean;
  /** Id de la tabla de enfoque cuando se recortó; null si se dibuja todo. */
  foco: string | null;
  /** Relaciones con un extremo fuera de lo dibujado (o hacia una tabla que no está). */
  fueraDeVista: number;
}

/** Id estable y seguro para el DOM de una tabla. */
export const claveTabla = (esquema: string, nombre: string): string =>
  `${encodeURIComponent(esquema)}|${encodeURIComponent(nombre)}`;

function etiquetaDe(motor: EsquemaBase['motor'], t: TablaEsquema): string {
  return motor === 'postgresql' && t.esquema !== 'public' ? `${t.esquema}.${t.nombre}` : t.nombre;
}

function nodoDe(motor: EsquemaBase['motor'], t: TablaEsquema): NodoDiagrama {
  const enFk = new Set(t.clavesForaneas.flatMap((f) => f.columnas));
  const todas: ColumnaDiagrama[] = t.columnas.map((c) => ({
    nombre: c.nombre,
    tipo: c.tipo,
    pk: c.primaria,
    fk: enFk.has(c.nombre),
    nulo: c.nulo,
  }));
  let columnas = todas;
  if (todas.length > MAX_COLUMNAS_NODO) {
    // Las claves van primero (son lo que dibuja las relaciones); el resto, en su orden.
    const claves = todas.filter((c) => c.pk || c.fk);
    const resto = todas.filter((c) => !c.pk && !c.fk);
    const elegidas = new Set(
      [...claves, ...resto].slice(0, MAX_COLUMNAS_NODO).map((c) => c.nombre),
    );
    columnas = todas.filter((c) => elegidas.has(c.nombre));
  }
  return {
    id: claveTabla(t.esquema, t.nombre),
    etiqueta: etiquetaDe(motor, t),
    vista: t.tipo === 'vista',
    columnas,
    ocultas: todas.length - columnas.length,
  };
}

/** Tablas de la base para el buscador del diagrama (id y nombre), en el orden del esquema. */
export function listaTablas(
  e: EsquemaBase,
  esquema: string | null = null,
): { id: string; etiqueta: string }[] {
  return e.tablas
    .filter((t) => !esquema || t.esquema === esquema)
    .map((t) => ({
      id: claveTabla(t.esquema, t.nombre),
      etiqueta: etiquetaDe(e.motor, t),
    }));
}

/**
 * Elige las tablas a dibujar: anchura desde el foco (vecinas por FK, saliente o entrante) y,
 * agotada su componente, desde la siguiente tabla más conectada, hasta llenar el tope.
 */
function elegir(
  ids: string[],
  vecinos: Map<string, string[]>,
  tope: number,
  foco: string | null,
): { elegidas: Set<string>; inicio: string | null } {
  const grado = (id: string): number => vecinos.get(id)?.length ?? 0;
  const porGrado = [...ids].sort((a, b) => grado(b) - grado(a));
  const elegidas = new Set<string>();
  const inicio = foco !== null && vecinos.has(foco) ? foco : (porGrado[0] ?? null);
  const arranques = inicio === null ? porGrado : [inicio, ...porGrado];
  for (const a of arranques) {
    if (elegidas.size >= tope) break;
    if (elegidas.has(a)) continue;
    const cola = [a];
    elegidas.add(a);
    for (let i = 0; i < cola.length && elegidas.size < tope; i++) {
      for (const v of vecinos.get(cola[i]!) ?? []) {
        if (elegidas.size >= tope) break;
        if (!elegidas.has(v)) {
          elegidas.add(v);
          cola.push(v);
        }
      }
    }
  }
  return { elegidas, inicio };
}

/**
 * Esquemas de una base PostgreSQL para el filtro del diagrama; vacío si hay uno solo o el motor
 * es MySQL o MariaDB (donde la base ya es el esquema).
 */
export function esquemasDe(e: EsquemaBase): string[] {
  if (e.motor !== 'postgresql') return [];
  const todos = [...new Set(e.tablas.map((t) => t.esquema))].sort((a, b) => a.localeCompare(b));
  return todos.length > 1 ? todos : [];
}

export function construirDiagrama(
  e: EsquemaBase,
  o: { foco?: string | null; max?: number; esquema?: string | null } = {},
): DiagramaEsquema {
  const tope = Math.max(1, Math.min(o.max ?? MAX_NODOS_DIAGRAMA, MAX_NODOS_DIAGRAMA));
  const porId = new Map<string, TablaEsquema>();
  for (const t of e.tablas) {
    if (o.esquema && t.esquema !== o.esquema) continue;
    porId.set(claveTabla(t.esquema, t.nombre), t);
  }

  // Relaciones entre tablas que sí están (una por FK); las demás solo se cuentan.
  const vecinos = new Map<string, string[]>();
  for (const id of porId.keys()) vecinos.set(id, []);
  for (const [id, t] of porId) {
    for (const f of t.clavesForaneas) {
      const destino = claveTabla(f.destino.esquema, f.destino.tabla);
      if (!porId.has(destino) || destino === id) continue;
      vecinos.get(id)!.push(destino);
      vecinos.get(destino)!.push(id);
    }
  }

  const todas = [...porId.keys()];
  const recortado = todas.length > tope;
  let dibujadas: Set<string>;
  let foco: string | null = null;
  if (recortado) {
    const r = elegir(todas, vecinos, tope, o.foco ?? null);
    dibujadas = r.elegidas;
    foco = r.inicio;
  } else {
    dibujadas = new Set(todas);
  }

  const nodos: NodoDiagrama[] = [];
  const aristas: AristaDiagrama[] = [];
  let fueraDeVista = 0;
  for (const [id, t] of porId) {
    const aqui = dibujadas.has(id);
    if (aqui) nodos.push(nodoDe(e.motor, t));
    for (const f of t.clavesForaneas) {
      const destino = claveTabla(f.destino.esquema, f.destino.tabla);
      const alla = dibujadas.has(destino);
      if (aqui && alla) {
        aristas.push({
          id: `${id}>${encodeURIComponent(f.nombre)}`,
          origen: id,
          destino,
          etiqueta: f.nombre,
          columnas: `${f.columnas.join(', ')} → ${f.columnasDestino.join(', ')}`,
          colOrigen: f.columnas[0] ?? null,
          colDestino: f.columnasDestino[0] ?? null,
          campos: `${campo(etiquetaDe(e.motor, t), f.columnas)} → ${campo(etiquetaDe(e.motor, porId.get(destino)!), f.columnasDestino)}`,
          cardinalidad: esUnica(t, f.columnas) ? '1:1' : '1:N',
        });
      } else if (aqui || alla) {
        fueraDeVista++;
      }
    }
  }
  // Solo se dibuja de campo a campo si la columna está en la tabla (las claves van primero).
  const visibles = new Map(nodos.map((n) => [n.id, new Set(n.columnas.map((c) => c.nombre))]));
  for (const a of aristas) {
    if (a.colOrigen !== null && !visibles.get(a.origen)?.has(a.colOrigen)) a.colOrigen = null;
    if (a.colDestino !== null && !visibles.get(a.destino)?.has(a.colDestino)) a.colDestino = null;
  }
  return {
    nodos,
    aristas,
    total: porId.size,
    mostradas: nodos.length,
    recortado,
    foco,
    fueraDeVista,
  };
}
