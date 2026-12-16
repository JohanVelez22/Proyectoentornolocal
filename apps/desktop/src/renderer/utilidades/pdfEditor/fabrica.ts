import type { Caja } from './geometria';
import { idNuevo } from './paginas';
import type { Anotacion, AnotacionImagen, Giro, Herramienta, IdSello } from './tipos';
import { SELLOS } from './tipos';

/** Valores con los que se crean las anotaciones nuevas (los cambia la barra de propiedades). */
export interface Perfil {
  color: string;
  relleno: string | null;
  grosor: number;
  tamano: number;
  negrita: boolean;
  sello: IdSello;
  /** Textos de los sellos en el idioma activo y la fecha ya formateada. */
  textoSello: (id: IdSello) => string;
}

export const PERFIL_INICIAL: Pick<
  Perfil,
  'color' | 'relleno' | 'grosor' | 'tamano' | 'negrita' | 'sello'
> = {
  color: '#d92d20',
  relleno: null,
  grosor: 2,
  tamano: 14,
  negrita: false,
  sello: 'aprobado',
};

export const COLOR_NOTA = '#fff4a3';
export const COLOR_RESALTADO = '#fdb022';

/** Tamaño inicial de lo que se coloca con un clic (puntos). */
export const TAMANOS_INICIALES = {
  texto: { ancho: 180, alto: 24 },
  nota: { ancho: 150, alto: 90 },
  sello: { ancho: 150, alto: 44 },
  caja: { ancho: 120, alto: 60 },
} as const;

/** Anotación de una de las herramientas de arrastrar (resaltar, forma, línea, flecha) o de clic. */
export function crearAnotacion(
  herramienta: Herramienta,
  pagina: string,
  caja: Caja,
  perfil: Perfil,
  extra: { invX?: boolean; invY?: boolean } = {},
): Anotacion | null {
  const base = { id: idNuevo('a'), pagina, ...caja };
  switch (herramienta) {
    case 'texto':
      return {
        ...base,
        tipo: 'texto',
        texto: '',
        tamano: perfil.tamano,
        color: perfil.color,
        negrita: perfil.negrita,
      };
    case 'nota':
      return { ...base, tipo: 'nota', texto: '', color: COLOR_NOTA };
    case 'sello': {
      const s = SELLOS.find((x) => x.id === perfil.sello) ?? SELLOS[0];
      return { ...base, tipo: 'sello', texto: perfil.textoSello(s.id), color: s.color };
    }
    case 'resaltar':
      return {
        ...base,
        tipo: 'resaltado',
        color: perfil.color === PERFIL_INICIAL.color ? COLOR_RESALTADO : perfil.color,
      };
    case 'rectangulo':
    case 'elipse':
      return {
        ...base,
        tipo: herramienta,
        color: perfil.color,
        relleno: perfil.relleno,
        grosor: perfil.grosor,
      };
    case 'linea':
    case 'flecha':
      return {
        ...base,
        tipo: herramienta,
        color: perfil.color,
        grosor: perfil.grosor,
        invX: extra.invX === true,
        invY: extra.invY === true,
      };
    default:
      return null;
  }
}

/** Una imagen o una firma ya preparada, colocada en `x`, `y`. */
export function crearImagen(
  tipo: 'imagen' | 'firma',
  pagina: string,
  x: number,
  y: number,
  img: { datos: Uint8Array; formato: 'png' | 'jpg'; url: string },
  ancho: number,
  alto: number,
  rotacion: Giro = 0,
): AnotacionImagen {
  return {
    id: idNuevo('a'),
    pagina,
    tipo,
    x,
    y,
    ancho,
    alto,
    datos: img.datos,
    formato: img.formato,
    url: img.url,
    ...(rotacion === 0 ? {} : { rotacion }),
  };
}

/** Alto (puntos) que necesita un texto de `lineas` líneas con ese tamaño de letra. */
export function altoDeTexto(lineas: number, tamano: number): number {
  return Math.max(tamano * 1.5, lineas * tamano * 1.25 + 6);
}

/** Fecha de hoy para el sello «Fecha», en el formato local de la persona. */
export function fechaDeSello(idioma: string, ahora: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat(idioma, { dateStyle: 'medium' }).format(ahora);
  } catch {
    return ahora.toISOString().slice(0, 10);
  }
}
