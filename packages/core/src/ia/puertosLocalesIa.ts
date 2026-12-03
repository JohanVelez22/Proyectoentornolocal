import { ErrorWolf } from '../errores';
import { NOMBRE_SERVICIO, puertosFijos } from '../servicios/definicion';
import { puertosConfigurados } from '../servicios/instancias';
import { ErrorPuertoOcupado } from '../servicios/nginx';
import { IDS_LOCAL_IA, PUERTOS_LOCALES_IA, type Config, type IdLocalIa } from '../tipos';

/**
 * Puerto y «Encender al iniciar» de LM Studio y OmniRoute, con la misma forma que un servicio de
 * datos (`Config.servicios.localesIa`). Cambiar el puerto NUNCA cambia la interfaz: los dos se
 * ligan siempre a 127.0.0.1 (OmniRoute, además, con su clave obligatoria).
 *
 * Validación de un puerto nuevo (antes de guardarlo):
 *  - entero entre 1024 y 65535 (por debajo hacen falta privilegios en macOS y Linux, y la app
 *    nunca pide sudo ni administrador para esto);
 *  - no asignado a otro servicio de WolfCore Dev (Nginx, HTTPS, FTP, PHP, bases de datos, el otro
 *    servidor de IA…): se dice a cuál;
 *  - libre: si otro programa lo usa se dice cuál (PID y nombre del proceso, con la utilidad de la
 *    plataforma) y se propone otro libre. Si está libre, no se avisa de nada.
 */
export const NOMBRE_LOCAL_IA: Record<IdLocalIa, string> = {
  lmstudio: 'LM Studio',
  omniroute: 'OmniRoute',
};
export const HOST_LOCAL_IA = '127.0.0.1';

export const esIdLocalIa = (x: unknown): x is IdLocalIa =>
  typeof x === 'string' && (IDS_LOCAL_IA as readonly string[]).includes(x);

/** URL base compatible con OpenAI de un servidor local en `puerto` (siempre 127.0.0.1). */
export const urlBaseLocalIa = (puerto: number): string => `http://${HOST_LOCAL_IA}:${puerto}/v1`;

export const puertoLocalIa = (cfg: Config, id: IdLocalIa): number =>
  cfg.servicios.localesIa?.[id]?.puerto ?? PUERTOS_LOCALES_IA[id];

/** Otro servicio de WolfCore Dev que ya tiene asignado `puerto` (su nombre), o null. */
export function asignadoAOtro(puerto: number, cfg: Config, id: IdLocalIa): string | null {
  if (cfg.servicios.nginx.puerto === puerto) return 'Nginx';
  if (cfg.servicios.apache?.puerto === puerto) return 'Apache';
  const fijo = puertosFijos(cfg).find((f) => puerto >= f.desde && puerto <= f.hasta);
  if (fijo) return fijo.nombre;
  for (const p of puertosConfigurados(cfg)) {
    if (p.puerto === puerto) return NOMBRE_SERVICIO[p.servicio];
  }
  for (const otro of IDS_LOCAL_IA) {
    if (otro !== id && puertoLocalIa(cfg, otro) === puerto) return NOMBRE_LOCAL_IA[otro];
  }
  return null;
}

export interface DepsPuertoLocalIa {
  quienUsaPuerto: (puerto: number) => Promise<{ pid: number; nombre: string } | null>;
  /** PID del proceso propio en ese puerto (el OmniRoute gestionado): no cuenta como ajeno. */
  pidPropio?: () => number | null;
}

/** Comprueba un puerto nuevo; lanza con el motivo (y, si está ocupado, quién lo usa). */
export async function validarPuertoLocalIa(
  id: IdLocalIa,
  puerto: unknown,
  cfg: Config,
  d: DepsPuertoLocalIa,
): Promise<number> {
  if (typeof puerto !== 'number' || !Number.isInteger(puerto) || puerto < 1024 || puerto > 65535) {
    throw new ErrorWolf(
      'servicios.puerto_invalido',
      'El puerto debe ser un número entre 1024 y 65535.',
    );
  }
  const otro = asignadoAOtro(puerto, cfg, id);
  if (otro !== null) {
    throw new ErrorWolf(
      'servicios.puerto_asignado',
      `El puerto ${puerto} ya está asignado a ${otro}.`,
      {
        puerto,
        otro,
      },
    );
  }
  const uso = await d.quienUsaPuerto(puerto);
  if (uso && uso.pid !== d.pidPropio?.()) {
    throw new ErrorPuertoOcupado(
      puerto,
      uso.pid,
      uso.nombre,
      await alternativo(puerto, cfg, id, d),
    );
  }
  return puerto;
}

/** Un puerto cercano, libre y sin asignar, para proponerlo (undefined si no hay). */
async function alternativo(
  puerto: number,
  cfg: Config,
  id: IdLocalIa,
  d: DepsPuertoLocalIa,
): Promise<number | undefined> {
  for (let c = puerto + 1; c <= Math.min(65535, puerto + 20); c++) {
    if (asignadoAOtro(c, cfg, id) !== null) continue;
    if ((await d.quienUsaPuerto(c).catch(() => null)) === null) return c;
  }
  return undefined;
}

export interface DepsArranqueLocalesIa {
  lmStudio: { iniciarServidor(confirmado: true): Promise<unknown> };
  omniRoute: { iniciar(o: { confirmado: true }): Promise<unknown> };
  /** El proceso principal ya dio la clave de OmniRoute (sin ella no se arranca). */
  hayClaveOmniRoute: () => boolean;
  /** false si la app se está cerrando. */
  seguir: () => boolean;
  esperar?: (ms: number) => Promise<void>;
  mensajeDe: (e: unknown) => string;
}

/**
 * «Encender al iniciar WolfCore Dev» de LM Studio y OmniRoute: el MISMO camino que los botones
 * (127.0.0.1; OmniRoute con su clave obligatoria, que se espera un poco si el proceso principal
 * aún no la dio: sin clave `iniciar` falla y no se arranca nada). Devuelve los errores.
 */
export async function arrancarLocalesIa(cfg: Config, d: DepsArranqueLocalesIa): Promise<string[]> {
  const errores: string[] = [];
  const pedido = (id: IdLocalIa): boolean => cfg.servicios.localesIa?.[id]?.autoIniciar === true;
  const esperar = d.esperar ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  if (pedido('lmstudio') && d.seguir()) {
    try {
      await d.lmStudio.iniciarServidor(true);
    } catch (e) {
      errores.push(`LM Studio: ${d.mensajeDe(e)}`);
    }
  }
  if (pedido('omniroute') && d.seguir()) {
    for (let i = 0; i < 20 && !d.hayClaveOmniRoute() && d.seguir(); i++) await esperar(500);
    try {
      await d.omniRoute.iniciar({ confirmado: true });
    } catch (e) {
      errores.push(`OmniRoute: ${d.mensajeDe(e)}`);
    }
  }
  return errores;
}
