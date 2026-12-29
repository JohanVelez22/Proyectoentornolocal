export interface OpcionesRecordado {
  /** Mientras tenga menos de esto se devuelve sin volver a leer. */
  frescoMs: number;
  /** Hasta aquí se devuelve al momento y se lee de nuevo por detrás; después se espera la lectura. */
  viejoMs: number;
  ahora?: () => number;
}

/**
 * Una lectura lenta del equipo (PowerShell, winget…) que se enseña al momento y se renueva por
 * detrás. Las peticiones simultáneas comparten una sola lectura, y un fallo no se guarda ni borra lo
 * que se sabía. Quien cambia lo que se lee llama a `olvidar()`: la siguiente espera la verdad.
 */
export class Recordado<T> {
  private dato: { valor: T; en: number } | null = null;
  private enCurso: Promise<T> | null = null;
  private turno = 0;
  private readonly ahora: () => number;

  constructor(
    private readonly leer: () => Promise<T>,
    private readonly o: OpcionesRecordado,
  ) {
    this.ahora = o.ahora ?? Date.now;
  }

  async obtener(): Promise<T> {
    const d = this.dato;
    const edad = d ? this.ahora() - d.en : Infinity;
    if (d && edad >= 0 && edad < this.o.frescoMs) return structuredClone(d.valor);
    if (d && edad >= 0 && edad < this.o.viejoMs) {
      void this.renovar().catch(() => undefined);
      return structuredClone(d.valor);
    }
    return structuredClone(await this.renovar());
  }

  /** Lo que había deja de valer, también una lectura que siga en curso. */
  olvidar(): void {
    this.dato = null;
    this.enCurso = null;
    this.turno++;
  }

  private renovar(): Promise<T> {
    if (this.enCurso) return this.enCurso;
    const turno = this.turno;
    const p: Promise<T> = this.leer()
      .then((valor) => {
        if (turno === this.turno) this.dato = { valor, en: this.ahora() };
        return valor;
      })
      .finally(() => {
        if (this.enCurso === p) this.enCurso = null;
      });
    this.enCurso = p;
    return p;
  }
}
