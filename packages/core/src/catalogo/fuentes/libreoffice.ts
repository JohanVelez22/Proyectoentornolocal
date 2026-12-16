import { nombreEjecutable } from '../../plataforma/sistema';
import type { VersionDisponible } from '../catalogo';
import type { FuenteVersiones } from './tipos';

/**
 * LibreOffice (motor OPCIONAL del conversor, G1d): convierte lo que WolfCore Dev no hace solo
 * (xlsx → pdf/ods/html, docx → pdf/odt, pptx → pdf, pdf → docx…). Solo se ofrece el MSI de la
 * versión estable de Windows x64 que publica The Document Foundation en su servidor de descargas,
 * con la URL y el SHA-256 FIJADOS aquí. Nada se descarga si el usuario no lo pide.
 *
 * La huella sale del archivo `.sha256` que TDF publica junto al MSI: se leyó de esa fuente oficial
 * y se guardó como fixture (`test/fixtures/catalogo/libreoffice-26.8.3.1.msi.sha256`); una prueba
 * comprueba que la fijada coincide. NUNCA se calcula descargando ni se pide `confirmarSinHuella`:
 * si faltara la huella (`sha256: null`), `Instalador.instalar` falla con `catalogo.sin_huella` ANTES
 * de descargar nada. Para subir de versión: leer el `.sha256` nuevo, actualizar `VERSION_LIBREOFFICE`,
 * `SHA256_LIBREOFFICE_X64` y el fixture, y correr `libreoffice-catalogo.test.ts`.
 *
 * El servidor de TDF redirige a espejos de otros hosts: `espejos: true` lo permite solo con huella
 * fuerte y hacia nombres de host públicos (ver `urlEspejoPermitida`). El MSI no se instala: se
 * extrae con `msiexec /a` (instalación administrativa, sin tocar el sistema ni pedir permisos).
 */
export const RELEASE_LIBREOFFICE =
  'https://downloadarchive.documentfoundation.org/libreoffice/old/';
export const VERSION_LIBREOFFICE = '26.8.3.1';
export const ARCHIVO_LIBREOFFICE_X64 = `LibreOffice_${VERSION_LIBREOFFICE}_Win_x86-64.msi`;
/** SHA-256 de ese MSI según el `.sha256` oficial de TDF. */
export const SHA256_LIBREOFFICE_X64 =
  '0e6918c273eabbdbbd800ee0dacbbf130a14c13c2e4cec861b06dd59e015bf94';
/** Tamaño del MSI (lo que se descarga), para avisar antes. */
export const BYTES_LIBREOFFICE_X64 = 376_311_808;

/** Huella de `archivo` en un `.sha256` («<sha256>  <archivo>»); null si no está. */
export function huellaOficialLibreOffice(texto: string, archivo: string): string | null {
  for (const linea of texto.split(/\r?\n/)) {
    const m = /^([0-9a-fA-F]{64})\s+\*?(\S+)\s*$/.exec(linea);
    if (m && m[2] === archivo) return m[1]!.toLowerCase();
  }
  return null;
}

export const fuenteLibreOffice: FuenteVersiones = {
  servicio: 'libreoffice',
  hostsIndice: [],
  async listar(ctx) {
    if (ctx.idCatalogo !== 'win-x64') return [];
    const v: VersionDisponible = {
      servicio: 'libreoffice',
      version: VERSION_LIBREOFFICE,
      rama: VERSION_LIBREOFFICE.split('.').slice(0, 2).join('.'),
      url: `${RELEASE_LIBREOFFICE}${VERSION_LIBREOFFICE}/win/x86_64/${ARCHIVO_LIBREOFFICE_X64}`,
      sha256: SHA256_LIBREOFFICE_X64,
      huella: { algoritmo: 'sha256', valor: SHA256_LIBREOFFICE_X64 },
      formato: 'msi',
      ejecutable: `program/${nombreEjecutable('soffice')}`,
      soporte: 'actual',
      finSoporte: null,
      origen: 'fija',
      espejos: true,
      bytes: BYTES_LIBREOFFICE_X64,
    };
    return [v];
  },
};
