/**
 * Archivos «solo en la nube» de OneDrive (y otros proveedores de archivos a petición de Windows):
 * marcadores que se descargan al leerlos. Una copia de seguridad no debe descargarlos en silencio
 * ni excluirlos sin decirlo: se detectan por sus atributos y se cuentan aparte.
 *
 * Solo se LEEN los atributos (`GetFileAttributesW` por FFI con koffi): leer los atributos no
 * descarga el archivo.
 */
export const FILE_ATTRIBUTE_OFFLINE = 0x1000;
export const FILE_ATTRIBUTE_RECALL_ON_OPEN = 0x40000;
export const FILE_ATTRIBUTE_RECALL_ON_DATA_ACCESS = 0x400000;
const INVALIDO = 0xffffffff;

/** ¿Estos atributos son de un marcador cuyo contenido sigue en la nube? */
export function esSoloNube(atributos: number): boolean {
  if (!Number.isInteger(atributos) || atributos < 0 || atributos >>> 0 === INVALIDO) return false;
  return (
    (atributos &
      (FILE_ATTRIBUTE_OFFLINE |
        FILE_ATTRIBUTE_RECALL_ON_OPEN |
        FILE_ATTRIBUTE_RECALL_ON_DATA_ACCESS)) !==
    0
  );
}

/** Detector con kernel32 por koffi; null si koffi o la librería no cargan. */
export async function crearDetectorSoloNubeWin(): Promise<((ruta: string) => boolean) | null> {
  try {
    const mod = (await import('koffi')) as unknown as { default?: unknown };
    const koffi = (mod.default ?? mod) as {
      load(n: string): { func(firma: string): (...a: unknown[]) => unknown };
    };
    const k = koffi.load('kernel32.dll');
    const GetFileAttributesW = k.func(
      'uint32 __stdcall GetFileAttributesW(const char16_t *ruta)',
    ) as (ruta: string) => number;
    return (ruta) => {
      try {
        return esSoloNube(GetFileAttributesW(ruta));
      } catch {
        return false;
      }
    };
  } catch {
    return null;
  }
}
