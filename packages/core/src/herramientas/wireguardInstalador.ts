/**
 * Instalador VERIFICADO de WireGuard para Windows (ronda 1.0.2). WireGuard no se instala desde la
 * app hoy: solo se abre su web. Aquí se baja el MSI oficial con la versión FIJADA y se instala tras
 * DOS barreras, repetidas dentro del script elevado (ver `plataforma/wireguardWin.ts`):
 *  - barrera 1: el SHA-256 del archivo coincide EXACTAMENTE con el fijado (el pin va como literal
 *    desde aquí, nunca desde el renderer);
 *  - barrera 2: la firma Authenticode es válida y EXACTAMENTE de «WireGuard LLC», con la raíz de la
 *    cadena en `LocalMachine\Root`.
 * Las dos se comprueban primero sin elevar (filtro rápido) y OTRA VEZ dentro del UAC con el archivo
 * bloqueado contra escritura, para que nadie pueda cambiarlo entre la comprobación y `msiexec`
 * (TOCTOU: el MSI vive en la carpeta de datos, que la persona puede escribir). Sin la confirmación
 * nativa, FALLA CERRADO. El MSI temporal se borra pase lo que pase.
 *
 * El pin se verificó contra `download.wireguard.com/windows-client/`: la versión más alta publicada
 * es 1.1.1 (amd64, arm64 y x86); se calculó el SHA-256 del archivo oficial TRAS comprobar su firma.
 * Windows 11 es solo de 64 bits, así que no se incluye x86.
 */
import { createHash } from 'node:crypto';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { leerAcotadoBytes, pedirConSaltos } from '../catalogo/red';
import { ErrorWolf } from '../errores';
import { arquitecturaWindows } from '../plataforma/msiElevadoWin';
import { protegerCarpetaPrivada } from '../plataforma/protegerCarpeta';
import type { ResultadoEscritura } from '../plataforma/tipos';
import type { Rutas } from '../rutas';

/** Un MSI fijado: nombre del archivo oficial y su SHA-256 (minúsculas). */
export interface PinMsiWireguard {
  archivo: string;
  sha256: string;
}

/** Versión FIJADA del cliente de WireGuard para Windows. */
export const VERSION_WIREGUARD = '1.1.1';

/** Único host de descarga permitido (y de cualquier redirección). */
const HOST_WIREGUARD = 'download.wireguard.com';

/** Tope de la descarga: el MSI oficial pesa ~3 MB; 50 MB deja margen sin abrir la puerta. */
const MAX_MSI = 50 * 1024 * 1024;

/** MSI oficial por arquitectura, con su SHA-256 fijado (minúsculas). x86 queda fuera (Win 11 = 64 bits). */
export const PIN_WIREGUARD = {
  x64: {
    archivo: `wireguard-amd64-${VERSION_WIREGUARD}.msi`,
    sha256: '7bfed60ad61b785c914b38b61555a975488e1d3ec472dbfb2fcdf498fca75242',
  },
  arm64: {
    archivo: `wireguard-arm64-${VERSION_WIREGUARD}.msi`,
    sha256: '8336335c738d4aff040fa9d11b752da65a80b6f41d3262d6ba5e82f97ebd1bd4',
  },
} as const;

export type ArquitecturaWireguard = keyof typeof PIN_WIREGUARD;

/** Datos del diálogo nativo que confirma la instalación antes del UAC. */
export interface DatosConfirmarInstalarWg {
  version: string;
  arquitectura: ArquitecturaWireguard;
}

export interface DepsInstaladorWireguard {
  rutas: Rutas;
  /** Arquitectura del equipo (por defecto la real; en pruebas se inyecta). */
  arquitectura?: () => 'x64' | 'arm64' | 'x86';
  /** MSI fijados por arquitectura (por defecto los oficiales; en pruebas se inyectan dobles). */
  pines?: Record<ArquitecturaWireguard, PinMsiWireguard>;
  /** `fetch` con el que se baja el MSI (por defecto el global; en pruebas, un doble sin red). */
  fetchImpl?: typeof fetch;
  /** Crea y restringe por ACL la carpeta del instalador (en pruebas, un doble que no toca el disco). */
  asegurarDir?: (dir: string) => Promise<void>;
  /** Escribe el MSI bajado (por defecto `writeFile`). */
  escribir?: (ruta: string, datos: Uint8Array) => Promise<void>;
  /** Borra el MSI temporal (por defecto `rm`); se llama siempre, pase lo que pase. */
  borrar?: (ruta: string) => Promise<void>;
  /** Filtro rápido SIN elevar de la firma del MSI (la capa Plataforma); opcional. */
  verificarFirma?: (ruta: string) => Promise<boolean>;
  /** Instalación ELEVADA (un UAC) que repite las dos barreras con el archivo bloqueado. */
  instalarElevado?: (ruta: string, sha256: string, log: string) => Promise<ResultadoEscritura>;
  /** `true` si el programa WireGuard ya está en Program Files (para enseñar u ocultar el botón). */
  programaInstaladoPlataforma?: () => Promise<boolean>;
}

/** Solo https y exactamente el host oficial (cada salto de redirección se vuelve a comprobar). */
function httpsMismoHost(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && u.hostname === HOST_WIREGUARD;
  } catch {
    return false;
  }
}

export class InstaladorWireguard {
  private readonly rutas: Rutas;
  private readonly arquitectura: () => 'x64' | 'arm64' | 'x86';
  private readonly pines: Record<ArquitecturaWireguard, PinMsiWireguard>;
  private readonly fetchImpl: typeof fetch;
  private readonly asegurarDir: (dir: string) => Promise<void>;
  private readonly escribir: (ruta: string, datos: Uint8Array) => Promise<void>;
  private readonly borrar: (ruta: string) => Promise<void>;
  private readonly verificarFirma?: (ruta: string) => Promise<boolean>;
  private readonly instalarElevado?: (
    ruta: string,
    sha256: string,
    log: string,
  ) => Promise<ResultadoEscritura>;
  private readonly programaInstaladoPlataforma?: () => Promise<boolean>;

  /**
   * Confirmación NATIVA (proceso principal): defensa en profundidad para que un renderer
   * comprometido no dispare una instalación elevada por el IPC. Sin ella, instalar FALLA CERRADO.
   */
  private confirmarFn?: (d: DatosConfirmarInstalarWg) => Promise<boolean>;

  constructor(d: DepsInstaladorWireguard) {
    this.rutas = d.rutas;
    this.arquitectura = d.arquitectura ?? arquitecturaWindows;
    this.pines = d.pines ?? PIN_WIREGUARD;
    this.fetchImpl = d.fetchImpl ?? fetch;
    this.asegurarDir =
      d.asegurarDir ??
      (async (dir) => {
        await mkdir(dir, { recursive: true });
        await protegerCarpetaPrivada(dir);
      });
    this.escribir = d.escribir ?? ((ruta, datos) => writeFile(ruta, datos));
    this.borrar = d.borrar ?? ((ruta) => rm(ruta, { force: true }));
    this.verificarFirma = d.verificarFirma;
    this.instalarElevado = d.instalarElevado;
    this.programaInstaladoPlataforma = d.programaInstaladoPlataforma;
  }

  /** La capa de escritorio pone aquí el diálogo nativo que confirma la instalación antes del UAC. */
  fijarConfirmador(fn: (d: DatosConfirmarInstalarWg) => Promise<boolean>): void {
    this.confirmarFn = fn;
  }

  /** `true` si el programa WireGuard ya está instalado (para enseñar u ocultar el acceso). */
  async programaInstalado(): Promise<boolean> {
    if (!this.programaInstaladoPlataforma) return false;
    return this.programaInstaladoPlataforma();
  }

  /** Arquitectura y pin del equipo, o `null` si no hay pin (p. ej. x86). */
  private pin(): { arquitectura: ArquitecturaWireguard; archivo: string; sha256: string } | null {
    const a = this.arquitectura();
    if (a === 'arm64') return { arquitectura: 'arm64', ...this.pines.arm64 };
    if (a === 'x64') return { arquitectura: 'x64', ...this.pines.x64 };
    return null;
  }

  /**
   * Baja el MSI oficial (https solo a `download.wireguard.com`, con tope de tamaño), comprueba el
   * SHA-256 de los bytes (barrera 1 rápida), lo escribe en la carpeta de datos, pasa el filtro de
   * firma (barrera 2 rápida) y lo instala ELEVADO (un UAC) repitiendo las dos barreras con el archivo
   * bloqueado. Borra el temporal pase lo que pase. Sin confirmación nativa, no toca nada.
   */
  async instalar(): Promise<ResultadoEscritura> {
    if (!this.instalarElevado) {
      return {
        ok: false,
        motivo: 'error',
        detalle: 'La instalación de WireGuard solo está disponible en Windows.',
      };
    }
    const pin = this.pin();
    if (!pin) {
      throw new ErrorWolf(
        'wireguard.arch_no_soportada',
        'No hay un instalador fijado para la arquitectura de este equipo.',
      );
    }
    // Falla cerrado: sin diálogo nativo no se instala.
    if (!this.confirmarFn) {
      return { ok: false, motivo: 'denegado', detalle: 'Falta la confirmación de instalación.' };
    }
    const permitido = await this.confirmarFn({
      version: VERSION_WIREGUARD,
      arquitectura: pin.arquitectura,
    });
    if (!permitido) return { ok: false, motivo: 'cancelado' };

    // Descarga acotada, solo https al host oficial (cada redirección se vuelve a comprobar).
    const url = `https://${HOST_WIREGUARD}/windows-client/${pin.archivo}`;
    let bytes: Uint8Array;
    try {
      const res = await pedirConSaltos(this.fetchImpl, url, {}, httpsMismoHost);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      bytes = await leerAcotadoBytes(res, MAX_MSI);
    } catch (e) {
      if (e instanceof ErrorWolf) throw e;
      throw new ErrorWolf(
        'wireguard.descarga_fallida',
        'No se pudo descargar el instalador de WireGuard.',
      );
    }

    // Barrera 1 (rápida): SHA-256 de los bytes = el pin.
    const huella = createHash('sha256').update(bytes).digest('hex');
    if (huella !== pin.sha256) {
      throw new ErrorWolf(
        'wireguard.instalador_sha',
        'El instalador descargado no coincide con la huella fijada.',
      );
    }

    const dir = this.rutas.wireguardInstaladorDir();
    await this.asegurarDir(dir);
    const ruta = this.rutas.wireguardInstaladorMsi(pin.archivo);
    const log = this.rutas.wireguardInstaladorLog();
    await this.escribir(ruta, bytes);
    try {
      // Barrera 2 (rápida): firma Authenticode de «WireGuard LLC».
      if (this.verificarFirma && !(await this.verificarFirma(ruta))) {
        throw new ErrorWolf(
          'wireguard.instalador_firma',
          'La firma del instalador descargado no es válida.',
        );
      }
      // Instalación elevada: repite AMBAS barreras con el archivo bloqueado (TOCTOU).
      return await this.instalarElevado(ruta, pin.sha256, log);
    } finally {
      await this.borrar(ruta).catch(() => undefined);
    }
  }
}
