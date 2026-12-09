import { WEB_COMPLETION_PREDICTOR, WEB_PSREADLINE } from '../plataforma/bloquesPwsh';
import { BANDERAS_ACUERDOS_WINGET } from '../acuerdosWinget';

/**
 * Catálogo CERRADO de piezas de terminal (Personalizar terminal y Utilidades de terminal): qué es
 * cada programa, en qué sistemas funciona y de qué gestor OFICIAL se instala. Solo datos y texto:
 * nada de aquí lee, escribe ni ejecuta.
 *
 * Reglas de las fuentes (todas verifican integridad):
 *  - `winget` (Windows): el manifiesto del repositorio oficial fija el SHA-256 del instalador y
 *    winget lo comprueba antes de ejecutarlo. Siempre `--scope user` (sin UAC).
 *  - `psgallery`: módulos de la Galería de PowerShell, `-Scope CurrentUser`.
 *  - `brew` (macOS y Linux): las fórmulas fijan el SHA-256 de cada botella.
 *  - `apt` / `dnf` / `pacman`: paquetes firmados por la distribución. Piden `sudo`: la app NUNCA
 *    los ejecuta por su cuenta; muestra el comando o abre una terminal visible con él.
 *  - `oficial`: el instalador del propio proyecto (Oh My Zsh): solo se muestra para copiarlo.
 *
 * Los ids de los paquetes y módulos van fijos aquí y se validan con `PAQUETE_VALIDO`: nada que
 * venga de la ventana llega a un comando.
 */
export const GESTORES = ['winget', 'psgallery', 'brew', 'apt', 'dnf', 'pacman', 'oficial'] as const;
export type Gestor = (typeof GESTORES)[number];

/** Gestores que piden `sudo`: nunca se ejecutan desde la app. */
export const GESTORES_SUDO: readonly Gestor[] = ['apt', 'dnf', 'pacman'];

export const PAQUETE_VALIDO = /^[A-Za-z0-9][A-Za-z0-9.+@_-]{0,80}$/;

export type SoporteWindows = 'nativo' | 'wsl' | 'no';
export type CategoriaPieza = 'pwsh' | 'shell' | 'utilidad' | 'efecto';

export const IDS_PIEZA = [
  // Personalizar terminal: PowerShell
  'psreadline',
  'terminalIcons',
  'psfzf',
  'poshGit',
  'completionPredictor',
  // Personalizar terminal: Zsh y Bash
  'zsh',
  'ohmyzsh',
  'zshAutosuggestions',
  'zshSyntaxHighlighting',
  'bashCompletion',
  'lsd',
  // Utilidades
  'fzf',
  'zoxide',
  'bat',
  'ripgrep',
  'fd',
  'eza',
  'delta',
  'lazygit',
  'tealdeer',
  'fastfetch',
  'btop',
  'atuin',
  // Efectos divertidos
  'pipes',
  'cbonsai',
  'asciiquarium',
  'ttyClock',
  'cmatrix',
  'lavat',
] as const;
export type IdPieza = (typeof IDS_PIEZA)[number];

export interface PiezaTerminal {
  id: IdPieza;
  /** Nombre del programa (marca: no se traduce). */
  nombre: string;
  categoria: CategoriaPieza;
  windows: SoporteWindows;
  linux: boolean;
  macos: boolean;
  /**
   * Ejecutables que delatan que está instalado (nombre base, sin extensión). En Debian/Ubuntu
   * algunos cambian de nombre (`batcat`, `fdfind`): van detrás.
   */
  ejecutables: readonly string[];
  /** En Windows el ejecutable se llama distinto (btop4win). */
  ejecutablesWindows?: readonly string[];
  /** Módulo de PowerShell (las piezas `pwsh`). */
  modulo?: string;
  /** Carpeta que delata la pieza en el inicio del usuario (Oh My Zsh). */
  carpetaInicio?: string;
  /** Archivo de un paquete del sistema que delata la pieza (plugins de Zsh, bash-completion). */
  archivos?: readonly string[];
  paquetes: Partial<Record<Gestor, string>>;
  /** Página oficial del proyecto. */
  web: string;
  /** Comando para «Probar» (efectos y monitores), sin shell. */
  prueba?: readonly string[];
  /** En Windows nativo, el comando de «Probar». */
  pruebaWindows?: readonly string[];
}

const p = (x: PiezaTerminal): PiezaTerminal => x;

/** Rutas donde los paquetes de la distribución o Homebrew dejan los plugins (se cargan si existen). */
const RUTAS_AUTOSUGGESTIONS = [
  '/usr/share/zsh-autosuggestions/zsh-autosuggestions.zsh',
  '/usr/share/zsh/plugins/zsh-autosuggestions/zsh-autosuggestions.zsh',
  '/opt/homebrew/share/zsh-autosuggestions/zsh-autosuggestions.zsh',
  '/usr/local/share/zsh-autosuggestions/zsh-autosuggestions.zsh',
  '/home/linuxbrew/.linuxbrew/share/zsh-autosuggestions/zsh-autosuggestions.zsh',
] as const;
const RUTAS_SYNTAX = [
  '/usr/share/zsh-syntax-highlighting/zsh-syntax-highlighting.zsh',
  '/usr/share/zsh/plugins/zsh-syntax-highlighting/zsh-syntax-highlighting.zsh',
  '/opt/homebrew/share/zsh-syntax-highlighting/zsh-syntax-highlighting.zsh',
  '/usr/local/share/zsh-syntax-highlighting/zsh-syntax-highlighting.zsh',
  '/home/linuxbrew/.linuxbrew/share/zsh-syntax-highlighting/zsh-syntax-highlighting.zsh',
] as const;
const RUTAS_BASH_COMPLETION = [
  '/usr/share/bash-completion/bash_completion',
  '/etc/bash_completion',
  '/opt/homebrew/etc/profile.d/bash_completion.sh',
  '/usr/local/etc/profile.d/bash_completion.sh',
  '/home/linuxbrew/.linuxbrew/etc/profile.d/bash_completion.sh',
] as const;

export const PIEZAS: Record<IdPieza, PiezaTerminal> = {
  psreadline: p({
    id: 'psreadline',
    nombre: 'PSReadLine',
    categoria: 'pwsh',
    windows: 'nativo',
    linux: true,
    macos: true,
    ejecutables: [],
    modulo: 'PSReadLine',
    paquetes: { psgallery: 'PSReadLine' },
    web: WEB_PSREADLINE,
  }),
  terminalIcons: p({
    id: 'terminalIcons',
    nombre: 'Terminal-Icons',
    categoria: 'pwsh',
    windows: 'nativo',
    linux: true,
    macos: true,
    ejecutables: [],
    modulo: 'Terminal-Icons',
    paquetes: { psgallery: 'Terminal-Icons' },
    web: 'https://github.com/devblackops/Terminal-Icons',
  }),
  psfzf: p({
    id: 'psfzf',
    nombre: 'PSFzf',
    categoria: 'pwsh',
    windows: 'nativo',
    linux: true,
    macos: true,
    ejecutables: [],
    modulo: 'PSFzf',
    paquetes: { psgallery: 'PSFzf' },
    web: 'https://github.com/kelleyma49/PSFzf',
  }),
  // Estado de Git en el prompt y Tab para ramas, remotos y órdenes de git (dahlbyk/posh-git).
  poshGit: p({
    id: 'poshGit',
    nombre: 'posh-git',
    categoria: 'pwsh',
    windows: 'nativo',
    linux: true,
    macos: true,
    ejecutables: [],
    modulo: 'posh-git',
    paquetes: { psgallery: 'posh-git' },
    web: 'https://github.com/dahlbyk/posh-git',
  }),
  // Predicciones a partir del autocompletado de PowerShell (equipo de PowerShell; pide 7.2+).
  completionPredictor: p({
    id: 'completionPredictor',
    nombre: 'CompletionPredictor',
    categoria: 'pwsh',
    windows: 'nativo',
    linux: true,
    macos: true,
    ejecutables: [],
    modulo: 'CompletionPredictor',
    paquetes: { psgallery: 'CompletionPredictor' },
    web: WEB_COMPLETION_PREDICTOR,
  }),
  zsh: p({
    id: 'zsh',
    nombre: 'Zsh',
    categoria: 'shell',
    windows: 'wsl',
    linux: true,
    macos: true,
    ejecutables: ['zsh'],
    paquetes: { brew: 'zsh', apt: 'zsh', dnf: 'zsh', pacman: 'zsh' },
    web: 'https://www.zsh.org',
  }),
  ohmyzsh: p({
    id: 'ohmyzsh',
    nombre: 'Oh My Zsh',
    categoria: 'shell',
    windows: 'wsl',
    linux: true,
    macos: true,
    ejecutables: [],
    carpetaInicio: '.oh-my-zsh',
    paquetes: { oficial: 'ohmyzsh' },
    web: 'https://ohmyz.sh',
  }),
  zshAutosuggestions: p({
    id: 'zshAutosuggestions',
    nombre: 'zsh-autosuggestions',
    categoria: 'shell',
    windows: 'wsl',
    linux: true,
    macos: true,
    ejecutables: [],
    archivos: RUTAS_AUTOSUGGESTIONS,
    paquetes: {
      brew: 'zsh-autosuggestions',
      apt: 'zsh-autosuggestions',
      dnf: 'zsh-autosuggestions',
      pacman: 'zsh-autosuggestions',
    },
    web: 'https://github.com/zsh-users/zsh-autosuggestions',
  }),
  zshSyntaxHighlighting: p({
    id: 'zshSyntaxHighlighting',
    nombre: 'zsh-syntax-highlighting',
    categoria: 'shell',
    windows: 'wsl',
    linux: true,
    macos: true,
    ejecutables: [],
    archivos: RUTAS_SYNTAX,
    paquetes: {
      brew: 'zsh-syntax-highlighting',
      apt: 'zsh-syntax-highlighting',
      dnf: 'zsh-syntax-highlighting',
      pacman: 'zsh-syntax-highlighting',
    },
    web: 'https://github.com/zsh-users/zsh-syntax-highlighting',
  }),
  bashCompletion: p({
    id: 'bashCompletion',
    nombre: 'bash-completion',
    categoria: 'shell',
    windows: 'wsl',
    linux: true,
    macos: true,
    ejecutables: [],
    archivos: RUTAS_BASH_COMPLETION,
    paquetes: {
      brew: 'bash-completion@2',
      apt: 'bash-completion',
      dnf: 'bash-completion',
      pacman: 'bash-completion',
    },
    web: 'https://github.com/scop/bash-completion',
  }),
  lsd: p({
    id: 'lsd',
    nombre: 'lsd',
    categoria: 'shell',
    windows: 'nativo',
    linux: true,
    macos: true,
    ejecutables: ['lsd'],
    paquetes: { winget: 'lsd-rs.lsd', brew: 'lsd', apt: 'lsd', dnf: 'lsd', pacman: 'lsd' },
    web: 'https://github.com/lsd-rs/lsd',
  }),
  fzf: p({
    id: 'fzf',
    nombre: 'fzf',
    categoria: 'utilidad',
    windows: 'nativo',
    linux: true,
    macos: true,
    ejecutables: ['fzf'],
    paquetes: { winget: 'junegunn.fzf', brew: 'fzf', apt: 'fzf', dnf: 'fzf', pacman: 'fzf' },
    web: 'https://github.com/junegunn/fzf',
  }),
  zoxide: p({
    id: 'zoxide',
    nombre: 'zoxide',
    categoria: 'utilidad',
    windows: 'nativo',
    linux: true,
    macos: true,
    ejecutables: ['zoxide'],
    paquetes: {
      winget: 'ajeetdsouza.zoxide',
      brew: 'zoxide',
      apt: 'zoxide',
      dnf: 'zoxide',
      pacman: 'zoxide',
    },
    web: 'https://github.com/ajeetdsouza/zoxide',
  }),
  bat: p({
    id: 'bat',
    nombre: 'bat',
    categoria: 'utilidad',
    windows: 'nativo',
    linux: true,
    macos: true,
    ejecutables: ['bat', 'batcat'],
    paquetes: { winget: 'sharkdp.bat', brew: 'bat', apt: 'bat', dnf: 'bat', pacman: 'bat' },
    web: 'https://github.com/sharkdp/bat',
  }),
  ripgrep: p({
    id: 'ripgrep',
    nombre: 'ripgrep',
    categoria: 'utilidad',
    windows: 'nativo',
    linux: true,
    macos: true,
    ejecutables: ['rg'],
    paquetes: {
      winget: 'BurntSushi.ripgrep.MSVC',
      brew: 'ripgrep',
      apt: 'ripgrep',
      dnf: 'ripgrep',
      pacman: 'ripgrep',
    },
    web: 'https://github.com/BurntSushi/ripgrep',
  }),
  fd: p({
    id: 'fd',
    nombre: 'fd',
    categoria: 'utilidad',
    windows: 'nativo',
    linux: true,
    macos: true,
    ejecutables: ['fd', 'fdfind'],
    paquetes: { winget: 'sharkdp.fd', brew: 'fd', apt: 'fd-find', dnf: 'fd-find', pacman: 'fd' },
    web: 'https://github.com/sharkdp/fd',
  }),
  eza: p({
    id: 'eza',
    nombre: 'eza',
    categoria: 'utilidad',
    windows: 'nativo',
    linux: true,
    macos: true,
    ejecutables: ['eza'],
    paquetes: { winget: 'eza-community.eza', brew: 'eza', apt: 'eza', pacman: 'eza' },
    web: 'https://github.com/eza-community/eza',
  }),
  delta: p({
    id: 'delta',
    nombre: 'delta',
    categoria: 'utilidad',
    windows: 'nativo',
    linux: true,
    macos: true,
    ejecutables: ['delta'],
    paquetes: {
      winget: 'dandavison.delta',
      brew: 'git-delta',
      apt: 'git-delta',
      dnf: 'git-delta',
      pacman: 'git-delta',
    },
    web: 'https://github.com/dandavison/delta',
  }),
  lazygit: p({
    id: 'lazygit',
    nombre: 'lazygit',
    categoria: 'utilidad',
    windows: 'nativo',
    linux: true,
    macos: true,
    ejecutables: ['lazygit'],
    paquetes: { winget: 'JesseDuffield.lazygit', brew: 'lazygit', pacman: 'lazygit' },
    web: 'https://github.com/jesseduffield/lazygit',
  }),
  tealdeer: p({
    id: 'tealdeer',
    nombre: 'tldr (tealdeer)',
    categoria: 'utilidad',
    windows: 'nativo',
    linux: true,
    macos: true,
    ejecutables: ['tldr'],
    paquetes: {
      winget: 'dbrgn.tealdeer',
      brew: 'tealdeer',
      apt: 'tealdeer',
      dnf: 'tealdeer',
      pacman: 'tealdeer',
    },
    web: 'https://github.com/tealdeer-rs/tealdeer',
  }),
  fastfetch: p({
    id: 'fastfetch',
    nombre: 'fastfetch',
    categoria: 'utilidad',
    windows: 'nativo',
    linux: true,
    macos: true,
    ejecutables: ['fastfetch'],
    paquetes: {
      winget: 'Fastfetch-cli.Fastfetch',
      brew: 'fastfetch',
      apt: 'fastfetch',
      dnf: 'fastfetch',
      pacman: 'fastfetch',
    },
    web: 'https://github.com/fastfetch-cli/fastfetch',
    prueba: ['fastfetch'],
    pruebaWindows: ['fastfetch'],
  }),
  btop: p({
    id: 'btop',
    nombre: 'btop',
    categoria: 'utilidad',
    windows: 'nativo',
    linux: true,
    macos: true,
    ejecutables: ['btop'],
    ejecutablesWindows: ['btop4win'],
    paquetes: {
      winget: 'aristocratos.btop4win',
      brew: 'btop',
      apt: 'btop',
      dnf: 'btop',
      pacman: 'btop',
    },
    web: 'https://github.com/aristocratos/btop',
    prueba: ['btop'],
    pruebaWindows: ['btop4win'],
  }),
  atuin: p({
    id: 'atuin',
    nombre: 'atuin',
    categoria: 'utilidad',
    windows: 'wsl',
    linux: true,
    macos: true,
    ejecutables: ['atuin'],
    // apt: Debian 13 y Ubuntu 25.04 en adelante; dnf: Fedora; en el resto, el script oficial (solo
    // se muestra para copiar: la app nunca lo ejecuta).
    paquetes: { brew: 'atuin', apt: 'atuin', dnf: 'atuin', pacman: 'atuin', oficial: 'atuin' },
    web: 'https://github.com/atuinsh/atuin',
  }),
  pipes: p({
    id: 'pipes',
    nombre: 'pipes.sh',
    categoria: 'efecto',
    windows: 'wsl',
    linux: true,
    macos: true,
    ejecutables: ['pipes.sh'],
    paquetes: { brew: 'pipes-sh' },
    web: 'https://github.com/pipeseroni/pipes.sh',
    prueba: ['pipes.sh'],
  }),
  cbonsai: p({
    id: 'cbonsai',
    nombre: 'cbonsai',
    categoria: 'efecto',
    windows: 'wsl',
    linux: true,
    macos: true,
    ejecutables: ['cbonsai'],
    paquetes: { brew: 'cbonsai', apt: 'cbonsai', dnf: 'cbonsai' },
    web: 'https://gitlab.com/jallbrit/cbonsai',
    prueba: ['cbonsai', '--live', '--infinite'],
  }),
  asciiquarium: p({
    id: 'asciiquarium',
    nombre: 'asciiquarium',
    categoria: 'efecto',
    windows: 'wsl',
    linux: true,
    macos: true,
    ejecutables: ['asciiquarium'],
    paquetes: { brew: 'asciiquarium', dnf: 'asciiquarium', pacman: 'asciiquarium' },
    web: 'https://robobunny.com/projects/asciiquarium/html/',
    prueba: ['asciiquarium'],
  }),
  ttyClock: p({
    id: 'ttyClock',
    nombre: 'tty-clock',
    categoria: 'efecto',
    windows: 'wsl',
    linux: true,
    macos: true,
    ejecutables: ['tty-clock'],
    paquetes: { brew: 'tty-clock', apt: 'tty-clock' },
    web: 'https://github.com/xorg62/tty-clock',
    prueba: ['tty-clock', '-c', '-s'],
  }),
  cmatrix: p({
    id: 'cmatrix',
    nombre: 'cmatrix',
    categoria: 'efecto',
    windows: 'wsl',
    linux: true,
    macos: true,
    ejecutables: ['cmatrix'],
    paquetes: { brew: 'cmatrix', apt: 'cmatrix', dnf: 'cmatrix', pacman: 'cmatrix' },
    web: 'https://github.com/abishekvashok/cmatrix',
    prueba: ['cmatrix'],
  }),
  lavat: p({
    id: 'lavat',
    nombre: 'lavat',
    categoria: 'efecto',
    windows: 'wsl',
    linux: true,
    macos: true,
    ejecutables: ['lavat'],
    paquetes: {},
    web: 'https://github.com/AngelJumbo/lavat',
    prueba: ['lavat'],
  }),
};

export const esIdPieza = (x: unknown): x is IdPieza =>
  typeof x === 'string' && (IDS_PIEZA as readonly string[]).includes(x);

/** Todos los nombres de ejecutable del catálogo (la sonda de WSL los busca con `command -v`). */
export function ejecutablesCatalogo(): string[] {
  const s = new Set<string>();
  for (const id of IDS_PIEZA) for (const e of PIEZAS[id].ejecutables) s.add(e);
  return [...s].sort();
}

/** Comando de instalación tal como se muestra (sin rutas: el ejecutable real se resuelve aparte). */
export interface ComandoPieza {
  gestor: Gestor;
  /** Programa (nombre) y argumentos. Para `oficial` es una línea para copiar. */
  argv: readonly string[];
  /** Línea para mostrar y copiar. */
  texto: string;
  /** Pide `sudo`: no se ejecuta desde la app (se copia o se abre en una terminal visible). */
  sudo: boolean;
}

/**
 * Comando OFICIAL de Oh My Zsh (de su README). Solo se muestra para que la persona lo ejecute ella
 * misma: la app no ejecuta nunca `curl | sh`. En Windows la herramienta de WSL lo instala sin eso,
 * con un commit fijado y verificado.
 */
export const COMANDO_OFICIAL_OHMYZSH =
  'sh -c "$(curl -fsSL https://raw.githubusercontent.com/ohmyzsh/ohmyzsh/master/tools/install.sh)"';

/** Script OFICIAL de atuin (de su documentación): solo se muestra para copiar, nunca se ejecuta. */
export const COMANDO_OFICIAL_ATUIN =
  "curl --proto '=https' --tlsv1.2 -LsSf https://setup.atuin.sh | sh";

/** Comando oficial de las piezas que lo tienen (el de Oh My Zsh es el de respaldo). */
const COMANDOS_OFICIALES: Partial<Record<IdPieza, string>> = {
  ohmyzsh: COMANDO_OFICIAL_OHMYZSH,
  atuin: COMANDO_OFICIAL_ATUIN,
};

/** Argumentos de winget: id exacto, origen oficial, alcance de usuario y sin preguntas. */
export const argsWinget = (id: string): string[] => [
  'install',
  '--id',
  id,
  '--exact',
  '--source',
  'winget',
  '--scope',
  'user',
  ...BANDERAS_ACUERDOS_WINGET,
  '--disable-interactivity',
];

/** Comando de un gestor para una pieza; null si esa pieza no se ofrece por ese gestor. */
export function comandoPieza(id: IdPieza, gestor: Gestor): ComandoPieza | null {
  const paquete = PIEZAS[id].paquetes[gestor];
  if (!paquete || !PAQUETE_VALIDO.test(paquete)) return null;
  const linea = (argv: string[], sudo = false): ComandoPieza => ({
    gestor,
    argv,
    texto: argv.join(' '),
    sudo,
  });
  switch (gestor) {
    case 'winget':
      return linea(['winget', ...argsWinget(paquete)]);
    case 'psgallery':
      return linea(['Install-Module', ...argsModulo(paquete)]);
    case 'brew':
      return linea(['brew', 'install', paquete]);
    case 'apt':
      return linea(['sudo', 'apt-get', 'install', paquete], true);
    case 'dnf':
      return linea(['sudo', 'dnf', 'install', paquete], true);
    case 'pacman':
      return linea(['sudo', 'pacman', '-S', '--needed', paquete], true);
    case 'oficial':
      return {
        gestor,
        argv: [],
        texto: COMANDOS_OFICIALES[id] ?? COMANDO_OFICIAL_OHMYZSH,
        sudo: false,
      };
  }
}

/** Parámetros de `Install-Module` (módulo del catálogo, solo el usuario actual, de la Galería). */
export const argsModulo = (modulo: string): string[] => [
  '-Name',
  modulo,
  '-Scope',
  'CurrentUser',
  '-Repository',
  'PSGallery',
  '-Force',
];

/** Gestores con los que se ofrece una pieza, en orden de preferencia. */
export const gestoresDe = (id: IdPieza): Gestor[] =>
  GESTORES.filter((g) => comandoPieza(id, g) !== null);
