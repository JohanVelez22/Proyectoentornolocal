/**
 * Gestor de «Programas de inicio» (Optimizar Windows, Bloque D) — pieza HKCU.
 *
 * Deliberadamente SEPARADO de la lista cerrada de ajustes (A–C): el inicio es dinámico (las entradas
 * dependen de lo instalado) y usa REG_BINARY, así que tiene su propio estado (`inicio.json`) y su
 * propio «Deshacer», sin tocar la máquina de `ServicioOptimizacion`.
 *
 * Barreras: solo se escribe/borra dentro de StartupApproved (validado por `opInicioValida`); el id
 * llega del renderer pero se RESUELVE contra la enumeración viva (si ya no existe → «ya no existe»);
 * las entradas de seguridad no se deshabilitan; el modo aislado es solo-lectura; el binario previo se
 * acepta solo si es válido (12 bytes, primer byte 02/03/06/07) o ausente.
 */
import type { EntradaInicio, ResultadoEscritura, UbicacionInicio } from '../plataforma/tipos';
import {
  BIN_DESHABILITAR,
  BIN_HABILITAR,
  esBinarioInicioValido,
  nombreInicioValido,
  opInicioValida,
} from '../plataforma/inicioWin';

/** Una entrada del estado guardado: su binario previo (o `null` = estaba ausente = habilitada). */
export interface EntradaEstadoInicio {
  ubicacion: UbicacionInicio;
  nombre: string;
  previo: string | null;
}
/** Estado previo del gestor de inicio (DATO; se revalida por id contra la enumeración viva). */
export interface EstadoInicio {
  version: 1;
  fecha: string;
  entradas: Record<string, EntradaEstadoInicio>;
}

export interface DepsInicio {
  /** Enumeración viva de las entradas de inicio (vacío si no es Windows). */
  listarInicio(): Promise<EntradaInicio[]>;
  /** Binario actual de StartupApproved para una entrada, o `null` si no existe el valor. */
  leerEstadoInicio(ubicacion: UbicacionInicio, nombre: string): Promise<string | null>;
  /** Fija el binario de StartupApproved (12 bytes válidos). El escritor revalida con `opInicioValida`. */
  fijarEstadoInicio(
    ubicacion: UbicacionInicio,
    nombre: string,
    hex: string,
  ): Promise<ResultadoEscritura>;
  /** Borra el valor de StartupApproved (equivale a «habilitado»). Nunca toca Run ni el `.lnk`. */
  borrarEstadoInicio(ubicacion: UbicacionInicio, nombre: string): Promise<ResultadoEscritura>;
  guardarEstadoInicio(estado: EstadoInicio): Promise<void>;
  cargarEstadoInicio(): Promise<EstadoInicio | null>;
  borrarEstadoInicioGuardado(): Promise<void>;
  /** `true` en el entorno aislado: el gestor pasa a solo-lectura. */
  aislado(): boolean;
  ahora(): number;
}

export type AccionInicio = 'deshabilitar' | 'habilitar';

export interface ResultadoInicio {
  ok: boolean;
  /** ids realmente cambiados/restaurados. */
  hechos: string[];
  /** ids omitidos: «ya no existe», «ya en ese estado» o «seguridad» (no deshabilitable). */
  omitidos: string[];
  /** entradas ignoradas por previo fuera de rango (informe, nunca error silencioso). */
  ignorados: string[];
  /** `aislado`: solo-lectura. `error`: fallo de E/S. `denegado`: sin confirmación nativa (fail-closed). */
  motivo?: 'aislado' | 'error' | 'denegado';
  detalle?: string;
}

/**
 * Datos que ve el confirmador NATIVO antes de escribir nada (fail-closed si no está). Los nombres se
 * resuelven en el núcleo contra la enumeración viva (no texto del renderer); el proceso principal solo
 * los LISTA en el diálogo. `accion` cambia el texto; `hayOem` añade el aviso de controlador.
 */
export interface DatosConfirmarInicio {
  nombres: string[];
  accion: 'deshabilitar' | 'habilitar' | 'deshacer';
  hayOem: boolean;
}

type ConfirmadorInicio = (datos: DatosConfirmarInicio) => Promise<boolean>;

const vacio = (motivo?: ResultadoInicio['motivo']): ResultadoInicio => ({
  ok: motivo === undefined,
  hechos: [],
  omitidos: [],
  ignorados: [],
  motivo,
});

/** Binario previo válido para GUARDAR/RESTAURAR: 12 bytes 02/03/06/07, o `null` (ausente). */
function previoValido(hex: string | null): string | null {
  return hex !== null && esBinarioInicioValido(hex) ? hex : null;
}

export class ServicioInicio {
  private confirmador: ConfirmadorInicio | null = null;

  constructor(private readonly d: DepsInicio) {}

  /** Fija la confirmación nativa. Sin ella, `aplicar` y `deshacer` NO escriben nada (fail-closed). */
  fijarConfirmador(fn: ConfirmadorInicio): void {
    this.confirmador = fn;
  }

  /** Enumeración viva para el renderer (permitida también en modo aislado). */
  async listar(): Promise<EntradaInicio[]> {
    return this.d.listarInicio();
  }

  /**
   * Habilita o deshabilita las entradas indicadas (por id del renderer, resuelto contra la
   * enumeración viva). Guarda el binario previo (fusión: un id ya guardado conserva su previo
   * ORIGINAL). Solo StartupApproved; nunca Run ni `.lnk`.
   */
  async aplicar(ids: readonly string[], accion: AccionInicio): Promise<ResultadoInicio> {
    if (this.d.aislado()) return vacio('aislado');

    const vivos = new Map((await this.d.listarInicio()).map((e) => [e.id, e] as const));
    const res = vacio();
    const quiereHabilitar = accion === 'habilitar';
    const objetivo = quiereHabilitar ? BIN_HABILITAR : BIN_DESHABILITAR;

    // Pasada 1: resolver ids contra la enumeración viva y clasificar. No escribe nada todavía.
    const aplicables: EntradaInicio[] = [];
    for (const id of ids) {
      const e = vivos.get(id);
      if (!e || !nombreInicioValido(e.nombre)) {
        res.omitidos.push(id); // ya no existe (o nombre inválido)
        continue;
      }
      if (!quiereHabilitar && e.critico) {
        res.omitidos.push(id); // seguridad: no se deshabilita
        continue;
      }
      if (e.habilitado === quiereHabilitar) {
        res.omitidos.push(id); // ya está en ese estado
        continue;
      }
      if (
        !opInicioValida({
          ubicacion: e.ubicacion,
          nombre: e.nombre,
          accion: 'fijar',
          hex: objetivo,
        })
      ) {
        res.omitidos.push(id);
        continue;
      }
      aplicables.push(e);
    }

    // Nada que aplicar: ni confirmación ni escritura, no se toca el estado guardado.
    if (aplicables.length === 0) return res;

    // Confirmación NATIVA antes de escribir (fail-closed): sin «sí» nativo, no se escribe nada.
    if (!this.confirmador) return vacio('denegado');
    const permitido = await this.confirmador({
      nombres: aplicables.map((e) => e.nombre),
      accion,
      hayOem: aplicables.some((e) => e.aviso === 'oem'),
    });
    if (!permitido) return vacio('denegado');

    // Pasada 2: escribir. Guarda el binario previo ORIGINAL (un id ya guardado conserva el suyo).
    const previoEstado = await this.d.cargarEstadoInicio();
    const entradas: Record<string, EntradaEstadoInicio> = { ...(previoEstado?.entradas ?? {}) };
    for (const e of aplicables) {
      if (!Object.hasOwn(entradas, e.id)) {
        const previo = previoValido(await this.d.leerEstadoInicio(e.ubicacion, e.nombre));
        entradas[e.id] = { ubicacion: e.ubicacion, nombre: e.nombre, previo };
      }
      const r = await this.d.fijarEstadoInicio(e.ubicacion, e.nombre, objetivo);
      if (!r.ok) {
        await this.d.guardarEstadoInicio({ version: 1, fecha: this.fecha(), entradas });
        return { ...res, ok: false, motivo: 'error', detalle: r.detalle };
      }
      res.hechos.push(e.id);
    }

    await this.d.guardarEstadoInicio({ version: 1, fecha: this.fecha(), entradas });
    return res;
  }

  /** ids que «Deshacer» restauraría. */
  async idsGuardados(): Promise<string[]> {
    const e = await this.d.cargarEstadoInicio();
    return e ? Object.keys(e.entradas) : [];
  }

  /**
   * Restaura el binario previo de cada entrada guardada (ausente → borra el valor de StartupApproved).
   * Un previo manipulado se ignora. Al terminar, saca del estado lo restaurado (borra el archivo si
   * queda vacío); un deshacer parcial conserva lo que falló.
   */
  async deshacer(): Promise<ResultadoInicio> {
    const estado = await this.d.cargarEstadoInicio();
    if (!estado) return vacio();
    if (this.d.aislado()) return vacio('aislado');

    const vivos = new Map((await this.d.listarInicio()).map((e) => [e.id, e] as const));
    const res = vacio();

    // Pre-pasada: qué entradas llamarían al escritor (vivas y con previo restaurable). Solo esas
    // piden confirmación nativa; las de «ya no existe» o previo inválido no tocan el registro.
    const aRestaurar: EntradaInicio[] = [];
    for (const [id, g] of Object.entries(estado.entradas)) {
      if (!nombreInicioValido(g.nombre)) continue;
      const vivo = vivos.get(id);
      if (!vivo) continue;
      const restaurable =
        g.previo === null ||
        (esBinarioInicioValido(g.previo) &&
          opInicioValida({
            ubicacion: g.ubicacion,
            nombre: g.nombre,
            accion: 'fijar',
            hex: g.previo,
          }));
      if (restaurable) aRestaurar.push(vivo);
    }
    if (aRestaurar.length > 0) {
      // Confirmación NATIVA, en paridad con «Aplicar»: sin «sí» nativo, no se escribe nada.
      if (!this.confirmador) return vacio('denegado');
      const permitido = await this.confirmador({
        nombres: aRestaurar.map((e) => e.nombre),
        accion: 'deshacer',
        hayOem: aRestaurar.some((e) => e.aviso === 'oem'),
      });
      if (!permitido) return vacio('denegado');
    }

    const persistir = async (restaurados: string[]): Promise<void> => {
      const resto: Record<string, EntradaEstadoInicio> = {};
      for (const [id, g] of Object.entries(estado.entradas)) {
        if (!restaurados.includes(id)) resto[id] = g;
      }
      if (Object.keys(resto).length === 0) await this.d.borrarEstadoInicioGuardado();
      else await this.d.guardarEstadoInicio({ version: 1, fecha: this.fecha(), entradas: resto });
    };

    for (const [id, g] of Object.entries(estado.entradas)) {
      if (!nombreInicioValido(g.nombre)) {
        res.ignorados.push(id);
        continue;
      }
      // La entrada debe seguir existiendo (se resuelve por id contra la enumeración viva).
      if (!vivos.has(id)) {
        res.omitidos.push(id); // ya no existe: nada que restaurar, se saca del estado
        res.hechos.push(id);
        continue;
      }
      const previo = g.previo;
      if (previo === null) {
        const r = await this.d.borrarEstadoInicio(g.ubicacion, g.nombre);
        if (!r.ok) {
          await persistir(res.hechos);
          return { ...res, ok: false, motivo: 'error', detalle: r.detalle };
        }
        res.hechos.push(id);
        continue;
      }
      if (!esBinarioInicioValido(previo)) {
        res.ignorados.push(id); // previo manipulado: no se toca
        continue;
      }
      if (
        !opInicioValida({ ubicacion: g.ubicacion, nombre: g.nombre, accion: 'fijar', hex: previo })
      ) {
        res.ignorados.push(id);
        continue;
      }
      const r = await this.d.fijarEstadoInicio(g.ubicacion, g.nombre, previo);
      if (!r.ok) {
        await persistir(res.hechos);
        return { ...res, ok: false, motivo: 'error', detalle: r.detalle };
      }
      res.hechos.push(id);
    }

    await persistir(res.hechos);
    return res;
  }

  private fecha(): string {
    return new Date(this.d.ahora()).toISOString();
  }
}
