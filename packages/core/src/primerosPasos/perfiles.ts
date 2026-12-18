/**
 * Asistente de primeros pasos: perfiles del paso «Stack» como DATOS (idea de ServBay: elegir un
 * perfil solo premarca casillas) y la elección de versión contra el catálogo. Puro: sin Node ni
 * IPC, así la ventana puede leer los perfiles y el núcleo resolverlos con el mismo código.
 *
 * Reglas propias:
 * - Solo se ofrece una versión con huella oficial (SHA-256/512 publicada, diferida a la fuente o
 *   firma PGP de la fuente). Lo que no la tenga no aparece: nunca se pide «instalar sin huella».
 * - La base de datos por omisión es MySQL 8.4 LTS; MariaDB y PostgreSQL son opciones.
 */
import type { VersionDisponible } from '../catalogo/catalogo';
import { fuenteFirmaDe, huellaDe, huellaFuerte } from '../catalogo/huellas';
import type { ServidorWeb } from '../tipos';

/** Servidores web que ofrece el paso 2 (los mismos que `SERVIDORES_WEB`, sin cargar `tipos`). */
export const SERVIDORES_PRIMEROS_PASOS: readonly ServidorWeb[] = ['nginx', 'apache'];

/** Bases que ofrece el paso 3 (`ninguna` = sin base). */
export const BASES_STACK = ['mysql', 'mariadb', 'postgresql', 'ninguna'] as const;
export type BaseStack = (typeof BASES_STACK)[number];
export const BASE_POR_OMISION: BaseStack = 'mysql';

/** Lenguajes y herramientas que el paso 3 puede marcar (la base va aparte). */
/** Go y Rust vienen del catálogo con su SHA-256 oficial (Rust: la de `rustup-init`, que luego verifica cada componente). */
export const COMPONENTES_STACK = [
  'php',
  'composer',
  'node',
  'python',
  'go',
  'rust',
  'mailpit',
  'redis',
] as const;
export type ComponenteStack = (typeof COMPONENTES_STACK)[number];

/** Todo lo que el asistente puede instalar (y revisar si ya está). */
export const SERVICIOS_PRIMEROS_PASOS = [
  'nginx',
  'apache',
  ...COMPONENTES_STACK,
  'mysql',
  'mariadb',
  'postgresql',
  // Solo los pide «Nuevo proyecto» (.NET y Rails): los primeros pasos no los ofrecen.
  'dotnet',
  'ruby',
] as const;
export type ServicioPrimerosPasos = (typeof SERVICIOS_PRIMEROS_PASOS)[number];

export const esServicioPrimerosPasos = (v: unknown): v is ServicioPrimerosPasos =>
  typeof v === 'string' && (SERVICIOS_PRIMEROS_PASOS as readonly string[]).includes(v);

/** Perfiles rápidos del paso 3, en el orden en que se muestran. */
export const PERFILES_STACK = [
  'php',
  'wordpress',
  'node',
  'python',
  'go',
  'rust',
  'personalizado',
] as const;
export type PerfilStack = (typeof PERFILES_STACK)[number];

export interface DefPerfilStack {
  /** Casillas que el perfil deja marcadas. */
  componentes: readonly ComponenteStack[];
  base: BaseStack;
}

/** Cada perfil solo premarca: el usuario puede cambiar cualquier casilla después. */
export const PERFILES: Readonly<Record<PerfilStack, DefPerfilStack>> = {
  php: { componentes: ['php', 'composer'], base: BASE_POR_OMISION },
  wordpress: { componentes: ['php'], base: BASE_POR_OMISION },
  node: { componentes: ['node'], base: 'ninguna' },
  python: { componentes: ['python'], base: 'ninguna' },
  go: { componentes: ['go'], base: 'ninguna' },
  rust: { componentes: ['rust'], base: 'ninguna' },
  personalizado: { componentes: [], base: 'ninguna' },
};

/** Servicios que instala una elección del paso 3 (sin repetir y en un orden estable). */
export function serviciosDeEleccion(
  componentes: readonly ComponenteStack[],
  base: BaseStack,
): ServicioPrimerosPasos[] {
  const lista: ServicioPrimerosPasos[] = COMPONENTES_STACK.filter((c) => componentes.includes(c));
  if (base !== 'ninguna') lista.push(base);
  return lista;
}

/**
 * Rama preferida de un servicio cuando hay varias: MySQL 8.4 es la LTS. Si el catálogo no la
 * tiene (o no tiene huella), se cae a la regla general.
 */
export const RAMA_PREFERIDA: Readonly<Partial<Record<ServicioPrimerosPasos, string>>> = {
  mysql: '8.4',
};

/**
 * ¿Tiene huella oficial? La misma regla que la fila «Instalar» de Servicios: SHA-256/512
 * publicada, huella que se pide a la fuente al instalar, o firma PGP de la fuente (que verifica
 * su lista de sumas SHA-256).
 */
export function tieneHuellaOficial(v: VersionDisponible): boolean {
  return fuenteFirmaDe(v) !== null || v.huellaDiferida === true || huellaFuerte(huellaDe(v));
}

const rama = (v: VersionDisponible): string =>
  v.rama ?? /^(\d+\.\d+)/.exec(v.version)?.[1] ?? v.version;

function compararVersiones(a: string, b: string): number {
  const pa = a.split(/[.-]/).map((x) => Number.parseInt(x, 10) || 0);
  const pb = b.split(/[.-]/).map((x) => Number.parseInt(x, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pb[i] ?? 0) - (pa[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
}

/**
 * La versión que el asistente propone para un servicio: solo entre las que tienen huella oficial
 * y no son previews ni ramas sin soporte. Primero la rama preferida; si no, la más nueva LTS; si
 * no, la más nueva. null si ninguna sirve (el servicio no se ofrece).
 */
export function versionPrimerosPasos(
  servicio: ServicioPrimerosPasos,
  versiones: readonly VersionDisponible[],
): VersionDisponible | null {
  const validas = versiones
    .filter((v) => v.servicio === servicio)
    .filter((v) => v.soporte !== 'preview' && v.soporte !== 'fin')
    .filter(tieneHuellaOficial)
    .sort((a, b) => compararVersiones(a.version, b.version));
  const preferida = RAMA_PREFERIDA[servicio];
  if (preferida) {
    const v = validas.find((x) => rama(x) === preferida);
    if (v) return v;
  }
  // La «LTS» de Composer (2.2) es la rama para PHP 5.3–7.1: con un PHP actual va la más nueva.
  if (servicio === 'composer') return validas[0] ?? null;
  return validas.find((v) => v.soporte === 'lts') ?? validas[0] ?? null;
}
