/**
 * Avisos por correo (P4b), opcionales y apagados por omisión. Para las alarmas de la Agenda, la
 * versión nueva de la app y los cambios remotos de los repositorios, con uno de los proveedores
 * SMTP que la persona ya configuró en Correo. La clave no pasa por la configuración ni por los
 * registros: la entrega quien llama, sacada del almacén cifrado, solo en el momento de enviar.
 *
 * Reglas: un correo lleva un asunto y un texto cortos, sin rutas ni secretos; como mucho
 * `MAX_CORREOS_DIA` al día y, tras `MAX_FALLOS_SEGUIDOS` fallos seguidos, se pausa. La pausa
 * caduca sola (`PAUSA_CORREO_MS`, y el doble cada vez que el primer intento tras ella vuelve a
 * fallar, hasta `PAUSA_CORREO_MAX_MS`) y también se levanta si la persona pulsa «Reintentar»,
 * cambia la configuración o envía una prueba que sale bien. Cada pausa se avisa (`alPausar`).
 * «Enviar prueba» exige `confirmado === true`.
 */
import { quitarSecretos } from '../chat/guardia';
import { ErrorWolf } from '../errores';
import {
  enviarCorreo,
  type MensajeCorreo,
  type OpcionesProbarEnvio,
  type ResultadoEnvio,
} from '../correo/probarEnvio';
import { destinatarioValido, type ProveedorSmtp } from '../correo/proveedores';

export const MAX_CORREOS_DIA = 20;
export const MAX_FALLOS_SEGUIDOS = 3;
/** De los correos del día, los que como mucho pueden ser de algo que no sea una alarma. */
export const MAX_CORREOS_DIA_NO_ALARMAS = 12;
/** Lo que dura la primera pausa; después se vuelve a intentar sin que nadie haga nada. */
export const PAUSA_CORREO_MS = 60 * 60_000;
/** Tope de una pausa (un servidor caído días enteros se reintenta al menos una vez al día). */
export const PAUSA_CORREO_MAX_MS = 24 * 60 * 60_000;
const DIA_MS = 86_400_000;
const MAX_ASUNTO = 150;
const MAX_TEXTO = 1000;

export const CATEGORIAS_CORREO = ['alarmas', 'version', 'repos'] as const;
export type CategoriaCorreo = (typeof CATEGORIAS_CORREO)[number];

export interface ConfigCorreoAvisos {
  activo: boolean;
  proveedorId: string | null;
  para: string;
  alarmas: boolean;
  version: boolean;
  repos: boolean;
}

export type ResultadoAvisoCorreo =
  'enviado' | 'apagado' | 'sin_configurar' | 'limite' | 'pausado' | 'fallo';

export interface EstadoCorreoAvisos {
  /** Correos enviados en las últimas 24 horas. */
  enviadosHoy: number;
  /** Pausado tras varios fallos seguidos. */
  pausado: boolean;
  /** Cuándo caduca la pausa y se vuelve a intentar (ISO); null si no está pausado. */
  pausadoHasta: string | null;
}

export interface DepsCorreoAvisos {
  config(): Promise<ConfigCorreoAvisos>;
  /** El proveedor SMTP guardado (lanza si ya no existe). */
  proveedor(id: string): Promise<ProveedorSmtp>;
  /** La clave del proveedor, del almacén cifrado; null si no tiene. */
  clave(id: string): Promise<string | null>;
  /** Envío real (pruebas: uno falso; nunca un SMTP de verdad). */
  enviar?: (
    p: ProveedorSmtp,
    clave: string,
    para: string,
    mensaje: MensajeCorreo,
    o?: OpcionesProbarEnvio,
  ) => Promise<ResultadoEnvio>;
  /** Se pausó por fallos seguidos, hasta ese momento (ms): la app lo cuenta en la campana. */
  alPausar?: (hasta: number) => void;
  ahora?: () => number;
}

/** Una línea, sin controles ni nada con forma de clave, acotada. */
function unaLinea(t: string, max: number): string {
  // eslint-disable-next-line no-control-regex
  const limpio = quitarSecretos(String(t ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
  return limpio.length > max ? `${limpio.slice(0, max - 1)}…` : limpio;
}

/** Texto de varias líneas, sin controles (salvo el salto) ni secretos, acotado. */
function variasLineas(t: string, max: number): string {
  const limpio = quitarSecretos(
    String(t ?? '')
      .split(/\r?\n/)
      // eslint-disable-next-line no-control-regex
      .map((l) => l.replace(/[\u0000-\u001f\u007f]+/g, ' ').trimEnd())
      .join('\n'),
  ).trim();
  return limpio.length > max ? `${limpio.slice(0, max - 1)}…` : limpio;
}

export class CorreoAvisos {
  private envios: number[] = [];
  /** De esos, los que no fueron de una alarma. */
  private otros: number[] = [];
  private fallos = 0;
  /** Momento (ms) en que caduca la pausa; null si no hay pausa. */
  private pausadoHasta: number | null = null;
  /** Lo que durará la próxima pausa: crece si tras una pausa el servidor sigue fallando. */
  private pausaMs = PAUSA_CORREO_MS;

  constructor(private readonly d: DepsCorreoAvisos) {}

  private ahora(): number {
    return (this.d.ahora ?? Date.now)();
  }

  private recientes(): number[] {
    const t = this.ahora();
    this.envios = this.envios.filter((x) => t - x < DIA_MS);
    return this.envios;
  }

  /**
   * Aparta un hueco del cupo del día, o null si no queda. Se comprueba y se anota de una vez (sin
   * esperas en medio): varios envíos pedidos a la vez no pasan todos por el mismo hueco.
   */
  private reservar(soloAlarmas: boolean): number | null {
    const t = this.ahora();
    if (this.recientes().length >= MAX_CORREOS_DIA) return null;
    if (!soloAlarmas) {
      this.otros = this.otros.filter((x) => t - x < DIA_MS);
      if (this.otros.length >= MAX_CORREOS_DIA_NO_ALARMAS) return null;
      this.otros.push(t);
    }
    this.envios.push(t);
    return t;
  }

  /** Devuelve un hueco apartado que al final no se usó (no se llegó a enviar nada). */
  private liberar(hueco: number): void {
    for (const lista of [this.envios, this.otros]) {
      const i = lista.lastIndexOf(hueco);
      if (i >= 0) lista.splice(i, 1);
    }
  }

  /**
   * ¿Sigue la pausa? Al caducar se levanta sola, pero con los fallos a uno del tope: si el primer
   * intento vuelve a fallar, se pausa otra vez (y más tiempo) en vez de gastar tres envíos.
   */
  private enPausa(): boolean {
    if (this.pausadoHasta === null) return false;
    if (this.ahora() < this.pausadoHasta) return true;
    this.pausadoHasta = null;
    this.fallos = MAX_FALLOS_SEGUIDOS - 1;
    return false;
  }

  estado(): EstadoCorreoAvisos {
    const pausado = this.enPausa();
    return {
      enviadosHoy: this.recientes().length,
      pausado,
      pausadoHasta:
        pausado && this.pausadoHasta !== null ? new Date(this.pausadoHasta).toISOString() : null,
    };
  }

  /** «Reintentar», o la persona cambió la configuración: se vuelve a intentar desde cero. */
  reanudar(): void {
    this.fallos = 0;
    this.pausadoHasta = null;
    this.pausaMs = PAUSA_CORREO_MS;
  }

  /** `hueco`: el apartado con `reservar`; si no se llega a enviar, se devuelve. */
  private async mandar(
    c: ConfigCorreoAvisos,
    m: MensajeCorreo,
    hueco: number,
  ): Promise<ResultadoEnvio> {
    let p: ProveedorSmtp;
    let clave: string | null;
    try {
      if (c.proveedorId === null || !destinatarioValido(c.para)) {
        throw new ErrorWolf(
          'correo.destinatario_invalido',
          'Falta el proveedor o el destinatario.',
        );
      }
      p = await this.d.proveedor(c.proveedorId);
      clave = await this.d.clave(c.proveedorId);
      if (clave === null || clave === '') {
        throw new ErrorWolf('correo.sin_clave', 'El proveedor de correo no tiene clave guardada.');
      }
    } catch (e) {
      this.liberar(hueco);
      throw e;
    }
    const mensaje: MensajeCorreo = {
      asunto: unaLinea(m.asunto, MAX_ASUNTO),
      texto: variasLineas(m.texto, MAX_TEXTO),
    };
    return (this.d.enviar ?? enviarCorreo)(p, clave, c.para, mensaje);
  }

  /**
   * Un aviso de una categoría. Nunca lanza: devuelve qué pasó (para las pruebas y el registro). Si
   * está apagado, sin configurar, pausado o ya se llegó al tope del día, no se envía nada.
   */
  async avisar(categoria: CategoriaCorreo, m: MensajeCorreo): Promise<ResultadoAvisoCorreo> {
    let c: ConfigCorreoAvisos;
    try {
      c = await this.d.config();
    } catch {
      return 'fallo';
    }
    if (!c.activo || c[categoria] !== true) return 'apagado';
    if (c.proveedorId === null || !destinatarioValido(c.para)) return 'sin_configurar';
    if (this.enPausa()) return 'pausado';
    // Lo que no es una alarma tiene su propio tope: no deja a las alarmas sin cupo.
    const hueco = this.reservar(categoria === 'alarmas');
    if (hueco === null) return 'limite';
    let ok = false;
    try {
      ok = (await this.mandar(c, m, hueco)).ok;
    } catch {
      ok = false;
    }
    if (ok) {
      this.fallos = 0;
      this.pausaMs = PAUSA_CORREO_MS;
      return 'enviado';
    }
    this.fallos += 1;
    if (this.fallos >= MAX_FALLOS_SEGUIDOS && this.pausadoHasta === null) {
      const hasta = this.ahora() + this.pausaMs;
      this.pausadoHasta = hasta;
      this.pausaMs = Math.min(PAUSA_CORREO_MAX_MS, this.pausaMs * 2);
      try {
        this.d.alPausar?.(hasta);
      } catch {
        // Un oyente que falla no cambia el resultado.
      }
    }
    return 'fallo';
  }

  /**
   * «Enviar prueba»: un correo al destinatario configurado, tras la confirmación del diálogo. Vale
   * aunque los avisos estén apagados (se prueba antes de activarlos). Si sale bien, quita la pausa.
   */
  async probar(confirmado: true, m: MensajeCorreo): Promise<ResultadoEnvio> {
    if (confirmado !== true) {
      throw new ErrorWolf(
        'chat.sin_confirmar',
        'Confirme la acción en el diálogo antes de continuar.',
      );
    }
    const hueco = this.reservar(true);
    if (hueco === null) {
      throw new ErrorWolf('correo.limite', 'Se alcanzó el máximo de correos por día.', {
        segundos: Math.ceil((DIA_MS - (this.ahora() - (this.envios[0] ?? this.ahora()))) / 1000),
      });
    }
    let c: ConfigCorreoAvisos;
    try {
      c = await this.d.config();
    } catch (e) {
      this.liberar(hueco);
      throw e;
    }
    const r = await this.mandar(c, m, hueco);
    if (r.ok) this.reanudar();
    return r;
  }
}
