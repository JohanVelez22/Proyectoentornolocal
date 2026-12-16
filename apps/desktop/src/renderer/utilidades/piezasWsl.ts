/**
 * Qué ofrecer cuando una pieza de terminal «solo funciona en WSL» y se está mirando Windows:
 *  - hay alguna distribución de WSL: «Instalar en WSL (<distro>)», que cambia el destino a esa
 *    distribución y lleva al botón de instalar de la pieza;
 *  - no hay ninguna: «Instalar WSL primero», que lleva a Herramientas › WSL.
 */
export type AccionSoloWsl =
  | { tipo: 'instalar-en-wsl'; distro: string; destino: string }
  | { tipo: 'instalar-wsl'; herramienta: 'wsl' };

export const HERRAMIENTA_WSL = 'wsl' as const;

export function accionSoloWsl(distros: readonly string[]): AccionSoloWsl {
  const distro = distros.find((d) => d.trim() !== '');
  return distro === undefined
    ? { tipo: 'instalar-wsl', herramienta: HERRAMIENTA_WSL }
    : { tipo: 'instalar-en-wsl', distro, destino: `wsl:${distro}` };
}

/** Selector del primer botón de instalar de una pieza (ya en el destino de WSL). */
export const selectorInstalarPieza = (id: string): string =>
  `[data-pieza="${id}"] [data-testid^="piezas-instalar-${id}-"]`;
