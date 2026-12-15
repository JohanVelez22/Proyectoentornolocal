import { lstat } from 'node:fs/promises';
import path from 'node:path';
import { AGENTES, type EstadoAgente, type IdAgente } from '../agentes/agentes';
import {
  NOMBRE_ENTRADA_MCP,
  VARIABLE_TOKEN_MCP,
  calcularEdicion,
  editarConfigAgente,
  editarEntradaMcp,
  entradaMcp,
  exigirSinEnlaces,
  interpretarConfig,
  leerConfigAgente,
  mezclaFinales,
  type FormatoConfig,
  type MotivoIlegible,
  type ValorEntradaMcp,
} from '../agentes/configArchivo';
import { ErrorWolf, esErrorWolf } from '../errores';
import type { PlataformaCompleta } from '../plataforma/tipos';
import { diffLineas, enmascararLinea, type LineaDiff } from './diff';

/**
 * «Conectar asistentes»: escribe (o quita) la entrada `wolfcore` del MCP de WolfCore Dev en la
 * configuración de otros programas. Nada se escribe sin una vista previa confirmada, el token
 * nunca queda en esos archivos (va por la variable `WOLFCORE_MCP_TOKEN`) y el servidor MCP sigue
 * escuchando solo en 127.0.0.1.
 */
export type IdAsistente =
  | 'claude-code'
  | 'codex'
  | 'opencode'
  | 'copilot-cli'
  | 'hermes'
  | 'gemini-cli'
  | 'qwen-code'
  | 'cursor'
  | 'claude-desktop';

export const IDS_ASISTENTE: readonly IdAsistente[] = [
  'claude-code',
  'codex',
  'opencode',
  'copilot-cli',
  'hermes',
  'gemini-cli',
  'qwen-code',
  'cursor',
  'claude-desktop',
];

export type AccionAsistente = 'conectar' | 'quitar';
/**
 * Cómo se conecta un asistente. `puente`: lanza `wolf mcp` (stdio), sin token ni variable; la
 * conexión sobrevive a un reinicio de WolfCore Dev y es el modo por omisión. `http`: va directo
 * al servidor con el token por la variable `WOLFCORE_MCP_TOKEN`; el token cambia en cada arranque,
 * así que solo funciona en los agentes abiertos desde WolfCore Dev.
 */
export const MODOS_CONEXION = ['puente', 'http'] as const;
export type ModoConexion = (typeof MODOS_CONEXION)[number];
/**
 * «conectado» solo dice que la entrada está en su configuración, no que funcione: el token existe
 * únicamente en los procesos que abre WolfCore Dev. «ilegible»: su configuración no se pudo leer.
 */
export type EstadoConexion = 'conectado' | 'instalado' | 'no-instalado' | 'ilegible';
export type AvisoVistaPrevia = 'comentarios_perdidos' | 'finales_mezclados';

/**
 * Motivo por el que un cliente no se puede conectar ahora. `sin_cli`: Claude Desktop y Cursor se
 * conectan por el puente `wolf mcp` y hace falta el cliente `wolf` instalado (Ajustes › CLI).
 * `solo_servidores_locales` y `app_grafica` ya no los usa ningún cliente (eran de antes del
 * puente); se conservan por los textos ya traducidos.
 */
export type MotivoIncompatible = 'solo_servidores_locales' | 'app_grafica' | 'sin_cli';

export interface EstadoAsistente {
  id: IdAsistente;
  nombre: string;
  estado: EstadoConexion;
  /** Hay una entrada que escribirle (falso: no admite una entrada sin guardar el token). */
  compatible: boolean;
  /** «Conectar» está permitido (falso con un `motivo`; «Quitar» siempre lo está). */
  conectable: boolean;
  motivo?: MotivoIncompatible;
  /** Con `estado: 'ilegible'`: por qué no se pudo leer. */
  motivoIlegible?: MotivoIlegible;
  /**
   * Archivo de configuración que se tocaría (se muestra; la interfaz nunca lo recibe de vuelta).
   * Si la entrada está en un archivo alterno (`opencode.jsonc`), ese.
   */
  archivoConfig: string;
  formato: FormatoConfig;
  /** Variable de entorno de la que el cliente toma el token (null: no usa token). */
  variable: string | null;
  /**
   * Se conecta por el puente `wolf mcp` (stdio): su entrada es `command` + `args` y no lleva ni
   * token ni variable; funciona con WolfCore Dev abierto, lo abra quien lo abra.
   */
  puente: boolean;
  /** Modos en los que se puede conectar ahora (el primero es el que se usa por omisión). */
  modos: ModoConexion[];
  /** Modo de la entrada que ya tiene escrita; null si no está conectado. */
  modo: ModoConexion | null;
  /**
   * Su entrada es de las de antes (HTTP con el token por variable) y ya se puede cambiar al
   * puente: la pantalla ofrece el cambio con un botón.
   */
  antiguo: boolean;
  /**
   * Hay su configuración pero el programa no se detectó (ni Agentes ni el PATH lo ven): se puede
   * conectar, pero la pantalla dice «configuración encontrada; programa no detectado».
   */
  soloConfiguracion?: boolean;
}

export interface VistaPrevia {
  accion: AccionAsistente;
  archivoConfig: string;
  existeArchivo: boolean;
  sinCambios: boolean;
  /** Solo las líneas que cambian y su contexto. El token nunca aparece. */
  lineas: LineaDiff[];
  avisos: AvisoVistaPrevia[];
  variable: string | null;
  /** Huella del resultado: `aplicar` la exige para escribir exactamente lo que se mostró. */
  huella: string;
}

export interface ResultadoAplicarAsistente {
  respaldo: string | null;
  cambiado: boolean;
  /**
   * El archivo traía el token escrito: la copia lo lleva enmascarado (`***`) y el archivo ya no
   * lo tiene.
   */
  tokenEscrito?: boolean;
  /**
   * El token sigue escrito en otra parte del archivo (p. ej. `projects…`): ahí no se toca y hay
   * que borrarlo a mano. Indica dónde, nunca el token.
   */
  tokenSigueEn?: string;
}

export interface DepsAsistentes {
  plataforma: Pick<
    PlataformaCompleta,
    'carpetaInicio' | 'carpetaConfigApps' | 'buscarEjecutable' | 'nombreEjecutable'
  >;
  agentes: { estado(): Promise<Pick<EstadoAgente, 'id' | 'instalado'>[]> };
  mcp: { url(): Promise<string>; token(): Promise<string> };
  /**
   * Cliente `wolf` instalado: ruta absoluta de `wolf.exe` (o `wolf.cmd`) en la carpeta de datos, o
   * null si no está. Es lo que van a ejecutar Claude Desktop y Cursor para el puente `wolf mcp`.
   */
  cli?: { comandoWolf(): Promise<string | null> };
  ahora?: () => Date;
}

/** Lo que la entrada de un cliente necesita saber del equipo. */
interface ContextoEntrada {
  comandoWolf: string | null;
}

/** Entrada del puente: el cliente lanza `wolf mcp` y habla con él por stdio. Sin token ni URL. */
function entradaPuente(ctx: ContextoEntrada): ValorEntradaMcp | null {
  return ctx.comandoWolf === null ? null : { command: ctx.comandoWolf, args: ['mcp'] };
}

interface DefAsistente {
  id: IdAsistente;
  nombre: string;
  /** Agente de `agentes/` del que sale el detalle de su configuración. */
  agente?: IdAgente;
  formato: FormatoConfig;
  seccion: string;
  archivo(d: DepsAsistentes['plataforma']): string;
  /** Carpeta de configuración (lista blanca para «Abrir carpeta»). */
  carpeta(d: DepsAsistentes['plataforma']): string;
  /** Otros archivos donde puede estar el registro (solo lectura). */
  extras?(d: DepsAsistentes['plataforma']): string[];
  /** Carpeta desde la que no se admite ningún enlace hasta el archivo (por omisión, el inicio). */
  raiz?(d: DepsAsistentes['plataforma']): string;
  /**
   * Sección de la V2 (`mcp.servers` de opencode): si la tabla existe, la entrada va ahí. La
   * clásica (`mcp`) sigue valiendo si la V2 no está.
   */
  seccionAlterna?: string;
  /**
   * La huella de la vista previa cubre solo la entrada `wolfcore` (Claude Code reescribe su
   * archivo a menudo): lo ajeno que cambie no provoca una vista desfasada, pero se comprueba que
   * lo ajeno no se altere al escribir.
   */
  huellaSoloEntrada?: boolean;
  /** Entrada por HTTP (token por variable); ausente en los que solo admiten el puente. */
  entradaHttp?(url: string): ValorEntradaMcp;
  /** Entrada por el puente `wolf mcp`; null si falta el cliente `wolf`. Ausente: solo HTTP. */
  entradaPuente?(ctx: ContextoEntrada): ValorEntradaMcp | null;
  /** Solo se conecta por el puente `wolf mcp` (su archivo no admite otra cosa). */
  puente?: boolean;
  /** Presente: «Conectar» queda desactivado por ese motivo. */
  motivo?: MotivoIncompatible;
  /** Ejecutables que delatan la instalación (además de la carpeta de configuración). */
  ejecutables?: string[];
}

function deAgente(
  id: IdAgente,
  carpeta: (inicio: string) => string,
): Pick<
  DefAsistente,
  | 'agente'
  | 'formato'
  | 'seccion'
  | 'seccionAlterna'
  | 'archivo'
  | 'extras'
  | 'entradaHttp'
  | 'entradaPuente'
  | 'carpeta'
> {
  const def = AGENTES[id];
  return {
    agente: id,
    formato: def.formato,
    seccion: def.seccion,
    ...(def.seccionAlterna ? { seccionAlterna: def.seccionAlterna } : {}),
    archivo: (p) => def.archivoConfig(p.carpetaInicio()),
    ...(def.archivosConfigExtra
      ? { extras: (p: DepsAsistentes['plataforma']) => def.archivosConfigExtra!(p.carpetaInicio()) }
      : {}),
    entradaHttp: (url) => def.entradaMcp(url),
    ...(def.entradaMcpPuente
      ? {
          entradaPuente: (ctx: ContextoEntrada) =>
            ctx.comandoWolf === null ? null : def.entradaMcpPuente!(ctx.comandoWolf),
        }
      : {}),
    carpeta: (p) => carpeta(p.carpetaInicio()),
  };
}

const DEFS: Record<IdAsistente, DefAsistente> = {
  'claude-code': {
    id: 'claude-code',
    nombre: 'Claude Code',
    ...deAgente('claude-code', (i) => path.join(i, '.claude')),
    // `~/.claude.json` lo reescribe Claude Code con frecuencia (historial, proyectos): la huella
    // cubre solo la entrada `wolfcore` y su vista previa; que lo ajeno no se altere lo
    // comprueba `editarEntradaMcp`. Su carpeta real es `~`, no `~/.claude`.
    huellaSoloEntrada: true,
  },
  codex: {
    id: 'codex',
    nombre: 'Codex',
    ...deAgente('codex', (i) => path.join(i, '.codex')),
  },
  opencode: {
    id: 'opencode',
    nombre: 'opencode',
    ...deAgente('opencode', (i) => path.join(i, '.config', 'opencode')),
    // V2: si el archivo trae `mcp.servers`, la entrada va en `mcp.servers.wolfcore`; si no, en
    // `mcp.wolfcore` (V1, la del paquete `opencode-ai` actual). Ver `OPENCODE.seccionAlterna`.
  },
  'copilot-cli': {
    id: 'copilot-cli',
    nombre: 'GitHub Copilot CLI',
    ...deAgente('copilot-cli', (i) => path.join(i, '.copilot')),
  },
  hermes: {
    id: 'hermes',
    nombre: 'Hermes Agent',
    ...deAgente('hermes', (i) => path.join(i, '.hermes')),
  },
  'gemini-cli': {
    id: 'gemini-cli',
    nombre: 'Gemini CLI',
    ...deAgente('gemini-cli', (i) => path.join(i, '.gemini')),
  },
  'qwen-code': {
    id: 'qwen-code',
    nombre: 'Qwen Code',
    ...deAgente('qwen-code', (i) => path.join(i, '.qwen')),
  },
  cursor: {
    id: 'cursor',
    nombre: 'Cursor',
    formato: 'json',
    seccion: 'mcpServers',
    archivo: (p) => path.join(p.carpetaInicio(), '.cursor', 'mcp.json'),
    carpeta: (p) => path.join(p.carpetaInicio(), '.cursor'),
    // Puente `wolf mcp` por stdio: Cursor lanza el comando y el token lo pone WolfCore Dev, así que
    // no hay variable ni cabecera y funciona aunque Cursor se abra por fuera.
    entradaPuente: (ctx) => entradaPuente(ctx),
    puente: true,
    ejecutables: ['cursor'],
  },
  'claude-desktop': {
    id: 'claude-desktop',
    nombre: 'Claude Desktop',
    formato: 'json',
    seccion: 'mcpServers',
    archivo: (p) => path.join(p.carpetaConfigApps(), 'Claude', 'claude_desktop_config.json'),
    carpeta: (p) => path.join(p.carpetaConfigApps(), 'Claude'),
    raiz: (p) => p.carpetaConfigApps(),
    // Su archivo solo admite servidores locales (`command`): el puente `wolf mcp` lo es y toma el
    // token de la app, así que no se escribe ninguno.
    entradaPuente: (ctx) => entradaPuente(ctx),
    puente: true,
  },
};

/** Modos en los que ese cliente se puede conectar ahora; el primero es el de por omisión. */
function modosDe(def: DefAsistente, ctx: ContextoEntrada): ModoConexion[] {
  const modos: ModoConexion[] = [];
  if (def.entradaPuente && def.entradaPuente(ctx) !== null) modos.push('puente');
  if (def.entradaHttp) modos.push('http');
  return modos;
}

/** La entrada de un modo, o null si ese cliente no se puede conectar así ahora. */
function entradaDe(
  def: DefAsistente,
  modo: ModoConexion,
  url: string,
  ctx: ContextoEntrada,
): ValorEntradaMcp | null {
  if (modo === 'puente') return def.entradaPuente?.(ctx) ?? null;
  return def.entradaHttp?.(url) ?? null;
}

/** Modo de una entrada ya escrita: la del puente lleva un comando; la de HTTP, una dirección. */
function modoDeEntrada(valor: unknown): ModoConexion {
  return valor !== null && typeof valor === 'object' && 'command' in valor ? 'puente' : 'http';
}

async function infoLstat(ruta: string) {
  return lstat(ruta).catch((e: NodeJS.ErrnoException) =>
    e.code === 'ENOENT' || e.code === 'ENOTDIR' ? null : Promise.reject(e),
  );
}

/** Líneas con comentario (`#` o `//`) de un texto, sin espacios alrededor. */
function comentarios(texto: string): string[] {
  return texto
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.startsWith('#') || l.startsWith('//'));
}

/** Motivo de un archivo que no se pudo leer, a partir del error. */
function motivoIlegible(e: unknown): MotivoIlegible {
  if (esErrorWolf(e) && e.codigo === 'agentes.config_ilegible') {
    return e.datos?.['motivo'] === 'demasiado_grande' ? 'demasiado_grande' : 'invalido';
  }
  return 'sin_acceso';
}

/**
 * Dónde está el token dentro del archivo (sin mostrarlo): la primera clave de la ruta, con «…» si
 * hay más niveles (`projects…`). Si el archivo no se puede recorrer, una indicación general.
 */
function dondeEstaElToken(
  formato: FormatoConfig,
  texto: string,
  ruta: string,
  token: string,
): string {
  const buscar = (v: unknown, camino: string[]): string[] | null => {
    if (typeof v === 'string') return v.includes(token) ? camino : null;
    if (v === null || typeof v !== 'object') return null;
    const pares = Array.isArray(v)
      ? v.map((x, i) => [String(i), x] as const)
      : Object.entries(v as Record<string, unknown>);
    for (const [k, x] of pares) {
      if (k.includes(token)) return camino;
      const r = buscar(x, [...camino, k]);
      if (r) return r;
    }
    return null;
  };
  try {
    const camino = buscar(interpretarConfig(formato, texto, ruta), []);
    if (!camino || camino.length === 0) return '…';
    return camino.length > 1 ? `${camino[0]!}…` : camino[0]!;
  } catch {
    return '…';
  }
}

export class Asistentes {
  constructor(private readonly d: DepsAsistentes) {}

  private def(id: string): DefAsistente {
    if (!(IDS_ASISTENTE as readonly string[]).includes(id)) {
      throw new ErrorWolf('asistentes.no_existe', 'Ese asistente no está soportado.');
    }
    return DEFS[id as IdAsistente];
  }

  private async contexto(): Promise<ContextoEntrada> {
    try {
      return { comandoWolf: (await this.d.cli?.comandoWolf()) ?? null };
    } catch {
      return { comandoWolf: null };
    }
  }

  private async existe(ruta: string): Promise<boolean> {
    return (await infoLstat(ruta).catch(() => null)) !== null;
  }

  /**
   * ¿Está el programa? Lo da por bueno la pantalla de Agentes (la misma fuente) o un ejecutable en
   * el PATH. Si solo hay su carpeta o su archivo de configuración, está «instalado» para poder
   * conectarlo, pero se avisa de que el programa no se detectó (`soloConfiguracion`): así
   * Agentes («No instalado») y Conectar no se contradicen. Solo cuenta para los agentes de línea
   * de órdenes, que Agentes sí sabe detectar (Claude Desktop o Cursor son aplicaciones).
   */
  private async deteccion(
    def: DefAsistente,
    deAgentes: { todos: Set<string>; instalados: Set<string> },
  ): Promise<{ instalado: boolean; soloConfiguracion: boolean }> {
    if (deAgentes.instalados.has(def.id)) return { instalado: true, soloConfiguracion: false };
    const p = this.d.plataforma;
    for (const exe of def.ejecutables ?? []) {
      if (await p.buscarEjecutable(exe).catch(() => null)) {
        return { instalado: true, soloConfiguracion: false };
      }
    }
    const hayConfig = (await this.existe(def.carpeta(p))) || (await this.existe(def.archivo(p)));
    return { instalado: hayConfig, soloConfiguracion: hayConfig && deAgentes.todos.has(def.id) };
  }

  private async instaladosPorAgentes(): Promise<{ todos: Set<string>; instalados: Set<string> }> {
    try {
      const l = await this.d.agentes.estado();
      return {
        todos: new Set(l.map((a) => a.id)),
        instalados: new Set(l.filter((a) => a.instalado).map((a) => a.id)),
      };
    } catch {
      return { todos: new Set(), instalados: new Set() };
    }
  }

  /**
   * Dónde está el registro: el primer archivo (el principal o uno alterno, como
   * `opencode.jsonc`) con una entrada `wolfcore`. Si no hay ninguna, el principal. Solo el
   * principal puede dejar el estado «ilegible»: un alterno que no se entiende no cuenta.
   */
  private async localizar(def: DefAsistente): Promise<{
    archivo: string;
    conectado: boolean;
    modo?: ModoConexion;
    ilegible?: MotivoIlegible;
  }> {
    const p = this.d.plataforma;
    const principal = def.archivo(p);
    let ilegible: MotivoIlegible | undefined;
    for (const ruta of [principal, ...(def.extras?.(p) ?? [])]) {
      try {
        const obj = interpretarConfig(def.formato, await leerConfigAgente(ruta), ruta);
        const valor =
          entradaMcp(obj, def.seccion) ??
          (def.seccionAlterna !== undefined ? entradaMcp(obj, def.seccionAlterna) : undefined);
        if (valor !== undefined) {
          return { archivo: ruta, conectado: true, modo: modoDeEntrada(valor) };
        }
      } catch (e) {
        if (ruta === principal) ilegible = motivoIlegible(e);
      }
    }
    return { archivo: principal, conectado: false, ...(ilegible ? { ilegible } : {}) };
  }

  async estado(): Promise<EstadoAsistente[]> {
    const deAgentes = await this.instaladosPorAgentes();
    const ctx = await this.contexto();
    return Promise.all(
      IDS_ASISTENTE.map(async (id) => {
        const def = DEFS[id];
        const { instalado, soloConfiguracion } = await this.deteccion(def, deAgentes);
        const loc = await this.localizar(def);
        const estado: EstadoConexion = !instalado
          ? 'no-instalado'
          : loc.conectado
            ? 'conectado'
            : loc.ilegible
              ? 'ilegible'
              : 'instalado';
        const modos = modosDe(def, ctx);
        // Los que solo admiten el puente, sin el cliente `wolf` son compatibles pero no
        // conectables todavía.
        const sinCli = def.puente === true && modos.length === 0;
        const compatible = def.puente === true || modos.length > 0;
        const motivo = sinCli ? 'sin_cli' : def.motivo;
        const modo = loc.conectado ? (loc.modo ?? 'http') : null;
        // Lo que rige para lo que se muestra: la entrada que ya tiene o la que se le escribiría.
        const vigente = modo ?? modos[0] ?? (def.puente === true ? 'puente' : 'http');
        return {
          id,
          nombre: def.nombre,
          estado,
          compatible,
          conectable: compatible && motivo === undefined,
          ...(motivo ? { motivo } : {}),
          ...(estado === 'ilegible' && loc.ilegible ? { motivoIlegible: loc.ilegible } : {}),
          archivoConfig: loc.archivo,
          formato: def.formato,
          variable: compatible && vigente === 'http' ? VARIABLE_TOKEN_MCP : null,
          puente: vigente === 'puente',
          modos,
          modo,
          antiguo: modo === 'http' && modos[0] === 'puente',
          ...(soloConfiguracion ? { soloConfiguracion: true } : {}),
        };
      }),
    );
  }

  /**
   * Se rechazan enlaces simbólicos y uniones en cada componente desde la carpeta de inicio (o la
   * de configuración de apps) hasta el archivo, también en las carpetas intermedias.
   */
  private async sinEnlaces(def: DefAsistente, archivo: string): Promise<void> {
    const raiz = def.raiz ? def.raiz(this.d.plataforma) : this.d.plataforma.carpetaInicio();
    await exigirSinEnlaces(raiz, archivo);
  }

  /** Lo común de la vista previa y de aplicar: el texto nuevo, calculado en memoria. */
  private async calcular(id: string, accion: AccionAsistente, pedido?: ModoConexion) {
    const def = this.def(id);
    const url = await this.d.mcp.url();
    const ctx = await this.contexto();
    // Sin pedir un modo se usa el de por omisión: el puente si se puede, y si no HTTP.
    const modo = pedido ?? modosDe(def, ctx)[0] ?? (def.entradaHttp ? 'http' : 'puente');
    const valor = entradaDe(def, modo, url, ctx);
    if (accion === 'conectar' && valor === null && modo === 'puente' && def.entradaPuente) {
      throw new ErrorWolf(
        'asistentes.cli_inactiva',
        `Para conectar ${def.nombre} hace falta el cliente wolf: agréguelo al PATH desde Ajustes.`,
        { asistente: def.nombre },
      );
    }
    if (accion === 'conectar' && (valor === null || def.motivo !== undefined)) {
      throw new ErrorWolf(
        'asistentes.no_compatible',
        `${def.nombre} todavía no se puede conectar.`,
        { asistente: def.nombre },
      );
    }
    const deAgentes = await this.instaladosPorAgentes();
    if (!(await this.deteccion(def, deAgentes)).instalado) {
      throw new ErrorWolf('asistentes.no_instalado', `${def.nombre} no está instalado.`, {
        asistente: def.nombre,
      });
    }
    const { archivo } = await this.localizar(def);
    await this.sinEnlaces(def, archivo);
    const crudo = await leerConfigAgente(archivo, { rechazarEnlaces: true });
    const opciones = {
      ...(def.seccionAlterna ? { seccionAlterna: def.seccionAlterna } : {}),
      ...(def.huellaSoloEntrada ? { huellaSoloEntrada: true } : {}),
    };
    const calculo = calcularEdicion(
      def.formato,
      crudo,
      def.seccion,
      accion === 'conectar' ? (valor ?? undefined) : undefined,
      archivo,
      opciones,
    );
    const nuevo = calculo.nuevo;
    const antes = crudo ?? '';
    const token = await this.d.mcp.token();
    const oculto = (t: string): string => (token.length >= 8 ? t.split(token).join('***') : t);
    const perdidos = comentarios(antes).filter((c) => !comentarios(nuevo).includes(c));
    return {
      def,
      ctx,
      modo,
      valor,
      archivo,
      crudo,
      antes,
      nuevo,
      oculto,
      perdidos,
      token,
      calculo,
      opciones,
    };
  }

  /** `modo`: cómo conectar (por omisión, el puente si el cliente `wolf` está instalado). */
  async vistaPrevia(
    id: IdAsistente,
    accion: AccionAsistente,
    modo?: ModoConexion,
  ): Promise<VistaPrevia> {
    const c = await this.calcular(id, accion, modo);
    const avisos: AvisoVistaPrevia[] = [];
    if (c.perdidos.length > 0) avisos.push('comentarios_perdidos');
    // YAML se reserializa entero: unos finales de línea mezclados quedarían todos iguales.
    if (c.def.formato === 'yaml' && mezclaFinales(c.antes)) avisos.push('finales_mezclados');
    return {
      accion,
      archivoConfig: c.archivo,
      existeArchivo: c.crudo !== null,
      sinCambios: c.crudo === null ? accion === 'quitar' : c.antes === c.nuevo,
      // Se compara el texto real y se enmascara lo que se muestra: nada sensible llega a la
      // pantalla, ni el token de WolfCore Dev ni los secretos de otros servidores del archivo.
      lineas: diffLineas(c.oculto(c.antes), c.oculto(c.nuevo)).map((l) =>
        l.tipo === 'omitido' ? l : { ...l, texto: enmascararLinea(l.texto) },
      ),
      avisos,
      variable: accion === 'conectar' && c.modo === 'http' ? VARIABLE_TOKEN_MCP : null,
      huella: c.calculo.huella,
    };
  }

  /** Escribe lo que mostró la vista previa (`huella`) tras la confirmación explícita. */
  async aplicar(
    id: IdAsistente,
    accion: AccionAsistente,
    huella: string,
    confirmado: true,
    modo?: ModoConexion,
  ): Promise<ResultadoAplicarAsistente> {
    if (confirmado !== true) {
      throw new ErrorWolf(
        'agentes.sin_confirmar',
        'Confirme la acción en el diálogo antes de continuar.',
      );
    }
    const c = await this.calcular(id, accion, modo);
    if (c.calculo.huella !== huella) {
      throw new ErrorWolf(
        'asistentes.vista_desfasada',
        'El archivo cambió desde la vista previa: revísela de nuevo.',
      );
    }
    const secreto = c.token.length >= 8 && c.antes.includes(c.token) ? c.token : undefined;
    const valor = accion === 'conectar' ? (c.valor ?? undefined) : undefined;
    const raiz = c.def.raiz ? c.def.raiz(this.d.plataforma) : this.d.plataforma.carpetaInicio();
    const r = await editarConfigAgente(
      c.archivo,
      c.def.formato,
      c.def.seccion,
      valor,
      this.d.ahora?.(),
      {},
      secreto,
      { ...c.opciones, rechazarEnlaces: true, raizSinEnlaces: raiz, huellaEsperada: huella },
    );
    if (secreto === undefined) return r;
    // Solo se avisa de «ya no lo tiene» si es verdad: el token puede seguir en otra parte del
    // archivo (p. ej. en el historial de un proyecto), donde no se toca.
    const despues = await leerConfigAgente(c.archivo).catch(() => null);
    if (despues !== null && despues.includes(secreto)) {
      return {
        ...r,
        tokenSigueEn: dondeEstaElToken(c.def.formato, despues, c.archivo, secreto),
      };
    }
    return { ...r, tokenEscrito: true };
  }

  /** Fragmento para copiar a mano: lleva la variable del token, nunca el token. */
  async configuracion(id: IdAsistente, pedido?: ModoConexion): Promise<string> {
    const def = this.def(id);
    const ctx = await this.contexto();
    const modo = pedido ?? modosDe(def, ctx)[0] ?? (def.entradaHttp ? 'http' : 'puente');
    const valor = entradaDe(def, modo, await this.d.mcp.url(), ctx);
    if (valor === null && modo === 'puente' && def.entradaPuente) {
      throw new ErrorWolf(
        'asistentes.cli_inactiva',
        `Para conectar ${def.nombre} hace falta el cliente wolf: agréguelo al PATH desde Ajustes.`,
        { asistente: def.nombre },
      );
    }
    if (valor === null) {
      throw new ErrorWolf(
        'asistentes.no_compatible',
        `${def.nombre} todavía no se puede conectar.`,
        { asistente: def.nombre },
      );
    }
    const texto = editarEntradaMcp(
      def.formato,
      null,
      def.seccion,
      valor,
      def.archivo(this.d.plataforma),
    );
    return texto.endsWith('\n') ? texto : `${texto}\n`;
  }

  /** Carpeta de configuración del cliente (solo las de la lista blanca, y que existan). */
  async carpetaConfig(id: IdAsistente): Promise<string> {
    const def = this.def(id);
    const carpeta = def.carpeta(this.d.plataforma);
    const i = await infoLstat(carpeta);
    if (!i?.isDirectory() || i.isSymbolicLink()) {
      throw new ErrorWolf(
        'asistentes.sin_carpeta',
        `La carpeta de configuración de ${def.nombre} no existe.`,
        { asistente: def.nombre },
      );
    }
    return carpeta;
  }
}

export { NOMBRE_ENTRADA_MCP };
