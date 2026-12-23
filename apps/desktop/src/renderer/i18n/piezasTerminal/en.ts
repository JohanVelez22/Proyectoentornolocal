import type { TextosPiezasTerminal } from './es';

export const piezasTerminalEn: TextosPiezasTerminal = {
  lista: {
    nombre: 'Terminal utilities',
    descripcion:
      'fzf, zoxide, bat, ripgrep, eza, delta and more, with their shell integration, plus fun effects to try.',
  },
  codigos: {
    'herramientas.pieza_no_disponible':
      'That item is not offered on this system or with that manager.',
    'herramientas.pieza_gestor_ausente':
      '{gestor} was not found on this computer: install it or choose another manager.',
    'herramientas.pieza_requiere_terminal':
      'This needs permissions (sudo): open it in a terminal with the command and run it yourself.',
    'herramientas.pieza_instalacion_fallo':
      'The installation did not finish correctly (code {codigo}).',
    'herramientas.pieza_no_instalada': 'Install it first to try it.',
    'herramientas.pieza_ocupado': 'An installation is already running: wait for it to finish.',
  },
  ui: {
    introPersonalizar:
      'Autocompletion, icons when listing and history for PowerShell, Zsh and Bash. Each item is installed with an official manager and enabled with a marked block in its configuration file, with preview and backup.',
    introUtilidades:
      'Very useful command-line tools and a few fun effects. They are installed with official managers that verify integrity; anything that needs permissions is run by you in a terminal.',
    titulo: 'Autocompletion, icons and history',
    destino: 'Where',
    esteEquipo: 'This computer',
    wslDe: (distro: string) => `WSL: ${distro}`,
    sinWsl:
      'On Windows, Zsh, Bash and the effects work inside WSL. Install a distribution with the WSL tool to use them here.',
    usuarioWsl: (usuario: string) => `Distribution user: ${usuario}`,
    cargando: 'Checking what is installed…',
    seccionInstalar: 'Install',
    seccionConfigurar: 'Enable in the shell',
    seccionUtilidades: 'Utilities',
    seccionIntegracion: 'Shell integration (optional)',
    seccionEfectos: 'Fun effects',
    funcionaEn: 'Works on:',
    soloWslChip: 'Windows (WSL only)',
    avisoSoloWsl:
      'On Windows it only works inside WSL: choose a distribution under “Where” to install it.',
    noDisponible: 'Not available on this system.',
    instalado: (version: string) => `Installed (version ${version})`,
    instaladoSinVersion: 'Installed',
    noInstalado: 'Not installed',
    instalarCon: (gestor: string) => `Install with ${gestor}`,
    sinGestor: 'There is no official manager to install it here: see the project page.',
    paginaOficial: 'Official page',
    asiSeVe: 'What it looks like',
    probar: 'Try it',
    probarAyuda: 'It opens in a separate terminal. To exit, press q or Ctrl+C.',
    probando: 'A terminal with the effect was opened.',
    comandoApp: 'Exactly this command will run, without administrator permissions:',
    comandoTerminal:
      'It needs permissions (sudo): a terminal will open with this command and you will run it there.',
    comandoCopiar: 'Copy it and run it yourself in your terminal (the app does not run it).',
    acuerdosWinget: (nombre: string, id: string) =>
      `The license agreements of ${nombre} (${id}) and of the winget source will be accepted.`,
    comandoExacto: 'Exact command that will run:',
    instalarAhora: 'Install',
    instalando: 'Installing…',
    abrirTerminal: 'Open terminal with the command',
    terminalAbierta: 'A terminal with the command was opened. Check again when it finishes.',
    instaladoOk: 'Installation finished. Open a new terminal to use it.',
    comprobar: 'Check again',
    archivo: 'File',
    activo: 'Enabled',
    vistaPrevia: 'Preview',
    quitar: 'Remove',
    aplicarPoner: 'Enable',
    aplicarQuitar: 'Remove the block',
    sinCambios: 'No changes: the file is already like this.',
    aplicado: 'File updated. Open a new terminal to see it.',
    copia: (ruta: string) => `Backup of the previous file: ${ruta}`,
    modoNoRestaurado:
      'The file permissions inside WSL could not be restored: check them with ls -l.',
    usa: (nombres: string) => `Needs: ${nombres}`,
    nota: 'WolfCore Dev only writes a block between “# >>> WolfCore Dev” markers and leaves the rest unchanged. Removing it returns the file to how it was.',
    esteEquipoWindows: 'Windows (this computer)',
    destinoAyuda:
      'Choose where it is installed: on this Windows or inside a WSL Linux distribution.',
    instalarEnWsl: (distro: string) => `Install in WSL (${distro})`,
    instalarWslPrimero: 'Install WSL first',
    scriptOficial: 'Official script',
  },
  piezas: {
    psreadline: 'History predictions while you type, Tab menus and search.',
    terminalIcons: 'Icons and colors by file type when listing folders in PowerShell.',
    psfzf: 'Connects fzf to PowerShell: Ctrl+R for history and Ctrl+T for files.',
    poshGit: 'Git status in the prompt and Tab completion for git commands.',
    completionPredictor:
      'Predictions from PowerShell’s own completion, in the PSReadLine list (PowerShell 7.2 or later).',
    zsh: 'Modern shell with advanced completion; the base for Oh My Zsh.',
    ohmyzsh: 'Configuration framework for Zsh with themes and plugins.',
    zshAutosuggestions: 'Suggests the command in gray from your history; accept it with →.',
    zshSyntaxHighlighting: 'Colors commands as you type them and marks errors.',
    bashCompletion: 'Tab completion for hundreds of programs in Bash.',
    lsd: 'ls with icons and colors (an alternative to eza).',
    fzf: 'Fuzzy finder for files, history and any list.',
    zoxide: 'Smarter cd: z project jumps to the folder you use most.',
    bat: 'cat with syntax highlighting and line numbers.',
    ripgrep: 'Very fast text search in folders (rg).',
    fd: 'Find files by name, simpler and faster than find.',
    eza: 'Modern ls with icons, colors and Git status.',
    delta: 'Readable Git diffs, with colors and highlighting.',
    lazygit: 'Keyboard-driven Git interface in the terminal.',
    tealdeer: 'tldr: short, practical examples for each command.',
    fastfetch: 'System summary with the operating system logo.',
    btop: 'CPU, memory, disk, network and process monitor (btop4win on Windows).',
    atuin: 'Full-text searchable history in SQLite; here local only, no sync.',
    pipes: 'Colorful pipes growing across the screen.',
    cbonsai: 'A bonsai tree growing in the terminal.',
    asciiquarium: 'An animated ASCII aquarium.',
    ttyClock: 'Big digital clock in the terminal.',
    cmatrix: 'The green Matrix rain.',
    lavat: 'Animated lava lamp.',
  },
  integraciones: {
    'ps-autocompletado':
      'List predictions while you type and a Tab menu (PSReadLine 2.2 or later).',
    'ps-historial':
      'History without duplicates, saved right away; the arrows search by what you already typed.',
    'ps-iconos': 'Loads Terminal-Icons when PowerShell starts.',
    'ps-git':
      'Loads posh-git when PowerShell opens (if you use Oh My Posh, its prompt still rules).',
    'ps-predictor':
      'Loads CompletionPredictor and turns on plugin predictions (PowerShell 7 only).',
    autocompletado:
      'Zsh: completion menu and zsh-autosuggestions. Bash: bash-completion and case-insensitive Tab.',
    resaltado: 'Loads zsh-syntax-highlighting (goes at the end of the file).',
    historial:
      'Large history shared between terminals and without duplicates; the arrows search by what you already typed.',
    'iconos-ls': 'ls, ll and lt with icons using eza (or lsd if eza is missing).',
    fzf: 'Ctrl+R searches the history and Ctrl+T the files.',
    zoxide: 'Enables the z command to jump between folders.',
    bat: 'cat uses bat instead (on Debian and Ubuntu it is called batcat).',
    delta: 'Git uses delta to show diffs (in .gitconfig).',
    atuin: 'Ctrl+R with atuin, local only: nothing is synced unless you create an account.',
  },
};
