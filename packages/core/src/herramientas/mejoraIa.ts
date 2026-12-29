import { spawn } from 'node:child_process';
import { crc32, deflateSync } from 'node:zlib';
import { mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import type { GpuEquipo, InfoEquipo } from '../equipo/tipos';
import { dimensionesImagen, LIMITES_IMAGEN, type TipoImagen } from './imagenes';

/**
 * Mejora de imágenes con IA (×2 / ×4) con el binario OFICIAL de `realesrgan-ncnn-vulkan`, que se
 * instala aparte desde el catálogo (descarga opcional con huella). Nada sale del equipo.
 *
 * Seguridad del proceso:
 * - el ejecutable se lanza por RUTA ABSOLUTA, sin shell y con argumentos FIJOS (banderas y rutas
 *   que arma este módulo; nada del contenido ni del nombre de la imagen llega a la línea de
 *   comandos);
 * - trabaja en una carpeta temporal propia que se borra siempre;
 * - tiene tope de tiempo y se puede cancelar: se mata SOLO ese proceso (su propio objeto hijo),
 *   nunca por nombre de imagen;
 * - solo una mejora a la vez;
 * - si el programa cambió desde que se instaló (`integridad`) o no hay GPU con Vulkan, no se
 *   lanza: la ventana usa el método clásico (Lanczos) con un aviso que dice que NO es IA.
 */
export type FactorMejora = 2 | 4;
export type ModoMejora = 'foto' | 'dibujo';
export type AvisoMejora = 'no-instalada' | 'sin-gpu' | 'alterada' | null;

export interface EstadoMejora {
  /** ¿Se puede descargar con su huella oficial? Sin huella no se ofrece: fallaría siempre. */
  instalable: boolean;
  instalada: boolean;
  /** `ia` si se puede usar el programa; `clasico` (Lanczos, no es IA) en cualquier otro caso. */
  motor: 'ia' | 'clasico';
  aviso: AvisoMejora;
  gpu: { nombre: string; vramBytes: number | null; integrada: boolean } | null;
  tile: number | null;
}

export interface EntradaMejora {
  bytes: Uint8Array;
  factor: FactorMejora;
  modo: ModoMejora;
  senal?: AbortSignal;
  /** Tope de tiempo de esta ejecución (por omisión, el de la dependencia o `PLAZO_MEJORA_MS`). */
  plazoMs?: number;
}

export interface Calibracion {
  /** Milisegundos por megapíxel de la imagen de salida. */
  msPorMpxSalida: number;
  /** Arranque del programa y carga del modelo, independiente del tamaño. */
  fijoMs: number;
}

export interface Estimacion {
  calibrada: boolean;
  segundos: number | null;
}

/** Lo mínimo que se usa de un proceso hijo (así las pruebas lo sustituyen por un doble). */
export interface ProcesoMejora {
  pid?: number;
  kill(): boolean;
  once(evento: 'exit' | 'error', oyente: (...args: unknown[]) => void): unknown;
}
export type LanzarProceso = (
  ejecutable: string,
  args: string[],
  opciones: { cwd: string; windowsHide: true },
) => ProcesoMejora;

/** Lanzamiento real: sin shell, sin ventana y sin heredar la entrada. */
export const lanzarReal: LanzarProceso = (ejecutable, args, opciones) =>
  spawn(ejecutable, args, {
    cwd: opciones.cwd,
    windowsHide: true,
    shell: false,
    stdio: 'ignore',
  }) as unknown as ProcesoMejora;

export interface DependenciasMejora {
  /** Ruta absoluta del programa instalado, o null si no está. */
  rutaBinario: () => Promise<string | null>;
  equipo: () => Promise<InfoEquipo>;
  /** ¿El catálogo tiene la descarga con huella oficial? */
  instalable?: () => Promise<boolean>;
  /** ¿Está el cargador de Vulkan del sistema? */
  hayVulkan: () => Promise<boolean>;
  /** Carpeta temporal nueva, propia de esta mejora. */
  carpetaTemporal: () => Promise<string>;
  lanzar?: LanzarProceso;
  /** Comprueba que el ejecutable no cambió desde que se verificó al instalar. */
  integridad?: () => Promise<'ok' | 'alterado' | 'ausente'>;
  plazoMs?: number;
  /** Tope de la medición de `estimar` (mucho menor que el de una mejora). */
  plazoCalibracionMs?: number;
  ahora?: () => number;
}

const GIB = 1024 ** 3;
/** Tope de tiempo de una mejora (una foto grande en una GPU modesta puede tardar minutos). */
export const PLAZO_MEJORA_MS = 10 * 60 * 1000;
/** Cuánto se espera a que el proceso muerto suelte la carpeta antes de borrarla. */
const ESPERA_SALIDA_MS = 3000;
/** Tope de cada muestra de calibración: medir no puede bloquear una mejora de verdad. */
export const PLAZO_CALIBRACION_MS = 60_000;

/** Tamaño de bloque según la VRAM: menos VRAM, bloques más chicos (más lento, pero no falla). */
export function tileSegunVram(vramBytes: number | null, integrada: boolean): number {
  if (integrada || vramBytes === null) return 100;
  if (vramBytes >= 12 * GIB) return 512;
  if (vramBytes >= 6 * GIB) return 400;
  if (vramBytes >= 4 * GIB) return 256;
  if (vramBytes >= 2 * GIB) return 128;
  return 64;
}

/** Modelo del release oficial: el ×2 solo existe en el modelo general ligero. */
function modeloDe(factor: FactorMejora, modo: ModoMejora): string {
  if (factor === 2) return 'realesr-animevideov3';
  return modo === 'dibujo' ? 'realesrgan-x4plus-anime' : 'realesrgan-x4plus';
}

const EXT_ENTRADA: Partial<Record<TipoImagen, string>> = {
  png: '.png',
  jpeg: '.jpg',
  webp: '.webp',
};

const fallo = (): ErrorWolf =>
  new ErrorWolf('herramientas.mejora_fallo', 'El programa de mejora no pudo procesar la imagen.');

/** Mejor GPU: la dedicada con más VRAM; si solo hay integradas, la de más VRAM conocida. */
function mejorGpu(gpus: GpuEquipo[]): GpuEquipo | null {
  const integrada = (g: GpuEquipo): number => Number(g.integrada === true);
  return (
    [...gpus].sort(
      (a, b) => integrada(a) - integrada(b) || (b.vramBytes ?? -1) - (a.vramBytes ?? -1),
    )[0] ?? null
  );
}

/** Segundos estimados de una mejora de `ancho`×`alto` por `factor` con esa calibración. */
export function estimarSegundos(
  cal: Calibracion,
  ancho: number,
  alto: number,
  factor: number,
): number {
  const mpxSalida = (ancho * factor * alto * factor) / 1_000_000;
  return (cal.fijoMs + cal.msPorMpxSalida * mpxSalida) / 1000;
}

/** PNG RGB sintético de `lado`×`lado` (ruido determinista, sin nada del usuario) para medir. */
export function muestraPng(lado: number): Uint8Array {
  const fila = 1 + lado * 3;
  const crudo = Buffer.alloc(fila * lado);
  let x = 123456789;
  for (let y = 0; y < lado; y++) {
    for (let i = 1; i < fila; i++) {
      x ^= x << 13;
      x ^= x >>> 17;
      x ^= x << 5;
      crudo[y * fila + i] = (x & 0x3f) + (((y + i) * 2) & 0xc0);
    }
  }
  const trozo = (tipo: string, datos: Buffer): Buffer => {
    const t = Buffer.from(tipo, 'latin1');
    const largo = Buffer.alloc(4);
    largo.writeUInt32BE(datos.length);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(Buffer.concat([t, datos])) >>> 0);
    return Buffer.concat([largo, t, datos, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(lado, 0);
  ihdr.writeUInt32BE(lado, 4);
  ihdr.set([8, 2, 0, 0, 0], 8);
  return new Uint8Array(
    Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      trozo('IHDR', ihdr),
      trozo('IDAT', deflateSync(crudo, { level: 1 })),
      trozo('IEND', Buffer.alloc(0)),
    ]),
  );
}

/** Lados de las dos muestras de calibración (px de entrada). */
const MUESTRAS = [128, 384] as const;

export class MejoraIa {
  private ocupada = false;
  /** Cuenta las cancelaciones: la calibración mira si cambió entre una muestra y la siguiente. */
  private cancelaciones = 0;
  /** Control de la ejecución en curso: solo lo crea quien toma el turno. */
  private control: AbortController | null = null;
  private readonly calibraciones = new Map<FactorMejora, Calibracion>();

  constructor(private readonly d: DependenciasMejora) {}

  async estado(): Promise<EstadoMejora> {
    const instalable = (await this.d.instalable?.().catch(() => false)) ?? false;
    const sinMotor = (aviso: AvisoMejora, instalada: boolean): EstadoMejora => ({
      instalada,
      instalable,
      motor: 'clasico',
      aviso,
      gpu: null,
      tile: null,
    });
    const exe = await this.d.rutaBinario();
    if (!exe) return sinMotor('no-instalada', false);
    if ((await this.d.integridad?.()) === 'alterado') return sinMotor('alterada', true);
    if (!(await this.d.hayVulkan())) return sinMotor('sin-gpu', true);
    const gpus = (await this.d.equipo().catch(() => null))?.gpus ?? [];
    const gpu = mejorGpu(gpus);
    if (!gpu) return sinMotor('sin-gpu', true);
    return {
      instalada: true,
      instalable,
      motor: 'ia',
      aviso: null,
      gpu: { nombre: gpu.nombre, vramBytes: gpu.vramBytes, integrada: gpu.integrada === true },
      // El programa usa `-g 0` y aquí no se sabe cuál de las GPU es: el tile más prudente de todas.
      tile: Math.min(...gpus.map((g) => tileSegunVram(g.vramBytes, g.integrada === true))),
    };
  }

  async mejorar(o: EntradaMejora): Promise<{ motor: 'ia'; bytes: Uint8Array; segundos: number }> {
    if (this.ocupada) {
      throw new ErrorWolf(
        'herramientas.mejora_ocupada',
        'Ya hay una mejora en curso: espere a que termine.',
      );
    }
    // El turno se toma antes de nada (sin esperas): solo entonces hay control que cancelar.
    this.ocupada = true;
    const control = new AbortController();
    this.control = control;
    const alAbortarFuera = (): void => control.abort();
    if (o.senal?.aborted) control.abort();
    else o.senal?.addEventListener('abort', alAbortarFuera, { once: true });
    try {
      return await this.ejecutar({ ...o, senal: control.signal });
    } finally {
      o.senal?.removeEventListener('abort', alAbortarFuera);
      this.control = null;
      this.ocupada = false;
    }
  }

  /** Cancela la ejecución en curso (una mejora o la medición de `estimar`); mata solo ese proceso. */
  cancelar(): void {
    this.cancelaciones++;
    this.control?.abort();
  }

  private async ejecutar(
    o: EntradaMejora,
  ): Promise<{ motor: 'ia'; bytes: Uint8Array; segundos: number }> {
    const dim = dimensionesImagen(o.bytes);
    const ext = dim ? EXT_ENTRADA[dim.tipo] : undefined;
    if (!dim || !ext || o.bytes.byteLength > LIMITES_IMAGEN.bytesEntrada) {
      throw new ErrorWolf('herramientas.imagen_tipo', 'Ese archivo no es una imagen admitida.');
    }
    const ancho = dim.ancho * o.factor;
    const alto = dim.alto * o.factor;
    if (
      dim.ancho < 1 ||
      dim.alto < 1 ||
      ancho > LIMITES_IMAGEN.ladoMax ||
      alto > LIMITES_IMAGEN.ladoMax ||
      ancho * alto > LIMITES_IMAGEN.pixelesMax
    ) {
      throw new ErrorWolf(
        'herramientas.mejora_entrada_grande',
        'La imagen es demasiado grande para mejorarla con ese factor.',
        {
          ancho: dim.ancho,
          alto: dim.alto,
          maximo: `${LIMITES_IMAGEN.ladoMax} px / ${Math.round(LIMITES_IMAGEN.pixelesMax / 1_000_000)} Mpx`,
        },
      );
    }
    if (o.senal?.aborted) throw cancelada();
    const exe = await this.d.rutaBinario();
    if (!exe) {
      throw new ErrorWolf(
        'herramientas.mejora_no_instalada',
        'El programa de mejora con IA no está instalado.',
      );
    }
    if (!path.isAbsolute(exe)) throw fallo();
    if ((await this.d.integridad?.()) === 'alterado') throw fallo();
    const estado = await this.estado();
    if (estado.motor !== 'ia' || estado.tile === null) {
      throw new ErrorWolf(
        'herramientas.mejora_sin_gpu',
        'No hay una GPU compatible con Vulkan: se usa el método clásico, que no es IA.',
      );
    }

    const dir = path.resolve(await this.d.carpetaTemporal());
    const entrada = path.join(dir, `entrada${ext}`);
    const salida = path.join(dir, 'salida.png');
    const inicio = (this.d.ahora ?? Date.now)();
    try {
      await writeFile(entrada, o.bytes, { flag: 'wx' });
      const args = [
        '-i',
        entrada,
        '-o',
        salida,
        '-m',
        path.join(path.dirname(exe), 'models'),
        '-n',
        modeloDe(o.factor, o.modo),
        '-s',
        String(o.factor),
        '-t',
        String(estado.tile),
        '-g',
        '0',
        '-f',
        'png',
      ];
      await this.correr(exe, args, dir, o.senal, o.plazoMs);
      const bytes = await leerSalida(salida, dim);
      return { motor: 'ia', bytes, segundos: ((this.d.ahora ?? Date.now)() - inicio) / 1000 };
    } finally {
      await rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }).catch(
        () => undefined,
      );
    }
  }

  /** Lanza el programa y espera su fin; el plazo o la cancelación matan solo a ese proceso. */
  private correr(
    exe: string,
    args: string[],
    cwd: string,
    senal: AbortSignal | undefined,
    plazo?: number,
  ): Promise<void> {
    const plazoMs = plazo ?? this.d.plazoMs ?? PLAZO_MEJORA_MS;
    return new Promise<void>((resolver, rechazar) => {
      let hijo: ProcesoMejora;
      try {
        hijo = (this.d.lanzar ?? lanzarReal)(exe, args, { cwd, windowsHide: true });
      } catch {
        rechazar(fallo());
        return;
      }
      let cerrado = false;
      let salio = false;
      const terminar = (error: ErrorWolf | null): void => {
        if (cerrado) return;
        cerrado = true;
        clearTimeout(reloj);
        senal?.removeEventListener('abort', alAbortar);
        if (error === null) {
          resolver();
          return;
        }
        // Se mata solo a este proceso (su objeto hijo); se espera un poco a que suelte la carpeta.
        if (!salio) hijo.kill();
        const espera = new Promise<void>((r) => {
          hijo.once('exit', () => r());
          setTimeout(r, ESPERA_SALIDA_MS).unref?.();
        });
        void espera.then(() => rechazar(error));
      };
      const alAbortar = (): void => terminar(cancelada());
      const reloj = setTimeout(
        () =>
          terminar(
            new ErrorWolf('herramientas.mejora_plazo', 'La mejora tardó demasiado y se canceló.', {
              segundos: Math.round(plazoMs / 1000),
            }),
          ),
        plazoMs,
      );
      senal?.addEventListener('abort', alAbortar, { once: true });
      // Cancelada mientras se preparaba el lanzamiento: el evento ya pasó.
      if (senal?.aborted) alAbortar();
      hijo.once('error', () => {
        salio = true;
        terminar(fallo());
      });
      hijo.once('exit', (...a: unknown[]) => {
        salio = true;
        terminar(a[0] === 0 ? null : fallo());
      });
    });
  }

  /**
   * Segundos que tardará: mide el programa sobre dos muestras sintéticas pequeñas la primera vez
   * (por factor) y escala por megapíxeles de salida. Sin motor de IA no hay estimación.
   */
  async estimar(e: { ancho: number; alto: number; factor: FactorMejora }): Promise<Estimacion> {
    if ((await this.estado()).motor !== 'ia') return { calibrada: false, segundos: null };
    let cal = this.calibraciones.get(e.factor);
    if (!cal) {
      if (this.ocupada) return { calibrada: false, segundos: null };
      const medida = await this.calibrar(e.factor);
      if (!medida) return { calibrada: false, segundos: null };
      cal = medida;
      this.calibraciones.set(e.factor, cal);
    }
    return { calibrada: true, segundos: estimarSegundos(cal, e.ancho, e.alto, e.factor) };
  }

  private async calibrar(factor: FactorMejora): Promise<Calibracion | null> {
    const ahora = this.d.ahora ?? Date.now;
    const puntos: { mpx: number; ms: number }[] = [];
    const cancelacionesAlEmpezar = this.cancelaciones;
    for (const lado of MUESTRAS) {
      // Cancelada entre dos muestras (no había proceso que abortar): no se lanza la siguiente.
      if (this.cancelaciones !== cancelacionesAlEmpezar) return null;
      const t0 = ahora();
      try {
        await this.mejorar({
          bytes: muestraPng(lado),
          factor,
          modo: 'foto',
          plazoMs: this.d.plazoCalibracionMs ?? PLAZO_CALIBRACION_MS,
        });
      } catch {
        return null;
      }
      puntos.push({ mpx: (lado * factor) ** 2 / 1_000_000, ms: ahora() - t0 });
    }
    const [a, b] = puntos as [(typeof puntos)[number], (typeof puntos)[number]];
    const k = Math.max(0, (b.ms - a.ms) / (b.mpx - a.mpx));
    return { msPorMpxSalida: k, fijoMs: Math.max(0, a.ms - k * a.mpx) };
  }
}

function cancelada(): ErrorWolf {
  return new ErrorWolf('herramientas.mejora_cancelada', 'Mejora cancelada.');
}

/** Lee el PNG de salida con sus topes: debe ser un PNG, no menor que la entrada y dentro de los límites. */
async function leerSalida(
  salida: string,
  entrada: { ancho: number; alto: number },
): Promise<Uint8Array> {
  const st = await stat(salida).catch(() => null);
  if (!st?.isFile() || st.size > LIMITES_IMAGEN.bytesSalida) throw fallo();
  const bytes = new Uint8Array(await readFile(salida));
  const dim = dimensionesImagen(bytes);
  if (
    !dim ||
    dim.tipo !== 'png' ||
    dim.ancho < entrada.ancho ||
    dim.alto < entrada.alto ||
    dim.ancho > LIMITES_IMAGEN.ladoMax ||
    dim.alto > LIMITES_IMAGEN.ladoMax ||
    dim.ancho * dim.alto > LIMITES_IMAGEN.pixelesMax
  ) {
    throw fallo();
  }
  return bytes;
}

/** Carpeta temporal propia, dentro de `base`. */
export const carpetaTemporalMejora = (base: string): Promise<string> =>
  mkdtemp(path.join(base, 'mejora-'));
