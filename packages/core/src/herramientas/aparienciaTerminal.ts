import { stat } from 'node:fs/promises';
import path from 'node:path';
import { parse, type ParseError } from 'jsonc-parser';
import { listarCopiasConfig } from '../agentes/configArchivo';
import { ErrorWolf } from '../errores';
import {
  aplicarAjeno,
  vistaAjena,
  type CalcularAjeno,
  type GanchosAjeno,
  type VistaAjena,
} from './archivoAjeno';
import type { DestinoFuenteRuta } from './fuenteTerminales';
import { ponerValorJsonc, quitarValorJsonc } from './jsoncMinimo';
import { leerPerfil } from './perfilPowerShell';

/**
 * Apariencia de Windows Terminal (ronda de usuario): efecto acrílico y opacidad en los valores
 * por defecto de TODOS los perfiles (`profiles.defaults.useAcrylic` y `profiles.defaults.opacity`).
 * Es un archivo AJENO, igual que la fuente de las terminales: vista previa con diff, huella del
 * archivo visto, copia con fecha, escritura atómica y «Deshacer» que devuelve SOLO esas dos claves a
 * como estaban en la última copia. No se toca ninguna otra clave ni se ejecuta nada; si Windows
 * Terminal no está (no hay `settings.json`) se dice y no se crea el archivo.
 */
export const DESTINOS_APARIENCIA = ['wt', 'wtPreview'] as const;
export type IdDestinoApariencia = (typeof DESTINOS_APARIENCIA)[number];

const CAMINO_ACRILICO = ['profiles', 'defaults', 'useAcrylic'] as const;
const CAMINO_OPACIDAD = ['profiles', 'defaults', 'opacity'] as const;
const ARCHIVO = 'settings.json';
const BOM = String.fromCharCode(0xfeff);

export interface OpcionesApariencia {
  acrilico: boolean;
  /** 0 (transparente) a 100 (opaco). */
  opacidad: number;
}

export interface EstadoDestinoApariencia {
  id: IdDestinoApariencia;
  nombre: string;
  ruta: string;
  estado: 'listo' | 'sin-archivo' | 'no-editable';
  acrilico: boolean | null;
  opacidad: number | null;
  copias: number;
}

export interface VistaApariencia extends VistaAjena {
  id: IdDestinoApariencia;
}

export interface VistaDeshacerApariencia extends VistaApariencia {
  copia: string;
}

export interface DepsAparienciaTerminal {
  destinos: () => DestinoFuenteRuta[] | Promise<DestinoFuenteRuta[]>;
  inicio: string;
  ahora?: () => Date;
  ganchos?: GanchosAjeno;
}

const NOMBRES: Record<IdDestinoApariencia, string> = {
  wt: 'Windows Terminal',
  wtPreview: 'Windows Terminal Preview',
};

const argumentoInvalido = (campo: string): ErrorWolf =>
  new ErrorWolf('ia.argumento_invalido', `Argumento no válido: ${campo}`, { campo });

const sinConfirmar = (): ErrorWolf =>
  new ErrorWolf('herramientas.config_sin_confirmar', 'Confirme el cambio antes de continuar.');

const ilegible = (): ErrorWolf =>
  new ErrorWolf('agentes.config_ilegible', `No se pudo interpretar ${ARCHIVO}; no se modificó.`, {
    archivo: ARCHIVO,
    motivo: 'invalido',
  });

const objeto = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === 'object' && !Array.isArray(v);

function leerJsonc(texto: string): Record<string, unknown> | null {
  const errores: ParseError[] = [];
  const v: unknown = parse(texto.startsWith(BOM) ? texto.slice(1) : texto, errores, {
    allowTrailingComma: true,
  });
  return errores.length === 0 && objeto(v) ? v : null;
}

/** Valor en `camino` (undefined si no existe). */
function valorEn(raiz: Record<string, unknown>, camino: readonly string[]): unknown {
  let nodo: unknown = raiz;
  for (const clave of camino) {
    if (!objeto(nodo) || !Object.prototype.hasOwnProperty.call(nodo, clave)) return undefined;
    nodo = nodo[clave];
  }
  return nodo;
}

/** Opacidad que se muestra: solo un entero de 0 a 100; otra cosa del archivo es «sin dato». */
const opacidadValida = (v: unknown): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 100;

/** Las dos claves de WolfCore en un texto, para comparar estados (undefined si no están). */
const clavesDe = (texto: string): string | null => {
  const raiz = leerJsonc(texto);
  if (!raiz) return null;
  return JSON.stringify([valorEn(raiz, CAMINO_ACRILICO), valorEn(raiz, CAMINO_OPACIDAD)]);
};

/** Opciones que manda la ventana: booleano y entero de 0 a 100; otra cosa no se acepta. */
export function validarOpcionesApariencia(o: unknown): OpcionesApariencia {
  if (!objeto(o) || typeof o.acrilico !== 'boolean') throw argumentoInvalido('acrilico');
  const op = o.opacidad;
  if (typeof op !== 'number' || !Number.isInteger(op) || op < 0 || op > 100) {
    throw argumentoInvalido('opacidad');
  }
  return { acrilico: o.acrilico, opacidad: op };
}

export class AparienciaTerminal {
  constructor(private readonly d: DepsAparienciaTerminal) {}

  private async destino(id: unknown): Promise<DestinoFuenteRuta & { id: IdDestinoApariencia }> {
    if (!(DESTINOS_APARIENCIA as readonly unknown[]).includes(id))
      throw argumentoInvalido('destino');
    const x = (await this.d.destinos()).find((y) => y.id === id);
    if (!x) throw argumentoInvalido('destino');
    return x as DestinoFuenteRuta & { id: IdDestinoApariencia };
  }

  private opciones() {
    return { raizSinEnlaces: this.d.inicio, ...(this.d.ahora ? { ahora: this.d.ahora() } : {}) };
  }

  /** Las dos claves de WolfCore con los valores elegidos; lo demás, igual. */
  private calcular(o: OpcionesApariencia): CalcularAjeno {
    return (actual) => {
      // Windows Terminal crea su archivo al abrirse: sin él, no está instalado o nunca arrancó.
      if (actual === null) throw ilegible();
      const conAcrilico = ponerValorJsonc(actual, CAMINO_ACRILICO, o.acrilico, {
        archivo: ARCHIVO,
      });
      return ponerValorJsonc(conAcrilico, CAMINO_OPACIDAD, o.opacidad, { archivo: ARCHIVO });
    };
  }

  /**
   * «Deshacer»: las dos claves vuelven a como estaban en la copia (o se quitan si no existían, y
   * con ellas `profiles.defaults` y `profiles` si quedaron vacíos y la copia no los tenía).
   */
  private calcularDeshacer(copia: string): CalcularAjeno {
    const raizCopia = leerJsonc(copia);
    if (!raizCopia) throw ilegible();
    return (actual) => {
      if (actual === null) throw ilegible();
      let texto = actual;
      for (const camino of [CAMINO_ACRILICO, CAMINO_OPACIDAD]) {
        const previo = valorEn(raizCopia, camino);
        if (previo === undefined) texto = quitarValorJsonc(texto, camino, { archivo: ARCHIVO });
        else if (typeof previo === 'boolean' || typeof previo === 'number') {
          texto = ponerValorJsonc(texto, camino, previo, { archivo: ARCHIVO });
        } else throw ilegible();
      }
      // Padres que la aplicación creó y quedaron vacíos: fuera (como en la fuente de las terminales).
      for (const padre of [CAMINO_ACRILICO.slice(0, 2), CAMINO_ACRILICO.slice(0, 1)]) {
        const ahora = leerJsonc(texto);
        if (!ahora) throw ilegible();
        const nodo = valorEn(ahora, padre);
        if (valorEn(raizCopia, padre) !== undefined) break;
        if (!objeto(nodo) || Object.keys(nodo).length > 0) break;
        texto = quitarValorJsonc(texto, padre, { archivo: ARCHIVO });
      }
      return texto;
    };
  }

  /**
   * Copia a la que vuelve «Deshacer»: la más reciente cuyas dos claves son DISTINTAS de las de
   * ahora. Así, si después se cambió la fuente (que también deja una copia, con estas claves igual),
   * Deshacer sigue devolviendo la apariencia anterior. Sin ninguna, no hay nada que deshacer.
   */
  private async copiaAnterior(ruta: string): Promise<{ nombre: string; texto: string }> {
    const actual = await leerPerfil(ruta, { raizSinEnlaces: this.d.inicio });
    if (actual === null) throw ilegible();
    const ahora = clavesDe(actual);
    if (ahora === null) throw ilegible();
    for (const c of await listarCopiasConfig(ruta)) {
      const texto = await leerPerfil(c.ruta, { raizSinEnlaces: this.d.inicio }).catch(() => null);
      if (texto === null) continue;
      const antes = clavesDe(texto);
      if (antes !== null && antes !== ahora) return { nombre: c.nombre, texto };
    }
    // Sin una copia distinta: el mismo error que si no hubiera copias.
    throw new ErrorWolf('herramientas.path_sin_respaldo', 'No hay nada que deshacer.');
  }

  async estado(): Promise<EstadoDestinoApariencia[]> {
    const salida: EstadoDestinoApariencia[] = [];
    for (const x of await this.d.destinos()) {
      if (!(DESTINOS_APARIENCIA as readonly string[]).includes(x.id)) continue;
      const id = x.id as IdDestinoApariencia;
      let estado: EstadoDestinoApariencia['estado'] = 'listo';
      let acrilico: boolean | null = null;
      let opacidad: number | null = null;
      let actual: string | null = null;
      try {
        actual = await leerPerfil(x.ruta, { raizSinEnlaces: this.d.inicio });
      } catch {
        estado = 'no-editable';
      }
      if (estado === 'listo') {
        if (actual === null) {
          estado = 'sin-archivo';
        } else {
          try {
            // Misma comprobación que la vista previa: ¿se podría editar con seguridad?
            this.calcular({ acrilico: true, opacidad: 80 })(actual);
            const raiz = leerJsonc(actual);
            if (!raiz) throw ilegible();
            const a = valorEn(raiz, CAMINO_ACRILICO);
            const op = valorEn(raiz, CAMINO_OPACIDAD);
            acrilico = typeof a === 'boolean' ? a : null;
            opacidad = opacidadValida(op) ? op : null;
          } catch {
            estado = 'no-editable';
          }
        }
      }
      const hayCarpeta =
        estado !== 'sin-archivo' ||
        (await stat(path.dirname(x.ruta)).then(
          (i) => i.isDirectory(),
          () => false,
        ));
      salida.push({
        id,
        nombre: NOMBRES[id],
        ruta: x.ruta,
        estado: hayCarpeta ? estado : 'sin-archivo',
        acrilico,
        opacidad,
        copias: (await listarCopiasConfig(x.ruta)).length,
      });
    }
    return salida;
  }

  async vista(id: unknown, opciones: unknown): Promise<VistaApariencia> {
    const x = await this.destino(id);
    const o = validarOpcionesApariencia(opciones);
    return { ...(await vistaAjena(x.ruta, this.calcular(o), this.opciones())), id: x.id };
  }

  async aplicar(
    id: unknown,
    opciones: unknown,
    huellaBase: string,
    huella: string,
    confirmado: unknown,
  ): Promise<{ respaldo: string | null; cambiado: boolean }> {
    if (confirmado !== true) throw sinConfirmar();
    const x = await this.destino(id);
    const o = validarOpcionesApariencia(opciones);
    return aplicarAjeno(
      x.ruta,
      this.calcular(o),
      { ...this.opciones(), huellaBase, huella },
      this.d.ganchos,
    );
  }

  async deshacerVista(id: unknown): Promise<VistaDeshacerApariencia> {
    const x = await this.destino(id);
    const { nombre, texto } = await this.copiaAnterior(x.ruta);
    const v = await vistaAjena(x.ruta, this.calcularDeshacer(texto), this.opciones());
    return { ...v, id: x.id, copia: nombre };
  }

  async deshacer(
    id: unknown,
    huellaBase: string,
    huella: string,
    confirmado: unknown,
  ): Promise<{ respaldo: string | null; cambiado: boolean }> {
    if (confirmado !== true) throw sinConfirmar();
    const x = await this.destino(id);
    return aplicarAjeno(
      x.ruta,
      async (actual) => this.calcularDeshacer((await this.copiaAnterior(x.ruta)).texto)(actual),
      { ...this.opciones(), huellaBase, huella },
      this.d.ganchos,
    );
  }
}
