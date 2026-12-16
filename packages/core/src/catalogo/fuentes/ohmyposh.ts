import { nombreEjecutable } from '../../plataforma/sistema';
import type { VersionDisponible } from '../catalogo';
import type { FuenteVersiones } from './tipos';

/**
 * Oh My Posh (tanda F6, idea 27). Solo se ofrece el binario del release OFICIAL del proyecto en
 * GitHub (`JanDeDobbeleer/oh-my-posh`, licencia MIT), con la URL y el SHA-256 FIJADOS aquí.
 *
 * La huella sale del `checksums.txt` que el propio release publica (el mismo SHA-256 que el
 * `digest` del activo en GitHub): se leyó de esa fuente oficial y se guardó como fixture
 * (`test/fixtures/catalogo/ohmyposh-checksums.txt`); una prueba comprueba que la huella fijada
 * coincide con la de ese archivo. NUNCA se calcula descargando el binario ni se pide
 * `confirmarSinHuella`. Para subir de versión: leer el `checksums.txt` del release nuevo,
 * actualizar `VERSION_OHMYPOSH`, `SHA256_OHMYPOSH_X64` y el fixture, y correr
 * `ohmyposh-catalogo.test.ts`. Si algún día faltara la huella (`sha256: null`),
 * `Instalador.instalar` falla con `catalogo.sin_huella` ANTES de descargar nada.
 */
export const RELEASE_OHMYPOSH = 'https://github.com/JanDeDobbeleer/oh-my-posh/releases/download/';

export const VERSION_OHMYPOSH = '33.4.1';
export const ACTIVO_OHMYPOSH_X64 = nombreEjecutable('posh-windows-amd64');
/** SHA-256 de `posh-windows-amd64.exe` según el `checksums.txt` oficial de v33.4.1. */
export const SHA256_OHMYPOSH_X64 =
  '3ae87ffa0b0f0126baf3f0d176fb4e326cb6ec082b13a9cdd10d6cf8aa2f73fc';

/** Huella de `activo` en un `checksums.txt` («<sha256>  <archivo>» por línea); null si no está. */
export function huellaOficial(checksums: string, activo: string): string | null {
  for (const linea of checksums.split(/\r?\n/)) {
    const m = /^([0-9a-fA-F]{64})\s+\*?(\S+)\s*$/.exec(linea);
    if (m && m[2] === activo) return m[1]!.toLowerCase();
  }
  return null;
}

export const fuenteOhMyPosh: FuenteVersiones = {
  servicio: 'ohmyposh',
  hostsIndice: [],
  async listar(ctx) {
    if (ctx.idCatalogo !== 'win-x64') return [];
    const v: VersionDisponible = {
      servicio: 'ohmyposh',
      version: VERSION_OHMYPOSH,
      rama: VERSION_OHMYPOSH.split('.').slice(0, 2).join('.'),
      url: `${RELEASE_OHMYPOSH}v${VERSION_OHMYPOSH}/${ACTIVO_OHMYPOSH_X64}`,
      sha256: SHA256_OHMYPOSH_X64,
      huella: { algoritmo: 'sha256', valor: SHA256_OHMYPOSH_X64 },
      // Un solo .exe: se guarda con el nombre de `ejecutable`.
      formato: 'exe',
      ejecutable: nombreEjecutable('oh-my-posh'),
      soporte: 'actual',
      finSoporte: null,
      origen: 'fija',
    };
    return [v];
  },
};

/**
 * Temas oficiales (G2t): `themes.zip` del MISMO release (los 100 y pico temas `.omp.json` del
 * proyecto). La huella es la que GitHub publica para ese activo (`digest` de la API del release;
 * el `checksums.txt` no lo incluye): se guardó como fixture
 * (`test/fixtures/catalogo/ohmyposh-temas-digest.json`) y una prueba comprueba que coincide.
 * Para subir de versión hay que actualizarla junto con `VERSION_OHMYPOSH`.
 */
export const ACTIVO_TEMAS_OHMYPOSH = 'themes.zip';
export const SHA256_TEMAS_OHMYPOSH =
  '8edb510843d66238260ac57eed04bde8df1379d142e176a84adbe6b78ae8db8c';
/** Tema que confirma que el zip se extrajo bien (y el de la configuración por omisión). */
export const TEMA_CONFIRMACION_OHMYPOSH = 'jandedobbeleer.omp.json';

export const fuenteOhMyPoshTemas: FuenteVersiones = {
  servicio: 'ohmyposhtemas',
  hostsIndice: [],
  async listar(ctx) {
    if (ctx.idCatalogo !== 'win-x64') return [];
    const v: VersionDisponible = {
      servicio: 'ohmyposhtemas',
      version: VERSION_OHMYPOSH,
      rama: VERSION_OHMYPOSH.split('.').slice(0, 2).join('.'),
      url: `${RELEASE_OHMYPOSH}v${VERSION_OHMYPOSH}/${ACTIVO_TEMAS_OHMYPOSH}`,
      sha256: SHA256_TEMAS_OHMYPOSH,
      huella: { algoritmo: 'sha256', valor: SHA256_TEMAS_OHMYPOSH },
      formato: 'zip',
      ejecutable: TEMA_CONFIRMACION_OHMYPOSH,
      soporte: 'actual',
      finSoporte: null,
      origen: 'fija',
    };
    return [v];
  },
};
