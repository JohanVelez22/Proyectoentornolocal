import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import {
  bracketMatching,
  foldGutter,
  foldKeymap,
  HighlightStyle,
  indentOnInput,
  syntaxHighlighting,
  type LanguageSupport,
} from '@codemirror/language';
import {
  gotoLine,
  highlightSelectionMatches,
  openSearchPanel,
  searchKeymap,
} from '@codemirror/search';
import { EditorState, type Extension } from '@codemirror/state';
import {
  drawSelection,
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from '@codemirror/view';
import { tags as t } from '@lezer/highlight';
import { COLORES_EDITOR, variableEditor } from './coloresEditor';
import { lenguajeIni, lenguajeLote, lenguajePowerShell, lenguajeShell } from './lenguajesSimples';

/**
 * Editor de código (D43): CodeMirror 6, empaquetado (sin CDN) y con los lenguajes en trozos aparte
 * que se cargan al abrir un archivo de ese tipo. Los estilos los inyecta CodeMirror con
 * `style-src 'unsafe-inline'`, que la CSP de la ventana ya permite; no usa `eval` ni `Function`.
 */

/** Tema de CodeMirror a partir de los colores (fondo, texto, margen y resaltado de sintaxis). */
export function temaEditor(oscuro: boolean, fijo = false): Extension {
  // Cada color es una variable CSS del tema activo (con el de WolfCore de respaldo).
  const c = Object.fromEntries(
    Object.keys(COLORES_EDITOR.claro).map((k) => [
      k,
      variableEditor(k as keyof typeof COLORES_EDITOR.claro, oscuro, fijo),
    ]),
  ) as Record<keyof typeof COLORES_EDITOR.claro, string>;
  const vista = EditorView.theme(
    {
      '&': { color: c.texto, backgroundColor: c.fondo, height: '100%' },
      '.cm-scroller': {
        fontFamily: 'var(--fuente-mono)',
        fontSize: 'var(--tamano-editor, 13px)',
        lineHeight: '1.55',
      },
      '.cm-content': { caretColor: c.texto },
      '.cm-cursor, .cm-dropCursor': { borderLeftColor: c.texto },
      '&.cm-focused': { outline: '2px solid var(--acento)', outlineOffset: '-2px' },
      '.cm-gutters': {
        backgroundColor: c.margen,
        color: c.numeros,
        border: 'none',
        borderRight: '1px solid rgba(128, 128, 128, 0.2)',
      },
      '.cm-activeLine': { backgroundColor: c.activa },
      '.cm-activeLineGutter': { backgroundColor: c.activa, color: c.texto },
      '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, ::selection':
        { backgroundColor: 'rgba(var(--acento-rgb), 0.28)' },
      '.cm-selectionMatch': { backgroundColor: 'rgba(var(--acento-rgb), 0.18)' },
      '.cm-matchingBracket, &.cm-focused .cm-matchingBracket': {
        backgroundColor: 'rgba(var(--acento-rgb), 0.25)',
        outline: '1px solid rgba(var(--acento-rgb), 0.6)',
      },
      '.cm-foldPlaceholder': {
        backgroundColor: c.activa,
        color: c.numeros,
        border: '1px solid rgba(128, 128, 128, 0.3)',
      },
      '.cm-panels': { backgroundColor: c.margen, color: c.texto },
      '.cm-panels.cm-panels-bottom': { borderTop: '1px solid rgba(128, 128, 128, 0.25)' },
      '.cm-panel.cm-search input, .cm-panel.cm-search button, .cm-panel.cm-search label': {
        fontSize: '12.5px',
      },
      '.cm-panel.cm-search input': {
        color: c.texto,
        backgroundColor: c.fondo,
        border: '1px solid rgba(128, 128, 128, 0.45)',
        borderRadius: '4px',
      },
      '.cm-panel.cm-search button': {
        color: c.texto,
        backgroundColor: c.activa,
        backgroundImage: 'none',
        border: '1px solid rgba(128, 128, 128, 0.45)',
        borderRadius: '4px',
      },
      '.cm-searchMatch': { backgroundColor: 'rgba(var(--acento-rgb), 0.22)' },
      '.cm-searchMatch.cm-searchMatch-selected': {
        backgroundColor: 'rgba(var(--acento-rgb), 0.4)',
      },
    },
    { dark: oscuro },
  );
  const sintaxis = HighlightStyle.define([
    {
      tag: [t.comment, t.lineComment, t.blockComment, t.docComment],
      color: c.comentario,
      fontStyle: 'italic',
    },
    {
      tag: [t.keyword, t.controlKeyword, t.moduleKeyword, t.operatorKeyword, t.definitionKeyword],
      color: c.palabra,
    },
    { tag: [t.string, t.special(t.string), t.regexp, t.character], color: c.cadena },
    { tag: [t.number, t.bool, t.null, t.atom, t.literal], color: c.numero },
    {
      tag: [
        t.function(t.variableName),
        t.function(t.propertyName),
        t.className,
        t.typeName,
        t.definition(t.variableName),
      ],
      color: c.funcion,
    },
    { tag: [t.tagName, t.angleBracket, t.heading, t.invalid], color: c.etiqueta },
    { tag: [t.attributeName, t.propertyName, t.labelName, t.namespace], color: c.atributo },
    { tag: [t.link, t.url], color: c.enlace, textDecoration: 'underline' },
    { tag: t.strong, fontWeight: 'bold' },
    { tag: t.emphasis, fontStyle: 'italic' },
  ]);
  return [vista, syntaxHighlighting(sintaxis)];
}

/**
 * Lenguajes que ofrece el selector de la barra de estado (P7). Cada uno se carga al pedirlo (un
 * trozo aparte por paquete); `texto` es texto plano.
 */
export const IDS_LENGUAJE = [
  'texto',
  'javascript',
  'typescript',
  'json',
  'html',
  'css',
  'php',
  'python',
  'markdown',
  'sql',
  'yaml',
  'xml',
  'shell',
  'batch',
  'powershell',
  'ini',
] as const;
export type IdLenguaje = (typeof IDS_LENGUAJE)[number];

const CARGAS: Record<IdLenguaje, (() => Promise<LanguageSupport | Extension>) | null> = {
  texto: null,
  javascript: () => import('@codemirror/lang-javascript').then((m) => m.javascript({ jsx: true })),
  typescript: () =>
    import('@codemirror/lang-javascript').then((m) =>
      m.javascript({ typescript: true, jsx: true }),
    ),
  json: () => import('@codemirror/lang-json').then((m) => m.json()),
  html: () => import('@codemirror/lang-html').then((m) => m.html()),
  css: () => import('@codemirror/lang-css').then((m) => m.css()),
  php: () => import('@codemirror/lang-php').then((m) => m.php()),
  python: () => import('@codemirror/lang-python').then((m) => m.python()),
  markdown: () => import('@codemirror/lang-markdown').then((m) => m.markdown()),
  sql: () => import('@codemirror/lang-sql').then((m) => m.sql()),
  yaml: () => import('@codemirror/lang-yaml').then((m) => m.yaml()),
  // XML se colorea con el analizador de HTML (etiquetas, atributos, comentarios).
  xml: () => import('@codemirror/lang-html').then((m) => m.html({ autoCloseTags: false })),
  shell: () => Promise.resolve(lenguajeShell()),
  batch: () => Promise.resolve(lenguajeLote()),
  powershell: () => Promise.resolve(lenguajePowerShell()),
  ini: () => Promise.resolve(lenguajeIni()),
};

/** Lenguaje por extensión (o por nombre completo, como `Dockerfile` o `.bashrc`). */
const POR_EXTENSION: Record<string, IdLenguaje> = {
  js: 'javascript',
  mjs: 'javascript',
  cjs: 'javascript',
  jsx: 'javascript',
  ts: 'typescript',
  mts: 'typescript',
  cts: 'typescript',
  tsx: 'typescript',
  json: 'json',
  jsonc: 'json',
  html: 'html',
  htm: 'html',
  vue: 'html',
  css: 'css',
  php: 'php',
  py: 'python',
  md: 'markdown',
  markdown: 'markdown',
  sql: 'sql',
  yml: 'yaml',
  yaml: 'yaml',
  xml: 'xml',
  svg: 'xml',
  xsd: 'xml',
  xaml: 'xml',
  sh: 'shell',
  bash: 'shell',
  zsh: 'shell',
  bat: 'batch',
  cmd: 'batch',
  ps1: 'powershell',
  psm1: 'powershell',
  psd1: 'powershell',
  ini: 'ini',
  conf: 'ini',
  cfg: 'ini',
  toml: 'ini',
  properties: 'ini',
  env: 'ini',
  example: 'ini',
};

const POR_NOMBRE: Record<string, IdLenguaje> = {
  '.bashrc': 'shell',
  '.zshrc': 'shell',
  '.profile': 'shell',
  dockerfile: 'shell',
  '.gitignore': 'texto',
  '.editorconfig': 'ini',
  '.env.example': 'ini',
};

/** Id de lenguaje que corresponde al nombre de un archivo (`texto` si no se reconoce). */
export function idLenguajeDe(nombre: string): IdLenguaje {
  const n = nombre.toLowerCase();
  const exacto = POR_NOMBRE[n];
  if (exacto) return exacto;
  const i = n.lastIndexOf('.');
  const ext = i >= 0 ? n.slice(i + 1) : '';
  return POR_EXTENSION[ext] ?? 'texto';
}

/** Soporte del lenguaje elegido (nada si es texto plano o no se pudo cargar). */
export async function cargarLenguaje(id: IdLenguaje): Promise<Extension | null> {
  const carga = CARGAS[id];
  if (!carga) return null;
  try {
    return await carga();
  } catch {
    return null;
  }
}

/** Extensión del archivo, sin punto y en minúsculas ('' si no tiene). */
export function extensionDe(nombre: string): string {
  const i = nombre.lastIndexOf('.');
  return i > 0 ? nombre.slice(i + 1).toLowerCase() : '';
}

/** Soporte del lenguaje del archivo, o null si no hay (se edita como texto plano). */
export async function lenguajeDe(nombre: string): Promise<Extension | null> {
  return cargarLenguaje(idLenguajeDe(nombre));
}

export interface OpcionesBase {
  /** Etiqueta accesible del área de texto. */
  etiqueta: string;
  /** Frases de la interfaz de CodeMirror (búsqueda, plegado…) en el idioma activo. */
  frases: Record<string, string>;
  alCambiar: () => void;
  /** Línea, columna y cuántos caracteres hay seleccionados (0 sin selección). */
  alMoverCursor: (linea: number, columna: number, seleccionados: number) => void;
  alGuardar: () => void;
  /** Ctrl+rueda o Ctrl+± / Ctrl+0: `1`/`-1` cambian el tamaño y `0` lo restablece. */
  alZoom?: (paso: -1 | 0 | 1) => void;
}

/** Extensiones comunes del editor: números de línea, historial, búsqueda, plegado y atajos. */
export function extensionesBase(o: OpcionesBase): Extension[] {
  return [
    lineNumbers(),
    highlightActiveLineGutter(),
    highlightActiveLine(),
    history(),
    foldGutter(),
    drawSelection(),
    indentOnInput(),
    bracketMatching(),
    highlightSelectionMatches(),
    EditorState.phrases.of(o.frases),
    EditorView.contentAttributes.of({ 'aria-label': o.etiqueta }),
    keymap.of([
      {
        key: 'Mod-s',
        preventDefault: true,
        run: () => {
          o.alGuardar();
          return true;
        },
      },
      { key: 'Mod-h', preventDefault: true, run: openSearchPanel },
      { key: 'Mod-g', preventDefault: true, run: gotoLine },
      ...(o.alZoom
        ? [
            {
              key: 'Mod-=',
              preventDefault: true,
              run: () => {
                o.alZoom?.(1);
                return true;
              },
            },
            {
              key: 'Mod-+',
              preventDefault: true,
              run: () => {
                o.alZoom?.(1);
                return true;
              },
            },
            {
              key: 'Mod--',
              preventDefault: true,
              run: () => {
                o.alZoom?.(-1);
                return true;
              },
            },
            {
              key: 'Mod-0',
              preventDefault: true,
              run: () => {
                o.alZoom?.(0);
                return true;
              },
            },
          ]
        : []),
      ...defaultKeymap,
      ...historyKeymap,
      ...searchKeymap,
      ...foldKeymap,
      indentWithTab,
    ]),
    EditorView.updateListener.of((u) => {
      if (u.docChanged) o.alCambiar();
      if (u.selectionSet || u.docChanged) {
        const sel = u.state.selection.main;
        const linea = u.state.doc.lineAt(sel.head);
        o.alMoverCursor(linea.number, sel.head - linea.from + 1, Math.abs(sel.to - sel.from));
      }
    }),
  ];
}
