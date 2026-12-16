import { stat } from 'node:fs/promises';
import path from 'node:path';
import { parse, type ParseError } from 'jsonc-parser';
import { listarCopiasConfig } from '../agentes/configArchivo';
import { FUENTES_NERD } from '../catalogo/fuentes/nerdfonts';
import { ErrorWolf } from '../errores';
import {
  aplicarAjeno,
  vistaAjena,
  type CalcularAjeno,
  type GanchosAjeno,
  type VistaAjena,
  ultimaCopiaAjena,
} from './archivoAjeno';
import { ponerValorJsonc, quitarValorJsonc } from './jsoncMinimo';
import { leerPerfil } from './perfilPowerShell';

/**
 * Fuente de las terminales (G2t): tras instalar una Nerd Font se puede poner en Windows Terminal
 * (`profiles.defaults.font.face`, estable y Preview) y en VS Code (`terminal.integrated.fontFamily`).
 * Son archivos AJENOS: vista previa con diff, huella del archivo que se vio, copia con fecha,
 * escritura atómica y «Deshacer» (devuelve SOLO la clave a como estaba en la última copia: un cambio
 * que otro programa haya hecho después en el resto del archivo se conserva). La edición es mínima (una sola clave,
 * con comentarios y formato intactos); si el JSONC no se puede editar con seguridad, no se escribe.
 * Nunca se escribe un token ni se toca otra clave. No se ejecuta nada.
 */
export const DESTINOS_FUENTE = ['wt', 'wtPreview', 'vscode'] as const;
export type IdDestinoFuente = (typeof DESTINOS_FUENTE)[number];

export const NOMBRES_DESTINO_FUENTE: Record<IdDestinoFuente, string> = {
  wt: 'Windows Terminal',
  wtPreview: 'Windows Terminal Preview',
  vscode: 'Visual Studio Code',
};

const CAMINO_WT = ['profiles', 'defaults', 'font', 'face'] as const;
const CLAVE_VSCODE = 'terminal.integrated.fontFamily';

export interface DestinoFuenteRuta {
  id: IdDestinoFuente;
  /** Ruta absoluta del `settings.json` (solo se calcula; puede no existir). */
  ruta: string;
}

export interface EstadoDestinoFuente {
  id: IdDestinoFuente;
  nombre: string;
  ruta: string;
  /** `sin-archivo`: el programa no está o nunca guardó su configuración; `no-editable`: no se puede editar con seguridad. */
  estado: 'listo' | 'sin-archivo' | 'no-editable';
  /** Primera familia configurada hoy (null si no hay). */
  fuente: string | null;
  /** Perfiles de Windows Terminal que traen su propia fuente (la de los valores predeterminados no les llega). */
  sobrescritas: number;
  /** Copias con fecha que hay junto al archivo (las que «Deshacer» puede restaurar). */
  copias: number;
}

export interface VistaFuente extends VistaAjena {
  id: IdDestinoFuente;
}

export interface VistaDeshacerFuente extends VistaFuente {
  /** Nombre de la copia a la que se vuelve. */
  copia: string;
}

export interface DepsFuenteTerminales {
  destinos: () => DestinoFuenteRuta[] | Promise<DestinoFuenteRuta[]>;
  /** Carpeta de inicio del usuario: desde ahí no se admiten enlaces en la ruta. */
  inicio: string;
  ahora?: () => Date;
  /** Solo para pruebas. */
  ganchos?: GanchosAjeno;
}

const argumentoInvalido = (campo: string): ErrorWolf =>
  new ErrorWolf('ia.argumento_invalido', `Argumento no válido: ${campo}`, { campo });

const sinConfirmar = (): ErrorWolf =>
  new ErrorWolf('herramientas.config_sin_confirmar', 'Confirme el cambio antes de continuar.');

const ARCHIVO = 'settings.json';
const BOM = String.fromCharCode(0xfeff);

function ilegible(): ErrorWolf {
  return new ErrorWolf(
    'agentes.config_ilegible',
    `No se pudo interpretar ${ARCHIVO}; no se modificó.`,
    { archivo: ARCHIVO, motivo: 'invalido' },
  );
}

const objeto = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === 'object' && !Array.isArray(v);

function leerJsonc(texto: string): Record<string, unknown> | null {
  const errores: ParseError[] = [];
  const v: unknown = parse(texto.startsWith(BOM) ? texto.slice(1) : texto, errores, {
    allowTrailingComma: true,
  });
  return errores.length === 0 && objeto(v) ? v : null;
}

/** Primera familia de una lista CSS de VS Code (`'Fira Code', monospace`). */
const primeraFamilia = (valor: string): string =>
  (valor.split(',')[0] ?? '').trim().replace(/^['"]|['"]$/g, '');

function fuenteWt(raiz: Record<string, unknown>): { fuente: string | null; sobrescritas: number } {
  const perfiles = raiz.profiles;
  const deLista = (p: unknown): string | null => {
    if (!objeto(p)) return null;
    if (objeto(p.font) && typeof p.font.face === 'string') return p.font.face;
    return typeof p.fontFace === 'string' ? p.fontFace : null;
  };
  const lista = Array.isArray(perfiles)
    ? perfiles
    : objeto(perfiles) && Array.isArray(perfiles.list)
      ? perfiles.list
      : [];
  const defaults = objeto(perfiles) ? perfiles.defaults : undefined;
  return {
    fuente: deLista(defaults),
    sobrescritas: lista.filter((p) => deLista(p) !== null).length,
  };
}

export class FuenteTerminales {
  constructor(private readonly d: DepsFuenteTerminales) {}

  private async destino(id: unknown): Promise<DestinoFuenteRuta> {
    const x = (await this.d.destinos()).find(
      (y) => (DESTINOS_FUENTE as readonly unknown[]).includes(id) && y.id === id,
    );
    if (!x) throw argumentoInvalido('destino');
    return x;
  }

  private familia(f: unknown): string {
    if (typeof f !== 'string' || !FUENTES_NERD.some((x) => x.familia === f)) {
      throw argumentoInvalido('fuente');
    }
    return f;
  }

  private opciones() {
    return {
      raizSinEnlaces: this.d.inicio,
      ...(this.d.ahora ? { ahora: this.d.ahora() } : {}),
    };
  }

  /** Cómo queda el `settings.json` con esa familia (una sola clave; lo demás igual). */
  private calcular(id: IdDestinoFuente, familia: string): CalcularAjeno {
    return (actual) => {
      if (id !== 'vscode') {
        // Windows Terminal crea su archivo al abrirse: sin él, el programa no está o nunca arrancó.
        if (actual === null) throw ilegible();
        return ponerValorJsonc(actual, CAMINO_WT, familia, { archivo: ARCHIVO });
      }
      let previo: string | null = null;
      if (actual !== null && actual.trim() !== '') {
        const raiz = leerJsonc(actual);
        if (!raiz) throw ilegible();
        if (Object.prototype.hasOwnProperty.call(raiz, CLAVE_VSCODE)) {
          const v = raiz[CLAVE_VSCODE];
          if (typeof v !== 'string') throw ilegible();
          previo = v;
        }
      }
      // La nuestra va primero y lo que hubiera queda de respaldo (si Nerd Font no estuviera, no se pierde nada).
      const nuevo =
        previo === null || previo.trim() === ''
          ? `'${familia}'`
          : primeraFamilia(previo) === familia
            ? previo
            : `'${familia}', ${previo.trim()}`;
      return ponerValorJsonc(actual, [CLAVE_VSCODE], nuevo, { archivo: ARCHIVO });
    };
  }

  /** Valor de `camino` en la copia (null si no existía); lo que no sea un texto no se toca. */
  private valorEn(copia: string, camino: readonly string[]): string | null {
    const raiz = leerJsonc(copia);
    if (!raiz) throw ilegible();
    let nodo: unknown = raiz;
    for (const clave of camino) {
      if (!objeto(nodo) || !Object.prototype.hasOwnProperty.call(nodo, clave)) return null;
      nodo = nodo[clave];
    }
    if (typeof nodo !== 'string') throw ilegible();
    return nodo;
  }

  /**
   * «Deshacer»: solo la clave. Con el valor que tenía en la copia, se vuelve a poner; si no existía,
   * se quita (y las carpetas de claves que quedaron vacías por ello). El resto del archivo, tal
   * como esté ahora.
   */
  private calcularDeshacer(id: IdDestinoFuente, copia: string): CalcularAjeno {
    const camino: readonly string[] = id === 'vscode' ? [CLAVE_VSCODE] : CAMINO_WT;
    const previo = this.valorEn(copia, camino);
    return (actual) => {
      if (actual === null || actual.trim() === '') {
        if (id !== 'vscode') throw ilegible();
        return previo === null ? '' : ponerValorJsonc(actual, camino, previo, { archivo: ARCHIVO });
      }
      if (previo !== null) return ponerValorJsonc(actual, camino, previo, { archivo: ARCHIVO });
      let texto = quitarValorJsonc(actual, camino, { archivo: ARCHIVO });
      for (let n = camino.length - 1; n >= 1; n--) {
        const padre = camino.slice(0, n);
        let hay: unknown = leerJsonc(texto);
        for (const clave of padre) hay = objeto(hay) ? hay[clave] : undefined;
        const existiaAntes = ((): boolean => {
          let o: unknown = leerJsonc(copia);
          for (const clave of padre) o = objeto(o) ? o[clave] : undefined;
          return o !== undefined;
        })();
        if (existiaAntes || !objeto(hay) || Object.keys(hay).length > 0) break;
        texto = quitarValorJsonc(texto, padre, { archivo: ARCHIVO });
      }
      return texto;
    };
  }

  async estado(): Promise<EstadoDestinoFuente[]> {
    const salida: EstadoDestinoFuente[] = [];
    for (const { id, ruta } of await this.d.destinos()) {
      let actual: string | null;
      let estado: EstadoDestinoFuente['estado'] = 'listo';
      try {
        actual = await leerPerfil(ruta, { raizSinEnlaces: this.d.inicio });
      } catch {
        actual = null;
        estado = 'no-editable';
      }
      let fuente: string | null = null;
      let sobrescritas = 0;
      if (estado === 'listo') {
        if (actual === null) {
          const hayCarpeta = await stat(path.dirname(ruta)).then(
            (i) => i.isDirectory(),
            () => false,
          );
          estado = id === 'vscode' && hayCarpeta ? 'listo' : 'sin-archivo';
        } else {
          const raiz = leerJsonc(actual);
          try {
            // Misma comprobación que la vista previa: ¿se podría editar con seguridad?
            this.calcular(id, FUENTES_NERD[0]!.familia)(actual);
            if (!raiz) throw ilegible();
            if (id === 'vscode') {
              const v = raiz[CLAVE_VSCODE];
              fuente = typeof v === 'string' && v.trim() !== '' ? primeraFamilia(v) : null;
            } else {
              ({ fuente, sobrescritas } = fuenteWt(raiz));
            }
          } catch {
            estado = 'no-editable';
          }
        }
      }
      salida.push({
        id,
        nombre: NOMBRES_DESTINO_FUENTE[id],
        ruta,
        estado,
        fuente,
        sobrescritas,
        copias: (await listarCopiasConfig(ruta)).length,
      });
    }
    return salida;
  }

  /** Lo que se escribiría (no escribe nada). */
  async vista(id: unknown, familia: unknown): Promise<VistaFuente> {
    const x = await this.destino(id);
    const v = await vistaAjena(x.ruta, this.calcular(x.id, this.familia(familia)), this.opciones());
    return { ...v, id: x.id };
  }

  /** Escribe EXACTAMENTE lo que mostró la vista previa. */
  async aplicar(
    id: unknown,
    familia: unknown,
    huellaBase: string,
    huella: string,
    confirmado: unknown,
  ): Promise<{ respaldo: string | null; cambiado: boolean }> {
    if (confirmado !== true) throw sinConfirmar();
    const x = await this.destino(id);
    return aplicarAjeno(
      x.ruta,
      this.calcular(x.id, this.familia(familia)),
      { ...this.opciones(), huellaBase, huella },
      this.d.ganchos,
    );
  }

  /**
   * Copia a la que vuelve «Deshacer»: la más reciente cuya fuente es DISTINTA de la de ahora. Otra
   * herramienta (Apariencia de la terminal) deja copias del mismo archivo que ya traen la fuente
   * nueva: con la última a secas, Deshacer no cambiaba nada. Sin ninguna distinta, la última.
   */
  private async copiaAnterior(x: {
    id: IdDestinoFuente;
    ruta: string;
  }): Promise<{ nombre: string; texto: string }> {
    const ultima = await ultimaCopiaAjena(x.ruta, this.opciones());
    const camino: readonly string[] = x.id === 'vscode' ? [CLAVE_VSCODE] : CAMINO_WT;
    const valor = (texto: string | null): string | null | undefined => {
      if (texto === null || texto.trim() === '') return null;
      try {
        return this.valorEn(texto, camino);
      } catch {
        return undefined;
      }
    };
    const leer = (ruta: string): Promise<string | null> =>
      leerPerfil(ruta, { raizSinEnlaces: this.d.inicio }).catch(() => null);
    const ahora = valor(await leer(x.ruta));
    if (ahora === undefined) return ultima;
    for (const c of await listarCopiasConfig(x.ruta)) {
      const texto = await leer(c.ruta);
      if (texto === null) continue;
      const antes = valor(texto);
      if (antes !== undefined && antes !== ahora) return { nombre: c.nombre, texto };
    }
    return ultima;
  }

  async deshacerVista(id: unknown): Promise<VistaDeshacerFuente> {
    const x = await this.destino(id);
    const { nombre, texto } = await this.copiaAnterior(x);
    const v = await vistaAjena(x.ruta, this.calcularDeshacer(x.id, texto), this.opciones());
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
      async (actual) => this.calcularDeshacer(x.id, (await this.copiaAnterior(x)).texto)(actual),
      { ...this.opciones(), huellaBase, huella },
      this.d.ganchos,
    );
  }
}
