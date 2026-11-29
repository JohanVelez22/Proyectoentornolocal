import { enmascararSecretos } from '@pel/core';
import type { MotorActualizacion, VersionPublicada } from './actualizador';

/**
 * Repositorio de GitHub del que se aceptan actualizaciones. Es lo único a lo que se conecta el
 * actualizador: coincide con `publish` de `electron-builder.yml` (una prueba lo comprueba).
 */
export const REPO_ACTUALIZACIONES = {
  owner: 'JohanVelez22',
  repo: 'Proyectoentornolocal',
} as const;

/** Lo que usamos de `autoUpdater` de electron-updater (en las pruebas, un doble). */
export interface AutoUpdaterMinimo {
  autoDownload: boolean;
  autoInstallOnAppQuit: boolean;
  allowDowngrade: boolean;
  allowPrerelease: boolean;
  disableWebInstaller: boolean;
  logger: unknown;
  setFeedURL(opciones: { provider: 'github'; owner: string; repo: string }): void;
  checkForUpdates(): Promise<{
    updateInfo: { version: string; releaseNotes?: unknown };
  } | null>;
  downloadUpdate(): Promise<unknown>;
  quitAndInstall(silencioso?: boolean, reabrir?: boolean): void;
  on(evento: 'download-progress', f: (p: { percent: number }) => void): unknown;
  off(evento: 'download-progress', f: (p: { percent: number }) => void): unknown;
}

/** Notas de la release como texto plano (GitHub las manda en HTML o como lista). */
function notasComoTexto(n: unknown): string | null {
  const t =
    typeof n === 'string'
      ? n
      : Array.isArray(n)
        ? n
            .map((x) =>
              x && typeof (x as { note?: unknown }).note === 'string'
                ? (x as { note: string }).note
                : '',
            )
            .filter((x) => x !== '')
            .join('\n\n')
        : '';
  const limpio = t.replace(/<[^>]*>/g, '').trim();
  return limpio === '' ? null : limpio;
}

/**
 * Motor real del actualizador sobre `electron-updater`. Fija un comportamiento seguro:
 * - nada se descarga ni se instala solo (`autoDownload` y `autoInstallOnAppQuit` apagados);
 * - sin prerelease ni downgrade ni instaladores web sin firma;
 * - solo el repositorio fijo, sin `token` ni `private`: nunca se lee `GH_TOKEN`;
 * - la verificación sha512 de `latest.yml` la hace la librería y no se desactiva;
 * - todo lo que registra pasa por `enmascararSecretos`.
 */
export function crearMotorElectron(
  actualizador: AutoUpdaterMinimo,
  log: (texto: string) => void,
): MotorActualizacion {
  const registrar = (m: unknown): void =>
    log(enmascararSecretos(m instanceof Error ? m.message : String(m)));
  actualizador.autoDownload = false;
  actualizador.autoInstallOnAppQuit = false;
  actualizador.allowDowngrade = false;
  actualizador.allowPrerelease = false;
  actualizador.disableWebInstaller = true;
  actualizador.logger = { info: registrar, warn: registrar, error: registrar, debug: registrar };
  actualizador.setFeedURL({ provider: 'github', ...REPO_ACTUALIZACIONES });

  return {
    async comprobar(): Promise<VersionPublicada | null> {
      const r = await actualizador.checkForUpdates();
      if (!r) return null;
      return { version: r.updateInfo.version, notas: notasComoTexto(r.updateInfo.releaseNotes) };
    },
    async descargar(progreso): Promise<void> {
      const oyente = (p: { percent: number }): void => progreso(p.percent);
      actualizador.on('download-progress', oyente);
      try {
        await actualizador.downloadUpdate();
      } finally {
        actualizador.off('download-progress', oyente);
      }
    },
    instalar(): void {
      // Instalador visible (no silencioso) y la app se vuelve a abrir al terminar.
      actualizador.quitAndInstall(false, true);
    },
  };
}
