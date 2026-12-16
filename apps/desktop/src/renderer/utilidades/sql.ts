/**
 * SQL (P8): dar formato a una consulta y crear datos de prueba inventados. Todo es texto: aquí no
 * se ejecuta nada ni se habla con ninguna base de datos.
 *
 * El formato solo cambia espacios, saltos de línea y, si se pide, las mayúsculas de las palabras
 * reservadas. Nunca quita, añade ni reordena nada: lo que no entiende lo deja como está.
 */

export const MAX_LARGO_SQL = 200_000;
export const MAX_FILAS_PRUEBA = 1000;
export const MAX_COLUMNAS_PRUEBA = 20;

// --- Leer el texto en piezas ---------------------------------------------------------------------

type TipoPieza =
  'palabra' | 'numero' | 'texto' | 'comentarioLinea' | 'comentarioBloque' | 'signo' | 'otro';

interface Pieza {
  tipo: TipoPieza;
  texto: string;
}

const SIGNOS_DOBLES = ['<>', '<=', '>=', '!=', '||', '::', ':=', '->', '=>', '&&', '<<', '>>'];

/** Parte el texto en piezas sin perder ningún carácter que no sea espacio. */
function piezasDe(sql: string): Pieza[] {
  const piezas: Pieza[] = [];
  const n = sql.length;
  let i = 0;
  while (i < n) {
    const c = sql[i] ?? '';
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    const resto = sql.slice(i);
    if (resto.startsWith('--') || c === '#') {
      const fin = sql.indexOf('\n', i);
      const hasta = fin === -1 ? n : fin;
      piezas.push({ tipo: 'comentarioLinea', texto: sql.slice(i, hasta).trimEnd() });
      i = hasta;
      continue;
    }
    if (resto.startsWith('/*')) {
      const fin = sql.indexOf('*/', i + 2);
      const hasta = fin === -1 ? n : fin + 2;
      piezas.push({ tipo: 'comentarioBloque', texto: sql.slice(i, hasta) });
      i = hasta;
      continue;
    }
    if (c === "'" || c === '"' || c === '`') {
      // Hasta la comilla de cierre; la comilla doblada y la barra invertida no cierran.
      let j = i + 1;
      while (j < n) {
        const d = sql[j];
        if (d === '\\' && c !== '`') j += 2;
        else if (d === c && sql[j + 1] === c) j += 2;
        else if (d === c) break;
        else j++;
      }
      const hasta = Math.min(j + 1, n);
      piezas.push({ tipo: 'texto', texto: sql.slice(i, hasta) });
      i = hasta;
      continue;
    }
    const numero = /^(?:\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+)/.exec(resto);
    if (numero && !/^[A-Za-z_]/.test(resto.slice(numero[0].length))) {
      piezas.push({ tipo: 'numero', texto: numero[0] });
      i += numero[0].length;
      continue;
    }
    const palabra = /^[@:$]?[\p{L}_][\p{L}\p{N}_$]*/u.exec(resto) ?? /^\$\d+/.exec(resto);
    if (palabra && palabra[0] !== ':' && !resto.startsWith('::') && !resto.startsWith(':=')) {
      piezas.push({ tipo: 'palabra', texto: palabra[0] });
      i += palabra[0].length;
      continue;
    }
    const doble = SIGNOS_DOBLES.find((s) => resto.startsWith(s));
    if (doble) {
      piezas.push({ tipo: 'signo', texto: doble });
      i += 2;
      continue;
    }
    piezas.push({ tipo: /[(),;.=<>+\-*/%!|&^~?[\]{}:]/.test(c) ? 'signo' : 'otro', texto: c });
    i++;
  }
  return piezas;
}

// --- Palabras reservadas -------------------------------------------------------------------------

const RESERVADAS = new Set(
  (
    'select from where group by having order limit offset union all except intersect insert into ' +
    'values update set delete join left right inner outer full cross natural on using as and or ' +
    'not in is null like between exists case when then else end distinct asc desc create table ' +
    'alter drop index view primary key foreign references default unique check constraint add ' +
    'column if replace with recursive returning true false begin commit rollback database ' +
    'truncate explain analyze temporary temp auto_increment cascade restrict ilike any some ' +
    'over partition window rows range current row preceding following unbounded lateral only ' +
    'fetch first next conflict do nothing to grant revoke trigger procedure function returns ' +
    'declare interval collate engine charset unsigned'
  ).split(' '),
);

/** Empiezan línea al nivel de la consulta. */
const CLAUSULAS = new Set([
  'SELECT',
  'FROM',
  'WHERE',
  'GROUP BY',
  'HAVING',
  'ORDER BY',
  'LIMIT',
  'OFFSET',
  'UNION',
  'UNION ALL',
  'EXCEPT',
  'INTERSECT',
  'INSERT INTO',
  'VALUES',
  'UPDATE',
  'SET',
  'DELETE FROM',
  'RETURNING',
  'WITH',
]);
/** Sus elementos van uno por línea. */
const CON_LISTA = new Set(['SELECT', 'GROUP BY', 'ORDER BY', 'SET', 'VALUES', 'RETURNING', 'WITH']);
const LADOS_JOIN = new Set(['LEFT', 'RIGHT', 'FULL', 'INNER', 'CROSS', 'NATURAL']);

interface Unidad {
  tipo: TipoPieza | 'reservada';
  /** Como se escribe. */
  texto: string;
  /** En mayúsculas y con un solo espacio, para reconocerla (solo en reservadas). */
  clave: string;
}

const esReservada = (p: Pieza | undefined, palabra?: string): boolean =>
  p?.tipo === 'palabra' &&
  RESERVADAS.has(p.texto.toLowerCase()) &&
  (palabra === undefined || p.texto.toUpperCase() === palabra);

/** Junta las reservadas de varias palabras (`GROUP BY`, `LEFT OUTER JOIN`…) en una unidad. */
function unidadesDe(piezas: Pieza[], mayusculas: boolean): Unidad[] {
  const unidades: Unidad[] = [];
  for (let i = 0; i < piezas.length; i++) {
    const p = piezas[i]!;
    const anterior = unidades[unidades.length - 1];
    // Tras un punto es un nombre (`t.order`), no una palabra reservada.
    if (!esReservada(p) || anterior?.texto === '.') {
      unidades.push({ tipo: p.tipo, texto: p.texto, clave: '' });
      continue;
    }
    const grupo = [p];
    const clave = p.texto.toUpperCase();
    const sigue = (k: number, palabra: string): boolean => esReservada(piezas[i + k], palabra);
    if ((clave === 'GROUP' || clave === 'ORDER') && sigue(1, 'BY')) grupo.push(piezas[i + 1]!);
    else if (clave === 'INSERT' && sigue(1, 'INTO')) grupo.push(piezas[i + 1]!);
    else if (clave === 'DELETE' && sigue(1, 'FROM')) grupo.push(piezas[i + 1]!);
    else if (clave === 'UNION' && sigue(1, 'ALL')) grupo.push(piezas[i + 1]!);
    else if (LADOS_JOIN.has(clave)) {
      if (sigue(1, 'JOIN')) grupo.push(piezas[i + 1]!);
      else if (sigue(1, 'OUTER') && sigue(2, 'JOIN')) grupo.push(piezas[i + 1]!, piezas[i + 2]!);
    }
    i += grupo.length - 1;
    const texto = grupo.map((g) => (mayusculas ? g.texto.toUpperCase() : g.texto)).join(' ');
    unidades.push({
      tipo: 'reservada',
      texto,
      clave: grupo.map((g) => g.texto.toUpperCase()).join(' '),
    });
  }
  return unidades;
}

// --- Dar formato ---------------------------------------------------------------------------------

export interface OpcionesFormatoSql {
  /** Palabras reservadas en mayúsculas (por defecto, sí). */
  mayusculas?: boolean;
  /** Espacios por nivel: 2 o 4 (por defecto, 2). */
  sangria?: 2 | 4;
}

export type ResultadoFormatoSql =
  { ok: true; sql: string; sentencias: number } | { ok: false; motivo: 'vacio' | 'largo' };

interface Nivel {
  /** `consulta`: paréntesis con una subconsulta; `lista`: columnas de CREATE TABLE; `fila`: lo demás. */
  tipo: 'consulta' | 'lista' | 'fila';
  /** Sangría de las cláusulas de este nivel. */
  sangria: number;
  /** Cláusula en curso. */
  clausula: string;
}

/**
 * Da formato a una o varias sentencias. No valida el SQL: ordena lo que hay. La secuencia de
 * piezas de la salida es la misma que la de la entrada (salvo las mayúsculas de las reservadas).
 */
export function formatearSql(entrada: string, o: OpcionesFormatoSql = {}): ResultadoFormatoSql {
  if (entrada.length > MAX_LARGO_SQL) return { ok: false, motivo: 'largo' };
  const unidades = unidadesDe(piezasDe(entrada), o.mayusculas ?? true);
  if (!unidades.length) return { ok: false, motivo: 'vacio' };
  const paso = ' '.repeat(o.sangria ?? 2);

  const lineas: string[] = [];
  let linea = '';
  let sangriaLinea = 0;
  const niveles: Nivel[] = [{ tipo: 'consulta', sangria: 0, clausula: '' }];
  let sentencias = 0;
  let abierta = false;
  /** Primera reservada de la sentencia (`CREATE`…), para reconocer su lista de columnas. */
  let inicio = '';
  let entreAnd = false;
  let previa: Unidad | undefined;
  /** La unidad anterior pide que no haya espacio detrás (`(`, `.`, un signo menos de número…). */
  let pegar = false;

  const nivel = (): Nivel => niveles[niveles.length - 1]!;
  const cerrarLinea = (): void => {
    if (linea !== '') lineas.push(paso.repeat(sangriaLinea) + linea);
    linea = '';
  };
  const nuevaLinea = (sangria: number): void => {
    cerrarLinea();
    sangriaLinea = Math.max(0, sangria);
  };
  const escribir = (texto: string, sinEspacio: boolean): void => {
    linea += linea === '' || sinEspacio ? texto : ` ${texto}`;
  };

  for (let i = 0; i < unidades.length; i++) {
    const u = unidades[i]!;
    const siguiente = unidades[i + 1];
    if (!abierta && u.tipo !== 'comentarioLinea' && u.tipo !== 'comentarioBloque') {
      abierta = true;
      sentencias++;
      inicio = u.tipo === 'reservada' ? u.clave : '';
    }
    let sinEspacio = pegar;
    pegar = false;

    if (u.tipo === 'comentarioLinea') {
      escribir(u.texto, false);
      nuevaLinea(sangriaLinea);
      previa = u;
      continue;
    }

    if (u.tipo === 'reservada') {
      const n = nivel();
      if (CLAUSULAS.has(u.clave) && n.tipo === 'consulta') {
        // «INSERT INTO t SET…» y «ON CONFLICT DO UPDATE SET» siguen siendo cláusulas; WITH solo
        // abre sentencia (dentro de otra cláusula es una opción, como en «WITH TIES»).
        if (u.clave !== 'WITH' || n.clausula === '') {
          nuevaLinea(n.sangria);
          n.clausula = u.clave;
          entreAnd = false;
          escribir(u.texto, true);
          if (CON_LISTA.has(u.clave) && u.clave !== 'WITH') {
            nuevaLinea(n.sangria + 1);
          }
          previa = u;
          continue;
        }
      }
      if (u.clave.endsWith('JOIN') && n.tipo === 'consulta') {
        nuevaLinea(n.sangria);
        escribir(u.texto, true);
        previa = u;
        continue;
      }
      if (u.clave === 'BETWEEN') entreAnd = true;
      else if ((u.clave === 'AND' || u.clave === 'OR') && n.tipo === 'consulta') {
        if (u.clave === 'AND' && entreAnd) entreAnd = false;
        else if (n.clausula === 'WHERE' || n.clausula === 'HAVING' || n.clausula === 'FROM') {
          nuevaLinea(n.sangria + 1);
          sinEspacio = true;
        }
      }
      escribir(u.texto, sinEspacio);
      previa = u;
      continue;
    }

    if (u.tipo === 'signo') {
      const n = nivel();
      switch (u.texto) {
        case '(': {
          const subconsulta =
            siguiente?.tipo === 'reservada' && /^(SELECT|WITH)$/.test(siguiente.clave);
          const columnas =
            !subconsulta && inicio === 'CREATE' && niveles.length === 1 && n.clausula === '';
          // Pegado al nombre de una función: `COUNT(`, `VARCHAR(`; separado tras una reservada.
          const trasNombre =
            previa?.tipo === 'palabra' ||
            (previa?.tipo === 'texto' && previa.texto.startsWith('`'));
          // «INSERT INTO tabla (a, b)»: ahí el paréntesis no es de una función.
          const trasTabla = n.tipo === 'consulta' && n.clausula === 'INSERT INTO';
          escribir('(', sinEspacio || (trasNombre && !subconsulta && !columnas && !trasTabla));
          if (subconsulta || columnas) {
            const sangria = sangriaLinea + 1;
            niveles.push({ tipo: subconsulta ? 'consulta' : 'lista', sangria, clausula: '' });
            nuevaLinea(sangria);
          } else {
            niveles.push({ tipo: 'fila', sangria: n.sangria, clausula: '' });
            pegar = true;
          }
          previa = u;
          continue;
        }
        case ')': {
          if (niveles.length > 1) {
            const cerrado = niveles.pop()!;
            if (cerrado.tipo !== 'fila') {
              nuevaLinea(cerrado.sangria - 1);
              escribir(')', true);
              previa = u;
              continue;
            }
          }
          escribir(')', true);
          previa = u;
          continue;
        }
        case ',': {
          escribir(',', true);
          if (n.tipo === 'lista') nuevaLinea(n.sangria);
          else if (n.tipo === 'consulta' && CON_LISTA.has(n.clausula)) {
            nuevaLinea(n.sangria + 1);
          }
          previa = u;
          continue;
        }
        case ';': {
          escribir(';', true);
          cerrarLinea();
          lineas.push('');
          niveles.length = 1;
          niveles[0] = { tipo: 'consulta', sangria: 0, clausula: '' };
          sangriaLinea = 0;
          abierta = false;
          entreAnd = false;
          previa = undefined;
          continue;
        }
        case '.':
        case '::': {
          escribir(u.texto, true);
          pegar = true;
          previa = u;
          continue;
        }
        case '[': {
          escribir('[', sinEspacio || previa?.tipo === 'palabra');
          pegar = true;
          previa = u;
          continue;
        }
        case ']': {
          escribir(']', true);
          previa = u;
          continue;
        }
        case '-':
        case '+': {
          // Signo de un número (`= -1`, `(-1`, `, -1`) y no una resta.
          const unario =
            !previa ||
            previa.tipo === 'reservada' ||
            (previa.tipo === 'signo' && previa.texto !== ')' && previa.texto !== ']');
          escribir(u.texto, sinEspacio);
          pegar = unario;
          previa = u;
          continue;
        }
        default:
          break;
      }
    }

    escribir(u.texto, sinEspacio);
    previa = u;
  }
  cerrarLinea();
  while (lineas[lineas.length - 1] === '') lineas.pop();
  return { ok: true, sql: lineas.join('\n'), sentencias };
}

/** Las piezas del texto sin espacios, para comprobar que el formato no cambió nada más. */
export const huellaSql = (sql: string): string =>
  piezasDe(sql)
    .map((p) => (esReservada(p) ? p.texto.toUpperCase() : p.texto))
    .join('\u0001');

// --- Datos de prueba -----------------------------------------------------------------------------

export const TIPOS_DATO = [
  'id',
  'nombre',
  'apellido',
  'correo',
  'telefono',
  'ciudad',
  'empresa',
  'entero',
  'decimal',
  'booleano',
  'fecha',
  'fechaHora',
  'uuid',
  'frase',
] as const;
export type TipoDato = (typeof TIPOS_DATO)[number];

export interface ColumnaPrueba {
  nombre: string;
  tipo: TipoDato;
}

export type ValorPrueba = string | number | boolean;
export type FormatoPrueba = 'json' | 'csv' | 'insert';

export const COLUMNAS_EJEMPLO: readonly ColumnaPrueba[] = [
  { nombre: 'id', tipo: 'id' },
  { nombre: 'nombre', tipo: 'nombre' },
  { nombre: 'apellido', tipo: 'apellido' },
  { nombre: 'correo', tipo: 'correo' },
  { nombre: 'ciudad', tipo: 'ciudad' },
  { nombre: 'activo', tipo: 'booleano' },
  { nombre: 'creado_en', tipo: 'fechaHora' },
];

// Listas cortas y corrientes: ningún dato sale de una persona real. Los correos usan example.com
// y los teléfonos el rango 555-01xx, reservados para ejemplos.
const NOMBRES = (
  'Ana Luis Marta Carlos Lucia Diego Elena Pablo Sara Hugo Nora Ivan Julia Marco Irene Oscar ' +
  'Paula Sergio Clara Mateo Emma Leo Alba Bruno Vera Samuel Olivia Daniel Laura Tomas'
).split(' ');
const APELLIDOS = (
  'Garcia Lopez Martin Ruiz Torres Vega Castro Morales Navarro Rojas Silva Mendez Flores Rios ' +
  'Campos Herrera Soto Luna Pardo Molina Cano Prieto Ibarra Salas Bravo Duran Mora Rey Vidal Nieto'
).split(' ');
const CIUDADES = (
  'Bogota Madrid Lima Quito Santiago Montevideo Lisboa Paris Berlin Roma Viena Praga Oslo Dublin ' +
  'Atenas Tokio Seul Sidney Toronto Denver'
).split(' ');
const EMPRESAS = (
  'Acme Globex Initech Umbrella Hooli Soylent Vandelay Wonka Stark Wayne Cyberdyne Tyrell ' +
  'Aperture Oscorp Monarch'
).split(' ');
const PALABRAS = (
  'casa mesa libro camino rio monte nube puerta ventana jardin tren barco ciudad plaza mercado ' +
  'puente torre campo playa bosque'
).split(' ');

/** Generador con semilla (mulberry32): la misma semilla da siempre los mismos datos. */
function azar(semilla: number): () => number {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const dos = (n: number): string => String(n).padStart(2, '0');

export const nombreSqlValido = (nombre: string): boolean =>
  /^[A-Za-z_][A-Za-z0-9_]{0,62}$/.test(nombre);

export type MotivoDatosPrueba = 'sinColumnas' | 'nombre' | 'repetido' | 'tabla';
export type ResultadoFilasPrueba =
  | { ok: true; columnas: ColumnaPrueba[]; filas: ValorPrueba[][] }
  | { ok: false; motivo: MotivoDatosPrueba; nombre?: string };

/** Entero entre 1 y el tope; lo que no sea un número válido cuenta como 1. */
export function acotarFilas(n: unknown): number {
  const v = typeof n === 'number' && Number.isFinite(n) ? Math.trunc(n) : 1;
  return Math.min(MAX_FILAS_PRUEBA, Math.max(1, v));
}

/**
 * Filas inventadas. `cantidad` se acota a 1..1000 y las columnas a 20. Con la misma semilla
 * salen los mismos datos.
 */
export function filasDePrueba(
  columnas: readonly ColumnaPrueba[],
  cantidad: number,
  semilla = 1,
): ResultadoFilasPrueba {
  const usadas = columnas
    .slice(0, MAX_COLUMNAS_PRUEBA)
    .map((c) => ({ ...c, nombre: c.nombre.trim() }));
  if (!usadas.length) return { ok: false, motivo: 'sinColumnas' };
  const vistos = new Set<string>();
  for (const c of usadas) {
    if (!nombreSqlValido(c.nombre)) return { ok: false, motivo: 'nombre', nombre: c.nombre };
    const clave = c.nombre.toLowerCase();
    if (vistos.has(clave)) return { ok: false, motivo: 'repetido', nombre: c.nombre };
    vistos.add(clave);
  }
  const r = azar(semilla);
  const uno = <T>(lista: readonly T[]): T => lista[Math.floor(r() * lista.length)] as T;
  const entre = (a: number, b: number): number => a + Math.floor(r() * (b - a + 1));
  const hex = (n: number): string =>
    Array.from({ length: n }, () => Math.floor(r() * 16).toString(16)).join('');
  const fecha = (): string => `${entre(2020, 2025)}-${dos(entre(1, 12))}-${dos(entre(1, 28))}`;

  const filas: ValorPrueba[][] = [];
  const total = acotarFilas(cantidad);
  for (let i = 0; i < total; i++) {
    const nombre = uno(NOMBRES);
    const apellido = uno(APELLIDOS);
    filas.push(
      usadas.map((c): ValorPrueba => {
        switch (c.tipo) {
          case 'id':
            return i + 1;
          case 'nombre':
            return nombre;
          case 'apellido':
            return apellido;
          case 'correo':
            // El número de fila evita correos repetidos.
            return `${nombre}.${apellido}${i + 1}@example.com`.toLowerCase();
          case 'telefono':
            return `555-01${dos(entre(0, 99))}`;
          case 'ciudad':
            return uno(CIUDADES);
          case 'empresa':
            return uno(EMPRESAS);
          case 'entero':
            return entre(1, 1000);
          case 'decimal':
            return entre(100, 99_999) / 100;
          case 'booleano':
            return r() < 0.5;
          case 'fecha':
            return fecha();
          case 'fechaHora':
            return `${fecha()} ${dos(entre(0, 23))}:${dos(entre(0, 59))}:${dos(entre(0, 59))}`;
          case 'uuid':
            return `${hex(8)}-${hex(4)}-4${hex(3)}-${uno(['8', '9', 'a', 'b'])}${hex(3)}-${hex(12)}`;
          default:
            return `${uno(PALABRAS)} ${uno(PALABRAS)} ${uno(PALABRAS)}`;
        }
      }),
    );
  }
  return { ok: true, columnas: usadas, filas };
}

const celdaCsv = (v: ValorPrueba): string => {
  const t = String(v);
  return /[",\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
};
const valorSql = (v: ValorPrueba): string =>
  typeof v === 'number'
    ? String(v)
    : typeof v === 'boolean'
      ? v
        ? 'TRUE'
        : 'FALSE'
      : `'${v.replace(/'/g, "''")}'`;

/** Filas por sentencia INSERT: así ninguna línea se hace enorme. */
const FILAS_POR_INSERT = 100;

export type ResultadoTextoPrueba =
  | { ok: true; texto: string; filas: number }
  | { ok: false; motivo: MotivoDatosPrueba; nombre?: string };

/** Los datos de prueba como texto JSON, CSV o sentencias INSERT. */
export function datosDePrueba(o: {
  columnas: readonly ColumnaPrueba[];
  cantidad: number;
  formato: FormatoPrueba;
  /** Solo para INSERT. */
  tabla?: string;
  semilla?: number;
}): ResultadoTextoPrueba {
  const tabla = (o.tabla ?? '').trim();
  if (o.formato === 'insert' && !nombreSqlValido(tabla)) return { ok: false, motivo: 'tabla' };
  const r = filasDePrueba(o.columnas, o.cantidad, o.semilla);
  if (!r.ok) return r;
  const nombres = r.columnas.map((c) => c.nombre);
  let texto: string;
  if (o.formato === 'json') {
    texto = JSON.stringify(
      r.filas.map((f) => Object.fromEntries(f.map((v, i) => [nombres[i], v]))),
      null,
      2,
    );
  } else if (o.formato === 'csv') {
    texto = [nombres.join(','), ...r.filas.map((f) => f.map(celdaCsv).join(','))].join('\n');
  } else {
    const bloques: string[] = [];
    for (let i = 0; i < r.filas.length; i += FILAS_POR_INSERT) {
      const valores = r.filas
        .slice(i, i + FILAS_POR_INSERT)
        .map((f) => `  (${f.map(valorSql).join(', ')})`);
      bloques.push(`INSERT INTO ${tabla} (${nombres.join(', ')}) VALUES\n${valores.join(',\n')};`);
    }
    texto = bloques.join('\n\n');
  }
  return { ok: true, texto, filas: r.filas.length };
}
