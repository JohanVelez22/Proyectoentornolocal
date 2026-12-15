import type { Reproduccion } from './audioVoz';
import { trocearLectura } from './lecturaVoz';

/**
 * Lectura en voz alta con una voz neuronal local (Kokoro o Piper por sherpa-onnx): el texto se parte
 * en trozos y se va sintetizando el SIGUIENTE mientras suena el actual, así la primera frase
 * arranca pronto y no hay huecos entre frases. Aquí solo hay lógica pura y sin Electron: quien
 * la usa pone cómo se sintetiza y cómo se reproduce (en la ventana, con Web Audio).
 */

/** Prefijo con que se guarda en Ajustes una voz neuronal (`neuronal:kokoro-es-dora`). */
export const PREFIJO_NEURONAL = 'neuronal:';

export const esVozNeuronal = (valor: string | null | undefined): valor is string =>
  typeof valor === 'string' && valor.startsWith(PREFIJO_NEURONAL);

/** Id de la voz del catálogo (`kokoro-es-dora`) de un valor guardado, o null si no es neuronal. */
export const idVozNeuronal = (valor: string | null | undefined): string | null =>
  esVozNeuronal(valor) && valor.length > PREFIJO_NEURONAL.length
    ? valor.slice(PREFIJO_NEURONAL.length)
    : null;

/**
 * Valor con que se guarda en Ajustes la voz de un proveedor (IA › Voz › Voz de un proveedor): el
 * proveedor, el modelo y la voz viven en la configuración del proceso principal, no aquí.
 */
export const VOZ_NUBE = 'nube:';

export const esVozNube = (valor: string | null | undefined): boolean => valor === VOZ_NUBE;

/** Prefijo de una voz de Windows sin descarga (`windows:sapi:Microsoft Sabina Desktop`), P4a. */
export const PREFIJO_WINDOWS = 'windows:';
/** Prefijos de las voces de un proveedor de voz (P4a): `azure:es-CO-GonzaloNeural`, `eleven:<id>`. */
export const PREFIJOS_PROVEEDOR_VOZ = { azure: 'azure:', elevenlabs: 'eleven:' } as const;
export type ProveedorVozGuardado = keyof typeof PREFIJOS_PROVEEDOR_VOZ;

/** Id de la voz de Windows (`sapi:…` u `onecore:…`) de un valor guardado, o null. */
export const idVozWindows = (valor: string | null | undefined): string | null =>
  typeof valor === 'string' &&
  valor.startsWith(PREFIJO_WINDOWS) &&
  valor.length > PREFIJO_WINDOWS.length
    ? valor.slice(PREFIJO_WINDOWS.length)
    : null;

/** Proveedor y voz de un valor guardado (`azure:…`, `eleven:…`), o null si no es de un proveedor. */
export function vozDeProveedor(
  valor: string | null | undefined,
): { proveedor: ProveedorVozGuardado; voz: string } | null {
  if (typeof valor !== 'string') return null;
  for (const proveedor of Object.keys(PREFIJOS_PROVEEDOR_VOZ) as ProveedorVozGuardado[]) {
    const prefijo = PREFIJOS_PROVEEDOR_VOZ[proveedor];
    if (valor.startsWith(prefijo) && valor.length > prefijo.length) {
      return { proveedor, voz: valor.slice(prefijo.length) };
    }
  }
  return null;
}

/** El texto sale del equipo con esta voz (la de un proveedor de IA o la de un proveedor de voz). */
export const vozSaleDelEquipo = (valor: string | null | undefined): boolean =>
  esVozNube(valor) || vozDeProveedor(valor) !== null;

/** El nombre de una voz del sistema guardado (ni neuronal, ni de Windows, ni de proveedor), o null. */
export const vozDelSistema = (valor: string | null | undefined): string | null =>
  typeof valor !== 'string' ||
  esVozNeuronal(valor) ||
  esVozNube(valor) ||
  idVozWindows(valor) !== null ||
  vozDeProveedor(valor) !== null
    ? null
    : valor;

/** Tope de la primera frase (corta para que arranque enseguida) y de los trozos siguientes. */
export const MAX_PRIMER_TROZO = 200;
export const MAX_TROZO = 320;

/**
 * Trozos para sintetizar: el primero es una sola frase (arranca cuanto antes) y el resto agrupa
 * frases hasta `max` caracteres (cada síntesis tiene un coste fijo de arranque, así que no
 * conviene una por frase).
 */
export function trozosNeuronales(
  texto: string,
  maxPrimero = MAX_PRIMER_TROZO,
  max = MAX_TROZO,
): string[] {
  const frases = (texto.match(/[^.!?…。！？]+[.!?…。！？]*\s*/g) ?? [texto])
    .map((f) => f.trim())
    .filter((f) => f !== '');
  if (frases.length === 0) return [];
  const trozos: string[] = [];
  // La primera frase sola; si es larguísima, se parte por comas o espacios.
  const primera = trocearLectura(frases[0]!, maxPrimero);
  trozos.push(primera[0]!);
  const resto = [...primera.slice(1), ...frases.slice(1)];
  let actual = '';
  for (const f of resto) {
    for (const parte of f.length > max ? trocearLectura(f, max) : [f]) {
      if (actual !== '' && actual.length + 1 + parte.length > max) {
        trozos.push(actual);
        actual = '';
      }
      actual = actual === '' ? parte : `${actual} ${parte}`;
    }
  }
  if (actual !== '') trozos.push(actual);
  return trozos;
}

/** Lo que la cola necesita de fuera. */
export interface DependenciasCola {
  /** Sintetiza un trozo y devuelve su WAV. */
  sintetizar(texto: string): Promise<Uint8Array>;
  /** Empieza a sonar un WAV. */
  reproducir(wav: Uint8Array): Promise<Reproduccion>;
  /** Corta la síntesis que esté en curso (al parar). */
  cancelarSintesis(): void;
}

export interface AvisosCola {
  /** Sonó todo. */
  alTerminar(): void;
  /** Una síntesis o una reproducción falló: lo que no llegó a sonar (desde el trozo que falló). */
  alFallar(restantes: string[]): void;
}

export class ColaLectura {
  private turno = 0;
  private actual: Reproduccion | null = null;
  private pausado = false;
  private enMarcha = false;

  /** ¿Hay una lectura neuronal en curso? */
  get activa(): boolean {
    return this.enMarcha;
  }

  /** Empieza a leer los trozos; cualquier lectura anterior de la cola se corta. */
  empezar(trozos: readonly string[], deps: DependenciasCola, avisos: AvisosCola): void {
    this.parar(deps);
    if (trozos.length === 0) return;
    const mio = ++this.turno;
    this.enMarcha = true;
    this.pausado = false;
    void this.correr(trozos, deps, avisos, mio);
  }

  private async correr(
    trozos: readonly string[],
    deps: DependenciasCola,
    avisos: AvisosCola,
    mio: number,
  ): Promise<void> {
    const vivo = (): boolean => this.turno === mio;
    const pedir = (i: number): Promise<Uint8Array> => {
      const p = deps.sintetizar(trozos[i]!);
      // Si nadie llega a esperarla (se paró antes), su fallo no queda sin atender.
      p.catch(() => undefined);
      return p;
    };
    const fallar = (desde: number): void => {
      if (!vivo()) return;
      this.enMarcha = false;
      avisos.alFallar(trozos.slice(desde));
    };
    let siguiente = pedir(0);
    for (let i = 0; i < trozos.length; i++) {
      let wav: Uint8Array;
      try {
        wav = await siguiente;
      } catch {
        fallar(i);
        return;
      }
      if (!vivo()) return;
      let rep: Reproduccion;
      try {
        rep = await deps.reproducir(wav);
      } catch {
        fallar(i);
        return;
      }
      if (!vivo()) {
        rep.detener();
        return;
      }
      this.actual = rep;
      if (this.pausado) rep.pausar?.();
      // Mientras suena este trozo se sintetiza el siguiente.
      if (i + 1 < trozos.length) siguiente = pedir(i + 1);
      await rep.terminado;
      if (this.actual === rep) this.actual = null;
      if (!vivo()) return;
    }
    this.enMarcha = false;
    avisos.alTerminar();
  }

  /** Corta lo que suena y la síntesis en curso. */
  parar(deps?: Pick<DependenciasCola, 'cancelarSintesis'>): void {
    const habiaLectura = this.enMarcha;
    this.turno++;
    this.enMarcha = false;
    this.pausado = false;
    const rep = this.actual;
    this.actual = null;
    rep?.detener();
    if (habiaLectura) deps?.cancelarSintesis();
  }

  pausar(): void {
    if (!this.enMarcha) return;
    this.pausado = true;
    this.actual?.pausar?.();
  }

  reanudar(): void {
    if (!this.enMarcha) return;
    this.pausado = false;
    this.actual?.reanudar?.();
  }
}
