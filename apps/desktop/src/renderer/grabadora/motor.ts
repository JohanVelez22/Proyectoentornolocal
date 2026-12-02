import {
  elegirMimeGrabacion,
  type PreparacionGrabacion,
  type ReporteGrabadora,
} from '../../shared/grabacion';

/**
 * Motor de la grabadora (G2g): la lógica de `MediaRecorder` de la ventana indicadora, sin tocar el
 * DOM. Todo lo del navegador (`getDisplayMedia`, micrófono, lienzo del recorte, `MediaRecorder`)
 * entra por `EntornoMotor`, así que las pruebas usan dobles y no capturan la pantalla real.
 *
 * Qué se graba lo decidió el proceso principal (autorizó una sola fuente para esta ventana); el
 * motor solo la pide con `getDisplayMedia` y nunca elige otra.
 */

/** Lo mínimo que se usa de `MediaRecorder`. */
export interface GrabadorMedia {
  start(trozoMs: number): void;
  pause(): void;
  resume(): void;
  stop(): void;
  alDatos(fn: (datos: Blob) => void): void;
  alParar(fn: () => void): void;
  alError(fn: () => void): void;
}

/** El vídeo (con su audio ya mezclado) listo para grabar y cómo soltarlo. */
export interface FlujoComponido {
  cerrar(): void;
  /** La fuente grabada dejó de existir (se cerró la ventana, se desconectó la pantalla). */
  alTerminar(fn: () => void): void;
  crearGrabador(mime: string, bitsVideo: number, bitsAudio: number): GrabadorMedia;
}

export interface EntornoMotor {
  soportaMime(mime: string): boolean;
  /** `getDisplayMedia` de la fuente autorizada por el proceso principal. */
  abrirOrigen(opciones: { fps: number; audio: boolean }): Promise<unknown>;
  abrirMicrofono(id: string | null): Promise<unknown>;
  /** La cámara web predeterminada (solo si la grabación la lleva superpuesta). */
  abrirCamara?(): Promise<unknown>;
  /**
   * Recorta el área (si la hay), escala a la resolución de salida, superpone la cámara (si la hay),
   * mezcla los audios y deja un solo flujo para grabar.
   */
  componer(args: {
    origen: unknown;
    microfono: unknown | null;
    camara?: unknown | null;
    prep: PreparacionGrabacion;
  }): Promise<FlujoComponido>;
  esperar(ms: number): Promise<void>;
  ahora(): number;
  /** Llama `fn` cada `ms` hasta que se llame al valor devuelto. */
  cada(ms: number, fn: () => void): () => void;
}

export interface SalidaMotor {
  trozo(bytes: Uint8Array): Promise<void>;
  reportar(r: ReporteGrabadora): Promise<void>;
}

type Estado = 'nuevo' | 'abriendo' | 'cuenta' | 'grabando' | 'pausado' | 'parando' | 'fin';

/** Distingue lo que el usuario negó de una fuente que ya no está. */
function codigoDe(e: unknown): 'permiso' | 'sin_fuente' | 'otro' {
  const nombre = (e as { name?: string } | null)?.name;
  if (nombre === 'NotAllowedError' || nombre === 'SecurityError') return 'permiso';
  if (nombre === 'NotFoundError' || nombre === 'NotReadableError' || nombre === 'AbortError') {
    return 'sin_fuente';
  }
  return 'otro';
}

export class MotorGrabacion {
  private estado: Estado = 'nuevo';
  private flujo: FlujoComponido | null = null;
  private grabador: GrabadorMedia | null = null;
  private cola: Promise<void> = Promise.resolve();
  private acumuladoMs = 0;
  private tramoDesde = 0;
  private soltarReloj: (() => void) | null = null;
  private parar = false;

  constructor(
    private readonly prep: PreparacionGrabacion,
    private readonly entorno: EntornoMotor,
    private readonly salida: SalidaMotor,
  ) {}

  /** Segundos grabados (sin contar las pausas). */
  segundos(): number {
    const tramo = this.estado === 'grabando' ? this.entorno.ahora() - this.tramoDesde : 0;
    return (this.acumuladoMs + tramo) / 1000;
  }

  /** Abre la fuente, hace la cuenta atrás (si se pidió) y empieza a grabar. */
  async iniciar(): Promise<void> {
    if (this.estado !== 'nuevo') return;
    this.estado = 'abriendo';
    // Con MP4 pedido y sin códec, no se graba otra cosa con la extensión equivocada: error «codec».
    const mime = elegirMimeGrabacion(
      (m) => this.entorno.soportaMime(m),
      this.prep.formato ?? 'webm',
    );
    if (mime === null) {
      await this.fallar('codec');
      return;
    }
    let origen: unknown;
    try {
      origen = await this.entorno.abrirOrigen({
        fps: this.prep.fps,
        audio: this.prep.audioSistema,
      });
    } catch (e) {
      await this.fallar(codigoDe(e));
      return;
    }
    let microfono: unknown | null = null;
    if (this.prep.microfono) {
      try {
        microfono = await this.entorno.abrirMicrofono(this.prep.microfonoId);
      } catch (e) {
        // Se pidió micrófono: sin él no se graba a escondidas otra cosa.
        this.soltarFuente(origen, null);
        await this.fallar(codigoDe(e) === 'otro' ? 'permiso' : codigoDe(e));
        return;
      }
    }
    let camara: unknown | null = null;
    if (this.prep.camara) {
      try {
        if (!this.entorno.abrirCamara) throw new Error('sin camara');
        camara = await this.entorno.abrirCamara();
      } catch (e) {
        // Se pidió la cámara: sin ella no se graba a escondidas sin avisar.
        this.soltarFuente(origen, microfono);
        await this.fallar(codigoDe(e) === 'otro' ? 'permiso' : codigoDe(e));
        return;
      }
    }
    try {
      this.flujo = await this.entorno.componer({ origen, microfono, camara, prep: this.prep });
    } catch {
      this.soltarFuente(origen, microfono, camara);
      await this.fallar('otro');
      return;
    }
    if (this.parar) {
      await this.terminar();
      return;
    }
    if (this.prep.cuentaAtras) {
      this.estado = 'cuenta';
      for (let r = 3; r >= 1; r--) {
        await this.salida.reportar({ tipo: 'cuenta', restante: r });
        await this.entorno.esperar(1000);
        if (this.parar) {
          await this.terminar();
          return;
        }
      }
    }
    await this.empezar(mime);
  }

  private async empezar(mime: string): Promise<void> {
    const flujo = this.flujo!;
    const g = flujo.crearGrabador(mime, this.prep.bitsVideo, this.prep.bitsAudio);
    this.grabador = g;
    g.alDatos((blob) => {
      // Los trozos se envían de uno en uno y en orden: el siguiente espera al anterior.
      this.cola = this.cola.then(async () => {
        if (blob.size === 0) return;
        const bytes = new Uint8Array(await blob.arrayBuffer());
        await this.salida.trozo(bytes);
      });
      this.cola = this.cola.catch(() => {
        // Si el proceso principal rechaza un trozo, detendrá la grabación con una orden.
      });
    });
    g.alParar(() => void this.alParar());
    g.alError(() => void this.fallar('otro'));
    flujo.alTerminar(() => this.detener());
    g.start(this.prep.trozoMs);
    this.estado = 'grabando';
    this.tramoDesde = this.entorno.ahora();
    this.soltarReloj = this.entorno.cada(1000, () => {
      void this.salida.reportar({ tipo: 'segundos', segundos: Math.floor(this.segundos()) });
    });
    await this.salida.reportar({ tipo: 'grabando' });
  }

  pausar(): void {
    if (this.estado !== 'grabando' || !this.grabador) return;
    this.acumuladoMs += this.entorno.ahora() - this.tramoDesde;
    this.grabador.pause();
    this.estado = 'pausado';
    void this.salida.reportar({ tipo: 'pausada' });
  }

  reanudar(): void {
    if (this.estado !== 'pausado' || !this.grabador) return;
    this.grabador.resume();
    this.tramoDesde = this.entorno.ahora();
    this.estado = 'grabando';
    void this.salida.reportar({ tipo: 'reanudada' });
  }

  /** Detiene: en la cuenta atrás cancela; grabando, entrega el último trozo y avisa. */
  detener(): void {
    if (this.estado === 'fin' || this.estado === 'parando') return;
    this.parar = true;
    if (this.grabador && (this.estado === 'grabando' || this.estado === 'pausado')) {
      if (this.estado === 'grabando') this.acumuladoMs += this.entorno.ahora() - this.tramoDesde;
      this.estado = 'parando';
      this.grabador.stop();
    }
    // En `abriendo` o `cuenta` se detiene en cuanto el bucle lo vea (`this.parar`).
  }

  private async alParar(): Promise<void> {
    this.estado = 'parando';
    await this.cola;
    await this.terminar();
  }

  private async terminar(): Promise<void> {
    if (this.estado === 'fin') return;
    this.estado = 'fin';
    this.soltarReloj?.();
    this.soltarReloj = null;
    this.flujo?.cerrar();
    this.flujo = null;
    await this.salida.reportar({ tipo: 'terminada', segundos: this.segundos() });
  }

  private async fallar(codigo: 'permiso' | 'sin_fuente' | 'codec' | 'otro'): Promise<void> {
    if (this.estado === 'fin') return;
    this.estado = 'fin';
    this.soltarReloj?.();
    this.soltarReloj = null;
    this.flujo?.cerrar();
    this.flujo = null;
    await this.salida.reportar({ tipo: 'error', codigo });
  }

  /** Libera los flujos abiertos cuando falló algo antes de componer. */
  private soltarFuente(origen: unknown, microfono: unknown | null, camara: unknown = null): void {
    for (const f of [origen, microfono, camara]) {
      const flujo = f as { getTracks?: () => { stop(): void }[] } | null;
      flujo?.getTracks?.().forEach((t) => t.stop());
    }
  }
}
