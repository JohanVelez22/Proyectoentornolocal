/**
 * Lectura en voz alta con un proveedor (opcional), en IA › Voz. Por omisión las respuestas se leen
 * en este equipo (voces naturales de sherpa-onnx o las del sistema); esto añade una voz de un
 * proveedor configurado que las ofrezca (OpenAI, un compatible con `/audio/speech` o Google Gemini).
 *
 * Si la dirección del proveedor no es de este equipo, el TEXTO que se lee sale de él: hay que
 * aceptarlo al guardar (`confirmadoNube === true`) y el aviso queda ligado al tipo y al host (si
 * cambia la URL, se vuelve a pedir). Sin aviso aceptado no se lee la clave ni se envía nada.
 * El bot de Telegram no usa esta vía: sus respuestas de voz siguen siendo locales.
 */
import { ErrorWolf } from '../errores';
import { quitarClave } from '../ia/errores';
import type { FetchIa } from '../ia/http';
import { sanearRutas } from '../lobo/estado';
import { enmascararSecretos } from '../patronesSecretos';
import {
  ID_PROVEEDOR_IA,
  TIPOS_CON_CLAVE,
  validarModeloIa,
  type ConfigProveedorIa,
  type TipoProveedorIa,
} from '../ia/proveedores';
import {
  modeloSintesisSugerido,
  sintetizarConProveedor,
  TIPOS_CON_SINTESIS,
  validarVozSintesis,
  vocesPublicadas,
  VOCES_SINTESIS_OPENAI,
  vozSintesisSugerida,
} from '../ia/sintesisIa';
import type { OrigenUsoIa, RegistroUsoIa } from '../ia/usoIa';
import { ConfigLecturaNubeSchema, type ConfigLecturaNube } from './config';
import { huellaNubeVoz, proveedorEnEsteEquipo } from './servicio';

export type MotivoLecturaNube =
  | 'sinConfigurar'
  | 'sinProveedor'
  | 'proveedorSinVoz'
  | 'sinModelo'
  | 'sinVoz'
  | 'sinClave'
  | 'nubeSinAceptar';

export interface ProveedorLecturaNube {
  id: string;
  nombre: string;
  tipo: TipoProveedorIa;
  /** El texto sale del equipo con este proveedor. */
  sale: boolean;
  modeloSugerido: string | null;
  vozSugerida: string | null;
  /** Las voces que publica; null si se escribe a mano. */
  voces: string[] | null;
}

export interface EstadoLecturaNube {
  config: ConfigLecturaNube;
  /** Proveedores configurados que ofrecen voces (texto a voz). */
  proveedores: ProveedorLecturaNube[];
  /** Proveedores configurados que NO ofrecen voces (para decirlo en IA › Voz). */
  sinVoz: { id: string; nombre: string }[];
  /** Voces publicadas por OpenAI (un compatible puede tener otras: se escriben a mano). */
  vocesOpenAi: string[];
  /** La voz en la nube elegida se puede usar ahora mismo. */
  disponible: boolean;
  motivo: MotivoLecturaNube | null;
  /** Con la voz elegida, el texto sale del equipo. */
  sale: boolean;
  /** «Proveedor · voz». */
  quien: string | null;
}

export interface DepsLecturaNube {
  leerConfig(): Promise<{ lecturaNube: ConfigLecturaNube }>;
  modificarConfig(fn: (c: { lecturaNube: ConfigLecturaNube }) => void): Promise<void>;
  proveedores(): Promise<ConfigProveedorIa[]>;
  uso?: RegistroUsoIa;
  fetch?: FetchIa;
  plazoMs?: number;
}

export interface OpcionesLecturaNube {
  origen: OrigenUsoIa;
  /** La clave del proveedor (la lee el proceso principal del almacén; nunca se devuelve). */
  clave(proveedorId: string): Promise<string | null>;
  senal?: AbortSignal;
  /**
   * Lo que se dice en lugar de una ruta o de un secreto, en el idioma de la app («una ruta», «una
   * clave»). Un marcador no válido (vacío, largo, con barras o dos puntos) se cambia por el neutro.
   */
  marcadores?: { ruta?: string; clave?: string };
}

/** Marcador neutro: una pausa al leer (nunca «[ruta]», que el proveedor diría en voz alta). */
export const MARCADOR_LECTURA_NEUTRO = '…';
/** Un marcador hablado válido: una palabra o dos, sin nada que parezca una ruta. */
const MARCADOR_LECTURA = /^[\p{L}\p{M}][\p{L}\p{M} '’-]{0,39}$/u;

export function marcadorLectura(m: unknown): string {
  return typeof m === 'string' && MARCADOR_LECTURA.test(m) ? m : MARCADOR_LECTURA_NEUTRO;
}

/**
 * Lo que puede salir hacia la voz de un proveedor: las respuestas de Zen-Pas y del Chat pueden
 * venir de un modelo LOCAL que vio rutas, el estado completo o trozos de documentos. Como en las
 * preguntas a la nube de Zen-Pas, sin rutas ni nada con forma de clave (ni la del proveedor).
 */
export function textoLecturaNube(
  texto: string,
  o: { ruta: string; clave: string; claveProveedor?: string | null },
): string {
  let t = enmascararSecretos(texto, o.clave);
  t = sanearRutas(t, o.ruta);
  if (o.claveProveedor) t = quitarClave(t, o.claveProveedor, o.clave);
  return t;
}

function argumento(campo: string): ErrorWolf {
  return new ErrorWolf('voz.argumento_invalido', `Argumento no válido: ${campo}`, { campo });
}

export class ServicioLecturaNube {
  constructor(private readonly d: DepsLecturaNube) {}

  async config(): Promise<ConfigLecturaNube> {
    return ConfigLecturaNubeSchema.parse((await this.d.leerConfig()).lecturaNube ?? {});
  }

  /** Qué proveedores dan voces y si la elegida se puede usar (`hayClave` lo responde el almacén). */
  async estado(hayClave: (proveedorId: string) => boolean): Promise<EstadoLecturaNube> {
    const c = await this.config();
    const todos = await this.d.proveedores();
    const proveedores = todos
      .filter((p) => TIPOS_CON_SINTESIS.has(p.tipo))
      .map((p) => ({
        id: p.id,
        nombre: p.nombre,
        tipo: p.tipo,
        sale: !proveedorEnEsteEquipo(p),
        modeloSugerido: modeloSintesisSugerido(p),
        vozSugerida: vozSintesisSugerida(p),
        voces: vocesPublicadas(p),
      }));
    const sinVoz = todos
      .filter((p) => !TIPOS_CON_SINTESIS.has(p.tipo))
      .map((p) => ({ id: p.id, nombre: p.nombre }));
    let motivo: MotivoLecturaNube | null = null;
    let sale = false;
    let quien: string | null = null;
    if (c.proveedorId === null) motivo = 'sinConfigurar';
    else {
      const p = todos.find((x) => x.id === c.proveedorId);
      if (!p) motivo = 'sinProveedor';
      else if (!TIPOS_CON_SINTESIS.has(p.tipo)) motivo = 'proveedorSinVoz';
      else {
        sale = !proveedorEnEsteEquipo(p);
        const voz = c.voz ?? vozSintesisSugerida(p);
        quien = voz ? `${p.nombre} · ${voz}` : p.nombre;
        if (!(c.modelo ?? modeloSintesisSugerido(p))) motivo = 'sinModelo';
        else if (!voz) motivo = 'sinVoz';
        else if (TIPOS_CON_CLAVE.has(p.tipo) && !hayClave(p.id)) motivo = 'sinClave';
        else if (sale && c.nubeAceptada !== huellaNubeVoz(p)) motivo = 'nubeSinAceptar';
      }
    }
    return {
      config: c,
      proveedores,
      sinVoz,
      vocesOpenAi: [...VOCES_SINTESIS_OPENAI],
      disponible: motivo === null,
      motivo,
      sale,
      quien,
    };
  }

  /**
   * Guarda la voz en la nube (`proveedorId: null` la quita, con su aviso aceptado). Con un proveedor
   * cuya dirección no es de este equipo exige `confirmadoNube === true` (el texto sale del equipo).
   */
  async guardar(
    entrada: unknown,
    o: { confirmadoNube?: boolean } = {},
  ): Promise<ConfigLecturaNube> {
    const e = entrada as Record<string, unknown> | null;
    if (!e || typeof e !== 'object' || Array.isArray(e)) throw argumento('config');
    for (const k of Object.keys(e)) {
      if (!['proveedorId', 'modelo', 'voz'].includes(k)) throw argumento(k);
    }
    const proveedorId = e['proveedorId'] ?? null;
    if (
      proveedorId !== null &&
      (typeof proveedorId !== 'string' || !ID_PROVEEDOR_IA.test(proveedorId))
    ) {
      throw argumento('proveedorId');
    }
    const modelo = e['modelo'] ?? null;
    if (modelo !== null) {
      if (typeof modelo !== 'string') throw argumento('modelo');
      validarModeloIa(modelo);
    }
    const voz = e['voz'] ?? null;
    if (voz !== null) validarVozSintesis(voz);
    let nueva: ConfigLecturaNube;
    if (proveedorId === null) {
      nueva = ConfigLecturaNubeSchema.parse({});
    } else {
      const p = (await this.d.proveedores()).find((x) => x.id === proveedorId);
      if (!p) throw new ErrorWolf('ia.proveedor_no_existe', 'El proveedor de IA ya no existe.');
      if (!TIPOS_CON_SINTESIS.has(p.tipo)) {
        throw new ErrorWolf(
          'voz.proveedor_sin_voz',
          'Ese proveedor no ofrece voces (texto a voz).',
        );
      }
      const previa = await this.config();
      let nubeAceptada = previa.nubeAceptada;
      if (!proveedorEnEsteEquipo(p) && previa.nubeAceptada !== huellaNubeVoz(p)) {
        if (o.confirmadoNube !== true) {
          throw new ErrorWolf(
            'voz.lectura_nube_sin_confirmar',
            'Acepte antes el aviso: el texto que se lee sale de su equipo.',
          );
        }
        nubeAceptada = huellaNubeVoz(p);
      }
      nueva = ConfigLecturaNubeSchema.parse({ proveedorId, modelo, voz, nubeAceptada });
    }
    await this.d.modificarConfig((c) => {
      c.lecturaNube = nueva;
    });
    return nueva;
  }

  /** Lee en voz alta un trozo de texto con la voz en la nube elegida y devuelve el WAV. */
  async sintetizar(texto: string, o: OpcionesLecturaNube): Promise<Uint8Array> {
    const c = await this.config();
    if (c.proveedorId === null) {
      throw new ErrorWolf('voz.lectura_sin_proveedor', 'No hay una voz en la nube elegida.');
    }
    const p = (await this.d.proveedores()).find((x) => x.id === c.proveedorId);
    if (!p) throw new ErrorWolf('ia.proveedor_no_existe', 'El proveedor de IA ya no existe.');
    const local = proveedorEnEsteEquipo(p);
    if (!local && c.nubeAceptada !== huellaNubeVoz(p)) {
      throw new ErrorWolf(
        'voz.lectura_nube_sin_aceptar',
        'Acepte antes el aviso: el texto que se lee sale de su equipo.',
      );
    }
    const modelo = c.modelo ?? modeloSintesisSugerido(p);
    const voz = c.voz ?? vozSintesisSugerida(p);
    if (!modelo || !voz) {
      throw new ErrorWolf('voz.lectura_sin_proveedor', 'No hay una voz en la nube elegida.');
    }
    const clave = await o.clave(p.id);
    return sintetizarConProveedor({
      proveedor: p,
      clave,
      modelo,
      voz,
      // Aquí, y no en quien llama, para que ninguna vía lo salte.
      texto: textoLecturaNube(typeof texto === 'string' ? texto : '', {
        ruta: marcadorLectura(o.marcadores?.ruta),
        clave: marcadorLectura(o.marcadores?.clave),
        claveProveedor: clave,
      }),
      local,
      ...(this.d.fetch ? { fetchImpl: this.d.fetch } : {}),
      ...(this.d.plazoMs ? { plazoMs: this.d.plazoMs } : {}),
      ...(o.senal ? { senal: o.senal } : {}),
      ...(this.d.uso ? { uso: { registro: this.d.uso, origen: o.origen } } : {}),
    });
  }
}
