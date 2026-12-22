import { ErrorWolf } from '../errores';
import {
  esLenguajeJuego,
  LIMITES_JUEGO,
  type LenguajeJuego,
  type ResultadoLote,
} from './areaJuego';
import crudo from './retosJuego.json' with { type: 'json' };

/**
 * Retos guiados del «Área de juego» (P7): el usuario escribe un programa que lee la entrada
 * estándar y escribe la respuesta; el núcleo lo ejecuta con cada prueba del reto y compara la salida.
 *
 * El catálogo es un JSON versionado (`retosJuego.json`) que viaja con la aplicación. Cada reto trae
 * enunciado y pistas en español e inglés, código inicial, pruebas (entrada y salida esperada; las
 * ocultas no se muestran) y una solución. En SQL la «entrada» son los datos de ejemplo: el campo
 * `datos` de una prueba nombra un juego de datos compartido del catálogo.
 */
export const NIVELES_RETO_JUEGO = [1, 2, 3] as const;
export type NivelRetoJuego = (typeof NIVELES_RETO_JUEGO)[number];

/** Texto en español y en inglés (los demás idiomas muestran el inglés con una nota). */
export interface TextoReto {
  es: string;
  en: string;
}

export interface PruebaReto {
  entrada: string;
  esperado: string;
  oculta: boolean;
}

export interface RetoJuego {
  id: string;
  lenguaje: LenguajeJuego;
  nivel: NivelRetoJuego;
  titulo: TextoReto;
  enunciado: TextoReto;
  inicial: string;
  pruebas: PruebaReto[];
  /** De menos a más reveladora; hasta 3. */
  pistas: TextoReto[];
  solucion: string;
  /** Plazo de cada prueba. */
  plazoSeg: number;
}

export interface CatalogoRetos {
  version: number;
  retos: RetoJuego[];
}

export const LIMITES_RETO = { pistasMax: 3, pruebasMax: LIMITES_JUEGO.loteMax } as const;

/** Plazo por prueba: los que arrancan una máquina virtual o un binario recién hecho necesitan más. */
const PLAZO_POR_LENGUAJE: Record<LenguajeJuego, number> = {
  php: 5,
  javascript: 5,
  python: 5,
  sql: 5,
  bash: 5,
  go: 10,
  java: 15,
  typescript: 5,
  ruby: 5,
  dart: 8,
  rust: 15,
  zig: 15,
  csharp: 20,
};

const malo = (donde: string): ErrorWolf =>
  new ErrorWolf('herramientas.juego_invalido', `El catálogo de retos no es válido: ${donde}.`, {
    campo: donde,
  });

const esObjeto = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === 'object' && !Array.isArray(v);

function texto(v: unknown, donde: string): TextoReto {
  if (!esObjeto(v)) throw malo(donde);
  const { es, en } = v;
  if (typeof es !== 'string' || typeof en !== 'string' || es.trim() === '' || en.trim() === '') {
    throw malo(donde);
  }
  return { es, en };
}

/** Lee y comprueba el catálogo entero: un dato raro es un fallo de la aplicación, no del usuario. */
export function leerCatalogoRetos(v: unknown): CatalogoRetos {
  if (!esObjeto(v)) throw malo('raíz');
  const version = v['version'];
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
    throw malo('version');
  }
  const datos = esObjeto(v['datos']) ? v['datos'] : {};
  if (!Array.isArray(v['retos'])) throw malo('retos');
  const vistos = new Set<string>();
  const retos = v['retos'].map((r: unknown, i): RetoJuego => {
    if (!esObjeto(r)) throw malo(`retos[${i}]`);
    const id = r['id'];
    if (typeof id !== 'string' || !/^[a-z]{2,10}-\d{2}$/.test(id) || vistos.has(id)) {
      throw malo(`retos[${i}].id`);
    }
    vistos.add(id);
    const lenguaje = r['lenguaje'];
    if (!esLenguajeJuego(lenguaje)) throw malo(`${id}.lenguaje`);
    const nivel = r['nivel'];
    if (nivel !== 1 && nivel !== 2 && nivel !== 3) throw malo(`${id}.nivel`);
    const inicial = r['inicial'];
    const solucion = r['solucion'];
    if (typeof inicial !== 'string') throw malo(`${id}.inicial`);
    if (typeof solucion !== 'string' || solucion.trim() === '') throw malo(`${id}.solucion`);
    const pistas = r['pistas'];
    if (!Array.isArray(pistas) || pistas.length === 0 || pistas.length > LIMITES_RETO.pistasMax) {
      throw malo(`${id}.pistas`);
    }
    const pruebas = r['pruebas'];
    if (
      !Array.isArray(pruebas) ||
      pruebas.length === 0 ||
      pruebas.length > LIMITES_RETO.pruebasMax
    ) {
      throw malo(`${id}.pruebas`);
    }
    const lista = pruebas.map((p: unknown, n): PruebaReto => {
      if (!esObjeto(p)) throw malo(`${id}.pruebas[${n}]`);
      const propia = p['entrada'] ?? '';
      const esperado = p['esperado'];
      if (typeof propia !== 'string' || typeof esperado !== 'string') {
        throw malo(`${id}.pruebas[${n}]`);
      }
      let entrada = propia;
      if (p['datos'] !== undefined) {
        const juego = typeof p['datos'] === 'string' ? datos[p['datos']] : undefined;
        if (typeof juego !== 'string') throw malo(`${id}.pruebas[${n}].datos`);
        entrada = propia === '' ? juego : `${juego}\n${propia}`;
      }
      return { entrada, esperado, oculta: p['oculta'] === true };
    });
    if (lista[0]!.oculta) throw malo(`${id}.pruebas[0] (la primera debe verse)`);
    return {
      id,
      lenguaje,
      nivel,
      titulo: texto(r['titulo'], `${id}.titulo`),
      enunciado: texto(r['enunciado'], `${id}.enunciado`),
      inicial,
      pruebas: lista,
      pistas: pistas.map((p: unknown, n) => texto(p, `${id}.pistas[${n}]`)),
      solucion,
      plazoSeg: PLAZO_POR_LENGUAJE[lenguaje],
    };
  });
  return { version, retos };
}

let catalogo: CatalogoRetos | null = null;

/** El catálogo que viaja con la aplicación (se comprueba la primera vez que se pide). */
export function catalogoRetos(): CatalogoRetos {
  return (catalogo ??= leerCatalogoRetos(crudo));
}

/** Para comparar: fin de línea único, sin espacios al final de cada línea ni líneas vacías al final. */
export function normalizarSalida(t: string): string {
  return t
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((l) => l.replace(/[ \t]+$/, ''))
    .join('\n')
    .replace(/\n+$/, '');
}

export type EstadoPrueba = 'pasa' | 'falla' | 'error' | 'plazo' | 'detenido' | 'sin_ejecutar';

export interface PruebaEvaluada {
  numero: number;
  oculta: boolean;
  estado: EstadoPrueba;
  /** null en las ocultas. */
  entrada: string | null;
  esperado: string | null;
  obtenido: string | null;
  /** Lo que el programa escribió por el error estándar (recortado). */
  stderr: string;
}

export interface ResultadoReto {
  id: string;
  lenguaje: LenguajeJuego;
  version: string;
  superado: boolean;
  pasan: number;
  total: number;
  /** Salida del compilador si no compiló. */
  compilacion: string | null;
  detenido: boolean;
  pruebas: PruebaEvaluada[];
  duracionMs: number;
}

const RECORTE = 4000;
const recortar = (t: string): string => (t.length > RECORTE ? `${t.slice(0, RECORTE)}…` : t);

/** Compara lo que salió con lo esperado, prueba a prueba. */
export function evaluarLote(reto: RetoJuego, lote: ResultadoLote): ResultadoReto {
  const pruebas = reto.pruebas.map((p, i): PruebaEvaluada => {
    const c = lote.corridas[i];
    let estado: EstadoPrueba;
    if (c === undefined) estado = 'sin_ejecutar';
    else if (c.fin === 'plazo') estado = 'plazo';
    else if (c.fin === 'detenido') estado = 'detenido';
    else if (c.codigo !== 0) estado = 'error';
    else if (!c.truncada && normalizarSalida(c.stdout) === normalizarSalida(p.esperado)) {
      estado = 'pasa';
    } else estado = 'falla';
    return {
      numero: i + 1,
      oculta: p.oculta,
      estado,
      entrada: p.oculta ? null : p.entrada,
      esperado: p.oculta ? null : p.esperado,
      obtenido: p.oculta || c === undefined ? null : recortar(c.stdout),
      stderr: c === undefined ? '' : recortar(c.stderr),
    };
  });
  const pasan = pruebas.filter((p) => p.estado === 'pasa').length;
  return {
    id: reto.id,
    lenguaje: reto.lenguaje,
    version: lote.version,
    superado: lote.compilacion === null && pasan === pruebas.length,
    pasan,
    total: pruebas.length,
    compilacion: lote.compilacion === null ? null : recortar(lote.compilacion),
    detenido: lote.detenido,
    pruebas,
    duracionMs: lote.duracionMs,
  };
}
