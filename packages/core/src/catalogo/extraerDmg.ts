import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import type { Ejecutor } from '../plataforma/tipos';

/** `hdiutil` y `ditto` viven siempre en `/usr/bin` en macOS (único sistema con formato `dmg`). */
const HDIUTIL = '/usr/bin/hdiutil';
const DITTO = '/usr/bin/ditto';

export interface OpcionesDmg {
  /** Punto de montaje temporal (inyectable en pruebas). Por defecto, `mkdtemp` en el temporal. */
  crearMonte?: () => Promise<string>;
  /** Lista el contenido del punto de montaje (inyectable). Por defecto, `readdir`. */
  listar?: (dir: string) => Promise<string[]>;
  /** Borra el punto de montaje al terminar (inyectable). Por defecto, `rm` recursivo. */
  limpiar?: (dir: string) => Promise<void>;
}

/**
 * Extrae la aplicación de un `.dmg` (solo macOS) con las herramientas del sistema y SIN shell:
 * `hdiutil attach` lo monta de SOLO LECTURA en un punto propio (`-nobrowse`, no aparece en Finder),
 * `ditto` copia el único `*.app` al `stage` conservando la estructura del bundle (enlaces incluidos)
 * y `hdiutil detach` lo desmonta SIEMPRE, pase lo que pase. Si no se monta o no hay exactamente una
 * aplicación, falla cerrado con `catalogo.extraccion_fallo` (el `.dmg` ya pasó la huella SHA-256).
 */
export async function extraerDmg(
  exec: Ejecutor,
  archivo: string,
  stage: string,
  opciones: OpcionesDmg = {},
): Promise<void> {
  const crearMonte = opciones.crearMonte ?? (() => mkdtemp(path.join(tmpdir(), 'wolf-dmg-')));
  const listar = opciones.listar ?? ((d: string) => readdir(d));
  const limpiar = opciones.limpiar ?? ((d: string) => rm(d, { recursive: true, force: true }));
  const monte = await crearMonte();
  try {
    const att = await exec(HDIUTIL, [
      'attach',
      '-nobrowse',
      '-noverify',
      '-readonly',
      '-mountpoint',
      monte,
      archivo,
    ]);
    if (att.codigo !== 0) {
      throw new ErrorWolf('catalogo.extraccion_fallo', 'No se pudo montar el .dmg descargado.');
    }
    try {
      const apps = (await listar(monte)).filter(
        (n) => n.endsWith('.app') && !n.includes('/') && !n.includes('\\') && n !== '..',
      );
      if (apps.length !== 1) {
        throw new ErrorWolf(
          'catalogo.extraccion_fallo',
          'El .dmg no contiene exactamente una aplicación.',
        );
      }
      const app = apps[0]!;
      const cp = await exec(DITTO, [path.join(monte, app), path.join(stage, app)]);
      if (cp.codigo !== 0) {
        throw new ErrorWolf(
          'catalogo.extraccion_fallo',
          'No se pudo copiar la aplicación del .dmg.',
        );
      }
    } finally {
      await exec(HDIUTIL, ['detach', '-force', monte]).catch(() => undefined);
    }
  } finally {
    await limpiar(monte).catch(() => undefined);
  }
}
