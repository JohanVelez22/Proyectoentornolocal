import type { VersionDisponible } from '../catalogo';
import type { FuenteVersiones } from './tipos';

/**
 * Nerd Fonts (G1d). Solo los paquetes del release OFICIAL de `ryanoasis/nerd-fonts` en GitHub
 * (licencias libres, la de cada fuente más MIT), con la URL y el SHA-256 FIJADOS aquí.
 *
 * Las huellas salen del `SHA-256.txt` que el propio release publica (el mismo SHA-256 que el
 * `digest` de cada activo en GitHub): se leyeron de esa fuente oficial y se guardaron como
 * fixture (`test/fixtures/catalogo/nerdfonts-SHA-256.txt`); una prueba comprueba que cada huella
 * fijada coincide con la de ese archivo. NUNCA se calcula descargando ni se pide
 * `confirmarSinHuella`. Para subir de versión: leer el `SHA-256.txt` del release nuevo, actualizar
 * `VERSION_NERDFONTS`, las huellas y el fixture, y correr `nerdfonts-catalogo.test.ts`.
 *
 * Cada fuente es una «versión» del servicio `nerdfonts` con clave `<release>-<Id>` (3.5.1-FiraCode).
 * El paquete trae decenas de estilos; de él solo se instalan los de `prefijo` (Regular, Bold,
 * Italic y BoldItalic, las proporciones «NerdFont» y no las «Mono» ni «Propo»).
 */
export const RELEASE_NERDFONTS = 'https://github.com/ryanoasis/nerd-fonts/releases/download/';
export const VERSION_NERDFONTS = '3.5.1';

export interface FuenteNerd {
  /** Nombre del paquete (`<id>.zip`). */
  id: string;
  /** Nombre para mostrar. */
  nombre: string;
  /** Familia que ve Windows (`font-family` de la vista previa). */
  familia: string;
  /** Inicio del nombre de sus archivos: `<prefijo>-Regular.ttf`. */
  prefijo: string;
  /** SHA-256 del zip según el `SHA-256.txt` oficial de v3.5.1. */
  sha256: string;
}

export const FUENTES_NERD: readonly FuenteNerd[] = [
  {
    id: 'FiraCode',
    nombre: 'Fira Code',
    familia: 'FiraCode Nerd Font',
    prefijo: 'FiraCodeNerdFont',
    sha256: '239395baf60c89b2eaf4862b6b09db0ef95605cd3e8eef51c00345822a81a665',
  },
  {
    id: 'JetBrainsMono',
    nombre: 'JetBrains Mono',
    familia: 'JetBrainsMono Nerd Font',
    prefijo: 'JetBrainsMonoNerdFont',
    sha256: 'fab782a66f7d3019da64f6572db9fc5d3a4bcb19f9fa13e2d8a62e3693d6396e',
  },
  {
    id: 'CascadiaCode',
    nombre: 'Cascadia Code',
    familia: 'CaskaydiaCove Nerd Font',
    prefijo: 'CaskaydiaCoveNerdFont',
    sha256: '1298bf92698afa06185cf1d05e6ae05f2d8a1e8c3cb45ddf4c3035168ab342a1',
  },
  {
    id: 'Hack',
    nombre: 'Hack',
    familia: 'Hack Nerd Font',
    prefijo: 'HackNerdFont',
    sha256: 'fa24da7de7cefe7766614d27762570b20453c852fc1d5b657111666df9a5e449',
  },
  {
    id: 'Meslo',
    nombre: 'Meslo LG M',
    familia: 'MesloLGM Nerd Font',
    prefijo: 'MesloLGMNerdFont',
    sha256: 'fb104893ecd8f57e8afacbc0a7086b42657120448d056d6093c728a9afb8e237',
  },
  {
    id: 'SourceCodePro',
    nombre: 'Source Code Pro',
    familia: 'SauceCodePro Nerd Font',
    prefijo: 'SauceCodeProNerdFont',
    sha256: 'e0000bc77cd77279840d8613e98727548f81f291a571be0be8699c8e3be36fd3',
  },
  {
    id: 'RobotoMono',
    nombre: 'Roboto Mono',
    familia: 'RobotoMono Nerd Font',
    prefijo: 'RobotoMonoNerdFont',
    sha256: 'b5db570b0b2bf5a3a62911aeefd2c8df91a12dcb66261169e7353f984002d5b7',
  },
  {
    id: 'UbuntuMono',
    nombre: 'Ubuntu Mono',
    familia: 'UbuntuMono Nerd Font',
    prefijo: 'UbuntuMonoNerdFont',
    sha256: 'e5eee9529ee538cf30cab268abc4e877e0a57142d10fbf170f715c4636a336d1',
  },
];

/** Estilos de cada fuente que se instalan (los que existan en el paquete). */
export const ESTILOS_NERD = ['Regular', 'Bold', 'Italic', 'BoldItalic'] as const;

export const claveNerd = (id: string): string => `${VERSION_NERDFONTS}-${id}`;

/** Huella de `activo` en un `SHA-256.txt` («<sha256>  <archivo>» por línea); null si no está. */
export function huellaOficialNerd(sumas: string, activo: string): string | null {
  for (const linea of sumas.split(/\r?\n/)) {
    const m = /^([0-9a-fA-F]{64})\s+\*?(\S+)\s*$/.exec(linea);
    if (m && m[2] === activo) return m[1]!.toLowerCase();
  }
  return null;
}

export const fuenteNerdFonts: FuenteVersiones = {
  servicio: 'nerdfonts',
  hostsIndice: [],
  async listar(ctx) {
    if (ctx.idCatalogo !== 'win-x64') return [];
    return FUENTES_NERD.map((f): VersionDisponible => {
      const clave = claveNerd(f.id);
      return {
        servicio: 'nerdfonts',
        version: clave,
        rama: VERSION_NERDFONTS.split('.').slice(0, 2).join('.'),
        url: `${RELEASE_NERDFONTS}v${VERSION_NERDFONTS}/${f.id}.zip`,
        sha256: f.sha256,
        huella: { algoritmo: 'sha256', valor: f.sha256 },
        formato: 'zip',
        // El archivo que confirma que el paquete se extrajo bien.
        ejecutable: `${f.prefijo}-Regular.ttf`,
        soporte: 'actual',
        finSoporte: null,
        origen: 'fija',
      };
    });
  },
};
