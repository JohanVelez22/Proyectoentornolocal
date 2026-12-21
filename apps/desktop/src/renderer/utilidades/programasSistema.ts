import { sistemaVentana, type SistemaVentana } from '../i18n/sistema';

/**
 * Programas que no publican una versión para el sistema del equipo: no se ofrecen (un botón que
 * no puede instalar nada confunde) y las pantallas dicen cuáles son. En Windows están todos.
 */
export function programasSinVersion(
  sistema: SistemaVentana = sistemaVentana(),
  plataforma: string = typeof navigator === 'undefined' ? '' : navigator.platform,
): readonly string[] {
  if (sistema === 'windows') return [];
  if (sistema === 'macos') return ['apache', 'mariadb', 'smtp4dev', 'papercut'];
  // MariaDB publica sus binarios de Linux solo para equipos x64.
  return /aarch64|arm/i.test(plataforma)
    ? ['apache', 'mariadb', 'papercut']
    : ['apache', 'papercut'];
}

const SIN_VERSION = programasSinVersion();

/** ¿Se puede instalar en este equipo? */
export const hayParaEsteSistema = (id: string): boolean => !SIN_VERSION.includes(id);

/** Nombre del sistema para decirlo en una frase. */
export const nombreSistema = (sistema: SistemaVentana = sistemaVentana()): string =>
  ({ windows: 'Windows', linux: 'Linux', macos: 'macOS' })[sistema];
