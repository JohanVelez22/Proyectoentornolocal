import { open, readFile, stat } from 'node:fs/promises';
import net from 'node:net';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import { enmascararSecretos } from '../patronesSecretos';
import type { DefProceso, EstadoProceso } from '../procesos/supervisor';

/**
 * OmniRoute (G1b, ronda «OmniRoute usable»): una pasarela local compatible con OpenAI (paquete
 * `omniroute` de npm, licencia MIT, github.com/cheaper-inference/OmniRoute).
 *
 * - Detección (solo lectura): mira si el paquete está en el npm global del usuario (su
 *   `package.json`) y si algo escucha en `127.0.0.1:20128`, el puerto de su README.
 * - Arranque gestionado (a pedido del usuario, con `confirmado`): ejecuta el script del paquete
 *   (`bin.omniroute` de su package.json) con un `node` de ruta absoluta, sin shell y con los
 *   argumentos en un arreglo, a través del `Supervisor` (sin ventana, registro propio, Job de la
 *   app: muere con WolfCore Dev). Lo liga a 127.0.0.1 con `OMNIROUTE_SERVER_HOST`, la variable
 *   que su CLI documenta (`bin/cli/utils/serverHost.mjs`; por defecto escucha en 0.0.0.0).
 * - Parada: solo el proceso que arrancó WolfCore Dev (el id del supervisor, que verifica PID y
 *   ejecutable antes de matar su árbol). Un OmniRoute que el usuario arrancó por su cuenta nunca
 *   se toca.
 * Nunca lo instala ni toca su configuración ni sus datos.
 */

export const PAQUETE_OMNIROUTE = 'omniroute';
/** Puerto por defecto que documenta su README. */
export const PUERTO_OMNIROUTE = 20128;
/** Única interfaz en la que WolfCore Dev lo arranca. */
export const HOST_OMNIROUTE = '127.0.0.1';
/** URL base que se ofrece como proveedor (127.0.0.1 equivale al `localhost` de su documentación). */
export const URL_BASE_OMNIROUTE = `http://${HOST_OMNIROUTE}:${PUERTO_OMNIROUTE}/v1`;
/** Panel web de OmniRoute. */
export const URL_PANEL_OMNIROUTE = `http://${HOST_OMNIROUTE}:${PUERTO_OMNIROUTE}/dashboard`;
/** Página del panel donde se crean y copian sus claves de API («Endpoints»). */
export const URL_CLAVES_OMNIROUTE = `${URL_PANEL_OMNIROUTE}/endpoint`;
export const DOCUMENTACION_OMNIROUTE = 'https://github.com/cheaper-inference/OmniRoute';
/** Cuánto se espera a que el puerto conteste antes de darlo por cerrado. */
export const PLAZO_SONDEO_MS = 800;
/** Id del proceso en el supervisor (y nombre del registro). */
export const ID_PROCESO_OMNIROUTE = 'omniroute';
/** Líneas del registro que se muestran. */
export const LINEAS_REGISTRO_OMNIROUTE = 30;
/** Bytes del final del registro que se leen (el registro puede crecer mucho). */
const BYTES_COLA_REGISTRO = 64 * 1024;

/**
 * Argumentos del CLI de OmniRoute (sin el script): `serve` explícito, el puerto documentado, sin
 * abrir el navegador y sin icono de bandeja (el proceso lo gestiona WolfCore Dev).
 */
export const ARGUMENTOS_OMNIROUTE: readonly string[] = [
  'serve',
  '--port',
  String(PUERTO_OMNIROUTE),
  '--no-open',
  '--no-tray',
];
/** El mismo arranque escrito para copiarlo en una terminal (el binario de npm, en el PATH). */
export const COMANDO_OMNIROUTE = `omniroute ${ARGUMENTOS_OMNIROUTE.join(' ')}`;
/** Variables que fijan dónde escucha: siempre en el bucle local. */
export const ENTORNO_OMNIROUTE: Readonly<Record<string, string>> = {
  OMNIROUTE_SERVER_HOST: HOST_OMNIROUTE,
};

export interface EstadoOmniRoute {
  /** El paquete `omniroute` está instalado de forma global en npm. */
  instalado: boolean;
  /** Su versión (del `package.json`); null si no se leyó. */
  version: string | null;
  /** Algo acepta conexiones en 127.0.0.1:20128 (no se comprueba que sea OmniRoute). */
  escuchando: boolean;
  puerto: number;
  urlBase: string;
  /** Panel web y página de claves (solo útiles si escucha). */
  urlPanel?: string;
  urlClaves?: string;
  /** Lo arrancó WolfCore Dev y sigue bajo su control (solo entonces se puede detener desde aquí). */
  gestionado?: boolean;
  /** Estado del proceso gestionado (`apagado` si WolfCore Dev no arrancó ninguno). */
  proceso?: EstadoProceso;
  /** Últimas líneas de su registro, sin códigos de color ni secretos. */
  registro?: string[];
  /** Interfaz a la que se liga al arrancarlo desde WolfCore Dev. */
  host?: string;
  /** Comando para arrancarlo a mano. */
  comando?: string;
  /** Se arrancó pero no se pudo atar al ciclo de vida de la app (seguiría vivo si la app se cae). */
  sinAtar?: boolean;
}

export interface DepsOmniRoute {
  /** Prefijos de `npm install -g` del usuario. */
  carpetasNpmGlobal: () => string[];
  /** Lee un archivo de texto (para pruebas). */
  leer?: (ruta: string) => Promise<string>;
  /** ¿Acepta conexiones el puerto del bucle local? (para pruebas). */
  sondear?: (puerto: number) => Promise<boolean>;
}

/** Conexión TCP a 127.0.0.1 que se abre y se cierra de inmediato; no envía ni lee nada. */
export function sondearPuertoLocal(puerto: number, plazoMs = PLAZO_SONDEO_MS): Promise<boolean> {
  return new Promise((resolver) => {
    const s = net.createConnection({ host: HOST_OMNIROUTE, port: puerto });
    let hecho = false;
    const fin = (r: boolean): void => {
      if (hecho) return;
      hecho = true;
      s.destroy();
      resolver(r);
    };
    s.setTimeout(plazoMs, () => fin(false));
    s.once('connect', () => fin(true));
    s.once('error', () => fin(false));
  });
}

export interface PaqueteOmniRoute {
  /** Carpeta del paquete. */
  dir: string;
  version: string | null;
  /** Script del binario `omniroute` (ruta absoluta dentro del paquete); null si no se declara. */
  script: string | null;
}

/** El binario `omniroute` que declara el package.json, sin salir de la carpeta del paquete. */
export function scriptDelPaquete(dir: string, pj: Record<string, unknown>): string | null {
  const bin = pj['bin'];
  const rel =
    typeof bin === 'string'
      ? bin
      : bin && typeof bin === 'object'
        ? (bin as Record<string, unknown>)[PAQUETE_OMNIROUTE]
        : undefined;
  if (typeof rel !== 'string' || rel === '' || rel.includes('\0')) return null;
  const ruta = path.resolve(dir, rel);
  const relativa = path.relative(dir, ruta);
  if (relativa === '' || relativa.startsWith('..') || path.isAbsolute(relativa)) return null;
  return ruta;
}

/** Busca el paquete en los prefijos del npm global (Windows: `node_modules`; otros: `lib/…`). */
export async function localizarOmniRoute(
  prefijos: string[],
  leer: (ruta: string) => Promise<string> = (r) => readFile(r, 'utf8'),
): Promise<PaqueteOmniRoute | null> {
  for (const prefijo of prefijos) {
    for (const dir of [
      path.join(prefijo, 'node_modules', PAQUETE_OMNIROUTE),
      path.join(prefijo, 'lib', 'node_modules', PAQUETE_OMNIROUTE),
    ]) {
      try {
        const pj = JSON.parse(await leer(path.join(dir, 'package.json'))) as Record<
          string,
          unknown
        >;
        if (pj['name'] !== PAQUETE_OMNIROUTE) continue;
        return {
          dir,
          version: typeof pj['version'] === 'string' ? pj['version'] : null,
          script: scriptDelPaquete(dir, pj),
        };
      } catch {
        // No está en ese prefijo.
      }
    }
  }
  return null;
}

export async function detectarOmniRoute(d: DepsOmniRoute): Promise<EstadoOmniRoute> {
  const paquete = await localizarOmniRoute(d.carpetasNpmGlobal(), d.leer);
  const sondear = d.sondear ?? sondearPuertoLocal;
  let escuchando = false;
  try {
    escuchando = await sondear(PUERTO_OMNIROUTE);
  } catch {
    escuchando = false;
  }
  return {
    instalado: paquete !== null,
    version: paquete?.version ?? null,
    escuchando,
    puerto: PUERTO_OMNIROUTE,
    urlBase: URL_BASE_OMNIROUTE,
  };
}

/** Proceso que lanza el supervisor: `node <script> serve …`, sin shell, ligado a 127.0.0.1. */
export function defProcesoOmniRoute(o: {
  node: string;
  paquete: { dir: string; script: string };
  log: string;
}): DefProceso {
  return {
    id: ID_PROCESO_OMNIROUTE,
    nombre: 'OmniRoute',
    comando: o.node,
    args: [o.paquete.script, ...ARGUMENTOS_OMNIROUTE],
    cwd: o.paquete.dir,
    env: { ...ENTORNO_OMNIROUTE },
    // Un puerto o interfaz de la sesión del usuario no debe cambiar dónde escucha.
    quitarEntorno: ['OMNIROUTE_SERVER_HOST', 'API_PORT', 'DASHBOARD_PORT', 'OMNIROUTE_PORT'],
    // Solo informativo: la sonda de salud del supervisor no lo mata si tarda en arrancar.
    puertoInformativo: PUERTO_OMNIROUTE,
    log: o.log,
    reiniciar: false,
    // node.exe es un ejecutable común: al readoptar se exige la misma hora de creación.
    exigirInicio: true,
    moriConApp: true,
    filtrarLog: limpiarRegistro,
  };
}

/** Quita colores ANSI y enmascara secretos (claves, contraseñas, tokens) de cada línea. */
export function limpiarRegistro(lineas: string[]): string[] {
  return lineas
    .map((l) =>
      enmascararSecretos(
        // eslint-disable-next-line no-control-regex
        l.replace(/\x1b\[[0-9;?]*[A-Za-z]/g, '').replace(/[\x00-\x08\x0b-\x1f\x7f]/g, ''),
      )
        // Claves con forma de API key que no llevan nombre delante (sk-…, or-…, Bearer …).
        .replace(/\b(Bearer\s+)[A-Za-z0-9._~+/=-]{8,}/gi, '$1***')
        .replace(/\b(sk|or|ak|key)-[A-Za-z0-9_-]{12,}/gi, '$1-***')
        .trimEnd(),
    )
    .filter((l) => l.trim() !== '');
}

/** Últimas líneas del registro (lee solo el final del archivo); [] si no existe. */
export async function colaRegistro(
  ruta: string,
  lineas = LINEAS_REGISTRO_OMNIROUTE,
): Promise<string[]> {
  try {
    const st = await stat(ruta);
    const desde = Math.max(0, st.size - BYTES_COLA_REGISTRO);
    const f = await open(ruta, 'r');
    try {
      const buf = Buffer.alloc(st.size - desde);
      await f.read(buf, 0, buf.length, desde);
      let partes = buf.toString('utf8').split(/\r?\n/);
      // La primera puede venir cortada a la mitad.
      if (desde > 0) partes = partes.slice(1);
      return limpiarRegistro(partes).slice(-lineas);
    } finally {
      await f.close();
    }
  } catch {
    return [];
  }
}

/** Lo que el gestor necesita del supervisor (solo el id de OmniRoute). */
export interface SupervisorOmniRoute {
  iniciar(def: DefProceso): Promise<void>;
  detener(id: string): Promise<void>;
  estado(id: string): EstadoProceso;
  pid(id: string): number | null;
  sinAtar(id: string): boolean;
}

export interface DepsGestorOmniRoute extends DepsOmniRoute {
  supervisor: SupervisorOmniRoute;
  /** `node` de ruta absoluta con el que se ejecuta el script (null si no hay ninguno). */
  node: () => Promise<string | null>;
  /** Ruta del registro de su salida. */
  log: string;
  /** Lee la cola del registro (para pruebas). */
  cola?: (ruta: string) => Promise<string[]>;
  /** Abre una terminal visible con el comando (opcional: si falta, la interfaz ofrece copiarlo). */
  abrirTerminal?: (comando: string[], env: Record<string, string>) => Promise<void>;
}

/** Errores con código del catálogo; `detalle` nunca lleva secretos (sale del registro limpio). */
function errorOmni(
  codigo:
    | 'ia.omniroute_sin_confirmar'
    | 'ia.omniroute_no_instalado'
    | 'ia.omniroute_sin_node'
    | 'ia.omniroute_no_gestionado',
  mensaje: string,
): ErrorWolf {
  return new ErrorWolf(codigo, mensaje);
}

/**
 * Arranca, detiene y describe el OmniRoute que gestiona WolfCore Dev. El estado combina la
 * detección (paquete y puerto) con el proceso del supervisor y la cola de su registro.
 */
export class GestorOmniRoute {
  constructor(private readonly d: DepsGestorOmniRoute) {}

  private gestionado(): boolean {
    const e = this.d.supervisor.estado(ID_PROCESO_OMNIROUTE);
    return (
      (e === 'iniciando' || e === 'encendido') &&
      this.d.supervisor.pid(ID_PROCESO_OMNIROUTE) !== null
    );
  }

  async estado(): Promise<EstadoOmniRoute> {
    const base = await detectarOmniRoute(this.d);
    const proceso = this.d.supervisor.estado(ID_PROCESO_OMNIROUTE);
    const gestionado = this.gestionado();
    // El registro solo es de nuestro proceso: sin uno (o tras un error) se enseña el último.
    const registro = await (this.d.cola ?? colaRegistro)(this.d.log);
    return {
      ...base,
      urlPanel: URL_PANEL_OMNIROUTE,
      urlClaves: URL_CLAVES_OMNIROUTE,
      gestionado,
      proceso,
      registro,
      host: HOST_OMNIROUTE,
      comando: COMANDO_OMNIROUTE,
      sinAtar: gestionado && this.d.supervisor.sinAtar(ID_PROCESO_OMNIROUTE),
    };
  }

  private async preparar(): Promise<{ node: string; paquete: { dir: string; script: string } }> {
    const paquete = await localizarOmniRoute(this.d.carpetasNpmGlobal(), this.d.leer);
    if (!paquete?.script) {
      throw errorOmni(
        'ia.omniroute_no_instalado',
        'OmniRoute no está instalado en el npm global (npm install -g omniroute).',
      );
    }
    const node = await this.d.node();
    if (!node || !path.isAbsolute(node)) {
      throw errorOmni('ia.omniroute_sin_node', 'No se encontró Node para ejecutar OmniRoute.');
    }
    return { node, paquete: { dir: paquete.dir, script: paquete.script } };
  }

  /**
   * Arranca OmniRoute como proceso propio (solo con `confirmado === true`). Si algo ya escucha en
   * el puerto no lanza otro: puede ser el OmniRoute del usuario, que no se toca.
   */
  async iniciar(o: { confirmado?: boolean }): Promise<EstadoOmniRoute> {
    if (o.confirmado !== true) {
      throw errorOmni('ia.omniroute_sin_confirmar', 'Confirme el arranque de OmniRoute.');
    }
    if (this.gestionado()) return this.estado();
    const sondear = this.d.sondear ?? sondearPuertoLocal;
    if (await sondear(PUERTO_OMNIROUTE).catch(() => false)) {
      throw new ErrorWolf(
        'ia.omniroute_ya_escucha',
        `Ya hay algo escuchando en ${HOST_OMNIROUTE}:${PUERTO_OMNIROUTE}.`,
        { puerto: PUERTO_OMNIROUTE },
      );
    }
    const p = await this.preparar();
    try {
      await this.d.supervisor.iniciar(defProcesoOmniRoute({ ...p, log: this.d.log }));
    } catch (e) {
      const cola = await (this.d.cola ?? colaRegistro)(this.d.log);
      const crudo = cola.slice(-3).join(' · ') || (e instanceof Error ? e.message : String(e));
      // Nunca sube un secreto del registro, ni en el mensaje ni en los datos.
      const detalle = limpiarRegistro([crudo]).join(' ').slice(0, 400);
      throw new ErrorWolf('ia.omniroute_fallo', `No se pudo iniciar OmniRoute: ${detalle}`, {
        detalle,
      });
    }
    return this.estado();
  }

  /** Detiene solo el OmniRoute que arrancó WolfCore Dev (nunca uno ajeno). */
  async detener(o: { confirmado?: boolean }): Promise<EstadoOmniRoute> {
    if (o.confirmado !== true) {
      throw errorOmni('ia.omniroute_sin_confirmar', 'Confirme la parada de OmniRoute.');
    }
    if (this.d.supervisor.estado(ID_PROCESO_OMNIROUTE) === 'apagado') {
      throw errorOmni(
        'ia.omniroute_no_gestionado',
        'Este OmniRoute no lo arrancó WolfCore Dev: deténgalo desde donde lo inició.',
      );
    }
    await this.d.supervisor.detener(ID_PROCESO_OMNIROUTE);
    return this.estado();
  }

  /**
   * Alternativa visible: abre una terminal que ejecuta el mismo comando (ligado a 127.0.0.1). Ese
   * proceso es del usuario: WolfCore Dev no lo gestiona ni lo detiene.
   */
  async abrirTerminal(o: { confirmado?: boolean }): Promise<void> {
    if (o.confirmado !== true) {
      throw errorOmni('ia.omniroute_sin_confirmar', 'Confirme la apertura de la terminal.');
    }
    if (!this.d.abrirTerminal) {
      throw new ErrorWolf('ia.omniroute_fallo', 'No hay una terminal disponible.', {
        detalle: 'terminal',
      });
    }
    const p = await this.preparar();
    await this.d.abrirTerminal([p.node, p.paquete.script, ...ARGUMENTOS_OMNIROUTE], {
      ...ENTORNO_OMNIROUTE,
    });
  }
}
