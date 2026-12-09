import { crearDetectorVoz, type DetectorVoz, type OpcionesDetectorVoz } from './detectorVoz';
import { FrasesFlujo } from './frasesFlujo';
import type { Hablante } from './hablanteVoz';

/**
 * Modo «Hablar» (Q11): conversación por voz con Zen-Pas o con el Chat. El ciclo es
 *   escuchar → (silencio) → transcribir → enviar → la respuesta llega en flujo y se va diciendo
 *   frase a frase → volver a escuchar (con «manos libres»; si no, se detiene).
 * Si la persona habla mientras el asistente piensa o habla, se le corta (barge-in) y se la escucha.
 * Esta clase es pura: el micrófono, la transcripción, el envío y la voz se inyectan, así se prueba
 * sin audio. Nada de lo grabado se guarda: el WAV va a transcribir y se olvida.
 */

export type EstadoHablar = 'inactivo' | 'escuchando' | 'transcribiendo' | 'pensando' | 'hablando';

/** Una sesión del micrófono abierta: da niveles y, al terminar, el WAV (16 kHz mono). */
export interface MicrofonoHablar {
  terminar(): Promise<Uint8Array>;
  cancelar(): void;
}

/** Cómo acabó el envío de una pregunta. */
export type RespuestaHablar =
  /** Respuesta normal: este es el texto final (ya se fue diciendo mientras llegaba). */
  | { tipo: 'ok'; texto: string }
  /** Un aviso fijo (p. ej. la regla del Chat): se dice y el modo se detiene. */
  | { tipo: 'aviso'; texto: string }
  /** No se envió: falta una decisión de la persona en pantalla (aviso de la nube, secretos…). */
  | { tipo: 'pausa' }
  /** Falló: el error ya se ve en pantalla; el modo se detiene. */
  | { tipo: 'error'; texto: string };

export interface DepsHablar {
  /** Abre el micrófono (solo audio); `alNivel` recibe el nivel RMS de cada trozo. */
  abrirMicrofono(alNivel: (nivel: number) => void): Promise<MicrofonoHablar>;
  transcribir(wav: Uint8Array): Promise<string>;
  /** Cancela una transcripción en curso (al parar). */
  cancelarTranscripcion?(): void;
  /** Envía la pregunta; `alTexto` recibe todo lo recibido hasta ahora de la respuesta. */
  responder(texto: string, alTexto: (acumulado: string) => void): Promise<RespuestaHablar>;
  /** Corta la respuesta en curso (barge-in o parar). */
  detenerRespuesta(): void;
  /** Una voz nueva para cada respuesta. */
  crearHablante(): Hablante;
  /** Reloj monotónico en ms. */
  ahora(): number;
}

export type MotivoParada =
  /** La persona pulsó Parar o Esc. */
  | 'usuario'
  /** Nadie habló en un buen rato. */
  | 'silencio'
  /** Sin manos libres: terminó una vuelta. */
  | 'vuelta'
  | 'aviso'
  | 'pausa'
  | 'error'
  /** No se pudo abrir el micrófono. */
  | 'microfono';

export interface AvisosHablar {
  alCambiar(estado: EstadoHablar): void;
  /** El modo se detuvo (con su motivo y, si lo hay, un texto para mostrar). */
  alDetener?(motivo: MotivoParada, detalle?: string): void;
  /** Nivel del micrófono (0–1) para el indicador. */
  alNivel?(nivel: number): void;
  /** No se entendió nada (transcripción vacía o enunciado muy corto): se vuelve a escuchar. */
  alNoEntendido?(): void;
}

export interface OpcionesHablar {
  manosLibres: boolean;
  etiquetaCodigo: string;
  detector?: Partial<OpcionesDetectorVoz>;
  /** Un enunciado más corto que esto no se transcribe (un golpe, una tos). */
  minEnunciadoMs?: number;
}

export class ConversacionVoz {
  private estadoActual: EstadoHablar = 'inactivo';
  /** Cada vuelta (y cada parada) invalida lo que siga en marcha de la anterior. */
  private turno = 0;
  private mic: MicrofonoHablar | null = null;
  private hablante: Hablante | null = null;
  private detector: DetectorVoz;
  /** Instante en que empezó la voz del enunciado (para descartar los muy cortos). */
  private vozEn = 0;
  private cerrando = false;

  constructor(
    private readonly d: DepsHablar,
    private readonly avisos: AvisosHablar,
    private opciones: OpcionesHablar,
  ) {
    this.detector = crearDetectorVoz(opciones.detector);
  }

  get estado(): EstadoHablar {
    return this.estadoActual;
  }

  get activo(): boolean {
    return this.estadoActual !== 'inactivo';
  }

  fijarManosLibres(v: boolean): void {
    this.opciones = { ...this.opciones, manosLibres: v };
  }

  private cambiar(e: EstadoHablar): void {
    if (this.estadoActual === e) return;
    this.estadoActual = e;
    this.avisos.alCambiar(e);
  }

  /** Empieza a escuchar (si ya está activo, no hace nada). */
  async iniciar(): Promise<void> {
    if (this.activo) return;
    await this.escuchar(++this.turno);
  }

  /** Para todo: micrófono, transcripción, respuesta y voz. */
  detener(motivo: MotivoParada = 'usuario', detalle?: string): void {
    if (!this.activo && this.mic === null) return;
    const antes = this.estadoActual;
    this.turno++;
    this.soltarMicrofono();
    this.hablante?.parar();
    this.hablante = null;
    if (antes === 'transcribiendo') this.d.cancelarTranscripcion?.();
    if (antes === 'pensando' || antes === 'hablando') this.d.detenerRespuesta();
    this.cambiar('inactivo');
    this.avisos.alDetener?.(motivo, detalle);
  }

  private soltarMicrofono(): void {
    const m = this.mic;
    this.mic = null;
    m?.cancelar();
  }

  private vivo(t: number): boolean {
    return this.turno === t;
  }

  /**
   * Abre el micrófono. Sus niveles solo cuentan mientras sea EL micrófono actual (`this.mic`): uno
   * que ya se soltó o se cambió no mueve nada. null si no se pudo o si la vuelta ya no vale.
   * Un micrófono que llega tarde (la vuelta cambió o ya hay otro abierto) se suelta en el acto: si
   * no, su MediaStream, su grabadora y su temporizador quedarían vivos sin que nadie los cierre.
   */
  private async abrir(t: number): Promise<MicrofonoHablar | null> {
    const propio: { m: MicrofonoHablar | null } = { m: null };
    let m: MicrofonoHablar;
    try {
      m = await this.d.abrirMicrofono((nivel) => {
        if (propio.m !== null && propio.m === this.mic) this.alNivel(nivel);
      });
    } catch {
      return null;
    }
    if (!this.vivo(t) || this.mic !== null) {
      m.cancelar();
      return null;
    }
    propio.m = m;
    this.mic = m;
    return m;
  }

  /** Abre el micrófono para un enunciado nuevo. */
  private async escuchar(t: number): Promise<void> {
    this.cambiar('escuchando');
    this.detector.reiniciar(this.d.ahora());
    this.cerrando = false;
    const m = await this.abrir(t);
    // Sin micrófono propio solo es un fallo si tampoco hay otro abierto en esta vuelta.
    if (!m && this.vivo(t) && this.mic === null) this.detener('microfono');
  }

  private alNivel(nivel: number): void {
    this.avisos.alNivel?.(nivel);
    const e = this.estadoActual;
    // Mientras piensa o habla, el micrófono solo vigila si la persona le interrumpe.
    const vigilando = e === 'pensando' || e === 'hablando';
    if (e !== 'escuchando' && !vigilando) return;
    const eco = this.hablante?.sonando === true;
    const ev = this.detector.paso(nivel, this.d.ahora(), eco);
    if (ev === 'voz') {
      this.vozEn = this.d.ahora();
      if (vigilando) this.interrumpir();
    } else if ((ev === 'fin' || ev === 'tope') && e === 'escuchando') {
      void this.cerrarEnunciado(this.turno);
    } else if (ev === 'sin-voz' && e === 'escuchando') {
      this.detener('silencio');
    }
  }

  /**
   * La persona habló encima: se corta la voz y la respuesta. El micrófono de vigilancia ya está
   * grabando lo que dice: pasa a ser el de este enunciado (no se pierde el principio).
   */
  private interrumpir(): void {
    this.turno++;
    this.hablante?.parar();
    this.hablante = null;
    this.d.detenerRespuesta();
    this.cerrando = false;
    this.cambiar('escuchando');
  }

  /** Termina la grabación y transcribe. */
  private async cerrarEnunciado(t: number): Promise<void> {
    if (this.cerrando) return;
    const m = this.mic;
    if (!m) return;
    this.cerrando = true;
    this.mic = null;
    const corto = this.d.ahora() - this.vozEn < (this.opciones.minEnunciadoMs ?? 300);
    this.cambiar('transcribiendo');
    let texto = '';
    try {
      const wav = await m.terminar();
      if (!this.vivo(t)) return;
      if (!corto) texto = (await this.d.transcribir(wav)).trim();
    } catch (e) {
      if (this.vivo(t)) this.detener('error', (e as { message?: string } | null)?.message);
      return;
    }
    if (!this.vivo(t)) return;
    if (texto === '') {
      this.avisos.alNoEntendido?.();
      await this.escuchar(t);
      return;
    }
    await this.preguntar(t, texto);
  }

  private async preguntar(t: number, texto: string): Promise<void> {
    this.cambiar('pensando');
    const frases = new FrasesFlujo(this.opciones.etiquetaCodigo);
    const h = this.d.crearHablante();
    this.hablante = h;
    h.alSonar = () => {
      if (this.vivo(t) && this.estadoActual === 'pensando') this.cambiar('hablando');
    };
    // Mientras piensa y habla, el micrófono vigila por si la persona interrumpe.
    this.detector.reiniciar(this.d.ahora());
    void this.abrir(t);
    let r: RespuestaHablar;
    try {
      r = await this.d.responder(texto, (acumulado) => {
        if (!this.vivo(t)) return;
        for (const f of frases.agregar(acumulado)) h.decir(f);
      });
    } catch (e) {
      r = { tipo: 'error', texto: (e as { message?: string } | null)?.message ?? '' };
    }
    if (!this.vivo(t)) return;
    if (r.tipo === 'pausa') {
      this.detener('pausa');
      return;
    }
    if (r.tipo === 'error') {
      this.detener('error', r.texto);
      return;
    }
    const resto = r.tipo === 'aviso' ? [r.texto] : frases.cerrar(r.texto);
    for (const f of resto) h.decir(f);
    // Sin voz que suene (solo texto) se cumple enseguida.
    await h.terminar();
    if (!this.vivo(t)) return;
    if (r.tipo === 'aviso') {
      this.detener('aviso', r.texto);
      return;
    }
    this.hablante = null;
    this.soltarMicrofono();
    // Vuelta nueva: el micrófono de vigilancia que aún se esté abriendo ya no vale y se soltará.
    if (this.opciones.manosLibres) await this.escuchar(++this.turno);
    else this.detener('vuelta');
  }
}
