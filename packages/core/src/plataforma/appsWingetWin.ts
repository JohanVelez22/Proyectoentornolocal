import { ErrorWolf } from '../errores';
import type { AvanceHerramienta } from '../herramientas/lectorProgreso';
import {
  BANDERAS_ACUERDOS_WINGET,
  textoComandoWinget,
  type AcuerdosWinget,
} from '../acuerdosWinget';

/**
 * Programas que WolfCore Dev instala con UN botón por winget (PowerShell 7, Git, LM Studio y las
 * aplicaciones de agentes con interfaz). Catálogo CERRADO: cada id de winget va fijo aquí y se
 * comprobó contra `microsoft/winget-pkgs` (el manifiesto oficial fija el SHA-256 del instalador y
 * winget lo verifica antes de ejecutarlo). Nada que venga de la ventana llega al comando.
 *
 * Seguridad:
 *  - winget va por su RUTA ABSOLUTA (el alias de `WindowsApps`), sin shell y con argumentos fijos.
 *  - Con `--scope user` cuando el manifiesto ofrece un instalador de usuario (sin UAC). Si el
 *    paquete solo trae un instalador del equipo, winget pide el permiso él mismo (solo entonces).
 *  - Instalar exige `confirmado === true` y enseña antes el comando EXACTO y los acuerdos de
 *    licencia que se aceptan (`AcuerdosWinget`).
 */
export const IDS_APP_WINGET = [
  'pwsh',
  'git',
  'gh',
  'lmstudio',
  'opencodeDesktop',
  'claudeDesktop',
  'antigravity',
  'antigravityCli',
  'podman',
  'dockerDesktop',
] as const;
export type IdAppWinget = (typeof IDS_APP_WINGET)[number];

export interface AppWinget {
  id: IdAppWinget;
  /** Nombre del programa (marca: no se traduce). */
  nombre: string;
  /** Id EXACTO del paquete en winget. */
  winget: string;
  /** El manifiesto ofrece un instalador de usuario: se pide con `--scope user` (sin UAC). */
  usuario: boolean;
  /** Página oficial. */
  web: string;
}

const app = (x: AppWinget): AppWinget => x;

export const APPS_WINGET: Record<IdAppWinget, AppWinget> = {
  // MSIX por usuario en el manifiesto (sin campo de alcance): sin `--scope`.
  pwsh: app({
    id: 'pwsh',
    nombre: 'PowerShell 7',
    winget: 'Microsoft.PowerShell',
    usuario: false,
    web: 'https://github.com/PowerShell/PowerShell',
  }),
  git: app({
    id: 'git',
    nombre: 'Git',
    winget: 'Git.Git',
    usuario: true,
    web: 'https://git-scm.com/',
  }),
  gh: app({
    id: 'gh',
    nombre: 'GitHub CLI',
    winget: 'GitHub.cli',
    usuario: false,
    web: 'https://cli.github.com/',
  }),
  lmstudio: app({
    id: 'lmstudio',
    nombre: 'LM Studio',
    winget: 'ElementLabs.LMStudio',
    usuario: true,
    web: 'https://lmstudio.ai/',
  }),
  opencodeDesktop: app({
    id: 'opencodeDesktop',
    nombre: 'OpenCode Desktop',
    winget: 'Anomaly.OpenCode.Desktop',
    usuario: true,
    web: 'https://opencode.ai/',
  }),
  // MSIX (y un exe) sin alcance declarado: winget elige; si hiciera falta permiso, lo pide él.
  claudeDesktop: app({
    id: 'claudeDesktop',
    nombre: 'Claude Desktop',
    winget: 'Anthropic.Claude',
    usuario: false,
    web: 'https://claude.ai/download',
  }),
  antigravity: app({
    id: 'antigravity',
    nombre: 'Google Antigravity',
    winget: 'Google.Antigravity',
    usuario: true,
    web: 'https://antigravity.google/',
  }),
  // Portable: winget lo deja en la carpeta del usuario.
  antigravityCli: app({
    id: 'antigravityCli',
    nombre: 'Antigravity CLI',
    winget: 'Google.AntigravityCLI',
    usuario: false,
    web: 'https://antigravity.google/docs/cli/install',
  }),
  // Motores de contenedores (P3, asistente de Contenedores). Los dos manifiestos son de alcance
  // de equipo (`Scope: machine`): winget pide él mismo el permiso de administrador.
  podman: app({
    id: 'podman',
    nombre: 'Podman',
    winget: 'RedHat.Podman',
    usuario: false,
    web: 'https://podman.io/',
  }),
  dockerDesktop: app({
    id: 'dockerDesktop',
    nombre: 'Docker Desktop',
    winget: 'Docker.DockerDesktop',
    usuario: false,
    web: 'https://www.docker.com/products/docker-desktop/',
  }),
};

/** Agentes con interfaz (IA › Agentes, grupo «Con interfaz»), todos con paquete oficial de winget. */
export const APPS_AGENTES_GUI: readonly IdAppWinget[] = [
  'opencodeDesktop',
  'claudeDesktop',
  'antigravity',
];

/**
 * Cómo se llaman en «Aplicaciones instaladas» de Windows las apps que también se bajan de su web.
 * Los nombres van acotados: «Antigravity CLI» y «Claude Code» son otros programas.
 */
const NOMBRE_REGISTRADO: Partial<Record<IdAppWinget, RegExp>> = {
  antigravity: /^(?:Google )?Antigravity(?: IDE)?(?: \(User\))?$/i,
  opencodeDesktop: /^OpenCode(?: Desktop)?(?: \d[\w.-]*)?$/i,
  claudeDesktop: /^Claude(?: Desktop)?$/i,
};

export const ID_WINGET_VALIDO = /^[A-Za-z0-9][A-Za-z0-9.+_-]{0,80}$/;

export const esIdAppWinget = (x: unknown): x is IdAppWinget =>
  typeof x === 'string' && (IDS_APP_WINGET as readonly string[]).includes(x);

export type AccionWinget = 'install' | 'upgrade';

/** Argumentos de winget para instalar o actualizar una app del catálogo. */
export function argsAppWinget(id: IdAppWinget, accion: AccionWinget = 'install'): string[] {
  const a = APPS_WINGET[id];
  if (!ID_WINGET_VALIDO.test(a.winget)) throw new Error('Id de winget no válido');
  return [
    accion,
    '--id',
    a.winget,
    '--exact',
    '--source',
    'winget',
    ...(a.usuario ? ['--scope', 'user'] : []),
    ...BANDERAS_ACUERDOS_WINGET,
    '--disable-interactivity',
  ];
}

/** Lo que se enseña antes de confirmar: el comando exacto y los acuerdos que se aceptan. */
export interface ComandoAppWinget {
  app: IdAppWinget;
  nombre: string;
  accion: AccionWinget;
  texto: string;
  /** Solo winget: acuerdos de licencia que se aceptan. */
  acuerdos?: AcuerdosWinget;
  /**
   * Cómo se instala: `app` en segundo plano, `terminal` en una terminal visible (pide la
   * contraseña; Linux) o `web` desde su página oficial (no hay paquete para este sistema).
   */
  modo: 'app' | 'terminal' | 'web';
  web: string;
}

export function comandoAppWinget(
  id: IdAppWinget,
  accion: AccionWinget = 'install',
): ComandoAppWinget {
  const texto = textoComandoWinget(argsAppWinget(id, accion));
  const a = APPS_WINGET[id];
  return {
    app: id,
    nombre: a.nombre,
    accion,
    texto,
    modo: 'app',
    web: a.web,
    acuerdos: { nombre: a.nombre, id: a.winget, comando: texto },
  };
}

/**
 * Códigos de winget que no son un fallo: ya estaba instalado o no hay una versión más nueva
 * (`APPINSTALLER_CLI_ERROR_PACKAGE_ALREADY_INSTALLED` y `…_UPDATE_NOT_APPLICABLE`).
 */
export const WINGET_YA_INSTALADO = 0x8a150061;
export const WINGET_SIN_ACTUALIZACION = 0x8a15002b;
/** `APPINSTALLER_CLI_ERROR_NO_APPLICATIONS_FOUND`: `winget list` no encontró el paquete. */
export const WINGET_NO_ENCONTRADO = 0x8a150014;

/** El código de salida como entero sin signo de 32 bits (Node puede darlo con signo). */
export const codigoSinSigno = (c: number): number => c >>> 0;

export type ResultadoWinget = 'instalado' | 'ya-estaba';

export function interpretarSalidaWinget(codigo: number): ResultadoWinget | null {
  const c = codigoSinSigno(codigo);
  if (c === 0) return 'instalado';
  if (c === WINGET_YA_INSTALADO || c === WINGET_SIN_ACTUALIZACION) return 'ya-estaba';
  return null;
}

/**
 * Versión instalada según `winget list --id <id> --exact`: la fila que nombra el id; la columna
 * que le sigue es la versión y, si hay tres, la segunda es la disponible. Null si no aparece.
 */
export function leerListaWinget(
  salida: string,
  idWinget: string,
): { version: string | null; disponible: string | null } | null {
  const id = idWinget.toLowerCase();
  for (const linea of salida.split(/\r?\n/)) {
    const partes = linea.trim().split(/\s+/);
    const i = partes.findIndex((p) => p.toLowerCase() === id);
    if (i < 0) continue;
    const resto = partes.slice(i + 1);
    const version = resto[0] && /^[\w.+-]{1,40}$/.test(resto[0]) ? resto[0] : null;
    const disponible =
      resto.length >= 3 && /^[\w.+-]{1,40}$/.test(resto[1]!) ? (resto[1] ?? null) : null;
    return { version, disponible };
  }
  return null;
}

export type EjecutarWinget = (
  archivo: string,
  args: string[],
  plazoMs: number,
  /** Si se da, el ejecutor avisa del avance (fase, porcentaje, bytes) mientras corre. */
  alAvance?: (a: AvanceHerramienta) => void,
) => Promise<{ codigo: number; salida: string }>;

export interface DepsAppsWinget {
  /**
   * Programas registrados en Windows (`programasRegistrados`): encuentra lo que se instaló con el
   * instalador de su web, que `winget list` no siempre reconoce. Sin él, solo cuenta winget.
   */
  registrados?: () => Promise<Record<string, string>[]>;
  /** winget por ruta absoluta, o null si no está. */
  winget: () => string | null;
  ejecutar: EjecutarWinget;
  /** Avance de una instalación en curso (`clave` = `winget:<app>`); la ventana lo pinta. */
  alAvance?: (clave: string, a: AvanceHerramienta) => void;
}

export interface EstadoAppWinget {
  app: IdAppWinget;
  nombre: string;
  idWinget: string;
  web: string;
  /** winget está en este equipo (si no, no se puede instalar desde aquí). */
  winget: boolean;
  instalado: boolean;
  version: string | null;
  /** Versión más nueva que ofrece winget, si la hay. */
  disponible: string | null;
}

export interface ResultadoInstalacionApp {
  /** `terminal`: se abrió una terminal con la orden; termina ahí. */
  resultado: ResultadoWinget | 'terminal';
  /** Final de la salida de winget (para enseñarlo). */
  salida: string;
}

const PLAZO_INSTALAR_MS = 15 * 60_000;
const PLAZO_LISTA_MS = 30_000;

/** Lo que ofrecen el instalador de Windows (winget) y el de Linux y macOS (`AppsUnix`). */
export interface AppsSistema {
  comando(app: unknown, accion?: AccionWinget): ComandoAppWinget;
  estado(app: unknown): Promise<EstadoAppWinget>;
  instalar(
    app: unknown,
    confirmado: unknown,
    accion?: AccionWinget,
  ): Promise<ResultadoInstalacionApp>;
}

/** Instala y consulta las apps del catálogo con winget, de a una. */
export class AppsWinget {
  private ocupado = false;

  constructor(private readonly d: DepsAppsWinget) {}

  private validar(app: unknown): IdAppWinget {
    if (!esIdAppWinget(app)) {
      throw new ErrorWolf('ia.argumento_invalido', 'Argumento no válido: app', { campo: 'app' });
    }
    return app;
  }

  private rutaWinget(): string {
    const w = this.d.winget();
    if (!w) {
      throw new ErrorWolf('herramientas.pieza_gestor_ausente', 'No se encontró winget.', {
        gestor: 'winget',
      });
    }
    return w;
  }

  comando(appBruta: unknown, accion: AccionWinget = 'install'): ComandoAppWinget {
    return comandoAppWinget(this.validar(appBruta), accion);
  }

  /**
   * Estado de una app: primero `winget list` y, si no la ve, los programas registrados en Windows
   * (Google Antigravity instalado desde su web figura como «Antigravity IDE» y winget no lo asocia).
   */
  async estado(appBruta: unknown): Promise<EstadoAppWinget> {
    const id = this.validar(appBruta);
    const a = APPS_WINGET[id];
    const w = this.d.winget();
    const base: EstadoAppWinget = {
      app: id,
      nombre: a.nombre,
      idWinget: a.winget,
      web: a.web,
      winget: w !== null,
      instalado: false,
      version: null,
      disponible: null,
    };
    const fila = w ? await this.filaDeWinget(w, a.winget) : null;
    if (fila) return { ...base, instalado: true, ...fila };
    const version = await this.versionRegistrada(id);
    return version === undefined ? base : { ...base, instalado: true, version };
  }

  /** Fila de `winget list` de un paquete; null si no está o winget falla. */
  private async filaDeWinget(
    winget: string,
    paquete: string,
  ): Promise<ReturnType<typeof leerListaWinget>> {
    try {
      const r = await this.d.ejecutar(
        winget,
        [
          'list',
          '--id',
          paquete,
          '--exact',
          '--source',
          'winget',
          '--accept-source-agreements',
          '--disable-interactivity',
        ],
        PLAZO_LISTA_MS,
      );
      return r.codigo === 0 ? leerListaWinget(r.salida, paquete) : null;
    } catch {
      return null;
    }
  }

  /** Versión con que Windows registró la app (null si no la dice); undefined si no está. */
  private async versionRegistrada(id: IdAppWinget): Promise<string | null | undefined> {
    const nombre = NOMBRE_REGISTRADO[id];
    if (!nombre || !this.d.registrados) return undefined;
    const programas = await this.d.registrados().catch(() => []);
    const p = programas.find((x) => nombre.test(x.DisplayName ?? ''));
    return p ? p.DisplayVersion || null : undefined;
  }

  /** Instala (o actualiza) con winget. Exige `confirmado === true`; una a la vez. */
  async instalar(
    appBruta: unknown,
    confirmado: unknown,
    accion: AccionWinget = 'install',
  ): Promise<ResultadoInstalacionApp> {
    if (confirmado !== true) {
      throw new ErrorWolf(
        'herramientas.config_sin_confirmar',
        'Confirme el cambio antes de continuar.',
      );
    }
    const id = this.validar(appBruta);
    if (accion !== 'install' && accion !== 'upgrade') {
      throw new ErrorWolf('ia.argumento_invalido', 'Argumento no válido: accion', {
        campo: 'accion',
      });
    }
    const winget = this.rutaWinget();
    if (this.ocupado) {
      throw new ErrorWolf('herramientas.pieza_ocupado', 'Ya hay una instalación en curso.');
    }
    this.ocupado = true;
    try {
      const clave = `winget:${id}`;
      const avisar = this.d.alAvance;
      avisar?.(clave, { fase: 'preparando', porcentaje: null, hecho: null, total: null });
      const args = argsAppWinget(id, accion);
      const r = avisar
        ? await this.d.ejecutar(winget, args, PLAZO_INSTALAR_MS, (a) => avisar(clave, a))
        : await this.d.ejecutar(winget, args, PLAZO_INSTALAR_MS);
      const resultado = interpretarSalidaWinget(r.codigo);
      if (!resultado) {
        throw new ErrorWolf(
          'herramientas.pieza_instalacion_fallo',
          'La instalación no terminó bien.',
          { codigo: codigoSinSigno(r.codigo) },
        );
      }
      return { resultado, salida: r.salida.slice(-1500) };
    } finally {
      this.ocupado = false;
    }
  }
}
