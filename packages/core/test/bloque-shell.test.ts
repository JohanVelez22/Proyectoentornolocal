import { describe, expect, it } from 'vitest';
import {
  bloqueShell,
  calcularShell,
  temaDeBloqueShell,
  type ProgramaShell,
} from '../src/herramientas/bloqueShell';

// G2t: el tema de Oh My Zsh / Oh My Bash en ~/.zshrc y ~/.bashrc dentro de un bloque de marcas.
// Va justo ANTES de la línea que carga el framework (la plantilla oficial ya asigna el tema antes y
// la última asignación gana), así no se ejecuta nada nuevo ni se carga dos veces.
const ZSHRC = [
  '# Path to your oh-my-zsh installation.',
  'export ZSH="$HOME/.oh-my-zsh"',
  'ZSH_THEME="robbyrussell"',
  'plugins=(git)',
  'source $ZSH/oh-my-zsh.sh',
  '# mis alias',
  'alias ll="ls -la"',
  '',
].join('\n');
const BASHRC = [
  'export OSH="$HOME/.oh-my-bash"',
  'OSH_THEME="font"',
  'source "$OSH"/oh-my-bash.sh',
  'export EDITOR=vim',
  '',
].join('\n');

describe('bloqueShell', () => {
  it('es LF, lleva las marcas y asigna la variable del tema con comillas dobles', () => {
    expect(bloqueShell('ohmyzsh', 'agnoster')).toBe(
      [
        '# >>> WolfCore Dev: Oh My Zsh (no editar a mano) >>>',
        'ZSH_THEME="agnoster"',
        '# <<< WolfCore Dev: Oh My Zsh <<<',
        '',
      ].join('\n'),
    );
    expect(bloqueShell('ohmybash', 'font')).toContain('OSH_THEME="font"');
  });

  it.each(['', 'a b', 'a"b', 'a$(x)', 'a;b', '../x', '`x`', 'a\nb', '-x', 'a'.repeat(60)])(
    'el nombre del tema %j se rechaza',
    (malo) => {
      expect(() => bloqueShell('ohmyzsh', malo)).toThrowError(
        expect.objectContaining({ codigo: 'ia.argumento_invalido' }),
      );
    },
  );
});

describe('calcularShell', () => {
  it('zsh: lo agrega justo antes de cargar Oh My Zsh y deja el resto byte a byte', () => {
    const r = calcularShell(ZSHRC, 'ohmyzsh', 'agnoster', '.zshrc');
    expect(r.accion).toBe('agregar');
    expect(r.texto).toContain(
      'plugins=(git)\n# >>> WolfCore Dev: Oh My Zsh (no editar a mano) >>>\nZSH_THEME="agnoster"\n# <<< WolfCore Dev: Oh My Zsh <<<\nsource $ZSH/oh-my-zsh.sh\n',
    );
    expect(r.texto.replace(bloqueShell('ohmyzsh', 'agnoster'), '')).toBe(ZSHRC);
  });

  it('bash: igual, antes de «source "$OSH"/oh-my-bash.sh»', () => {
    const r = calcularShell(BASHRC, 'ohmybash', 'agnoster', '.bashrc');
    expect(r.texto.indexOf('OSH_THEME="agnoster"')).toBeLessThan(
      r.texto.indexOf('source "$OSH"/oh-my-bash.sh'),
    );
    expect(r.texto.replace(bloqueShell('ohmybash', 'agnoster'), '')).toBe(BASHRC);
  });

  it('cambiar de tema reemplaza el mismo bloque en su sitio; mismo tema: sin cambios', () => {
    const a = calcularShell(ZSHRC, 'ohmyzsh', 'agnoster', '.zshrc').texto;
    const b = calcularShell(a, 'ohmyzsh', 'ys', '.zshrc');
    expect(b.accion).toBe('reemplazar');
    expect(b.texto.split('WolfCore Dev: Oh My Zsh').length).toBe(3);
    expect(b.texto).toContain('ZSH_THEME="ys"');
    expect(b.texto).not.toContain('"agnoster"');
    expect(calcularShell(b.texto, 'ohmyzsh', 'ys', '.zshrc').accion).toBe('sin_cambios');
  });

  it('quitar borra solo el bloque y devuelve el archivo original', () => {
    const a = calcularShell(ZSHRC, 'ohmyzsh', 'agnoster', '.zshrc').texto;
    const q = calcularShell(a, 'ohmyzsh', null, '.zshrc');
    expect(q).toEqual({ texto: ZSHRC, accion: 'quitar' });
    expect(calcularShell(ZSHRC, 'ohmyzsh', null, '.zshrc').accion).toBe('sin_cambios');
    expect(calcularShell(null, 'ohmyzsh', null, '.zshrc').accion).toBe('sin_cambios');
  });

  it('el bloque de un programa no toca el del otro', () => {
    const mixto = `${ZSHRC}\n${bloqueShell('ohmybash', 'x')}`;
    expect(calcularShell(mixto, 'ohmyzsh', null, '.zshrc').accion).toBe('sin_cambios');
  });

  it('no escribe si no encuentra dónde cargar el framework, si falta el archivo o si hay CRLF', () => {
    for (const malo of [null, 'ZSH_THEME="x"\n', ZSHRC.replace(/\n/g, '\r\n')]) {
      expect(() => calcularShell(malo, 'ohmyzsh', 'agnoster', '.zshrc')).toThrowError(
        expect.objectContaining({ codigo: 'agentes.config_ilegible' }),
      );
    }
  });

  it('marcas incompletas o repetidas: ia.reglas_marcas_rotas, sin escribir', () => {
    const inicio = '# >>> WolfCore Dev: Oh My Zsh (no editar a mano) >>>';
    for (const malo of [`${inicio}\n${ZSHRC}`, `${ZSHRC}${inicio}\n${inicio}\n`]) {
      expect(() => calcularShell(malo, 'ohmyzsh', 'agnoster', '.zshrc')).toThrowError(
        expect.objectContaining({ codigo: 'ia.reglas_marcas_rotas' }),
      );
    }
  });

  it('conserva el BOM si lo hubiera', () => {
    const bom = String.fromCharCode(0xfeff);
    const r = calcularShell(bom + ZSHRC, 'ohmyzsh', 'agnoster', '.zshrc');
    expect(r.texto.startsWith(`${bom}# Path`)).toBe(true);
  });
});

describe('temaDeBloqueShell', () => {
  it('lee el tema que puso WolfCore y nada más', () => {
    const a = calcularShell(ZSHRC, 'ohmyzsh', 'agnoster', '.zshrc').texto;
    expect(temaDeBloqueShell(a, 'ohmyzsh')).toBe('agnoster');
    expect(temaDeBloqueShell(a, 'ohmybash' as ProgramaShell)).toBeNull();
    expect(temaDeBloqueShell(ZSHRC, 'ohmyzsh')).toBeNull();
    expect(temaDeBloqueShell(null, 'ohmyzsh')).toBeNull();
  });
});

describe('líneas escritas a mano dentro de las marcas', () => {
  const conExtra = [
    'export ZSH="$HOME/.oh-my-zsh"',
    '# >>> WolfCore Dev: Oh My Zsh (no editar a mano) >>>',
    'ZSH_THEME="agnoster"',
    'export EDITOR=nano',
    '# <<< WolfCore Dev: Oh My Zsh <<<',
    'source $ZSH/oh-my-zsh.sh',
    '',
  ].join('\n');

  it('al quitar el bloque se conservan, en su sitio', () => {
    expect(calcularShell(conExtra, 'ohmyzsh', null, '.zshrc').texto).toBe(
      ['export ZSH="$HOME/.oh-my-zsh"', 'export EDITOR=nano', 'source $ZSH/oh-my-zsh.sh', ''].join(
        '\n',
      ),
    );
  });

  it('al cambiar de tema salen del bloque (detrás) y el bloque queda limpio', () => {
    const r = calcularShell(conExtra, 'ohmyzsh', 'ys', '.zshrc');
    expect(r.texto).toBe(
      [
        'export ZSH="$HOME/.oh-my-zsh"',
        '# >>> WolfCore Dev: Oh My Zsh (no editar a mano) >>>',
        'ZSH_THEME="ys"',
        '# <<< WolfCore Dev: Oh My Zsh <<<',
        'export EDITOR=nano',
        'source $ZSH/oh-my-zsh.sh',
        '',
      ].join('\n'),
    );
    expect(temaDeBloqueShell(r.texto, 'ohmyzsh')).toBe('ys');
    // Y repetirlo no cambia nada más.
    expect(calcularShell(r.texto, 'ohmyzsh', 'ys', '.zshrc').accion).toBe('sin_cambios');
  });
});
