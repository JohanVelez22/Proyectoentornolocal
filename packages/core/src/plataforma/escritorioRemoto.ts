/**
 * Escritorio remoto (RDP): abre el cliente del sistema con todo ya puesto. La imagen del servidor
 * se ve en la ventana de ese cliente (portapapeles, varios monitores y sonido incluidos).
 *  - Windows: `mstsc.exe /v:…` (sin archivo .rdp: desde abril de 2026 Windows avisa de «conexión
 *    desconocida» al abrir uno sin firma). La contraseña va por el Administrador de credenciales.
 *  - Linux: FreeRDP (contraseña por la entrada estándar) o, si no está, Remmina (la pide él).
 *  - macOS: Windows App, por su enlace `rdp://` (la contraseña la pide la aplicación).
 * La contraseña nunca va en la línea de órdenes, ni a un archivo, ni al registro.
 */
import { spawn as spawnNode, type ChildProcess, type SpawnOptions } from 'node:child_process';
import { existsSync } from 'node:fs';
import { connect } from 'node:net';
import { ErrorWolf } from '../errores';
import type { PantallaEscritorio } from '../terminalRemota/tipos';
import { buscarEjecutableEnPath } from './buscar';
import {
  credencialesEscritorioWin,
  destinoCredencial,
  type CredencialesEscritorio,
} from './credencialEscritorioWin';
import { rutaSistema32 } from './raizSistema';

export interface OpcionesEscritorio {
  host: string;
  puerto: number;
  usuario?: string | null;
  pantalla?: PantallaEscritorio;
  /** Sesión de administración del servidor (`/admin`). */
  administrar?: boolean;
}

export type ClienteEscritorio = 'mstsc' | 'freerdp' | 'remmina' | 'windowsapp';

/**
 * Cómo quedó la contraseña: `puesta` (entra solo), `sistema` (se usa la que la persona ya tenía
 * guardada en Windows para ese servidor) o `pedira` (la pide la ventana que se abre).
 */
export interface ResultadoEscritorio {
  cliente: ClienteEscritorio;
  contrasena: 'puesta' | 'sistema' | 'pedira';
}

const conPuerto = (o: OpcionesEscritorio): string =>
  `${o.host.includes(':') ? `[${o.host}]` : o.host}:${o.puerto}`;

const medida = (p: PantallaEscritorio | undefined): [string, string] | null => {
  const m = /^(\d+)x(\d+)$/.exec(p ?? '');
  return m ? [m[1]!, m[2]!] : null;
};

export function argsMstsc(o: OpcionesEscritorio): string[] {
  const m = medida(o.pantalla);
  return [
    `/v:${conPuerto(o)}`,
    ...(m ? [`/w:${m[0]}`, `/h:${m[1]}`] : o.pantalla === 'monitores' ? ['/multimon'] : ['/f']),
    ...(o.administrar ? ['/admin'] : []),
  ];
}

export function argsFreerdp(o: OpcionesEscritorio): string[] {
  const m = medida(o.pantalla);
  return [
    `/v:${conPuerto(o)}`,
    ...(o.usuario ? [`/u:${o.usuario}`] : []),
    '/from-stdin:force',
    // Confía la primera vez y avisa si el certificado del servidor cambia después.
    '/cert:tofu',
    '+clipboard',
    ...(m
      ? [`/size:${m[0]}x${m[1]}`, '/dynamic-resolution']
      : o.pantalla === 'monitores'
        ? ['/multimon', '/f']
        : ['/f']),
    ...(o.administrar ? ['/admin'] : []),
  ];
}

export function argsRemmina(o: OpcionesEscritorio): string[] {
  const usuario = o.usuario ? `${encodeURIComponent(o.usuario)}@` : '';
  return ['-c', `rdp://${usuario}${conPuerto(o)}`];
}

export function enlaceWindowsApp(o: OpcionesEscritorio): string {
  const m = medida(o.pantalla);
  const campos: [string, string][] = [
    ['full address', `s:${conPuerto(o)}`],
    ...(o.usuario ? ([['username', `s:${o.usuario}`]] as [string, string][]) : []),
    ['screen mode id', m ? 'i:1' : 'i:2'],
    ...(m
      ? ([
          ['desktopwidth', `i:${m[0]}`],
          ['desktopheight', `i:${m[1]}`],
        ] as [string, string][])
      : []),
    ...(o.pantalla === 'monitores' ? ([['use multimon', 'i:1']] as [string, string][]) : []),
    ...(o.administrar ? ([['administrative session', 'i:1']] as [string, string][]) : []),
  ];
  return `rdp://${campos.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v).replace(/%3A/g, ':')}`).join('&')}`;
}

const CLIENTES_LINUX = ['xfreerdp3', 'xfreerdp', 'wlfreerdp3', 'wlfreerdp'] as const;

type Lanzar = (programa: string, args: string[], o: SpawnOptions) => ChildProcess;

export interface DepsEscritorio {
  plataforma?: NodeJS.Platform;
  entorno?: NodeJS.ProcessEnv;
  lanzar?: Lanzar;
  buscar?(nombre: string): string | null;
  credenciales?(): Promise<CredencialesEscritorio | null>;
  /** Comprueba que el puerto responde antes de abrir nada. */
  responde?(host: string, puerto: number): Promise<void>;
  /** Cuánto se vigila que FreeRDP no se cierre nada más abrirse. */
  esperaMs?: number;
}

/** Conecta y cuelga: así el fallo se explica en WolfCore Dev y no en una ventana ajena. */
export function comprobarPuerto(host: string, puerto: number, plazoMs = 8000): Promise<void> {
  return new Promise((ok, no) => {
    const s = connect({ host, port: puerto });
    const fin = (e?: unknown): void => {
      s.destroy();
      if (e === undefined) ok();
      else no(e);
    };
    s.setTimeout(plazoMs, () => fin(Object.assign(new Error('plazo'), { code: 'ETIMEDOUT' })));
    s.once('connect', () => fin());
    s.once('error', fin);
  });
}

const sinCliente = (): ErrorWolf =>
  new ErrorWolf(
    'escritorio.sin_cliente',
    'No hay ningún programa de Escritorio remoto en este equipo.',
  );
const noAbrio = (): ErrorWolf =>
  new ErrorWolf('escritorio.no_abrio', 'El Escritorio remoto se cerró nada más abrirse.');

export class EscritorioRemoto {
  private readonly plataforma: NodeJS.Platform;
  /** Ventanas abiertas por destino: la credencial se quita al cerrar la última. */
  private readonly abiertas = new Map<string, number>();

  constructor(private readonly d: DepsEscritorio = {}) {
    this.plataforma = d.plataforma ?? process.platform;
  }

  async abrir(o: OpcionesEscritorio, contrasena: string | null): Promise<ResultadoEscritorio> {
    await (this.d.responde ?? comprobarPuerto)(o.host, o.puerto);
    if (this.plataforma === 'win32') return this.abrirWindows(o, contrasena);
    if (this.plataforma === 'darwin') return this.abrirMac(o);
    return this.abrirLinux(o, contrasena);
  }

  /** Al cerrar la app: quita las credenciales temporales (las ventanas abiertas siguen). */
  async olvidar(): Promise<void> {
    if (!this.abiertas.size) return;
    const c = await this.credenciales();
    for (const destino of this.abiertas.keys()) c?.quitar(destino);
    this.abiertas.clear();
  }

  private credenciales(): Promise<CredencialesEscritorio | null> {
    return (this.d.credenciales ?? credencialesEscritorioWin)();
  }

  private lanzar(programa: string, args: string[], o: SpawnOptions): Promise<ChildProcess> {
    return new Promise((ok, no) => {
      const h = (this.d.lanzar ?? spawnNode)(programa, args, {
        env: this.d.entorno ?? process.env,
        ...o,
      });
      h.once('error', () => no(sinCliente()));
      h.once('spawn', () => ok(h));
    });
  }

  private async abrirWindows(
    o: OpcionesEscritorio,
    contrasena: string | null,
  ): Promise<ResultadoEscritorio> {
    const destino = destinoCredencial(o.host);
    const c = await this.credenciales();
    const puesta = !!(contrasena && o.usuario && c?.poner(destino, o.usuario, contrasena));
    const quitar = (): void => {
      const n = (this.abiertas.get(destino) ?? 1) - 1;
      if (n > 0) this.abiertas.set(destino, n);
      else {
        this.abiertas.delete(destino);
        c?.quitar(destino);
      }
    };
    // Una nuestra de otra conexión al mismo servidor entraría con aquel usuario: se quita antes.
    if (!puesta) c?.quitar(destino);
    if (puesta) this.abiertas.set(destino, (this.abiertas.get(destino) ?? 0) + 1);
    try {
      const h = await this.lanzar(
        rutaSistema32(this.d.entorno ?? process.env, 'mstsc.exe'),
        argsMstsc(o),
        { detached: true, stdio: 'ignore' },
      );
      h.unref();
      if (puesta) h.once('exit', quitar);
    } catch (e) {
      if (puesta) quitar();
      throw e;
    }
    return {
      cliente: 'mstsc',
      contrasena: puesta ? 'puesta' : c?.mirar(destino) === 'ajena' ? 'sistema' : 'pedira',
    };
  }

  private async abrirMac(o: OpcionesEscritorio): Promise<ResultadoEscritorio> {
    const h = await this.lanzar('/usr/bin/open', [enlaceWindowsApp(o)], { stdio: 'ignore' });
    // `open` termina con error si ninguna aplicación atiende rdp://.
    if ((await codigoSalida(h, 10_000)) !== 0) throw sinCliente();
    return { cliente: 'windowsapp', contrasena: 'pedira' };
  }

  private async abrirLinux(
    o: OpcionesEscritorio,
    contrasena: string | null,
  ): Promise<ResultadoEscritorio> {
    const entorno = this.d.entorno ?? process.env;
    const buscar =
      this.d.buscar ??
      ((n: string) => buscarEjecutableEnPath(n, { entorno, existe: existsSync }, this.plataforma));
    const free = CLIENTES_LINUX.map(buscar).find((r) => r);
    if (free) {
      if (!contrasena) {
        throw new ErrorWolf('ssh.contrasena_requerida', 'Escriba la contraseña.');
      }
      const h = await this.lanzar(free, argsFreerdp(o), {
        detached: true,
        stdio: ['pipe', 'ignore', 'ignore'],
      });
      h.stdin?.on('error', () => undefined);
      h.stdin?.end(`${contrasena}\n`);
      // Se cierra enseguida si el servidor no acepta el usuario o la contraseña.
      const codigo = await codigoSalida(h, this.d.esperaMs ?? 4000);
      if (codigo !== null && codigo !== 0) throw noAbrio();
      h.unref();
      return { cliente: 'freerdp', contrasena: 'puesta' };
    }
    const remmina = buscar('remmina');
    if (!remmina) throw sinCliente();
    const h = await this.lanzar(remmina, argsRemmina(o), { detached: true, stdio: 'ignore' });
    h.unref();
    return { cliente: 'remmina', contrasena: 'pedira' };
  }
}

/** Código de salida, o null si sigue abierto al cumplirse el plazo. */
function codigoSalida(h: ChildProcess, plazoMs: number): Promise<number | null> {
  return new Promise((r) => {
    const t = setTimeout(() => r(null), plazoMs);
    h.once('exit', (c) => {
      clearTimeout(t);
      r(c ?? 1);
    });
  });
}
