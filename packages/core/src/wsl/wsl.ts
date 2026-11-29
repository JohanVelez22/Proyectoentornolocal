import { ErrorWolf } from '../errores';
import { nombreDistroValido, type ResultadoWsl } from '../plataforma/wslWin';
import type { IdTerminal, OpcionesAbrirTerminal } from '../plataforma/tipos';

/**
 * WSL mínimo (F12): lista de distribuciones y una terminal dentro de una de ellas, con la
 * terminal externa que la persona ya configuró. Nada de instalar distribuciones ni activar
 * características. WolfCore Dev no abre ni reenvía puertos: WSL ya publica los puertos de una
 * distribución en localhost (127.0.0.1) por su cuenta.
 */
export interface DepsWsl {
  listar: () => Promise<ResultadoWsl>;
  abrirTerminal: (cwd: string, o: OpcionesAbrirTerminal) => Promise<void>;
  /** Carpeta de inicio de Windows: desde donde se lanza la terminal. */
  inicio: string;
  terminalPorDefecto: () => Promise<IdTerminal | null>;
}

export class Wsl {
  constructor(private readonly d: DepsWsl) {}

  estado(): Promise<ResultadoWsl> {
    return this.d.listar();
  }

  /**
   * Abre una terminal en la distribución `distro`. El nombre se vuelve a comprobar contra la lista
   * de WSL en ese momento (la ventana nunca decide qué se ejecuta) y las internas de Docker
   * Desktop se rechazan.
   */
  async abrir(distro: unknown, terminal?: IdTerminal | null): Promise<void> {
    const r = await this.d.listar();
    if (r.estado === 'no-disponible' || !r.ruta) {
      throw new ErrorWolf('wsl.no_disponible', 'WSL no está disponible en este equipo.');
    }
    const d = nombreDistroValido(distro)
      ? r.distribuciones.find((x) => x.nombre === distro && !x.interna)
      : undefined;
    if (!d) {
      throw new ErrorWolf('wsl.distro_invalida', 'Esa distribución no existe o no se puede abrir.');
    }
    await this.d.abrirTerminal(this.d.inicio, {
      comando: [r.ruta, '-d', d.nombre, '--cd', '~'],
      terminal: terminal ?? (await this.d.terminalPorDefecto()),
    });
  }
}
