import type { ProgresoHerramienta } from '../tipos';

/**
 * Lee el avance que un instalador imprime por su salida (winget, scoop, npm…): la barra de bloques
 * con su porcentaje («██████▒▒▒▒  45%»), los bytes («12.3 MB / 120 MB») y las frases que marcan la
 * fase («Downloading», «Successfully verified installer hash», «Starting package install»…). Es
 * puro: recibe trozos de texto tal como llegan (con secuencias ANSI, retornos de carro y líneas a
 * medias) y devuelve el avance cuando cambia. winget escribe en el idioma de Windows: se reconocen
 * el inglés y el español; lo que no se reconoce no rompe nada, solo deja la barra sin porcentaje
 * (indeterminada).
 */
export type AvanceHerramienta = Omit<ProgresoHerramienta, 'clave'>;

/** Secuencias CSI y OSC de la terminal (colores, cursor, título). */
// eslint-disable-next-line no-control-regex -- las secuencias de escape son precisamente lo que se quita
const ANSI = /\u001b\[[0-9;?]*[ -/]*[@-~]|\u001b\][^\u0007]*\u0007/g;
/** Barra de bloques de winget (llenos, medios y vacíos) y su porcentaje. */
const BARRA_PORCENTAJE = /[█▓▒░■□▏▎▍▌▋▊▉#=\-.]{3,}\s+(\d{1,3})\s*%/;
const SOLO_PORCENTAJE = /(?:^|\s)(\d{1,3})(?:[.,]\d+)?\s*%(?:\s|$)/;
const BYTES =
  /(\d+(?:[.,]\d+)?)\s*(B|KB|MB|GB|TB|KiB|MiB|GiB|TiB)\s*\/\s*(\d+(?:[.,]\d+)?)\s*(B|KB|MB|GB|TB|KiB|MiB|GiB|TiB)/i;

const POTENCIA: Record<string, number> = {
  b: 0,
  kb: 1,
  kib: 1,
  mb: 2,
  mib: 2,
  gb: 3,
  gib: 3,
  tb: 4,
  tib: 4,
};

/** «12.3 MB» → bytes (winget cuenta en múltiplos de 1024). */
export function aBytes(cantidad: string, unidad: string): number {
  const n = Number.parseFloat(cantidad.replace(',', '.'));
  return Math.round(n * 1024 ** (POTENCIA[unidad.toLowerCase()] ?? 0));
}

/** La fase que anuncia una línea, o null si no anuncia ninguna. */
export function faseDeLinea(linea: string): AvanceHerramienta['fase'] | null {
  if (
    /successfully verified installer hash|hash del instalador|se comprob[óo] correctamente el hash/i.test(
      linea,
    )
  ) {
    return 'verificando';
  }
  if (
    /starting package install|iniciando la instalaci[óo]n|\binstalling\b|\bextracting\b|\binstalando\b|\bextrayendo\b|added \d+ packages/i.test(
      linea,
    )
  ) {
    return 'instalando';
  }
  if (/\bdownloading\b|\bdescargando\b/i.test(linea)) return 'descargando';
  return null;
}

/** Texto sin secuencias de escape ni caracteres de control (salvo salto de línea y retorno de carro). */
export function sinAnsi(texto: string): string {
  // eslint-disable-next-line no-control-regex -- se quitan a propósito los controles de la terminal
  return texto.replace(ANSI, '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
}

export interface LectorProgreso {
  /** Alimenta con un trozo de la salida; devuelve el avance si cambió desde la última vez. */
  alimentar(trozo: string): AvanceHerramienta | null;
  /** Último avance conocido. */
  actual(): AvanceHerramienta;
}

export function crearLectorProgreso(): LectorProgreso {
  let estado: AvanceHerramienta = {
    fase: 'preparando',
    porcentaje: null,
    hecho: null,
    total: null,
  };
  let resto = '';
  const mismo = (a: AvanceHerramienta, b: AvanceHerramienta): boolean =>
    a.fase === b.fase &&
    a.porcentaje === b.porcentaje &&
    a.hecho === b.hecho &&
    a.total === b.total;

  const leerLinea = (bruta: string): void => {
    const linea = bruta.trim();
    if (!linea) return;
    const fase = faseDeLinea(linea);
    if (fase && fase !== estado.fase) {
      // Una fase nueva empieza sin las cifras de la anterior.
      estado = { fase, porcentaje: null, hecho: null, total: null };
    }
    const b = BYTES.exec(linea);
    const p = BARRA_PORCENTAJE.exec(linea) ?? (fase ? null : SOLO_PORCENTAJE.exec(linea));
    let { porcentaje, hecho, total } = estado;
    if (b) {
      hecho = aBytes(b[1]!, b[2]!);
      total = aBytes(b[3]!, b[4]!);
      if (total > 0 && hecho <= total) {
        porcentaje = Math.min(100, Math.floor((hecho / total) * 100));
      }
    }
    if (p) {
      const v = Number.parseInt(p[1]!, 10);
      if (v >= 0 && v <= 100) porcentaje = v;
    }
    // Una barra o unos bytes sin frase de fase solo pueden ser de una descarga que aún no se anunció.
    const faseFinal = (b || p) && estado.fase === 'preparando' ? 'descargando' : estado.fase;
    estado = { fase: faseFinal, porcentaje, hecho, total };
  };

  return {
    alimentar(trozo) {
      const antes = estado;
      const texto = resto + sinAnsi(trozo);
      const partes = texto.split(/\r\n|\r|\n/);
      // El último fragmento puede estar a medias: se guarda hasta que llegue su salto.
      resto = (partes.pop() ?? '').slice(-400);
      for (const l of partes) leerLinea(l);
      // winget redibuja la barra sin salto de línea: una barra o unos bytes completos cuentan ya
      // (leerlos otra vez cuando llegue el resto da el mismo resultado).
      if (BARRA_PORCENTAJE.test(resto) || BYTES.test(resto)) leerLinea(resto);
      return mismo(antes, estado) ? null : estado;
    },
    actual: () => estado,
  };
}
