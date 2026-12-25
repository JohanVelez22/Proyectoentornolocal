import path from 'node:path';

/**
 * pgAdmin 4 viaja DENTRO del zip oficial de PostgreSQL (EnterpriseDB, solo Windows), ya con huella
 * SHA-256. No se descarga aparte. Queda en `<instalación>/pgsql/pgAdmin 4/` con tres piezas: la
 * ventana (`runtime`), su Python (`python`) y el servidor (`web`). En Linux y macOS el zip no trae
 * pgAdmin: se usa el del sistema (`pgadmin4` en el PATH) si está, y si no, un contenedor.
 * Aquí nunca pasa la contraseña: pgAdmin se abre sin argumentos.
 *
 * `runtime/resources/default_app.asar` NO cuenta (1.0.2): es la ventana de bienvenida de Electron y
 * no se usa porque existe `resources/app`. pgAdmin arranca y responde sin él (comprobado con la
 * 17.12). Además Electron contesta ENOENT al preguntar por un `.asar`, aunque esté en el disco.
 */

/** Carpeta de pgAdmin dentro de la instalación de PostgreSQL (con `/`, como en el zip). */
export const CARPETA_PGADMIN = 'pgsql/pgAdmin 4';

export interface RutasPgAdmin {
  /** Ejecutable de pgAdmin dentro de una instalación de PostgreSQL de Windows. */
  exe: string;
  /** Todo lo que tiene que estar para que abra (incluido el ejecutable). */
  necesarios: string[];
}

/** Rutas de pgAdmin dentro de una instalación de PostgreSQL (`binPostgres` = carpeta de la versión). */
export function rutasPgAdmin(binPostgres: string): RutasPgAdmin {
  const raiz = path.join(binPostgres, ...CARPETA_PGADMIN.split('/'));
  const exe = path.join(raiz, 'runtime', 'pgAdmin4.exe');
  return {
    exe,
    necesarios: [
      exe,
      path.join(raiz, 'runtime', 'resources', 'app', 'package.json'),
      path.join(raiz, 'python', 'python.exe'),
      path.join(raiz, 'web', 'pgAdmin4.py'),
    ],
  };
}

/** Dónde queda pgAdmin con los paquetes oficiales de pgadmin.org. */
const RUTA_OFICIAL: Partial<Record<NodeJS.Platform, string>> = {
  linux: '/usr/pgadmin4/bin/pgadmin4',
  darwin: '/Applications/pgAdmin 4.app/Contents/MacOS/pgAdmin 4',
};

export type EstadoPgAdmin =
  /** Windows: están todas sus piezas; se puede abrir. */
  | { estado: 'listo'; ruta: string }
  /** Windows: falta alguna pieza; hay que volver a poner su carpeta. */
  | { estado: 'reparar' }
  /** Linux/macOS: hay un `pgadmin4` del sistema; se puede abrir. */
  | { estado: 'sistema'; ruta: string }
  /** Linux/macOS sin `pgadmin4`, o Windows sin PostgreSQL: no se puede abrir desde aquí. */
  | { estado: 'no_disponible' };

export interface DepsEstadoPgAdmin {
  /** Sistema operativo (se inyecta; el núcleo pasa el real). */
  sistema: NodeJS.Platform;
  /** Carpeta de la instalación de PostgreSQL (la de la versión), o null si no hay ninguna. */
  binPostgres: string | null;
  /** ¿Existe el archivo? */
  existe(ruta: string): Promise<boolean>;
  /** Ruta de un programa en el PATH del sistema, o null (solo se usa fuera de Windows). */
  enPath(programa: string): Promise<string | null>;
}

/**
 * En qué estado está pgAdmin para esta instalación. No lanza nada ni toca disco por su cuenta: todo
 * el acceso al sistema entra por `deps`, para poder probarlo sin binarios.
 */
export async function estadoPgAdmin(d: DepsEstadoPgAdmin): Promise<EstadoPgAdmin> {
  if (d.sistema === 'win32') {
    if (!d.binPostgres) return { estado: 'no_disponible' };
    const { exe, necesarios } = rutasPgAdmin(d.binPostgres);
    for (const r of necesarios) if (!(await d.existe(r))) return { estado: 'reparar' };
    return { estado: 'listo', ruta: exe };
  }
  // Los instaladores oficiales no lo ponen en el PATH: se mira también donde lo dejan.
  const oficial = RUTA_OFICIAL[d.sistema];
  if (oficial && (await d.existe(oficial))) return { estado: 'sistema', ruta: oficial };
  const ruta = await d.enPath('pgadmin4');
  return ruta ? { estado: 'sistema', ruta } : { estado: 'no_disponible' };
}
