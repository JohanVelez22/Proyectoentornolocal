import { ErrorWolf, type CodigoError } from '../errores';
import type { Lanzador } from '../plataforma/tipos';

/**
 * Inicio de sesión en GitHub sin terminal (P5): `gh auth login --web` corre en segundo plano, sin
 * consola visible, y de su salida solo se toma el código de un solo uso (`XXXX-XXXX`). El usuario
 * lo escribe en https://github.com/login/device (dirección FIJA: nunca la que imprima el proceso)
 * y entra como quiera (clave, Google, llave de acceso, 2FA). gh guarda el token en el almacén de
 * credenciales del sistema: este módulo nunca lo lee, lo registra ni lo devuelve.
 *
 * Se usa el cliente OAuth propio de GitHub CLI (no se registra ninguna aplicación). gh pide sus
 * permisos mínimos, que se muestran al usuario: `PERMISOS_GH`.
 */

/** Dirección fija donde se escribe el código. */
export const URL_DISPOSITIVO_GITHUB = 'https://github.com/login/device';

/** Permisos mínimos que pide GitHub CLI al iniciar sesión (no se agregan otros). */
export const PERMISOS_GH = ['repo', 'read:org', 'gist'] as const;

/** Argumentos de `gh` para el inicio de sesión por dispositivo. */
export const ARGS_LOGIN_GH = [
  'auth',
  'login',
  '--web',
  '--hostname',
  'github.com',
  '--git-protocol',
  'https',
] as const;

/** Un código de dispositivo de GitHub: 4 + 4 letras o números. */
const CODIGO = /one-time code:\s*([A-Z0-9]{4}-[A-Z0-9]{4})\b/;

/** Los códigos de dispositivo de GitHub vencen a los 15 minutos. */
export const PLAZO_DISPOSITIVO_MS = 15 * 60_000;
/** Cada cuánto se consulta `gh auth status` mientras se espera. */
export const INTERVALO_ESTADO_MS = 5_000;
/** Tras ver la sesión abierta, cuánto se espera a que gh termine solo antes de cortarlo. */
const GRACIA_FIN_MS = 30_000;

export type EstadoDispositivo =
  | { estado: 'inactivo' }
  | { estado: 'iniciando' }
  | { estado: 'esperando'; codigo: string; vence: string }
  | { estado: 'conectado'; usuario: string | null }
  | { estado: 'cancelado' }
  | { estado: 'error'; codigoError: CodigoError };

/** Extrae el código de una línea de la salida de gh (null si no lo trae). */
export function codigoDeLinea(linea: string): string | null {
  // Sin colores (gh no colorea fuera de una terminal) pero por si acaso se quitan los ANSI.
  // eslint-disable-next-line no-control-regex
  const limpia = linea.replace(/\x1b\[[0-9;]*m/g, '');
  return CODIGO.exec(limpia)?.[1] ?? null;
}

export interface DepsSesionDispositivo {
  lanzar: Lanzador;
  /** Ruta de gh (null si no está instalado). */
  rutaGh: () => string | null;
  /** `gh auth status`: ¿hay sesión y con qué usuario? */
  estadoSesion: () => Promise<{ conectado: boolean; usuario: string | null }>;
  /** Cada cambio de estado (el núcleo lo emite como `github:sesion`). */
  alCambiar: (e: EstadoDispositivo) => void;
  ahora?: () => number;
  intervaloMs?: number;
  plazoMs?: number;
}

export class SesionDispositivoGh {
  private actual: EstadoDispositivo = { estado: 'inactivo' };
  private control: AbortController | null = null;
  private temporizador: ReturnType<typeof setInterval> | null = null;
  private vencimiento: ReturnType<typeof setTimeout> | null = null;
  private gracia: ReturnType<typeof setTimeout> | null = null;
  private causaFin: 'cancelado' | 'caducado' | 'conectado' | null = null;

  constructor(private readonly d: DepsSesionDispositivo) {}

  estado(): EstadoDispositivo {
    return { ...this.actual };
  }

  enCurso(): boolean {
    return this.control !== null;
  }

  private fijar(e: EstadoDispositivo): void {
    this.actual = e;
    try {
      this.d.alCambiar({ ...e });
    } catch {
      // quien escucha no debe cortar el inicio de sesión
    }
  }

  /**
   * Lanza `gh auth login --web` sin consola. Resuelve en cuanto el proceso arrancó; el código y
   * el resultado llegan por `alCambiar`. Una sola sesión a la vez.
   */
  async iniciar(): Promise<void> {
    if (this.control) {
      throw new ErrorWolf(
        'github.sesion_en_curso',
        'Ya hay un inicio de sesión de GitHub en curso.',
      );
    }
    const gh = this.d.rutaGh();
    if (!gh) {
      throw new ErrorWolf(
        'github.gh_no_instalado',
        'GitHub CLI (gh) no está instalado: instálelo primero.',
      );
    }
    const control = new AbortController();
    this.control = control;
    this.causaFin = null;
    this.fijar({ estado: 'iniciando' });
    const plazo = this.d.plazoMs ?? PLAZO_DISPOSITIVO_MS;
    this.vencimiento = setTimeout(() => this.terminar('caducado'), plazo);
    this.vencimiento.unref?.();

    const alLinea = (l: string): void => {
      // La salida de gh no se registra ni se reenvía: solo se busca el código.
      if (this.actual.estado !== 'iniciando') return;
      const codigo = codigoDeLinea(l);
      if (!codigo) return;
      const ahora = this.d.ahora?.() ?? Date.now();
      this.fijar({ estado: 'esperando', codigo, vence: new Date(ahora + plazo).toISOString() });
      this.armarConsulta();
    };

    const proceso = this.d
      .lanzar(gh, [...ARGS_LOGIN_GH], {
        senal: control.signal,
        env: {
          // Sin preguntas: gh imprime el código y espera la autorización en el navegador.
          GH_PROMPT_DISABLED: '1',
          GH_NO_UPDATE_NOTIFIER: '1',
          NO_COLOR: '1',
        },
        alLinea,
      })
      .then(
        () => this.alSalir(control),
        () => this.alSalir(control),
      );
    // El resultado llega por alCambiar; el arranque no espera al final del proceso.
    void proceso;
  }

  /** Corta el inicio de sesión en curso (mata gh y sus hijos). */
  cancelar(): void {
    if (!this.control) return;
    this.terminar('cancelado');
  }

  private armarConsulta(): void {
    if (this.temporizador) return;
    this.temporizador = setInterval(
      () => void this.consultar(),
      this.d.intervaloMs ?? INTERVALO_ESTADO_MS,
    );
    this.temporizador.unref?.();
  }

  private consultando = false;

  private async consultar(): Promise<void> {
    if (this.consultando || !this.control || this.causaFin) return;
    this.consultando = true;
    try {
      const s = await this.d.estadoSesion();
      if (s.conectado && this.control && !this.causaFin) {
        this.causaFin = 'conectado';
        this.limpiarRelojes();
        this.fijar({ estado: 'conectado', usuario: s.usuario });
        // gh suele terminar solo al guardar el token; si no, se corta pasado un rato.
        const control = this.control;
        this.gracia = setTimeout(() => control.abort(), GRACIA_FIN_MS);
        this.gracia.unref?.();
      }
    } catch {
      // un fallo de `gh auth status` no corta la espera
    } finally {
      this.consultando = false;
    }
  }

  private terminar(causa: 'cancelado' | 'caducado'): void {
    const control = this.control;
    if (!control || this.causaFin) return;
    this.causaFin = causa;
    this.limpiarRelojes();
    // Se suelta ya: se puede volver a empezar sin esperar a que gh termine de cerrarse.
    this.control = null;
    control.abort();
    this.fijar(
      causa === 'cancelado'
        ? { estado: 'cancelado' }
        : { estado: 'error', codigoError: 'github.sesion_caducada' },
    );
  }

  private limpiarRelojes(): void {
    if (this.temporizador) clearInterval(this.temporizador);
    if (this.vencimiento) clearTimeout(this.vencimiento);
    this.temporizador = null;
    this.vencimiento = null;
  }

  private async alSalir(control: AbortController): Promise<void> {
    // Cancelado o vencido: ya se soltó (y quizá empezó otro inicio de sesión).
    if (this.control !== control) return;
    this.limpiarRelojes();
    if (this.gracia) clearTimeout(this.gracia);
    this.gracia = null;
    if (this.causaFin === 'conectado') {
      this.control = null;
      return;
    }
    // Terminó solo: se confirma con `gh auth status` (el código de salida no basta).
    const s = await this.d
      .estadoSesion()
      .catch(() => ({ conectado: false, usuario: null as string | null }));
    if (this.control !== control) return;
    this.control = null;
    this.fijar(
      s.conectado
        ? { estado: 'conectado', usuario: s.usuario }
        : { estado: 'error', codigoError: 'github.sesion_fallo' },
    );
  }
}
