/**
 * Lectura del registro de consultas (G3b): el `general_log` de MySQL/MariaDB y las líneas
 * `statement:`/`duration:` de PostgreSQL (con el prefijo `%m [%p] db=%d ` que pone WolfCore).
 * Puro: recibe texto ya leído y devuelve entradas crudas con su posición en el archivo.
 */

export type TipoSentencia =
  'select' | 'insert' | 'update' | 'delete' | 'ddl' | 'transaccion' | 'otra';
export const TIPOS_SENTENCIA: readonly TipoSentencia[] = [
  'select',
  'insert',
  'update',
  'delete',
  'ddl',
  'transaccion',
  'otra',
];

export interface ConsultaCruda {
  /** Posición (bytes) de la línea en el archivo: sirve de id estable. */
  pos: number;
  fecha: string | null;
  base: string | null;
  sql: string;
  duracionMs: number | null;
}

/** Tipo de una sentencia por su primera palabra. */
export function tipoSentencia(sql: string): TipoSentencia {
  const p = /^\s*(?:\/\*[\s\S]*?\*\/\s*)*\(?\s*([A-Za-z]+)/.exec(sql)?.[1]?.toUpperCase() ?? '';
  if (p === 'SELECT' || p === 'WITH' || p === 'SHOW' || p === 'EXPLAIN') return 'select';
  if (p === 'INSERT' || p === 'REPLACE' || p === 'COPY') return 'insert';
  if (p === 'UPDATE') return 'update';
  if (p === 'DELETE') return 'delete';
  if (['CREATE', 'ALTER', 'DROP', 'TRUNCATE', 'RENAME', 'GRANT', 'REVOKE'].includes(p))
    return 'ddl';
  if (['BEGIN', 'COMMIT', 'ROLLBACK', 'START', 'SAVEPOINT', 'RELEASE'].includes(p)) {
    return 'transaccion';
  }
  return 'otra';
}

/** Recorre las líneas de `texto` con su posición en bytes (desde `base`). */
function* lineasConPosicion(texto: string, base: number): Generator<[string, number]> {
  let pos = base;
  for (const crudo of texto.split('\n')) {
    const linea = crudo.endsWith('\r') ? crudo.slice(0, -1) : crudo;
    yield [linea, pos];
    pos += Buffer.byteLength(crudo, 'utf8') + 1;
  }
}

function fechaMysql(t: string): string {
  const m = /^(\d{2})(\d{2})(\d{2})\s+(\d{1,2}:\d{2}:\d{2})$/.exec(t.trim());
  if (m) return `20${m[1]}-${m[2]}-${m[3]} ${m[4]!.padStart(8, '0')}`;
  return t
    .trim()
    .replace('T', ' ')
    .replace(/\.\d+Z?$/, '')
    .replace(/Z$/, '');
}

// MySQL 8: `2024-12-01T10:00:00.123456Z\t   12 Query\tSELECT 1`
// MariaDB: `241201 10:00:00\t     12 Query\tSELECT 1` o, en el mismo segundo, `\t\t     12 Query\t…`
const LINEA_MYSQL =
  /^(?:(\d{4}-\d{2}-\d{2}T\S+|\d{6}\s+\d{1,2}:\d{2}:\d{2})|\t)\t\s*(\d+)\s+([A-Za-z]+(?: [A-Za-z]+)?)\t?(.*)$/;

/**
 * Entradas `Query`/`Execute` del general log. La base sale del `Connect … on <base>` o del
 * `Init DB` de esa conexión. Las líneas que no son cabecera continúan la consulta anterior.
 */
export function parsearGeneralMysql(
  texto: string,
  base = 0,
  bases: Map<string, string> = new Map(),
): ConsultaCruda[] {
  const salida: ConsultaCruda[] = [];
  let actual: (ConsultaCruda & { lineas: string[] }) | null = null;
  let fecha: string | null = null;
  const cerrar = (): void => {
    if (actual) {
      const sql = actual.lineas.join('\n').trim();
      if (sql)
        salida.push({
          pos: actual.pos,
          fecha: actual.fecha,
          base: actual.base,
          sql,
          duracionMs: null,
        });
    }
    actual = null;
  };
  for (const [linea, pos] of lineasConPosicion(texto, base)) {
    const m = LINEA_MYSQL.exec(linea);
    if (!m) {
      // Cabeceras del archivo al (re)abrirse: no son SQL.
      if (/^(?:\S.*, Version: |Tcp port: |Time\s+Id\s+Command)/.test(linea)) {
        cerrar();
        continue;
      }
      if (actual) actual.lineas.push(linea);
      continue;
    }
    cerrar();
    if (m[1]) fecha = fechaMysql(m[1]);
    const id = m[2]!;
    const orden = m[3]!.toLowerCase();
    const arg = m[4] ?? '';
    if (orden === 'connect') {
      const b = / on (\S+)/.exec(arg)?.[1];
      if (b) bases.set(id, b);
      else bases.delete(id);
    } else if (orden === 'init db') {
      if (arg.trim()) bases.set(id, arg.trim());
    } else if (orden === 'quit') {
      bases.delete(id);
    } else if (orden === 'query' || orden === 'execute') {
      actual = {
        pos,
        fecha,
        base: bases.get(id) ?? null,
        sql: '',
        duracionMs: null,
        lineas: [arg],
      };
    }
  }
  cerrar();
  return salida;
}

const PREFIJO_PG =
  /^(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2})(?:\.\d+)?(?: [A-Za-z0-9+:/_-]+)? \[(\d+)\] db=(\S*) ([A-Z]+):\s+(.*)$/;
const SENTENCIA_PG = /^(?:duration:\s*([0-9.]+)\s*ms\s+)?(?:statement|execute [^:]*):\s?(.*)$/;
const DURACION_SOLA_PG = /^duration:\s*([0-9.]+)\s*ms\s*$/;

/**
 * Sentencias de PostgreSQL con `log_statement = 'all'` y `log_duration = on`: cada `statement:`
 * abre una entrada y el `duration:` siguiente del mismo proceso le pone la duración. Las líneas
 * sangradas con tabulador continúan la sentencia anterior; los `DETAIL` (parámetros) se saltan.
 */
export function parsearPostgresTodas(texto: string, base = 0): ConsultaCruda[] {
  const salida: (ConsultaCruda & { lineas: string[] })[] = [];
  const ultimaDe = new Map<string, ConsultaCruda & { lineas: string[] }>();
  let actual: (ConsultaCruda & { lineas: string[] }) | null = null;
  for (const [linea, pos] of lineasConPosicion(texto, base)) {
    const m = PREFIJO_PG.exec(linea);
    if (!m) {
      if (actual && linea.startsWith('\t')) actual.lineas.push(linea.slice(1));
      else actual = null;
      continue;
    }
    actual = null;
    const [, fecha, pid, db, nivel, resto] = m;
    if (nivel !== 'LOG') continue;
    const sola = DURACION_SOLA_PG.exec(resto!);
    if (sola) {
      const previa = ultimaDe.get(pid!);
      if (previa && previa.duracionMs === null) previa.duracionMs = Number(sola[1]);
      continue;
    }
    const s = SENTENCIA_PG.exec(resto!);
    if (!s) continue;
    const e = {
      pos,
      fecha: fecha!,
      base: db && db !== '[unknown]' ? db : null,
      sql: '',
      duracionMs: s[1] ? Number(s[1]) : null,
      lineas: [s[2] ?? ''],
    };
    salida.push(e);
    ultimaDe.set(pid!, e);
    actual = e;
  }
  return salida
    .map(({ lineas, ...e }) => ({ ...e, sql: lineas.join('\n').trim() }))
    .filter((e) => e.sql !== '');
}
