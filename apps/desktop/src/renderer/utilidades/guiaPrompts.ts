import { sistemaDe, type SistemaGrabacion } from './grabadora';

/**
 * Guía de prompts de terminal (G3s): qué programa corresponde a cada sistema y los comandos
 * OFICIALES de cada paso. Son solo texto para copiar y pegar en la terminal de la persona:
 * WolfCore Dev no ejecuta ninguno desde esta guía (en Windows, el panel de Oh My Posh sí instala
 * y escribe el perfil, con sus propias comprobaciones). Los textos explicativos están en i18n;
 * aquí no hay nada que traducir (comandos y páginas oficiales son iguales en todos los idiomas).
 */
export type SistemaPrompt = SistemaGrabacion;
export type ProgramaPrompt = 'ohmyposh' | 'ohmyzsh' | 'ohmybash';

export const SISTEMAS_PROMPT: readonly SistemaPrompt[] = ['windows', 'macos', 'linux'];

/** Sistema sugerido según `navigator.platform` (lo que no es Windows ni macOS es Linux). */
export const sistemaPromptDe = (plataforma: string): SistemaPrompt => sistemaDe(plataforma);

/** Programas de cada sistema: Linux admite Zsh o Bash; Oh My Bash también sirve en WSL. */
export const PROGRAMAS_POR_SISTEMA: Record<SistemaPrompt, readonly ProgramaPrompt[]> = {
  windows: ['ohmyposh'],
  macos: ['ohmyzsh'],
  linux: ['ohmyzsh', 'ohmybash'],
};

export interface SitioOficial {
  /** Texto del botón (el dominio, igual en todos los idiomas). */
  etiqueta: string;
  /** Siempre https. */
  url: string;
}

export const SITIOS_OFICIALES: Record<ProgramaPrompt, SitioOficial> = {
  ohmyposh: { etiqueta: 'ohmyposh.dev', url: 'https://ohmyposh.dev/docs/installation/windows' },
  ohmyzsh: { etiqueta: 'ohmyz.sh', url: 'https://ohmyz.sh/' },
  ohmybash: {
    etiqueta: 'github.com/ohmybash/oh-my-bash',
    url: 'https://github.com/ohmybash/oh-my-bash',
  },
};

export const SITIO_NERD_FONTS: SitioOficial = {
  etiqueta: 'nerdfonts.com',
  url: 'https://www.nerdfonts.com/font-downloads',
};

/** Pasos de una guía; cada uno lleva sus comandos. */
export interface GuiaPrompt {
  programa: ProgramaPrompt;
  requisitos: readonly string[];
  instalar: readonly string[];
  fuente: readonly string[];
  activar: readonly string[];
  volver: readonly string[];
  /** Solo Zsh en Linux: volver a Bash como shell predeterminada. */
  volverShell?: readonly string[];
}

const INSTALAR_ZSH =
  'sh -c "$(curl -fsSL https://raw.githubusercontent.com/ohmyzsh/ohmyzsh/master/tools/install.sh)"';
const INSTALAR_BASH =
  'bash -c "$(curl -fsSL https://raw.githubusercontent.com/ohmybash/oh-my-bash/master/tools/install.sh)"';

const FUENTE_LINUX: readonly string[] = [
  'mkdir -p ~/.local/share/fonts',
  'curl -fL -o /tmp/Meslo.zip https://github.com/ryanoasis/nerd-fonts/releases/latest/download/Meslo.zip',
  'unzip -o /tmp/Meslo.zip -d ~/.local/share/fonts',
  'fc-cache -fv',
];

export function guiaPrompt(sistema: SistemaPrompt, programa: ProgramaPrompt): GuiaPrompt | null {
  if (!PROGRAMAS_POR_SISTEMA[sistema].includes(programa)) return null;
  if (programa === 'ohmyposh') {
    return {
      programa,
      requisitos: ['winget --version'],
      instalar: ['winget install JanDeDobbeleer.OhMyPosh -s winget'],
      fuente: ['oh-my-posh font install meslo'],
      activar: [
        'notepad $PROFILE',
        'oh-my-posh init pwsh --config "$env:POSH_THEMES_PATH\\jandedobbeleer.omp.json" | Invoke-Expression',
      ],
      volver: ['winget uninstall JanDeDobbeleer.OhMyPosh'],
    };
  }
  if (programa === 'ohmyzsh') {
    return sistema === 'macos'
      ? {
          programa,
          requisitos: ['zsh --version', 'git --version'],
          instalar: [INSTALAR_ZSH],
          fuente: ['brew install --cask font-meslo-lg-nerd-font'],
          activar: ['open -e ~/.zshrc', 'ZSH_THEME="agnoster"'],
          volver: ['uninstall_oh_my_zsh'],
        }
      : {
          programa,
          requisitos: [
            'sudo apt install zsh git curl unzip',
            'sudo dnf install zsh git curl unzip',
          ],
          instalar: [INSTALAR_ZSH],
          fuente: FUENTE_LINUX,
          activar: ['nano ~/.zshrc', 'ZSH_THEME="agnoster"'],
          volver: ['uninstall_oh_my_zsh'],
          volverShell: ['chsh -s "$(command -v bash)"'],
        };
  }
  return {
    programa,
    requisitos: [
      'bash --version',
      'sudo apt install git curl unzip',
      'sudo dnf install git curl unzip',
    ],
    instalar: [INSTALAR_BASH],
    fuente: FUENTE_LINUX,
    activar: ['nano ~/.bashrc', 'OSH_THEME="font"'],
    volver: ['uninstall_oh_my_bash'],
  };
}
