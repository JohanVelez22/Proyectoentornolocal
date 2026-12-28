import type { Dirent, Stats } from 'node:fs';
import { lstat, mkdir, opendir, readdir, realpath, rmdir, unlink } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import { abrirNuevo } from '../herramientas/salidaNueva';
import { normalizarRuta } from '../plataforma/limpiezaWin';
import type {
  CategoriaLimpieza,
  NavegadorLimpieza,
  PlataformaCompleta,
  RutasCategoriaLimpieza,
} from '../plataforma/tipos';

/**
 * Limpieza de disco (D37). Reglas que no se negocian:
 *
 * - Solo se toca lo que devuelve `Plataforma.rutasLimpieza()`. Una raíz que es un enlace o una
 *   unión, o cuya ruta real no es la de su padre real más su nombre (ella o su padre redirigen a
 *   otro sitio), se rechaza. Todo lo que se borra es descendiente de la raíz real, comprobado
 *   otra vez justo antes de borrar, junto con la ruta real de la carpeta que lo contiene.
 * - No se siguen enlaces simbólicos, uniones ni ningún punto de reanálisis: con `lstat`, y un
 *   directorio solo se baja si su ruta real es la que se esperaba. Lo que no cuadra se salta.
 * - Rutas vetadas (datos y respaldos de WolfCore, proyectos de los sitios, `<unidad>:\Proyectos`
 *   y `\\servidor\recurso\Proyectos`, lo que contenga FlyEnv o PhpWebStudy, y cualquier `.env`):
 *   si una raíz las contiene o está dentro de una, la categoría se aborta con
 *   `limpieza.ruta_vetada`. Antes de empezar a borrar, eso aborta la ejecución entera; si aparece
 *   a mitad, se marca esa categoría y se sigue con las demás. Un `.env` o un FlyEnv suelto dentro
 *   de una raíz válida no se toca y se cuenta como saltado.
 * - Con el navegador abierto su caché queda bloqueada; se comprueba otra vez antes de cada raíz
 *   (con la consulta vigente, ver abajo). Si no se puede saber, se trata como abierto.
 * - Nada ocurre solo: `analizar` solo lee y `limpiar` exige `confirmado === true` y un análisis
 *   previo reciente de cada categoría. Solo se borra lo que ya cumplía la regla de edad en el
 *   momento del análisis.
 * - Archivos en uso (EBUSY, EPERM, EACCES): se saltan y se cuentan; en el análisis, lo que no se
 *   puede leer se cuenta en `ilegibles`. Hay un tope de archivos por ejecución, topes de entradas
 *   recorridas y de tiempo por categoría (`LIMITES_RECORRIDO`), y se puede cancelar.
 * - La consulta de navegadores abiertos (lenta en Windows) se comparte entre categorías y vale
 *   `VIGENCIA_NAVEGADORES_MS`; pasado ese tiempo se repite.
 * - Cada ejecución deja un registro de texto en la carpeta de registros de WolfCore Dev, escrito
 *   por lotes: cada lote se anota ANTES de borrarlo (y las carpetas vacías que se quitan, después);
 *   si no se puede escribir, se deja de borrar.
 */

export const CATEGORIAS_LIMPIEZA = [
  'temp',
  'cache-chrome',
  'cache-edge',
  'cache-brave',
  'cache-firefox',
  'wolfcore-descargas',
  'wolfcore-registros',
  'prefetch',
  // Última y apagada por defecto: vaciar la Papelera de reciclaje (categoría especial, sin recorrido).
  'papelera',
] as const satisfies readonly CategoriaLimpieza[];

/** Categorías con recorrido de archivos (todas menos la Papelera, que es una llamada de Shell). */
type CategoriaArchivos = Exclude<CategoriaLimpieza, 'papelera'>;

export type BloqueoLimpieza =
  'navegador-abierto' | 'requiere-admin' | 'ruta-vetada' | 'temp-no-seguro';

export type MotivoSaltoLimpieza =
  'en-uso' | 'enlace' | 'protegido' | 'cambio' | 'sin-papelera' | 'ilegible' | 'error';

export const HORA_MS = 3_600_000;
export const EDAD_TEMP_MS = 24 * HORA_MS;
export const EDAD_REGISTROS_MS = 30 * 24 * HORA_MS;
/** Los registros de la propia limpieza (`logs/limpieza`) con más edad que esto se purgan solos. */
export const EDAD_PURGA_REGISTROS_LIMPIEZA_MS = 90 * 24 * HORA_MS;
/** Tope de archivos que borra una ejecución; el resto queda para la siguiente. */
export const MAX_ARCHIVOS_LIMPIEZA = 50_000;
/** Tope de archivos que cuenta un análisis. */
export const MAX_ARCHIVOS_ANALISIS = 200_000;
/** Un análisis vale para limpiar durante este tiempo. */
export const VIGENCIA_ANALISIS_MS = 30 * 60_000;
/** Líneas de rutas que lleva el registro; después, solo el total. */
export const MAX_RUTAS_REGISTRO = 5000;
/** Cada cuántas rutas borradas se escriben en el registro (y al terminar cada categoría). */
export const LOTE_REGISTRO = 200;
/** Tope de líneas sin anotar que se devuelven en el resultado. */
export const MAX_SIN_ANOTAR = 1000;
/** Carpetas vacías quitadas que se listan por raíz; después, solo la cuenta. */
export const MAX_CARPETAS_REGISTRO = 1000;

/**
 * Topes del recorrido, para que ni el análisis ni la limpieza se queden «pensando» sin fin en un
 * TEMP enorme (cachés de npm, Playwright, node_modules descomprimidos…), donde casi nada cumple la
 * regla de edad pero todo se recorre. Al llegar a un tope la categoría se da por cortada
 * (`truncado`) con lo contado hasta ahí; la limpieza deja el resto para la siguiente vez.
 */
export interface LimitesRecorrido {
  /** Entradas (archivos y carpetas) que se miran como mucho en una categoría. */
  entradasPorCategoria: number;
  /** Tiempo máximo del análisis de una categoría. */
  msAnalisisPorCategoria: number;
  /** Lo mismo en el análisis breve (el panel de la cabecera): enseña pronto lo que haya contado. */
  msAnalisisBreve: number;
  /** Tiempo máximo de la limpieza de una categoría. */
  msLimpiezaPorCategoria: number;
}
export const LIMITES_RECORRIDO: LimitesRecorrido = {
  entradasPorCategoria: 400_000,
  msAnalisisPorCategoria: 45_000,
  msAnalisisBreve: 8_000,
  msLimpiezaPorCategoria: 180_000,
};

/**
 * Cuánto vale la última consulta de navegadores abiertos. En Windows listar los procesos tarda
 * varios segundos; sin esto se consultaba una vez por categoría y otra por cada carpeta de caché
 * (Chrome con tres perfiles = nueve consultas), y la limpieza parecía colgada entre medias.
 */
export const VIGENCIA_NAVEGADORES_MS = 5_000;

/** Cada cuánto se avisa del avance de una categoría que todavía se está analizando. */
export const INTERVALO_AVANCE_ANALISIS_MS = 250;

/**
 * Entradas que se leen de una vez de una carpeta. `readdir` devuelve la carpeta ENTERA y Node crea
 * todos los objetos de golpe: con un TEMP de 317 000 elementos eso paraba el proceso principal (y
 * con él la ventana: «No responde») entre 2 y 3 segundos. Por lotes nunca se para más que un lote.
 */
export const LOTE_LECTURA = 512;

/** Deja que el proceso atienda lo demás (la ventana) antes de seguir. */
const cederTurno = (): Promise<void> => new Promise((r) => setImmediate(r));

/** Lee una carpeta por lotes, sin retener el proceso. El descriptor se cierra siempre. */
async function* leerPorLotes(dir: string): AsyncGenerator<Dirent[]> {
  const abierta = await opendir(dir, { bufferSize: LOTE_LECTURA });
  let lote: Dirent[] = [];
  // Recorrer el `Dir` hasta el final, cortarlo o un error lo cierran solos.
  for await (const e of abierta) {
    lote.push(e);
    if (lote.length >= LOTE_LECTURA) {
      yield lote;
      lote = [];
    }
  }
  if (lote.length > 0) yield lote;
}

/** Únicas carpetas de un perfil de navegador que se limpian. */
const CARPETAS_CACHE = new Set(['cache', 'code cache', 'gpucache', 'cache2']);

interface Regla {
  recursiva: boolean;
  /** Solo archivos con más edad que esto. */
  edadMs: number | null;
  /**
   * `mtime`: por la fecha de modificación. `reciente`: por la más reciente de modificación,
   * creación y cambio (en TEMP, un archivo copiado o extraído conserva una fecha de
   * modificación antigua aunque acabe de llegar).
   */
  edadPor: 'mtime' | 'reciente';
  nombre?: RegExp;
  /** `papelera`: a la papelera del sistema (pocos archivos); si no, se borra definitivamente. */
  borrado: 'papelera' | 'definitivo';
  /** Marcada por defecto: solo lo claramente regenerable. */
  marcada: boolean;
  /** Quitar las carpetas que queden vacías por haber borrado (nunca la raíz). */
  carpetasVacias: boolean;
}

const REGLAS: Readonly<Record<CategoriaArchivos, Regla>> = {
  temp: {
    recursiva: true,
    edadMs: EDAD_TEMP_MS,
    edadPor: 'reciente',
    borrado: 'definitivo',
    marcada: true,
    carpetasVacias: true,
  },
  'cache-chrome': cache(),
  'cache-edge': cache(),
  'cache-brave': cache(),
  'cache-firefox': cache(),
  // Descargas en caché: solo los archivos comprimidos sueltos de `tmp` (no las carpetas de
  // trabajo de una instalación ni nada de las sesiones), y no los recién llegados.
  'wolfcore-descargas': {
    recursiva: false,
    edadMs: HORA_MS,
    edadPor: 'mtime',
    nombre: /\.(?:zip|7z|tar|gz|tgz|xz|bz2|parcial)$/i,
    borrado: 'papelera',
    marcada: false,
    carpetasVacias: false,
  },
  'wolfcore-registros': {
    recursiva: true,
    edadMs: EDAD_REGISTROS_MS,
    edadPor: 'mtime',
    borrado: 'papelera',
    marcada: false,
    carpetasVacias: false,
  },
  prefetch: {
    recursiva: false,
    edadMs: null,
    edadPor: 'mtime',
    nombre: /\.pf$/i,
    borrado: 'definitivo',
    marcada: false,
    carpetasVacias: false,
  },
};

function cache(): Regla {
  return {
    recursiva: true,
    edadMs: null,
    edadPor: 'mtime',
    borrado: 'definitivo',
    marcada: true,
    carpetasVacias: true,
  };
}

export interface CarpetaAnalizada {
  ruta: string;
  archivos: number;
  bytes: number;
}

export interface ResumenCategoria {
  categoria: CategoriaLimpieza;
  archivos: number;
  bytes: number;
  bloqueada: BloqueoLimpieza | null;
  /** Viene marcada por defecto (solo lo claramente regenerable). */
  marcada: boolean;
  /** `papelera` (registros y descargas de WolfCore) o `definitivo` (se regenera sola). */
  borrado: 'papelera' | 'definitivo';
  /** Tamaño por carpeta (una por cada ruta aceptada de la categoría). */
  carpetas: CarpetaAnalizada[];
  /** true si el análisis se cortó en un tope (archivos, entradas recorridas o tiempo). */
  truncado: boolean;
  /**
   * Carpetas o archivos que no se pudieron leer (sin permiso, en uso: EPERM, EACCES, EBUSY…). No
   * frenan el análisis: se saltan y se cuentan.
   */
  ilegibles: number;
  /**
   * Solo la Papelera: `true` si no se pudo consultar su tamaño (la consulta falló o agotó su tiempo).
   * Se ofrece igual (nunca se oculta por un fallo); el diálogo dirá «desconocido», no «0».
   */
  tamanoDesconocido?: boolean;
}

export interface ResultadoCategoriaLimpieza {
  categoria: CategoriaLimpieza;
  archivos: number;
  bytes: number;
  saltados: number;
  motivos: Partial<Record<MotivoSaltoLimpieza, number>>;
  bloqueada: BloqueoLimpieza | null;
  /** true si la categoría se cortó en un tope de entradas o de tiempo (queda resto). */
  cortada: boolean;
}

export interface ResultadoLimpiezaDisco {
  /** Bytes que dejaron de estar donde estaban (borrados y enviados a la papelera). */
  liberados: number;
  /** De ellos, los que fueron a la papelera (el espacio no vuelve hasta vaciarla). */
  enPapelera: number;
  archivos: number;
  saltados: number;
  categorias: ResultadoCategoriaLimpieza[];
  cancelado: boolean;
  /** true si no se borró nada por estar en el entorno aislado (solo análisis). */
  aislado: boolean;
  /** true si no se borró nada por falta de confirmación nativa (fail-closed). */
  denegado: boolean;
  /** true si se llegó al tope de archivos de la ejecución o alguna categoría se cortó en un tope. */
  truncado: boolean;
  /** Ruta del registro de lo borrado. */
  registro: string;
  /** true si el registro dejó de poder escribirse: la limpieza se paró ahí. */
  registroFallido: boolean;
  /** Líneas que no se pudieron escribir en el registro (con tope); sus archivos no se borraron. */
  sinAnotar: string[];
}

/**
 * Lo que recibe el confirmador NATIVO antes de borrar nada. El tamaño de cada categoría y el total
 * los RECALCULA el núcleo (análisis fresco justo antes de confirmar), nunca llegan del renderer. El
 * de la Papelera sale de `SHQueryRecycleBin` en ese mismo instante.
 */
export interface DatosConfirmarLimpieza {
  /**
   * Categorías elegidas con algo que limpiar, cada una con su tamaño recalculado (bytes).
   * `tamanoDesconocido` solo lo pone la Papelera cuando no se pudo medir: el diálogo muestra
   * «desconocido» en vez del tamaño, y la opción se ofrece igual.
   */
  categorias: { categoria: CategoriaLimpieza; bytes: number; tamanoDesconocido?: boolean }[];
  /** Suma de todos los tamaños (bytes). */
  totalBytes: number;
  /** true si entre las categorías está vaciar la Papelera de reciclaje (no se puede deshacer). */
  hayPapelera: boolean;
}

/**
 * Pide el «sí» del usuario con un diálogo nativo del sistema (lo pone el proceso principal). Devuelve
 * `true` para permitir. Sin confirmador, o si devuelve `false`, no se borra nada (fail-closed).
 */
export type ConfirmadorLimpieza = (datos: DatosConfirmarLimpieza) => Promise<boolean>;

/** Registro abierto de una ejecución: se escribe por partes, a medida que se borra. */
export interface RegistroLimpieza {
  ruta: string;
  escribir(texto: string): Promise<void>;
  cerrar(): Promise<void>;
}

/**
 * Avance de la limpieza en curso (evento `limpieza:progreso`): lo ya procesado, acumulado. El
 * total lo conoce quien pidió la limpieza (el análisis que acaba de ver), así que aquí solo se
 * cuenta lo hecho: archivos borrados, saltados y bytes liberados.
 */
export interface ProgresoLimpiezaDisco {
  /** Archivos ya borrados o enviados a la papelera. */
  archivos: number;
  /** Archivos que se miraron y se dejaron (en uso, protegidos, cambiados…). */
  saltados: number;
  /** Bytes liberados hasta ahora. */
  bytes: number;
  /** Categoría en la que se está trabajando. */
  categoria: CategoriaLimpieza;
}

export interface DepsLimpiezaDisco {
  plataforma: Pick<
    PlataformaCompleta,
    | 'rutasLimpieza'
    | 'navegadoresAbiertos'
    | 'esAdministrador'
    | 'aPapelera'
    | 'tamanoPapelera'
    | 'vaciarPapelera'
  >;
  /** `true` en el entorno aislado: la limpieza pasa a solo análisis (no borra ni vacía nada). */
  aislado?: () => boolean;
  /** Carpeta de datos activa (la de `WOLFCORE_DATOS` o la de siempre). */
  carpetaDatos: () => string;
  /**
   * Rutas que nunca se tocan ni pueden quedar dentro de una raíz: `data`, `respaldos`, `run`…
   * de WolfCore, las raíces de los proyectos de los sitios y la carpeta de datos real.
   */
  rutasVetadas: () => Promise<string[]>;
  /** Carpeta donde se escribe el registro de cada ejecución (dentro de `logs`). */
  carpetaRegistro: () => string;
  ahora?: () => number;
  /** Tope de archivos por ejecución (por defecto `MAX_ARCHIVOS_LIMPIEZA`; lo cambian las pruebas). */
  topeArchivos?: number;
  /** Cómo se borra un archivo (por defecto `unlink`; las pruebas simulan archivos en uso). */
  borrar?: (ruta: string) => Promise<void>;
  /** Cómo se abre el registro (por defecto, un archivo nuevo; las pruebas simulan fallos). */
  abrirRegistro?: (destino: string) => Promise<RegistroLimpieza>;
  /** Avance de la limpieza (en la aplicación, el evento `limpieza:progreso`); no afecta a lo que se borra. */
  progreso?: (p: ProgresoLimpiezaDisco) => void;
  /** Se llama justo antes de comprobar y borrar cada archivo (solo lo usan las pruebas). */
  antesDeBorrar?: (ruta: string) => Promise<void> | void;
  /** Cada categoría del análisis al terminar (en la aplicación, el evento `limpieza:analisis`). */
  avanceAnalisis?: (a: AvanceAnalisisLimpieza) => void;
  /** Paralelismo del análisis (por defecto `CONCURRENCIA_ANALISIS`; las pruebas lo miden). */
  concurrencia?: Partial<ConcurrenciaAnalisis>;
  /** Topes del recorrido (por defecto `LIMITES_RECORRIDO`; las pruebas los bajan). */
  limites?: Partial<LimitesRecorrido>;
  /**
   * Reloj de los topes de tiempo, de la vigencia de la consulta de navegadores y del avance (por
   * defecto `Date.now`). Distinto de `ahora`, que es la referencia de edad de los archivos.
   */
  reloj?: () => number;
}

/** Cuánto trabajo en paralelo hace el análisis (solo lee: no afecta a lo que se borra). */
export interface ConcurrenciaAnalisis {
  /** Categorías analizadas a la vez. */
  categorias: number;
  /** Carpetas leídas a la vez dentro de una categoría. */
  carpetas: number;
  /** Entradas de una carpeta clasificadas a la vez (lstat de archivos). */
  entradas: number;
}
export const CONCURRENCIA_ANALISIS: ConcurrenciaAnalisis = {
  categorias: 4,
  carpetas: 8,
  entradas: 32,
};

/**
 * Una categoría del análisis ya terminada (evento `limpieza:analisis`): llega apenas acaba, sin
 * esperar a las demás, para que la pantalla las vaya mostrando con su tamaño.
 */
export interface AvanceAnalisisLimpieza {
  resumen: ResumenCategoria;
  /** Categorías terminadas hasta ahora (incluida esta si ya terminó) y las que se analizan en total. */
  hechas: number;
  total: number;
  /**
   * true: la categoría sigue analizándose y `resumen` es lo contado hasta ahora (llega cada
   * `INTERVALO_AVANCE_ANALISIS_MS` como mucho). Al terminar llega otra vez sin esta marca.
   */
  enCurso?: boolean;
}

/** Tiempo mínimo entre dos avisos de avance (el último de cada categoría siempre se manda). */
export const INTERVALO_PROGRESO_LIMPIEZA_MS = 120;

/** Siempre vetado, sin depender de quien configure el núcleo (y `Proyectos` en cualquier unidad). */
const VETADAS_FIJAS = ['C:/Proyectos'];

const normalizar = normalizarRuta;

function dentroDe(padre: string, hija: string): boolean {
  const p = normalizar(padre);
  const h = normalizar(hija);
  return h === p || h.startsWith(`${p}/`);
}

/**
 * `<X>:\Proyectos` en cualquier unidad y `\\servidor\recurso\Proyectos` (también
 * `\\localhost\C$\Proyectos`): ¿la ruta está dentro o la contiene?
 */
function tocaProyectos(ruta: string): boolean {
  const n = normalizar(ruta);
  const m = /^([a-z]:)(?:\/|$)/.exec(n) ?? /^(\/\/[^/]+\/[^/]+)(?:\/|$)/.exec(n);
  if (m === null) return false;
  const v = `${m[1]}/proyectos`;
  return dentroDe(v, n) || dentroDe(n, v);
}

const esEnv = (nombre: string): boolean => /^\.env/i.test(nombre) || /\.env$/i.test(nombre);
const esAjeno = (ruta: string): boolean => /flyenv|phpwebstudy/i.test(ruta);

const MOTIVOS_EN_USO = new Set(['EBUSY', 'EPERM', 'EACCES', 'ETXTBSY']);

interface Candidato {
  ruta: string;
  bytes: number;
}

type Saltar = (m: MotivoSaltoLimpieza, n?: number) => void;

class Cancelada extends Error {}
/** Se llegó a un tope de entradas o de tiempo de la categoría (no es un fallo). */
class Corte extends Error {}

/** Lo que le queda a una categoría: entradas por mirar y hora límite (del `reloj`). */
interface Presupuesto {
  entradas: number;
  hasta: number;
  reloj: () => number;
}

/** Descuenta `n` entradas y comprueba el tiempo; lanza `Corte` al pasarse de cualquiera. */
function gastar(p: Presupuesto, n: number): void {
  p.entradas -= n;
  if (p.entradas < 0 || p.reloj() > p.hasta) throw new Corte();
}

const codigoDe = (e: unknown): string => (e as { code?: string } | null)?.code ?? '';

const ultimoComponente = (r: string): string =>
  r
    .split(/[\\/]+/)
    .filter((t) => t !== '')
    .pop() ?? '';

async function registroEnArchivo(destino: string): Promise<RegistroLimpieza> {
  const { ruta, handle } = await abrirNuevo(destino);
  return {
    ruta,
    // `writeFile` sobre el handle escribe desde la posición actual: cada llamada añade.
    escribir: (texto) => handle.writeFile(texto, 'utf8'),
    cerrar: () => handle.close(),
  };
}

export class LimpiezaDisco {
  private ocupada = false;
  private control: AbortController | null = null;
  /** Hora del último análisis de cada categoría (la referencia de edad al limpiar). */
  private readonly analizadas = new Map<CategoriaLimpieza, number>();
  /** Bytes del último análisis de cada categoría (lo que ve el diálogo de confirmación). */
  private readonly tamanos = new Map<CategoriaLimpieza, number>();
  /** Rutas de todas las categorías, leídas una vez por ejecución (no una por categoría). */
  private rutasEjecucion: Promise<RutasCategoriaLimpieza[]> | null = null;
  /** Última consulta de navegadores abiertos (compartida por las categorías que corren a la vez). */
  private navegadores: { hora: number; lista: Promise<NavegadorLimpieza[] | null> } | null = null;

  /** Confirmador nativo (lo fija el proceso principal). Sin él, `limpiar` no borra nada. */
  private confirmador: ConfirmadorLimpieza | null = null;

  constructor(private readonly d: DepsLimpiezaDisco) {}

  /** El proceso principal registra aquí el diálogo nativo que pide el «sí» antes de borrar. */
  fijarConfirmador(fn: ConfirmadorLimpieza): void {
    this.confirmador = fn;
  }

  private aislado(): boolean {
    return this.d.aislado?.() ?? false;
  }

  private ahora(): number {
    return (this.d.ahora ?? Date.now)();
  }

  private reloj(): number {
    return (this.d.reloj ?? Date.now)();
  }

  private limites(): LimitesRecorrido {
    return { ...LIMITES_RECORRIDO, ...this.d.limites };
  }

  private presupuesto(ms: number): Presupuesto {
    const reloj = (): number => this.reloj();
    return { entradas: this.limites().entradasPorCategoria, hasta: reloj() + ms, reloj };
  }

  /** Corta el análisis o la limpieza en curso (si la hay). */
  cancelar(): void {
    this.control?.abort();
  }

  private validarCategorias(categorias: readonly string[]): CategoriaLimpieza[] {
    const res: CategoriaLimpieza[] = [];
    for (const c of categorias) {
      if (!(CATEGORIAS_LIMPIEZA as readonly string[]).includes(c)) {
        throw new ErrorWolf('disco.categoria_invalida', 'Esa categoría de limpieza no existe.');
      }
      if (!res.includes(c as CategoriaLimpieza)) res.push(c as CategoriaLimpieza);
    }
    return res;
  }

  private async vetos(): Promise<string[]> {
    const lista = [...VETADAS_FIJAS, ...(await this.d.rutasVetadas())];
    const res = new Set<string>();
    for (const v of lista) {
      if (v === '') continue;
      res.add(normalizar(v));
      res.add(normalizar(await realpath(v).catch(() => v)));
    }
    return [...res];
  }

  /** La ruta está vetada, dentro de algo vetado o contiene algo vetado. */
  private vetada(ruta: string, vetos: readonly string[]): boolean {
    return (
      esAjeno(ruta) ||
      tocaProyectos(ruta) ||
      vetos.some((v) => dentroDe(v, ruta) || dentroDe(ruta, v))
    );
  }

  private async rutasDe(categoria: CategoriaLimpieza): Promise<RutasCategoriaLimpieza | null> {
    this.rutasEjecucion ??= this.d.plataforma.rutasLimpieza(this.d.carpetaDatos());
    const todas = await this.rutasEjecucion;
    return todas.find((c) => c.categoria === categoria) ?? null;
  }

  /**
   * Ruta real de `r` si ni ella ni su padre son un enlace o una unión: la real de `r` tiene que
   * ser la real de su padre más su nombre, y lo mismo el padre con el abuelo. Se compara con el
   * padre ya resuelto para que un nombre corto 8.3 (`RUNNER~1`) o `/var` → `/private/var` más
   * arriba no rechace una raíz legítima. null si no cuadra.
   */
  /**
   * Ruta real de `r` comprobada desde su ancla (la más honda de `anclas` que la contiene): cada
   * tramo desde el ancla hacia abajo es una carpeta de verdad (`lstat`, sin enlaces ni uniones) y
   * la ruta real de `r` es la real del ancla más la ruta relativa esperada. Lo que hay por encima
   * del ancla (`/var` → `/private/var` en macOS, nombres cortos 8.3) no cuenta. null si `r` no
   * cuelga de ningún ancla o algo no cuadra.
   */
  private async realDesdeAncla(r: string, anclas: readonly string[]): Promise<string | null> {
    const ancla = anclas
      .filter((a) => a !== '' && dentroDe(a, r))
      .sort((a, b) => normalizar(b).length - normalizar(a).length)[0];
    if (ancla === undefined) return null;
    const realAncla = await realpath(ancla).catch(() => null);
    if (realAncla === null) return null;
    const relativa = path.relative(ancla, r);
    if (relativa.startsWith('..') || path.isAbsolute(relativa)) return null;
    const tramos = relativa.split(/[\\/]+/).filter((t) => t !== '');
    let actual = ancla;
    for (const t of tramos) {
      actual = path.join(actual, t);
      const st = await lstat(actual).catch(() => null);
      if (st === null || st.isSymbolicLink() || !st.isDirectory()) return null;
    }
    const real = await realpath(r).catch(() => null);
    if (real === null) return null;
    return normalizar(real) === normalizar(path.join(realAncla, ...tramos)) ? real : null;
  }

  private async realSinRedirigir(r: string): Promise<string | null> {
    const real = await realpath(r).catch(() => null);
    if (real === null) return null;
    const padre = path.dirname(r);
    if (padre === r) return real;
    const lp = await lstat(padre).catch(() => null);
    if (lp === null || lp.isSymbolicLink() || !lp.isDirectory()) return null;
    const realPadre = await realpath(padre).catch(() => null);
    if (realPadre === null) return null;
    if (normalizar(real) !== normalizar(path.join(realPadre, path.basename(r)))) return null;
    const abuelo = path.dirname(padre);
    if (abuelo !== padre) {
      const realAbuelo = await realpath(abuelo).catch(() => null);
      if (
        realAbuelo === null ||
        normalizar(realPadre) !== normalizar(path.join(realAbuelo, path.basename(padre)))
      ) {
        return null;
      }
    }
    return real;
  }

  /**
   * Comprueba cada raíz de la categoría y devuelve las reales (las que existen y no redirigen).
   * Una raíz que es un enlace, una unión o no es una carpeta se rechaza (motivo `enlace`). Si
   * alguna está vetada o contiene algo vetado, lanza `disco.ruta_vetada` (la categoría entera).
   */
  private async raicesSeguras(
    categoria: CategoriaLimpieza,
    ruta: RutasCategoriaLimpieza,
    vetos: string[],
  ): Promise<{ raices: string[]; saltados: Partial<Record<MotivoSaltoLimpieza, number>> }> {
    const vetada = (): ErrorWolf =>
      new ErrorWolf('disco.ruta_vetada', 'La categoría toca una ruta protegida; no se limpia.', {
        categoria,
      });
    const raices: string[] = [];
    const saltados: Partial<Record<MotivoSaltoLimpieza, number>> = {};
    const saltar = (m: MotivoSaltoLimpieza): void => {
      saltados[m] = (saltados[m] ?? 0) + 1;
    };
    const esCache = (r: string): boolean => CARPETAS_CACHE.has(ultimoComponente(r).toLowerCase());
    for (const r of ruta.rutas) {
      if (!path.isAbsolute(r) && !/^[A-Za-z]:[\\/]/.test(r)) throw vetada();
      if (this.vetada(r, vetos)) throw vetada();
      if (ruta.navegador !== undefined && !esCache(r)) throw vetada();
      const lr = await lstat(r).catch((e: unknown) =>
        (e as { code?: string }).code === 'ENOENT' ? ('ausente' as const) : null,
      );
      if (lr === 'ausente') continue;
      if (lr === null) {
        saltar('ilegible');
        continue;
      }
      if (lr.isSymbolicLink() || !lr.isDirectory()) {
        saltar('enlace');
        continue;
      }
      const real =
        ruta.anclas !== undefined
          ? await this.realDesdeAncla(r, ruta.anclas)
          : await this.realSinRedirigir(r);
      if (real === null) {
        saltar('enlace');
        continue;
      }
      if (this.vetada(real, vetos)) throw vetada();
      if (ruta.navegador !== undefined && !esCache(real)) {
        saltar('enlace');
        continue;
      }
      if (!raices.some((x) => normalizar(x) === normalizar(real))) raices.push(real);
    }
    return { raices, saltados };
  }

  private async bloqueo(ruta: RutasCategoriaLimpieza): Promise<BloqueoLimpieza | null> {
    if (ruta.bloqueo !== undefined) return ruta.bloqueo;
    if (ruta.navegador !== undefined && (await this.navegadorAbierto(ruta.navegador))) {
      return 'navegador-abierto';
    }
    if (ruta.requiereAdmin && !(await this.d.plataforma.esAdministrador().catch(() => false))) {
      return 'requiere-admin';
    }
    return null;
  }

  /** true si está abierto o si no se puede saber (nunca se limpia a ciegas). */
  private async navegadorAbierto(n: NavegadorLimpieza): Promise<boolean> {
    const hora = this.reloj();
    if (this.navegadores === null || hora - this.navegadores.hora > VIGENCIA_NAVEGADORES_MS) {
      this.navegadores = {
        hora,
        // null = no se pudo saber (se trata como abierto).
        lista: this.d.plataforma.navegadoresAbiertos().then(
          (l) => l,
          () => null,
        ),
      };
    }
    const lista = await this.navegadores.lista;
    return lista === null || lista.includes(n);
  }

  /** ¿El archivo cumple la regla? La edad se mide respecto a `referencia` (hora del análisis). */
  private aceptaArchivo(r: Regla, nombre: string, st: Stats, referencia: number): boolean {
    if (r.nombre && !r.nombre.test(nombre)) return false;
    if (r.edadMs === null) return true;
    const marca =
      r.edadPor === 'reciente' ? Math.max(st.mtimeMs, st.birthtimeMs || 0, st.ctimeMs) : st.mtimeMs;
    return referencia - marca > r.edadMs;
  }

  /**
   * Decide qué es una entrada de una carpeta ya comprobada: una subcarpeta real por la que bajar,
   * un archivo candidato o nada (saltada o ajena a la regla). Nunca sigue enlaces. Con `withFileTypes`
   * se evita el `lstat` de las subcarpetas y de los enlaces (el sistema ya dijo qué son: una unión
   * o un enlace simbólico sale como enlace y se salta sin tocarlo); solo los archivos (y lo que el
   * sistema no sabe clasificar) pasan por `lstat`, que da el tamaño y la fecha. Una subcarpeta
   * vetada lanza `disco.ruta_vetada`.
   */
  private async clasificar(
    dir: string,
    e: Dirent,
    regla: Regla,
    vetos: readonly string[],
    referencia: number,
    excluir: ReadonlySet<string>,
    saltar: Saltar,
  ): Promise<{ subcarpeta: string } | { archivo: Candidato } | null> {
    const completa = path.join(dir, e.name);
    if (esEnv(e.name) || esAjeno(completa)) {
      saltar('protegido');
      return null;
    }
    if (e.isSymbolicLink()) {
      saltar('enlace');
      return null;
    }
    if (e.isDirectory()) return this.subcarpeta(completa, regla, vetos);
    // Archivo o tipo desconocido: se confirma con lstat (también da tamaño y fecha). Uno que ya no
    // existe no cuenta; uno sin permiso o en uso se salta y se cuenta.
    const st = await lstat(completa).catch((err: unknown) => {
      if (codigoDe(err) !== 'ENOENT') saltar('ilegible');
      return null;
    });
    if (st === null) return null;
    if (st.isSymbolicLink()) {
      saltar('enlace');
      return null;
    }
    if (st.isDirectory()) {
      // El sistema no supo decir que era una carpeta: se comprueba que su ruta real es la esperada.
      if (!regla.recursiva) return null;
      const real = await realpath(completa).catch(() => null);
      if (real === null || normalizar(real) !== normalizar(completa)) {
        saltar('enlace');
        return null;
      }
      return this.subcarpeta(real, regla, vetos);
    }
    if (st.isFile()) {
      if (excluir.has(normalizar(completa))) return null;
      if (!this.aceptaArchivo(regla, e.name, st, referencia)) return null;
      return { archivo: { ruta: completa, bytes: st.size } };
    }
    saltar('enlace');
    return null;
  }

  private subcarpeta(
    ruta: string,
    regla: Regla,
    vetos: readonly string[],
  ): { subcarpeta: string } | null {
    if (!regla.recursiva) return null;
    if (this.vetada(ruta, vetos)) {
      throw new ErrorWolf('disco.ruta_vetada', 'La categoría toca una ruta protegida.', {
        categoria: 'desconocida',
      });
    }
    return { subcarpeta: ruta };
  }

  /**
   * Recorre una raíz real sin seguir enlaces, carpeta a carpeta: por cada una llama a
   * `porCarpeta` con sus archivos que pasan la regla ANTES de bajar a las subcarpetas, así que
   * la limpieza borra a medida que recorre (no hay una lista vieja de todo el árbol). Si
   * `porCarpeta` devuelve false, se para. Una subcarpeta vetada lanza `disco.ruta_vetada`.
   * `excluir`: rutas (normalizadas) que nunca se listan (el registro de esta ejecución).
   * Es secuencial y en orden: la limpieza depende de ese orden.
   */
  private async recorrer(
    raiz: string,
    regla: Regla,
    vetos: string[],
    referencia: number,
    excluir: ReadonlySet<string>,
    senal: AbortSignal,
    saltar: Saltar,
    presupuesto: Presupuesto,
    porCarpeta: (dir: string, archivos: Candidato[]) => Promise<boolean>,
  ): Promise<void> {
    const pila = [raiz];
    while (pila.length > 0) {
      if (senal.aborted) throw new Cancelada();
      const dir = pila.pop()!;
      // La lista se completa antes de borrar nada de la carpeta (no se borra lo que se está leyendo).
      const entradas: Dirent[] = [];
      gastar(presupuesto, 1);
      try {
        for await (const lote of leerPorLotes(dir)) {
          if (senal.aborted) throw new Cancelada();
          gastar(presupuesto, lote.length);
          for (const e of lote) entradas.push(e);
        }
      } catch (err) {
        if (err instanceof Cancelada || err instanceof Corte) throw err;
        if (codigoDe(err) !== 'ENOENT') saltar('ilegible');
        continue;
      }
      const archivos: Candidato[] = [];
      const subcarpetas: string[] = [];
      for (const [i, e] of entradas.entries()) {
        // Clasificar carpetas no toca el disco: sin esta pausa, cientos de miles seguidas
        // dejarían la ventana sin responder.
        if (i > 0 && i % LOTE_LECTURA === 0) {
          await cederTurno();
          if (senal.aborted) throw new Cancelada();
          gastar(presupuesto, 0);
        }
        const c = await this.clasificar(dir, e, regla, vetos, referencia, excluir, saltar);
        if (c === null) continue;
        if ('subcarpeta' in c) subcarpetas.push(c.subcarpeta);
        else archivos.push(c.archivo);
      }
      if (!(await porCarpeta(dir, archivos))) return;
      for (let i = subcarpetas.length - 1; i >= 0; i--) pila.push(subcarpetas[i]!);
    }
  }

  /**
   * Igual que `recorrer` pero para MEDIR (el análisis, que no borra): lee varias carpetas a la vez
   * (`concurrencia.carpetas`) y, dentro de cada una, lee y clasifica sus entradas por lotes
   * (`concurrencia.entradas`); `porCarpeta` llega una vez por lote leído. El orden no importa: solo cuentan los totales, y `porCarpeta` se
   * ejecuta de una en una (JavaScript no la interrumpe), así que el tope de archivos se respeta
   * exacto. Las mismas comprobaciones de seguridad que `recorrer` (mismo `clasificar`).
   */
  private async recorrerParaMedir(
    raiz: string,
    regla: Regla,
    vetos: string[],
    referencia: number,
    senal: AbortSignal,
    saltar: Saltar,
    concurrencia: ConcurrenciaAnalisis,
    presupuesto: Presupuesto,
    porCarpeta: (dir: string, archivos: Candidato[]) => Promise<boolean>,
  ): Promise<void> {
    const pendientes = [raiz];
    const vacio: ReadonlySet<string> = new Set();
    let activas = 0;
    let parar = false;
    let fallo: unknown = null;

    let lanzar = (): void => undefined;

    const clasificarLote = async (dir: string, entradas: readonly Dirent[]): Promise<void> => {
      const archivos: Candidato[] = [];
      const subcarpetas: string[] = [];
      for (let i = 0; i < entradas.length; i += concurrencia.entradas) {
        if (senal.aborted) throw new Cancelada();
        // Una sola carpeta con cientos de miles de entradas también respeta el tope de tiempo.
        gastar(presupuesto, 0);
        const lote = entradas.slice(i, i + concurrencia.entradas);
        const clasificadas = await Promise.all(
          lote.map((e) => this.clasificar(dir, e, regla, vetos, referencia, vacio, saltar)),
        );
        for (const c of clasificadas) {
          if (c === null) continue;
          if ('subcarpeta' in c) subcarpetas.push(c.subcarpeta);
          else archivos.push(c.archivo);
        }
      }
      if (!(await porCarpeta(dir, archivos))) {
        parar = true;
        return;
      }
      // Sin `push(...subcarpetas)`: con decenas de miles de subcarpetas (un %TEMP% real) el
      // spread agota la pila («Maximum call stack size exceeded») y el análisis entero fallaba.
      for (const s of subcarpetas) pendientes.push(s);
      // Las subcarpetas de un lote se van leyendo mientras llega el siguiente.
      lanzar();
    };

    const procesar = async (dir: string): Promise<void> => {
      if (senal.aborted) throw new Cancelada();
      gastar(presupuesto, 1);
      const lotes = leerPorLotes(dir);
      try {
        for (;;) {
          let n: IteratorResult<Dirent[]>;
          try {
            n = await lotes.next();
          } catch (err) {
            if (codigoDe(err) !== 'ENOENT') saltar('ilegible');
            return;
          }
          if (n.done === true || parar || fallo !== null) return;
          if (senal.aborted) throw new Cancelada();
          gastar(presupuesto, n.value.length);
          await clasificarLote(dir, n.value);
        }
      } finally {
        // Cierra la carpeta si se sale a mitad (tope, cancelar o un fallo).
        await lotes.return(undefined).catch(() => undefined);
      }
    };

    await new Promise<void>((resolver, rechazar) => {
      lanzar = (): void => {
        while (
          activas < concurrencia.carpetas &&
          pendientes.length > 0 &&
          !parar &&
          fallo === null
        ) {
          const dir = pendientes.pop()!;
          activas++;
          procesar(dir).then(
            () => {
              activas--;
              lanzar();
            },
            (e: unknown) => {
              fallo ??= e;
              activas--;
              lanzar();
            },
          );
        }
        if (activas === 0) {
          if (fallo !== null) rechazar(fallo);
          else resolver();
        }
      };
      lanzar();
    });
  }

  private entrar(): AbortSignal {
    if (this.ocupada) {
      throw new ErrorWolf('disco.ocupada', 'Ya hay una limpieza o un análisis en curso.');
    }
    this.ocupada = true;
    this.control = new AbortController();
    // Cada ejecución lee de nuevo las rutas y los navegadores abiertos.
    this.rutasEjecucion = null;
    this.navegadores = null;
    return this.control.signal;
  }

  private salir(): void {
    this.ocupada = false;
    this.control = null;
    this.rutasEjecucion = null;
    this.navegadores = null;
  }

  /** Paralelismo efectivo del análisis (mínimo 1 en cada eje). */
  private concurrencia(): ConcurrenciaAnalisis {
    const c = { ...CONCURRENCIA_ANALISIS, ...this.d.concurrencia };
    return {
      categorias: Math.max(1, Math.floor(c.categorias)),
      carpetas: Math.max(1, Math.floor(c.carpetas)),
      entradas: Math.max(1, Math.floor(c.entradas)),
    };
  }

  /**
   * Lista qué se limpiaría y cuánto pesa. Solo lee: no borra ni cambia nada. Las categorías se
   * analizan a la vez (con un tope) y cada una se avisa al terminar (`avanceAnalisis`); el
   * resultado conserva el orden pedido. `breve` baja el tope de tiempo de cada categoría: lo
   * contado hasta ahí vale (`truncado`), en vez de perderse al cancelar.
   */
  async analizar(
    categorias: readonly string[] = [],
    opciones: { breve?: boolean } = {},
  ): Promise<ResumenCategoria[]> {
    const pedidas = this.validarCategorias(
      categorias.length === 0 ? CATEGORIAS_LIMPIEZA : categorias,
    );
    const senal = this.entrar();
    try {
      const vetos = await this.vetos();
      const conc = this.concurrencia();
      const res: (ResumenCategoria | undefined)[] = new Array<ResumenCategoria | undefined>(
        pedidas.length,
      );
      let siguiente = 0;
      let hechas = 0;
      let fallo: unknown = null;
      // Avance de una categoría que sigue en curso: a prueba de fallos y sin frenar el análisis.
      const parcial = (resumen: ResumenCategoria): void => {
        if (senal.aborted) return;
        try {
          this.d.avanceAnalisis?.({ resumen, hechas, total: pedidas.length, enCurso: true });
        } catch {
          // Solo informativo.
        }
      };
      const trabajador = async (): Promise<void> => {
        while (fallo === null && !senal.aborted) {
          const i = siguiente++;
          if (i >= pedidas.length) return;
          let resumen: ResumenCategoria | null;
          try {
            resumen = await this.analizarCategoria(
              pedidas[i]!,
              vetos,
              senal,
              conc,
              opciones.breve === true,
              parcial,
            );
          } catch (e) {
            fallo ??= e;
            return;
          }
          if (resumen === null) return; // cancelado a mitad de esta categoría
          res[i] = resumen;
          hechas++;
          try {
            this.d.avanceAnalisis?.({ resumen, hechas, total: pedidas.length });
          } catch {
            // Un fallo al avisar a la pantalla no afecta al análisis.
          }
        }
      };
      await Promise.all(
        Array.from({ length: Math.min(conc.categorias, pedidas.length) }, () => trabajador()),
      );
      if (fallo !== null) throw fallo;
      return res.filter((r): r is ResumenCategoria => r !== undefined);
    } finally {
      this.salir();
    }
  }

  /** null si se canceló a mitad de la categoría (no se anota como analizada). */
  private async analizarCategoria(
    categoria: CategoriaLimpieza,
    vetos: string[],
    senal: AbortSignal,
    conc: ConcurrenciaAnalisis,
    breve: boolean,
    parcial: (r: ResumenCategoria) => void = () => undefined,
  ): Promise<ResumenCategoria | null> {
    // La Papelera es especial: no se recorre, su tamaño lo da la Shell (SHQueryRecycleBin).
    if (categoria === 'papelera') return this.resumenPapelera();
    const regla = REGLAS[categoria];
    const hora = this.ahora();
    const base: ResumenCategoria = {
      categoria,
      archivos: 0,
      bytes: 0,
      bloqueada: null,
      marcada: regla.marcada,
      borrado: regla.borrado,
      carpetas: [],
      truncado: false,
      ilegibles: 0,
    };
    const ruta = await this.rutasDe(categoria);
    if (senal.aborted) return null;
    if (ruta === null) return base;
    base.bloqueada = await this.bloqueo(ruta);
    if (senal.aborted) return null;
    let raices: string[];
    try {
      const seguras = await this.raicesSeguras(categoria, ruta, vetos);
      raices = seguras.raices;
      base.ilegibles += seguras.saltados.ilegible ?? 0;
    } catch (e) {
      if (!(e instanceof ErrorWolf)) throw e;
      base.bloqueada = 'ruta-vetada';
      return base;
    }
    // Lo que no se puede leer (sin permiso, en uso) se salta y se cuenta; no frena el análisis.
    const saltar: Saltar = (m, n = 1) => {
      if (m === 'ilegible') base.ilegibles += n;
    };
    const presupuesto = this.presupuesto(
      breve ? this.limites().msAnalisisBreve : this.limites().msAnalisisPorCategoria,
    );
    let ultimoAviso = this.reloj();
    try {
      for (const raiz of raices) {
        const carpeta: CarpetaAnalizada = { ruta: raiz, archivos: 0, bytes: 0 };
        base.carpetas.push(carpeta);
        await this.recorrerParaMedir(
          raiz,
          regla,
          vetos,
          hora,
          senal,
          saltar,
          conc,
          presupuesto,
          async (_dir, archivos) => {
            const cabe = MAX_ARCHIVOS_ANALISIS - base.archivos;
            const tomados = archivos.length > cabe ? archivos.slice(0, cabe) : archivos;
            for (const a of tomados) {
              carpeta.archivos++;
              carpeta.bytes += a.bytes;
              base.archivos++;
              base.bytes += a.bytes;
            }
            const ahora = this.reloj();
            if (ahora - ultimoAviso >= INTERVALO_AVANCE_ANALISIS_MS) {
              ultimoAviso = ahora;
              parcial({ ...base, carpetas: base.carpetas.map((c) => ({ ...c })) });
            }
            if (archivos.length > cabe) {
              base.truncado = true;
              return false;
            }
            return true;
          },
        );
        if (base.truncado) break;
      }
    } catch (e) {
      if (e instanceof Cancelada) return null;
      if (e instanceof Corte) {
        // Tope de entradas o de tiempo: vale lo contado hasta aquí, marcado como incompleto.
        base.truncado = true;
        this.analizadas.set(categoria, hora);
        this.tamanos.set(categoria, base.bytes);
        return base;
      }
      if (e instanceof ErrorWolf) {
        base.bloqueada = 'ruta-vetada';
        base.archivos = 0;
        base.bytes = 0;
        base.carpetas = [];
        return base;
      }
      throw e;
    }
    this.analizadas.set(categoria, hora);
    this.tamanos.set(categoria, base.bytes);
    return base;
  }

  /**
   * Resumen de la Papelera de reciclaje: tamaño y nº de elementos de TODAS las unidades por
   * `SHQueryRecycleBin` (nunca recorre `$Recycle.Bin`). Apagada por defecto; borrado 'definitivo'
   * (vaciarla no se puede deshacer). Si no se pudo consultar, cuenta 0 (no bloquea nada).
   */
  private async resumenPapelera(): Promise<ResumenCategoria> {
    const hora = this.ahora();
    const info = await this.d.plataforma.tamanoPapelera();
    this.analizadas.set('papelera', hora);
    this.tamanos.set('papelera', info?.bytes ?? 0);
    return {
      categoria: 'papelera',
      archivos: info?.elementos ?? 0,
      bytes: info?.bytes ?? 0,
      bloqueada: null,
      marcada: false,
      borrado: 'definitivo',
      carpetas: [],
      truncado: false,
      ilegibles: 0,
      // Solo cuando NO se pudo consultar: así el objeto es idéntico al de antes cuando sí se conoce.
      ...(info === null ? { tamanoDesconocido: true } : {}),
    };
  }

  /** Resultado "no se borró nada" (aislado, denegado o sin nada que limpiar), con los campos a cero. */
  private resultadoVacio(extra: Partial<ResultadoLimpiezaDisco>): ResultadoLimpiezaDisco {
    return {
      liberados: 0,
      enPapelera: 0,
      archivos: 0,
      saltados: 0,
      categorias: [],
      cancelado: false,
      aislado: false,
      denegado: false,
      truncado: false,
      registro: '',
      registroFallido: false,
      sinAnotar: [],
      ...extra,
    };
  }

  /**
   * Borra lo que listaría `analizar` en las categorías dadas, carpeta a carpeta. Exige
   * `confirmado === true` y que cada categoría se haya analizado hace poco; solo borra lo que ya
   * cumplía la regla de edad a la hora de ese análisis. Además, pide un «sí» NATIVO (fail-closed) y,
   * en el entorno aislado, no borra nada (solo análisis).
   */
  async limpiar(categorias: readonly string[], confirmado: true): Promise<ResultadoLimpiezaDisco> {
    if ((confirmado as unknown) !== true) {
      throw new ErrorWolf('disco.sin_confirmar', 'Falta la confirmación de la limpieza.');
    }
    const pedidas = this.validarCategorias(categorias);
    if (pedidas.length === 0) {
      throw new ErrorWolf('disco.categoria_invalida', 'No hay ninguna categoría elegida.');
    }
    const horas = new Map<CategoriaLimpieza, number>();
    for (const c of pedidas) {
      const t = this.analizadas.get(c);
      if (t === undefined || this.ahora() - t > VIGENCIA_ANALISIS_MS) {
        throw new ErrorWolf('disco.sin_analisis', 'Analiza antes de limpiar.');
      }
      horas.set(c, t);
    }
    // Entorno aislado: solo análisis, no se borra ni se vacía nada.
    if (this.aislado()) return this.resultadoVacio({ aislado: true });
    // Confirmación NATIVA fail-closed. Los tamaños los pone el NÚCLEO (del último análisis, que la
    // vigencia de arriba ya exige); la Papelera se RE-CONSULTA aquí mismo (SHQueryRecycleBin), nunca
    // se fía de números del renderer.
    const papeleraPedida = pedidas.includes('papelera');
    const infoPapelera = papeleraPedida ? await this.d.plataforma.tamanoPapelera() : null;
    // La consulta falló o agotó su tiempo: tamaño DESCONOCIDO. No se oculta la opción ni se asume 0.
    const papeleraDesconocida = papeleraPedida && infoPapelera === null;
    const elementosPapelera = infoPapelera?.elementos ?? 0;
    const bytesPapelera = infoPapelera?.bytes ?? 0;
    const tam = (c: CategoriaLimpieza): number =>
      c === 'papelera' ? bytesPapelera : (this.tamanos.get(c) ?? 0);
    // La Papelera se ofrece si tiene elementos O si no se pudo medir (desconocido): nunca se oculta
    // por un fallo de consulta. Las demás, solo si tienen algo.
    const conAlgo = pedidas.filter((c) =>
      c === 'papelera' ? elementosPapelera > 0 || papeleraDesconocida : tam(c) > 0,
    );
    // Solo se pide el «sí» si hay algo que limpiar; si no, se sigue el curso normal (que puede
    // rechazar por ruta vetada o no borrar nada), sin un diálogo vacío.
    if (conAlgo.length > 0) {
      const datosConfirmar: DatosConfirmarLimpieza = {
        categorias: conAlgo.map((c) => ({
          categoria: c,
          bytes: tam(c),
          ...(c === 'papelera' && papeleraDesconocida ? { tamanoDesconocido: true } : {}),
        })),
        totalBytes: conAlgo.reduce((s, c) => s + tam(c), 0),
        hayPapelera: papeleraPedida && (elementosPapelera > 0 || papeleraDesconocida),
      };
      if (this.confirmador === null || !(await this.confirmador(datosConfirmar))) {
        return this.resultadoVacio({ denegado: true });
      }
    }
    const senal = this.entrar();
    try {
      const vetosIniciales = await this.vetos();
      // Todo se valida ANTES de borrar nada: una categoría con rutas vetadas aborta la ejecución.
      const plan: {
        categoria: CategoriaArchivos;
        ruta: RutasCategoriaLimpieza;
        raices: string[];
        rechazadas: Partial<Record<MotivoSaltoLimpieza, number>>;
      }[] = [];
      for (const categoria of pedidas) {
        if (categoria === 'papelera') continue; // la Papelera se vacía aparte, no se recorre
        const ruta = await this.rutasDe(categoria);
        if (ruta === null) continue;
        const { raices, saltados } = await this.raicesSeguras(categoria, ruta, vetosIniciales);
        plan.push({ categoria, ruta, raices, rechazadas: saltados });
      }
      const carpetaRegistro = this.d.carpetaRegistro();
      const sello = new Date(this.ahora()).toISOString().replace(/[:.]/g, '-');
      let registro: RegistroLimpieza;
      try {
        await mkdir(carpetaRegistro, { recursive: true });
        registro = await (this.d.abrirRegistro ?? registroEnArchivo)(
          path.join(carpetaRegistro, `limpieza-${sello}.log`),
        );
      } catch (e) {
        throw new ErrorWolf(
          'disco.sin_registro',
          'No se pudo crear el registro de la limpieza; no se borró nada.',
          undefined,
          { cause: e },
        );
      }
      try {
        await registro.escribir(
          [
            `Limpieza de disco ${new Date(this.ahora()).toISOString()}`,
            `Categorias pedidas: ${plan.map((p) => p.categoria).join(', ') || '(ninguna)'}`,
            '',
            'Rutas a borrar (cada lote se anota antes de borrarlo):',
            '',
          ].join('\n'),
        );
      } catch (e) {
        await registro.cerrar().catch(() => undefined);
        throw new ErrorWolf(
          'disco.sin_registro',
          'No se pudo escribir el registro de la limpieza; no se borró nada.',
          undefined,
          { cause: e },
        );
      }
      await this.purgarRegistros(carpetaRegistro, registro.ruta);
      // Se excluye por su ruta real: el recorrido trabaja con rutas reales (en macOS, /var es
      // /private/var; en Windows, sin nombres cortos).
      const excluir = new Set([
        normalizar(registro.ruta),
        normalizar(await realpath(registro.ruta).catch(() => registro.ruta)),
      ]);
      const resultado: ResultadoLimpiezaDisco = {
        liberados: 0,
        enPapelera: 0,
        archivos: 0,
        saltados: 0,
        categorias: [],
        cancelado: false,
        aislado: false,
        denegado: false,
        truncado: false,
        registro: registro.ruta,
        registroFallido: false,
        sinAnotar: [],
      };
      // Registro ANTES de borrar: cada lote de candidatos se escribe y solo después se borra. Si
      // una escritura falla, ese lote no se borra y la limpieza se para. Pasadas las
      // `MAX_RUTAS_REGISTRO` rutas, cada lote deja una línea con la cuenta (así un fallo se sigue
      // detectando). Lo que no se pudo escribir vuelve en `sinAnotar`.
      let rutasEscritas = 0;
      let totalRutas = 0;
      const guardarSinAnotar = (lineas: readonly string[]): void => {
        for (const l of lineas) {
          if (resultado.sinAnotar.length >= MAX_SIN_ANOTAR) return;
          resultado.sinAnotar.push(l);
        }
      };
      const escribir = async (lineas: string[]): Promise<boolean> => {
        if (lineas.length === 0) return !resultado.registroFallido;
        if (resultado.registroFallido) {
          guardarSinAnotar(lineas);
          return false;
        }
        try {
          await registro.escribir(`${lineas.join('\n')}\n`);
          return true;
        } catch {
          resultado.registroFallido = true;
          guardarSinAnotar(lineas);
          return false;
        }
      };
      const anotarLote = async (lineas: string[]): Promise<boolean> => {
        const detalle = lineas.slice(0, Math.max(0, MAX_RUTAS_REGISTRO - rutasEscritas));
        const resto = lineas.length - detalle.length;
        const texto =
          resto > 0
            ? [
                ...detalle,
                `... lote de ${resto} rutas sin detalle (van ${totalRutas + lineas.length})`,
              ]
            : detalle;
        if (!(await escribir(texto))) return false;
        rutasEscritas += detalle.length;
        totalRutas += lineas.length;
        return true;
      };
      const tope = this.d.topeArchivos ?? MAX_ARCHIVOS_LIMPIEZA;
      let cortes = false;
      // Avance hacia la interfaz: espaciado en el tiempo y a prueba de fallos (nunca frena ni
      // altera la limpieza).
      let ultimoAviso = 0;
      const avisar = (categoria: CategoriaLimpieza, forzar: boolean): void => {
        if (this.d.progreso === undefined) return;
        const ahora = this.ahora();
        if (!forzar && ahora - ultimoAviso < INTERVALO_PROGRESO_LIMPIEZA_MS) return;
        ultimoAviso = ahora;
        try {
          this.d.progreso({
            archivos: resultado.archivos,
            saltados: resultado.saltados,
            bytes: resultado.liberados,
            categoria,
          });
        } catch {
          // El avance es solo informativo.
        }
      };
      try {
        for (const { categoria, ruta, raices, rechazadas } of plan) {
          if (senal.aborted) {
            resultado.cancelado = true;
            break;
          }
          if (resultado.registroFallido || resultado.truncado) break;
          const regla = REGLAS[categoria];
          const referencia = horas.get(categoria)!;
          const cat: ResultadoCategoriaLimpieza = {
            categoria,
            archivos: 0,
            bytes: 0,
            saltados: 0,
            motivos: {},
            bloqueada: await this.bloqueo(ruta),
            cortada: false,
          };
          // Tope de entradas y de tiempo de ESTA categoría (las demás tienen el suyo).
          const presupuesto = this.presupuesto(this.limites().msLimpiezaPorCategoria);
          resultado.categorias.push(cat);
          const saltar: Saltar = (m, n = 1) => {
            cat.motivos[m] = (cat.motivos[m] ?? 0) + n;
            cat.saltados += n;
            resultado.saltados += n;
          };
          if (cat.bloqueada === null) {
            for (const [m, n] of Object.entries(rechazadas)) saltar(m as MotivoSaltoLimpieza, n);
            // Los vetos se vuelven a leer por categoría: un sitio pudo registrarse mientras tanto.
            const vetos = await this.vetos();
            try {
              for (const raiz of raices) {
                if (resultado.archivos >= tope) {
                  resultado.truncado = true;
                  break;
                }
                // El navegador pudo abrirse mientras tanto: se vuelve a comprobar en cada raíz.
                if (ruta.navegador !== undefined && (await this.navegadorAbierto(ruta.navegador))) {
                  cat.bloqueada = 'navegador-abierto';
                  break;
                }
                const tocadas = new Set<string>();
                try {
                  await this.recorrer(
                    raiz,
                    regla,
                    vetos,
                    referencia,
                    excluir,
                    senal,
                    saltar,
                    presupuesto,
                    async (_dir, archivos) => {
                      // Recorrer carpetas sin nada que borrar también es avance (espaciado).
                      avisar(categoria, false);
                      for (let i = 0; i < archivos.length;) {
                        if (senal.aborted) {
                          resultado.cancelado = true;
                          return false;
                        }
                        // El tope de tiempo se mira entre lotes: un lote anotado se termina.
                        gastar(presupuesto, 0);
                        const cabe = tope - resultado.archivos;
                        if (cabe <= 0) {
                          resultado.truncado = true;
                          return false;
                        }
                        const lote = archivos.slice(i, i + Math.min(LOTE_REGISTRO, cabe));
                        i += lote.length;
                        const anotado = await anotarLote(
                          lote.map((f) =>
                            regla.borrado === 'papelera' ? `${f.ruta}  (papelera)` : f.ruta,
                          ),
                        );
                        if (!anotado) return false;
                        for (const f of lote) {
                          if (senal.aborted) {
                            resultado.cancelado = true;
                            return false;
                          }
                          const r = await this.borrarUno(f.ruta, raiz, regla, vetos, referencia);
                          if (r.estado === 'saltado') {
                            saltar(r.motivo);
                            avisar(categoria, false);
                            continue;
                          }
                          if (r.estado === 'ausente') continue;
                          cat.archivos++;
                          cat.bytes += r.bytes;
                          resultado.archivos++;
                          resultado.liberados += r.bytes;
                          if (r.estado === 'papelera') resultado.enPapelera += r.bytes;
                          avisar(categoria, false);
                          if (regla.carpetasVacias) {
                            for (
                              let p = path.dirname(f.ruta);
                              dentroDe(raiz, p) && normalizar(p) !== normalizar(raiz);
                              p = path.dirname(p)
                            ) {
                              tocadas.add(p);
                            }
                          }
                        }
                      }
                      return true;
                    },
                  );
                } finally {
                  // Con el registro roto no se quita nada más (ni carpetas vacías).
                  if (regla.carpetasVacias && !resultado.registroFallido) {
                    const quitadas = await this.quitarVacias(tocadas, raiz, vetos);
                    const detalle = quitadas.slice(0, MAX_CARPETAS_REGISTRO);
                    await escribir([
                      ...detalle.map((d) => `carpeta vacia quitada: ${d}`),
                      ...(quitadas.length > detalle.length
                        ? [`... y ${quitadas.length - detalle.length} carpetas vacias mas`]
                        : []),
                    ]);
                  }
                }
                if (resultado.cancelado || resultado.truncado || resultado.registroFallido) break;
              }
            } catch (err) {
              if (err instanceof Cancelada) {
                resultado.cancelado = true;
              } else if (err instanceof Corte) {
                // Tope de entradas o de tiempo de esta categoría: el resto queda para otra vez y
                // se sigue con las demás categorías.
                cat.cortada = true;
                cortes = true;
              } else if (err instanceof ErrorWolf) {
                // Una ruta vetada a mitad: esta categoría se para y se sigue con las demás.
                cat.bloqueada = 'ruta-vetada';
              } else {
                throw err;
              }
            }
          }
          await escribir([this.lineaCategoria(cat)]);
          avisar(categoria, true);
          if (resultado.cancelado) break;
        }
        if (cortes) resultado.truncado = true;
        // Papelera de reciclaje (categoría especial): una sola llamada de Shell, al final, solo si se
        // pidió, no se canceló y el registro sigue bien. Con 0 elementos no se vacía, SALVO si su
        // tamaño quedó desconocido (consulta fallida): se intenta igual, que vaciar una papelera ya
        // vacía es un éxito y así nunca se omite la opción por un fallo de consulta.
        if (papeleraPedida && !resultado.cancelado && !resultado.registroFallido) {
          const elementos = elementosPapelera;
          const bytes = bytesPapelera;
          const cat: ResultadoCategoriaLimpieza = {
            categoria: 'papelera',
            archivos: 0,
            bytes: 0,
            saltados: 0,
            motivos: {},
            bloqueada: null,
            cortada: false,
          };
          if (elementos > 0 || papeleraDesconocida) {
            await escribir([
              papeleraDesconocida
                ? 'Papelera de reciclaje: vaciar (tamaño desconocido)'
                : `Papelera de reciclaje: vaciar (${elementos} elementos, ${bytes} bytes)`,
            ]);
            if (await this.d.plataforma.vaciarPapelera()) {
              cat.archivos = elementos;
              cat.bytes = bytes;
              resultado.archivos += elementos;
              resultado.liberados += bytes; // se libera de verdad: NO cuenta como enPapelera
            } else {
              cat.saltados = elementos;
              cat.motivos.error = elementos;
              resultado.saltados += elementos;
              await escribir(['Papelera de reciclaje: no se pudo vaciar']);
            }
          }
          resultado.categorias.push(cat);
          avisar('papelera', true);
        }
      } finally {
        const resumen = [
          '',
          `Archivos: ${resultado.archivos}`,
          `Bytes: ${resultado.liberados} (a la papelera: ${resultado.enPapelera})`,
          `Saltados: ${resultado.saltados}`,
          `Cancelada: ${resultado.cancelado ? 'si' : 'no'}`,
          `Tope de archivos alcanzado: ${resultado.truncado ? 'si' : 'no'}`,
          `Rutas en el registro: ${rutasEscritas} de ${totalRutas}`,
          ...(totalRutas > rutasEscritas
            ? [`... y ${totalRutas - rutasEscritas} mas (solo el total)`]
            : []),
          '',
        ];
        await escribir(resumen);
        try {
          await registro.cerrar();
        } catch {
          resultado.registroFallido = true;
        }
      }
      return resultado;
    } finally {
      this.salir();
    }
  }

  private lineaCategoria(c: ResultadoCategoriaLimpieza): string {
    const motivos = Object.entries(c.motivos)
      .map(([m, n]) => `${m}=${n}`)
      .join(' ');
    return `  ${c.categoria}: ${c.archivos} archivos, ${c.bytes} bytes, ${c.saltados} saltados${motivos ? ` (${motivos})` : ''}${c.bloqueada ? `, bloqueada: ${c.bloqueada}` : ''}${c.cortada ? ', cortada por tope de entradas o de tiempo' : ''}`;
  }

  /**
   * La carpeta que contiene `ruta` sigue siendo la que se recorrió: su ruta real es ella misma
   * (ninguna carpeta intermedia se cambió por un enlace o una unión) y está dentro de la raíz.
   */
  private async carpetaIntacta(ruta: string, raiz: string): Promise<boolean> {
    const dir = path.dirname(ruta);
    const real = await realpath(dir).catch(() => null);
    return real !== null && normalizar(real) === normalizar(dir) && dentroDe(raiz, real);
  }

  private async borrarUno(
    ruta: string,
    raiz: string,
    regla: Regla,
    vetos: string[],
    referencia: number,
  ): Promise<
    | { estado: 'borrado' | 'papelera'; bytes: number }
    | { estado: 'ausente' }
    | { estado: 'saltado'; motivo: MotivoSaltoLimpieza }
  > {
    // Otra vez, justo antes: dentro de la raíz, no vetado y el mismo tipo de archivo.
    if (!dentroDe(raiz, ruta) || normalizar(ruta) === normalizar(raiz)) {
      return { estado: 'saltado', motivo: 'protegido' };
    }
    const nombre = path.basename(ruta);
    if (esEnv(nombre) || this.vetada(ruta, vetos)) {
      return { estado: 'saltado', motivo: 'protegido' };
    }
    await this.d.antesDeBorrar?.(ruta);
    // La carpeta del archivo no puede haberse cambiado por una unión desde que se recorrió.
    // Queda una carrera residual entre esta comprobación y el `unlink`: Node no tiene `openat`
    // ni `unlinkat` relativos a un descriptor de carpeta, así que no se puede borrar "dentro de
    // la carpeta ya comprobada". La ventana es de microsegundos y exige reemplazar una carpeta
    // del usuario a propósito justo entonces.
    if (!(await this.carpetaIntacta(ruta, raiz))) return { estado: 'saltado', motivo: 'enlace' };
    const st = await lstat(ruta).catch((e: unknown) =>
      (e as { code?: string }).code === 'ENOENT' ? 'ausente' : null,
    );
    if (st === 'ausente') return { estado: 'ausente' };
    if (st === null) return { estado: 'saltado', motivo: 'ilegible' };
    if (st.isSymbolicLink() || !st.isFile()) return { estado: 'saltado', motivo: 'enlace' };
    if (!this.aceptaArchivo(regla, nombre, st, referencia)) {
      return { estado: 'saltado', motivo: 'cambio' };
    }
    if (regla.borrado === 'papelera') {
      const ok = await this.d.plataforma.aPapelera(ruta);
      return ok
        ? { estado: 'papelera', bytes: st.size }
        : { estado: 'saltado', motivo: 'sin-papelera' };
    }
    try {
      await (this.d.borrar ?? unlink)(ruta);
      return { estado: 'borrado', bytes: st.size };
    } catch (e) {
      const codigo = (e as { code?: string }).code ?? '';
      if (codigo === 'ENOENT') return { estado: 'ausente' };
      return { estado: 'saltado', motivo: MOTIVOS_EN_USO.has(codigo) ? 'en-uso' : 'error' };
    }
  }

  /** Quita carpetas vacías (de la más honda a la más alta); `rmdir` no borra las que tienen algo. */
  private async quitarVacias(
    tocadas: Set<string>,
    raiz: string,
    vetos: string[],
  ): Promise<string[]> {
    const quitadas: string[] = [];
    const orden = [...tocadas].sort((a, b) => b.length - a.length);
    for (const dir of orden) {
      if (!dentroDe(raiz, dir) || normalizar(dir) === normalizar(raiz)) continue;
      if (this.vetada(dir, vetos)) continue;
      const st = await lstat(dir).catch(() => null);
      if (st === null || st.isSymbolicLink() || !st.isDirectory()) continue;
      // Ni la carpeta ni ninguna de las que la contienen se cambió por una unión (misma carrera
      // residual que en `borrarUno`).
      const real = await realpath(dir).catch(() => null);
      if (real === null || normalizar(real) !== normalizar(dir)) continue;
      if (!(await this.carpetaIntacta(dir, raiz))) continue;
      if (
        await rmdir(dir).then(
          () => true,
          () => false,
        )
      )
        quitadas.push(dir);
    }
    return quitadas;
  }

  /** Borra los registros de limpieza de más de 90 días (nunca el que se acaba de abrir). */
  private async purgarRegistros(carpeta: string, actual: string): Promise<void> {
    let nombres: string[];
    try {
      nombres = await readdir(carpeta);
    } catch {
      return;
    }
    for (const n of nombres) {
      if (!/^limpieza-.*\.log$/i.test(n)) continue;
      const r = path.join(carpeta, n);
      if (normalizar(r) === normalizar(actual)) continue;
      const st = await lstat(r).catch(() => null);
      if (st === null || st.isSymbolicLink() || !st.isFile()) continue;
      if (this.ahora() - st.mtimeMs <= EDAD_PURGA_REGISTROS_LIMPIEZA_MS) continue;
      await unlink(r).catch(() => undefined);
    }
  }
}
