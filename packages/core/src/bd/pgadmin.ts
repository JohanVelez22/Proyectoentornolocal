import path from 'node:path';

/**
 * pgAdmin 4 viaja DENTRO del zip oficial de PostgreSQL (EnterpriseDB, solo Windows), ya con huella
 * SHA-256. No se descarga aparte. Queda en `<instalación>/pgsql/pgAdmin 4/runtime/pgAdmin4.exe`;
 * la app de Electron de pgAdmin necesita su `runtime/resources/default_app.asar` (lo saltaban las
 * extracciones anteriores a la 1.0.1). En Linux y macOS el zip no trae pgAdmin: se usa el del
 * sistema (`pgadmin4` en el PATH) si está, y si no se remite a pgadmin.org y al Explorador de datos.
 * Aquí nunca pasa la contraseña: pgAdmin se abre sin argumentos.
 */

const SUBRUTA = ['pgsql', 'pgAdmin 4', 'runtime'] as const;

export interface RutasPgAdmin {
  /** Ejecutable de pgAdmin dentro de una instalación de PostgreSQL de Windows. */
  exe: string;
  /** El `default_app.asar` de la app de Electron; si falta, pgAdmin arranca en blanco. */
  asar: string;
}

/** Rutas de pgAdmin dentro de una instalación de PostgreSQL (`binPostgres` = carpeta de la versión). */
export function rutasPgAdmin(binPostgres: string): RutasPgAdmin {
  const runtime = path.join(binPostgres, ...SUBRUTA);
  return {
    exe: path.join(runtime, 'pgAdmin4.exe'),
    asar: path.join(runtime, 'resources', 'default_app.asar'),
  };
}

export type EstadoPgAdmin =
  /** Windows: el ejecutable y su `.asar` están; se puede abrir. */
  | { estado: 'listo'; ruta: string }
  /** Windows: falta el ejecutable o su `.asar`; hay que reinstalar PostgreSQL. */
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
    const { exe, asar } = rutasPgAdmin(d.binPostgres);
    if ((await d.existe(exe)) && (await d.existe(asar))) return { estado: 'listo', ruta: exe };
    return { estado: 'reparar' };
  }
  const ruta = await d.enPath('pgadmin4');
  return ruta ? { estado: 'sistema', ruta } : { estado: 'no_disponible' };
}
