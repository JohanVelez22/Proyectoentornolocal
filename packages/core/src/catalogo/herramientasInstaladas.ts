import { INTERRUPTOR, SERVICIOS_VERSIONES, type ServicioVersiones } from './tablaVersiones';

/**
 * Lo que se instala pero no se enciende: lenguajes (Node.js, Python, Go, Java…) y herramientas
 * de línea de órdenes (Composer, cloudflared, ngrok). Sale de `INTERRUPTOR`, la misma tabla que
 * usa la pestaña Versiones, para que las dos pantallas no puedan discrepar.
 */
export const SERVICIOS_SIN_PROCESO: readonly ServicioVersiones[] = SERVICIOS_VERSIONES.filter(
  (s) => INTERRUPTOR[s] === 'ninguno',
);

/** Un lenguaje o herramienta con lo que hay instalado y la versión que usan los proyectos nuevos. */
export interface HerramientaInstalada {
  servicio: ServicioVersiones;
  /** Versiones instaladas (vacío = sin instalar). */
  versiones: string[];
  /** La predeterminada si está instalada; si no, la más nueva instalada. Null sin ninguna. */
  activa: string | null;
}

export interface DepsHerramientasInstaladas {
  instaladas: (servicio: ServicioVersiones) => Promise<string[]>;
  preferida: (servicio: ServicioVersiones, instaladas: string[]) => Promise<string | null>;
}

/**
 * Resumen para la pantalla Servicios: solo mira el disco y la configuración (no consulta el
 * catálogo en línea), así que responde al momento y sin conexión.
 */
export function resumirHerramientas(
  deps: DepsHerramientasInstaladas,
): Promise<HerramientaInstalada[]> {
  return Promise.all(
    SERVICIOS_SIN_PROCESO.map(async (servicio) => {
      const versiones = await deps.instaladas(servicio);
      return {
        servicio,
        versiones,
        activa: versiones.length ? await deps.preferida(servicio, versiones) : null,
      };
    }),
  );
}
