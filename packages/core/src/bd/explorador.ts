/**
 * Explorador de datos (ronda 1.0.1): ver y consultar los datos de una base MySQL/MariaDB o
 * PostgreSQL desde la app, sin salir a un cliente externo.
 *
 * Este archivo es solo la parte PURA: construye el SQL para ver una tabla paginada, con filtros y
 * orden. Reglas de seguridad (las que revisa QA):
 *  - Los nombres de tabla y de columna se ESCAPAN como identificadores (nunca se pegan sin más) y
 *    además deben existir en el esquema que se le pasa; un nombre desconocido se rechaza.
 *  - Los valores de los filtros van SIEMPRE parametrizados (`$1`/`?`), nunca dentro del SQL.
 *  - El tamaño de página tiene un máximo: una tabla enorme no cuelga la app.
 * La lectura de verdad va dentro de una transacción de SOLO LECTURA de la propia base (ver
 * `basesDeDatos.ts`), que es quien impide de verdad cualquier escritura.
 */

export type MotorExplorador = 'mysql' | 'mariadb' | 'postgresql';

/** Operadores de filtro admitidos. Los dos últimos no llevan valor. */
export type OperadorFiltro =
  '=' | '<>' | '<' | '<=' | '>' | '>=' | 'contiene' | 'vacio' | 'no_vacio';
export const OPERADORES_FILTRO: readonly OperadorFiltro[] = [
  '=',
  '<>',
  '<',
  '<=',
  '>',
  '>=',
  'contiene',
  'vacio',
  'no_vacio',
];

export interface FiltroColumna {
  columna: string;
  operador: OperadorFiltro;
  /** Valor para el operador (no se usa en `vacio`/`no_vacio`). */
  valor?: string;
}

export interface OrdenColumna {
  columna: string;
  /** true = descendente. */
  desc?: boolean;
}

export interface OpcionesFilas {
  tabla: string;
  /** Esquema de PostgreSQL (por omisión `public`); se ignora en MySQL/MariaDB. */
  esquema?: string;
  pagina?: number;
  tamano?: number;
  filtros?: FiltroColumna[];
  orden?: OrdenColumna[];
}

/** Tamaño de página por omisión y su máximo (un tope duro, lo pida quien lo pida). */
export const TAMANO_PAGINA_POR_DEFECTO = 50;
export const MAX_TAMANO_PAGINA = 500;
/** Filas máximas que una consulta SQL libre devuelve a la interfaz. */
export const MAX_FILAS_CONSULTA = 1000;

/** Escapa un identificador de PostgreSQL: entre comillas dobles, duplicando las de dentro. */
export function escaparIdPg(nombre: string): string {
  return `"${nombre.replace(/"/g, '""')}"`;
}

/** Escapa un identificador de MySQL/MariaDB: entre acentos graves, duplicando los de dentro. */
export function escaparIdMysql(nombre: string): string {
  return `\`${nombre.replace(/`/g, '``')}\``;
}

const esPg = (motor: MotorExplorador): boolean => motor === 'postgresql';

/** Número de página normalizado (>= 0) y tamaño recortado al máximo. */
export function normalizarPagina(
  pagina?: number,
  tamano?: number,
): { pagina: number; tamano: number } {
  const p = Number.isFinite(pagina) && (pagina as number) > 0 ? Math.floor(pagina as number) : 0;
  const t0 =
    Number.isFinite(tamano) && (tamano as number) > 0
      ? Math.floor(tamano as number)
      : TAMANO_PAGINA_POR_DEFECTO;
  return { pagina: p, tamano: Math.min(t0, MAX_TAMANO_PAGINA) };
}

export interface ConsultaArmada {
  sql: string;
  params: unknown[];
}

/** Una página de una tabla del explorador de datos. */
export interface FilasExplorador {
  columnas: string[];
  filas: Record<string, unknown>[];
  pagina: number;
  tamano: number;
  /** Había al menos una fila más allá de esta página. */
  hayMas: boolean;
}

/** Resultado de una consulta SQL libre (solo lectura). */
export interface ResultadoConsultaExplorador {
  columnas: string[];
  filas: Record<string, unknown>[];
  /** El resultado se recortó a `MAX_FILAS_CONSULTA` filas. */
  truncado: boolean;
}

/** Resultado de una escritura del explorador. */
export interface ResultadoEscrituraExplorador {
  /** Si se confirmó y se aplicó (en otro caso se deshizo o no se ejecutó). */
  aplicado: boolean;
  filasAfectadas: number;
  columnas: string[];
  filas: Record<string, unknown>[];
}

/**
 * Arma el `SELECT` paginado de una tabla. `columnasValidas` son las columnas reales de la tabla
 * (del esquema): cualquier columna de un filtro u orden que no esté ahí se rechaza. Los
 * identificadores se escapan; los valores van parametrizados.
 */
export function construirConsultaFilas(
  motor: MotorExplorador,
  columnasValidas: readonly string[],
  opc: OpcionesFilas,
): ConsultaArmada {
  const pg = esPg(motor);
  const esc = pg ? escaparIdPg : escaparIdMysql;
  const validas = new Set(columnasValidas);
  const comprobar = (col: string): void => {
    if (!validas.has(col)) {
      throw new Error(`La columna «${col}» no existe en la tabla.`);
    }
  };
  if (typeof opc.tabla !== 'string' || opc.tabla === '') throw new Error('Falta la tabla.');
  const nombreTabla = pg
    ? `${esc(opc.esquema && opc.esquema !== '' ? opc.esquema : 'public')}.${esc(opc.tabla)}`
    : esc(opc.tabla);

  const params: unknown[] = [];
  const marcador = (): string => (pg ? `$${params.length + 1}` : '?');

  const condiciones: string[] = [];
  for (const f of opc.filtros ?? []) {
    comprobar(f.columna);
    const col = esc(f.columna);
    switch (f.operador) {
      case 'vacio':
        condiciones.push(`${col} IS NULL`);
        break;
      case 'no_vacio':
        condiciones.push(`${col} IS NOT NULL`);
        break;
      case 'contiene': {
        const m = marcador();
        params.push(`%${String(f.valor ?? '')}%`);
        condiciones.push(`${col} LIKE ${m}`);
        break;
      }
      case '=':
      case '<>':
      case '<':
      case '<=':
      case '>':
      case '>=': {
        const m = marcador();
        params.push(f.valor ?? '');
        condiciones.push(`${col} ${f.operador} ${m}`);
        break;
      }
      default:
        throw new Error(`Operador de filtro no válido: ${String((f as FiltroColumna).operador)}`);
    }
  }

  const ordenes: string[] = [];
  for (const o of opc.orden ?? []) {
    comprobar(o.columna);
    ordenes.push(`${esc(o.columna)} ${o.desc ? 'DESC' : 'ASC'}`);
  }

  const { pagina, tamano } = normalizarPagina(opc.pagina, opc.tamano);
  let sql = `SELECT * FROM ${nombreTabla}`;
  if (condiciones.length) sql += ` WHERE ${condiciones.join(' AND ')}`;
  if (ordenes.length) sql += ` ORDER BY ${ordenes.join(', ')}`;
  // Una fila de más para saber si hay página siguiente, sin un COUNT costoso.
  sql += ` LIMIT ${tamano + 1} OFFSET ${pagina * tamano}`;
  return { sql, params };
}
