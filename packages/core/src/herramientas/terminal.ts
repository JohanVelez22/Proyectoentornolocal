import { existsSync } from 'node:fs';
import { ErrorWolf } from '../errores';
import path from 'node:path';
import { nombreEjecutable } from '../plataforma/sistema';
import {
  abrirTerminalWindows,
  existeEntrada,
  lanzarEnConsolaNueva,
  terminalesWindows,
  type LanzadorSeparado,
} from '../plataforma/terminalWin';
import type { ConfianzaCa } from '../https/confianza';
import type { CapacidadesPlataforma, IdTerminal, TerminalDisponible } from '../plataforma/tipos';
import type { Rutas } from '../rutas';
import type { ResolutorRuntimes, SitioConRuntimes } from '../runtimes/runtimes';
import type { Sitio } from '../tipos';

export {
  lanzarEnConsolaNueva,
  lanzarSeparado,
  type LanzadorSeparado,
} from '../plataforma/terminalWin';

export interface DepsTerminal {
  rutas: Rutas;
  entorno?: NodeJS.ProcessEnv;
  existe?: (ruta: string) => boolean;
  lanzar?: LanzadorSeparado;
  /**
   * Quien abre la terminal (`Plataforma.abrirTerminal`). Sin ella, la de Windows con `entorno`,
   * `existe` y `lanzar` (compatibilidad con las pruebas anteriores).
   */
  plataforma?: Pick<CapacidadesPlataforma, 'abrirTerminal'> &
    Partial<Pick<CapacidadesPlataforma, 'terminalesInstaladas'>>;
  /** php.ini de la rama (lo genera si falta). */
  asegurarPhpIni?: (rama: string) => Promise<string>;
  /** Rama de PHP por defecto cuando el sitio no tiene una instalada. */
  phpPorDefecto?: () => Promise<string | null>;
  /** Node y Python del proyecto: sus carpetas van tras PHP y antes de tools/bin. */
  runtimes?: ResolutorRuntimes;
  /** Confianza en la CA local (NODE_EXTRA_CA_CERTS, bundle de Python) para la terminal. */
  confianza?: Pick<ConfianzaCa, 'envProyecto'>;
}

const RAMA = /^\d+\.\d+$/;

export class Terminal {
  private readonly entorno: NodeJS.ProcessEnv;
  private readonly existe: (ruta: string) => boolean;
  private readonly plataforma: Pick<CapacidadesPlataforma, 'abrirTerminal'> &
    Partial<Pick<CapacidadesPlataforma, 'terminalesInstaladas'>>;

  constructor(private readonly d: DepsTerminal) {
    this.entorno = d.entorno ?? process.env;
    this.existe = d.existe ?? existsSync;
    const lanzar = d.lanzar ?? lanzarEnConsolaNueva;
    const existeTerminal = d.existe ?? ((r: string) => existsSync(r) || existeEntrada(r));
    this.plataforma = d.plataforma ?? {
      abrirTerminal: (cwd, o = {}) =>
        abrirTerminalWindows(cwd, o, { entorno: this.entorno, existe: existeTerminal, lanzar }),
      terminalesInstaladas: async () => terminalesWindows(this.entorno, existeTerminal),
    };
  }

  /** Terminales instaladas que se pueden elegir (solo mira archivos). */
  async disponibles(): Promise<TerminalDisponible[]> {
    return (await this.plataforma.terminalesInstaladas?.()) ?? [];
  }

  /**
   * Entorno con PATH = [bin/php/<rama>] + [node, node_modules/.bin, python, Scripts] + tools/bin
   * + PATH actual (se respeta el nombre `Path`).
   */
  private async entornoConPath(
    php: string | null,
    sitio?: SitioConRuntimes,
  ): Promise<NodeJS.ProcessEnv> {
    const env: NodeJS.ProcessEnv = { ...this.entorno };
    const clave = Object.keys(env).find((k) => k.toLowerCase() === 'path') ?? 'Path';
    const nuevo: string[] = [];
    let rama: string | null =
      php && RAMA.test(php) && this.existe(this.d.rutas.bin('php', php)) ? php : null;
    if (rama) nuevo.push(this.d.rutas.bin('php', rama));
    else rama = (await this.d.phpPorDefecto?.()) ?? null;
    if (rama && RAMA.test(rama) && this.d.asegurarPhpIni) {
      const ini = await this.d.asegurarPhpIni(rama);
      env.WOLFCORE_PHP = path.join(this.d.rutas.bin('php', rama), nombreEjecutable('php'));
      env.WOLFCORE_PHPINI = ini;
      env.PHPRC = path.dirname(ini);
    }
    if (sitio && this.d.runtimes) {
      const rt = await this.d.runtimes.paraProyecto(sitio);
      nuevo.push(...this.d.runtimes.carpetasPath(rt));
      Object.assign(env, this.d.runtimes.variables?.(rt) ?? {});
    }
    nuevo.push(this.d.rutas.herramientas('bin'));
    if (env[clave]) nuevo.push(env[clave]!);
    env[clave] = nuevo.join(path.delimiter);
    return env;
  }

  /**
   * Abre una terminal en la carpeta del sitio con su PHP, Composer y herramientas en el PATH.
   * `terminal`: la elegida (o la predeterminada de Ajustes); sin ella, la del sistema.
   */
  async abrir(
    sitio: Pick<Sitio, 'carpeta' | 'php'> & SitioConRuntimes,
    terminal: IdTerminal | null = null,
  ): Promise<void> {
    if (!this.existe(sitio.carpeta)) {
      throw new ErrorWolf(
        'herramientas.carpeta_sitio_inexistente',
        `La carpeta del sitio no existe: ${sitio.carpeta}`,
      );
    }
    const env = await this.entornoDe(sitio);
    await this.plataforma.abrirTerminal(sitio.carpeta, { env, terminal });
  }

  /** Entorno de una consola: el del proyecto o, sin él, el de la app con sus herramientas. */
  async entornoDe(
    sitio: (Pick<Sitio, 'carpeta' | 'php'> & SitioConRuntimes) | null,
  ): Promise<NodeJS.ProcessEnv> {
    if (!sitio) return this.entornoConPath(null);
    return {
      ...(await this.entornoConPath(sitio.php, sitio)),
      ...(this.d.confianza ? await this.d.confianza.envProyecto(sitio).catch(() => ({})) : {}),
    };
  }
}
