/**
 * Temas de la interfaz con nombre (ronda usuario): paletas y su resolución a los tokens que usa la
 * aplicación (superficies, textos, estados, acento, selección, editor de código).
 *
 * Paletas de terceros: se toman los colores publicados en el repositorio oficial de cada una (todas
 * con licencia MIT, atribuidas en `ORIGENES` y en Ajustes › Acerca de). Las superficies intermedias
 * que la paleta no define (p. ej. la tarjeta o el menú flotante) salen de sus propios tonos.
 *
 * Contraste: `resolverTema` ajusta cada color de texto, de estado y el acento lo mínimo necesario
 * (pasos de 1 % hacia el blanco o el negro, `asegurar`) para que llegue a WCAG AA sobre todas las
 * superficies del tema (y sobre cada parada del degradado), y deja anotado en `ajustes` qué cambió
 * y desde qué valor. Los temas WolfCore (`claro`, `oscuro`) se fijan tal cual: sus valores ya se
 * comprobaban y siguen comprobándose en las pruebas de contraste.
 */
// Directo de las constantes (sin imports): el índice de @pel/core arrastra todo el núcleo.
import { shallowRef } from 'vue';
import {
  esTemaPropio,
  IDS_TEMAS,
  TEMAS_DEGRADADO,
  temaEsOscuro,
  type IdTema,
  type IdTemaIntegrado,
  type TemaPropio,
} from '../../../../packages/core/src/constantesUi';
import { SUPERFICIES } from '../shared/superficies';
import { COLORES_EDITOR, type ColoresEditor } from './utilidades/coloresEditor';
import {
  asegurar,
  contraste,
  contrasteMinimo,
  esColorOscuro,
  fundir,
  mezclar,
  rgb,
  textoSobre,
} from './utilidades/colores';

export type GrupoTema = 'claro' | 'oscuro' | 'degradado';

/** De dónde sale una paleta de terceros (se muestra en la galería y en Acerca de). */
export interface OrigenPaleta {
  nombre: string;
  autor: string;
  licencia: 'MIT';
  url: string;
}

export const ORIGENES = {
  dracula: {
    nombre: 'Dracula',
    autor: 'Zeno Rocha',
    licencia: 'MIT',
    url: 'https://github.com/dracula/dracula-theme',
  },
  nord: {
    nombre: 'Nord',
    autor: 'Sven Greb (Arctic Ice Studio)',
    licencia: 'MIT',
    url: 'https://github.com/nordtheme/nord',
  },
  catppuccin: {
    nombre: 'Catppuccin',
    autor: 'Catppuccin',
    licencia: 'MIT',
    url: 'https://github.com/catppuccin/palette',
  },
  solarized: {
    nombre: 'Solarized',
    autor: 'Ethan Schoonover',
    licencia: 'MIT',
    url: 'https://github.com/altercation/solarized',
  },
  gruvbox: {
    nombre: 'Gruvbox',
    autor: 'Pavel Pertsev (morhetz)',
    licencia: 'MIT',
    url: 'https://github.com/morhetz/gruvbox',
  },
  tokyoNight: {
    nombre: 'Tokyo Night',
    autor: 'enkia',
    licencia: 'MIT',
    url: 'https://github.com/enkia/tokyo-night-vscode-theme',
  },
  one: {
    nombre: 'Atom One',
    autor: 'GitHub Inc. (Atom)',
    licencia: 'MIT',
    url: 'https://github.com/atom/atom/tree/master/packages/one-dark-syntax',
  },
  rosePine: {
    nombre: 'Ros\u00e9 Pine',
    autor: 'Ros\u00e9 Pine',
    licencia: 'MIT',
    url: 'https://github.com/rose-pine/palette',
  },
  primer: {
    nombre: 'Primer',
    autor: 'GitHub Inc.',
    licencia: 'MIT',
    url: 'https://github.com/primer/primitives',
  },
  everforest: {
    nombre: 'Everforest',
    autor: 'sainnhe',
    licencia: 'MIT',
    url: 'https://github.com/sainnhe/everforest',
  },
  kanagawa: {
    nombre: 'Kanagawa',
    autor: 'Tommaso Laurenzi (rebelot)',
    licencia: 'MIT',
    url: 'https://github.com/rebelot/kanagawa.nvim',
  },
  ayu: {
    nombre: 'ayu',
    autor: 'Ike Ku (dempfi)',
    licencia: 'MIT',
    url: 'https://github.com/ayu-theme/ayu-colors',
  },
} as const satisfies Record<string, OrigenPaleta>;

/** Colores de sintaxis del editor de código. */
interface Sintaxis {
  comentario: string;
  palabra: string;
  cadena: string;
  numero: string;
  funcion: string;
  etiqueta: string;
  atributo: string;
}

/** Paleta de partida de un tema (colores tal como los publica su autor). */
interface Paleta {
  /** Nombre propio (Dracula, Nord…); los temas WolfCore y los propios se traducen. */
  nombre?: string;
  origen?: OrigenPaleta;
  /** Paradas del degradado del fondo (de arriba a la izquierda hacia abajo a la derecha). */
  degradado?: readonly [string, string, string];
  pagina: string;
  lateral: string;
  tarjeta: string;
  elevada: string;
  flotante: string;
  hundida: string;
  borde: string;
  texto: string;
  texto2: string;
  texto3: string;
  acento: string;
  ok: string;
  aviso: string;
  error: string;
  info: string;
  sintaxis: Sintaxis;
}

const SINTAXIS_CLARA: Sintaxis = {
  comentario: COLORES_EDITOR.claro.comentario,
  palabra: COLORES_EDITOR.claro.palabra,
  cadena: COLORES_EDITOR.claro.cadena,
  numero: COLORES_EDITOR.claro.numero,
  funcion: COLORES_EDITOR.claro.funcion,
  etiqueta: COLORES_EDITOR.claro.etiqueta,
  atributo: COLORES_EDITOR.claro.atributo,
};
const SINTAXIS_OSCURA: Sintaxis = {
  comentario: COLORES_EDITOR.oscuro.comentario,
  palabra: COLORES_EDITOR.oscuro.palabra,
  cadena: COLORES_EDITOR.oscuro.cadena,
  numero: COLORES_EDITOR.oscuro.numero,
  funcion: COLORES_EDITOR.oscuro.funcion,
  etiqueta: COLORES_EDITOR.oscuro.etiqueta,
  atributo: COLORES_EDITOR.oscuro.atributo,
};

/** Paletas de los temas que no son WolfCore. */
const PALETAS: Record<Exclude<IdTemaIntegrado, 'claro' | 'oscuro'>, Paleta> = {
  // ---------------------------------------------------------------- Claros
  'catppuccin-latte': {
    nombre: 'Catppuccin Latte',
    origen: ORIGENES.catppuccin,
    pagina: '#e6e9ef', // mantle
    lateral: '#dce0e8', // crust
    tarjeta: '#eff1f5', // base
    elevada: '#eff1f5',
    flotante: '#eff1f5',
    hundida: '#e6e9ef',
    borde: '#ccd0da', // surface0
    texto: '#4c4f69',
    texto2: '#5c5f77', // subtext1
    texto3: '#6c6f85', // subtext0
    acento: '#8839ef', // mauve
    ok: '#40a02b',
    aviso: '#df8e1d',
    error: '#d20f39',
    info: '#1e66f5',
    sintaxis: {
      comentario: '#7c7f93',
      palabra: '#8839ef',
      cadena: '#40a02b',
      numero: '#fe640b',
      funcion: '#1e66f5',
      etiqueta: '#e64553',
      atributo: '#df8e1d',
    },
  },
  'solarized-claro': {
    nombre: 'Solarized Light',
    origen: ORIGENES.solarized,
    pagina: '#eee8d5', // base2
    lateral: mezclar('#eee8d5', -0.03),
    tarjeta: '#fdf6e3', // base3
    elevada: '#fdf6e3',
    flotante: '#fdf6e3',
    hundida: '#eee8d5',
    borde: mezclar('#eee8d5', -0.08),
    texto: '#586e75', // base01
    texto2: '#657b83', // base00
    texto3: '#93a1a1', // base1
    acento: '#268bd2',
    ok: '#859900',
    aviso: '#b58900',
    error: '#dc322f',
    info: '#268bd2',
    sintaxis: {
      comentario: '#93a1a1',
      palabra: '#859900',
      cadena: '#2aa198',
      numero: '#d33682',
      funcion: '#268bd2',
      etiqueta: '#cb4b16',
      atributo: '#b58900',
    },
  },
  'gruvbox-claro': {
    nombre: 'Gruvbox Light',
    origen: ORIGENES.gruvbox,
    pagina: '#f2e5bc', // bg0_s
    lateral: '#ebdbb2', // bg1
    tarjeta: '#fbf1c7', // bg0
    elevada: '#f9f5d7', // bg0_h
    flotante: '#f9f5d7',
    hundida: '#ebdbb2',
    borde: '#d5c4a1', // bg2
    texto: '#3c3836',
    texto2: '#504945', // fg2
    texto3: '#7c6f64', // fg4
    acento: '#076678', // blue
    ok: '#79740e',
    aviso: '#b57614',
    error: '#9d0006',
    info: '#076678',
    sintaxis: {
      comentario: '#928374',
      palabra: '#9d0006',
      cadena: '#79740e',
      numero: '#8f3f71',
      funcion: '#427b58',
      etiqueta: '#076678',
      atributo: '#af3a03',
    },
  },
  'one-light': {
    nombre: 'One Light',
    origen: ORIGENES.one,
    pagina: '#f0f0f1',
    lateral: '#e5e5e6',
    tarjeta: '#fafafa',
    elevada: '#fafafa',
    flotante: '#fafafa',
    hundida: '#f0f0f1',
    borde: '#dbdbdc',
    texto: '#383a42',
    texto2: '#4f525e',
    texto3: '#696c77',
    acento: '#4078f2',
    ok: '#50a14f',
    aviso: '#c18401',
    error: '#e45649',
    info: '#0184bc',
    sintaxis: {
      comentario: '#a0a1a7',
      palabra: '#a626a4',
      cadena: '#50a14f',
      numero: '#986801',
      funcion: '#4078f2',
      etiqueta: '#e45649',
      atributo: '#986801',
    },
  },
  'rose-pine-dawn': {
    nombre: 'Ros\u00e9 Pine Dawn',
    origen: ORIGENES.rosePine,
    pagina: '#faf4ed', // base
    lateral: '#f2e9e1', // overlay
    tarjeta: '#fffaf3', // surface
    elevada: '#fffaf3',
    flotante: '#fffaf3',
    hundida: '#f4ede8', // highlight low
    borde: '#dfdad9', // highlight med
    texto: '#575279',
    texto2: '#797593', // subtle
    texto3: '#9893a5', // muted
    acento: '#286983', // pine
    ok: '#56949f', // foam
    aviso: '#ea9d34', // gold
    error: '#b4637a', // love
    info: '#907aa9', // iris
    sintaxis: {
      comentario: '#9893a5',
      palabra: '#286983',
      cadena: '#ea9d34',
      numero: '#d7827e',
      funcion: '#d7827e',
      etiqueta: '#56949f',
      atributo: '#907aa9',
    },
  },
  'primer-claro': {
    nombre: 'Primer Light',
    origen: ORIGENES.primer,
    pagina: '#f6f8fa', // canvas.subtle
    lateral: mezclar('#f6f8fa', -0.02),
    tarjeta: '#ffffff', // canvas.default
    elevada: '#ffffff',
    flotante: '#ffffff',
    hundida: '#f6f8fa',
    borde: '#d0d7de', // border.default
    texto: '#1f2328', // fg.default
    texto2: '#424a53',
    texto3: '#656d76', // fg.muted
    acento: '#0969da', // accent.fg
    ok: '#1a7f37',
    aviso: '#9a6700',
    error: '#d1242f',
    info: '#0969da',
    sintaxis: {
      comentario: '#6e7781',
      palabra: '#cf222e',
      cadena: '#0a3069',
      numero: '#0550ae',
      funcion: '#8250df',
      etiqueta: '#116329',
      atributo: '#953800',
    },
  },
  'everforest-claro': {
    nombre: 'Everforest Light',
    origen: ORIGENES.everforest,
    pagina: '#f4f0d9', // bg1
    lateral: '#efebd4', // bg2
    tarjeta: '#fdf6e3', // bg0
    elevada: '#fdf6e3',
    flotante: '#fdf6e3',
    hundida: '#efebd4',
    borde: '#e0dcc7', // bg4
    texto: '#5c6a72', // fg
    texto2: '#829181', // grey2
    texto3: '#939f91', // grey1
    acento: '#8da101', // green
    ok: '#8da101',
    aviso: '#dfa000',
    error: '#f85552',
    info: '#3a94c5',
    sintaxis: {
      comentario: '#939f91',
      palabra: '#f85552',
      cadena: '#dfa000',
      numero: '#df69ba',
      funcion: '#8da101',
      etiqueta: '#f57d26',
      atributo: '#35a77c',
    },
  },
  'ayu-claro': {
    nombre: 'ayu Light',
    origen: ORIGENES.ayu,
    pagina: '#f3f4f5',
    lateral: '#eceef0',
    tarjeta: '#fafafa', // bg
    elevada: '#fafafa',
    flotante: '#fafafa',
    hundida: '#f3f4f5',
    borde: '#e1e4e8',
    texto: '#5c6773', // fg
    texto2: '#5c6773',
    texto3: '#8a9199',
    acento: '#ff6a00', // accent
    ok: '#86b300',
    aviso: '#f29718',
    error: '#ff3333',
    info: '#399ee6',
    sintaxis: {
      comentario: '#abb0b6',
      palabra: '#fa6e32',
      cadena: '#86b300',
      numero: '#a37acc',
      funcion: '#f29718',
      etiqueta: '#55b4d4',
      atributo: '#399ee6',
    },
  },
  // ---------------------------------------------------------------- Oscuros
  dracula: {
    nombre: 'Dracula',
    origen: ORIGENES.dracula,
    pagina: '#282a36', // background
    lateral: '#21222c',
    tarjeta: mezclar('#282a36', 0.04),
    elevada: '#343746',
    flotante: '#343746',
    hundida: '#191a21',
    borde: '#44475a', // current line
    texto: '#f8f8f2', // foreground
    texto2: mezclar('#f8f8f2', -0.18),
    texto3: '#6272a4', // comment
    acento: '#bd93f9', // purple
    ok: '#50fa7b',
    aviso: '#ffb86c',
    error: '#ff5555',
    info: '#8be9fd',
    sintaxis: {
      comentario: '#6272a4',
      palabra: '#ff79c6',
      cadena: '#f1fa8c',
      numero: '#bd93f9',
      funcion: '#50fa7b',
      etiqueta: '#ff79c6',
      atributo: '#8be9fd',
    },
  },
  nord: {
    nombre: 'Nord',
    origen: ORIGENES.nord,
    pagina: '#2e3440', // nord0
    lateral: mezclar('#2e3440', -0.08),
    tarjeta: '#3b4252', // nord1
    elevada: '#3b4252',
    flotante: '#3b4252',
    hundida: mezclar('#2e3440', -0.12),
    borde: '#4c566a', // nord3
    texto: '#eceff4', // nord6
    texto2: '#d8dee9', // nord4
    texto3: '#616e88', // comentario de Nord
    acento: '#88c0d0', // nord8
    ok: '#a3be8c',
    aviso: '#ebcb8b',
    error: '#bf616a',
    info: '#81a1c1',
    sintaxis: {
      comentario: '#616e88',
      palabra: '#81a1c1',
      cadena: '#a3be8c',
      numero: '#b48ead',
      funcion: '#88c0d0',
      etiqueta: '#81a1c1',
      atributo: '#8fbcbb',
    },
  },
  'catppuccin-frappe': {
    nombre: 'Catppuccin Frapp\u00e9',
    origen: ORIGENES.catppuccin,
    pagina: '#292c3c', // mantle
    lateral: '#232634', // crust
    tarjeta: '#303446', // base
    elevada: '#303446',
    flotante: '#303446',
    hundida: '#232634',
    borde: '#51576d', // surface1
    texto: '#c6d0f5',
    texto2: '#b5bfe2',
    texto3: '#a5adce',
    acento: '#ca9ee6',
    ok: '#a6d189',
    aviso: '#e5c890',
    error: '#e78284',
    info: '#8caaee',
    sintaxis: {
      comentario: '#949cbb',
      palabra: '#ca9ee6',
      cadena: '#a6d189',
      numero: '#ef9f76',
      funcion: '#8caaee',
      etiqueta: '#ea999c',
      atributo: '#e5c890',
    },
  },
  'catppuccin-macchiato': {
    nombre: 'Catppuccin Macchiato',
    origen: ORIGENES.catppuccin,
    pagina: '#1e2030',
    lateral: '#181926',
    tarjeta: '#24273a',
    elevada: '#24273a',
    flotante: '#24273a',
    hundida: '#181926',
    borde: '#494d64',
    texto: '#cad3f5',
    texto2: '#b8c0e0',
    texto3: '#a5adcb',
    acento: '#c6a0f6',
    ok: '#a6da95',
    aviso: '#eed49f',
    error: '#ed8796',
    info: '#8aadf4',
    sintaxis: {
      comentario: '#939ab7',
      palabra: '#c6a0f6',
      cadena: '#a6da95',
      numero: '#f5a97f',
      funcion: '#8aadf4',
      etiqueta: '#ee99a0',
      atributo: '#eed49f',
    },
  },
  'catppuccin-mocha': {
    nombre: 'Catppuccin Mocha',
    origen: ORIGENES.catppuccin,
    pagina: '#181825',
    lateral: '#11111b',
    tarjeta: '#1e1e2e',
    elevada: '#1e1e2e',
    flotante: '#1e1e2e',
    hundida: '#11111b',
    borde: '#45475a',
    texto: '#cdd6f4',
    texto2: '#bac2de',
    texto3: '#a6adc8',
    acento: '#cba6f7',
    ok: '#a6e3a1',
    aviso: '#f9e2af',
    error: '#f38ba8',
    info: '#89b4fa',
    sintaxis: {
      comentario: '#9399b2',
      palabra: '#cba6f7',
      cadena: '#a6e3a1',
      numero: '#fab387',
      funcion: '#89b4fa',
      etiqueta: '#eba0ac',
      atributo: '#f9e2af',
    },
  },
  'solarized-oscuro': {
    nombre: 'Solarized Dark',
    origen: ORIGENES.solarized,
    pagina: '#002b36', // base03
    lateral: mezclar('#002b36', -0.2),
    tarjeta: '#073642', // base02
    elevada: '#073642',
    flotante: '#073642',
    hundida: mezclar('#002b36', -0.25),
    borde: mezclar('#073642', 0.12),
    texto: '#93a1a1', // base1
    texto2: '#839496', // base0
    texto3: '#657b83', // base00
    acento: '#268bd2',
    ok: '#859900',
    aviso: '#b58900',
    error: '#dc322f',
    info: '#2aa198',
    sintaxis: {
      comentario: '#586e75',
      palabra: '#859900',
      cadena: '#2aa198',
      numero: '#d33682',
      funcion: '#268bd2',
      etiqueta: '#cb4b16',
      atributo: '#b58900',
    },
  },
  'gruvbox-oscuro': {
    nombre: 'Gruvbox Dark',
    origen: ORIGENES.gruvbox,
    pagina: '#282828', // bg0
    lateral: '#1d2021', // bg0_h
    tarjeta: '#32302f', // bg0_s
    elevada: '#3c3836', // bg1
    flotante: '#3c3836',
    hundida: '#1d2021',
    borde: '#504945', // bg2
    texto: '#ebdbb2',
    texto2: '#d5c4a1',
    texto3: '#a89984',
    acento: '#fe8019', // orange
    ok: '#b8bb26',
    aviso: '#fabd2f',
    error: '#fb4934',
    info: '#83a598',
    sintaxis: {
      comentario: '#928374',
      palabra: '#fb4934',
      cadena: '#b8bb26',
      numero: '#d3869b',
      funcion: '#fabd2f',
      etiqueta: '#8ec07c',
      atributo: '#83a598',
    },
  },
  'tokyo-night': {
    nombre: 'Tokyo Night',
    origen: ORIGENES.tokyoNight,
    pagina: '#1a1b26', // bg
    lateral: '#16161e', // bg_dark
    tarjeta: '#1f2335',
    elevada: '#24283b',
    flotante: '#292e42', // bg_highlight
    hundida: '#16161e',
    borde: '#3b4261', // fg_gutter
    texto: '#c0caf5',
    texto2: '#a9b1d6',
    texto3: '#737aa2', // dark5
    acento: '#7aa2f7',
    ok: '#9ece6a',
    aviso: '#e0af68',
    error: '#f7768e',
    info: '#7dcfff',
    sintaxis: {
      comentario: '#565f89',
      palabra: '#bb9af7',
      cadena: '#9ece6a',
      numero: '#ff9e64',
      funcion: '#7aa2f7',
      etiqueta: '#f7768e',
      atributo: '#73daca',
    },
  },
  'one-dark': {
    nombre: 'One Dark',
    origen: ORIGENES.one,
    pagina: '#282c34',
    lateral: '#21252b',
    tarjeta: '#2c313a',
    elevada: '#2c313a',
    flotante: '#333842',
    hundida: '#1e2227',
    borde: '#3e4451',
    texto: '#d7dae0',
    texto2: '#abb2bf',
    texto3: '#7f848e',
    acento: '#61afef',
    ok: '#98c379',
    aviso: '#e5c07b',
    error: '#e06c75',
    info: '#56b6c2',
    sintaxis: {
      comentario: '#7f848e',
      palabra: '#c678dd',
      cadena: '#98c379',
      numero: '#d19a66',
      funcion: '#61afef',
      etiqueta: '#e06c75',
      atributo: '#d19a66',
    },
  },
  'rose-pine': {
    nombre: 'Ros\u00e9 Pine',
    origen: ORIGENES.rosePine,
    pagina: '#191724', // base
    lateral: '#1f1d2e', // surface
    tarjeta: '#1f1d2e',
    elevada: '#26233a', // overlay
    flotante: '#26233a',
    hundida: mezclar('#191724', -0.2),
    borde: '#403d52', // highlight med
    texto: '#e0def4',
    texto2: '#908caa', // subtle
    texto3: '#6e6a86', // muted
    acento: '#ebbcba', // rose
    ok: '#9ccfd8', // foam
    aviso: '#f6c177', // gold
    error: '#eb6f92', // love
    info: '#c4a7e7', // iris
    sintaxis: {
      comentario: '#6e6a86',
      palabra: '#31748f',
      cadena: '#f6c177',
      numero: '#ebbcba',
      funcion: '#ebbcba',
      etiqueta: '#9ccfd8',
      atributo: '#c4a7e7',
    },
  },
  'rose-pine-moon': {
    nombre: 'Ros\u00e9 Pine Moon',
    origen: ORIGENES.rosePine,
    pagina: '#232136',
    lateral: '#2a273f',
    tarjeta: '#2a273f',
    elevada: '#393552',
    flotante: '#393552',
    hundida: mezclar('#232136', -0.2),
    borde: '#44415a',
    texto: '#e0def4',
    texto2: '#908caa',
    texto3: '#6e6a86',
    acento: '#ea9a97',
    ok: '#9ccfd8',
    aviso: '#f6c177',
    error: '#eb6f92',
    info: '#c4a7e7',
    sintaxis: {
      comentario: '#6e6a86',
      palabra: '#3e8fb0',
      cadena: '#f6c177',
      numero: '#ea9a97',
      funcion: '#ea9a97',
      etiqueta: '#9ccfd8',
      atributo: '#c4a7e7',
    },
  },
  'primer-oscuro': {
    nombre: 'Primer Dark',
    origen: ORIGENES.primer,
    pagina: '#0d1117', // canvas.default
    lateral: '#010409', // canvas.inset
    tarjeta: '#161b22', // canvas.overlay
    elevada: '#161b22',
    flotante: '#1c2128',
    hundida: '#010409',
    borde: '#30363d', // border.default
    texto: '#e6edf3',
    texto2: '#c9d1d9',
    texto3: '#7d8590', // fg.muted
    acento: '#58a6ff',
    ok: '#3fb950',
    aviso: '#d29922',
    error: '#f85149',
    info: '#58a6ff',
    sintaxis: {
      comentario: '#8b949e',
      palabra: '#ff7b72',
      cadena: '#a5d6ff',
      numero: '#79c0ff',
      funcion: '#d2a8ff',
      etiqueta: '#7ee787',
      atributo: '#ffa657',
    },
  },
  'everforest-oscuro': {
    nombre: 'Everforest Dark',
    origen: ORIGENES.everforest,
    pagina: '#2d353b', // bg0
    lateral: '#232a2e', // bg_dim
    tarjeta: '#343f44', // bg1
    elevada: '#343f44',
    flotante: '#343f44',
    hundida: '#232a2e',
    borde: '#475258', // bg3
    texto: '#d3c6aa',
    texto2: '#9da9a0', // grey2
    texto3: '#859289', // grey1
    acento: '#a7c080',
    ok: '#a7c080',
    aviso: '#dbbc7f',
    error: '#e67e80',
    info: '#7fbbb3',
    sintaxis: {
      comentario: '#859289',
      palabra: '#e67e80',
      cadena: '#83c092',
      numero: '#d699b6',
      funcion: '#a7c080',
      etiqueta: '#e69875',
      atributo: '#dbbc7f',
    },
  },
  kanagawa: {
    nombre: 'Kanagawa',
    origen: ORIGENES.kanagawa,
    pagina: '#1f1f28', // sumiInk3
    lateral: '#16161d', // sumiInk0
    tarjeta: '#2a2a37', // sumiInk4
    elevada: '#2a2a37',
    flotante: '#363646', // sumiInk5
    hundida: '#16161d',
    borde: '#54546d', // sumiInk6
    texto: '#dcd7ba', // fujiWhite
    texto2: '#c8c093', // oldWhite
    texto3: '#727169', // fujiGray
    acento: '#7e9cd8', // crystalBlue
    ok: '#98bb6c',
    aviso: '#ff9e3b',
    error: '#ff5d62',
    info: '#7fb4ca',
    sintaxis: {
      comentario: '#727169',
      palabra: '#957fb8',
      cadena: '#98bb6c',
      numero: '#d27e99',
      funcion: '#7e9cd8',
      etiqueta: '#e46876',
      atributo: '#e6c384',
    },
  },
  'ayu-mirage': {
    nombre: 'ayu Mirage',
    origen: ORIGENES.ayu,
    pagina: '#1f2430', // bg
    lateral: '#191e2a',
    tarjeta: '#232834', // panel
    elevada: mezclar('#232834', 0.03),
    flotante: mezclar('#232834', 0.06),
    hundida: '#191e2a',
    borde: '#33415e',
    texto: '#cbccc6', // fg
    texto2: mezclar('#cbccc6', -0.12),
    texto3: '#707a8c',
    acento: '#ffcc66',
    ok: '#bae67e',
    aviso: '#ffa759',
    error: '#f28779',
    info: '#73d0ff',
    sintaxis: {
      comentario: '#5c6773',
      palabra: '#ffa759',
      cadena: '#bae67e',
      numero: '#d4bfff',
      funcion: '#ffd580',
      etiqueta: '#5ccfe6',
      atributo: '#73d0ff',
    },
  },
  // ---------------------------------------------------------------- Con degradado (propios)
  atardecer: {
    degradado: ['#fff1e6', '#ffe6e1', '#fde4f0'],
    pagina: '#ffe6e1',
    lateral: '#fff8f3',
    tarjeta: '#fffbf8',
    elevada: '#fffcfa',
    flotante: '#fffcfa',
    hundida: '#fbefe8',
    borde: '#f1dcd2',
    texto: '#2d1f24',
    texto2: '#5c4650',
    texto3: '#6e5a62',
    acento: '#c2410c',
    ok: '#15803d',
    aviso: '#a16207',
    error: '#be123c',
    info: '#1d4ed8',
    sintaxis: SINTAXIS_CLARA,
  },
  lavanda: {
    degradado: ['#f3efff', '#efe9fb', '#fbeef6'],
    pagina: '#efe9fb',
    lateral: '#f8f6ff',
    tarjeta: '#fcfbff',
    elevada: '#fdfcff',
    flotante: '#fdfcff',
    hundida: '#efecf9',
    borde: '#e0dbf2',
    texto: '#241f35',
    texto2: '#4f4866',
    texto3: '#5f5878',
    acento: '#7c3aed',
    ok: '#15803d',
    aviso: '#a16207',
    error: '#be123c',
    info: '#1d4ed8',
    sintaxis: SINTAXIS_CLARA,
  },
  oceano: {
    degradado: ['#eaf6ff', '#e4f3f8', '#e6faf4'],
    pagina: '#e4f3f8',
    lateral: '#f4faff',
    tarjeta: '#fbfdff',
    elevada: '#fcfeff',
    flotante: '#fcfeff',
    hundida: '#e9f2f8',
    borde: '#d3e4ee',
    texto: '#0f2533',
    texto2: '#3c5566',
    texto3: '#4d6575',
    acento: '#0e7490',
    ok: '#15803d',
    aviso: '#a16207',
    error: '#be123c',
    info: '#1d4ed8',
    sintaxis: SINTAXIS_CLARA,
  },
  aurora: {
    degradado: ['#0d1b2a', '#0f2a33', '#1d1a3a'],
    pagina: '#0f2a33',
    lateral: '#111c2a',
    tarjeta: '#16222f',
    elevada: '#1a2735',
    flotante: '#1f2c3b',
    hundida: '#0c1520',
    borde: '#2a3a4b',
    texto: '#e6f1f5',
    texto2: '#b4c6cf',
    texto3: '#9fb2bd',
    acento: '#5eead4',
    ok: '#4ade80',
    aviso: '#fbbf24',
    error: '#fb7185',
    info: '#7dd3fc',
    sintaxis: SINTAXIS_OSCURA,
  },
  bosque: {
    degradado: ['#0f1a14', '#13241a', '#1b2a20'],
    pagina: '#13241a',
    lateral: '#111c15',
    tarjeta: '#17241c',
    elevada: '#1b2a20',
    flotante: '#203126',
    hundida: '#0c140f',
    borde: '#2b3d31',
    texto: '#e3efe6',
    texto2: '#b5c9bb',
    texto3: '#9fb5a6',
    acento: '#86efac',
    ok: '#4ade80',
    aviso: '#fcd34d',
    error: '#fca5a5',
    info: '#93c5fd',
    sintaxis: SINTAXIS_OSCURA,
  },
  medianoche: {
    degradado: ['#0b1026', '#111538', '#1a1240'],
    pagina: '#111538',
    lateral: '#0e1330',
    tarjeta: '#141a3a',
    elevada: '#181f44',
    flotante: '#1d244c',
    hundida: '#090d20',
    borde: '#283062',
    texto: '#e7e9fb',
    texto2: '#b9bde4',
    texto3: '#a3a8d4',
    acento: '#a5b4fc',
    ok: '#4ade80',
    aviso: '#fbbf24',
    error: '#fca5a5',
    info: '#93c5fd',
    sintaxis: SINTAXIS_OSCURA,
  },
};

/** Colores de estado de un tema: como color de tipo (Naive UI) y como texto (`--texto-*`). */
export interface Estados {
  ok: string;
  aviso: string;
  error: string;
  info: string;
}

/** Todo lo que la aplicación pinta con un tema (colores ya ajustados para AA). */
export interface TemaResuelto {
  id: IdTema;
  oscuro: boolean;
  grupo: GrupoTema;
  nombre: string | null;
  origen: OrigenPaleta | null;
  degradado: readonly string[] | null;
  pagina: string;
  lateral: string;
  tarjeta: string;
  elevada: string;
  flotante: string;
  hundida: string;
  /** Borde de tarjetas y superficies (decorativo). */
  borde: string;
  divisor: string;
  /** Borde de campos, selectores, casillas e interruptores: ≥ 3:1 (WCAG 1.4.11). */
  bordeControl: string;
  texto: string;
  /** Texto secundario de Naive UI (`textColor2`); puede ser `rgba()` en WolfCore oscuro. */
  texto2: string;
  /** `--wc-texto-secundario` (descripciones y ayudas). */
  textoSecundario: string;
  texto3: string;
  marcador: string;
  textoVacio: string;
  primario: string;
  primarioHover: string;
  primarioPulsado: string;
  sobrePrimario: string;
  /** Fondo (sólido) del texto seleccionado. */
  seleccion: string;
  /** Colores de tipo de Naive UI (botones, etiquetas, alertas). */
  estado: Estados;
  /** `--texto-ok/aviso/error/enlace/peligro`. */
  textoEstado: { ok: string; aviso: string; error: string; enlace: string; peligro: string };
  /** Texto de las etiquetas pequeñas de estado sobre su fondo teñido. */
  etiqueta: { ok: string; aviso: string; error: string };
  calidad: { baja: string; media: string; alta: string };
  editor: ColoresEditor;
  /** Lo que se ajustó respecto de la paleta original (vacío si nada). */
  ajustes: readonly { token: string; de: string; a: string }[];
}

/** Opacidades con que Naive UI tiñe etiquetas, botones secundarios y el menú activo. */
export const TINTES = { claro: [0.1, 0.12], oscuro: [0.15, 0.16] } as const;

export const grupoDe = (id: IdTema): GrupoTema =>
  (TEMAS_DEGRADADO as readonly string[]).includes(id)
    ? 'degradado'
    : temaEsOscuro(id)
      ? 'oscuro'
      : 'claro';

/** Acentos que se ofrecen en Ajustes (el color guardado es el del tema claro). */
export const ACENTOS = [
  { id: 'indigo', claro: '#4f5bd5', oscuro: '#8b93ff' },
  { id: 'azul', claro: '#2563eb', oscuro: '#60a5fa' },
  { id: 'verde', claro: '#16a34a', oscuro: '#4ade80' },
  { id: 'violeta', claro: '#7c3aed', oscuro: '#a78bfa' },
  { id: 'naranja', claro: '#ea580c', oscuro: '#fb923c' },
  { id: 'rosa', claro: '#db2777', oscuro: '#f472b6' },
] as const;
export type IdAcento = (typeof ACENTOS)[number]['id'];

/** El acento de la tabla que corresponde a un color guardado (o null si es propio). */
export function acentoDe(guardado: string | null): (typeof ACENTOS)[number] | null {
  if (!guardado) return ACENTOS[0];
  return ACENTOS.find((a) => a.claro.toLowerCase() === guardado.toLowerCase()) ?? null;
}

/** Color primario a partir del acento guardado en un tema WolfCore (`#rrggbb` o null). */
export function primarioDe(acento: string | null, oscuro: boolean): string {
  const a = acentoDe(acento);
  if (a) return oscuro ? a.oscuro : a.claro;
  // Un color propio (editado a mano en config.json): en oscuro se aclara para que se lea.
  return oscuro ? mezclar(acento!, 0.35) : acento!;
}

/**
 * Efecto de cristal (G1b) de los temas WolfCore: paradas del degradado de fondo. Son las mismas de
 * `estilos.css`; una prueba comprueba que coinciden y que el texto sigue en AA sobre cada una.
 */
export const FONDO_CRISTAL = {
  claro: ['#f8f9fc', '#f4f6fc', '#f7f5fc'],
  oscuro: ['#0f1016', '#14162a', '#1a1530'],
} as const;

/** Primario y sus estados: el hover y el pulsado se alejan del texto que llevan encima. */
function primarios(
  p: string,
): Pick<TemaResuelto, 'primario' | 'primarioHover' | 'primarioPulsado' | 'sobrePrimario'> {
  const sobre = textoSobre(p);
  const k = sobre === '#ffffff' ? -1 : 1;
  return {
    primario: p,
    primarioHover: mezclar(p, k * 0.12),
    primarioPulsado: mezclar(p, k * 0.22),
    sobrePrimario: sobre,
  };
}

/** El acento que llega a AA como texto sobre las superficies y el tinte del menú activo. */
function acentoAA(
  color: string,
  fondos: readonly string[],
  oscuro: boolean,
  bajoTinte: readonly string[],
  minimo = 4.5,
): string {
  let c = color;
  for (let i = 0; i < 12; i++) {
    const tintes = TINTES[oscuro ? 'oscuro' : 'claro'].flatMap((a) =>
      bajoTinte.map((f) => fundir(c, a, f)),
    );
    const siguiente = asegurar(c, [...fondos, ...tintes], minimo, oscuro);
    // El texto encima del acento (botón primario) también debe llegar a 4.5:1.
    const p = primarios(siguiente);
    const sobreOk = [p.primario, p.primarioHover, p.primarioPulsado].every(
      (f) => contraste(p.sobrePrimario, f) >= 4.5,
    );
    if (siguiente === c && sobreOk) return c;
    c = sobreOk ? siguiente : mezclar(siguiente, oscuro ? 0.04 : -0.04);
  }
  return c;
}

/** El color de estado que llega a AA como texto sobre las superficies y sobre su propio tinte. */
function estadoAA(
  color: string,
  fondos: readonly string[],
  oscuro: boolean,
  bajoTinte: readonly string[],
  minimo = 4.5,
): string {
  let c = color;
  for (let i = 0; i < 12; i++) {
    const tintes = TINTES[oscuro ? 'oscuro' : 'claro'].flatMap((a) =>
      bajoTinte.map((f) => fundir(c, a, f)),
    );
    const siguiente = asegurar(c, [...fondos, ...tintes], minimo, oscuro);
    if (siguiente === c) break;
    c = siguiente;
  }
  // El texto de un botón de ese tipo (blanco u oscuro encima) también a 4.5:1.
  return contraste(textoSobre(c), c) >= 4.5 ? c : mezclar(c, oscuro ? 0.06 : -0.06);
}

const SC = SUPERFICIES.claro;
const SO = SUPERFICIES.oscuro;

/** Tema WolfCore claro u oscuro: sus valores de siempre (ver `tema.ts` y `estilos.css`). */
function wolfcore(oscuro: boolean, acento: string | null): TemaResuelto {
  const s = oscuro ? SO : SC;
  const base = primarioDe(acento, oscuro);
  const fondos = [
    s.pagina,
    s.lateral,
    s.tarjeta,
    s.elevada,
    ...FONDO_CRISTAL[oscuro ? 'oscuro' : 'claro'],
  ];
  const primario = acentoAA(base, fondos, oscuro, [s.lateral, s.tarjeta, s.elevada]);
  const comun = {
    id: (oscuro ? 'oscuro' : 'claro') as IdTema,
    oscuro,
    grupo: (oscuro ? 'oscuro' : 'claro') as GrupoTema,
    nombre: null,
    origen: null,
    degradado: null,
    pagina: s.pagina,
    lateral: s.lateral,
    tarjeta: s.tarjeta,
    elevada: s.elevada,
    hundida: s.hundida,
    borde: s.borde,
    texto: s.texto,
    textoSecundario: s.textoSecundario,
    ...primarios(primario),
    seleccion: fundir(primario, 0.25, s.tarjeta),
    editor: COLORES_EDITOR[oscuro ? 'oscuro' : 'claro'],
    ajustes: primario === base ? [] : [{ token: 'acento', de: base, a: primario }],
  };
  if (oscuro) {
    return {
      ...comun,
      flotante: '#1f2238',
      divisor: SO.borde,
      bordeControl: '#6b6f7c',
      texto2: 'rgba(227, 229, 234, 0.86)',
      texto3: 'rgba(255, 255, 255, 0.68)',
      marcador: 'rgba(255, 255, 255, 0.62)',
      textoVacio: 'rgba(255, 255, 255, 0.66)',
      estado: { ok: '#63e2b7', aviso: '#f2c97d', error: '#ff9c9c', info: '#70c0e8' },
      textoEstado: {
        ok: '#4ade80',
        aviso: '#fbbf24',
        error: '#f87171',
        enlace: '#8b93ff',
        peligro: '#fca5a5',
      },
      etiqueta: { ok: '#63e2b7', aviso: '#f2c97d', error: '#ff8a9a' },
      calidad: { baja: '#f87171', media: '#fb923c', alta: '#4ade80' },
    };
  }
  return {
    ...comun,
    flotante: SC.elevada,
    divisor: '#e8eaef',
    bordeControl: '#858b96',
    texto2: '#2b3039',
    texto3: '#59606a',
    marcador: '#636a75',
    textoVacio: '#59606a',
    estado: { ok: '#0c6b3a', aviso: '#9a4207', error: '#b0213f', info: '#1558b8' },
    textoEstado: {
      ok: '#16733a',
      aviso: '#a14a07',
      error: '#c22020',
      enlace: '#4f5bd5',
      peligro: '#b91c1c',
    },
    etiqueta: { ok: '#1d6b3f', aviso: '#8a5300', error: '#b0243f' },
    calidad: { baja: '#b91c1c', media: '#b4440a', alta: '#166534' },
  };
}

/** El acento que se pinta en un tema con nombre: el elegido por el usuario o el de la paleta. */
function acentoBase(p: Paleta, oscuro: boolean, acento: string | null): string {
  if (!acento) return p.acento;
  const a = acentoDe(acento);
  if (a) return oscuro ? a.oscuro : a.claro;
  return acento;
}

/**
 * Resuelve un tema: colores finales, ya en AA. `acento` es la preferencia (null = el del tema).
 * Pura y barata (se recalcula al cambiar de tema o de acento).
 */
const cache = new Map<string, TemaResuelto>();

export function resolverTema(id: IdTema, acento: string | null = null): TemaResuelto {
  if (esTemaPropio(id)) {
    const p = propios.value.find((x) => x.id === id);
    // Ya no existe: se pinta el de WolfCore de la misma base.
    if (!p) return resolverTema(temaEsOscuro(id) ? 'oscuro' : 'claro', acento);
    const clavePropio = JSON.stringify(p);
    const listo = cache.get(clavePropio);
    if (listo) return listo;
    const r = { ...resolverPropio(p, temaEsOscuro(id)), id };
    cache.set(clavePropio, r);
    return r;
  }
  const clave = `${id}|${acento ?? ''}`;
  const previo = cache.get(clave);
  if (previo) return previo;
  const r = resolverSinCache(id, acento);
  cache.set(clave, r);
  return r;
}

function resolverSinCache(id: IdTemaIntegrado, acento: string | null): TemaResuelto {
  if (id === 'claro' || id === 'oscuro') return wolfcore(id === 'oscuro', acento);
  return resolverPaleta(id, PALETAS[id], temaEsOscuro(id), grupoDe(id), acento);
}

/** Temas creados por la persona, tal como están guardados (los pone `stores/preferencias`). */
const propios = shallowRef<readonly TemaPropio[]>([]);
export function registrarTemasPropios(lista: readonly TemaPropio[]): void {
  propios.value = lista;
}

export type ColoresPropios = Omit<TemaPropio, 'id'>;
export type CampoTemaPropio = 'fondo' | 'fondo2' | 'tarjeta' | 'acento' | 'texto';

/**
 * Contraste que el fondo y las tarjetas deben dejar con el blanco (tema oscuro) o el negro (claro):
 * con menos no cabría un texto, un estado y un acento legibles encima, por mucho que se ajusten.
 */
const HOLGURA = { oscuro: 11, claro: 14 } as const;
const encajar = (c: string, oscuro: boolean): string =>
  oscuro
    ? asegurar(c, ['#ffffff'], HOLGURA.oscuro, false)
    : asegurar(c, ['#000000'], HOLGURA.claro, true);

/**
 * Un tema propio: de sus pocos colores salen todas las superficies, bordes y textos, y pasa por el
 * mismo ajuste de contraste que los demás temas. Claro u oscuro lo decide el fondo.
 */
export function resolverPropio(
  p: ColoresPropios,
  oscuro: boolean = esColorOscuro(p.fondo),
): TemaResuelto {
  const s = (c: string): string => encajar(c, oscuro);
  const pagina = s(p.fondo);
  const tarjeta = s(p.tarjeta);
  const fin = p.fondo2 === null ? null : s(p.fondo2);
  // Bordes y textos tenues salen del texto ya legible: con uno casi igual a la tarjeta no se verían.
  const texto = asegurar(p.texto, [pagina, tarjeta], 7, oscuro);
  let borde = fundir(texto, 0.16, tarjeta);
  for (let k = 0.18; contraste(borde, tarjeta) < 1.2 && k <= 1; k += 0.02)
    borde = fundir(texto, k, tarjeta);
  const wolf = wolfcore(oscuro, null);
  const paleta: Paleta = {
    nombre: p.nombre,
    ...(fin === null ? {} : { degradado: [pagina, s(fundir(pagina, 0.5, fin)), fin] as const }),
    pagina,
    lateral: s(fundir(tarjeta, 0.6, pagina)),
    tarjeta,
    elevada: oscuro ? s(mezclar(tarjeta, 0.04)) : s(mezclar(tarjeta, 0.4)),
    flotante: oscuro ? s(mezclar(tarjeta, 0.07)) : s(mezclar(tarjeta, 0.4)),
    hundida: oscuro ? mezclar(pagina, -0.15) : s(mezclar(pagina, -0.03)),
    borde,
    texto,
    texto2: fundir(texto, 0.85, tarjeta),
    texto3: fundir(texto, 0.7, tarjeta),
    acento: p.acento,
    ...wolf.estado,
    sintaxis: oscuro ? SINTAXIS_OSCURA : SINTAXIS_CLARA,
  };
  const grupo: GrupoTema = fin === null ? (oscuro ? 'oscuro' : 'claro') : 'degradado';
  return resolverPaleta(oscuro ? 'oscuro' : 'claro', paleta, oscuro, grupo, null);
}

/** Diferencia (por canal, 0–255) que ya se nota a simple vista. */
const SE_NOTA = 24;
const distinto = (a: string, b: string): boolean => {
  const y = rgb(b);
  return rgb(a).some((v, i) => Math.abs(v - y[i]!) > SE_NOTA);
};

/** Qué colores de los elegidos se pintan distintos, y se nota, para que todo se lea. */
export function coloresAjustados(p: ColoresPropios): CampoTemaPropio[] {
  const r = resolverPropio(p);
  const pintado: Record<CampoTemaPropio, string | null> = {
    fondo: r.pagina,
    fondo2: r.degradado?.[2] ?? null,
    tarjeta: r.tarjeta,
    acento: r.primario,
    texto: r.texto,
  };
  return (Object.keys(pintado) as CampoTemaPropio[]).filter((k) => {
    const [a, b] = [pintado[k], p[k]];
    return a !== null && b !== null && distinto(a, b);
  });
}

/** Los colores de un tema cualquiera como punto de partida de uno propio (sin nombre). */
export function borradorDesde(id: IdTema, acento: string | null = null): ColoresPropios {
  const r = resolverTema(id, acento);
  return {
    nombre: '',
    fondo: r.degradado?.[0] ?? r.pagina,
    fondo2: r.degradado?.[2] ?? null,
    tarjeta: r.tarjeta,
    acento: r.primario,
    texto: r.texto,
  };
}

/** Lleva una paleta a los tokens finales, ya en AA. */
function resolverPaleta(
  id: IdTema,
  original: Paleta,
  oscuro: boolean,
  grupo: GrupoTema,
  acento: string | null,
): TemaResuelto {
  // Pozos (código, segmentos, listas) más suaves en los temas oscuros (19 dic): a medio camino de
  // la tarjeta, para que se distingan sin parecer un agujero negro.
  const p = oscuro
    ? { ...original, hundida: fundir(original.tarjeta, 0.45, original.hundida) }
    : original;
  const ajustes: { token: string; de: string; a: string }[] = [];
  const anotar = (token: string, de: string, a: string): string => {
    if (de !== a) ajustes.push({ token, de, a });
    return a;
  };
  const superficies = [p.pagina, p.lateral, p.tarjeta, p.elevada, p.flotante, p.hundida];
  // Revisión de diseño (3 dic): en los temas claros el texto tenue, el de estado y el acento se
  // quedaban en 4,1–4,45:1 al pintarse sobre las tarjetas con tinte y las franjas teñidas. Se
  // piden 5,4:1 sobre las superficies para que, con esos velos encima, sigan por encima de AA.
  const objetivo = oscuro ? 4.5 : 5.4;
  // Los campos de texto: blancos en claro; en oscuro, un velo blanco del 10 % sobre la superficie.
  const campos = oscuro
    ? [p.tarjeta, p.elevada, p.flotante].map((f) => fundir('#ffffff', 0.1, f))
    : ['#ffffff'];
  // Texto normal: también dentro de los campos. Color (estados, acento): sobre las superficies.
  const fondos = [...superficies, ...(p.degradado ?? []), ...campos];
  const fondosColor = [...superficies, ...(p.degradado ?? [])];
  const texto = (token: string, c: string): string =>
    anotar(token, c, asegurar(c, fondos, objetivo, oscuro));
  const t1 = texto('texto', p.texto);
  const t2 = texto('texto2', p.texto2);
  const t3 = texto('texto3', p.texto3);
  const estado = (token: string, c: string): string =>
    anotar(token, c, estadoAA(c, fondosColor, oscuro, fondosColor, objetivo));
  const ok = estado('ok', p.ok);
  const aviso = estado('aviso', p.aviso);
  const error = estado('error', p.error);
  const info = estado('info', p.info);
  const base = acentoBase(p, oscuro, acento);
  const primario = anotar(
    'acento',
    base,
    acentoAA(base, fondosColor, oscuro, [p.lateral, p.tarjeta, p.elevada], objetivo),
  );
  const prim = primarios(primario);
  // Borde de controles: el borde de la paleta acercado al color del texto hasta llegar a 3:1
  // (neutro y del tono del tema, en vez de saturar el borde decorativo).
  let bordeControl = p.borde;
  for (let k = 0.02; contrasteMinimo(bordeControl, fondosColor) < 3 && k <= 1; k += 0.02) {
    bordeControl = fundir(t1, k, p.borde);
  }
  // Selección: tinte del acento sobre la tarjeta; si el texto no llega a 4.5:1, menos tinte.
  let alfa = 0.3;
  let seleccion = fundir(primario, alfa, p.tarjeta);
  while (contraste(t1, seleccion) < 4.5 && alfa > 0.05) {
    alfa -= 0.05;
    seleccion = fundir(primario, alfa, p.tarjeta);
  }
  // Editor de código: el fondo es la tarjeta; la línea activa, un velo del texto.
  const activa = fundir(t1, oscuro ? 0.06 : 0.05, p.tarjeta);
  const fondosEditor = [p.tarjeta, activa, p.pagina];
  const sx = (token: string, c: string): string =>
    anotar(`editor.${token}`, c, asegurar(c, fondosEditor, 4.5, oscuro));
  const editor: ColoresEditor = {
    fondo: p.tarjeta,
    texto: t1,
    margen: p.pagina,
    numeros: t3,
    activa,
    comentario: sx('comentario', p.sintaxis.comentario),
    palabra: sx('palabra', p.sintaxis.palabra),
    cadena: sx('cadena', p.sintaxis.cadena),
    numero: sx('numero', p.sintaxis.numero),
    funcion: sx('funcion', p.sintaxis.funcion),
    etiqueta: sx('etiqueta', p.sintaxis.etiqueta),
    atributo: sx('atributo', p.sintaxis.atributo),
    enlace: info,
  };
  return {
    id,
    oscuro,
    grupo,
    nombre: p.nombre ?? null,
    origen: p.origen ?? null,
    degradado: p.degradado ?? null,
    pagina: p.pagina,
    lateral: p.lateral,
    tarjeta: p.tarjeta,
    elevada: p.elevada,
    flotante: p.flotante,
    hundida: p.hundida,
    borde: p.borde,
    divisor: p.borde,
    bordeControl,
    texto: t1,
    texto2: t2,
    textoSecundario: t2,
    texto3: t3,
    marcador: t3,
    textoVacio: t3,
    ...prim,
    seleccion,
    estado: { ok, aviso, error, info },
    textoEstado: { ok, aviso, error, enlace: info, peligro: error },
    etiqueta: { ok, aviso, error },
    calidad: { baja: error, media: aviso, alta: ok },
    editor,
    ajustes,
  };
}

/** Todos los temas, en el orden de la galería. */
export const TODOS_LOS_TEMAS: readonly IdTema[] = IDS_TEMAS;

/**
 * Fondos sobre los que se pinta color (estados, acento, bordes) en un tema resuelto: superficies y
 * paradas del degradado. Las pruebas de contraste los recorren.
 */
export function fondosDeColor(r: TemaResuelto): string[] {
  return [r.pagina, r.lateral, r.tarjeta, r.elevada, r.flotante, r.hundida, ...(r.degradado ?? [])];
}

/** Fondos del texto normal: los de color más el interior de los campos de texto. */
export function fondosDeTexto(r: TemaResuelto): string[] {
  const campos = r.oscuro
    ? [r.tarjeta, r.elevada, r.flotante].map((f) => fundir('#ffffff', 0.1, f))
    : ['#ffffff'];
  return [...fondosDeColor(r), ...campos];
}

export { contrasteMinimo };
