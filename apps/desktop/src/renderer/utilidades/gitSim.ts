/**
 * Simulador de Git (G1b): un git de juguete que vive solo en memoria, para practicar sin tocar
 * ningún repositorio ni ningún archivo real. Entiende `git init`, `add`, `commit`, `branch`,
 * `checkout`/`switch`, `merge`, `log`, `status` y `reset`, más unos pocos comandos de archivo
 * (`touch`, `echo … > archivo`, `cat`, `ls`) para tener algo que confirmar. Es puro: cada comando
 * recibe un estado y devuelve otro, sin red, sin disco y sin proceso. Los mensajes imitan los de
 * git (en inglés, como los da git).
 */

export interface CommitSim {
  id: string;
  mensaje: string;
  padres: string[];
  /** Contenido de cada archivo en ese commit. */
  arbol: Record<string, string>;
}

export type CabezaSim = { tipo: 'rama'; nombre: string } | { tipo: 'desvinculada'; id: string };

export interface FusionPendiente {
  /** Rama (o commit) que se está fusionando. */
  origen: string;
  idOrigen: string;
}

export interface EstadoSim {
  iniciado: boolean;
  commits: Record<string, CommitSim>;
  /** Ids en el orden en que se crearon. */
  orden: string[];
  /** Rama → commit al que apunta (null: rama sin commits todavía). */
  ramas: Record<string, string | null>;
  cabeza: CabezaSim;
  /** Archivos de la carpeta de trabajo. */
  trabajo: Record<string, string>;
  /** Lo preparado con `git add` (la «zona de preparación»). */
  indice: Record<string, string>;
  fusion: FusionPendiente | null;
}

export interface ResultadoSim {
  estado: EstadoSim;
  /** Líneas que «imprimiría» la terminal. */
  salida: string[];
  /** El comando falló (la salida lleva el mensaje de error). */
  error: boolean;
}

export const RAMA_INICIAL = 'main';
export const MAX_COMMITS_SIM = 200;
export const MAX_ARCHIVOS_SIM = 50;
export const MAX_ENTRADA_SIM = 400;
export const MAX_CONTENIDO_SIM = 2000;

export function estadoInicial(): EstadoSim {
  return {
    iniciado: false,
    commits: {},
    orden: [],
    ramas: {},
    cabeza: { tipo: 'rama', nombre: RAMA_INICIAL },
    trabajo: {},
    indice: {},
    fusion: null,
  };
}

// ---------- utilidades ----------

/** Hash corto y determinista (FNV-1a, 7 hex) para los ids de commit. */
function hash(texto: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0').slice(0, 7);
}

const copia = (e: EstadoSim): EstadoSim => ({
  ...e,
  commits: { ...e.commits },
  orden: [...e.orden],
  ramas: { ...e.ramas },
  cabeza: { ...e.cabeza },
  trabajo: { ...e.trabajo },
  indice: { ...e.indice },
  fusion: e.fusion ? { ...e.fusion } : null,
});

const ok = (estado: EstadoSim, ...salida: string[]): ResultadoSim => ({
  estado,
  salida,
  error: false,
});
const fallo = (estado: EstadoSim, ...salida: string[]): ResultadoSim => ({
  estado,
  salida,
  error: true,
});

/** Nombre de rama válido (versión corta de las reglas de git). */
export function nombreRamaValido(n: string): boolean {
  return (
    /^[A-Za-z0-9][A-Za-z0-9._/-]{0,59}$/.test(n) &&
    !n.includes('..') &&
    !n.endsWith('/') &&
    !n.endsWith('.lock') &&
    !n.includes('//')
  );
}

/** Nombre de archivo simple: sin carpetas ni rutas (el simulador no las necesita). */
export function nombreArchivoValido(n: string): boolean {
  return /^[A-Za-z0-9_][A-Za-z0-9_.-]{0,59}$/.test(n) && n !== '.git';
}

/** Parte una línea en palabras respetando comillas simples y dobles. */
export function tokenizar(linea: string): string[] | null {
  const salida: string[] = [];
  let actual = '';
  let comilla: '"' | "'" | null = null;
  let hay = false;
  for (const c of linea) {
    if (comilla) {
      if (c === comilla) comilla = null;
      else actual += c;
    } else if (c === '"' || c === "'") {
      comilla = c;
      hay = true;
    } else if (/\s/.test(c)) {
      if (actual !== '' || hay) salida.push(actual);
      actual = '';
      hay = false;
    } else {
      actual += c;
    }
  }
  if (comilla) return null;
  if (actual !== '' || hay) salida.push(actual);
  return salida;
}

const idCabeza = (e: EstadoSim): string | null =>
  e.cabeza.tipo === 'rama' ? (e.ramas[e.cabeza.nombre] ?? null) : e.cabeza.id;

const arbolDe = (e: EstadoSim, id: string | null): Record<string, string> =>
  id ? { ...e.commits[id]!.arbol } : {};

const mismo = (a: Record<string, string>, b: Record<string, string>): boolean => {
  const ka = Object.keys(a);
  return ka.length === Object.keys(b).length && ka.every((k) => a[k] === b[k]);
};

/** Ancestros de un commit (él incluido). */
export function ancestros(e: EstadoSim, id: string): Set<string> {
  const vistos = new Set<string>();
  const pila = [id];
  while (pila.length) {
    const x = pila.pop()!;
    if (vistos.has(x) || !e.commits[x]) continue;
    vistos.add(x);
    pila.push(...e.commits[x]!.padres);
  }
  return vistos;
}

/** Mejor ancestro común de dos commits (el más reciente que los dos comparten), o null. */
function baseComun(e: EstadoSim, a: string, b: string): string | null {
  const deA = ancestros(e, a);
  const deB = ancestros(e, b);
  const comunes = [...deA].filter((x) => deB.has(x));
  // El más reciente: el de mayor posición en `orden`.
  comunes.sort((x, y) => e.orden.indexOf(y) - e.orden.indexOf(x));
  return comunes[0] ?? null;
}

/** Resuelve `HEAD`, `HEAD~n`, `HEAD^`, una rama o un id (de 4 caracteres o más). */
export function resolverReferencia(e: EstadoSim, ref: string): string | null | undefined {
  const m = /^(.*?)((?:~\d+|\^+)*)$/.exec(ref);
  const base = m?.[1] ?? ref;
  const sufijo = m?.[2] ?? '';
  let id: string | null | undefined;
  if (base === 'HEAD') id = idCabeza(e);
  else if (Object.hasOwn(e.ramas, base)) id = e.ramas[base];
  else if (/^[0-9a-f]{4,7}$/.test(base)) {
    const c = e.orden.filter((x) => x.startsWith(base));
    id = c.length === 1 ? c[0] : undefined;
  } else id = undefined;
  if (id === undefined || id === null) return id;
  for (const s of sufijo.match(/~\d+|\^/g) ?? []) {
    const pasos = s === '^' ? 1 : Number(s.slice(1));
    for (let i = 0; i < pasos; i++) {
      const padre: string | undefined = e.commits[id!]?.padres[0];
      if (!padre) return undefined;
      id = padre;
    }
  }
  return id;
}

// ---------- comandos de archivo ----------

function comandoArchivo(e: EstadoSim, p: string[]): ResultadoSim | null {
  const [cmd, ...args] = p;
  if (cmd === 'ls') {
    const nombres = Object.keys(e.trabajo).sort();
    return ok(e, nombres.join('  '));
  }
  if (cmd === 'cat') {
    const f = args[0];
    if (!f) return fallo(e, 'cat: missing file name');
    if (!(f in e.trabajo)) return fallo(e, `cat: ${f}: No such file or directory`);
    return ok(e, ...e.trabajo[f]!.split('\n'));
  }
  if (cmd === 'touch') {
    if (args.length === 0) return fallo(e, 'touch: missing file operand');
    const n = copia(e);
    for (const f of args) {
      if (!nombreArchivoValido(f))
        return fallo(e, `touch: '${f}': this simulator only uses simple file names`);
      if (!(f in n.trabajo)) {
        if (Object.keys(n.trabajo).length >= MAX_ARCHIVOS_SIM) {
          return fallo(e, 'touch: too many files in this practice folder');
        }
        n.trabajo[f] = '';
      }
    }
    return ok(n);
  }
  if (cmd === 'echo') {
    const i = args.findIndex((a) => a === '>' || a === '>>');
    if (i < 0) return ok(e, args.join(' '));
    const texto = args.slice(0, i).join(' ');
    const f = args[i + 1];
    if (!f || args.length > i + 2) return fallo(e, 'echo: usage: echo text > file');
    if (!nombreArchivoValido(f))
      return fallo(e, `echo: '${f}': this simulator only uses simple file names`);
    if (texto.length > MAX_CONTENIDO_SIM) return fallo(e, 'echo: text too long');
    const n = copia(e);
    if (!(f in n.trabajo) && Object.keys(n.trabajo).length >= MAX_ARCHIVOS_SIM) {
      return fallo(e, 'echo: too many files in this practice folder');
    }
    const previo = n.trabajo[f];
    n.trabajo[f] = args[i] === '>>' && previo ? `${previo}\n${texto}` : texto;
    return ok(n);
  }
  if (cmd === 'rm') {
    const f = args[0];
    if (!f) return fallo(e, 'rm: missing operand');
    if (!(f in e.trabajo)) return fallo(e, `rm: cannot remove '${f}': No such file or directory`);
    const n = copia(e);
    delete n.trabajo[f];
    return ok(n);
  }
  return null;
}

// ---------- git ----------

const NO_REPO = 'fatal: not a git repository (or any of the parent directories): .git';

function estadoGit(e: EstadoSim): {
  preparados: string[];
  sinPreparar: string[];
  nuevos: string[];
} {
  const base = arbolDe(e, idCabeza(e));
  const preparados: string[] = [];
  const sinPreparar: string[] = [];
  const nuevos: string[] = [];
  for (const f of new Set([...Object.keys(base), ...Object.keys(e.indice)])) {
    if (base[f] !== e.indice[f]) {
      preparados.push(
        `${f in base ? (f in e.indice ? 'modified' : 'deleted') : 'new file'}:   ${f}`,
      );
    }
  }
  for (const f of Object.keys(e.trabajo)) {
    if (!(f in e.indice) && !(f in base)) nuevos.push(f);
    else if (f in e.indice && e.indice[f] !== e.trabajo[f]) sinPreparar.push(`modified:   ${f}`);
  }
  for (const f of Object.keys(e.indice)) {
    if (!(f in e.trabajo)) sinPreparar.push(`deleted:    ${f}`);
  }
  return { preparados: preparados.sort(), sinPreparar: sinPreparar.sort(), nuevos: nuevos.sort() };
}

function gitStatus(e: EstadoSim): ResultadoSim {
  const salida: string[] = [];
  salida.push(
    e.cabeza.tipo === 'rama' ? `On branch ${e.cabeza.nombre}` : `HEAD detached at ${e.cabeza.id}`,
  );
  if (idCabeza(e) === null) salida.push('', 'No commits yet');
  const s = estadoGit(e);
  if (e.fusion) {
    salida.push('', 'You have unmerged paths.', '  (fix conflicts and run "git commit")');
  }
  if (s.preparados.length) {
    salida.push('', 'Changes to be committed:');
    for (const l of s.preparados) salida.push(`        ${l}`);
  }
  if (s.sinPreparar.length) {
    salida.push('', 'Changes not staged for commit:');
    for (const l of s.sinPreparar) salida.push(`        ${l}`);
  }
  if (s.nuevos.length) {
    salida.push('', 'Untracked files:');
    for (const l of s.nuevos) salida.push(`        ${l}`);
  }
  if (!s.preparados.length && !s.sinPreparar.length && !s.nuevos.length) {
    salida.push(
      idCabeza(e) === null
        ? 'nothing to commit (create/copy files and use "git add" to track)'
        : 'nothing to commit, working tree clean',
    );
  }
  return ok(e, ...salida);
}

function gitAdd(e: EstadoSim, args: string[]): ResultadoSim {
  if (args.length === 0) return fallo(e, 'Nothing specified, nothing added.');
  const n = copia(e);
  for (const a of args) {
    if (a === '.' || a === '-A' || a === '--all') {
      n.indice = { ...n.trabajo };
      // Un archivo borrado del trabajo también se borra de lo preparado.
      continue;
    }
    if (a in n.trabajo) n.indice[a] = n.trabajo[a]!;
    else if (a in n.indice) delete n.indice[a];
    else return fallo(e, `fatal: pathspec '${a}' did not match any files`);
  }
  return ok(n);
}

function crearCommit(
  e: EstadoSim,
  mensaje: string,
  padres: string[],
  arbol: Record<string, string>,
): { estado: EstadoSim; id: string } {
  const n = copia(e);
  let id = hash(`${mensaje}|${padres.join(',')}|${JSON.stringify(arbol)}|${n.orden.length}`);
  while (n.commits[id]) id = hash(id + 'x');
  n.commits[id] = { id, mensaje, padres, arbol };
  n.orden.push(id);
  if (n.cabeza.tipo === 'rama') n.ramas[n.cabeza.nombre] = id;
  else n.cabeza = { tipo: 'desvinculada', id };
  return { estado: n, id };
}

function gitCommit(e: EstadoSim, args: string[]): ResultadoSim {
  let mensaje: string | null = null;
  let todo = false;
  for (let i = 0; i < args.length; i++) {
    const a = args[i]!;
    if (a === '-m') {
      mensaje = args[++i] ?? null;
      if (mensaje === null) return fallo(e, "error: switch `m' requires a value");
    } else if (a === '-a') todo = true;
    else if (a === '-am' || a === '-ma') {
      todo = true;
      mensaje = args[++i] ?? null;
      if (mensaje === null) return fallo(e, "error: switch `m' requires a value");
    } else return fallo(e, `error: unknown option \`${a}'`);
  }
  if (mensaje === null || mensaje.trim() === '') {
    return fallo(e, 'Aborting commit due to empty commit message. Use: git commit -m "message"');
  }
  if (mensaje.length > 200) return fallo(e, 'error: commit message too long for this simulator');
  if (e.orden.length >= MAX_COMMITS_SIM) {
    return fallo(e, 'error: this practice repository is full; use the reset button');
  }
  let n = copia(e);
  if (todo) {
    for (const f of Object.keys(n.indice)) {
      if (f in n.trabajo) n.indice[f] = n.trabajo[f]!;
      else delete n.indice[f];
    }
  }
  const base = arbolDe(n, idCabeza(n));
  if (e.fusion) {
    const marcas = Object.entries(n.indice).find(([, c]) => c.includes('<<<<<<<'));
    if (marcas) {
      return fallo(
        e,
        `error: Committing is not possible because you have unmerged files (${marcas[0]}).`,
      );
    }
  } else if (mismo(base, n.indice)) {
    const s = estadoGit(n);
    return fallo(
      e,
      s.sinPreparar.length || s.nuevos.length
        ? 'no changes added to commit (use "git add" and/or "git commit -a")'
        : idCabeza(n) === null
          ? 'nothing to commit (create/copy files and use "git add" to track)'
          : 'nothing to commit, working tree clean',
    );
  }
  const padres = [idCabeza(n), n.fusion?.idOrigen].filter((x): x is string => !!x);
  const r = crearCommit(n, mensaje, padres, { ...n.indice });
  n = r.estado;
  n.fusion = null;
  const rama = n.cabeza.tipo === 'rama' ? n.cabeza.nombre : '(detached HEAD)';
  const cambios = Object.keys(n.commits[r.id]!.arbol).length;
  return ok(
    n,
    `[${rama} ${r.id}] ${mensaje}`,
    ` ${cambios} file${cambios === 1 ? '' : 's'} in the snapshot`,
  );
}

function gitBranch(e: EstadoSim, args: string[]): ResultadoSim {
  if (args.length === 0) {
    return ok(
      e,
      ...Object.keys(e.ramas)
        .sort()
        .map((r) => `${e.cabeza.tipo === 'rama' && e.cabeza.nombre === r ? '*' : ' '} ${r}`),
    );
  }
  if (args[0] === '-d' || args[0] === '-D') {
    const nombre = args[1];
    if (!nombre) return fallo(e, 'fatal: branch name required');
    if (!Object.hasOwn(e.ramas, nombre)) return fallo(e, `error: branch '${nombre}' not found.`);
    if (e.cabeza.tipo === 'rama' && e.cabeza.nombre === nombre) {
      return fallo(e, `error: Cannot delete branch '${nombre}' checked out`);
    }
    const id = e.ramas[nombre];
    const unida = id === null || ancestros(e, idCabeza(e) ?? '').has(id ?? '');
    if (args[0] === '-d' && !unida) {
      return fallo(
        e,
        `error: The branch '${nombre}' is not fully merged.`,
        `If you are sure you want to delete it, run 'git branch -D ${nombre}'.`,
      );
    }
    const n = copia(e);
    delete n.ramas[nombre];
    return ok(n, `Deleted branch ${nombre} (was ${id ?? '0000000'}).`);
  }
  const nombre = args[0]!;
  if (nombre.startsWith('-'))
    return fallo(e, `error: unknown option \`${nombre.replace(/^-+/, '')}'`);
  if (!nombreRamaValido(nombre)) return fallo(e, `fatal: '${nombre}' is not a valid branch name`);
  if (Object.hasOwn(e.ramas, nombre))
    return fallo(e, `fatal: a branch named '${nombre}' already exists`);
  const id = idCabeza(e);
  if (id === null)
    return fallo(e, "fatal: not a valid object name: '" + RAMA_INICIAL + "' (make a commit first)");
  const n = copia(e);
  n.ramas[nombre] = id;
  return ok(n);
}

/** Cambia a un commit: actualiza la carpeta de trabajo y la zona de preparación. */
function irA(
  e: EstadoSim,
  destino: CabezaSim,
  idDestino: string | null,
  mensaje: string,
): ResultadoSim {
  const actual = idCabeza(e);
  const base = arbolDe(e, actual);
  const sucio = !mismo(base, e.trabajo) || !mismo(base, e.indice);
  if (e.fusion) {
    return fallo(
      e,
      'error: you need to resolve your current index first (finish the merge with "git commit" or use "git merge --abort")',
    );
  }
  if (sucio && actual !== idDestino) {
    const nuevo = arbolDe(e, idDestino);
    const choca = Object.keys({ ...e.trabajo, ...e.indice }).filter(
      (f) => (e.trabajo[f] !== base[f] || e.indice[f] !== base[f]) && nuevo[f] !== base[f],
    );
    if (choca.length) {
      return fallo(
        e,
        'error: Your local changes to the following files would be overwritten by checkout:',
        ...choca.map((f) => `        ${f}`),
        'Please commit your changes or stash them before you switch branches.',
      );
    }
  }
  const n = copia(e);
  n.cabeza = destino;
  if (actual !== idDestino) {
    const arbol = arbolDe(n, idDestino);
    // Los cambios sin confirmar que no chocan se conservan; lo demás sigue al commit.
    const nuevoTrabajo: Record<string, string> = { ...arbol };
    const nuevoIndice: Record<string, string> = { ...arbol };
    for (const f of Object.keys(n.trabajo)) {
      if (n.trabajo[f] !== base[f]) nuevoTrabajo[f] = n.trabajo[f]!;
    }
    for (const f of Object.keys(base)) {
      if (!(f in n.trabajo) && f in arbol && arbol[f] === base[f]) delete nuevoTrabajo[f];
    }
    n.trabajo = nuevoTrabajo;
    n.indice = nuevoIndice;
  }
  return ok(n, mensaje);
}

function gitCambiar(e: EstadoSim, args: string[], comando: 'checkout' | 'switch'): ResultadoSim {
  let crear = false;
  const resto: string[] = [];
  for (const a of args) {
    if (
      (comando === 'checkout' && a === '-b') ||
      (comando === 'switch' && (a === '-c' || a === '--create'))
    ) {
      crear = true;
    } else if (a === '--detach' && comando === 'switch') resto.push(a);
    else if (a.startsWith('-')) return fallo(e, `error: unknown option \`${a.replace(/^-+/, '')}'`);
    else resto.push(a);
  }
  const nombre = resto[0];
  if (!nombre) {
    return fallo(
      e,
      comando === 'switch'
        ? 'fatal: missing branch or commit argument'
        : 'error: specify a branch or commit',
    );
  }
  if (crear) {
    if (!nombreRamaValido(nombre)) return fallo(e, `fatal: '${nombre}' is not a valid branch name`);
    if (Object.hasOwn(e.ramas, nombre))
      return fallo(e, `fatal: a branch named '${nombre}' already exists`);
    const id = idCabeza(e);
    const n = copia(e);
    if (id === null) {
      // Rama sin commits: solo cambia el nombre de la rama actual (como git).
      n.ramas = { [nombre]: null };
      n.cabeza = { tipo: 'rama', nombre };
      return ok(n, `Switched to a new branch '${nombre}'`);
    }
    n.ramas[nombre] = id;
    n.cabeza = { tipo: 'rama', nombre };
    return ok(n, `Switched to a new branch '${nombre}'`);
  }
  if (Object.hasOwn(e.ramas, nombre)) {
    if (e.cabeza.tipo === 'rama' && e.cabeza.nombre === nombre) {
      return ok(e, `Already on '${nombre}'`);
    }
    return irA(
      e,
      { tipo: 'rama', nombre },
      e.ramas[nombre] ?? null,
      `Switched to branch '${nombre}'`,
    );
  }
  if (comando === 'switch' && !resto.includes('--detach')) {
    return fallo(e, `fatal: invalid reference: ${nombre}`);
  }
  const id = resolverReferencia(e, nombre);
  if (!id) {
    return fallo(
      e,
      comando === 'checkout'
        ? `error: pathspec '${nombre}' did not match any file(s) known to git`
        : `fatal: invalid reference: ${nombre}`,
    );
  }
  return irA(e, { tipo: 'desvinculada', id }, id, `HEAD is now at ${id} ${e.commits[id]!.mensaje}`);
}

function gitMerge(e: EstadoSim, args: string[]): ResultadoSim {
  if (args[0] === '--abort') {
    if (!e.fusion) return fallo(e, 'fatal: There is no merge to abort (MERGE_HEAD missing).');
    const n = copia(e);
    const base = arbolDe(n, idCabeza(n));
    n.trabajo = { ...base };
    n.indice = { ...base };
    n.fusion = null;
    return ok(n);
  }
  const nombre = args[0];
  if (!nombre || nombre.startsWith('-')) return fallo(e, 'fatal: specify a branch to merge');
  if (e.fusion) return fallo(e, 'fatal: You have not concluded your merge (MERGE_HEAD exists).');
  if (e.cabeza.tipo !== 'rama')
    return fallo(e, 'fatal: you are not on a branch; switch to one first');
  const yo = idCabeza(e);
  const otro = Object.hasOwn(e.ramas, nombre) ? e.ramas[nombre] : resolverReferencia(e, nombre);
  if (otro === undefined || otro === null)
    return fallo(e, `merge: ${nombre} - not something we can merge`);
  if (yo === null) return fallo(e, 'fatal: nothing to merge into (make a commit first)');
  const base0 = arbolDe(e, yo);
  if (!mismo(base0, e.trabajo) || !mismo(base0, e.indice)) {
    return fallo(
      e,
      'error: Your local changes would be overwritten by merge.',
      'Please commit your changes before you merge.',
    );
  }
  if (ancestros(e, yo).has(otro)) return ok(e, 'Already up to date.');
  const n = copia(e);
  if (ancestros(e, otro).has(yo)) {
    // Avance rápido: la rama solo se mueve.
    n.ramas[e.cabeza.nombre] = otro;
    const arbol = arbolDe(n, otro);
    n.trabajo = { ...arbol };
    n.indice = { ...arbol };
    return ok(n, `Updating ${yo}..${otro}`, 'Fast-forward');
  }
  const ba = baseComun(e, yo, otro);
  const arbolBase = arbolDe(e, ba);
  const mio = arbolDe(e, yo);
  const suyo = arbolDe(e, otro);
  const resultado: Record<string, string> = {};
  const conflictos: string[] = [];
  for (const f of new Set([...Object.keys(arbolBase), ...Object.keys(mio), ...Object.keys(suyo)])) {
    const b = arbolBase[f];
    const m = mio[f];
    const s = suyo[f];
    if (m === s) {
      if (m !== undefined) resultado[f] = m;
    } else if (m === b) {
      if (s !== undefined) resultado[f] = s;
    } else if (s === b) {
      if (m !== undefined) resultado[f] = m;
    } else {
      conflictos.push(f);
      resultado[f] = `<<<<<<< HEAD\n${m ?? ''}\n=======\n${s ?? ''}\n>>>>>>> ${nombre}`;
    }
  }
  if (conflictos.length) {
    n.trabajo = { ...resultado };
    n.indice = { ...mio };
    // Lo que se resolvió solo ya está preparado; lo que choca queda fuera hasta resolverlo.
    for (const f of Object.keys(resultado))
      if (!conflictos.includes(f)) n.indice[f] = resultado[f]!;
    n.fusion = { origen: nombre, idOrigen: otro };
    return fallo(
      n,
      ...conflictos.map((f) => `CONFLICT (content): Merge conflict in ${f}`),
      'Automatic merge failed; fix conflicts and then commit the result.',
    );
  }
  if (e.orden.length >= MAX_COMMITS_SIM)
    return fallo(e, 'error: this practice repository is full; use the reset button');
  const r = crearCommit(n, `Merge branch '${nombre}'`, [yo, otro], resultado);
  r.estado.trabajo = { ...resultado };
  r.estado.indice = { ...resultado };
  return ok(r.estado, `Merge made by the 'ort' strategy.`);
}

/** Ramas y etiquetas que apuntan a cada commit (para el registro y el diagrama). */
export function etiquetasPorCommit(e: EstadoSim): Record<string, string[]> {
  const m: Record<string, string[]> = {};
  const poner = (id: string, t: string): void => {
    (m[id] ??= []).push(t);
  };
  const cab = idCabeza(e);
  for (const [r, id] of Object.entries(e.ramas)) {
    if (!id) continue;
    if (e.cabeza.tipo === 'rama' && e.cabeza.nombre === r) poner(id, `HEAD -> ${r}`);
    else poner(id, r);
  }
  if (e.cabeza.tipo === 'desvinculada' && cab) poner(cab, 'HEAD');
  return m;
}

/** Commits alcanzables desde la cabeza (o todas las ramas), de más nuevo a más viejo. */
function alcanzables(e: EstadoSim, desde: string[]): string[] {
  const vistos = new Set<string>();
  for (const d of desde) for (const a of ancestros(e, d)) vistos.add(a);
  return [...vistos].sort((a, b) => e.orden.indexOf(b) - e.orden.indexOf(a));
}

function gitLog(e: EstadoSim, args: string[]): ResultadoSim {
  const cab = idCabeza(e);
  if (cab === null) {
    return fallo(
      e,
      `fatal: your current branch '${e.cabeza.tipo === 'rama' ? e.cabeza.nombre : 'HEAD'}' does not have any commits yet`,
    );
  }
  const lineaUna = args.includes('--oneline');
  const todas = args.includes('--all');
  const desde = todas ? Object.values(e.ramas).filter((x): x is string => !!x) : [cab];
  const etiquetas = etiquetasPorCommit(e);
  const salida: string[] = [];
  for (const id of alcanzables(e, desde)) {
    const c = e.commits[id]!;
    const deco = etiquetas[id] ? ` (${etiquetas[id]!.join(', ')})` : '';
    if (lineaUna) salida.push(`${id}${deco} ${c.mensaje}`);
    else {
      salida.push(`commit ${id}${deco}`);
      if (c.padres.length > 1) salida.push(`Merge: ${c.padres.join(' ')}`);
      salida.push('', `    ${c.mensaje}`, '');
    }
  }
  return ok(e, ...salida);
}

function gitReset(e: EstadoSim, args: string[]): ResultadoSim {
  let modo: 'soft' | 'mixed' | 'hard' = 'mixed';
  const resto: string[] = [];
  for (const a of args) {
    if (a === '--soft') modo = 'soft';
    else if (a === '--mixed') modo = 'mixed';
    else if (a === '--hard') modo = 'hard';
    else if (a.startsWith('-')) return fallo(e, `error: unknown option \`${a.replace(/^-+/, '')}'`);
    else resto.push(a);
  }
  if (e.fusion && modo !== 'hard') {
    return fallo(
      e,
      'fatal: Cannot do a soft/mixed reset in the middle of a merge. Use --hard or "git merge --abort".',
    );
  }
  const ref = resto[0] ?? 'HEAD';
  const id = resolverReferencia(e, ref);
  if (id === undefined || (id === null && ref !== 'HEAD')) {
    return fallo(
      e,
      `fatal: ambiguous argument '${ref}': unknown revision or path not in the working tree.`,
    );
  }
  if (id === null) {
    // Sin commits: solo se vacía la zona de preparación.
    const n = copia(e);
    n.indice = {};
    return ok(n);
  }
  const n = copia(e);
  if (n.cabeza.tipo === 'rama') n.ramas[n.cabeza.nombre] = id;
  else n.cabeza = { tipo: 'desvinculada', id };
  const arbol = arbolDe(n, id);
  if (modo !== 'soft') n.indice = { ...arbol };
  if (modo === 'hard') n.trabajo = { ...arbol };
  n.fusion = null;
  const salida =
    modo === 'hard'
      ? [`HEAD is now at ${id} ${e.commits[id]!.mensaje}`]
      : modo === 'mixed' && !mismo(arbol, n.trabajo)
        ? [
            'Unstaged changes after reset:',
            ...Object.keys(n.trabajo)
              .filter((f) => n.trabajo[f] !== arbol[f])
              .sort()
              .map((f) => `M\t${f}`),
          ]
        : [];
  return ok(n, ...salida);
}

const AYUDA = [
  'git init                       create a repository',
  'git status                     what changed',
  'git add <file> | .             prepare changes',
  'git commit -m "message"        save a snapshot (-a includes tracked files)',
  'git branch [name]              list or create a branch (-d to delete)',
  'git switch <branch> | -c <new> change or create a branch',
  'git checkout <branch|id> | -b <new>',
  'git merge <branch>             combine a branch into the current one',
  'git log [--oneline] [--all]    history',
  'git reset [--soft|--mixed|--hard] <ref>   move the branch (HEAD~1, an id…)',
  'touch <file> · echo text > <file> · cat <file> · ls · rm <file>',
];

/** Ejecuta una línea de comando y devuelve el estado nuevo y lo que imprime la terminal. */
export function ejecutarSim(e: EstadoSim, linea: string): ResultadoSim {
  if (linea.length > MAX_ENTRADA_SIM) return fallo(e, 'error: command too long');
  const p = tokenizar(linea.trim());
  if (p === null) return fallo(e, 'error: unterminated quote');
  if (p.length === 0) return ok(e);
  if (p.some((t) => /[|;&`$()]/.test(t))) {
    return fallo(
      e,
      'This practice terminal runs one simple command at a time (no pipes, ; or &&).',
    );
  }
  if (p[0] === 'help') return ok(e, ...AYUDA);
  const arch = comandoArchivo(e, p);
  if (arch) return arch;
  if (p[0] !== 'git') return fallo(e, `${p[0]}: command not found (try "help")`);
  const [, sub, ...args] = p;
  if (!sub || sub === '--help' || sub === 'help') return ok(e, ...AYUDA);
  if (sub === '--version' || sub === 'version') return ok(e, 'git version 2.x (simulated)');
  if (sub === 'init') {
    if (e.iniciado) return ok(e, 'Reinitialized existing Git repository');
    const n = { ...estadoInicial(), trabajo: { ...e.trabajo }, iniciado: true };
    n.ramas = { [RAMA_INICIAL]: null };
    return ok(n, `Initialized empty Git repository (branch ${RAMA_INICIAL})`);
  }
  if (!e.iniciado) return fallo(e, NO_REPO);
  switch (sub) {
    case 'status':
      return gitStatus(e);
    case 'add':
      return gitAdd(e, args);
    case 'commit':
      return gitCommit(e, args);
    case 'branch':
      return gitBranch(e, args);
    case 'switch':
      return gitCambiar(e, args, 'switch');
    case 'checkout':
      return gitCambiar(e, args, 'checkout');
    case 'merge':
      return gitMerge(e, args);
    case 'log':
      return gitLog(e, args);
    case 'reset':
      return gitReset(e, args);
    default:
      return fallo(e, `git: '${sub}' is not supported by this simulator (try "help")`);
  }
}

// ---------- diagrama ----------

export interface NodoGrafo {
  id: string;
  mensaje: string;
  /** Columna: generación (0 = raíz). */
  x: number;
  /** Carril. */
  y: number;
  etiquetas: string[];
  esCabeza: boolean;
  esMerge: boolean;
}

export interface AristaGrafo {
  de: string;
  a: string;
}

export interface GrafoSim {
  nodos: NodoGrafo[];
  aristas: AristaGrafo[];
  columnas: number;
  carriles: number;
}

/** Posiciones del diagrama: la generación va en x y cada línea de historia en su carril. */
export function grafoDe(e: EstadoSim): GrafoSim {
  const gen: Record<string, number> = {};
  const carril: Record<string, number> = {};
  const ocupado = new Map<string, number>(); // carril del primer padre → ya tomado por un hijo
  let carriles = 0;
  for (const id of e.orden) {
    const c = e.commits[id]!;
    gen[id] = c.padres.length ? Math.max(...c.padres.map((p) => gen[p] ?? 0)) + 1 : 0;
    const primero = c.padres[0];
    if (primero === undefined) {
      carril[id] = carriles++;
    } else if (!ocupado.has(primero)) {
      carril[id] = carril[primero]!;
      ocupado.set(primero, 1);
    } else {
      carril[id] = carriles++;
    }
  }
  const etiquetas = etiquetasPorCommit(e);
  const cab = idCabeza(e);
  return {
    nodos: e.orden.map((id) => ({
      id,
      mensaje: e.commits[id]!.mensaje,
      x: gen[id]!,
      y: carril[id]!,
      etiquetas: etiquetas[id] ?? [],
      esCabeza: id === cab,
      esMerge: e.commits[id]!.padres.length > 1,
    })),
    aristas: e.orden.flatMap((id) => e.commits[id]!.padres.map((p) => ({ de: id, a: p }))),
    columnas: Math.max(0, ...Object.values(gen)) + 1,
    carriles,
  };
}

// ---------- retos guiados ----------

export interface RetoSim {
  id: string;
  /** Comprueba el estado; true = reto superado. */
  cumplido: (e: EstadoSim) => boolean;
  /** Comandos que lo resuelven (la pista del reto). */
  pista: string[];
}

const principalId = (e: EstadoSim): string | null => e.ramas[RAMA_INICIAL] ?? null;

/** Commits que ninguna rama alcanza (p. ej. los que un reset dejó atrás). */
export function commitsHuerfanos(e: EstadoSim): string[] {
  const vivos = new Set<string>();
  for (const id of Object.values(e.ramas)) {
    if (id) for (const a of ancestros(e, id)) vivos.add(a);
  }
  const cab = idCabeza(e);
  if (cab) for (const a of ancestros(e, cab)) vivos.add(a);
  return e.orden.filter((id) => !vivos.has(id));
}

export const RETOS_SIM: readonly RetoSim[] = [
  { id: 'init', cumplido: (e) => e.iniciado, pista: ['git init'] },
  {
    id: 'primerCommit',
    cumplido: (e) => e.orden.length > 0,
    pista: ['echo hola > notas.txt', 'git add notas.txt', 'git commit -m "primer commit"'],
  },
  {
    id: 'rama',
    cumplido: (e) =>
      e.cabeza.tipo === 'rama' &&
      e.cabeza.nombre !== RAMA_INICIAL &&
      Object.keys(e.ramas).length >= 2,
    pista: ['git switch -c prueba'],
  },
  {
    id: 'commitEnRama',
    cumplido: (e) => {
      if (e.cabeza.tipo !== 'rama' || e.cabeza.nombre === RAMA_INICIAL) return false;
      const id = e.ramas[e.cabeza.nombre];
      const principal = principalId(e);
      return !!id && !!principal && id !== principal && !ancestros(e, principal).has(id);
    },
    pista: ['echo nuevo > otra.txt', 'git add otra.txt', 'git commit -m "en la rama"'],
  },
  {
    id: 'fusionar',
    // La punta de otra rama (con commits propios) ya está dentro de la historia de main.
    cumplido: (e) => {
      const principal = principalId(e);
      if (!principal) return false;
      const dentro = ancestros(e, principal);
      return Object.entries(e.ramas).some(
        ([r, id]) =>
          r !== RAMA_INICIAL && !!id && dentro.has(id) && e.commits[id]!.padres.length > 0,
      );
    },
    pista: ['git switch main', 'git merge prueba'],
  },
  {
    id: 'deshacer',
    // Se deshizo el último commit de main conservando sus cambios (preparados o sin preparar).
    cumplido: (e) => {
      if (e.cabeza.tipo !== 'rama' || e.cabeza.nombre !== RAMA_INICIAL || e.fusion) return false;
      if (e.orden.length < 2) return false;
      const base = arbolDe(e, idCabeza(e));
      return !mismo(base, e.indice) || !mismo(base, e.trabajo);
    },
    pista: ['git reset --soft HEAD~1'],
  },
];
