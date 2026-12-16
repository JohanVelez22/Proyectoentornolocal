import { describe, expect, it } from 'vitest';
import {
  PROGRAMAS_POR_SISTEMA,
  SISTEMAS_PROMPT,
  SITIOS_OFICIALES,
  SITIO_NERD_FONTS,
  guiaPrompt,
  sistemaPromptDe,
} from '../src/renderer/utilidades/guiaPrompts';

describe('guía de prompts de terminal (G3s)', () => {
  it('sugiere el sistema por navigator.platform', () => {
    expect(sistemaPromptDe('Win32')).toBe('windows');
    expect(sistemaPromptDe('MacIntel')).toBe('macos');
    expect(sistemaPromptDe('Linux x86_64')).toBe('linux');
  });

  it('cada sistema tiene su programa: Posh en Windows, Zsh en macOS, Zsh y Bash en Linux', () => {
    expect(SISTEMAS_PROMPT).toEqual(['windows', 'macos', 'linux']);
    expect(PROGRAMAS_POR_SISTEMA.windows).toEqual(['ohmyposh']);
    expect(PROGRAMAS_POR_SISTEMA.macos).toEqual(['ohmyzsh']);
    expect(PROGRAMAS_POR_SISTEMA.linux).toEqual(['ohmyzsh', 'ohmybash']);
    expect(guiaPrompt('windows', 'ohmybash')).toBeNull();
    expect(guiaPrompt('macos', 'ohmyposh')).toBeNull();
  });

  it('todas las guías traen requisitos, instalación, fuente, activación y cómo volver atrás', () => {
    for (const s of SISTEMAS_PROMPT) {
      for (const p of PROGRAMAS_POR_SISTEMA[s]) {
        const g = guiaPrompt(s, p)!;
        expect(g.programa).toBe(p);
        for (const paso of [g.requisitos, g.instalar, g.fuente, g.activar, g.volver]) {
          expect(paso.length, `${s}/${p}`).toBeGreaterThan(0);
          for (const c of paso) expect(c.trim(), `${s}/${p}`).not.toBe('');
        }
      }
    }
  });

  it('los comandos de instalación son los oficiales', () => {
    expect(guiaPrompt('windows', 'ohmyposh')!.instalar).toEqual([
      'winget install JanDeDobbeleer.OhMyPosh -s winget',
    ]);
    expect(guiaPrompt('macos', 'ohmyzsh')!.instalar[0]).toContain(
      'https://raw.githubusercontent.com/ohmyzsh/ohmyzsh/master/tools/install.sh',
    );
    expect(guiaPrompt('linux', 'ohmybash')!.instalar[0]).toContain(
      'https://raw.githubusercontent.com/ohmybash/oh-my-bash/master/tools/install.sh',
    );
    expect(guiaPrompt('linux', 'ohmyzsh')!.volver).toEqual(['uninstall_oh_my_zsh']);
    expect(guiaPrompt('linux', 'ohmybash')!.volver).toEqual(['uninstall_oh_my_bash']);
    expect(guiaPrompt('linux', 'ohmyzsh')!.volverShell).toBeDefined();
  });

  it('ningún comando borra a ciegas, pasa el instalador por sudo ni toca el cortafuegos', () => {
    for (const s of SISTEMAS_PROMPT) {
      for (const p of PROGRAMAS_POR_SISTEMA[s]) {
        const g = guiaPrompt(s, p)!;
        for (const c of [...g.requisitos, ...g.instalar, ...g.fuente, ...g.activar, ...g.volver]) {
          expect(c).not.toMatch(/rm\s+-rf|\|\s*sudo|sudo\s+(sh|bash)|chmod\s+777|netsh|iptables/);
        }
        // Los instaladores que se descargan van sin sudo: se ejecutan como la persona.
        for (const c of g.instalar) expect(c.startsWith('sudo')).toBe(false);
      }
    }
  });

  it('los sitios oficiales son https', () => {
    for (const s of [...Object.values(SITIOS_OFICIALES), SITIO_NERD_FONTS]) {
      expect(s.url.startsWith('https://')).toBe(true);
      expect(s.etiqueta).not.toBe('');
    }
  });
});
