import type { Reproduccion } from './audioVoz';

/**
 * Quien pone voz a la respuesta en el modo «Hablar» (Q11). Recibe frases según llegan (la
 * respuesta aún se está escribiendo), las dice en orden y avisa cuando empieza a sonar. Hay tres:
 *  - neuronal: Kokoro/Piper locales (sintetiza la frase siguiente mientras suena la actual);
 *  - del sistema: `speechSynthesis` (sin red);
 *  - solo texto: no dice nada (sin ninguna voz disponible).
 * Aquí no hay Electron: lo de fuera (sintetizar, reproducir, la síntesis del sistema) se inyecta.
 */
export interface Hablante {
  /** Una frase más para decir (en orden). */
  decir(frase: string): void;
  /** No llegarán más frases: se cumple cuando todo sonó (o al parar). */
  terminar(): Promise<void>;
  /** Corta lo que suena y descarta lo pendiente. */
  parar(): void;
  /** ¿Está sonando ahora mismo? (el detector sube el umbral contra el eco). */
  readonly sonando: boolean;
  /** Se llama la primera vez que empieza a sonar algo. */
  alSonar?: () => void;
}

/** Sin voz: la respuesta solo se lee en pantalla. */
export class HablanteSoloTexto implements Hablante {
  alSonar?: () => void;
  readonly sonando = false;
  decir(texto: string): void {
    void texto;
  }
  terminar(): Promise<void> {
    return Promise.resolve();
  }
  parar(): void {}
}

/** Base común: la promesa de «todo dicho» y el aviso del primer sonido. */
abstract class HablanteBase implements Hablante {
  alSonar?: () => void;
  protected parado = false;
  protected cerrado = false;
  private avisado = false;
  private resolverFin: () => void = () => undefined;
  private readonly fin = new Promise<void>((r) => (this.resolverFin = r));

  abstract decir(frase: string): void;
  abstract get sonando(): boolean;
  protected abstract pendiente(): boolean;
  protected abstract cortar(): void;

  protected empezoASonar(): void {
    if (this.avisado || this.parado) return;
    this.avisado = true;
    this.alSonar?.();
  }

  /** Llamar cuando quizá ya se dijo todo. */
  protected revisarFin(): void {
    if (this.parado || (this.cerrado && !this.pendiente())) this.resolverFin();
  }

  terminar(): Promise<void> {
    this.cerrado = true;
    this.revisarFin();
    return this.fin;
  }

  parar(): void {
    if (this.parado) return;
    this.parado = true;
    this.cortar();
    this.resolverFin();
  }
}

export interface DepsHablanteNeuronal {
  sintetizar(texto: string): Promise<Uint8Array>;
  reproducir(wav: Uint8Array): Promise<Reproduccion>;
  cancelarSintesis(): void;
  /** Si la voz neuronal falla, lo que falta se dice con este (la del sistema o solo texto). */
  respaldo?: () => Hablante;
}

/**
 * Voz neuronal en cola: sintetiza la frase siguiente mientras suena la actual, así no hay huecos.
 * Si una síntesis o una reproducción falla, lo que falta (y lo que llegue después) pasa al respaldo.
 */
export class HablanteNeuronal extends HablanteBase {
  private readonly frases: string[] = [];
  private readonly sintesis = new Map<number, Promise<Uint8Array>>();
  private i = 0;
  private corriendo = false;
  private actual: Reproduccion | null = null;
  private respaldo: Hablante | null = null;

  constructor(private readonly d: DepsHablanteNeuronal) {
    super();
  }

  get sonando(): boolean {
    return this.actual !== null || this.respaldo?.sonando === true;
  }

  protected pendiente(): boolean {
    return this.corriendo || this.i < this.frases.length;
  }

  decir(frase: string): void {
    if (this.parado || frase.trim() === '') return;
    if (this.respaldo) {
      this.respaldo.decir(frase);
      return;
    }
    this.frases.push(frase);
    if (!this.corriendo) void this.correr();
    // Mientras suena la actual, se adelanta la siguiente.
    else if (this.actual && this.frases.length - 1 === this.i + 1) this.pedir(this.i + 1);
  }

  private pedir(k: number): Promise<Uint8Array> {
    let p = this.sintesis.get(k);
    if (!p) {
      p = this.d.sintetizar(this.frases[k]!);
      p.catch(() => undefined);
      this.sintesis.set(k, p);
    }
    return p;
  }

  private async correr(): Promise<void> {
    this.corriendo = true;
    try {
      while (!this.parado && this.i < this.frases.length) {
        const k = this.i;
        let rep: Reproduccion;
        try {
          const wav = await this.pedir(k);
          if (this.parado) return;
          rep = await this.d.reproducir(wav);
        } catch {
          this.pasarAlRespaldo(k);
          return;
        }
        if (this.parado) {
          rep.detener();
          return;
        }
        this.actual = rep;
        this.empezoASonar();
        if (k + 1 < this.frases.length) this.pedir(k + 1);
        await rep.terminado;
        this.actual = null;
        this.sintesis.delete(k);
        this.i = k + 1;
      }
    } finally {
      this.corriendo = false;
      this.revisarFin();
    }
  }

  private pasarAlRespaldo(desde: number): void {
    const r = this.d.respaldo?.() ?? new HablanteSoloTexto();
    this.respaldo = r;
    r.alSonar = () => this.empezoASonar();
    for (const f of this.frases.slice(desde)) r.decir(f);
    this.i = this.frases.length;
  }

  /** Todo dicho: lo de la cola propia y, si hubo que pasar al respaldo, también lo suyo. */
  override async terminar(): Promise<void> {
    await super.terminar();
    if (this.respaldo && !this.parado) await this.respaldo.terminar();
  }

  protected cortar(): void {
    const rep = this.actual;
    this.actual = null;
    rep?.detener();
    this.d.cancelarSintesis();
    this.respaldo?.parar();
  }
}

/** Lo mínimo que se usa de `speechSynthesis` (inyectable en las pruebas). */
export interface SintesisSistema {
  speak(u: SpeechSynthesisUtterance): void;
  cancel(): void;
  readonly speaking: boolean;
}

export interface DepsHablanteSistema {
  sintesis: SintesisSistema;
  crearEnunciado(texto: string): SpeechSynthesisUtterance;
}

/** Voz del sistema: cada frase es un enunciado en la cola de `speechSynthesis`. */
export class HablanteSistema extends HablanteBase {
  private enCola = 0;

  constructor(private readonly d: DepsHablanteSistema) {
    super();
  }

  get sonando(): boolean {
    return this.enCola > 0 && this.d.sintesis.speaking;
  }

  protected pendiente(): boolean {
    return this.enCola > 0;
  }

  decir(frase: string): void {
    if (this.parado || frase.trim() === '') return;
    const u = this.d.crearEnunciado(frase);
    this.enCola++;
    u.onstart = () => this.empezoASonar();
    const acabar = (): void => {
      this.enCola = Math.max(0, this.enCola - 1);
      this.revisarFin();
    };
    u.onend = acabar;
    u.onerror = acabar;
    this.d.sintesis.speak(u);
  }

  protected cortar(): void {
    this.enCola = 0;
    this.d.sintesis.cancel();
  }
}
