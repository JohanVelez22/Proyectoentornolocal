import { open, writeFile } from 'node:fs/promises';
import { sistemaActual } from './sistema';

/**
 * «Mark-of-the-Web» (G5a): marca un archivo como llegado de internet (zona 3) para que Windows,
 * SmartScreen y Office lo traten con la misma cautela que una descarga del navegador. En Windows se
 * escribe el flujo alternativo `archivo:Zone.Identifier`; en otros sistemas no hay equivalente y no
 * se hace nada. El contenido es fijo: ni la dirección del enlace ni su código secreto.
 *
 * Devuelve `true` si quedó marcado, `false` si no aplica; lanza si la escritura falla (p. ej. una
 * unidad FAT o de red sin flujos alternativos): quien llama decide qué hacer.
 */
export const CONTENIDO_ZONA = '[ZoneTransfer]\r\nZoneId=3\r\n';

/** Las zonas que se propagan: 3 (internet) y 4 (sitios restringidos). */
export type ZonaOrigen = 3 | 4;

/** Lo único que se escribe: la zona. Nunca las direcciones de donde vino el archivo. */
export const contenidoZona = (zona: ZonaOrigen): string => `[ZoneTransfer]\r\nZoneId=${zona}\r\n`;

const FLUJO = ':Zone.Identifier';
/** Una marca real ocupa unas decenas de bytes; no se lee más que esto. */
const MAX_MARCA = 4096;

export async function marcarZonaInternet(
  ruta: string,
  sistema: NodeJS.Platform = sistemaActual(),
): Promise<boolean> {
  return marcarZona(ruta, 3, sistema);
}

/** Como `marcarZonaInternet`, con la zona que se diga (3 o 4). */
export async function marcarZona(
  ruta: string,
  zona: ZonaOrigen,
  sistema: NodeJS.Platform = sistemaActual(),
): Promise<boolean> {
  if (sistema !== 'win32') return false;
  await writeFile(`${ruta}${FLUJO}`, contenidoZona(zona), { encoding: 'utf8', flag: 'w' });
  return true;
}

/**
 * La zona con la que está marcado un archivo, si es de las que se propagan: 3 o 4. Sin marca, con
 * zona 0 a 2 (equipo, intranet, sitios de confianza) o fuera de Windows devuelve `null`. De la
 * marca solo se lee la zona: `ReferrerUrl` y `HostUrl` (que pueden llevar direcciones con claves)
 * no salen de aquí. Una marca que existe pero no se entiende cuenta como zona 3: ante la duda, el
 * archivo se trata como llegado de internet.
 */
export async function leerZonaOrigen(
  archivo: string,
  sistema: NodeJS.Platform = sistemaActual(),
): Promise<ZonaOrigen | null> {
  const texto = await leerMarcaBruta(archivo, sistema);
  return texto === null ? null : interpretarMarca(texto).zona;
}

/** El texto del flujo `Zone.Identifier` (solo lectura, acotado), o null si no hay. */
async function leerMarcaBruta(archivo: string, sistema: NodeJS.Platform): Promise<string | null> {
  if (sistema !== 'win32') return null;
  let bruto: Buffer;
  try {
    const m = await open(`${archivo}${FLUJO}`, 'r');
    try {
      const buf = Buffer.alloc(MAX_MARCA);
      const { bytesRead } = await m.read(buf, 0, MAX_MARCA, 0);
      bruto = buf.subarray(0, bytesRead);
    } finally {
      await m.close().catch(() => undefined);
    }
  } catch {
    // Sin flujo (lo normal), o un sistema de archivos que no los tiene: no hay marca.
    return null;
  }
  return bruto.length >= 2 && bruto[0] === 0xff && bruto[1] === 0xfe
    ? bruto.subarray(2).toString('utf16le')
    : bruto.toString('latin1');
}

/**
 * Zona y SITIO de una marca. Del `HostUrl` solo sale el nombre del servidor (`descargas.ejemplo.com`):
 * nunca la ruta, los parámetros ni un usuario o clave que pudiera llevar. `ReferrerUrl` no se lee.
 */
export function interpretarMarca(texto: string): { zona: ZonaOrigen | null; sitio: string | null } {
  const m = /^\s*ZoneId\s*=\s*(\d{1,9})\s*$/im.exec(texto);
  const n = m ? Number(m[1]) : 3;
  const zona: ZonaOrigen | null = n <= 2 ? null : n === 4 ? 4 : 3;
  let sitio: string | null = null;
  const h = /^\s*HostUrl\s*=\s*(\S{1,2048})\s*$/im.exec(texto);
  if (h) {
    try {
      const u = new URL(h[1]!);
      if (
        (u.protocol === 'https:' || u.protocol === 'http:') &&
        /^[a-z0-9.-]{1,253}$/i.test(u.hostname)
      ) {
        sitio = u.hostname.toLowerCase();
      }
    } catch {
      sitio = null;
    }
  }
  return { zona, sitio };
}

/**
 * «Revisar archivo»: si el archivo llegó de internet (zona 3 o 4) y desde qué sitio. null si no
 * tiene marca, si es del equipo o la intranet, o fuera de Windows. Solo lectura.
 */
export async function leerOrigenDescarga(
  archivo: string,
  sistema: NodeJS.Platform = sistemaActual(),
): Promise<{ zona: ZonaOrigen; sitio: string | null } | null> {
  const texto = await leerMarcaBruta(archivo, sistema);
  if (texto === null) return null;
  const r = interpretarMarca(texto);
  return r.zona === null ? null : { zona: r.zona, sitio: r.sitio };
}

/** Cómo se escribe la marca en un archivo (en las pruebas, uno de mentira). */
export type MarcadorOrigen = (ruta: string, zona: ZonaOrigen) => Promise<boolean>;

/** Qué pasó con la marca de origen al extraer un archivo comprimido que la traía. */
export interface ResumenMarcaOrigen {
  zona: ZonaOrigen;
  /** Archivos extraídos que quedaron marcados. */
  marcados: number;
  /** Archivos extraídos que quedaron SIN marca porque el destino no la admite. */
  sinMarcar: number;
  /** Texto claro cuando `sinMarcar > 0`. */
  aviso?: string;
}

/**
 * Lleva la zona del archivo comprimido a cada archivo que sale de él. Que el destino no admita
 * flujos alternativos (FAT, exFAT, muchas unidades de red) no es motivo para que la extracción
 * falle: se cuenta y se avisa en el resumen. Si el primer intento ya falla, el destino no los
 * admite para ninguno y no se insiste archivo por archivo.
 */
export class PropagadorOrigen {
  private marcados = 0;
  private sinMarcar = 0;
  private apagado = false;

  constructor(
    private readonly zona: ZonaOrigen | null,
    private readonly escribir: MarcadorOrigen = (ruta, zona) => marcarZona(ruta, zona),
  ) {}

  async marcar(ruta: string): Promise<void> {
    if (this.zona === null) return;
    if (this.apagado) {
      this.sinMarcar++;
      return;
    }
    try {
      if (await this.escribir(ruta, this.zona)) this.marcados++;
    } catch {
      this.sinMarcar++;
      if (this.marcados === 0) this.apagado = true;
    }
  }

  resumen(): ResumenMarcaOrigen | undefined {
    if (this.zona === null || this.marcados + this.sinMarcar === 0) return undefined;
    return {
      zona: this.zona,
      marcados: this.marcados,
      sinMarcar: this.sinMarcar,
      ...(this.sinMarcar > 0
        ? {
            aviso:
              'El archivo comprimido venía marcado como descargado de internet, pero la carpeta de ' +
              `destino no admite esa marca: ${this.sinMarcar} archivos extraídos quedaron sin ella ` +
              'y Windows no avisará al abrirlos.',
          }
        : {}),
    };
  }
}
