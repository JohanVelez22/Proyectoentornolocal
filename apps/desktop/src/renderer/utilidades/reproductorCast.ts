/**
 * Motor del reproductor de grabaciones .cast (inspirado en el de asciinema): reproduce los eventos
 * de salida a su ritmo, con pausa, velocidad (0,5× a 4×), saltar silencios largos y saltar a un
 * punto (vuelve a pintar la terminal desde el principio hasta ahí). Sin DOM: escribe en una
 * `SalidaReproductor` y usa un reloj inyectable (las pruebas usan uno falso).
 */

export type EventoCast = [number, 'o' | 'r', string];

export interface CastReproducible {
  columnas: number;
  filas: number;
  eventos: readonly EventoCast[];
}

export interface SalidaReproductor {
  /** Limpia la terminal y la deja del tamaño indicado. */
  reiniciar(columnas: number, filas: number): void;
  escribir(texto: string): void;
  redimensionar(columnas: number, filas: number): void;
}

export interface RelojReproductor {
  ahora(): number;
  programar(fn: () => void, ms: number): unknown;
  cancelar(h: unknown): void;
}

export const relojReal: RelojReproductor = {
  ahora: () => performance.now(),
  programar: (fn, ms) => setTimeout(fn, ms),
  cancelar: (h) => clearTimeout(h as ReturnType<typeof setTimeout>),
};

/** Un silencio más largo que esto (en segundos) se acorta a esto con «Saltar silencios». */
export const LIMITE_SILENCIO = 2;
/** Cada cuánto, como mucho, se actualiza la barra de progreso mientras se espera (ms). */
const PASO_MAX_MS = 100;

/** Tiempos de la línea de tiempo: los originales o con los silencios largos acortados. */
export function lineaDeTiempo(eventos: readonly EventoCast[], saltar: boolean): number[] {
  const res: number[] = [];
  let previo = 0;
  let acumulado = 0;
  for (const [t] of eventos) {
    const hueco = Math.max(0, t - previo);
    acumulado += saltar ? Math.min(hueco, LIMITE_SILENCIO) : hueco;
    previo = t;
    res.push(acumulado);
  }
  return res;
}

function tamano(d: string): [number, number] | null {
  const m = /^(\d+)x(\d+)$/.exec(d);
  return m ? [Number(m[1]), Number(m[2])] : null;
}

export class MotorReproduccion {
  private tl: number[];
  private indice = 0;
  private base = 0;
  private temporizador: unknown = null;
  velocidad = 1;
  saltarSilencios: boolean;
  posicion = 0;
  reproduciendo = false;
  /** Se llama al cambiar la posición o el estado (para la interfaz). */
  alCambiar: (() => void) | null = null;

  constructor(
    private readonly cast: CastReproducible,
    private readonly salida: SalidaReproductor,
    private readonly reloj: RelojReproductor = relojReal,
    saltarSilencios = true,
  ) {
    this.saltarSilencios = saltarSilencios;
    this.tl = lineaDeTiempo(cast.eventos, saltarSilencios);
    this.salida.reiniciar(cast.columnas, cast.filas);
  }

  get duracion(): number {
    return this.tl.at(-1) ?? 0;
  }

  get terminado(): boolean {
    return this.indice >= this.cast.eventos.length;
  }

  private avisar(): void {
    this.alCambiar?.();
  }

  /** Escribe de una vez los eventos hasta la posición `hasta` (incluida). */
  private volcar(hasta: number): void {
    let lote = '';
    const n = this.cast.eventos.length;
    while (this.indice < n && (this.tl[this.indice] ?? 0) <= hasta) {
      const [, tipo, datos] = this.cast.eventos[this.indice]!;
      if (tipo === 'o') lote += datos;
      else {
        const r = tamano(datos);
        if (r) {
          if (lote) this.salida.escribir(lote);
          lote = '';
          this.salida.redimensionar(r[0], r[1]);
        }
      }
      this.indice++;
    }
    if (lote) this.salida.escribir(lote);
  }

  private parar(): void {
    if (this.temporizador !== null) this.reloj.cancelar(this.temporizador);
    this.temporizador = null;
  }

  private tic = (): void => {
    this.temporizador = null;
    if (!this.reproduciendo) return;
    const pos = ((this.reloj.ahora() - this.base) * this.velocidad) / 1000;
    this.volcar(pos);
    if (this.terminado) {
      this.posicion = this.duracion;
      this.reproduciendo = false;
      this.avisar();
      return;
    }
    this.posicion = Math.min(pos, this.duracion);
    const siguiente = this.tl[this.indice] ?? pos;
    const espera = ((siguiente - pos) * 1000) / this.velocidad;
    this.temporizador = this.reloj.programar(this.tic, Math.max(0, Math.min(espera, PASO_MAX_MS)));
    this.avisar();
  };

  reproducir(): void {
    if (this.reproduciendo) return;
    // Al final, «Reproducir» vuelve a empezar.
    if (this.terminado) this.ir(0);
    this.reproduciendo = true;
    this.base = this.reloj.ahora() - (this.posicion * 1000) / this.velocidad;
    this.tic();
  }

  pausar(): void {
    if (!this.reproduciendo) return;
    this.parar();
    this.posicion = Math.min(
      ((this.reloj.ahora() - this.base) * this.velocidad) / 1000,
      this.duracion,
    );
    this.reproduciendo = false;
    this.avisar();
  }

  /** Salta a `segundos` (en la línea de tiempo actual): repinta desde el principio. */
  ir(segundos: number): void {
    const t = Math.max(0, Math.min(segundos, this.duracion));
    this.parar();
    this.salida.reiniciar(this.cast.columnas, this.cast.filas);
    this.indice = 0;
    this.volcar(t);
    this.posicion = t;
    if (this.reproduciendo) {
      this.base = this.reloj.ahora() - (t * 1000) / this.velocidad;
      this.tic();
    } else this.avisar();
  }

  fijarVelocidad(v: number): void {
    if (!(v > 0) || v > 16) return;
    const seguir = this.reproduciendo;
    if (seguir) this.pausar();
    this.velocidad = v;
    if (seguir) this.reproducir();
    else this.avisar();
  }

  fijarSaltarSilencios(s: boolean): void {
    if (s === this.saltarSilencios) return;
    const seguir = this.reproduciendo;
    if (seguir) this.pausar();
    // Se conserva el punto de la grabación (el evento) en la línea de tiempo nueva.
    const hecho = this.indice;
    const previa = hecho > 0 ? (this.tl[hecho - 1] ?? 0) : 0;
    const sobra = Math.max(0, this.posicion - previa);
    this.saltarSilencios = s;
    this.tl = lineaDeTiempo(this.cast.eventos, s);
    const nueva = hecho > 0 ? (this.tl[hecho - 1] ?? 0) : 0;
    this.posicion = Math.min(nueva + (s ? Math.min(sobra, LIMITE_SILENCIO) : sobra), this.duracion);
    if (seguir) this.reproducir();
    else this.avisar();
  }

  destruir(): void {
    this.parar();
    this.reproduciendo = false;
    this.alCambiar = null;
  }
}
