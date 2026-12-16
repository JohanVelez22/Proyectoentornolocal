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
 * - Clave obligatoria: siempre con `REQUIRE_API_KEY=true` (sin ella, cualquier programa del equipo
 *   o una web por DNS rebinding contra 127.0.0.1 gastaría las cuentas del usuario; OmniRoute no
 *   valida la cabecera Host en `/v1`). La clave la genera y la guarda cifrada el proceso principal
 *   (`claveOmniRoute`) y llega al proceso SOLO por entorno (`OMNIROUTE_API_KEY`, la clave de
 *   despliegue que OmniRoute acepta en `src/lib/db/apiKeys.ts`): nunca en argumentos, config,
 *   URLs ni registros.
 * - Parada: solo el proceso que arrancó WolfCore Dev (el id del supervisor, que verifica PID y
 *   ejecutable antes de matar su árbol). Un OmniRoute que el usuario arrancó por su cuenta nunca
 *   se toca.
 * - Instalación con UN botón (a pedido y con `confirmado`): `npm install -g omniroute` con el Node
 *   propio, en el prefijo de WolfCore Dev y con la configuración de npm vacía (el mismo camino que
 *   los agentes). Ese OmniRoute se arranca con el mismo Node que lo instaló (módulos nativos).
 * Nunca toca su configuración ni sus datos.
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

/**
 * Argumentos para el puerto configurado (20128 por defecto). El puerto es lo único que cambia: la
 * interfaz (127.0.0.1) y la clave obligatoria van por entorno y no dependen de él.
 */
export function argumentosOmniRoute(puerto: number): string[] {
  if (!Number.isInteger(puerto) || puerto < 1024 || puerto > 65535) {
    throw new Error('Puerto de OmniRoute no válido');
  }
  return ['serve', '--port', String(puerto), '--no-open', '--no-tray'];
}
export const urlBaseOmniRoute = (puerto: number): string => `http://${HOST_OMNIROUTE}:${puerto}/v1`;
const urlPanel = (puerto: number): string => `http://${HOST_OMNIROUTE}:${puerto}/dashboard`;
/** Variables fijas: escucha solo en el bucle local y exige una clave en cada petición. */
export const ENTORNO_OMNIROUTE: Readonly<Record<string, string>> = {
  OMNIROUTE_SERVER_HOST: HOST_OMNIROUTE,
  REQUIRE_API_KEY: 'true',
};
/** Variable por la que OmniRoute recibe la clave de despliegue (solo por entorno). */
export const VARIABLE_CLAVE_OMNIROUTE = 'OMNIROUTE_API_KEY';
/**
 * Variables de la sesión del usuario que no se heredan: cambiarían dónde escucha o pondrían otra
 * clave (`ROUTER_API_KEY` es su alias antiguo) o desactivarían la clave obligatoria.
 */
export const ENTORNO_QUITADO_OMNIROUTE: readonly string[] = [
  'OMNIROUTE_SERVER_HOST',
  'API_PORT',
  'DASHBOARD_PORT',
  'OMNIROUTE_PORT',
  'REQUIRE_API_KEY',
  VARIABLE_CLAVE_OMNIROUTE,
  'ROUTER_API_KEY',
];

/** Entorno del proceso: el fijo más la clave (que nunca va en los argumentos). */
export function entornoOmniRoute(clave: string): Record<string, string> {
  return { ...ENTORNO_OMNIROUTE, [VARIABLE_CLAVE_OMNIROUTE]: clave };
}

/**
 * Quita la clave de unas líneas: entera, sin su prefijo `sk-` y su parte aleatoria (lo que sigue a
 * `sk-wolfcore-`), además de las formas que enmascara `limpiarRegistro`.
 */
export function sinClaveOmniRoute(lineas: string[], clave: string): string[] {
  if (clave.length < 8) return lineas;
  const partes = [clave, clave.replace(/^sk-/, ''), clave.replace(/^sk-wolfcore-/, '')]
    .filter((p) => p.length >= 16)
    .sort((a, b) => b.length - a.length);
  return lineas.map((l) => partes.reduce((t, p) => t.split(p).join('***'), l));
}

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
  /** Lo que ejecuta «Instalar» (con el Node propio, en la carpeta de WolfCore Dev). */
  comandoInstalar?: string;
  /** Se arrancó pero no se pudo atar al ciclo de vida de la app (seguiría vivo si la app se cae). */
  sinAtar?: boolean;
  /**
   * Algo escucha en el puerto y no lo arrancó WolfCore Dev: no se sabe si exige clave (la interfaz
   * avisa de que cualquier programa del equipo podría usarlo).
   */
  ajeno?: boolean;
  /** El proceso gestionado exige la clave que generó WolfCore Dev (se configura sola). */
  claveWolfCore?: boolean;
}

export interface DepsOmniRoute {
  /** Prefijos de `npm install -g` del usuario. */
  carpetasNpmGlobal: () => string[];
  /** Lee un archivo de texto (para pruebas). */
  leer?: (ruta: string) => Promise<string>;
  /** ¿Acepta conexiones el puerto del bucle local? (para pruebas). */
  sondear?: (puerto: number) => Promise<boolean>;
  /** Puerto configurado (`Config.servicios.localesIa.omniroute.puerto`; 20128 por defecto). */
  puerto?: () => Promise<number>;
}

const puertoDe = async (d: DepsOmniRoute): Promise<number> =>
  d.puerto ? d.puerto() : PUERTO_OMNIROUTE;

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
  const puerto = await puertoDe(d);
  let escuchando = false;
  try {
    escuchando = await sondear(puerto);
  } catch {
    escuchando = false;
  }
  return {
    instalado: paquete !== null,
    version: paquete?.version ?? null,
    escuchando,
    puerto,
    urlBase: urlBaseOmniRoute(puerto),
  };
}

/** Proceso que lanza el supervisor: `node <script> serve …`, sin shell, ligado a 127.0.0.1. */
export function defProcesoOmniRoute(o: {
  node: string;
  paquete: { dir: string; script: string };
  log: string;
  /** Clave que exigirá (solo por entorno). */
  clave: string;
  /** Puerto configurado (20128 por defecto). */
  puerto?: number;
}): DefProceso {
  const puerto = o.puerto ?? PUERTO_OMNIROUTE;
  return {
    id: ID_PROCESO_OMNIROUTE,
    nombre: 'OmniRoute',
    comando: o.node,
    args: [o.paquete.script, ...argumentosOmniRoute(puerto)],
    cwd: o.paquete.dir,
    env: entornoOmniRoute(o.clave),
    // Ni el puerto, ni la interfaz, ni la clave de la sesión del usuario se heredan.
    quitarEntorno: [...ENTORNO_QUITADO_OMNIROUTE],
    // Solo informativo: la sonda de salud del supervisor no lo mata si tarda en arrancar.
    puertoInformativo: puerto,
    log: o.log,
    reiniciar: false,
    // node.exe es un ejecutable común: al readoptar se exige la misma hora de creación.
    exigirInicio: true,
    moriConApp: true,
    filtrarLog: (lineas) => limpiarRegistro(sinClaveOmniRoute(lineas, o.clave)),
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
  /**
   * Clave que exige el OmniRoute que arranca WolfCore Dev. La da el proceso principal (la genera
   * una vez y la guarda cifrada); el núcleo solo la usa en memoria. Sin ella no se arranca.
   */
  clave?: () => Promise<string>;
  /** Prefijo de npm de WolfCore Dev (si el paquete está ahí, se ejecuta con `nodePropio`). */
  prefijoPropio?: () => string;
  /** Node propio con el que se instaló en `prefijoPropio`. */
  nodePropio?: () => Promise<string | null>;
  /** `npm install -g omniroute` en `prefijoPropio` (lo da el núcleo). */
  instalarNpm?: () => Promise<void>;
}

/** Comando que se enseña antes de instalar (lo que hace `instalarNpm`). */
export const COMANDO_INSTALAR_OMNIROUTE = `npm install --global ${PAQUETE_OMNIROUTE}`;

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
      urlPanel: urlPanel(base.puerto),
      urlClaves: `${urlPanel(base.puerto)}/endpoint`,
      gestionado,
      proceso,
      registro,
      host: HOST_OMNIROUTE,
      comando: `omniroute ${argumentosOmniRoute(base.puerto).join(' ')}`,
      comandoInstalar: COMANDO_INSTALAR_OMNIROUTE,
      sinAtar: gestionado && this.d.supervisor.sinAtar(ID_PROCESO_OMNIROUTE),
      ajeno: base.escuchando && !gestionado,
      claveWolfCore: gestionado,
    };
  }

  /** La clave del proceso principal; sin almacén cifrado no se arranca OmniRoute sin clave. */
  private async clave(): Promise<string> {
    const clave = this.d.clave ? await this.d.clave() : '';
    if (typeof clave !== 'string' || clave.length < 32 || /[\s\0]/.test(clave)) {
      throw new ErrorWolf(
        'secretos.sin_cifrado',
        'No hay dónde guardar la clave de OmniRoute: no se arranca sin clave.',
      );
    }
    return clave;
  }

  private async preparar(): Promise<{ node: string; paquete: { dir: string; script: string } }> {
    const paquete = await localizarOmniRoute(this.d.carpetasNpmGlobal(), this.d.leer);
    if (!paquete?.script) {
      throw errorOmni(
        'ia.omniroute_no_instalado',
        'OmniRoute no está instalado en el npm global (npm install -g omniroute).',
      );
    }
    const propio = this.d.prefijoPropio?.();
    const rel = propio ? path.relative(propio, paquete.dir) : '..';
    const enPropio = rel !== '' && !rel.startsWith('..') && !path.isAbsolute(rel);
    const node = enPropio && this.d.nodePropio ? await this.d.nodePropio() : await this.d.node();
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
    const puerto = await puertoDe(this.d);
    if (await sondear(puerto).catch(() => false)) {
      throw new ErrorWolf(
        'ia.omniroute_ya_escucha',
        `Ya hay algo escuchando en ${HOST_OMNIROUTE}:${puerto}.`,
        { puerto },
      );
    }
    const p = await this.preparar();
    const clave = await this.clave();
    try {
      await this.d.supervisor.iniciar(
        defProcesoOmniRoute({ ...p, log: this.d.log, clave, puerto }),
      );
    } catch (e) {
      const cola = await (this.d.cola ?? colaRegistro)(this.d.log);
      const crudo = cola.slice(-3).join(' · ') || (e instanceof Error ? e.message : String(e));
      // Nunca sube un secreto del registro, ni en el mensaje ni en los datos.
      const detalle = limpiarRegistro(sinClaveOmniRoute([crudo], clave))
        .join(' ')
        .slice(0, 400);
      throw new ErrorWolf('ia.omniroute_fallo', `No se pudo iniciar OmniRoute: ${detalle}`, {
        detalle,
      });
    }
    return this.estado();
  }

  /**
   * Instala OmniRoute con UN botón (`npm install -g omniroute` con el Node propio, en el prefijo
   * de WolfCore Dev). Exige `confirmado === true`. Devuelve el estado para «Comprobar».
   */
  async instalar(o: { confirmado?: boolean }): Promise<EstadoOmniRoute> {
    if (o.confirmado !== true) {
      throw errorOmni('ia.omniroute_sin_confirmar', 'Confirme la instalación de OmniRoute.');
    }
    if (!this.d.instalarNpm) {
      throw errorOmni('ia.omniroute_no_instalado', 'No se puede instalar OmniRoute desde aquí.');
    }
    await this.d.instalarNpm();
    const e = await this.estado();
    if (!e.instalado) {
      throw errorOmni(
        'ia.omniroute_no_instalado',
        'OmniRoute no aparece instalado después de instalarlo.',
      );
    }
    return e;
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
    // La misma clave obligatoria, también solo por entorno (la línea visible no la lleva).
    await this.d.abrirTerminal(
      [p.node, p.paquete.script, ...argumentosOmniRoute(await puertoDe(this.d))],
      entornoOmniRoute(await this.clave()),
    );
  }
}
