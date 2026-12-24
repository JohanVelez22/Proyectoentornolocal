import { StreamLanguage, type StreamParser, type StringStream } from '@codemirror/language';

/**
 * Resaltado ligero para lo que no tiene paquete de CodeMirror empaquetado: shell, lotes de
 * Windows (.bat/.cmd), PowerShell e INI/.env. Son analizadores de flujo muy pequeños (sin
 * dependencias nuevas): suficientes para colorear comentarios, cadenas, variables y palabras
 * clave; no pretenden validar nada.
 */

interface EstadoShell {
  /** Dentro de una cadena que cruza líneas: el delimitador. */
  cadena: string | null;
}

/** Cadena entre comillas simples o dobles; devuelve cuando se cierra o se acaba la línea. */
function leerCadena(flujo: StringStream, comilla: string): void {
  let c: string | void;
  let escapado = false;
  while ((c = flujo.next()) !== undefined) {
    if (escapado) {
      escapado = false;
    } else if (c === '\\' && comilla === '"') {
      escapado = true;
    } else if (c === comilla) return;
  }
}

const PALABRAS_SHELL = new Set(
  'if then else elif fi for while until do done case esac in function select time return exit break continue local export readonly declare unset shift source alias set trap eval exec'.split(
    ' ',
  ),
);

const shell: StreamParser<EstadoShell> = {
  name: 'shell',
  startState: () => ({ cadena: null }),
  token(flujo) {
    if (flujo.eatSpace()) return null;
    if (flujo.sol() && flujo.match(/^#!.*/)) return 'meta';
    if (flujo.match(/^#.*/)) return 'comment';
    const c = flujo.next() as string;
    if (c === '"' || c === "'") {
      leerCadena(flujo, c);
      return 'string';
    }
    if (c === '$') {
      flujo.match(/^(?:\{[^}]*\}|\(\(?[^)]*\)?\)|[A-Za-z_][\w]*|[0-9@*#?!$-])/);
      return 'variableName';
    }
    if (/\d/.test(c)) {
      flujo.match(/^[\d.]*/);
      return 'number';
    }
    if (/[A-Za-z_]/.test(c)) {
      flujo.match(/^[\w.-]*/);
      const p = flujo.current();
      if (PALABRAS_SHELL.has(p)) return 'keyword';
      if (flujo.peek() === '=') return 'propertyName';
      return null;
    }
    if ('|&;<>()[]{}=!'.includes(c)) return 'operator';
    return null;
  },
  languageData: { commentTokens: { line: '#' } },
};

const PALABRAS_BATCH = new Set(
  'echo set if else for in do goto call exit rem pause cd chdir cls copy del dir md mkdir move rd rmdir ren rename type start setlocal endlocal shift not exist defined errorlevel equ neq lss leq gtr geq title color mode path prompt ver'.split(
    ' ',
  ),
);

const lote: StreamParser<Record<string, never>> = {
  name: 'batch',
  startState: () => ({}),
  token(flujo) {
    if (flujo.eatSpace()) return null;
    if (flujo.sol() && flujo.match(/^(?:rem\b.*|::.*)/i)) return 'comment';
    if (flujo.match(/^@/)) return 'meta';
    if (flujo.sol() && flujo.match(/^:[A-Za-z_][\w-]*/)) return 'labelName';
    const c = flujo.next() as string;
    if (c === '"') {
      leerCadena(flujo, '"');
      return 'string';
    }
    if (c === '%') {
      flujo.match(/^(?:%?[A-Za-z_][\w]*%|~?[0-9*]|[A-Za-z_][\w]*%?)/);
      return 'variableName';
    }
    if (c === '!') {
      flujo.match(/^[A-Za-z_][\w]*!/);
      return 'variableName';
    }
    if (/\d/.test(c)) {
      flujo.match(/^\d*/);
      return 'number';
    }
    if (/[A-Za-z_]/.test(c)) {
      flujo.match(/^[\w.-]*/);
      return PALABRAS_BATCH.has(flujo.current().toLowerCase()) ? 'keyword' : null;
    }
    if ('|&<>()=+-*/'.includes(c)) return 'operator';
    return null;
  },
  languageData: { commentTokens: { line: 'REM ' } },
};

interface EstadoPs {
  bloque: boolean;
}

const PALABRAS_PS = new Set(
  'begin break catch class continue data do dynamicparam else elseif end exit filter finally for foreach from function if in param process return switch throw trap try until using var while workflow'.split(
    ' ',
  ),
);

const powershell: StreamParser<EstadoPs> = {
  name: 'powershell',
  startState: () => ({ bloque: false }),
  token(flujo, estado) {
    if (estado.bloque) {
      if (flujo.match(/^.*?#>/)) estado.bloque = false;
      else flujo.skipToEnd();
      return 'comment';
    }
    if (flujo.eatSpace()) return null;
    if (flujo.match(/^<#/)) {
      estado.bloque = true;
      if (flujo.match(/^.*?#>/)) estado.bloque = false;
      else flujo.skipToEnd();
      return 'comment';
    }
    if (flujo.match(/^#.*/)) return 'comment';
    const c = flujo.next() as string;
    if (c === '"' || c === "'") {
      let x: string | void;
      while ((x = flujo.next()) !== undefined) {
        if (x === '`' && c === '"') flujo.next();
        else if (x === c) break;
      }
      return 'string';
    }
    if (c === '$') {
      flujo.match(/^(?:\{[^}]*\}|[\w:]+|\?|\^|\$)/);
      return 'variableName';
    }
    if (c === '-' && /[A-Za-z]/.test(flujo.peek() ?? '')) {
      flujo.match(/^[A-Za-z]+/);
      return 'attributeName';
    }
    if (/\d/.test(c)) {
      flujo.match(/^[\d.]*/);
      return 'number';
    }
    if (/[A-Za-z_]/.test(c)) {
      flujo.match(/^[\w.-]*/);
      const p = flujo.current();
      if (PALABRAS_PS.has(p.toLowerCase())) return 'keyword';
      if (/^[A-Z][a-z]+-[A-Z]/.test(p)) return 'variableName.function';
      return null;
    }
    if ('|&;<>()[]{}=!+*/%,.'.includes(c)) return 'operator';
    return null;
  },
  languageData: { commentTokens: { line: '#', block: { open: '<#', close: '#>' } } },
};

const ini: StreamParser<Record<string, never>> = {
  name: 'ini',
  startState: () => ({}),
  token(flujo) {
    if (flujo.eatSpace()) return null;
    if (flujo.sol() && flujo.match(/^[;#].*/)) return 'comment';
    if (flujo.sol() && flujo.match(/^\[[^\]]*\]/)) return 'heading';
    if (flujo.sol() && flujo.match(/^(?:export\s+)?[A-Za-z_.][\w.\-[\]]*(?=\s*[=:])/))
      return 'propertyName';
    const c = flujo.next() as string;
    if (c === '=' || c === ':') return 'operator';
    if (c === '"' || c === "'") {
      leerCadena(flujo, c);
      return 'string';
    }
    if (/\d/.test(c)) {
      flujo.match(/^[\d.]*/);
      return 'number';
    }
    if (/\w/.test(c)) {
      flujo.match(/^[\w./:-]*/);
      return /^(?:true|false|yes|no|on|off|null)$/i.test(flujo.current()) ? 'atom' : null;
    }
    return null;
  },
};

export const lenguajeShell = (): StreamLanguage<EstadoShell> => StreamLanguage.define(shell);
export const lenguajeLote = (): StreamLanguage<Record<string, never>> =>
  StreamLanguage.define(lote);
export const lenguajePowerShell = (): StreamLanguage<EstadoPs> => StreamLanguage.define(powershell);
export const lenguajeIni = (): StreamLanguage<Record<string, never>> => StreamLanguage.define(ini);
