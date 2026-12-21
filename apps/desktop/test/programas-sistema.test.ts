import { describe, expect, it } from 'vitest';
import { SUSTITUTOS_UNIX, adaptarTexto } from '../src/renderer/i18n/sistema';
import { es } from '../src/renderer/i18n/es';
import { r21Es } from '../src/renderer/i18n/r21/es';
import { pasosOmp } from '../src/renderer/utilidades/pasosAsistentes';
import {
  hayParaEsteSistema,
  programasSinVersion,
} from '../src/renderer/utilidades/programasSistema';

describe('programas y textos por sistema', () => {
  it('en Windows están todos; en Linux y macOS se quitan los que no publican versión', () => {
    expect(programasSinVersion('windows', 'Win32')).toEqual([]);
    expect(programasSinVersion('linux', 'Linux x86_64')).toEqual(['apache', 'papercut']);
    expect(programasSinVersion('linux', 'Linux aarch64')).toContain('mariadb');
    expect(programasSinVersion('macos', 'MacIntel')).toContain('smtp4dev');
    expect(hayParaEsteSistema('nginx')).toBe(true);
  });

  it('cada texto propio de Linux y macOS sustituye a uno que existe', () => {
    for (const [ruta, clave] of Object.entries(SUSTITUTOS_UNIX)) {
      const v = ruta
        .split('.')
        .reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], es);
      expect(['string', 'function'], ruta).toContain(typeof v);
      expect(r21Es.unix[clave].length, clave).toBeGreaterThan(0);
      expect(r21Es.unix[clave], clave).not.toMatch(/winget|PowerShell|Windows/);
    }
  });

  it('winget se dice con el gestor del sistema', () => {
    expect(adaptarTexto('Antigravity CLI, con winget.', 'macos')).toBe(
      'Antigravity CLI, con Homebrew.',
    );
    expect(adaptarTexto('Con winget.', 'linux')).toBe('Con apt/dnf/pacman.');
  });

  it('la política de PowerShell solo es un paso en Windows', () => {
    expect(pasosOmp(true)).toContain('politica');
    expect(pasosOmp(false)).toEqual(['programa', 'fuente', 'perfil', 'resultado']);
  });
});
