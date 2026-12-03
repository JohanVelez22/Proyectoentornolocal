import type {
  EstadoLaboratorio,
  IdArchivoLaboratorio,
  OrdenLaboratorio,
  ResultadoOrdenLaboratorio,
} from '@pel/core';

/**
 * Ejercicio guiado del laboratorio de Git (D50): dos ramas cambian la misma línea, el merge deja un
 * conflicto, el usuario elige una versión y lo confirma. Son datos fijos: cada paso es una lista de
 * órdenes de la lista cerrada y escrituras de los archivos de práctica; no hay texto libre.
 */
export type Eleccion = 'mia' | 'otra' | 'ambas';

export const ARCHIVO_CONFLICTO: IdArchivoLaboratorio = 'colores.txt';
export const VERSIONES: Record<Eleccion, string> = {
  mia: 'color: verde\n',
  otra: 'color: rojo\n',
  ambas: 'color: verde\ncolor: rojo\n',
};

export type AccionPaso = { reiniciar: true } | { orden: OrdenLaboratorio } | { escribir: string };

/** Número de pasos del ejercicio. */
export const PASOS_CONFLICTO = 6;
/** Paso en el que el conflicto es lo esperado (el merge sale con error). */
export const PASO_MERGE = 3;
/** Paso en el que el usuario elige una versión. */
export const PASO_ELEGIR = 4;

export function accionesDelPaso(paso: number, eleccion?: Eleccion): AccionPaso[] {
  const colores = ARCHIVO_CONFLICTO;
  switch (paso) {
    case 0:
      return [
        { reiniciar: true },
        { orden: { cmd: 'init' } },
        { orden: { cmd: 'add', archivo: 'todo' } },
        { orden: { cmd: 'commit', mensaje: 'Base: color azul' } },
      ];
    case 1:
      return [
        { orden: { cmd: 'switch', nombre: 'rama-a', crear: true } },
        { escribir: VERSIONES.otra },
        { orden: { cmd: 'add', archivo: colores } },
        { orden: { cmd: 'commit', mensaje: 'Rojo en rama-a' } },
      ];
    case 2:
      return [
        { orden: { cmd: 'switch', nombre: 'main' } },
        { escribir: VERSIONES.mia },
        { orden: { cmd: 'add', archivo: colores } },
        { orden: { cmd: 'commit', mensaje: 'Verde en main' } },
      ];
    case PASO_MERGE:
      return [{ orden: { cmd: 'merge', nombre: 'rama-a' } }];
    case PASO_ELEGIR:
      return eleccion ? [{ escribir: VERSIONES[eleccion] }] : [];
    case 5:
      return [
        { orden: { cmd: 'add', archivo: colores } },
        { orden: { cmd: 'commit', mensaje: 'Resolver el conflicto' } },
      ];
    default:
      return [];
  }
}

export interface ApiLaboratorio {
  ejecutar(o: OrdenLaboratorio): Promise<ResultadoOrdenLaboratorio>;
  escribirArchivo(id: IdArchivoLaboratorio, contenido: string): Promise<void>;
  reiniciar(): Promise<EstadoLaboratorio>;
}

export interface ResultadoPaso {
  /** Última orden ejecutada (para mostrar su salida). */
  ultimo: ResultadoOrdenLaboratorio | null;
  /** Todas las órdenes ejecutadas en el paso, en orden (para mostrarlas junto al paso). */
  todos: ResultadoOrdenLaboratorio[];
  /** Una orden salió con error (salvo el merge del paso del conflicto, donde se espera). */
  fallo: boolean;
}

/** Ejecuta un paso del ejercicio; se detiene en la primera orden que falla de forma inesperada. */
export async function ejecutarPaso(
  api: ApiLaboratorio,
  paso: number,
  eleccion?: Eleccion,
): Promise<ResultadoPaso> {
  let ultimo: ResultadoOrdenLaboratorio | null = null;
  const todos: ResultadoOrdenLaboratorio[] = [];
  for (const a of accionesDelPaso(paso, eleccion)) {
    if ('reiniciar' in a) {
      await api.reiniciar();
    } else if ('escribir' in a) {
      await api.escribirArchivo(ARCHIVO_CONFLICTO, a.escribir);
    } else {
      ultimo = await api.ejecutar(a.orden);
      todos.push(ultimo);
      if (ultimo.codigo !== 0 && paso !== PASO_MERGE) return { ultimo, todos, fallo: true };
    }
  }
  return { ultimo, todos, fallo: false };
}

/** Clave de `textos.guias.git.lab.descripciones` con lo que hace una orden de la lista cerrada. */
export type ClaveDescripcionOrden =
  | 'init'
  | 'status'
  | 'add'
  | 'addTodo'
  | 'commit'
  | 'log'
  | 'diff'
  | 'diffStaged'
  | 'branch'
  | 'branchN'
  | 'switch'
  | 'switchC'
  | 'merge'
  | 'mergeAbort'
  | 'stash'
  | 'stashList'
  | 'stashPop'
  | 'restore'
  | 'restoreStaged'
  | 'resetSoft'
  | 'revert'
  | 'remoteAdd'
  | 'remoteV'
  | 'fetch'
  | 'pull'
  | 'push'
  | 'pushTags'
  | 'tag'
  | 'tagN';

/** Qué descripción corta le corresponde a cada orden (la misma en el guiado y en la práctica libre). */
export function claveDescripcion(o: OrdenLaboratorio): ClaveDescripcionOrden {
  switch (o.cmd) {
    case 'add':
      return o.archivo === 'todo' ? 'addTodo' : 'add';
    case 'diff':
      return o.preparado ? 'diffStaged' : 'diff';
    case 'branch':
      return o.nombre ? 'branchN' : 'branch';
    case 'switch':
      return o.crear ? 'switchC' : 'switch';
    case 'merge':
      return 'abortar' in o ? 'mergeAbort' : 'merge';
    case 'stash':
      return o.accion === 'push' ? 'stash' : o.accion === 'list' ? 'stashList' : 'stashPop';
    case 'restore':
      return o.preparado ? 'restoreStaged' : 'restore';
    case 'reset-soft':
      return 'resetSoft';
    case 'remote':
      return o.accion === 'add' ? 'remoteAdd' : 'remoteV';
    case 'push':
      return o.etiquetas ? 'pushTags' : 'push';
    case 'tag':
      return o.nombre ? 'tagN' : 'tag';
    default:
      return o.cmd;
  }
}

/** Una acción del paso tal como se enseña antes de ejecutarla. */
export type VistaAccion =
  | { tipo: 'orden'; texto: string; clave: ClaveDescripcionOrden }
  | { tipo: 'escribir'; archivo: IdArchivoLaboratorio; contenido: string }
  | { tipo: 'reiniciar' };

/** Texto de git de una orden de la lista cerrada (el mismo que se ve en la salida). */
export function textoOrden(o: OrdenLaboratorio): string {
  switch (o.cmd) {
    case 'add':
      return `git add ${o.archivo === 'todo' ? '.' : o.archivo}`;
    case 'commit':
      return `git commit -m "${o.mensaje}"`;
    case 'switch':
      return `git switch ${o.crear ? '-c ' : ''}${o.nombre}`;
    case 'merge':
      return 'abortar' in o ? 'git merge --abort' : `git merge ${o.nombre}`;
    default:
      return `git ${o.cmd}`;
  }
}

/** Lo que hará un paso, para enseñarlo junto a su explicación. */
export function vistaDelPaso(paso: number, eleccion?: Eleccion): VistaAccion[] {
  return accionesDelPaso(paso, eleccion).map((a) =>
    'reiniciar' in a
      ? { tipo: 'reiniciar' }
      : 'escribir' in a
        ? { tipo: 'escribir', archivo: ARCHIVO_CONFLICTO, contenido: a.escribir.trim() }
        : { tipo: 'orden', texto: textoOrden(a.orden), clave: claveDescripcion(a.orden) },
  );
}
