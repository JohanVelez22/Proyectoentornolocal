/**
 * Vista previa de cada pieza de «Personalizar terminal» y «Utilidades de terminal»: una muestra
 * corta, ilustrativa, de lo que se ve en la terminal al usarla. Son textos de programa (órdenes y
 * su salida, en inglés como los imprimen), por eso no se traducen. Las rutas son de ejemplo.
 *
 * Cada línea es una lista de tramos `[texto, tono]`. Tonos: `p` indicador, `g` gris (sugerencia o
 * comentario), `v` verde, `a` azul, `m` amarillo, `r` rojo, `c` cian; sin tono, el color normal.
 */
export type TonoVista = 'p' | 'g' | 'v' | 'a' | 'm' | 'r' | 'c';
export type TramoVista = readonly [string, TonoVista?];
export type LineaVista = readonly TramoVista[];

const PS: TramoVista = ['PS ~/app> ', 'p'];
const SH: TramoVista = ['~/app $ ', 'p'];
const ZSH: TramoVista = ['~/app ❯ ', 'p'];

export const VISTA_PIEZAS: Readonly<Record<string, readonly LineaVista[]>> = {
  psreadline: [
    [PS, ['git ch'], ['eckout main', 'g']],
    [['> git checkout main      [History]', 'g']],
    [['> git cherry-pick a1b2c3 [History]', 'g']],
  ],
  terminalIcons: [
    [PS, ['ls']],
    [
      ['📁 src', 'a'],
      ['   📁 tests', 'a'],
    ],
    [['📜 app.ts', 'm'], ['  ⚙️ package.json', 'v'], ['  📝 README.md']],
  ],
  psfzf: [
    [PS, ['Ctrl+R', 'c']],
    [['> dock', 'm']],
    [['  docker compose up -d', 'v']],
    [['  docker ps -a', 'g']],
  ],
  poshGit: [
    [
      ['PS ~/app ', 'p'],
      ['[main ≡ +1 ~2 -0]', 'c'],
      ['> ', 'p'],
    ],
  ],
  completionPredictor: [[PS, ['Get-Ch'], ['ildItem -Recurse -Filter *.log', 'g']]],
  zsh: [[ZSH, ['cd ~/pr'], ['<Tab>', 'c']], [['proyectos/   pruebas/', 'a']]],
  ohmyzsh: [
    [
      ['➜ ', 'v'],
      [' app ', 'c'],
      ['git:(', 'a'],
      ['main', 'r'],
      [') ✗ ', 'a'],
    ],
  ],
  zshAutosuggestions: [[ZSH, ['npm run '], ['dev -- --port 5173', 'g']]],
  zshSyntaxHighlighting: [
    [ZSH, ['git', 'v'], [' commit -m '], ['"listo"', 'm']],
    [ZSH, ['gti', 'r'], [' status'], ['   ✗', 'r']],
  ],
  bashCompletion: [[SH, ['git sw'], ['<Tab><Tab>', 'c']], [['switch   show   stash', 'a']]],
  lsd: [
    [SH, ['lsd -l']],
    [
      ['drwxr-xr-x ', 'g'],
      ['4.0 KB ', 'v'],
      ['📁 src', 'a'],
    ],
    [
      ['.rw-r--r-- ', 'g'],
      ['1.2 KB ', 'v'],
      ['📜 app.ts', 'm'],
    ],
  ],
  fzf: [
    [SH, ['vim $(fzf)']],
    [
      ['> comp', 'm'],
      ['   12/480', 'g'],
    ],
    [['> src/componentes/Boton.vue', 'v']],
    [['  src/componentes/Lista.vue', 'g']],
  ],
  zoxide: [[SH, ['z api']], [['~/proyectos/clientes/api-demo', 'a']]],
  bat: [
    [SH, ['bat app.py']],
    [['  1 │ ', 'g'], ['def ', 'a'], ['hola', 'v'], ['():']],
    [
      ['  2 │     ', 'g'],
      ['return ', 'a'],
      ['"mundo"', 'm'],
    ],
  ],
  ripgrep: [
    [SH, ['rg TODO']],
    [['src/app.ts', 'a']],
    [['12', 'v'], [':  // '], ['TODO', 'r'], [': check the input']],
  ],
  fd: [
    [SH, ['fd .env']],
    [['config/', 'a'], ['.env.example']],
    [['api/', 'a'], ['.env.test']],
  ],
  eza: [
    [SH, ['eza --tree --level 2']],
    [['.', 'a']],
    [
      ['├── ', 'g'],
      ['src', 'a'],
    ],
    [
      ['│  └── ', 'g'],
      ['main.ts', 'm'],
    ],
  ],
  delta: [
    [SH, ['git diff']],
    [
      ['  3 │ ', 'g'],
      ['- const puerto = 3000', 'r'],
    ],
    [
      ['  3 │ ', 'g'],
      ['+ const puerto = 8080', 'v'],
    ],
  ],
  lazygit: [
    [['┌ Files ─────┐┌ Commits ───┐', 'a']],
    [['│ ', 'a'], ['M', 'm'], [' app.ts   '], ['│', 'a'], ['│ a1b2 fix   '], ['│', 'a']],
    [['└────────────┘└────────────┘', 'a']],
    [['  space: stage · c: commit · P: push', 'g']],
  ],
  tealdeer: [
    [SH, ['tldr tar']],
    [['  Extract an archive:', 'v']],
    [
      ['  tar xf ', 'c'],
      ['archivo.tar', 'm'],
    ],
  ],
  fastfetch: [
    [['  ▄▄▄  ', 'a'], ['user', 'v'], ['@'], ['host', 'v']],
    [[' █████ ', 'a'], ['Shell: ', 'm'], ['zsh 5.9']],
    [['  ▀▀▀  ', 'a'], ['Memory: ', 'm'], ['12 / 32 GiB']],
  ],
  btop: [
    [['cpu ', 'c'], ['▁▂▅▇█▆▃▂ ', 'v'], ['37%']],
    [['mem ', 'c'], ['██████░░░░ ', 'm'], ['61%']],
    [
      ['  node     12.4%  ', 'g'],
      ['python  3.1%', 'g'],
    ],
  ],
  atuin: [
    [SH, ['Ctrl+R', 'c']],
    [
      ['  2 min  ', 'g'],
      ['npm test', 'v'],
      ['   ~/app', 'a'],
    ],
    [
      ['  1 h    ', 'g'],
      ['docker ps', 'v'],
      ['  ~/api', 'a'],
    ],
  ],
  pipes: [[['┏━━━┓   ┃  ┗━━━', 'v']], [['┃   ┗━━━┛  ━━┓', 'c']], [['┗━━━━━━━━━━━┛', 'm']]],
  cbonsai: [
    [['     &&&&', 'v']],
    [['   &&\\|/&&', 'v']],
    [['      |', 'm']],
    [['  ___/|\\___', 'g']],
  ],
  asciiquarium: [
    [['~~~~~~~~~~~~~~~~~~~', 'a']],
    [
      ['   ><>      ', 'm'],
      ['<°)))><', 'c'],
    ],
    [['        ><>', 'v']],
  ],
  ttyClock: [[['█▀█ █▀█   ▀█ ▄▀█', 'c']], [['█▄█ ▄▀ ▄  ▄▀ █▄█', 'c']]],
  cmatrix: [[['ﾊ 1 ｱ  ﾐ 0 ｶ  ﾜ', 'v']], [[' ｴ 7 ﾓ  1 ﾃ  ﾅ ', 'v']], [['ｵ  ﾍ 0  ｼ ﾗ 9 ', 'g']]],
  lavat: [[['   ▄██▄      ▄▄', 'r']], [['  ██████   ▄████', 'm']], [['   ▀██▀      ▀▀', 'r']]],
};
