/**
 * Requisitos de «Nuevo proyecto» (lógica pura, sin Vue ni IPC): qué está listo, qué se instalará
 * con «Instalar lo que falta» y qué impide crear. El núcleo dice qué necesita cada tipo
 * (`proyectos.requisitos`); aquí solo se lleva el avance de la instalación de cada fila.
 */
import type { ProgresoInstalacion, RequisitoProyecto } from '../../shared/api';

export type FaseRequisito = ProgresoInstalacion['fase'] | 'esperando';

export interface FilaRequisito extends RequisitoProyecto {
  /** Avance de su instalación en esta sesión (null: no se tocó). */
  fase: FaseRequisito | null;
  porcentaje: number;
  /** Error ya traducido de la última instalación. */
  mensaje: string | null;
}

/** Nombres de marca: no se traducen. */
const NOMBRES: Readonly<Record<string, string>> = {
  nginx: 'Nginx',
  apache: 'Apache',
  php: 'PHP',
  composer: 'Composer',
  node: 'Node.js',
  python: 'Python',
  go: 'Go',
  rust: 'Rust',
  dotnet: '.NET',
  ruby: 'Ruby',
  mysql: 'MySQL',
  mariadb: 'MariaDB',
  postgresql: 'PostgreSQL',
};

export const nombreRequisito = (servicio: string): string => NOMBRES[servicio] ?? servicio;

export const aFila = (r: RequisitoProyecto): FilaRequisito => ({
  ...r,
  fase: null,
  porcentaje: 0,
  mensaje: null,
});

/** Ya instalado (de antes o en esta sesión). */
export const filaLista = (f: FilaRequisito): boolean => f.estado === 'listo' || f.fase === 'listo';

/** Lo que «Instalar lo que falta» va a instalar (o reintentar). */
export const porInstalar = (filas: readonly FilaRequisito[]): FilaRequisito[] =>
  filas.filter((f) => f.estado === 'instalar' && f.fase !== 'listo');

/** Lo que falta y no se instala aquí: sin versión en el catálogo (sin conexión) o desde Servicios. */
export const bloqueantes = (filas: readonly FilaRequisito[]): FilaRequisito[] =>
  filas.filter((f) => !filaLista(f) && (f.estado === 'manual' || f.estado === 'sin_version'));

/** Todo instalado: se puede crear el proyecto. */
export const todoListo = (filas: readonly FilaRequisito[]): boolean =>
  filas.length > 0 && filas.every(filaLista);

/** ¿El requisito falta pero «Instalar lo que falta» lo puede instalar? */
export const seInstalara = (filas: readonly FilaRequisito[], servicio: string): boolean =>
  filas.some((f) => f.servicio === servicio && f.estado === 'instalar');

/** La fila está instalándose ahora. */
export const enCurso = (f: FilaRequisito): boolean =>
  f.fase !== null && f.fase !== 'esperando' && f.fase !== 'listo' && f.fase !== 'error';
