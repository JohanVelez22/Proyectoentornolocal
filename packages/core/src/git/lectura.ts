/**
 * Lectura del repositorio de un proyecto (P5): diagrama de ramas, cambios del árbol de trabajo y
 * commits entrantes. Solo funciones puras que interpretan la salida de git; las órdenes (siempre
 * de solo lectura, sin shell) las corre `Git`.
 */

/** Separadores de campo y de registro del formato de `git log` (no aparecen en un asunto). */
export const SEP_CAMPO = '\x1f';
export const SEP_REGISTRO = '\x1e';

/** `--format` de `git log` que entiende `interpretarLog`. */
export const FORMATO_LOG = `%H%x1f%P%x1f%an%x1f%aI%x1f%D%x1f%s%x1e`;

/** Máximo de commits del diagrama (los más recientes). */
export const MAX_COMMITS_GRAFO = 300;
/** Máximo de commits entrantes que se muestran antes de traer cambios. */
export const MAX_ENTRANTES = 50;
/** Máximo de archivos en la lista de cambios. */
export const MAX_CAMBIOS = 2000;
/** Máximo de caracteres de un diff que se manda a la ventana. */
export const MAX_DIFF = 200_000;
/** Un archivo sin seguir más grande que esto no se muestra entero. */
export const MAX_ARCHIVO_DIFF = 512 * 1024;

export type TipoRef = 'head' | 'local' | 'remota' | 'etiqueta';

export interface RefCommit {
  tipo: TipoRef;
  nombre: string;
}

export interface CommitGrafo {
  /** Hash completo. */
  id: string;
  /** Primeros 7 caracteres. */
  corto: string;
  padres: string[];
  autor: string;
  /** Fecha ISO del autor. */
  fecha: string;
  asunto: string;
  refs: RefCommit[];
}

export interface RamaLocal {
  nombre: string;
  actual: boolean;
  /** Rama remota que sigue (`origin/main`); null si no sigue ninguna. */
  upstream: string | null;
  adelante: number;
  atras: number;
  /** La rama remota que seguía ya no existe. */
  desaparecida: boolean;
}

export interface GrafoRepositorio {
  commits: CommitGrafo[];
  ramas: RamaLocal[];
  /**
   * Ramas que solo están en el remoto (todavía sin copia local), por nombre corto (`origin/x`).
   * Se puede cambiar a ellas: git crea la rama local que la sigue.
   */
  ramasRemotas: string[];
  /** Hash de HEAD; null en un repositorio sin commits. */
  cabeza: string | null;
  /** Rama actual; null con el HEAD suelto o sin commits. */
  ramaActual: string | null;
  /** Hay más commits que los que se muestran. */
  truncado: boolean;
}

export type ZonaCambio = 'preparado' | 'sinPreparar' | 'sinSeguir' | 'conflicto';

/** Letra de estado de git: añadido, modificado, borrado, renombrado, copiado, tipo, sin seguir, conflicto. */
export type EstadoCambio = 'A' | 'M' | 'D' | 'R' | 'C' | 'T' | '?' | 'U';

export interface CambioArchivo {
  ruta: string;
  /** Ruta anterior de un renombrado o copiado. */
  origen?: string;
  zona: ZonaCambio;
  estado: EstadoCambio;
}

export interface CambiosRepositorio {
  rama: string | null;
  cambios: CambioArchivo[];
  truncado: boolean;
}

export interface DiffArchivo {
  ruta: string;
  zona: ZonaCambio;
  /** Diff unificado (secretos enmascarados); '' si es binario o sensible. */
  diff: string;
  binario: boolean;
  /** Archivo con credenciales (`.env`, claves…): su contenido no se muestra. */
  sensible: boolean;
  truncado: boolean;
}

export interface CommitResumen {
  id: string;
  corto: string;
  autor: string;
  fecha: string;
  asunto: string;
}

export type EstadoPrevia =
  'al_dia' | 'avance' | 'divergida' | 'cambios_locales' | 'sin_upstream' | 'sin_rama';

/** Lo que traería «Actualizar desde el repositorio», antes de tocar nada. */
export interface PreviaTraer {
  estado: EstadoPrevia;
  rama: string | null;
  upstream: string | null;
  /** Commits del remoto que aún no están en la rama (los más nuevos primero). */
  entrantes: CommitResumen[];
  /** Total de commits entrantes (puede ser mayor que `entrantes.length`). */
  atras: number;
  /** Commits locales que el remoto no tiene. */
  adelante: number;
  /** Archivos seguidos con cambios sin guardar. */
  cambiosLocales: number;
  /** Hash del remoto que se revisó: «Traer» avanza exactamente hasta él. */
  destino: string | null;
}

const HASH = /^[0-9a-f]{40}(?:[0-9a-f]{24})?$/;
export const esHash = (h: string): boolean => HASH.test(h);

/** Interpreta las decoraciones de `%D` (`HEAD -> main, origin/main, tag: v1`). */
export function interpretarRefs(d: string, remotos: readonly string[] = ['origin']): RefCommit[] {
  const refs: RefCommit[] = [];
  for (const crudo of d.split(',')) {
    const r = crudo.trim();
    if (!r) continue;
    if (r === 'HEAD') {
      refs.push({ tipo: 'head', nombre: 'HEAD' });
    } else if (r.startsWith('HEAD -> ')) {
      refs.push({ tipo: 'head', nombre: 'HEAD' });
      refs.push({ tipo: 'local', nombre: r.slice('HEAD -> '.length) });
    } else if (r.startsWith('tag: ')) {
      refs.push({ tipo: 'etiqueta', nombre: r.slice('tag: '.length) });
    } else if (r.endsWith('/HEAD')) {
      // origin/HEAD apunta a la rama por defecto del remoto: no aporta al diagrama.
      continue;
    } else if (remotos.some((x) => r.startsWith(`${x}/`))) {
      refs.push({ tipo: 'remota', nombre: r });
    } else {
      refs.push({ tipo: 'local', nombre: r });
    }
  }
  return refs;
}

/** Interpreta la salida de `git log --format=FORMATO_LOG`. */
export function interpretarLog(salida: string, remotos?: readonly string[]): CommitGrafo[] {
  const res: CommitGrafo[] = [];
  for (const reg of salida.split(SEP_REGISTRO)) {
    const limpio = reg.replace(/^\r?\n/, '');
    if (!limpio.trim()) continue;
    const [id, padres, autor, fecha, deco, ...asunto] = limpio.split(SEP_CAMPO);
    if (!id || !esHash(id)) continue;
    res.push({
      id,
      corto: id.slice(0, 7),
      padres: (padres ?? '').split(' ').filter(esHash),
      autor: autor ?? '',
      fecha: fecha ?? '',
      asunto: asunto.join(SEP_CAMPO).replace(/\r?\n$/, ''),
      refs: interpretarRefs(deco ?? '', remotos),
    });
  }
  return res;
}

/**
 * Interpreta `git for-each-ref --format=%(refname:short)%1f%(HEAD)%1f%(upstream:short)%1f%(upstream:track,nobracket) refs/heads`.
 */
export function interpretarRamas(salida: string): RamaLocal[] {
  const res: RamaLocal[] = [];
  for (const l of salida.split(/\r?\n/)) {
    if (!l.trim()) continue;
    const [nombre, cabeza, upstream, track] = l.split(SEP_CAMPO);
    if (!nombre) continue;
    const t = track ?? '';
    const ad = /ahead (\d+)/.exec(t);
    const at = /behind (\d+)/.exec(t);
    res.push({
      nombre,
      actual: cabeza === '*',
      upstream: upstream ? upstream : null,
      adelante: ad ? Number(ad[1]) : 0,
      atras: at ? Number(at[1]) : 0,
      desaparecida: t.includes('gone'),
    });
  }
  return res;
}

/**
 * Interpreta `git for-each-ref --format=%(refname:short) refs/remotes` y deja solo las ramas que
 * aún no tienen una local del mismo nombre: a esas se puede cambiar (git crea la rama local que
 * las sigue). Se descarta el puntero `origin/HEAD`.
 */
export function interpretarRamasRemotas(salida: string, locales: Iterable<string>): string[] {
  const hayLocal = new Set(locales);
  const vistas = new Set<string>();
  const res: string[] = [];
  for (const l of salida.split(/\r?\n/)) {
    const nombre = l.trim();
    if (!nombre || !nombre.includes('/') || nombre.endsWith('/HEAD') || nombre.includes(' -> '))
      continue;
    const corta = nombre.slice(nombre.indexOf('/') + 1);
    if (!corta || hayLocal.has(corta) || vistas.has(nombre)) continue;
    vistas.add(nombre);
    res.push(nombre);
  }
  return res;
}

const LETRAS = new Set(['A', 'M', 'D', 'R', 'C', 'T', 'U']);
const letra = (c: string | undefined): EstadoCambio | null =>
  c && LETRAS.has(c) ? (c as EstadoCambio) : null;

/**
 * Interpreta `git status --porcelain=v2 -z --branch --untracked-files=all`. Un archivo con cambios
 * preparados y sin preparar aparece dos veces (una por zona).
 */
export function interpretarStatusZ(salida: string): CambiosRepositorio {
  const cambios: CambioArchivo[] = [];
  let rama: string | null = null;
  const regs = salida.split('\0');
  for (let i = 0; i < regs.length; i++) {
    const r = regs[i]!;
    if (!r) continue;
    if (r.startsWith('# branch.head ')) {
      const h = r.slice('# branch.head '.length).trim();
      rama = h === '(detached)' || h === '(initial)' ? null : h;
      continue;
    }
    if (r.startsWith('#')) continue;
    if (r.startsWith('? ')) {
      cambios.push({ ruta: r.slice(2), zona: 'sinSeguir', estado: '?' });
      continue;
    }
    if (r.startsWith('u ')) {
      // u XY sub m1 m2 m3 mW h1 h2 h3 ruta
      const partes = r.split(' ');
      cambios.push({ ruta: partes.slice(10).join(' '), zona: 'conflicto', estado: 'U' });
      continue;
    }
    if (r.startsWith('1 ') || r.startsWith('2 ')) {
      const partes = r.split(' ');
      const xy = partes[1] ?? '..';
      const renombre = r.startsWith('2 ');
      // 1: 8 campos antes de la ruta; 2: 9 (con la puntuación del renombre).
      const ruta = partes.slice(renombre ? 9 : 8).join(' ');
      const origen = renombre ? regs[++i] : undefined;
      const x = letra(xy[0]);
      const y = letra(xy[1]);
      if (x) {
        cambios.push({
          ruta,
          zona: 'preparado',
          estado: x,
          ...(origen && (x === 'R' || x === 'C') ? { origen } : {}),
        });
      }
      if (y) cambios.push({ ruta, zona: 'sinPreparar', estado: y });
    }
  }
  const truncado = cambios.length > MAX_CAMBIOS;
  return { rama, cambios: truncado ? cambios.slice(0, MAX_CAMBIOS) : cambios, truncado };
}

/** Diff de un archivo nuevo (sin seguir) a partir de su texto. */
export function diffDeArchivoNuevo(ruta: string, texto: string): string {
  const lineas = texto.split(/\r?\n/);
  if (lineas.length > 0 && lineas[lineas.length - 1] === '') lineas.pop();
  const cuerpo = lineas.map((l) => `+${l}`).join('\n');
  return `--- /dev/null\n+++ b/${ruta}\n@@ -0,0 +1,${lineas.length} @@\n${cuerpo}`;
}

/** ¿Parece binario? (un NUL en los primeros 8000 bytes, como hace git). */
export function pareceBinario(b: Uint8Array): boolean {
  const n = Math.min(b.length, 8000);
  for (let i = 0; i < n; i++) if (b[i] === 0) return true;
  return false;
}
