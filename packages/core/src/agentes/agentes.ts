import { lstat, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import {
  ARGUMENTOS_SOLO_TEXTO,
  errorAsistente,
  leerLineaAsistente,
  type IdAsistenteAgente,
} from '../agenteCodigo/asistentes';
import { REGISTRO_NPM_AGENTES } from '../catalogo/catalogo';
import { ErrorWolf } from '../errores';
import { errorIa } from '../ia/errores';
import type { FetchIa } from '../ia/http';
import type { RegistroUsoIa } from '../ia/usoIa';
import type { EstadoLocales, LocalDetectado, MotorLocal } from '../lobo/localesIa';
import { lanzarPorLineas } from '../plataforma/lanzarPorLineas';
import {
  crearClienteIa,
  validarModeloIa,
  type ClienteIa,
  type ConfigProveedorIa,
} from '../ia/proveedores';
import { sanear } from '../proyectos/recetas';
import type { Ejecutor, PlataformaCompleta } from '../plataforma/tipos';
import type { DiffPreparado } from '../git/git';
import type { IdAppWinget } from '../plataforma/appsWingetWin';
import { CLAUDE_CODE } from './claudeCode';
import { ANTIGRAVITY } from './antigravity';
import { CODEX } from './codex';
import { COPILOT_CLI } from './copilotCli';
import { GEMINI_CLI } from './geminiCli';
import { OPENCODE } from './opencode';
import { QWEN_CODE } from './qwenCode';
import {
  entradaMcp,
  interpretarConfig,
  leerConfigAgente,
  seccionEfectiva,
  VARIABLE_TOKEN_MCP,
  type FormatoConfig,
  type ValorEntradaMcp,
} from './configArchivo';
import { HERMES } from './hermes';

export { IDS_AGENTE, type IdAgente } from './idsAgente';
import { IDS_AGENTE, type IdAgente } from './idsAgente';

/** Lo que define a cada agente (sus datos fijos: binario, paquete oficial, archivo, CLI). */
export interface DefAgente {
  id: IdAgente;
  nombre: string;
  /** Nombre del ejecutable sin sufijo. */
  binario: string;
  /** Paquete oficial de npm (null: WolfCore Dev no lo instala con npm). */
  paquete: string | null;
  /** Sin paquete de npm pero con paquete oficial de winget: se instala con él (un botón). */
  winget?: IdAppWinget;
  /**
   * El paquete necesita sus scripts de instalación (`postinstall`). Si no, se instala con
   * `--ignore-scripts`: ningún paquete de la cadena ejecuta código al instalarse.
   */
  scriptsInstalacion: boolean;
  /** Versión mayor mínima de Node que exige el agente (ausente: no exige ninguna). */
  nodeMinimo?: number;
  /** Guía oficial de instalación. */
  guia: string;
  /**
   * WolfCore Dev puede registrar su MCP en él. Falso si la documentación del agente no permite
   * tomar el token de una variable de entorno (escribirlo en su archivo está prohibido).
   */
  soportaMcp: boolean;
  formato: FormatoConfig;
  /** Sección de servidores MCP en su archivo. */
  seccion: string;
  /**
   * Sección de una versión nueva de su archivo (`mcp.servers` en la V2 de opencode): si esa tabla
   * existe, la entrada va ahí; si no, en `seccion`.
   */
  seccionAlterna?: string;
  archivoConfig(inicio: string): string;
  /** Otros archivos donde el agente puede tener el registro (solo se leen para detectarlo). */
  archivosConfigExtra?(inicio: string): string[];
  /** Carpetas donde suele quedar el ejecutable fuera del PATH. */
  carpetasConocidas(inicio: string): string[];
  /** Entrada `wolfcore` (con el token por variable, nunca escrito). */
  entradaMcp(url: string): ValorEntradaMcp;
  /**
   * Entrada `wolfcore` por el puente `wolf mcp` (stdio): el agente lanza el cliente `wolf` y no
   * hay token ni variable; la conexión sigue valiendo tras reiniciar WolfCore Dev. Sin esto, el
   * agente solo se conecta por HTTP.
   */
  entradaMcpPuente?(comandoWolf: string): ValorEntradaMcp;
  /** Variables con la clave del proveedor para ese agente; null si no lo admite. */
  variablesClave(p: ConfigProveedorIa, clave: string): Record<string, string> | null;
}

export const AGENTES: Record<IdAgente, DefAgente> = {
  'claude-code': CLAUDE_CODE,
  codex: CODEX,
  hermes: HERMES,
  opencode: OPENCODE,
  'gemini-cli': GEMINI_CLI,
  'qwen-code': QWEN_CODE,
  'copilot-cli': COPILOT_CLI,
  antigravity: ANTIGRAVITY,
};

/**
 * De dónde sale el agente: el prefijo de WolfCore Dev, el npm global del usuario (los dos se
 * leen de su package.json) o un ejecutable suelto (PATH, ~/.local/bin…).
 */
export type OrigenAgente = 'propio' | 'npm-usuario' | 'ejecutable';

export interface EstadoAgente {
  id: IdAgente;
  nombre: string;
  /** Paquete oficial de npm que instalaría WolfCore Dev (null: solo guía). */
  paquete: string | null;
  /** Archivo de configuración que tocan registrar y quitar el MCP (en la carpeta del usuario). */
  archivoConfig: string;
  instalado: boolean;
  ruta: string | null;
  /**
   * Versión del package.json. De un ejecutable suelto es null ("versión desconocida"): mirar el
   * estado nunca ejecuta programas del usuario; `Agentes.version` la pregunta a pedido.
   */
  version: string | null;
  origen: OrigenAgente | null;
  mcpRegistrado: boolean;
  /** WolfCore Dev puede registrar su MCP en el agente (si no, solo detección y guía). */
  mcpSoportado: boolean;
  /** WolfCore Dev puede instalarlo (paquete oficial de npm con el Node propio). */
  instalable: boolean;
  /** Se instala con winget (catálogo cerrado de `appsWinget`); null si no. */
  winget?: IdAppWinget | null;
  guia?: string;
}

/** Cómo se ejecuta un agente: el programa y los argumentos que van antes de los suyos. */
interface Lanzable {
  cmd: string;
  previos: string[];
  ruta: string;
  version: string | null;
  origen: OrigenAgente;
}

export interface DepsAgentes {
  plataforma: Pick<
    PlataformaCompleta,
    | 'carpetaInicio'
    | 'buscarEjecutable'
    | 'abrirTerminal'
    | 'nombreEjecutable'
    | 'carpetasNpmGlobal'
  >;
  exec: Ejecutor;
  /** Carpeta del Node propio más nuevo (con su npm), o null si no hay. */
  nodePropio(): Promise<string | null>;
  /** Prefijo de `npm install -g` de WolfCore Dev (dentro de su carpeta de datos). */
  carpetaAgentes(): string;
  /** `token()` devuelve '' cuando el servidor MCP está apagado: no se entrega ninguno. */
  mcp: { url(): Promise<string>; token(): Promise<string> };
  /** Carpeta del sitio (sale del id; `proyectos.no_existe` si no está). */
  sitio(id: string): Promise<{ carpeta: string }>;
  proveedorIa(id: string): Promise<ConfigProveedorIa>;
  diffPreparado(carpeta: string): Promise<DiffPreparado>;
  commitPreparado(carpeta: string, mensaje: string): Promise<void>;
  fetch?: FetchIa;
  ahora?: () => Date;
  /** Modelos de Ollama y LM Studio de este equipo (para el mensaje de commit con uno de ellos). */
  detectarLocales?(): Promise<EstadoLocales | null>;
  /** Solo pruebas: cómo se lanza un asistente y con qué entorno. */
  lanzar?: typeof lanzarPorLineas;
  entorno?: NodeJS.ProcessEnv;
  /** Historial de uso de IA (G2i): la sugerencia de commit se anota (solo cifras). */
  uso?: RegistroUsoIa;
}

/** Plazo de `npm install -g` (los agentes traen binarios grandes). */
export const PLAZO_INSTALAR_MS = 15 * 60_000;
const PLAZO_VERSION_MS = 10_000;
/** Tope de la respuesta del mensaje de commit. */
export const MAX_TOKENS_COMMIT = 300;
/** Un modelo local puede «pensar» antes de contestar y la ventana por omisión de Ollama es corta. */
export const MAX_TOKENS_COMMIT_LOCAL = 1024;
export const CONTEXTO_COMMIT_LOCAL = 8192;
/** La primera respuesta de un modelo local incluye cargarlo en memoria. */
const PLAZO_COMMIT_LOCAL_MS = 5 * 60_000;
export const PLAZO_COMMIT_ASISTENTE_MS = 3 * 60_000;
/** Modelos de Ollama que en realidad contestan en la nube: no cuentan como «de este equipo». */
const MODELO_EN_NUBE = /[:-]cloud$/i;
const CLAVE_VALIDA = /^[\x21-\x7e]{1,4096}$/;
const SCRIPT_NODE = /\.(?:c|m)?js$/i;
/**
 * Archivo de configuración de npm (vacío) que usa la instalación de agentes en lugar del
 * `.npmrc` del usuario y del global: ni su registro, ni su proxy, ni sus tokens, ni sus scripts.
 */
export const NPMRC_AGENTES = 'wolfcore-npmrc';
/**
 * Configuración GLOBAL de npm, aparte de la de usuario: npm 11 rechaza que `--userconfig` y
 * `--globalconfig` sean el mismo archivo («double-loading config … as "global", previously loaded as
 * "user"») y la instalación de los agentes fallaba.
 */
export const NPMRC_GLOBAL_AGENTES = 'wolfcore-npmrc-global';

export const INSTRUCCION_COMMIT =
  'Escribe un mensaje de commit para estos cambios preparados (git diff --cached). ' +
  'Primera línea de hasta 72 caracteres en modo imperativo; si hace falta, una línea en blanco ' +
  'y un cuerpo breve. Responde solo con el mensaje, sin comillas ni bloques de código.\n\n';

/** El servidor de este equipo (Ollama o LM Studio) como proveedor, siempre por 127.0.0.1. */
function proveedorLocal(l: LocalDetectado): ConfigProveedorIa {
  return l.motor === 'lmstudio'
    ? {
        id: 'lmstudio-local',
        tipo: 'compatible',
        nombre: 'LM Studio',
        urlBase: `http://127.0.0.1:${l.puerto}/v1`,
        modelo: l.modelo,
      }
    : {
        id: 'ollama-local',
        tipo: 'ollama',
        nombre: 'Ollama',
        urlBase: `http://127.0.0.1:${l.puerto}`,
        modelo: l.modelo,
      };
}

function confirmar(confirmado: unknown, mensaje: string): void {
  if (confirmado !== true) throw new ErrorWolf('agentes.sin_confirmar', mensaje);
}

export function defAgente(id: string): DefAgente {
  if (!(IDS_AGENTE as readonly string[]).includes(id)) {
    throw new ErrorWolf('agentes.no_existe', 'Agente no soportado.');
  }
  return AGENTES[id as IdAgente];
}

async function existeArchivo(ruta: string): Promise<boolean> {
  return lstat(ruta).then(
    (i) => i.isFile(),
    () => false,
  );
}

async function leerJson(ruta: string): Promise<Record<string, unknown> | null> {
  try {
    const v = JSON.parse(await readFile(ruta, 'utf8')) as unknown;
    return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** Mensaje de commit limpio: sin bloques de código ni comillas alrededor, acotado. */
export function limpiarMensajeCommit(texto: string): string {
  let t = texto.trim();
  const bloque = /^```[\w-]*\r?\n([\s\S]*?)\r?\n?```$/.exec(t);
  if (bloque) t = bloque[1]!.trim();
  if (/^(["'`]).*\1$/s.test(t)) t = t.slice(1, -1).trim();
  return t.replace(/\0/g, '').slice(0, 2000);
}

/**
 * Agentes de programación (Claude Code, Codex CLI, Hermes, Opencode, Gemini CLI, Qwen Code, Copilot CLI, Antigravity): detección, instalación con el
 * paquete oficial, registro del MCP de WolfCore Dev en su configuración y apertura en un
 * proyecto. Nunca se lanzan solos: cada acción la pide el usuario (y las que escriben, con
 * `confirmado`). La clave de un proveedor va solo en el entorno del proceso que se abre.
 */
export class Agentes {
  constructor(private readonly d: DepsAgentes) {}

  private inicio(): string {
    return this.d.plataforma.carpetaInicio();
  }

  /** `node` y `npm-cli.js` del Node propio (las dos distribuciones: con o sin `bin/`). */
  private async nodeYNpm(): Promise<{ node: string; npm: string } | null> {
    const dir = await this.d.nodePropio();
    if (!dir) return null;
    const nombre = this.d.plataforma.nombreEjecutable('node');
    const nodes = [path.join(dir, nombre), path.join(dir, 'bin', nombre)];
    const npms = [
      path.join(dir, 'node_modules', 'npm', 'bin', 'npm-cli.js'),
      path.join(dir, 'lib', 'node_modules', 'npm', 'bin', 'npm-cli.js'),
    ];
    let node: string | null = null;
    for (const n of nodes) if (!node && (await existeArchivo(n))) node = n;
    let npm: string | null = null;
    for (const n of npms) if (!npm && (await existeArchivo(n))) npm = n;
    return node && npm ? { node, npm } : null;
  }

  /** Node para ejecutar el script de un paquete: el propio o el del PATH. */
  private async nodeParaScripts(): Promise<string | null> {
    return (await this.nodeYNpm())?.node ?? (await this.d.plataforma.buscarEjecutable('node'));
  }

  /** Paquete de npm instalado globalmente en `prefijo` → cómo se ejecuta su binario. */
  private async desdePaquete(
    prefijo: string,
    def: DefAgente,
    origen: OrigenAgente,
  ): Promise<Lanzable | null> {
    if (!def.paquete) return null;
    for (const dir of [
      path.join(prefijo, 'node_modules', def.paquete),
      path.join(prefijo, 'lib', 'node_modules', def.paquete),
    ]) {
      const pj = await leerJson(path.join(dir, 'package.json'));
      if (!pj || pj['name'] !== def.paquete) continue;
      const bin = pj['bin'];
      const rel =
        typeof bin === 'string'
          ? bin
          : bin && typeof bin === 'object'
            ? (bin as Record<string, unknown>)[def.binario]
            : undefined;
      if (typeof rel !== 'string') continue;
      const ruta = path.resolve(dir, rel);
      // El binario declarado no puede salir de la carpeta del paquete.
      if (path.relative(dir, ruta).startsWith('..') || !(await existeArchivo(ruta))) continue;
      const version = typeof pj['version'] === 'string' ? pj['version'] : null;
      if (SCRIPT_NODE.test(ruta)) {
        const node = await this.nodeParaScripts();
        if (!node) continue;
        return { cmd: node, previos: [ruta], ruta, version, origen };
      }
      return { cmd: ruta, previos: [], ruta, version, origen };
    }
    return null;
  }

  /**
   * Falla con `agentes.node_antiguo` si el Node `node` es de una versión mayor menor que la que
   * exige el agente. Si la versión no se puede leer no se bloquea (no se sabe).
   */
  private async exigirNode(
    def: { nombre: string; nodeMinimo?: number },
    node: string,
  ): Promise<void> {
    if (def.nodeMinimo === undefined) return;
    const v = await this.versionDe(node, []);
    const mayor = v === null ? null : Number(v.split('.')[0]);
    if (mayor === null || !Number.isInteger(mayor)) {
      // No se puede comprobar: con un requisito de versión, no se sigue a ciegas.
      throw new ErrorWolf(
        'agentes.node_version_desconocida',
        `No se pudo saber la versión de Node y ${def.nombre} necesita Node ${def.nodeMinimo} o superior.`,
        { agente: def.nombre, requerida: def.nodeMinimo },
      );
    }
    if (mayor >= def.nodeMinimo) return;
    throw new ErrorWolf(
      'agentes.node_antiguo',
      `${def.nombre} necesita Node ${def.nodeMinimo} o superior y el que se usaría es el ${v}. Instale un Node más nuevo desde Servicios.`,
      { agente: def.nombre, requerida: def.nodeMinimo, actual: v ?? '' },
    );
  }

  private async versionDe(cmd: string, previos: string[]): Promise<string | null> {
    try {
      const r = await this.d.exec(cmd, [...previos, '--version'], {
        timeoutMs: PLAZO_VERSION_MS,
        cwd: this.inicio(),
      });
      if (r.codigo !== 0) return null;
      return /(\d+\.\d+\.\d+(?:[-+][\w.]+)?)/.exec(r.stdout)?.[1] ?? null;
    } catch {
      return null;
    }
  }

  /**
   * Dónde está el agente: primero lo instalado por WolfCore Dev, luego el npm global del
   * usuario y por último el ejecutable en el PATH o en sus carpetas conocidas. Nunca ejecuta
   * nada: la versión de un ejecutable suelto queda null (ver `version`).
   */
  private async lanzable(def: DefAgente): Promise<Lanzable | null> {
    const propio = await this.desdePaquete(this.d.carpetaAgentes(), def, 'propio');
    if (propio) return propio;
    for (const p of this.d.plataforma.carpetasNpmGlobal()) {
      const l = await this.desdePaquete(p, def, 'npm-usuario');
      if (l) return l;
    }
    const exe = await this.d.plataforma.buscarEjecutable(
      def.binario,
      def.carpetasConocidas(this.inicio()),
    );
    if (!exe) return null;
    return { cmd: exe, previos: [], ruta: exe, version: null, origen: 'ejecutable' };
  }

  /**
   * Versión del agente a pedido del usuario: la del package.json o, para un ejecutable suelto,
   * `--version` (10 s). Null si no está o no la dice.
   */
  async version(id: IdAgente): Promise<string | null> {
    const l = await this.lanzable(defAgente(id));
    if (!l) return null;
    if (l.version !== null || l.origen !== 'ejecutable') return l.version;
    return this.versionDe(l.cmd, l.previos);
  }

  private async mcpRegistrado(def: DefAgente): Promise<boolean> {
    const rutas = [
      def.archivoConfig(this.inicio()),
      ...(def.archivosConfigExtra?.(this.inicio()) ?? []),
    ];
    for (const ruta of rutas) {
      try {
        const obj = interpretarConfig(def.formato, await leerConfigAgente(ruta), ruta);
        const seccion = seccionEfectiva(obj, def.seccion, def.seccionAlterna, 'quitar');
        if (entradaMcp(obj, seccion) !== undefined) return true;
      } catch {
        // un archivo que no se entiende no cuenta como registro
      }
    }
    return false;
  }

  async estado(): Promise<EstadoAgente[]> {
    return Promise.all(
      IDS_AGENTE.map(async (id) => {
        const def = AGENTES[id];
        const l = await this.lanzable(def);
        return {
          id,
          nombre: def.nombre,
          paquete: def.paquete,
          archivoConfig: def.archivoConfig(this.inicio()),
          instalado: l !== null,
          ruta: l?.ruta ?? null,
          version: l?.version ?? null,
          origen: l?.origen ?? null,
          mcpRegistrado: await this.mcpRegistrado(def),
          mcpSoportado: def.soportaMcp,
          instalable: def.paquete !== null,
          winget: def.winget ?? null,
          guia: def.guia,
        };
      }),
    );
  }

  /**
   * `npm install -g <paquete oficial>` con el Node propio, en la carpeta de WolfCore Dev y
   * siempre contra `registry.npmjs.org`. Se instala la ÚLTIMA versión publicada del paquete
   * (sin versión fija: los agentes se actualizan seguido y una fija quedaría vieja enseguida).
   * La configuración de npm del usuario no cuenta (`--userconfig`/`--globalconfig` apuntan a un
   * archivo vacío propio) y, si el paquete no los necesita, sin scripts de instalación.
   */
  async instalar(id: IdAgente, confirmado: true): Promise<void> {
    const def = defAgente(id);
    confirmar(confirmado, `Confirme la instalación de ${def.nombre}.`);
    if (!def.paquete) {
      throw new ErrorWolf(
        'agentes.no_instalable',
        `${def.nombre} no se instala desde WolfCore Dev: siga la guía oficial.`,
        { guia: def.guia },
      );
    }
    await this.instalarPaquete(def);
  }

  /**
   * `npm install -g` de un paquete oficial con el Node propio, en el prefijo de WolfCore Dev, con
   * la configuración de npm vacía y contra `registry.npmjs.org` (lo usan los agentes y OmniRoute).
   */
  async instalarPaquete(def: {
    nombre: string;
    paquete: string | null;
    scriptsInstalacion: boolean;
    nodeMinimo?: number;
  }): Promise<void> {
    if (!def.paquete) {
      throw new ErrorWolf(
        'agentes.no_instalable',
        `${def.nombre} no se instala desde WolfCore Dev.`,
      );
    }
    const nn = await this.nodeYNpm();
    if (!nn) {
      throw new ErrorWolf(
        'agentes.sin_node',
        'Instale Node desde Servicios para poder instalar el agente.',
      );
    }
    await this.exigirNode(def, nn.node);
    const prefijo = this.d.carpetaAgentes();
    const npmrc = path.join(prefijo, NPMRC_AGENTES);
    const npmrcGlobal = path.join(prefijo, NPMRC_GLOBAL_AGENTES);
    await mkdir(prefijo, { recursive: true });
    // Siempre vacíos: si alguien escribió en ellos, no cuentan.
    await writeFile(npmrc, '');
    await writeFile(npmrcGlobal, '');
    const r = await this.d.exec(
      nn.node,
      [
        nn.npm,
        'install',
        '--global',
        '--prefix',
        prefijo,
        '--registry',
        REGISTRO_NPM_AGENTES,
        '--userconfig',
        npmrc,
        '--globalconfig',
        npmrcGlobal,
        '--no-fund',
        '--no-audit',
        ...(def.scriptsInstalacion ? [] : ['--ignore-scripts']),
        def.paquete,
      ],
      { timeoutMs: PLAZO_INSTALAR_MS, cwd: prefijo },
    );
    if (r.codigo !== 0) {
      throw new ErrorWolf('agentes.instalacion_fallo', `No se pudo instalar ${def.nombre}.`, {
        detalle: sanear(`${r.stderr || r.stdout}`.trim().split(/\r?\n/).slice(-3).join(' ')).slice(
          0,
          300,
        ),
      });
    }
  }

  /** Node propio (ruta absoluta) con el que se instalan los paquetes; null si no hay. */
  async nodeInstalacion(): Promise<string | null> {
    return (await this.nodeYNpm())?.node ?? null;
  }

  /** Cómo se ejecuta un agente instalado, para lanzarlo sin ventana (el agente que edita proyectos). */
  async ejecutable(id: IdAgente): Promise<{ cmd: string; previos: string[]; nombre: string }> {
    const def = defAgente(id);
    const l = await this.lanzable(def);
    if (!l) {
      throw new ErrorWolf('agentes.no_instalado', `${def.nombre} no está instalado.`, {
        agente: def.nombre,
      });
    }
    if (l.previos.length > 0) await this.exigirNode(def, l.cmd);
    return { cmd: l.cmd, previos: l.previos, nombre: def.nombre };
  }

  /**
   * Abre una terminal visible en la carpeta del proyecto con el agente. La clave del proveedor
   * (la pone el proceso principal) y el token del MCP van SOLO en el entorno de ese proceso:
   * nunca en la línea de órdenes, en archivos ni en eventos.
   */
  async abrir(
    id: IdAgente,
    sitioId: string,
    o: { proveedorIa?: string; clave?: string } = {},
  ): Promise<void> {
    const def = defAgente(id);
    const { carpeta } = await this.d.sitio(sitioId);
    const esCarpeta = await lstat(carpeta).then(
      (i) => i.isDirectory(),
      () => false,
    );
    if (!esCarpeta) {
      throw new ErrorWolf(
        'herramientas.carpeta_sitio_inexistente',
        `La carpeta del sitio no existe: ${carpeta}`,
      );
    }
    const env: Record<string, string> = {};
    if (o.proveedorIa !== undefined) {
      const p = await this.d.proveedorIa(o.proveedorIa);
      if (!o.clave) throw errorIa('ia.sin_clave');
      if (!CLAVE_VALIDA.test(o.clave)) throw errorIa('ia.clave_mal_formada');
      const vars = def.variablesClave(p, o.clave);
      if (!vars) {
        throw new ErrorWolf(
          'agentes.proveedor_incompatible',
          `${def.nombre} no puede usar ese proveedor de IA.`,
          { agente: def.nombre },
        );
      }
      Object.assign(env, vars);
    }
    const l = await this.lanzable(def);
    if (!l) {
      throw new ErrorWolf('agentes.no_instalado', `${def.nombre} no está instalado.`, {
        agente: def.nombre,
      });
    }
    // Si lo corre Node (un script), ese Node debe cumplir lo que exige el agente.
    if (l.previos.length > 0) await this.exigirNode(def, l.cmd);
    // Solo a los agentes que lo leen por variable (la entrada registrada la nombra).
    // Con el servidor MCP apagado no hay token que entregar.
    const tokenMcp = def.soportaMcp ? await this.d.mcp.token() : '';
    if (tokenMcp) env[VARIABLE_TOKEN_MCP] = tokenMcp;
    await this.d.plataforma.abrirTerminal(carpeta, { env, comando: [l.cmd, ...l.previos] });
  }

  private async diffParaCommit(carpeta: string): Promise<string> {
    const d = await this.d.diffPreparado(carpeta);
    if (d.diff.trim() === '') {
      throw new ErrorWolf(
        'agentes.sin_cambios_preparados',
        'No hay cambios preparados (git add) para describir.',
      );
    }
    return d.diff;
  }

  /**
   * Propone un mensaje de commit a partir de lo preparado (`git diff --cached` filtrado: sin
   * `.env*`, claves ni binarios; como mucho 20 000 caracteres). No toca el repositorio.
   */
  async sugerirCommit(
    carpeta: string,
    cliente: ClienteIa,
    clave: string | null,
    modelo: string,
    o: { maxTokens: number; contextoTokens?: number } = { maxTokens: MAX_TOKENS_COMMIT },
  ): Promise<string> {
    validarModeloIa(modelo);
    const diff = await this.diffParaCommit(carpeta);
    const r = await cliente.mensaje(clave, modelo, INSTRUCCION_COMMIT + diff, o);
    const mensaje = limpiarMensajeCommit(r.texto);
    if (!mensaje) throw errorIa('ia.respuesta_rara', { estado: '', detalle: '' });
    return mensaje;
  }

  /** `sugerirCommit` para un sitio y un proveedor por id (la clave la pone el proceso principal). */
  async sugerirCommitSitio(
    sitioId: string,
    proveedorId: string,
    clave: string | null,
    modelo: string,
  ): Promise<string> {
    const { carpeta } = await this.d.sitio(sitioId);
    const p = await this.d.proveedorIa(proveedorId);
    const uso = this.d.uso ? { uso: { registro: this.d.uso, origen: 'commit' as const } } : {};
    return this.sugerirCommit(carpeta, crearClienteIa(p, this.d.fetch, uso), clave, modelo);
  }

  /**
   * `sugerirCommit` con un modelo de este equipo. Solo vale uno instalado ahora mismo: el nombre
   * que llega de la ventana se busca en lo detectado. Nada sale del equipo.
   */
  async sugerirCommitLocal(sitioId: string, motor: MotorLocal, modelo: string): Promise<string> {
    const { carpeta } = await this.d.sitio(sitioId);
    const det = await this.d.detectarLocales?.().catch(() => null);
    const l = det?.locales.find(
      (x) =>
        x.motor === motor && x.modelo === modelo && !x.embedding && !MODELO_EN_NUBE.test(x.modelo),
    );
    if (!l) throw errorIa('ia.modelo_invalido');
    const uso = this.d.uso ? { uso: { registro: this.d.uso, origen: 'commit' as const } } : {};
    const cliente = crearClienteIa(proveedorLocal(l), this.d.fetch, {
      ...uso,
      plazoMs: PLAZO_COMMIT_LOCAL_MS,
    });
    return this.sugerirCommit(carpeta, cliente, null, l.modelo, {
      maxTokens: MAX_TOKENS_COMMIT_LOCAL,
      contextoTokens: CONTEXTO_COMMIT_LOCAL,
    });
  }

  /**
   * El mensaje lo escribe un asistente de suscripción ya instalado: una sola vez, en solo lectura y
   * dentro de una carpeta temporal vacía (no ve ni puede tocar el repositorio). Recibe por la
   * entrada estándar el mismo diff filtrado que un proveedor.
   */
  async sugerirCommitAsistente(sitioId: string, id: IdAsistenteAgente): Promise<string> {
    const { carpeta } = await this.d.sitio(sitioId);
    const l = await this.ejecutable(id);
    const diff = await this.diffParaCommit(carpeta);
    const vacia = await mkdtemp(path.join(tmpdir(), 'wolfcore-commit-'));
    try {
      let texto = '';
      let fallo = '';
      let salida: { codigo: number | null; error: string };
      try {
        salida = await (this.d.lanzar ?? lanzarPorLineas)(
          l.cmd,
          [...l.previos, ...ARGUMENTOS_SOLO_TEXTO[id]],
          {
            cwd: vacia,
            entrada: INSTRUCCION_COMMIT + diff,
            env: this.d.entorno ?? process.env,
            plazoMs: PLAZO_COMMIT_ASISTENTE_MS,
            alLinea: (linea) => {
              const r = leerLineaAsistente(linea, vacia);
              if (r.fallo) fallo = r.fallo;
              // Gemini manda el mensaje a trozos; los demás, entero.
              if (r.texto) texto = id === 'gemini-cli' ? texto + r.texto : r.texto;
            },
          },
        );
      } catch {
        throw errorAsistente(l.nombre, '');
      }
      if (salida.codigo !== 0 || fallo) throw errorAsistente(l.nombre, `${fallo}\n${salida.error}`);
      const mensaje = limpiarMensajeCommit(texto);
      if (!mensaje) throw errorAsistente(l.nombre, '');
      return mensaje;
    } finally {
      await rm(vacia, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch(
        () => undefined,
      );
    }
  }

  /** "Hacer commit": solo lo preparado (`git commit -F -`); nunca `add` ni `push`. */
  async commitPreparado(sitioId: string, mensaje: string): Promise<void> {
    const { carpeta } = await this.d.sitio(sitioId);
    await this.d.commitPreparado(carpeta, mensaje);
  }
}
