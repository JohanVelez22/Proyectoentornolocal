import { ErrorWolf } from '../errores';
import type { AvanceHerramienta } from '../herramientas/lectorProgreso';
import {
  APPS_WINGET,
  esIdAppWinget,
  type AccionWinget,
  type ComandoAppWinget,
  type EjecutarWinget,
  type EstadoAppWinget,
  type IdAppWinget,
  type ResultadoInstalacionApp,
} from './appsWingetWin';

/**
 * Los mismos programas que en Windows instala winget, con el gestor de paquetes de Linux o macOS:
 *  - Homebrew (`brew`): no pide permisos, corre en segundo plano con el avance a la vista.
 *  - apt, dnf o pacman: piden la contraseña, así que se abre una terminal VISIBLE con la orden y
 *    la escribe la persona (la aplicación nunca la ve).
 *  - Sin paquete para este sistema: se abre la página oficial.
 * Catálogo CERRADO y gestores por ruta absoluta: nada que venga de la ventana llega a la orden.
 */
export interface PaquetesUnix {
  brew?: string;
  /** Aplicación con ventana de Homebrew (solo macOS). */
  cask?: string;
  apt?: string;
  dnf?: string;
  pacman?: string;
  /** Ejecutables que delatan que está instalado. */
  ejecutables: readonly string[];
  /** Aplicación de macOS (`/Applications/<nombre>.app`). */
  aplicacion?: string;
}

export const PAQUETES_UNIX: Record<IdAppWinget, PaquetesUnix> = {
  pwsh: { brew: 'powershell', ejecutables: ['pwsh'] },
  git: { brew: 'git', apt: 'git', dnf: 'git', pacman: 'git', ejecutables: ['git'] },
  gh: { brew: 'gh', apt: 'gh', dnf: 'gh', pacman: 'github-cli', ejecutables: ['gh'] },
  lmstudio: { cask: 'lm-studio', ejecutables: ['lm-studio', 'lms'], aplicacion: 'LM Studio' },
  opencodeDesktop: {
    cask: 'opencode-desktop',
    ejecutables: ['opencode-desktop'],
    aplicacion: 'OpenCode',
  },
  claudeDesktop: { cask: 'claude', ejecutables: ['claude-desktop'], aplicacion: 'Claude' },
  antigravity: { cask: 'antigravity', ejecutables: ['antigravity'], aplicacion: 'Antigravity' },
  antigravityCli: { cask: 'antigravity-cli', ejecutables: ['agy'] },
  podman: {
    brew: 'podman',
    apt: 'podman',
    dnf: 'podman',
    pacman: 'podman',
    ejecutables: ['podman'],
  },
  dockerDesktop: { cask: 'docker-desktop', ejecutables: ['docker'], aplicacion: 'Docker' },
};

export type GestorUnix = 'brew' | 'apt' | 'dnf' | 'pacman';

export interface DepsAppsUnix {
  sistema: 'linux' | 'macos';
  /** Gestores de este equipo por ruta absoluta (null si no están). */
  gestores: () => Record<GestorUnix | 'sudo', string | null>;
  buscar: (ejecutable: string) => string | null;
  existe: (ruta: string) => boolean;
  inicio: string;
  ejecutar: EjecutarWinget;
  abrirTerminal: (cwd: string, comando: string[]) => Promise<void>;
  alAvance?: (clave: string, a: AvanceHerramienta) => void;
}

const PLAZO_INSTALAR_MS = 30 * 60_000;
const NOMBRE_PAQUETE = /^[a-z0-9][a-z0-9.+_-]{0,80}$/;

interface Orden {
  gestor: GestorUnix;
  programa: string;
  sudo: string | null;
  args: string[];
}

export class AppsUnix {
  private ocupado = false;

  constructor(private readonly d: DepsAppsUnix) {}

  private validar(app: unknown): IdAppWinget {
    if (!esIdAppWinget(app)) {
      throw new ErrorWolf('ia.argumento_invalido', 'Argumento no válido: app', { campo: 'app' });
    }
    return app;
  }

  /** La orden de este equipo para esa app; null si aquí no hay un paquete o un gestor que la tenga. */
  private orden(id: IdAppWinget, accion: AccionWinget): Orden | null {
    const p = PAQUETES_UNIX[id];
    const g = this.d.gestores();
    const cask = this.d.sistema === 'macos' ? p.cask : undefined;
    const deBrew = cask ?? p.brew;
    const ok = (n: string | undefined): n is string => n !== undefined && NOMBRE_PAQUETE.test(n);
    // En Linux manda el gestor de la distribución; Homebrew queda para quien no tiene otro.
    const verbos: Record<Exclude<GestorUnix, 'brew'>, string[]> = {
      apt: ['install', '-y'],
      dnf: [accion === 'upgrade' ? 'upgrade' : 'install', '-y'],
      pacman: ['-S', '--needed'],
    };
    for (const gestor of ['apt', 'dnf', 'pacman'] as const) {
      const programa = g[gestor];
      const paquete = p[gestor];
      if (programa && g.sudo && ok(paquete)) {
        return { gestor, programa, sudo: g.sudo, args: [...verbos[gestor], paquete] };
      }
    }
    if (g.brew && ok(deBrew)) {
      return {
        gestor: 'brew',
        programa: g.brew,
        sudo: null,
        args: [accion, ...(cask ? ['--cask'] : []), deBrew],
      };
    }
    return null;
  }

  private texto(o: Orden): string {
    const corto = o.gestor === 'apt' ? 'apt-get' : o.gestor;
    return [...(o.sudo ? ['sudo'] : []), corto, ...o.args].join(' ');
  }

  comando(appBruta: unknown, accion: AccionWinget = 'install'): ComandoAppWinget {
    const id = this.validar(appBruta);
    const { nombre, web } = APPS_WINGET[id];
    const o = this.orden(id, accion === 'upgrade' ? 'upgrade' : 'install');
    return {
      app: id,
      nombre,
      accion,
      texto: o ? this.texto(o) : web,
      modo: o ? (o.sudo ? 'terminal' : 'app') : 'web',
      web,
    };
  }

  estado(appBruta: unknown): Promise<EstadoAppWinget> {
    const id = this.validar(appBruta);
    const p = PAQUETES_UNIX[id];
    const app = p.aplicacion;
    const enAplicaciones =
      this.d.sistema === 'macos' &&
      app !== undefined &&
      [`/Applications/${app}.app`, `${this.d.inicio}/Applications/${app}.app`].some(this.d.existe);
    const o = this.orden(id, 'install');
    return Promise.resolve({
      app: id,
      nombre: APPS_WINGET[id].nombre,
      idWinget: o ? `${o.gestor} · ${o.args.at(-1)}` : new URL(APPS_WINGET[id].web).hostname,
      web: APPS_WINGET[id].web,
      winget: true,
      instalado: enAplicaciones || p.ejecutables.some((e) => this.d.buscar(e) !== null),
      version: null,
      disponible: null,
    });
  }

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
    const o = this.orden(id, accion);
    if (!o) {
      throw new ErrorWolf('herramientas.pieza_gestor_ausente', 'No se encontró el gestor.', {
        gestor: this.d.sistema === 'macos' ? 'Homebrew' : 'apt, dnf, pacman',
      });
    }
    if (o.sudo) {
      await this.d.abrirTerminal(this.d.inicio, [o.sudo, o.programa, ...o.args]);
      return { resultado: 'terminal', salida: '' };
    }
    if (this.ocupado) {
      throw new ErrorWolf('herramientas.pieza_ocupado', 'Ya hay una instalación en curso.');
    }
    this.ocupado = true;
    try {
      const clave = `winget:${id}`;
      const avisar = this.d.alAvance;
      avisar?.(clave, { fase: 'preparando', porcentaje: null, hecho: null, total: null });
      const r = await this.d.ejecutar(o.programa, o.args, PLAZO_INSTALAR_MS, (a) =>
        avisar?.(clave, a),
      );
      if (r.codigo !== 0) {
        throw new ErrorWolf(
          'herramientas.pieza_instalacion_fallo',
          'La instalación no terminó bien.',
          { codigo: r.codigo },
        );
      }
      return { resultado: 'instalado', salida: r.salida.slice(-1500) };
    } finally {
      this.ocupado = false;
    }
  }
}
