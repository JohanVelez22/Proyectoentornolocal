import { ErrorWolf } from '../errores';
import { BLOQUES_PWSH, esIntegracionPwsh } from '../plataforma/bloquesPwsh';
import { envolverBloque } from './bloqueMarcado';
import {
  ARCHIVOS_SHELL,
  IDS_INTEGRACION,
  INTEGRACIONES,
  type ArchivoShell,
  type IdIntegracion,
} from '../constantesUi';
import { PIEZAS } from './piezasTerminal';

/**
 * Integraciones opcionales en la shell: cada una es UN bloque marcado de WolfCore Dev en un archivo
 * de configuración (`.zshrc`, `.bashrc`, el perfil de PowerShell o `.gitconfig`), que se pone y se
 * quita con vista previa, copia con fecha y escritura atómica. Todo el texto es constante: nada
 * del usuario entra en un bloque. Cada bloque comprueba que el programa exista antes de usarlo.
 */
export { ARCHIVOS_SHELL, IDS_INTEGRACION, INTEGRACIONES, type ArchivoShell, type IdIntegracion };
export const esArchivoShell = (x: unknown): x is ArchivoShell =>
  typeof x === 'string' && (ARCHIVOS_SHELL as readonly string[]).includes(x);
export const esIdIntegracion = (x: unknown): x is IdIntegracion =>
  typeof x === 'string' && (IDS_INTEGRACION as readonly string[]).includes(x);

/** Nombre del archivo dentro del inicio del usuario (los perfiles de PowerShell van aparte). */
export const NOMBRE_ARCHIVO_UNIX: Record<'zshrc' | 'bashrc' | 'gitconfig', string> = {
  zshrc: '.zshrc',
  bashrc: '.bashrc',
  gitconfig: '.gitconfig',
};

/** Alias de listado con iconos: eza si está, si no lsd (igual en Zsh y Bash). */
const ICONOS_LS = [
  'if command -v eza >/dev/null 2>&1; then',
  "  alias ls='eza --icons=auto --group-directories-first'",
  "  alias ll='eza -l --icons=auto --git --group-directories-first'",
  "  alias lt='eza --tree --level=2 --icons=auto'",
  'elif command -v lsd >/dev/null 2>&1; then',
  "  alias ls='lsd --group-dirs first'",
  "  alias ll='lsd -l --group-dirs first'",
  "  alias lt='lsd --tree --depth 2'",
  'fi',
];

/** Carga el primer archivo de la lista que exista (rutas fijas de paquetes del sistema y Homebrew). */
const cargarPrimero = (rutas: readonly string[]): string[] => [
  `for wolf_f in ${rutas.join(' ')}; do`,
  '  if [ -r "$wolf_f" ]; then . "$wolf_f"; break; fi',
  'done',
  'unset wolf_f',
];

const BAT = [
  'if command -v bat >/dev/null 2>&1; then',
  "  alias cat='bat --paging=never --style=plain'",
  'elif command -v batcat >/dev/null 2>&1; then',
  "  alias bat='batcat'",
  "  alias cat='batcat --paging=never --style=plain'",
  'fi',
];

type Unix = 'zshrc' | 'bashrc';

const UNIX: Partial<Record<IdIntegracion, Partial<Record<Unix, readonly string[]>>>> = {
  autocompletado: {
    zshrc: [
      // Oh My Zsh ya llama a compinit; sin él, se carga aquí.
      'if [ -z "$ZSH" ]; then autoload -Uz compinit && compinit; fi',
      "zstyle ':completion:*' menu select",
      ...cargarPrimero(PIEZAS.zshAutosuggestions.archivos ?? []),
    ],
    bashrc: [
      'if [[ $- == *i* ]]; then',
      ...cargarPrimero(PIEZAS.bashCompletion.archivos ?? []).map((l) => `  ${l}`),
      "  bind 'set show-all-if-ambiguous on'",
      "  bind 'set completion-ignore-case on'",
      'fi',
    ],
  },
  // Debe ir al final del .zshrc (el bloque se agrega al final).
  resaltado: {
    zshrc: cargarPrimero(PIEZAS.zshSyntaxHighlighting.archivos ?? []),
  },
  historial: {
    zshrc: [
      'HISTFILE="${HISTFILE:-$HOME/.zsh_history}"',
      'HISTSIZE=50000',
      'SAVEHIST=50000',
      'setopt SHARE_HISTORY INC_APPEND_HISTORY HIST_IGNORE_ALL_DUPS HIST_REDUCE_BLANKS HIST_IGNORE_SPACE',
      'autoload -Uz up-line-or-beginning-search down-line-or-beginning-search',
      'zle -N up-line-or-beginning-search',
      'zle -N down-line-or-beginning-search',
      "bindkey '^[[A' up-line-or-beginning-search",
      "bindkey '^[[B' down-line-or-beginning-search",
    ],
    bashrc: [
      'HISTSIZE=50000',
      'HISTFILESIZE=100000',
      'HISTCONTROL=ignoreboth:erasedups',
      'shopt -s histappend',
      'case ";${PROMPT_COMMAND:-};" in',
      '  *"history -a"*) ;;',
      '  *) PROMPT_COMMAND="history -a; history -n${PROMPT_COMMAND:+; $PROMPT_COMMAND}" ;;',
      'esac',
      'if [[ $- == *i* ]]; then',
      '  bind \'"\\e[A": history-search-backward\'',
      '  bind \'"\\e[B": history-search-forward\'',
      'fi',
    ],
  },
  'iconos-ls': { zshrc: ICONOS_LS, bashrc: ICONOS_LS },
  fzf: {
    // fzf 0.48+ trae la integración (Ctrl+T, Ctrl+R, Alt+C); con uno más viejo no hace nada.
    zshrc: ['if command -v fzf >/dev/null 2>&1; then', '  source <(fzf --zsh 2>/dev/null)', 'fi'],
    bashrc: ['if command -v fzf >/dev/null 2>&1; then', '  eval "$(fzf --bash 2>/dev/null)"', 'fi'],
  },
  zoxide: {
    zshrc: ['if command -v zoxide >/dev/null 2>&1; then', '  eval "$(zoxide init zsh)"', 'fi'],
    bashrc: ['if command -v zoxide >/dev/null 2>&1; then', '  eval "$(zoxide init bash)"', 'fi'],
  },
  bat: { zshrc: BAT, bashrc: BAT },
  // Solo local: atuin no sincroniza nada mientras no se registre una cuenta (`atuin register`).
  // La flecha arriba sigue siendo la del historial normal; atuin va en Ctrl+R.
  atuin: {
    zshrc: [
      'if command -v atuin >/dev/null 2>&1; then',
      '  eval "$(atuin init zsh --disable-up-arrow)"',
      'fi',
    ],
    bashrc: [
      'if command -v atuin >/dev/null 2>&1; then',
      '  eval "$(atuin init bash --disable-up-arrow)"',
      'fi',
    ],
  },
};

/** delta como paginador de git (las secciones se combinan con las que ya tenga el archivo). */
const GIT_DELTA = [
  '[core]',
  '\tpager = delta',
  '[interactive]',
  '\tdiffFilter = delta --color-only',
  '[delta]',
  '\tnavigate = true',
  '[merge]',
  '\tconflictStyle = zdiff3',
];

/** Cuerpo del bloque de una integración en un archivo; error si ese archivo no le corresponde. */
export function cuerpoIntegracion(id: IdIntegracion, archivo: ArchivoShell): readonly string[] {
  const i = INTEGRACIONES[id];
  const invalido = (): ErrorWolf =>
    new ErrorWolf('ia.argumento_invalido', 'Argumento no válido: archivo', { campo: 'archivo' });
  if (!i.archivos.includes(archivo)) throw invalido();
  if (archivo === 'pwsh7' || archivo === 'ps5') {
    if (!esIntegracionPwsh(id)) throw invalido();
    return BLOQUES_PWSH[id];
  }
  if (archivo === 'gitconfig') {
    if (id !== 'delta') throw invalido();
    return GIT_DELTA;
  }
  const c = UNIX[id]?.[archivo];
  if (!c) throw invalido();
  return c;
}

/** El bloque completo con sus marcas. */
export const bloqueIntegracion = (id: IdIntegracion, archivo: ArchivoShell): string =>
  envolverBloque(INTEGRACIONES[id].marca, cuerpoIntegracion(id, archivo));
