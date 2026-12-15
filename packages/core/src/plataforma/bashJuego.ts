import { existsSync } from 'node:fs';
import path from 'node:path';

/**
 * Dónde está el Bash que usa el «Área de juego» (P7). No se instala nada: se usa el que ya hay.
 *
 * - Windows: el de Git para Windows (`usr\bin\bash.exe`), que trae las utilidades básicas en esa
 *   misma carpeta. El `bash.exe` de System32 es el de WSL (otra máquina, con sus propios archivos) y
 *   no se usa.
 * - Otros sistemas: el del sistema.
 *
 * `rutas` es todo lo que entra en el PATH del proceso: solo las carpetas de las utilidades básicas.
 */
export interface BashJuego {
  exe: string;
  rutas: string[];
}

export interface OpcionesBashJuego {
  plataforma?: NodeJS.Platform;
  env?: NodeJS.ProcessEnv;
  existe?: (ruta: string) => boolean;
}

export function buscarBashJuego(o: OpcionesBashJuego = {}): BashJuego | null {
  const plataforma = o.plataforma ?? process.platform;
  const env = o.env ?? process.env;
  const existe = o.existe ?? existsSync;
  if (plataforma === 'win32') {
    const j = path.win32.join;
    const raices = [
      env['ProgramFiles'],
      env['ProgramW6432'],
      env['ProgramFiles(x86)'],
      env['LOCALAPPDATA'] ? j(env['LOCALAPPDATA'], 'Programs') : undefined,
    ].filter((x): x is string => Boolean(x));
    for (const raiz of raices) {
      const carpeta = j(raiz, 'Git', 'usr', 'bin');
      const exe = j(carpeta, 'bash.exe');
      if (existe(exe)) return { exe, rutas: [carpeta] };
    }
    return null;
  }
  for (const exe of [
    '/bin/bash',
    '/usr/bin/bash',
    '/usr/local/bin/bash',
    '/opt/homebrew/bin/bash',
  ]) {
    if (existe(exe)) {
      return { exe, rutas: [...new Set([path.posix.dirname(exe), '/usr/bin', '/bin'])] };
    }
  }
  return null;
}
