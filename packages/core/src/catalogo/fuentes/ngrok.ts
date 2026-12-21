import type { IdCatalogo } from '../../plataforma/tipos';
import { nombreEjecutable } from '../../plataforma/sistema';
import type { VersionDisponible } from '../catalogo';
import { compararVersionesDesc } from '../comun';
import { IndiceMalformado, leerIndice, ramaMayorMenor, type FuenteVersiones } from './tipos';

/**
 * Archivo oficial de descargas de ngrok v3 (canal estable). La FAQ de ngrok lo cita como el lugar
 * donde se publica el SHA-256 de cada versión: «The release archive publishes a SHA256 hash for
 * every release» (https://ngrok.com/docs/faq/). Es un HTML de unos 2,6 MB: cada versión lleva un
 * enlace `bin.equinox.io/a/<id>/ngrok-v3-<versión>-windows-amd64.zip` y, a continuación, un
 * `<input readonly value="<sha256>">`. No hay un índice JSON ni un archivo de sumas.
 */
export const INDICE_NGROK = 'https://dl.equinox.io/ngrok/ngrok-v3/stable/archive';
/** Versiones que se ofrecen (las más nuevas del canal estable). */
const MAX_VERSIONES = 5;
/** El archivo pesa ~2,6 MB: se admite el doble. */
const MAX_BYTES = 5 * 1024 * 1024;

/** Cada versión y plataforma va en su propio bloque `<div class="link">…</div>`. */
const BLOQUE = '<div class="link">';
/** `https://bin.equinox.io/a/<id>/ngrok-v3-3.39.13-windows-amd64.zip`, la versión sale del nombre. */
const ENLACE = (sufijo: string): RegExp =>
  new RegExp(
    `href="(https://bin\\.equinox\\.io/a/[A-Za-z0-9]{1,40}/ngrok-v3-(\\d{1,3}\\.\\d{1,3}\\.\\d{1,3})-${sufijo.replaceAll('.', '\\.')})"`,
  );
/** Final del nombre del archivo de cada sistema. */
const SUFIJO: Partial<Record<IdCatalogo, string>> = {
  'win-x64': 'windows-amd64.zip',
  'linux-x64': 'linux-amd64.tar.gz',
  'linux-arm64': 'linux-arm64.tar.gz',
  'mac-x64': 'darwin-amd64.zip',
  'mac-arm64': 'darwin-arm64.zip',
};
/** El SHA-256 del bloque: el `<input readonly value="…">` de ese mismo bloque. */
const SUMA = /<input[^>]*\bvalue="([0-9a-f]{64})"/;

/**
 * Lo que dice el archivo para Windows x64: versión, URL y SHA-256, de la más nueva a la más vieja.
 * Se trocea por bloque: si un bloque de Windows x64 no trae SU suma (no se la presta el del
 * vecino), el índice entero se descarta.
 */
export function interpretarArchivoNgrok(
  html: string,
  id: IdCatalogo = 'win-x64',
): VersionDisponible[] {
  const vistas = new Map<string, VersionDisponible>();
  const sufijo = SUFIJO[id];
  if (!sufijo) return [];
  const enlace = ENLACE(sufijo);
  for (const crudo of html.split(BLOQUE).slice(1)) {
    // El bloque termina donde empieza el encabezado de la versión siguiente.
    const bloque = crudo.split('<h2')[0]!;
    const e = enlace.exec(bloque);
    if (!e) continue;
    const [, url, version] = e as unknown as [string, string, string];
    const suma = SUMA.exec(bloque)?.[1];
    if (!suma) throw new IndiceMalformado(`ngrok ${version} sin SHA-256 en su bloque`);
    const previa = vistas.get(version);
    if (previa) {
      // La misma versión no puede traer dos sumas distintas: delata un archivo manipulado.
      if (previa.sha256 !== suma) throw new IndiceMalformado(`ngrok ${version} con dos sumas`);
      continue;
    }
    vistas.set(version, {
      servicio: 'ngrok',
      version,
      ...(ramaMayorMenor(version) ? { rama: ramaMayorMenor(version)! } : {}),
      url,
      sha256: suma,
      huella: { algoritmo: 'sha256', valor: suma },
      formato: sufijo.endsWith('.zip') ? 'zip' : 'tgz',
      ejecutable: nombreEjecutable('ngrok'),
      soporte: 'actual',
      finSoporte: null,
      origen: 'vivo',
    });
  }
  if (vistas.size === 0) throw new IndiceMalformado('El archivo de ngrok no trae ninguna versión');
  return [...vistas.values()]
    .sort((a, b) => compararVersionesDesc(a.version, b.version))
    .slice(0, MAX_VERSIONES);
}

/** ngrok: versión estable, descarga oficial de Equinox y el SHA-256 de su archivo de descargas. */
export const fuenteNgrok: FuenteVersiones = {
  servicio: 'ngrok',
  hostsIndice: ['dl.equinox.io'],
  async listar(ctx) {
    if (!SUFIJO[ctx.idCatalogo]) return [];
    return interpretarArchivoNgrok(
      await leerIndice(ctx, INDICE_NGROK, { maxBytes: MAX_BYTES }),
      ctx.idCatalogo,
    );
  },
};
