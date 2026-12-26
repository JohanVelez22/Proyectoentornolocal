/**
 * Consola de prueba de «Crear scripts»: un SIMULADOR, no un intérprete. Recorre el script línea a
 * línea y cuenta lo que pasaría, sin ejecutar nada:
 * - el texto que mostraría (`echo`, `Write-Host`, `printf`…) con las variables ya sustituidas;
 * - las variables que guarda (`set X=`, `$x =`, `X=`), que se usan en las líneas siguientes;
 * - los `if`/`for`/`while` se narran («si se cumple…», «se repetiría…»); solo se decide una
 *   condición cuando se puede saber sin ejecutar nada (comparar dos textos o dos números);
 * - cualquier otra orden se muestra como «ejecutaría: …» con una nota sencilla de lo que hace y,
 *   si es delicada, el riesgo que ya detecta `riesgos.ts`.
 *
 * Reglas que este módulo no rompe nunca:
 * - Es puro: no importa nada de Node, no lee ni escribe archivos, no abre procesos ni la red.
 *   Por eso también corre en la ventana (se exporta en `cliente.ts`).
 * - No interpreta expresiones regulares escritas por la persona (`-match`, `=~`): esas
 *   condiciones quedan «sin decidir». Todos los topes (líneas, largo, salida) son fijos.
 * - No se repiten bucles ni se salta hacia atrás: el recorrido es siempre de arriba abajo y
 *   termina, ponga lo que ponga el script.
 *
 * Modo interactivo (`interactivo: true`): el recorrido se detiene en cada punto que pide un
 * dato (`read`, `Read-Host`, `set /p`, `pause`) y lo deja apuntado en `esperando`. No se
 * suspende el estado: para seguir, la ventana vuelve a llamar con las respuestas ya escritas
 * (`respuestas`), y la pasada —idéntica y determinista— avanza hasta el siguiente punto. Así
 * se mantiene la pureza y la garantía de que siempre termina.
 */

import { detectarRiesgos, type TipoRiesgo } from './riesgos';
import { familiaDe, type FamiliaScript, type SistemaScript, type TipoScript } from './tipos';

export const LIMITES_SIMULACION = {
  lineasEntrada: 5000,
  lineasSalida: 2000,
  largoLinea: 4000,
  argumentos: 9,
  largoArgumento: 200,
} as const;

/** Nota sencilla de lo que hace una orden que no se ejecuta (la ventana la traduce). */
export const NOTAS_ORDEN = [
  'copiaMysql',
  'copiaPostgres',
  'clienteBd',
  'robocopy',
  'copiar',
  'mover',
  'borrar',
  'crearCarpeta',
  'comprimir',
  'red',
  'programar',
  'ping',
  'espera',
  'listar',
  'servicio',
  'apagar',
  'registro',
  'permisos',
  'admin',
  'otroPrograma',
  'fecha',
  'info',
  'leer',
  'escribirArchivo',
  'carpeta',
  'git',
  'paquetes',
  'ajusteConsola',
  'opcionesShell',
  'variables',
  'generica',
] as const;
export type NotaOrden = (typeof NOTAS_ORDEN)[number];

/** Las construcciones que se narran en vez de ejecutarse. */
export const BLOQUES_SIMULACION = [
  'si',
  'sinoSi',
  'siNo',
  'para',
  'mientras',
  'hasta',
  'hacer',
  'funcion',
  'llamada',
  'etiqueta',
  'ir',
  'intentar',
  'capturar',
  'finalmente',
  'segun',
  'opcion',
  'siFalla',
  'bloque',
] as const;
export type BloqueSimulacion = (typeof BLOQUES_SIMULACION)[number];

export type ClaseLineaConsola =
  /** La línea con el prompt que «lanza» el script. */
  | 'inicio'
  /** cmd repite cada orden cuando falta `@echo off`. */
  | 'eco'
  /** Texto que el script mostraría en la pantalla. */
  | 'salida'
  /** Texto por la salida de errores (`Write-Error`, `>&2`, `throw`). */
  | 'error'
  /** `Write-Warning`. */
  | 'aviso'
  /** Texto que iría a un archivo en vez de a la pantalla. */
  | 'archivo'
  /** Guarda una variable. */
  | 'asignacion'
  /** Una orden que se ejecutaría (no se ejecuta). */
  | 'orden'
  /** if / for / while / función… narrado. */
  | 'bloque'
  /** Pide un dato a quien lo ejecuta (en la simulación queda vacío). */
  | 'lectura'
  /** `pause`: espera una tecla. */
  | 'pausa'
  /** `exit`: termina con un código. */
  | 'fin';

export interface LineaConsola {
  clase: ClaseLineaConsola;
  /** Lo que se muestra: el texto ya con las variables sustituidas. */
  texto: string;
  /** Línea del script (desde 1); 0 en las que añade la simulación. */
  linea: number;
  /** Sangría: cuántos bloques la rodean. */
  nivel: number;
  nota?: NotaOrden;
  bloque?: BloqueSimulacion;
  /** De un `if`: true se cumple, false no, null no se puede saber sin ejecutar. */
  cumple?: boolean | null;
  riesgo?: TipoRiesgo;
  /** No se ejecutaría: rama que no se cumple o cuerpo de una función que solo se define. */
  omitida?: boolean;
  /** Pasaría solo si se llega aquí (dentro de un bloque sin decidir). */
  condicional?: boolean;
  /** Variables sin valor que se usaron en la línea (quedaron vacías). */
  vacias?: string[];
  /** De `archivo`: el archivo de destino. De `asignacion`: el nombre. De `llamada`: la función. */
  destino?: string;
  /** De `fin`: el código de salida. */
  codigo?: number;
  /** Modo interactivo: el dato que la persona ya escribió en este `lectura`/`pausa`. */
  respuesta?: string;
  /** Modo interactivo: esta es la pregunta en la que la simulación quedó esperando. */
  esperando?: boolean;
}

/** Modo interactivo: el punto donde el script espera un dato de quien lo ejecuta. */
export interface EsperaEntrada {
  /** `lectura` pide un texto; `pausa` solo espera una tecla para seguir. */
  clase: 'lectura' | 'pausa';
  /** Orden del dato (0 el primero), para encajar las respuestas en los reintentos. */
  indice: number;
  /** La pregunta tal como la mostró el script (vacía en un `pause`). */
  pregunta: string;
  /** Nombre de la(s) variable(s) que recibirán el dato (solo en `lectura`). */
  destino?: string;
  /** Línea del script donde se detuvo. */
  linea: number;
}

export type ShellSimulado = 'cmd' | 'powershell' | 'bash' | 'zsh' | 'sh';

export interface ResultadoSimulacion {
  familia: FamiliaScript;
  shell: ShellSimulado;
  prompt: string;
  lineas: LineaConsola[];
  /** Se cortó por el tope de líneas (de entrada o de salida). */
  truncado: boolean;
  /** Código con el que terminaría (0 si llega al final). */
  codigoSalida: number;
  /** Línea del `exit` que lo terminó, o null si llega al final. */
  terminoEn: number | null;
  /** Modo interactivo: el dato que el script espera ahora, o null si no espera ninguno. */
  esperando: EsperaEntrada | null;
  resumen: {
    salidas: number;
    ordenes: number;
    delicadas: number;
    asignaciones: number;
    bloques: number;
  };
}

export interface OpcionesSimulacion {
  argumentos?: readonly string[];
  sistema?: SistemaScript;
  /** Nombre del archivo (para `%0`, `$0`, `$PSCommandPath`). */
  nombreArchivo?: string;
  /** Fecha y hora de la simulación (para `%date%`, `date +%F`, `Get-Date -Format`). */
  ahora?: Date;
  /**
   * Modo interactivo: el script se detiene en cada punto que pide un dato (`read`,
   * `Read-Host`, `set /p`, `pause`) en vez de contarlo de un tirón. Sin esto, la
   * simulación hace una sola pasada y deja esos datos vacíos, como siempre.
   */
  interactivo?: boolean;
  /**
   * Las respuestas que la persona ya escribió, en el mismo orden en que el script
   * las pide. La simulación las usa para avanzar hasta el siguiente punto que espere
   * un dato; un `pause` consume una respuesta (vacía basta). Solo se tienen en cuenta
   * con `interactivo`.
   */
  respuestas?: readonly string[];
}

/** Valor de una variable: null = lo daría una orden que no se ejecuta (se muestra como ⟨$x⟩). */
type Valor = string | null;

interface Marco {
  bloque: BloqueSimulacion;
  activo: boolean | null;
  /** if/elif/else: ¿alguna rama anterior se cumplió? (null: no se sabe). */
  hubo: boolean | null;
  funcion?: boolean;
  /** PowerShell: el contenido es una tabla de datos (`@{ … }`), no órdenes. */
  datos?: boolean;
  variable?: string;
}

interface Fuente {
  n: number;
  texto: string;
}

interface Expandido {
  texto: string;
  vacias: string[];
  desconocida: boolean;
}

const desconocido = (ref: string): string => `⟨${ref}⟩`;
/** Variables automáticas de PowerShell cuyo valor solo se sabe al ejecutar el script. */
const VARIABLES_PS_EN_EJECUCION = new Set([
  'lastexitcode',
  '?',
  'error',
  '_',
  'psitem',
  'matches',
  'input',
]);
const esEntero = (s: string): boolean => /^-?\d{1,15}$/.test(s.trim());
const dos = (n: number): string => String(n).padStart(2, '0');

/* ─────────────────────────── notas de las órdenes ─────────────────────────── */

const NOTA_DE: Readonly<Record<string, NotaOrden>> = (() => {
  const grupos: [NotaOrden, string[]][] = [
    ['copiaMysql', ['mysqldump', 'mariadb-dump']],
    ['copiaPostgres', ['pg_dump', 'pg_dumpall']],
    ['clienteBd', ['mysql', 'mariadb', 'psql', 'sqlcmd', 'sqlite3', 'createdb', 'pg_restore']],
    ['robocopy', ['robocopy']],
    ['copiar', ['copy', 'xcopy', 'cp', 'copy-item', 'cpi', 'rsync', 'scp']],
    ['mover', ['move', 'mv', 'move-item', 'ren', 'rename', 'rename-item']],
    [
      'borrar',
      [
        'del',
        'erase',
        'rm',
        'rd',
        'rmdir',
        'remove-item',
        'ri',
        'unlink',
        'shred',
        'clear-content',
      ],
    ],
    ['crearCarpeta', ['mkdir', 'md', 'new-item', 'ni', 'touch']],
    [
      'comprimir',
      ['tar', 'zip', 'unzip', '7z', 'gzip', 'gunzip', 'compress-archive', 'expand-archive'],
    ],
    [
      'red',
      [
        'curl',
        'wget',
        'invoke-webrequest',
        'iwr',
        'invoke-restmethod',
        'irm',
        'bitsadmin',
        'start-bitstransfer',
      ],
    ],
    [
      'programar',
      ['schtasks', 'crontab', 'at', 'launchctl', 'register-scheduledtask', 'systemd-run'],
    ],
    [
      'ping',
      ['ping', 'test-connection', 'test-netconnection', 'tracert', 'traceroute', 'nslookup'],
    ],
    ['espera', ['timeout', 'sleep', 'start-sleep']],
    ['listar', ['dir', 'ls', 'get-childitem', 'gci', 'find', 'forfiles', 'where', 'tree']],
    [
      'servicio',
      [
        'net',
        'sc',
        'systemctl',
        'service',
        'start-service',
        'stop-service',
        'restart-service',
        'get-service',
        'set-service',
      ],
    ],
    ['apagar', ['shutdown', 'reboot', 'poweroff', 'halt', 'restart-computer', 'stop-computer']],
    ['registro', ['reg', 'regedit', 'set-itemproperty', 'new-itemproperty', 'remove-itemproperty']],
    ['permisos', ['chmod', 'chown', 'icacls', 'takeown', 'attrib', 'set-acl']],
    ['admin', ['sudo', 'runas', 'doas']],
    [
      'otroPrograma',
      [
        'start',
        'start-process',
        'cmd',
        'powershell',
        'pwsh',
        'bash',
        'sh',
        'zsh',
        'call',
        'open',
        'xdg-open',
        'invoke-item',
        'source',
        '.',
        '&',
      ],
    ],
    ['fecha', ['date', 'get-date']],
    [
      'info',
      [
        'systeminfo',
        'uname',
        'hostname',
        'get-computerinfo',
        'df',
        'du',
        'free',
        'wmic',
        'get-ciminstance',
        'get-wmiobject',
        'get-psdrive',
        'get-volume',
        'whoami',
        'ipconfig',
        'ifconfig',
        'ip',
        'sw_vers',
        'lsb_release',
        'uptime',
        'top',
        'ps',
        'get-process',
        'tasklist',
        'ver',
        'vol',
      ],
    ],
    [
      'leer',
      [
        'type',
        'cat',
        'get-content',
        'gc',
        'more',
        'less',
        'head',
        'tail',
        'findstr',
        'grep',
        'select-string',
        'wc',
        'sort',
      ],
    ],
    [
      'escribirArchivo',
      ['out-file', 'set-content', 'add-content', 'tee', 'tee-object', 'export-csv'],
    ],
    [
      'carpeta',
      ['cd', 'chdir', 'pushd', 'popd', 'set-location', 'sl', 'push-location', 'pop-location'],
    ],
    ['git', ['git', 'gh']],
    [
      'paquetes',
      [
        'npm',
        'npx',
        'composer',
        'pip',
        'pip3',
        'apt',
        'apt-get',
        'dnf',
        'yum',
        'brew',
        'winget',
        'choco',
        'scoop',
        'php',
        'node',
        'python',
        'python3',
      ],
    ],
    [
      'ajusteConsola',
      [
        'setlocal',
        'endlocal',
        'title',
        'color',
        'chcp',
        'cls',
        'clear',
        'clear-host',
        'mode',
        'prompt',
        'verify',
      ],
    ],
    ['opcionesShell', ['set-strictmode', 'shopt', 'trap', 'umask']],
    ['variables', ['set', 'export', 'env', 'printenv', 'get-variable', 'set-variable']],
  ];
  const m: Record<string, NotaOrden> = Object.create(null) as Record<string, NotaOrden>;
  for (const [nota, ordenes] of grupos) for (const o of ordenes) m[o] = nota;
  return m;
})();

/** La nota de una orden por su primera palabra (sin `.exe`, sin ruta). */
export function notaDeOrden(comando: string): NotaOrden {
  const t = comando.trim().replace(/^[@&]\s*/, '');
  let primera = (/^"([^"]*)"|^'([^']*)'|^(\S+)/.exec(t) ?? [])
    .slice(1)
    .find((x) => x !== undefined);
  if (!primera) return 'generica';
  primera = primera
    .replace(/^.*[\\/]/, '')
    .toLowerCase()
    .replace(/\.(exe|cmd|bat|com)$/, '');
  return NOTA_DE[primera] ?? 'generica';
}

/* ─────────────────────────── utilidades de texto ─────────────────────────── */

/**
 * Qué caracteres quedan fuera de comillas y a qué profundidad de paréntesis (o `[[ ]]` en bash).
 * Sirve para partir por `;`, `&&`, `|`… sin romper lo que va entre comillas.
 */
function mascara(t: string, f: FamiliaScript): { fuera: boolean[]; prof: number[] } {
  const fuera: boolean[] = new Array<boolean>(t.length).fill(false);
  const prof: number[] = new Array<number>(t.length).fill(0);
  let p = 0;
  let i = 0;
  while (i < t.length) {
    const c = t[i]!;
    if (f === 'batch') {
      if (c === '^') {
        i += 2;
        continue;
      }
      if (c === '"') {
        const fin = t.indexOf('"', i + 1);
        i = fin < 0 ? t.length : fin + 1;
        continue;
      }
    } else if (f === 'posix') {
      if (c === '\\') {
        i += 2;
        continue;
      }
      if (c === "'") {
        const fin = t.indexOf("'", i + 1);
        i = fin < 0 ? t.length : fin + 1;
        continue;
      }
      if (c === '"' || c === '`') {
        let j = i + 1;
        while (j < t.length && t[j] !== c) j += t[j] === '\\' ? 2 : 1;
        i = j + 1;
        continue;
      }
      if (c === '[' && t[i + 1] === '[') {
        fuera[i] = true;
        prof[i] = p;
        p++;
        i++;
        fuera[i] = true;
        prof[i] = p;
        i++;
        continue;
      }
      if (c === ']' && t[i + 1] === ']') {
        p = Math.max(0, p - 1);
      }
    } else {
      if (c === '`') {
        i += 2;
        continue;
      }
      if (c === "'") {
        let j = i + 1;
        while (j < t.length && !(t[j] === "'" && t[j + 1] !== "'")) j += t[j] === "'" ? 2 : 1;
        i = j + 1;
        continue;
      }
      if (c === '"') {
        let j = i + 1;
        while (j < t.length && t[j] !== '"') j += t[j] === '`' ? 2 : 1;
        i = j + 1;
        continue;
      }
    }
    if (c === '(' || (f === 'powershell' && (c === '{' || c === '['))) p++;
    if (c === ')' || (f === 'powershell' && (c === '}' || c === ']'))) p = Math.max(0, p - 1);
    fuera[i] = true;
    prof[i] = c === '(' || (f === 'powershell' && (c === '{' || c === '[')) ? p - 1 : p;
    i++;
  }
  return { fuera, prof };
}

/** Parte por un separador que esté fuera de comillas y de paréntesis. */
function partirNivelCero(t: string, sep: string, f: FamiliaScript): string[] {
  const { fuera, prof } = mascara(t, f);
  const partes: string[] = [];
  let desde = 0;
  for (let i = 0; i <= t.length - sep.length; i++) {
    if (!fuera[i] || prof[i] !== 0) continue;
    if (t.slice(i, i + sep.length).toLowerCase() !== sep.toLowerCase()) continue;
    partes.push(t.slice(desde, i));
    desde = i + sep.length;
    i += sep.length - 1;
  }
  partes.push(t.slice(desde));
  return partes;
}

/** El índice del paréntesis que cierra el que está en `desde`, o -1. */
function cierreDe(t: string, desde: number, f: FamiliaScript, abre = '(', cierra = ')'): number {
  const { fuera } = mascara(t, f);
  let p = 0;
  for (let i = desde; i < t.length; i++) {
    if (!fuera[i]) continue;
    if (t[i] === abre) p++;
    else if (t[i] === cierra) {
      p--;
      if (p === 0) return i;
    }
  }
  return -1;
}

/** Quita el comentario final (`# …`) que está fuera de comillas. */
function sinComentario(t: string, f: 'posix' | 'powershell'): string {
  const { fuera } = mascara(t, f);
  for (let i = 0; i < t.length; i++) {
    if (t[i] !== '#' || !fuera[i]) continue;
    if (i === 0 || /\s|;/.test(t[i - 1]!)) return t.slice(0, i);
  }
  return t;
}

/**
 * Parte lo que escribe la persona en «Argumentos» como lo haría una consola: por espacios,
 * respetando "comillas dobles" y 'simples'. Como mucho 9 argumentos de 200 caracteres.
 */
export function partirArgumentos(texto: string): string[] {
  const res: string[] = [];
  let cur = '';
  let tiene = false;
  let comilla: string | null = null;
  for (const c of texto.slice(0, 2000)) {
    if (comilla) {
      if (c === comilla) comilla = null;
      else cur += c;
      continue;
    }
    if (c === '"' || c === "'") {
      comilla = c;
      tiene = true;
      continue;
    }
    if (/\s/.test(c)) {
      if (tiene || cur) res.push(cur);
      cur = '';
      tiene = false;
      continue;
    }
    cur += c;
  }
  if (tiene || cur) res.push(cur);
  return (
    res
      .slice(0, LIMITES_SIMULACION.argumentos)
      // eslint-disable-next-line no-control-regex -- se quitan a propósito los caracteres de control
      .map((a) => a.replace(/[\x00-\x1f\x7f]/g, '').slice(0, LIMITES_SIMULACION.largoArgumento))
  );
}

/**
 * Cuenta entera segura: + - * / % y paréntesis con números y nombres de variable (sin `eval`).
 * Devuelve null si algo no es un número o la expresión no es válida.
 */
export function calcularEntero(
  expr: string,
  buscar: (nombre: string) => string | null | undefined,
): number | null {
  if (expr.length > 300) return null;
  const tokens = expr.match(/\$?[A-Za-z_][A-Za-z0-9_]*|\d+|[-+*/%()]|\S/g) ?? [];
  if (tokens.length === 0 || tokens.length > 120) return null;
  let i = 0;
  const valor = (tok: string): number | null => {
    if (/^\d+$/.test(tok)) return Number(tok);
    const v = buscar(tok.replace(/^\$/, ''));
    if (v === undefined || v === '') return 0;
    if (v === null || !esEntero(v)) return null;
    return Number(v);
  };
  const primario = (): number | null => {
    const tok = tokens[i++];
    if (tok === undefined) return null;
    if (tok === '-') {
      const v = primario();
      return v === null ? null : -v;
    }
    if (tok === '+') return primario();
    if (tok === '(') {
      const v = suma();
      if (tokens[i++] !== ')') return null;
      return v;
    }
    if (/^(\$?[A-Za-z_]\w*|\d+)$/.test(tok)) return valor(tok);
    return null;
  };
  const producto = (): number | null => {
    let a = primario();
    while (a !== null && (tokens[i] === '*' || tokens[i] === '/' || tokens[i] === '%')) {
      const op = tokens[i++];
      const b = primario();
      if (b === null) return null;
      if ((op === '/' || op === '%') && b === 0) return null;
      a = op === '*' ? a * b : op === '/' ? Math.trunc(a / b) : a % b;
    }
    return a;
  };
  const suma = (): number | null => {
    let a = producto();
    while (a !== null && (tokens[i] === '+' || tokens[i] === '-')) {
      const op = tokens[i++];
      const b = producto();
      if (b === null) return null;
      a = op === '+' ? a + b : a - b;
    }
    return a;
  };
  const r = suma();
  if (r === null || i !== tokens.length || !Number.isSafeInteger(r)) return null;
  return r;
}

/** ¿Encaja un texto con un comodín (`*`, `?`)? Sin expresiones regulares. */
function comodin(texto: string, patron: string, sensible = false): boolean {
  const t = sensible ? texto : texto.toLowerCase();
  const p = sensible ? patron : patron.toLowerCase();
  let ti = 0;
  let pi = 0;
  let estrella = -1;
  let marca = 0;
  while (ti < t.length) {
    if (pi < p.length && (p[pi] === '?' || p[pi] === t[ti])) {
      ti++;
      pi++;
    } else if (pi < p.length && p[pi] === '*') {
      estrella = pi++;
      marca = ti;
    } else if (estrella >= 0) {
      pi = estrella + 1;
      ti = ++marca;
    } else return false;
  }
  while (pi < p.length && p[pi] === '*') pi++;
  return pi === p.length;
}

/** Compara como lo hacen los shells: números si los dos lo son; si no, textos. */
function comparar(a: string, op: string, b: string, mayusculas = false): boolean | null {
  const num = esEntero(a) && esEntero(b);
  const x = num ? Number(a) : mayusculas ? a : a.toLowerCase();
  const y = num ? Number(b) : mayusculas ? b : b.toLowerCase();
  switch (op) {
    case 'eq':
      return x === y;
    case 'ne':
      return x !== y;
    case 'lt':
      return x < y;
    case 'le':
      return x <= y;
    case 'gt':
      return x > y;
    case 'ge':
      return x >= y;
    default:
      return null;
  }
}

const y3 = (a: boolean | null, b: boolean | null): boolean | null =>
  a === false || b === false ? false : a === null || b === null ? null : true;
const o3 = (a: boolean | null, b: boolean | null): boolean | null =>
  a === true || b === true ? true : a === null || b === null ? null : false;
const no3 = (a: boolean | null): boolean | null => (a === null ? null : !a);

/* ─────────────────────────────── la simulación ─────────────────────────────── */

class Simulacion {
  readonly familia: FamiliaScript;
  shell: ShellSimulado;
  readonly prompt: string;
  private args: string[];
  /** PowerShell: los argumentos que no tomó `param()` (los de `$args`). */
  private argsLibres: string[] = [];
  private readonly ahora: Date;
  private readonly sistema: SistemaScript;
  private readonly nombre: string;
  private readonly vars = new Map<string, Valor>();
  private readonly entorno = new Map<string, string>();
  private readonly funciones = new Set<string>();
  private marcos: Marco[] = [];
  readonly lineas: LineaConsola[] = [];
  truncado = false;
  private parado = false;
  codigo = 0;
  terminoEn: number | null = null;
  private lineaActual = 0;
  /** batch: `echo on` (por omisión) repite cada orden. */
  private eco = true;
  /** batch: `setlocal enabledelayedexpansion` activa `!VAR!`. */
  private retardada = false;
  /** batch: `goto` hacia delante, con la etiqueta a buscar. */
  private saltarA: string | null = null;
  /** batch: dónde está cada etiqueta (`:fin`). */
  private readonly etiquetas = new Map<string, number>();
  /** PowerShell: el último bloque cerrado (para `else`, `elseif`, `catch` y `do … while`). */
  private ultimoCerrado: Marco | null = null;
  /** PowerShell: cabecera (`if (…)`) que espera su `{` en la línea siguiente. */
  private pendiente: string | null = null;

  /* ── modo interactivo ── */
  private readonly interactivo: boolean;
  private readonly respuestas: readonly string[];
  /** Cuántos puntos de entrada reales (no omitidos ni inciertos) se han alcanzado. */
  private prompts = 0;
  /** El punto de entrada en el que la simulación quedó esperando un dato, o null. */
  private esperando: EsperaEntrada | null = null;
  /** `Write-Host -NoNewline`: la siguiente salida sigue en la misma línea. */
  private sinSalto = false;

  constructor(tipo: TipoScript, o: OpcionesSimulacion) {
    this.familia = familiaDe(tipo);
    this.sistema = o.sistema ?? (this.familia === 'posix' ? 'linux' : 'windows');
    this.args = [...(o.argumentos ?? [])].slice(0, LIMITES_SIMULACION.argumentos);
    this.ahora = o.ahora ?? new Date();
    // eslint-disable-next-line no-control-regex -- un nombre de archivo sin caracteres de control
    this.nombre = (o.nombreArchivo ?? `script.${tipo}`).replace(/[\\/:"*?<>|\x00-\x1f]/g, '');
    this.shell =
      this.familia === 'batch' ? 'cmd' : this.familia === 'powershell' ? 'powershell' : 'bash';
    this.prompt =
      this.familia === 'batch' ? 'C:\\>' : this.familia === 'powershell' ? 'PS C:\\>' : '$';
    this.interactivo = o.interactivo === true;
    this.respuestas = o.respuestas ?? [];
    this.prepararEntorno();
  }

  /* ── entorno inicial: valores de ejemplo, nunca los del equipo ── */

  private prepararEntorno(): void {
    if (this.familia === 'posix') {
      const home = this.sistema === 'macos' ? '/Users/usuario' : '/home/usuario';
      for (const [k, v] of Object.entries({
        HOME: home,
        USER: 'usuario',
        LOGNAME: 'usuario',
        HOSTNAME: 'equipo',
        PWD: home,
        SHELL: this.sistema === 'macos' ? '/bin/zsh' : '/bin/bash',
        PATH: '/usr/local/bin:/usr/bin:/bin',
        LANG: 'es_ES.UTF-8',
        TMPDIR: '/tmp',
      }))
        this.vars.set(k, v);
      return;
    }
    const perfil = 'C:\\Users\\usuario';
    const env: Record<string, string> = {
      USERPROFILE: perfil,
      USERNAME: 'usuario',
      COMPUTERNAME: 'EQUIPO',
      TEMP: `${perfil}\\AppData\\Local\\Temp`,
      TMP: `${perfil}\\AppData\\Local\\Temp`,
      APPDATA: `${perfil}\\AppData\\Roaming`,
      LOCALAPPDATA: `${perfil}\\AppData\\Local`,
      PROGRAMFILES: 'C:\\Program Files',
      'PROGRAMFILES(X86)': 'C:\\Program Files (x86)',
      PROGRAMDATA: 'C:\\ProgramData',
      SYSTEMROOT: 'C:\\Windows',
      WINDIR: 'C:\\Windows',
      SYSTEMDRIVE: 'C:',
      HOMEDRIVE: 'C:',
      HOMEPATH: '\\Users\\usuario',
      OS: 'Windows_NT',
      PROCESSOR_ARCHITECTURE: 'AMD64',
      PUBLIC: 'C:\\Users\\Public',
    };
    for (const [k, v] of Object.entries(env)) {
      this.entorno.set(k, v);
      if (this.familia === 'batch') this.vars.set(k, v);
    }
    if (this.familia === 'powershell') {
      for (const [k, v] of Object.entries({
        psscriptroot: 'C:\\scripts',
        pscommandpath: `C:\\scripts\\${this.nombre}`,
        home: perfil,
        pwd: 'C:\\scripts',
        true: 'True',
        false: 'False',
        null: '',
        erroractionpreference: 'Continue',
        pid: '4242',
      }))
        this.vars.set(k, v);
    }
  }

  private clave(nombre: string): string {
    if (this.familia === 'batch') return nombre.toUpperCase();
    if (this.familia === 'powershell') return nombre.toLowerCase();
    return nombre;
  }

  /* ── emitir líneas ── */

  private omitida(): boolean {
    return this.marcos.some((m) => m.activo === false || m.funcion === true);
  }
  private incierto(): boolean {
    return this.marcos.some((m) => m.activo === null);
  }
  private enDatos(): boolean {
    return this.marcos.some((m) => m.datos === true);
  }

  private emitir(l: Omit<LineaConsola, 'linea' | 'nivel'> & { linea?: number }): void {
    if (this.parado) return;
    if (this.lineas.length >= LIMITES_SIMULACION.lineasSalida) {
      this.truncado = true;
      this.parado = true;
      return;
    }
    const linea: LineaConsola = {
      ...l,
      linea: l.linea ?? this.lineaActual,
      nivel: this.marcos.length,
    };
    if (linea.vacias && linea.vacias.length === 0) delete linea.vacias;
    if (this.omitida()) linea.omitida = true;
    else if (this.incierto() && linea.clase !== 'bloque') linea.condicional = true;
    this.lineas.push(linea);
  }

  /** Texto en pantalla; tras un `-NoNewline` sigue en la misma línea. */
  private salida(texto: string, vacias: string[], sinSalto = false): void {
    const previa = this.lineas.at(-1);
    if (this.sinSalto && !this.omitida() && previa?.clase === 'salida' && !this.parado) {
      previa.texto += texto;
      if (vacias.length) previa.vacias = [...new Set([...(previa.vacias ?? []), ...vacias])];
    } else this.emitir({ clase: 'salida', texto, vacias });
    this.sinSalto = sinSalto && !this.omitida();
  }

  private orden(texto: string, crudo: string, vacias: string[] = []): void {
    const riesgo = detectarRiesgos(crudo)[0]?.tipo;
    this.emitir({
      clase: 'orden',
      texto: texto.trim(),
      nota: notaDeOrden(texto),
      ...(riesgo ? { riesgo } : {}),
      vacias,
    });
  }

  private asignar(nombre: string, valor: Valor, mostrado: string, vacias: string[] = []): void {
    if (!this.omitida()) this.vars.set(this.clave(nombre), valor);
    this.emitir({ clase: 'asignacion', texto: mostrado, destino: nombre, vacias });
  }

  private narrar(
    bloque: BloqueSimulacion,
    texto: string,
    cumple?: boolean | null,
    vacias: string[] = [],
  ): void {
    this.emitir({
      clase: 'bloque',
      bloque,
      texto: texto.trim(),
      ...(cumple !== undefined ? { cumple } : {}),
      vacias,
    });
  }

  /**
   * Punto donde el script espera un dato de quien lo ejecuta (`read`, `Read-Host`,
   * `set /p`, `pause`). Devuelve el dato ya escrito para seguir la pasada, o `null`
   * cuando no hay que usar ninguno: fuera del modo interactivo, en una rama que no se
   * ejecuta o aún sin decidir, o cuando toca detenerse a esperar el dato. En ese último
   * caso deja apuntado el punto en `esperando` y para la pasada. Nunca ejecuta nada.
   */
  private pedir(
    clase: 'lectura' | 'pausa',
    pregunta: string,
    destino?: string,
    vacias: string[] = [],
  ): string | null {
    // En una pasada normal, o en una rama omitida o sin decidir, solo se narra y sigue.
    if (!this.interactivo || this.omitida() || this.incierto()) {
      this.emitir({ clase, texto: pregunta, ...(destino ? { destino } : {}), vacias });
      return null;
    }
    const indice = this.prompts++;
    if (indice < this.respuestas.length) {
      const valor = this.respuestas[indice] ?? '';
      this.emitir({
        clase,
        texto: pregunta,
        ...(destino ? { destino } : {}),
        respuesta: valor,
        vacias,
      });
      return valor;
    }
    // Todavía no hay respuesta: se muestra la pregunta y la simulación se detiene aquí.
    this.emitir({
      clase,
      texto: pregunta,
      ...(destino ? { destino } : {}),
      esperando: true,
      vacias,
    });
    this.esperando = {
      clase,
      indice,
      pregunta,
      ...(destino ? { destino } : {}),
      linea: this.lineaActual,
    };
    this.parado = true;
    return null;
  }

  private abrir(m: Marco): void {
    this.marcos.push(m);
  }
  private cerrar(): Marco | null {
    const m = this.marcos.pop() ?? null;
    if (m?.variable !== undefined && m.bloque === 'para') this.vars.delete(this.clave(m.variable));
    return m;
  }

  /** Termina el script si se llega aquí con seguridad; si no, solo lo cuenta. */
  private terminar(codigo: number): void {
    const seguro = !this.omitida() && !this.incierto();
    this.emitir({ clase: 'fin', texto: String(codigo), codigo });
    if (seguro && !this.parado) {
      this.parado = true;
      this.codigo = codigo;
      this.terminoEn = this.lineaActual;
    }
  }

  /* ───────────────────────────── recorrido ───────────────────────────── */

  correr(texto: string): void {
    const crudas = texto
      .replace(/^\uFEFF/, '')
      .replace(/\r\n?/g, '\n')
      .split('\n');
    if (crudas.length > LIMITES_SIMULACION.lineasEntrada) {
      crudas.length = LIMITES_SIMULACION.lineasEntrada;
      this.truncado = true;
    }
    const fuentes: Fuente[] = crudas.map((t, i) => ({
      n: i + 1,
      texto: t.length > LIMITES_SIMULACION.largoLinea ? '' : t,
    }));
    this.emitir({ clase: 'inicio', texto: this.invocacion(), linea: 0 });
    if (this.familia === 'batch') this.correrBatch(this.unir(fuentes, /\^$/));
    else if (this.familia === 'powershell') this.correrPs(this.unir(fuentes, /(?<!`)`$/));
    else this.correrPosix(fuentes);
  }

  private invocacion(): string {
    const citar = (a: string): string =>
      a === '' || /\s/.test(a) ? (this.familia === 'posix' ? `'${a}'` : `"${a}"`) : a;
    const args = this.args.map(citar).join(' ');
    const lanzar =
      this.familia === 'batch'
        ? this.nombre
        : this.familia === 'powershell'
          ? `.\\${this.nombre}`
          : `./${this.nombre}`;
    return `${this.prompt}${this.familia === 'batch' ? '' : ' '}${lanzar}${args ? ` ${args}` : ''}`;
  }

  /** Une las líneas que siguen en la siguiente (`^` en cmd, la tilde invertida en PowerShell). */
  private unir(fuentes: Fuente[], continua: RegExp): Fuente[] {
    const res: Fuente[] = [];
    let acumulada: Fuente | null = null;
    for (const f of fuentes) {
      const t = f.texto;
      if (acumulada) acumulada.texto += t.trim();
      else acumulada = { n: f.n, texto: t };
      if (continua.test(acumulada.texto.trimEnd()) && acumulada.texto.length < 8000) {
        acumulada.texto = acumulada.texto.trimEnd().replace(continua, '');
        continue;
      }
      res.push(acumulada);
      acumulada = null;
    }
    if (acumulada) res.push(acumulada);
    return res;
  }

  resultado(): ResultadoSimulacion {
    const resumen = { salidas: 0, ordenes: 0, delicadas: 0, asignaciones: 0, bloques: 0 };
    for (const l of this.lineas) {
      if (l.omitida) continue;
      if (
        l.clase === 'salida' ||
        l.clase === 'archivo' ||
        l.clase === 'aviso' ||
        l.clase === 'error'
      )
        resumen.salidas++;
      if (l.clase === 'orden') resumen.ordenes++;
      if (l.clase === 'asignacion') resumen.asignaciones++;
      if (l.clase === 'bloque') resumen.bloques++;
      if (l.riesgo) resumen.delicadas++;
    }
    return {
      familia: this.familia,
      shell: this.shell,
      prompt: this.prompt,
      lineas: this.lineas,
      truncado: this.truncado,
      codigoSalida: this.codigo,
      terminoEn: this.terminoEn,
      esperando: this.esperando,
      resumen,
    };
  }

  /* ═══════════════════════════════ cmd (.bat/.cmd) ═══════════════════════════════ */

  private correrBatch(fuentes: Fuente[]): void {
    for (const f of fuentes) {
      const etiqueta = /^\s*:([^\s:]+)/.exec(f.texto)?.[1]?.toLowerCase();
      if (etiqueta && !this.etiquetas.has(etiqueta)) this.etiquetas.set(etiqueta, f.n);
    }
    for (const f of fuentes) {
      if (this.parado) return;
      this.lineaActual = f.n;
      const t = f.texto.trimStart();
      if (this.saltarA !== null) {
        const etiqueta = /^:([^\s:]+)/.exec(t)?.[1]?.toLowerCase();
        if (etiqueta === this.saltarA) {
          this.saltarA = null;
          this.narrar('etiqueta', etiqueta);
        }
        continue;
      }
      if (t.trim() === '' || t.startsWith('::')) continue;
      this.lineaBatch(t);
    }
  }

  private lineaBatch(linea: string): void {
    let t = linea;
    while (t.startsWith(')')) {
      const cerrado = this.cerrar();
      t = t.slice(1).trim();
      const sino = /^else\b\s*(.*)$/i.exec(t);
      if (sino) {
        this.ramaElseBatch(cerrado, sino[1] ?? '');
        return;
      }
    }
    if (t) this.sentenciasBatch(t);
  }

  /** Parte una línea de cmd por `&`, `&&` y `||`; un `if` o `for` se queda con el resto. */
  private sentenciasBatch(t: string): void {
    const { fuera, prof } = mascara(t, 'batch');
    let desde = 0;
    let conector: string | null = null;
    const ejecutar = (s: string, c: string | null): void => {
      if (c === '||') {
        this.narrar('siFalla', s.trim(), null);
        this.abrir({ bloque: 'siFalla', activo: null, hubo: null });
        this.sentenciaBatch(s);
        this.cerrar();
      } else this.sentenciaBatch(s);
    };
    let tragado = false;
    for (let i = 0; i < t.length; i++) {
      if (/^\s*@?\s*(if|for)\s/i.test(t.slice(desde, i + 1))) {
        tragado = true;
        break;
      }
      if (!fuera[i] || prof[i] !== 0 || t[i] !== '&') continue;
      if (t[i - 1] === '>' || t[i - 1] === '<') continue;
      if (t[i + 1] === '>') continue;
      const largo = t[i + 1] === '&' ? 2 : 1;
      ejecutar(t.slice(desde, i), conector);
      conector = largo === 2 ? '&&' : '&';
      desde = i + largo;
      i += largo - 1;
    }
    if (this.parado) return;
    const resto = t.slice(desde);
    if (tragado) {
      ejecutar(resto, conector);
      return;
    }
    // `cmd1 || cmd2`: el `|` doble no es una tubería.
    const oo = partirNivelCero(resto, '||', 'batch');
    ejecutar(oo[0] ?? '', conector);
    for (const s of oo.slice(1)) if (!this.parado) ejecutar(s, '||');
  }

  private leerBatch(nombre: string): string | undefined {
    const k = nombre.toUpperCase();
    const d = this.ahora;
    switch (k) {
      case 'DATE':
        return `${dos(d.getDate())}/${dos(d.getMonth() + 1)}/${d.getFullYear()}`;
      case 'TIME':
        return `${dos(d.getHours())}:${dos(d.getMinutes())}:${dos(d.getSeconds())},00`;
      case 'CD':
        return 'C:\\scripts';
      case 'ERRORLEVEL':
        return '0';
      case 'RANDOM':
        return '4242';
      case 'CMDCMDLINE':
        return 'C:\\Windows\\system32\\cmd.exe';
    }
    const v = this.vars.get(k);
    if (v === null) return desconocido(`%${nombre}%`);
    return v;
  }

  private rutaArgumento(n: number): string {
    if (n === 0) return `C:\\scripts\\${this.nombre}`;
    return this.args[n - 1] ?? '';
  }

  /** `%~dp0`, `%~nx1`…: partes de una ruta. */
  private modificarRuta(ruta: string, mods: string): string {
    const r = ruta.replace(/^"|"$/g, '');
    if (mods === '') return r;
    const barra = Math.max(r.lastIndexOf('\\'), r.lastIndexOf('/'));
    const carpeta = barra >= 0 ? r.slice(0, barra + 1) : 'C:\\scripts\\';
    const archivo = barra >= 0 ? r.slice(barra + 1) : r;
    const punto = archivo.lastIndexOf('.');
    const nombre = punto > 0 ? archivo.slice(0, punto) : archivo;
    const ext = punto > 0 ? archivo.slice(punto) : '';
    const m = mods.toLowerCase();
    if (m.includes('f')) return /^[A-Za-z]:/.test(r) ? r : `C:\\scripts\\${r}`;
    let res = '';
    if (m.includes('d')) res += /^[A-Za-z]:/.test(carpeta) ? carpeta.slice(0, 2) : 'C:';
    if (m.includes('p')) res += /^[A-Za-z]:/.test(carpeta) ? carpeta.slice(2) : carpeta;
    if (m.includes('n')) res += nombre;
    if (m.includes('x')) res += ext;
    return res || r;
  }

  private expandirBatch(t: string): Expandido {
    const vacias: string[] = [];
    let desconocida = false;
    let out = '';
    let i = 0;
    const variable = (nombre: string, mod: string | undefined): string => {
      const v = this.leerBatch(nombre);
      if (v === undefined) {
        vacias.push(nombre);
        return '';
      }
      if (v.startsWith('⟨')) {
        desconocida = true;
        return v;
      }
      if (!mod) return v;
      const sub = /^:~(-?\d+)(?:,(-?\d+))?$/.exec(mod);
      if (sub) {
        const desde = Number(sub[1]);
        const ini = desde < 0 ? Math.max(0, v.length + desde) : Math.min(desde, v.length);
        if (sub[2] === undefined) return v.slice(ini);
        const largo = Number(sub[2]);
        return largo < 0
          ? v.slice(ini, Math.max(ini, v.length + largo))
          : v.slice(ini, ini + largo);
      }
      const rep = /^:(\*?)([^=]+)=(.*)$/.exec(mod);
      if (rep) {
        const buscado = rep[2] ?? '';
        const nuevo = rep[3] ?? '';
        const idx = v.toLowerCase().indexOf(buscado.toLowerCase());
        if (idx < 0) return v;
        if (rep[1] === '*') return nuevo + v.slice(idx + buscado.length);
        return v
          .split(new RegExp(buscado.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'))
          .join(nuevo);
      }
      return v;
    };
    while (i < t.length) {
      const c = t[i]!;
      const resto = t.slice(i);
      if (c === '%') {
        if (t[i + 1] === '%') {
          out += '%';
          i += 2;
          continue;
        }
        const tilde = /^%~([fdpnxsatz]*)([0-9])/i.exec(resto);
        if (tilde) {
          const n = Number(tilde[2]);
          const v = this.rutaArgumento(n);
          if (n > 0 && v === '') vacias.push(`%${n}`);
          out += this.modificarRuta(v, tilde[1] ?? '');
          i += tilde[0].length;
          continue;
        }
        const arg = /^%([0-9*])/.exec(resto);
        if (arg) {
          if (arg[1] === '*') out += this.args.map((a) => (/\s/.test(a) ? `"${a}"` : a)).join(' ');
          else {
            const n = Number(arg[1]);
            const v = this.rutaArgumento(n);
            if (n > 0 && v === '') vacias.push(`%${n}`);
            out += n > 0 && /\s/.test(v) ? `"${v}"` : v;
          }
          i += 2;
          continue;
        }
        const v = /^%([^%\s:=]+)(:[^%]*)?%/.exec(resto);
        if (v) {
          out += variable(v[1] ?? '', v[2]);
          i += v[0].length;
          continue;
        }
        out += '%';
        i++;
        continue;
      }
      if (c === '!' && this.retardada) {
        const v = /^!([^!\s:=]+)(:[^!]*)?!/.exec(resto);
        if (v) {
          out += variable(v[1] ?? '', v[2]);
          i += v[0].length;
          continue;
        }
      }
      out += c;
      i++;
    }
    return { texto: out, vacias: [...new Set(vacias)], desconocida };
  }

  /** Quita los `^` de escape de cmd: `^&` → `&`, `^^` → `^`. */
  private sinEscapes(t: string): string {
    return t.replace(/\^(.)/g, '$1');
  }

  /** Busca `> archivo`, `>> archivo` o `>nul` fuera de comillas. */
  private redireccionBatch(t: string): {
    texto: string;
    destino: string | null;
    errores: boolean;
    silencio: boolean;
  } {
    const { fuera } = mascara(t, 'batch');
    for (let i = 0; i < t.length; i++) {
      if (t[i] !== '>' || !fuera[i]) continue;
      let ini = i;
      if (t[i - 1] === '1' || t[i - 1] === '2') ini = i - 1;
      const doble = t[i + 1] === '>';
      let resto = t.slice(i + (doble ? 2 : 1)).trim();
      if (resto.startsWith('&')) {
        // `1>&2`: a la salida de errores; `2>&1`: junta las dos (sin archivo).
        const errores = resto.startsWith('&2');
        const texto = (t.slice(0, ini) + t.slice(i + 3)).trimEnd();
        if (errores) return { texto, destino: null, errores: true, silencio: false };
        continue;
      }
      const destino = (/^"([^"]*)"|^(\S+)/.exec(resto) ?? []).slice(1).find((x) => x !== undefined);
      resto = destino ?? '';
      const texto = t.slice(0, ini).trimEnd();
      if (t[ini] === '2') return { texto, destino: null, errores: false, silencio: false };
      const nul = /^nul$/i.test(resto);
      return { texto, destino: nul ? null : resto, errores: false, silencio: nul };
    }
    return { texto: t, destino: null, errores: false, silencio: false };
  }

  private sentenciaBatch(s: string): void {
    if (this.parado) return;
    let crudo = s.trimStart();
    const arroba = crudo.startsWith('@');
    if (arroba) crudo = crudo.slice(1).trimStart();
    if (!crudo.trim()) return;
    if (/^rem(\s|$)/i.test(crudo)) return;
    if (crudo.startsWith(':')) {
      if (crudo.startsWith('::')) return;
      this.narrar('etiqueta', crudo.slice(1).split(/\s/)[0] ?? '');
      return;
    }
    if (crudo.trim() === '(') {
      this.abrir({ bloque: 'bloque', activo: true, hubo: true });
      return;
    }
    const palabra = (/^[^\s.(:/=,;]+/.exec(crudo)?.[0] ?? '').toLowerCase();
    // `if` y `for` expanden su condición más abajo (su cuerpo, al ejecutarlo).
    if (palabra === 'if') {
      this.ecoBatch(crudo, arroba);
      this.ifBatch(crudo.slice(2).trim(), null);
      return;
    }
    if (palabra === 'for') {
      this.ecoBatch(crudo, arroba);
      this.forBatch(crudo);
      return;
    }
    const { texto: x, vacias } = this.expandirBatch(crudo);
    this.ecoBatch(x, arroba);
    switch (palabra) {
      case 'echo':
        this.echoBatch(x, vacias);
        return;
      case 'set':
        this.setBatch(x.slice(3), vacias, crudo);
        return;
      case 'goto':
        this.gotoBatch(x.slice(4).trim());
        return;
      case 'call': {
        const destino = x.slice(4).trim();
        if (destino.startsWith(':')) {
          this.emitir({ clase: 'bloque', bloque: 'llamada', texto: destino, destino, vacias });
          return;
        }
        this.orden(x, crudo, vacias);
        return;
      }
      case 'exit': {
        const m = /^exit(?:\s+\/b)?(?:\s+(-?\d+))?/i.exec(x);
        this.terminar(Number(m?.[1] ?? 0) || 0);
        return;
      }
      case 'pause':
        this.pedir('pausa', '');
        return;
      case 'setlocal':
        if (/enabledelayedexpansion/i.test(x)) this.retardada = true;
        this.orden(x, crudo, vacias);
        return;
      default:
        this.orden(this.sinEscapes(x), crudo, vacias);
    }
  }

  private ecoBatch(texto: string, arroba: boolean): void {
    if (this.eco && !arroba && !this.omitida())
      this.emitir({ clase: 'eco', texto: `${this.prompt}${texto}` });
  }

  private echoBatch(x: string, vacias: string[]): void {
    const resto = x.slice(4);
    const solo = resto.trim().toLowerCase();
    if (resto === '' || /^\s*$/.test(resto)) {
      this.salida(this.eco ? 'ECHO is on.' : 'ECHO is off.', vacias);
      return;
    }
    if (/^\s+(off|on)$/i.test(resto)) {
      if (!this.omitida()) this.eco = solo === 'on';
      return;
    }
    const { fuera } = mascara(resto, 'batch');
    if (resto.split('').some((c, i) => c === '|' && fuera[i])) {
      this.orden(this.sinEscapes(x), x, vacias);
      return;
    }
    // `echo.`, `echo(`, `echo:` y `echo/` dejan una línea vacía.
    const texto = resto.slice(1);
    const r = this.redireccionBatch(texto);
    const limpio = this.sinEscapes(r.texto).replace(/\s+$/, '');
    if (r.silencio) return;
    if (r.destino !== null) {
      this.emitir({ clase: 'archivo', texto: limpio, destino: r.destino, vacias });
      return;
    }
    if (r.errores) {
      this.emitir({ clase: 'error', texto: limpio, vacias });
      return;
    }
    this.salida(limpio, vacias);
  }

  private setBatch(resto: string, vacias: string[], crudo: string): void {
    let r = resto.trimStart();
    if (r.trim() === '') {
      this.orden('set', crudo, vacias);
      return;
    }
    const a = /^\/a\s+(.*)$/i.exec(r);
    if (a) {
      for (const parte of partirNivelCero((a[1] ?? '').replace(/^"|"$/g, ''), ',', 'batch')) {
        const m = /^\s*([A-Za-z_][\w]*)\s*([-+*/%]?)=\s*(.+)$/.exec(parte);
        if (!m) continue;
        const nombre = m[1] ?? '';
        const op = m[2] ?? '';
        const expr = op ? `${nombre} ${op} (${m[3] ?? ''})` : (m[3] ?? '');
        const v = calcularEntero(expr, (n) => this.vars.get(n.toUpperCase()));
        const valor = v === null ? null : String(v);
        this.asignar(nombre, valor, `${nombre}=${valor ?? desconocido(expr.trim())}`, vacias);
      }
      return;
    }
    const p = /^\/p\s+(.*)$/i.exec(r);
    if (p) {
      const cuerpo = (p[1] ?? '').replace(/^"(.*)"$/, '$1');
      const igual = cuerpo.indexOf('=');
      const nombre = (igual < 0 ? cuerpo : cuerpo.slice(0, igual)).trim();
      const pregunta = igual < 0 ? '' : cuerpo.slice(igual + 1);
      const dato = this.pedir('lectura', pregunta, nombre, vacias);
      if (!this.omitida() && nombre) this.vars.set(nombre.toUpperCase(), dato ?? '');
      return;
    }
    r = r.trimEnd();
    const citado = /^"([^=]+)=(.*)"[^"]*$/.exec(r);
    let nombre: string;
    let valor: string;
    if (citado) {
      nombre = citado[1] ?? '';
      valor = citado[2] ?? '';
    } else {
      const igual = r.indexOf('=');
      if (igual <= 0) {
        this.orden(`set ${r}`, crudo, vacias);
        return;
      }
      nombre = r.slice(0, igual);
      valor = this.sinEscapes(r.slice(igual + 1)).replace(/\s+$/, '');
    }
    r = nombre.trim();
    if (!r) return;
    // El valor sale de la variable de un `for` (`%%a`): no se sabe sin ejecutar el bucle.
    const variableBucle = this.marcos.find((m) => m.variable && valor.includes(m.variable));
    if (variableBucle) {
      this.asignar(r, null, `${r}=${desconocido(valor)}`, vacias);
      return;
    }
    if (valor.includes('⟨')) {
      this.asignar(r, null, `${r}=${valor}`, vacias);
      return;
    }
    if (valor === '') {
      if (!this.omitida()) this.vars.delete(r.toUpperCase());
      this.emitir({ clase: 'asignacion', texto: `${r}=`, destino: r, vacias });
      return;
    }
    this.asignar(r, valor, `${r}=${valor}`, vacias);
  }

  private gotoBatch(destino: string): void {
    const etiqueta = destino.replace(/^:/, '').split(/\s/)[0]?.toLowerCase() ?? '';
    const seguro = !this.omitida() && !this.incierto() && this.marcos.length === 0;
    if (etiqueta === 'eof') {
      this.narrar('ir', ':eof', seguro ? true : null);
      if (seguro) this.terminar(0);
      return;
    }
    const donde = this.etiquetas.get(etiqueta);
    if (donde === undefined) {
      // cmd se detiene: «No se encuentra la etiqueta por lotes».
      this.emitir({ clase: 'error', texto: `:${etiqueta}`, bloque: 'ir' });
      this.terminar(1);
      return;
    }
    // Hacia atrás sería un bucle: se cuenta y se sigue hacia abajo (la simulación siempre acaba).
    const adelante = donde > this.lineaActual;
    this.narrar('ir', `:${etiqueta}`, seguro && adelante ? true : null);
    if (seguro && adelante) this.saltarA = etiqueta;
  }

  /** `if [/i] [not] cond orden` (con `( … )` en la misma línea o en varias, y `else`). */
  private ifBatch(resto: string, previo: Marco | null): void {
    const { texto: x, vacias } = this.expandirBatch(resto);
    const tokens: { t: string; fin: number }[] = [];
    {
      const re = /"[^"]*"(?:==|(?=\s|$))|[^\s=]+(?:==)?|==/g;
      let m: RegExpExecArray | null;
      while ((m = re.exec(x)) && tokens.length < 8) {
        if (m[0].endsWith('==') && m[0] !== '==') {
          tokens.push({ t: m[0].slice(0, -2), fin: m.index + m[0].length - 2 });
          tokens.push({ t: '==', fin: m.index + m[0].length });
        } else tokens.push({ t: m[0], fin: m.index + m[0].length });
      }
    }
    let i = 0;
    let insensible = false;
    let negar = false;
    if (tokens[i]?.t.toLowerCase() === '/i') {
      insensible = true;
      i++;
    }
    if (tokens[i]?.t.toLowerCase() === 'not') {
      negar = true;
      i++;
    }
    let cumple: boolean | null = null;
    let usados = i;
    const k = tokens[i]?.t.toLowerCase();
    if (k === 'exist' || k === 'errorlevel') {
      usados = i + 2;
    } else if (k === 'defined') {
      const nombre = tokens[i + 1]?.t ?? '';
      cumple = this.vars.has(nombre.toUpperCase());
      usados = i + 2;
    } else if (k === 'cmdextversion') {
      cumple = true;
      usados = i + 2;
    } else {
      const a = tokens[i]?.t ?? '';
      const op = (tokens[i + 1]?.t ?? '').toLowerCase();
      const b = tokens[i + 2]?.t ?? '';
      const ops: Record<string, string> = {
        '==': 'eq',
        equ: 'eq',
        neq: 'ne',
        lss: 'lt',
        leq: 'le',
        gtr: 'gt',
        geq: 'ge',
      };
      const o = ops[op];
      if (o) {
        cumple =
          a.includes('⟨') || b.includes('⟨')
            ? null
            : op === '=='
              ? insensible
                ? a.toLowerCase() === b.toLowerCase()
                : a === b
              : comparar(a.replace(/^"|"$/g, ''), o, b.replace(/^"|"$/g, ''), !insensible);
      }
      usados = i + 3;
    }
    if (negar) cumple = no3(cumple);
    const finCond = tokens[usados - 1]?.fin ?? x.length;
    const condicion = x.slice(0, finCond).trim();
    const orden = x.slice(finCond).trim();
    const activo =
      previo && previo.hubo === true
        ? false
        : previo && previo.hubo === null
          ? y3(null, cumple)
          : cumple;
    const hubo = previo ? o3(previo.hubo, cumple) : cumple;
    this.narrar(previo ? 'sinoSi' : 'si', condicion, activo, vacias);
    this.cuerpoBatch(orden, { bloque: 'si', activo, hubo });
  }

  /** El cuerpo de un `if`, `else` o `for`: `( … )` en la misma línea, `(` abierto, u otra orden. */
  private cuerpoBatch(orden: string, marco: Marco): void {
    if (orden.startsWith('(')) {
      const fin = cierreDe(orden, 0, 'batch');
      if (fin < 0) {
        this.abrir(marco);
        const dentro = orden.slice(1).trim();
        if (dentro) this.sentenciasBatch(dentro);
        return;
      }
      this.abrir(marco);
      const dentro = orden.slice(1, fin).trim();
      if (dentro) this.sentenciasBatch(dentro);
      const cerrado = this.cerrar();
      const despues = orden.slice(fin + 1).trim();
      const sino = /^else\b\s*(.*)$/i.exec(despues);
      if (sino) this.ramaElseBatch(cerrado, sino[1] ?? '');
      return;
    }
    this.abrir(marco);
    if (orden) this.sentenciasBatch(orden);
    this.cerrar();
  }

  private ramaElseBatch(previo: Marco | null, resto: string): void {
    const p: Marco = previo ?? { bloque: 'si', activo: null, hubo: null };
    if (/^if\b/i.test(resto)) {
      this.ifBatch(resto.slice(2).trim(), p);
      return;
    }
    const activo = p.hubo === true ? false : p.hubo === false ? true : null;
    this.narrar('siNo', '', activo);
    this.cuerpoBatch(resto.trim(), { bloque: 'siNo', activo, hubo: true });
  }

  private forBatch(crudo: string): void {
    const m = /^for\b(.*?)\s(%%?[A-Za-z])\s+in\s*\(/i.exec(crudo);
    if (!m) {
      this.orden(crudo, crudo);
      return;
    }
    const abre = m[0].length - 1;
    const cierra = cierreDe(crudo, abre, 'batch');
    if (cierra < 0) {
      this.orden(crudo, crudo);
      return;
    }
    const variable = m[2] ?? '';
    const conjunto = crudo.slice(abre + 1, cierra);
    const resto = /^\s*do\b\s*(.*)$/i.exec(crudo.slice(cierra + 1));
    const { texto: x, vacias } = this.expandirBatch(conjunto);
    const opciones = (m[1] ?? '').trim();
    this.narrar(
      'para',
      `${variable.replace('%%', '%')} in (${x.trim()})${opciones ? ` ${opciones}` : ''}`,
      null,
      vacias,
    );
    this.cuerpoBatch((resto?.[1] ?? '').trim(), {
      bloque: 'para',
      activo: null,
      hubo: null,
      variable: variable.replace('%%', '%'),
    });
  }

  /* ═══════════════════════════════ PowerShell ═══════════════════════════════ */

  private correrPs(fuentes: Fuente[]): void {
    // Los comentarios de bloque `<# … #>` se vacían (sin cambiar los números de línea).
    let enBloque = false;
    for (const f of fuentes) {
      let t = f.texto;
      let limpio = '';
      while (t.length) {
        if (enBloque) {
          const fin = t.indexOf('#>');
          if (fin < 0) {
            t = '';
            break;
          }
          enBloque = false;
          t = t.slice(fin + 2);
          continue;
        }
        const ini = t.indexOf('<#');
        if (ini < 0) {
          limpio += t;
          break;
        }
        limpio += t.slice(0, ini);
        enBloque = true;
        t = t.slice(ini + 2);
      }
      f.texto = limpio;
    }
    const saltar = this.paramPs(fuentes);
    for (const f of fuentes) {
      if (this.parado) return;
      if (saltar.has(f.n)) continue;
      this.lineaActual = f.n;
      const t = sinComentario(f.texto, 'powershell').trim();
      if (!t) continue;
      this.lineaPs(t);
    }
  }

  /** `param( … )` al principio: los valores por omisión y los argumentos escritos. */
  private paramPs(fuentes: Fuente[]): Set<number> {
    const saltar = new Set<number>();
    let i = 0;
    while (i < fuentes.length) {
      const t = sinComentario(fuentes[i]!.texto, 'powershell').trim();
      if (t === '' || /^\[[\w.]+(\(.*\))?\]$/.test(t) || /^#requires/i.test(t)) {
        i++;
        continue;
      }
      break;
    }
    const primera = fuentes[i];
    if (!primera || !/^param\s*\(/i.test(sinComentario(primera.texto, 'powershell').trim())) {
      this.argsLibres = [...this.args];
      this.vars.set('args', this.args.join(' '));
      return saltar;
    }
    let texto = '';
    let fin = -1;
    let j = i;
    for (; j < fuentes.length && j < i + 200; j++) {
      texto += `${sinComentario(fuentes[j]!.texto, 'powershell')}\n`;
      saltar.add(fuentes[j]!.n);
      const abre = texto.indexOf('(');
      fin = cierreDe(texto, abre, 'powershell');
      if (fin >= 0) break;
    }
    if (fin < 0) {
      this.argsLibres = [...this.args];
      this.vars.set('args', this.args.join(' '));
      return new Set();
    }
    const dentro = texto.slice(texto.indexOf('(') + 1, fin);
    const libres = [...this.args];
    const nombrados = new Map<string, string>();
    for (let k = 0; k < libres.length; k++) {
      const m = /^-([A-Za-z_]\w*)$/.exec(libres[k]!);
      if (m && k + 1 < libres.length) {
        nombrados.set(m[1]!.toLowerCase(), libres[k + 1]!);
        libres.splice(k, 2);
        k--;
      }
    }
    this.lineaActual = primera.n;
    for (const entrada of partirNivelCero(dentro, ',', 'powershell')) {
      const limpia = entrada.replace(/\[[^\]]*(\([^)]*\))?[^\]]*\]/g, ' ').trim();
      const m = /^\$([A-Za-z_]\w*)\s*(?:=\s*([\s\S]+))?$/.exec(limpia);
      if (!m) continue;
      const nombre = m[1]!;
      let valor: Valor;
      let vacias: string[] = [];
      if (nombrados.has(nombre.toLowerCase())) valor = nombrados.get(nombre.toLowerCase())!;
      else if (libres.length) valor = libres.shift()!;
      else if (m[2] !== undefined) {
        const e = this.evaluarPs(m[2].trim());
        valor = e?.texto ?? null;
        vacias = e?.vacias ?? [];
      } else {
        valor = '';
        vacias = [`$${nombre}`];
      }
      this.asignar(
        nombre,
        valor,
        `$${nombre} = ${valor ?? desconocido(m[2]?.trim() ?? '')}`,
        vacias,
      );
    }
    this.argsLibres = libres;
    this.vars.set('args', libres.join(' '));
    return saltar;
  }

  /** ¿Empieza un bloque de control? (`if (…)`, `foreach (…)`, `function X`, `try`…). */
  private esCabeceraPs(t: string): boolean {
    return /^(if|elseif|else|foreach|for|while|do|until|switch|function|filter|try|catch|finally|trap|begin|process|end)(?=[\s({]|$)/i.test(
      t,
    );
  }

  /** Parte una línea en sentencias y llaves, dejando dentro los `{ … }` de una sola línea. */
  private segmentosPs(t: string): ({ s: string } | { abre: true } | { cierra: true })[] {
    const res: ({ s: string } | { abre: true } | { cierra: true })[] = [];
    const { fuera } = mascara(t, 'powershell');
    let cur = '';
    let parentesis = 0;
    for (let i = 0; i < t.length; i++) {
      const c = t[i]!;
      if (!fuera[i]) {
        cur += c;
        continue;
      }
      if (c === '(') parentesis++;
      if (c === ')') parentesis = Math.max(0, parentesis - 1);
      if (parentesis > 0) {
        cur += c;
        continue;
      }
      if (c === ';') {
        if (cur.trim()) res.push({ s: cur.trim() });
        cur = '';
        continue;
      }
      if (c === '{') {
        const cabecera = cur.trim();
        const fin = cierreDe(t, i, 'powershell', '{', '}');
        const deControl =
          cabecera === '' ||
          this.esCabeceraPs(cabecera) ||
          cabecera.endsWith('@') ||
          this.marcos.at(-1)?.bloque === 'segun';
        if (!deControl && fin >= 0) {
          cur += t.slice(i, fin + 1);
          i = fin;
          continue;
        }
        if (cabecera) res.push({ s: cabecera });
        res.push({ abre: true });
        cur = '';
        continue;
      }
      if (c === '}') {
        if (cur.trim()) res.push({ s: cur.trim() });
        res.push({ cierra: true });
        cur = '';
        continue;
      }
      cur += c;
    }
    if (cur.trim()) res.push({ s: cur.trim() });
    return res;
  }

  private lineaPs(t: string): void {
    const seg = this.segmentosPs(t);
    for (let k = 0; k < seg.length; k++) {
      if (this.parado) return;
      const s = seg[k]!;
      if ('abre' in s) {
        this.abrirPs(this.pendiente ?? '');
        this.pendiente = null;
        continue;
      }
      if ('cierra' in s) {
        this.pendiente = null;
        if (this.marcos.length) this.ultimoCerrado = this.cerrar();
        continue;
      }
      const siguiente = seg[k + 1];
      if (siguiente && 'abre' in siguiente) {
        this.pendiente = s.s;
        continue;
      }
      if (this.pendiente !== null) {
        // La cabecera no tuvo `{`: era una sentencia más.
        const p = this.pendiente;
        this.pendiente = null;
        this.sentenciaPs(p);
      }
      if (this.esCabeceraPs(s.s) && k === seg.length - 1 && !/^(do|while|until)\b/i.test(s.s)) {
        this.pendiente = s.s;
        continue;
      }
      if (
        /^(while|until)\b/i.test(s.s) &&
        k === seg.length - 1 &&
        this.ultimoCerrado?.bloque !== 'hacer'
      ) {
        this.pendiente = s.s;
        continue;
      }
      this.sentenciaPs(s.s);
    }
  }

  private condicionPs(cabecera: string): string {
    const abre = cabecera.indexOf('(');
    if (abre < 0) return cabecera.replace(/^\w+\s*/, '');
    const fin = cierreDe(cabecera, abre, 'powershell');
    return cabecera.slice(abre + 1, fin < 0 ? undefined : fin).trim();
  }

  private abrirPs(cabecera: string): void {
    const kw = (/^[A-Za-z]+/.exec(cabecera)?.[0] ?? '').toLowerCase();
    const previo = this.ultimoCerrado;
    this.ultimoCerrado = null;
    const segun = this.marcos.at(-1)?.bloque === 'segun';
    if (cabecera.endsWith('@') || this.enDatos()) {
      if (cabecera.endsWith('@')) {
        const m = /^\$([\w:]+)\s*=\s*@$/.exec(cabecera);
        if (m) this.asignar(m[1]!, null, `$${m[1]!} = @{ … }`);
      }
      this.abrir({ bloque: 'bloque', activo: true, hubo: true, datos: true });
      return;
    }
    if (segun && !this.esCabeceraPs(cabecera)) {
      this.narrar('opcion', cabecera, null);
      this.abrir({ bloque: 'opcion', activo: null, hubo: null });
      return;
    }
    switch (kw) {
      case 'if': {
        const c = this.condicionPs(cabecera);
        const r = this.condPs(c);
        this.narrar('si', r.texto, r.cumple, r.vacias);
        this.abrir({ bloque: 'si', activo: r.cumple, hubo: r.cumple });
        return;
      }
      case 'elseif': {
        const p = previo ?? { bloque: 'si', activo: null, hubo: null };
        const r = this.condPs(this.condicionPs(cabecera));
        const activo = p.hubo === true ? false : p.hubo === null ? y3(null, r.cumple) : r.cumple;
        this.narrar('sinoSi', r.texto, activo, r.vacias);
        this.abrir({ bloque: 'si', activo, hubo: o3(p.hubo, r.cumple) });
        return;
      }
      case 'else': {
        const p = previo ?? { bloque: 'si', activo: null, hubo: null };
        const activo = p.hubo === true ? false : p.hubo === false ? true : null;
        this.narrar('siNo', '', activo);
        this.abrir({ bloque: 'siNo', activo, hubo: true });
        return;
      }
      case 'foreach':
      case 'for': {
        const c = this.condicionPs(cabecera);
        const variable = kw === 'foreach' ? /^\$(\w+)/.exec(c)?.[1] : undefined;
        const e = this.expandirPsTexto(c);
        this.narrar('para', e.texto, null, e.vacias);
        if (variable) this.vars.set(variable.toLowerCase(), null);
        this.abrir({
          bloque: 'para',
          activo: null,
          hubo: null,
          ...(variable ? { variable } : {}),
        });
        return;
      }
      case 'while':
      case 'until': {
        const r = this.condPs(this.condicionPs(cabecera));
        this.narrar(kw === 'while' ? 'mientras' : 'hasta', r.texto, null, r.vacias);
        this.abrir({ bloque: kw === 'while' ? 'mientras' : 'hasta', activo: null, hubo: null });
        return;
      }
      case 'do':
        this.narrar('hacer', '', null);
        this.abrir({ bloque: 'hacer', activo: null, hubo: null });
        return;
      case 'switch': {
        const e = this.expandirPsTexto(this.condicionPs(cabecera));
        this.narrar('segun', e.texto, null, e.vacias);
        this.abrir({ bloque: 'segun', activo: true, hubo: true });
        return;
      }
      case 'function':
      case 'filter': {
        const nombre = /^\w+\s+([\w-]+)/.exec(cabecera)?.[1] ?? '';
        if (nombre) this.funciones.add(nombre.toLowerCase());
        this.emitir({ clase: 'bloque', bloque: 'funcion', texto: nombre, destino: nombre });
        this.abrir({ bloque: 'funcion', activo: true, hubo: true, funcion: true });
        return;
      }
      case 'trap':
        this.abrir({ bloque: 'funcion', activo: true, hubo: true, funcion: true });
        return;
      case 'try':
        this.narrar('intentar', '');
        this.abrir({ bloque: 'intentar', activo: true, hubo: true });
        return;
      case 'catch':
        this.narrar('capturar', cabecera.slice(5).trim(), null);
        this.abrir({ bloque: 'capturar', activo: null, hubo: null });
        return;
      case 'finally':
        this.narrar('finalmente', '');
        this.abrir({ bloque: 'finalmente', activo: true, hubo: true });
        return;
      case 'begin':
      case 'process':
      case 'end':
        this.abrir({ bloque: 'bloque', activo: true, hubo: true });
        return;
    }
    // `… | ForEach-Object {` o `… | Where-Object {` en varias líneas.
    const tubos = partirNivelCero(cabecera, '|', 'powershell').map((x) => x.trim());
    const ultimo = (tubos.at(-1) ?? '').toLowerCase();
    if (tubos.length > 1 && /^(foreach-object|%|where-object|\?|foreach)$/.test(ultimo)) {
      const antes = tubos.slice(0, -1).join(' | ');
      const e = this.expandirPsTexto(antes);
      this.orden(e.texto, antes, e.vacias);
      this.narrar('para', e.texto, null);
      this.vars.set('_', null);
      this.abrir({ bloque: 'para', activo: null, hubo: null });
      return;
    }
    this.abrir({ bloque: 'bloque', activo: true, hubo: true });
  }

  /** Lee una variable de PowerShell (`$x`, `$env:X`, `${x}`, `$script:x`, `$args[0]`). */
  private variablePs(ref: string): { texto: string; definida: boolean; desconocida: boolean } {
    let nombre = ref.replace(/^\$/, '').replace(/^\{(.*)\}$/, '$1');
    const env = /^env:(.+)$/i.exec(nombre);
    if (env) {
      const k = (env[1] ?? '').toUpperCase();
      const v = this.entorno.get(k);
      return { texto: v ?? '', definida: v !== undefined, desconocida: false };
    }
    nombre = nombre.replace(/^(script|global|local|private):/i, '');
    const arg = /^args\[(\d+)\]$/i.exec(nombre);
    if (arg) {
      const v = this.argsLibres[Number(arg[1])];
      return { texto: v ?? '', definida: v !== undefined, desconocida: false };
    }
    const k = nombre.toLowerCase();
    // Las automáticas que dependen de lo que pasó al ejecutar (otro programa, un error, el objeto
    // del bucle) solo se conocen de verdad: no se dan por vacías ni por cero.
    if (!this.vars.has(k) && VARIABLES_PS_EN_EJECUCION.has(k))
      return { texto: desconocido(`$${nombre}`), definida: true, desconocida: true };
    if (!this.vars.has(k)) return { texto: '', definida: false, desconocida: false };
    const v = this.vars.get(k);
    if (v === null || v === undefined)
      return { texto: desconocido(`$${nombre}`), definida: true, desconocida: true };
    return { texto: v, definida: true, desconocida: false };
  }

  /** Expande una cadena entre comillas dobles de PowerShell. */
  private expandirPsCadena(s: string, vacias: string[]): { texto: string; desconocida: boolean } {
    let out = '';
    let desconocida = false;
    let i = 0;
    while (i < s.length) {
      const c = s[i]!;
      if (c === '`' && i + 1 < s.length) {
        const n = s[i + 1]!;
        out += n === 'n' ? '\n' : n === 't' ? '\t' : n === '0' ? '' : n === 'r' ? '' : n;
        i += 2;
        continue;
      }
      if (c === '"' && s[i + 1] === '"') {
        out += '"';
        i += 2;
        continue;
      }
      if (c === '$') {
        const resto = s.slice(i);
        if (resto.startsWith('$(')) {
          const fin = cierreDe(resto, 1, 'powershell');
          if (fin > 0) {
            const e = this.evaluarPs(resto.slice(2, fin));
            if (e) {
              out += e.texto;
              vacias.push(...e.vacias);
            } else {
              out += desconocido(resto.slice(0, fin + 1));
              desconocida = true;
            }
            i += fin + 1;
            continue;
          }
        }
        const m =
          /^\$(\{[^}]+\}|env:[A-Za-z_][\w()]*|(?:script:|global:|local:)?[A-Za-z_]\w*)/i.exec(
            resto,
          );
        if (m) {
          const v = this.variablePs(m[0]);
          if (!v.definida) vacias.push(m[0]);
          if (v.desconocida) desconocida = true;
          out += v.texto;
          i += m[0].length;
          continue;
        }
      }
      out += c;
      i++;
    }
    return { texto: out, desconocida };
  }

  /** Expande `$x` en un texto que no es una cadena (cabeceras de bucles, órdenes). */
  private expandirPsTexto(t: string): Expandido {
    const vacias: string[] = [];
    const { fuera } = mascara(t, 'powershell');
    let out = '';
    let desconocida = false;
    let i = 0;
    while (i < t.length) {
      const c = t[i]!;
      if (c === '"' && fuera[i]) {
        let j = i + 1;
        while (j < t.length && t[j] !== '"') j += t[j] === '`' ? 2 : 1;
        const e = this.expandirPsCadena(t.slice(i + 1, j), vacias);
        if (e.desconocida) desconocida = true;
        out += `"${e.texto}"`;
        i = j + 1;
        continue;
      }
      if (c === "'" && fuera[i]) {
        let j = i + 1;
        while (j < t.length && !(t[j] === "'" && t[j + 1] !== "'")) j += t[j] === "'" ? 2 : 1;
        out += t.slice(i, j + 1);
        i = j + 1;
        continue;
      }
      if (c === '$' && fuera[i]) {
        const m =
          /^\$(\{[^}]+\}|env:[A-Za-z_][\w()]*|(?:script:|global:|local:)?[A-Za-z_]\w*(?:\[\d+\])?)/i.exec(
            t.slice(i),
          );
        if (m && !/^\$(true|false|null|_)$/i.test(m[0])) {
          const v = this.variablePs(m[0]);
          if (!v.definida) vacias.push(m[0]);
          if (v.desconocida) desconocida = true;
          out += v.definida
            ? v.desconocida
              ? v.texto
              : /\s/.test(v.texto)
                ? `"${v.texto}"`
                : v.texto
            : m[0];
          i += m[0].length;
          continue;
        }
      }
      out += c;
      i++;
    }
    return { texto: out, vacias: [...new Set(vacias)], desconocida };
  }

  /** Formato de fecha de .NET (`yyyy-MM-dd HH:mm:ss`). */
  private fechaNet(formato: string): string {
    const d = this.ahora;
    return formato.replace(/yyyy|yy|MM|dd|HH|hh|mm|ss|fff/g, (t) => {
      switch (t) {
        case 'yyyy':
          return String(d.getFullYear());
        case 'yy':
          return dos(d.getFullYear() % 100);
        case 'MM':
          return dos(d.getMonth() + 1);
        case 'dd':
          return dos(d.getDate());
        case 'HH':
          return dos(d.getHours());
        case 'hh':
          return dos(d.getHours() % 12 || 12);
        case 'mm':
          return dos(d.getMinutes());
        case 'ss':
          return dos(d.getSeconds());
        default:
          return String(d.getMilliseconds()).padStart(3, '0');
      }
    });
  }

  /**
   * Valor de una expresión sencilla de PowerShell, o null si hace falta ejecutar algo para
   * saberlo (una orden, una propiedad de un objeto…).
   */
  private evaluarPs(expr: string, profundidad = 0): Expandido | null {
    if (profundidad > 8) return null;
    let e = expr.trim();
    if (e === '') return { texto: '', vacias: [], desconocida: false };
    while (e.startsWith('(') && cierreDe(e, 0, 'powershell') === e.length - 1)
      e = e.slice(1, -1).trim();
    e = e.replace(/^\[(string|int|int32|int64|long|double|decimal|bool)\]\s*/i, '');
    // Operador de formato: "{0} de {1}" -f $a, $b
    const formato = partirNivelCero(e, ' -f ', 'powershell');
    if (formato.length === 2) {
      const plantilla = this.evaluarPs(formato[0]!, profundidad + 1);
      if (!plantilla) return null;
      const valores = partirNivelCero(formato[1]!, ',', 'powershell').map((v) =>
        this.evaluarPs(v, profundidad + 1),
      );
      if (valores.some((v) => v === null)) return null;
      const texto = plantilla.texto.replace(
        /\{(\d+)(?::[^}]*)?\}/g,
        (_m, n: string) => valores[Number(n)]?.texto ?? '',
      );
      return { texto, vacias: valores.flatMap((v) => v!.vacias), desconocida: false };
    }
    const sumandos = partirNivelCero(e, '+', 'powershell');
    if (sumandos.length > 1 && sumandos.every((x) => x.trim() !== '')) {
      const partes = sumandos.map((x) => this.evaluarPs(x, profundidad + 1));
      if (partes.some((p) => p === null)) return null;
      const vacias = partes.flatMap((p) => p!.vacias);
      const primera = sumandos[0]!.trim();
      if (partes.every((p) => esEntero(p!.texto)) && !/^["']/.test(primera)) {
        return {
          texto: String(partes.reduce((a, p) => a + Number(p!.texto), 0)),
          vacias,
          desconocida: false,
        };
      }
      return { texto: partes.map((p) => p!.texto).join(''), vacias, desconocida: false };
    }
    if (/^-?\d+(\.\d+)?$/.test(e)) return { texto: e, vacias: [], desconocida: false };
    if (/^[\d\s+\-*/%()$\w]+$/.test(e) && /[-*/%]/.test(e) && /\d/.test(e)) {
      const v = calcularEntero(e, (n) => {
        const x = this.variablePs(n);
        return x.desconocida ? null : x.definida ? x.texto : undefined;
      });
      if (v !== null) return { texto: String(v), vacias: [], desconocida: false };
    }
    if (e.startsWith("'") && e.endsWith("'") && e.length >= 2)
      return { texto: e.slice(1, -1).replace(/''/g, "'"), vacias: [], desconocida: false };
    if (e.startsWith('"') && e.endsWith('"') && e.length >= 2) {
      const vacias: string[] = [];
      const r = this.expandirPsCadena(e.slice(1, -1), vacias);
      return { texto: r.texto, vacias: [...new Set(vacias)], desconocida: r.desconocida };
    }
    if (/^\$(true|false|null)$/i.test(e)) {
      const k = e.slice(1).toLowerCase();
      return {
        texto: k === 'true' ? 'True' : k === 'false' ? 'False' : '',
        vacias: [],
        desconocida: false,
      };
    }
    if (
      /^\$(\{[^}]+\}|env:[A-Za-z_][\w()]*|(?:script:|global:|local:)?[A-Za-z_]\w*(\[\d+\])?)$/i.test(
        e,
      )
    ) {
      const v = this.variablePs(e);
      if (v.desconocida) return null;
      return { texto: v.texto, vacias: v.definida ? [] : [e], desconocida: false };
    }
    const fecha =
      /^Get-Date\s+-Format\s+(['"])(.*)\1$/i.exec(e) ??
      /^\(Get-Date\)\.ToString\((['"])(.*)\1\)$/i.exec(e);
    if (fecha) return { texto: this.fechaNet(fecha[2] ?? ''), vacias: [], desconocida: false };
    const unir =
      /^Join-Path\s+(?:-Path\s+)?(\S+|"[^"]*"|'[^']*')\s+(?:-ChildPath\s+)?(\S+|"[^"]*"|'[^']*')$/i.exec(
        e,
      );
    if (unir) {
      const a = this.evaluarPs(unir[1]!, profundidad + 1);
      const b = this.evaluarPs(unir[2]!, profundidad + 1);
      if (a && b) {
        const base = a.texto.replace(/[\\/]+$/, '');
        const hijo = b.texto.replace(/^[\\/]+/, '');
        return {
          texto: `${base}\\${hijo}`,
          vacias: [...a.vacias, ...b.vacias],
          desconocida: false,
        };
      }
      return null;
    }
    return null;
  }

  /** Condición de un `if`/`while` de PowerShell. */
  private condPs(c: string): { texto: string; cumple: boolean | null; vacias: string[] } {
    const e = this.expandirPsTexto(c);
    return { texto: e.texto, cumple: this.evaluarCondPs(c, 0), vacias: e.vacias };
  }

  private evaluarCondPs(c: string, profundidad: number): boolean | null {
    if (profundidad > 8) return null;
    let t = c.trim();
    while (t.startsWith('(') && cierreDe(t, 0, 'powershell') === t.length - 1)
      t = t.slice(1, -1).trim();
    for (const [sep, junta] of [
      [' -or ', o3],
      [' -and ', y3],
    ] as const) {
      const partes = partirNivelCero(t, sep, 'powershell');
      if (partes.length > 1)
        return partes
          .map((p) => this.evaluarCondPs(p, profundidad + 1))
          .reduce((a, b) => junta(a, b));
    }
    const negado = /^(?:-not\s+|!\s*)([\s\S]+)$/i.exec(t);
    if (negado) return no3(this.evaluarCondPs(negado[1]!, profundidad + 1));
    const op =
      /\s-(c|i)?(eq|ne|gt|ge|lt|le|like|notlike|match|notmatch|contains|notcontains|in|notin)\s/i;
    const { fuera, prof } = mascara(t, 'powershell');
    let m: RegExpExecArray | null = null;
    const re = new RegExp(op.source, 'gi');
    for (let x = re.exec(t); x; x = re.exec(t)) {
      if (fuera[x.index] && prof[x.index] === 0) {
        m = x;
        break;
      }
    }
    if (m) {
      const a = this.evaluarPs(t.slice(0, m.index), profundidad + 1);
      const b = this.evaluarPs(t.slice(m.index + m[0].length), profundidad + 1);
      if (!a || !b || a.desconocida || b.desconocida) return null;
      const sensible = m[1]?.toLowerCase() === 'c';
      const o = m[2]!.toLowerCase();
      if (o === 'like') return comodin(sensible ? a.texto : a.texto.toLowerCase(), b.texto);
      if (o === 'notlike') return !comodin(a.texto, b.texto);
      if (['eq', 'ne', 'gt', 'ge', 'lt', 'le'].includes(o))
        return comparar(a.texto, o, b.texto, sensible);
      return null;
    }
    const v = this.evaluarPs(t, profundidad + 1);
    if (!v || v.desconocida) return null;
    return !(v.texto === '' || v.texto === '0' || v.texto === 'False');
  }

  /** Argumentos de `Write-Host` y compañía: textos, variables y `( … )`, sin los parámetros. */
  private argumentosSalidaPs(t: string): { texto: string; vacias: string[]; sinSalto: boolean } {
    const vacias: string[] = [];
    const partes: string[] = [];
    let sinSalto = false;
    let separador = ' ';
    const { fuera, prof } = mascara(t, 'powershell');
    const tokens: string[] = [];
    let cur = '';
    for (let i = 0; i < t.length; i++) {
      if (/\s/.test(t[i]!) && fuera[i] && prof[i] === 0) {
        if (cur) tokens.push(cur);
        cur = '';
      } else cur += t[i];
    }
    if (cur) tokens.push(cur);
    for (let k = 0; k < tokens.length; k++) {
      const tok = tokens[k]!;
      if (/^-(NoNewline)$/i.test(tok)) {
        sinSalto = true;
        continue;
      }
      if (/^-(ForegroundColor|BackgroundColor|InformationAction|Tags)$/i.test(tok)) {
        k++;
        continue;
      }
      if (/^-Separator$/i.test(tok)) {
        separador = this.evaluarPs(tokens[k + 1] ?? '')?.texto ?? ' ';
        k++;
        continue;
      }
      if (/^-(Object|MessageData|Message|InputObject)$/i.test(tok)) continue;
      const e = this.evaluarPs(tok.replace(/,$/, ''));
      if (e) {
        partes.push(e.texto);
        vacias.push(...e.vacias);
      } else {
        const x = this.expandirPsTexto(tok);
        partes.push(tok.startsWith('$') || tok.startsWith('(') ? desconocido(tok) : x.texto);
        vacias.push(...x.vacias);
      }
    }
    return { texto: partes.join(separador), vacias: [...new Set(vacias)], sinSalto };
  }

  private sentenciaPs(sentencia: string): void {
    if (this.parado || this.enDatos()) return;
    const s = sentencia.trim().replace(/;$/, '');
    if (!s) return;
    const previo = this.ultimoCerrado;
    this.ultimoCerrado = null;
    if (/^(while|until)\b/i.test(s) && previo?.bloque === 'hacer') {
      const r = this.condPs(this.condicionPs(s));
      this.narrar(/^while/i.test(s) ? 'mientras' : 'hasta', r.texto, null, r.vacias);
      return;
    }
    if (/^\[[\w.]+(\(.*\))?\]$/.test(s) || /^#requires/i.test(s)) return;
    if (/^param\s*\(/i.test(s)) return;

    // Asignaciones: $x = …, $x += …, [string]$x = …, $env:X = …
    const asig =
      /^(?:\[[^\]]+\]\s*)*\$(\{[^}]+\}|[A-Za-z_][\w:]*)\s*([+\-*/]?=)(?!=)\s*([\s\S]*)$/.exec(s);
    if (asig) {
      this.asignacionPs(asig[1]!, asig[2]!, asig[3]!, s);
      return;
    }
    const masmas = /^\$([A-Za-z_][\w:]*)(\+\+|--)$/.exec(s);
    if (masmas) {
      this.asignacionPs(masmas[1]!, masmas[2] === '++' ? '+=' : '-=', '1', s);
      return;
    }

    // Tuberías que acaban en un archivo o en nada.
    const tubos = partirNivelCero(s, '|', 'powershell').map((x) => x.trim());
    const ultimo = tubos.at(-1) ?? '';
    if (tubos.length > 1) {
      const destino =
        /^(Out-File|Set-Content|Add-Content|Tee-Object)\b(?:\s+(?:-FilePath|-Path|-LiteralPath)?\s*)?(\S+|"[^"]*"|'[^']*')?/i.exec(
          ultimo,
        );
      const fuente = tubos.slice(0, -1).join(' | ');
      const valor = /^(Write-Output|echo|Write)\s+/i.test(fuente)
        ? this.argumentosSalidaPs(fuente.replace(/^\S+\s+/, ''))
        : this.evaluarPs(fuente);
      if (destino && valor && tubos.length === 2) {
        const ruta = this.evaluarPs(destino[2] ?? '')?.texto ?? destino[2] ?? '';
        this.emitir({ clase: 'archivo', texto: valor.texto, destino: ruta, vacias: valor.vacias });
        return;
      }
      if (/^Out-Null$/i.test(ultimo) && tubos.length === 2 && valor) return;
    }

    const palabra = (/^[^\s(]+/.exec(s)?.[0] ?? '').toLowerCase();
    const resto = s.slice(palabra.length).trim();
    switch (palabra) {
      case 'write-host':
      case 'write-output':
      case 'write':
      case 'echo':
      case 'write-information': {
        const r = this.argumentosSalidaPs(resto);
        this.salida(r.texto, r.vacias, r.sinSalto);
        return;
      }
      case 'write-warning': {
        const r = this.argumentosSalidaPs(resto);
        this.emitir({ clase: 'aviso', texto: r.texto, vacias: r.vacias });
        return;
      }
      case 'write-error': {
        const r = this.argumentosSalidaPs(resto);
        this.emitir({ clase: 'error', texto: r.texto, vacias: r.vacias });
        return;
      }
      case 'write-verbose':
      case 'write-debug':
      case 'write-progress':
        return;
      case 'throw': {
        const r = resto ? this.argumentosSalidaPs(resto) : { texto: '', vacias: [] };
        this.emitir({ clase: 'error', texto: r.texto, vacias: r.vacias });
        if (!this.marcos.some((m) => m.bloque === 'intentar')) this.terminar(1);
        return;
      }
      case 'exit': {
        const v = this.evaluarPs(resto);
        this.terminar(v && esEntero(v.texto) ? Number(v.texto) : 0);
        return;
      }
      case 'return':
        if (!this.marcos.length) this.terminar(0);
        return;
      case 'read-host': {
        const r = this.argumentosSalidaPs(resto.replace(/^-Prompt\s+/i, ''));
        this.pedir('lectura', r.texto, undefined, r.vacias);
        return;
      }
      case 'pause':
        this.pedir('pausa', '');
        return;
      case 'break':
      case 'continue':
        return;
    }
    if (/^["']/.test(s)) {
      const e = this.evaluarPs(s);
      if (e) {
        this.salida(e.texto, e.vacias);
        return;
      }
    }
    if (/^\$[\w:{}]+$/.test(s)) {
      const e = this.evaluarPs(s);
      this.salida(e ? e.texto : desconocido(s), e?.vacias ?? []);
      return;
    }
    if (this.funciones.has(palabra)) {
      const e = this.expandirPsTexto(s);
      this.emitir({
        clase: 'bloque',
        bloque: 'llamada',
        texto: e.texto,
        destino: palabra,
        vacias: e.vacias,
      });
      return;
    }
    const e = this.expandirPsTexto(s);
    this.orden(e.texto, s, e.vacias);
  }

  private asignacionPs(nombreCrudo: string, op: string, rhs: string, crudo: string): void {
    const nombre = nombreCrudo.replace(/^\{(.*)\}$/, '$1');
    const env = /^env:(.+)$/i.exec(nombre);
    const visible = `$${nombre}`;
    const derecha = rhs.trim();
    if (/^Read-Host\b/i.test(derecha)) {
      const r = this.argumentosSalidaPs(
        derecha.replace(/^Read-Host\s*/i, '').replace(/^-Prompt\s+/i, ''),
      );
      const dato = this.pedir('lectura', r.texto, visible, r.vacias);
      if (!this.omitida()) this.vars.set(this.clave(nombre), dato ?? '');
      return;
    }
    let e = this.evaluarPs(derecha);
    if (e && op !== '=') {
      const actual = this.variablePs(`$${nombre}`);
      if (actual.desconocida) e = null;
      else {
        const a = actual.texto;
        const b = e.texto;
        if (esEntero(a || '0') && esEntero(b)) {
          const x = Number(a || '0');
          const y = Number(b);
          const r =
            op === '+='
              ? x + y
              : op === '-='
                ? x - y
                : op === '*='
                  ? x * y
                  : y === 0
                    ? NaN
                    : Math.trunc(x / y);
          e = Number.isFinite(r) ? { ...e, texto: String(r) } : null;
        } else if (op === '+=') e = { ...e, texto: a + b };
        else e = null;
      }
    }
    let nucleo = derecha.replace(/^(\[[\w.]+\]\s*)+/, '');
    if (nucleo.startsWith('(')) {
      const fin = cierreDe(nucleo, 0, 'powershell');
      if (fin > 0) nucleo = nucleo.slice(1, fin).trim();
    }
    if (e === null && /^[A-Za-z&.]/.test(nucleo) && !/^(if|switch|foreach|for)\b/i.test(nucleo)) {
      // El valor lo da una orden: se cuenta la orden y la variable queda «por saber».
      const x = this.expandirPsTexto(nucleo);
      this.orden(x.texto, crudo, x.vacias);
    }
    if (env) {
      if (!this.omitida() && e) this.entorno.set((env[1] ?? '').toUpperCase(), e.texto);
      this.emitir({
        clase: 'asignacion',
        texto: `${visible} = ${e ? e.texto : desconocido(derecha)}`,
        destino: visible,
        vacias: e?.vacias ?? [],
      });
      return;
    }
    const limpio = nombre.replace(/^(script|global|local|private):/i, '');
    this.asignar(
      limpio,
      e ? e.texto : null,
      `$${limpio} = ${e ? (e.texto === '' ? "''" : e.texto) : desconocido(derecha)}`,
      e?.vacias ?? [],
    );
  }

  /* ═══════════════════════════════ bash / sh / zsh ═══════════════════════════════ */

  private correrPosix(fuentes: Fuente[]): void {
    let i = 0;
    while (i < fuentes.length && !this.parado) {
      let f = fuentes[i]!;
      this.lineaActual = f.n;
      if (i === 0 && f.texto.startsWith('#!')) {
        if (/zsh/.test(f.texto)) this.shell = 'zsh';
        else if (/\/sh\b|dash/.test(f.texto)) this.shell = 'sh';
        i++;
        continue;
      }
      // Continuación con `\` al final.
      let texto = f.texto;
      while (/(^|[^\\])\\$/.test(texto) && i + 1 < fuentes.length && texto.length < 8000) {
        i++;
        texto = `${texto.slice(0, -1)} ${fuentes[i]!.texto.trim()}`;
      }
      f = { n: f.n, texto };
      const t = sinComentario(texto, 'posix').trim();
      i++;
      if (!t) continue;
      // Documento en línea: cat <<EOF … EOF
      const hd = /<<(-?)\s*(['"]?)([A-Za-z_][\w]*)\2/.exec(t);
      let cuerpo: string[] | null = null;
      let citado = false;
      if (hd) {
        cuerpo = [];
        citado = hd[2] !== '';
        const fin = hd[3]!;
        while (i < fuentes.length) {
          const l = fuentes[i]!.texto;
          i++;
          if ((hd[1] === '-' ? l.replace(/^\t+/, '') : l) === fin) break;
          if (cuerpo.length < 500) cuerpo.push(l);
        }
      }
      this.lineaPosix(t, cuerpo, citado);
    }
  }

  private lineaPosix(t: string, documento: string[] | null, citado: boolean): void {
    const { fuera, prof } = mascara(t, 'posix');
    const sentencias: { s: string; c: string | null }[] = [];
    let desde = 0;
    let conector: string | null = null;
    for (let i = 0; i < t.length; i++) {
      if (!fuera[i] || prof[i] !== 0) continue;
      const dosC = t.slice(i, i + 2);
      const condicion = /^\s*(if|elif|while|until)\s/.test(t.slice(desde, i));
      if ((dosC === '&&' || dosC === '||') && !condicion) {
        sentencias.push({ s: t.slice(desde, i), c: conector });
        conector = dosC;
        desde = i + 2;
        i++;
        continue;
      }
      if (t[i] === ';' && dosC !== '&&' && dosC !== '||') {
        sentencias.push({ s: t.slice(desde, i), c: conector });
        conector = null;
        desde = t[i + 1] === ';' ? i + 2 : i + 1;
        if (t[i + 1] === ';') i++;
      }
    }
    sentencias.push({ s: t.slice(desde), c: conector });
    for (const { s, c } of sentencias) {
      if (this.parado) return;
      const doc = documento && /<</.test(s) ? documento : null;
      if (c === '||' && s.trim()) {
        this.narrar('siFalla', s.trim(), null);
        this.abrir({ bloque: 'siFalla', activo: null, hubo: null });
        this.sentenciaPosix(s, doc, citado);
        this.cerrar();
      } else this.sentenciaPosix(s, doc, citado);
    }
  }

  private leerPosix(nombre: string): Valor | undefined {
    if (/^\d$/.test(nombre)) {
      const n = Number(nombre);
      if (n === 0) return `./${this.nombre}`;
      return this.args[n - 1];
    }
    switch (nombre) {
      case '#':
        return String(this.args.length);
      case '@':
      case '*':
        return this.args.join(' ');
      case '?':
        return '0';
      case '$':
        return '4242';
      case '!':
        return '4243';
      case 'RANDOM':
        return '4242';
    }
    return this.vars.get(nombre);
  }

  private fechaPosix(formato: string): string {
    const d = this.ahora;
    const iso = `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
    const hora = `${dos(d.getHours())}:${dos(d.getMinutes())}:${dos(d.getSeconds())}`;
    return formato.replace(/%([YmdHMSFTysej%])/g, (_m, c: string) => {
      switch (c) {
        case 'Y':
          return String(d.getFullYear());
        case 'y':
          return dos(d.getFullYear() % 100);
        case 'm':
          return dos(d.getMonth() + 1);
        case 'd':
          return dos(d.getDate());
        case 'e':
          return String(d.getDate()).padStart(2, ' ');
        case 'H':
          return dos(d.getHours());
        case 'M':
          return dos(d.getMinutes());
        case 'S':
          return dos(d.getSeconds());
        case 'F':
          return iso;
        case 'T':
          return hora;
        case 's':
          return String(Math.floor(d.getTime() / 1000));
        case 'j': {
          const inicio = new Date(d.getFullYear(), 0, 0);
          return String(Math.floor((d.getTime() - inicio.getTime()) / 86_400_000)).padStart(3, '0');
        }
        default:
          return '%';
      }
    });
  }

  /** `$(orden)`: solo se resuelven las que no necesitan ejecutar nada de verdad. */
  private sustituirPosix(orden: string, vacias: string[]): Valor {
    const t = orden.trim();
    const w = this.palabrasPosix(t, vacias);
    const [p0, ...r] = w.palabras;
    if (w.desconocida || p0 === undefined) return null;
    switch (p0) {
      case 'date':
        if (r.length === 0) return this.ahora.toString().slice(0, 24);
        if (r.length === 1 && r[0]!.startsWith('+')) return this.fechaPosix(r[0]!.slice(1));
        return null;
      case 'pwd':
        return this.vars.get('PWD') ?? null;
      case 'whoami':
        return this.vars.get('USER') ?? 'usuario';
      case 'hostname':
        return this.vars.get('HOSTNAME') ?? 'equipo';
      case 'uname':
        return r.length === 0 || r[0] === '-s'
          ? this.sistema === 'macos'
            ? 'Darwin'
            : 'Linux'
          : null;
      case 'basename': {
        if (!r[0]) return null;
        let b = r[0].replace(/\/+$/, '').replace(/^.*\//, '');
        if (r[1] && b.endsWith(r[1])) b = b.slice(0, -r[1].length);
        return b;
      }
      case 'dirname': {
        if (!r[0]) return null;
        const s = r[0].replace(/\/+$/, '');
        const k = s.lastIndexOf('/');
        return k < 0 ? '.' : k === 0 ? '/' : s.slice(0, k);
      }
      case 'echo':
        return r.join(' ');
    }
    return null;
  }

  /**
   * Parte en palabras como bash: comillas simples literales, dobles con variables, `$(…)`,
   * `$((…))`, `${X:-y}` y `~`. Las palabras vacías sin comillas desaparecen.
   */
  private palabrasPosix(t: string, vacias: string[]): { palabras: string[]; desconocida: boolean } {
    const palabras: string[] = [];
    let cur = '';
    let tiene = false;
    let desconocida = false;
    let i = 0;
    const dolar = (enComillas: boolean): void => {
      const resto = t.slice(i);
      if (resto.startsWith('$((')) {
        const fin = resto.indexOf('))');
        if (fin > 0) {
          const v = calcularEntero(resto.slice(3, fin), (n) => {
            const x = this.leerPosix(n);
            return x === undefined ? undefined : x;
          });
          if (v === null) {
            desconocida = true;
            cur += desconocido(resto.slice(0, fin + 2));
          } else cur += String(v);
          i += fin + 2;
          return;
        }
      }
      if (resto.startsWith('$(')) {
        let p = 0;
        let fin = -1;
        for (let k = 1; k < resto.length; k++) {
          if (resto[k] === '(') p++;
          else if (resto[k] === ')' && --p === 0) {
            fin = k;
            break;
          }
        }
        if (fin > 0) {
          const v = this.sustituirPosix(resto.slice(2, fin), vacias);
          if (v === null) {
            desconocida = true;
            cur += desconocido(resto.slice(0, fin + 1));
          } else cur += v;
          i += fin + 1;
          return;
        }
      }
      const llave = /^\$\{(#?)([A-Za-z_][\w]*|[0-9@*#?])(?:(:?[-=?+])([^}]*))?\}/.exec(resto);
      if (llave) {
        const v = this.leerPosix(llave[2]!);
        const op = llave[3];
        let valor: string;
        if (v === null) {
          desconocida = true;
          valor = desconocido(`\${${llave[2]!}}`);
        } else if (op && (op.startsWith(':') ? v === undefined || v === '' : v === undefined)) {
          valor = op.endsWith('-') || op.endsWith('=') ? (llave[4] ?? '') : '';
          if (op.endsWith('=') && !this.omitida()) this.vars.set(llave[2]!, valor);
        } else if (op?.endsWith('+')) valor = llave[4] ?? '';
        else {
          if (v === undefined) vacias.push(`$${llave[2]!}`);
          valor = v ?? '';
        }
        cur += llave[1] === '#' ? String(valor.length) : valor;
        i += llave[0].length;
        return;
      }
      const simple = /^\$([A-Za-z_][\w]*|[0-9@*#?$!])/.exec(resto);
      if (simple) {
        const v = this.leerPosix(simple[1]!);
        if (v === null) {
          desconocida = true;
          cur += desconocido(simple[0]);
        } else {
          if (v === undefined) vacias.push(simple[0]);
          cur += v ?? '';
        }
        i += simple[0].length;
        return;
      }
      void enComillas;
      cur += '$';
      i++;
    };
    while (i < t.length) {
      const c = t[i]!;
      if (/\s/.test(c)) {
        if (tiene || cur) palabras.push(cur);
        cur = '';
        tiene = false;
        i++;
        continue;
      }
      if (c === "'") {
        const fin = t.indexOf("'", i + 1);
        cur += t.slice(i + 1, fin < 0 ? t.length : fin);
        tiene = true;
        i = fin < 0 ? t.length : fin + 1;
        continue;
      }
      if (c === '"') {
        tiene = true;
        i++;
        while (i < t.length && t[i] !== '"') {
          if (t[i] === '\\' && /["\\$`]/.test(t[i + 1] ?? '')) {
            cur += t[i + 1];
            i += 2;
          } else if (t[i] === '$') dolar(true);
          else if (t[i] === '`') {
            const fin = t.indexOf('`', i + 1);
            const v = fin > i ? this.sustituirPosix(t.slice(i + 1, fin), vacias) : null;
            if (v === null) {
              desconocida = true;
              cur += desconocido(t.slice(i, fin + 1));
            } else cur += v;
            i = fin < 0 ? t.length : fin + 1;
          } else cur += t[i++];
        }
        i++;
        continue;
      }
      if (c === '\\') {
        cur += t[i + 1] ?? '';
        i += 2;
        continue;
      }
      if (c === '$') {
        dolar(false);
        continue;
      }
      if (c === '`') {
        const fin = t.indexOf('`', i + 1);
        const v = fin > i ? this.sustituirPosix(t.slice(i + 1, fin), vacias) : null;
        if (v === null) {
          desconocida = true;
          cur += desconocido(t.slice(i, fin + 1));
        } else cur += v;
        i = fin < 0 ? t.length : fin + 1;
        continue;
      }
      if (
        c === '~' &&
        cur === '' &&
        !tiene &&
        (t[i + 1] === undefined || /[\s/]/.test(t[i + 1]!))
      ) {
        cur += this.vars.get('HOME') ?? '~';
        i++;
        continue;
      }
      cur += c;
      i++;
    }
    if (tiene || cur) palabras.push(cur);
    return { palabras, desconocida };
  }

  /** Busca `> archivo`, `>> archivo`, `>/dev/null` o `>&2` fuera de comillas. */
  private redireccionPosix(t: string): {
    texto: string;
    destino: string | null;
    errores: boolean;
    silencio: boolean;
  } {
    const { fuera } = mascara(t, 'posix');
    let texto = t;
    let destino: string | null = null;
    let errores = false;
    let silencio = false;
    const re = /(\d?|&)(>>?)(&\d|\s*(?:"[^"]*"|'[^']*'|[^\s;|&]+))/g;
    const quitar: [number, number][] = [];
    for (let m = re.exec(t); m; m = re.exec(t)) {
      if (!fuera[m.index + (m[1]?.length ?? 0)]) continue;
      const fd = m[1] ?? '';
      const obj = (m[3] ?? '').trim();
      quitar.push([m.index, m.index + m[0].length]);
      if (obj === '&2' && fd !== '2') errores = true;
      else if (obj.startsWith('&')) continue;
      else if (fd === '2') continue;
      else if (obj === '/dev/null') silencio = true;
      else destino = obj.replace(/^["']|["']$/g, '');
    }
    for (const [a, b] of quitar.reverse()) texto = texto.slice(0, a) + texto.slice(b);
    return { texto: texto.trim(), destino, errores, silencio };
  }

  /** Condición de bash: `[ … ]`, `[[ … ]]`, `test …`, `true`, `false`, `(( … ))`. */
  private condPosix(c: string): { texto: string; cumple: boolean | null; vacias: string[] } {
    const vacias: string[] = [];
    const t = c.trim();
    const mostrar = (): string => {
      const v: string[] = [];
      const p = this.palabrasPosix(t, v);
      return p.palabras.join(' ');
    };
    return { texto: mostrar(), cumple: this.evaluarCondPosix(t, vacias, 0), vacias };
  }

  private evaluarCondPosix(
    c: string,
    vacias: string[],
    profundidad: number,
    doble = false,
  ): boolean | null {
    if (profundidad > 8) return null;
    let t = c.trim();
    for (const [sep, junta] of [
      ['||', o3],
      ['&&', y3],
    ] as const) {
      const partes = partirNivelCero(t, sep, 'posix');
      if (partes.length > 1 && !t.startsWith('[[') && partes.every((p) => p.trim() !== ''))
        return partes
          .map((p) => this.evaluarCondPosix(p, vacias, profundidad + 1))
          .reduce((a, b) => junta(a, b));
    }
    if (t.startsWith('!')) return no3(this.evaluarCondPosix(t.slice(1), vacias, profundidad + 1));
    if (t === 'true' || t === ':') return true;
    if (t === 'false') return false;
    const arit = /^\(\((.*)\)\)$/.exec(t);
    if (arit) {
      const v = calcularEntero(arit[1]!, (n) => this.leerPosix(n));
      return v === null ? null : v !== 0;
    }
    let dentro: string | null = null;
    if (t.startsWith('[[') && t.endsWith(']]')) {
      dentro = t.slice(2, -2);
      doble = true;
    } else if (t.startsWith('[') && t.endsWith(']')) dentro = t.slice(1, -1);
    else if (/^test\s/.test(t)) dentro = t.slice(5);
    if (dentro === null) return null;
    t = dentro.trim();
    for (const [sep, junta] of [
      ['||', o3],
      ['&&', y3],
      [' -o ', o3],
      [' -a ', y3],
    ] as const) {
      const partes = partirNivelCero(t, sep, 'posix');
      if (partes.length > 1)
        return partes
          .map((p) => this.evaluarCondPosix(`[ ${p} ]`, vacias, profundidad + 1, doble))
          .reduce((a, b) => junta(a, b));
    }
    const p = this.palabrasPosix(t, vacias);
    if (p.desconocida) return null;
    const w = p.palabras;
    if (w[0] === '!')
      return no3(
        this.evaluarCondPosix(`[ ${t.replace(/^!\s*/, '')} ]`, vacias, profundidad + 1, doble),
      );
    if (w.length === 1) return w[0] !== '';
    if (w.length === 2) {
      if (w[0] === '-z') return w[1] === '';
      if (w[0] === '-n') return w[1] !== '';
      return null;
    }
    if (w.length === 3) {
      const [a, op, b] = w as [string, string, string];
      // En `[[ ]]` la derecha sin comillas es un comodín (`[[ $x == *.log ]]`).
      const igual = doble && /[*?]/.test(b) ? comodin(a, b, true) : a === b;
      if (op === '=' || op === '==') return igual;
      if (op === '!=') return !igual;
      if (op === '=~') return null;
      const num = /^-(eq|ne|lt|le|gt|ge)$/.exec(op);
      if (num) return esEntero(a) && esEntero(b) ? comparar(a, num[1]!, b) : null;
      if (op === '<') return a < b;
      if (op === '>') return a > b;
    }
    return null;
  }

  private sentenciaPosix(sentencia: string, documento: string[] | null, citado: boolean): void {
    if (this.parado) return;
    let s = sentencia.trim();
    if (!s) return;
    const kw = /^(then|do|else)\s+(.+)$/.exec(s);
    if (kw && kw[1] !== 'else') s = kw[2]!.trim();
    const w0 = /^[^\s;|&]+/.exec(s)?.[0] ?? '';
    const resto = s.slice(w0.length).trim();
    const top = this.marcos.at(-1);
    switch (w0) {
      case 'then':
      case 'do':
        return;
      case 'if':
      case 'elif': {
        const r = this.condPosix(resto.replace(/;\s*then$/, ''));
        if (w0 === 'if') {
          this.narrar('si', r.texto, r.cumple, r.vacias);
          this.abrir({ bloque: 'si', activo: r.cumple, hubo: r.cumple });
        } else {
          const p =
            top?.bloque === 'si'
              ? this.cerrar()!
              : { bloque: 'si' as const, activo: null, hubo: null };
          const activo = p.hubo === true ? false : p.hubo === null ? y3(null, r.cumple) : r.cumple;
          this.narrar('sinoSi', r.texto, activo, r.vacias);
          this.abrir({ bloque: 'si', activo, hubo: o3(p.hubo, r.cumple) });
        }
        return;
      }
      case 'else': {
        const p =
          top && (top.bloque === 'si' || top.bloque === 'siNo')
            ? this.cerrar()!
            : { bloque: 'si' as const, activo: null, hubo: null };
        const activo = p.hubo === true ? false : p.hubo === false ? true : null;
        this.narrar('siNo', '', activo);
        this.abrir({ bloque: 'siNo', activo, hubo: true });
        if (resto) this.sentenciaPosix(resto, documento, citado);
        return;
      }
      case 'esac':
        if (top?.bloque === 'opcion') this.cerrar();
        this.cerrar();
        return;
      case 'fi':
      case 'done':
      case '}':
        this.cerrar();
        return;
      case 'for': {
        const variable = /^([A-Za-z_]\w*)/.exec(resto)?.[1];
        const v: string[] = [];
        const lista = /^\w+\s+in\s+(.*)$/.exec(resto);
        const texto = lista
          ? `${variable} in ${this.palabrasPosix(lista[1]!, v).palabras.join(' ')}`
          : resto;
        this.narrar('para', texto, null, v);
        if (variable) this.vars.set(variable, null);
        this.abrir({ bloque: 'para', activo: null, hubo: null, ...(variable ? { variable } : {}) });
        return;
      }
      case 'while':
      case 'until': {
        const r = this.condPosix(resto);
        this.narrar(w0 === 'while' ? 'mientras' : 'hasta', r.texto, null, r.vacias);
        this.abrir({ bloque: w0 === 'while' ? 'mientras' : 'hasta', activo: null, hubo: null });
        return;
      }
      case 'case': {
        const v: string[] = [];
        // `case $x in` (lo normal) o todo en una línea: `case $x in a) orden;; esac`.
        const partes = /^(.*?)\s+in(?:\s+(.*))?$/.exec(resto);
        this.narrar(
          'segun',
          this.palabrasPosix(partes ? partes[1]! : resto, v).palabras.join(' '),
          null,
          v,
        );
        this.abrir({ bloque: 'segun', activo: true, hubo: true });
        if (partes?.[2]) this.sentenciaPosix(partes[2], documento, citado);
        return;
      }
      case '{':
        this.abrir({ bloque: 'bloque', activo: true, hubo: true });
        if (resto) this.sentenciaPosix(resto, documento, citado);
        return;
    }
    // Opción de un `case`: `inicio)` o `a|b) orden`.
    if (top?.bloque === 'segun' || top?.bloque === 'opcion') {
      const op =
        /^\(?\s*((?:"[^"]*"|'[^']*'|[^\s()"'|])+(?:\s*\|\s*(?:"[^"]*"|'[^']*'|[^\s()"'|])+)*)\s*\)\s*(.*)$/.exec(
          s,
        );
      if (op && !/^\w+\s*\(\s*\)/.test(s)) {
        if (top.bloque === 'opcion') this.cerrar();
        this.narrar('opcion', op[1]!, null);
        this.abrir({ bloque: 'opcion', activo: null, hubo: null });
        if (op[2]) this.sentenciaPosix(op[2], documento, citado);
        return;
      }
    }
    // Definición de función: nombre() { … }  o  function nombre { … }
    const fn =
      /^(?:function\s+([A-Za-z_][\w-]*)\s*(?:\(\s*\))?|([A-Za-z_][\w-]*)\s*\(\s*\))\s*(\{?)\s*(.*)$/.exec(
        s,
      );
    if (fn) {
      const nombre = fn[1] ?? fn[2] ?? '';
      this.funciones.add(nombre);
      this.emitir({ clase: 'bloque', bloque: 'funcion', texto: nombre, destino: nombre });
      this.abrir({ bloque: 'funcion', activo: true, hubo: true, funcion: true });
      if (fn[4]) this.sentenciaPosix(fn[4], documento, citado);
      return;
    }
    if (s.endsWith('}') && top?.funcion && s !== '}') {
      this.sentenciaPosix(s.slice(0, -1), documento, citado);
      this.cerrar();
      return;
    }
    this.ordenPosix(s, documento, citado);
  }

  private ordenPosix(s: string, documento: string[] | null, citado: boolean): void {
    // Asignaciones (una o varias) al principio: X=1, Y="a b"
    const asig = /^([A-Za-z_]\w*)(\+?)=/.exec(s);
    if (asig) {
      const vacias: string[] = [];
      const valorCrudo = s.slice(asig[0].length);
      const fin = (() => {
        const { fuera, prof } = mascara(valorCrudo, 'posix');
        for (let i = 0; i < valorCrudo.length; i++)
          if (
            fuera[i] &&
            prof[i] === 0 &&
            /\s/.test(valorCrudo[i]!) &&
            !/^\s*$/.test(valorCrudo.slice(i))
          )
            return i;
        return valorCrudo.length;
      })();
      const despues = valorCrudo.slice(fin).trim();
      if (despues && !/^[A-Za-z_]\w*\+?=/.test(despues)) {
        // `LANG=C sort archivo`: la variable es solo para esa orden.
        const p = this.palabrasPosix(s, vacias);
        this.orden(p.palabras.join(' '), s, vacias);
        return;
      }
      const p = this.palabrasPosix(valorCrudo.slice(0, fin), vacias);
      const valor = p.palabras.join(' ');
      const nombre = asig[1]!;
      const subst = /^\$\(|^`/.test(valorCrudo.trim());
      if (p.desconocida && subst) {
        const orden = valorCrudo
          .trim()
          .replace(/^\$\((.*)\)$/s, '$1')
          .replace(/^`(.*)`$/s, '$1');
        const x = this.palabrasPosix(orden, []);
        this.orden(x.palabras.join(' '), orden, []);
      }
      const final = asig[2] === '+' ? `${this.vars.get(nombre) ?? ''}${valor}` : valor;
      this.asignar(nombre, p.desconocida ? null : final, `${nombre}=${final}`, vacias);
      if (despues) this.ordenPosix(despues, documento, citado);
      return;
    }
    const vacias: string[] = [];
    const red = this.redireccionPosix(s);
    const p = this.palabrasPosix(red.texto, vacias);
    const [w0, ...args] = p.palabras;
    if (w0 === undefined) return;
    switch (w0) {
      case 'echo':
      case 'printf': {
        let texto: string;
        let sinSaltoEcho = false;
        if (w0 === 'echo') {
          let interpretar = this.shell === 'zsh';
          let sinSalto = false;
          while (args[0] && /^-[neE]+$/.test(args[0])) {
            const o = args.shift()!;
            if (o.includes('e')) interpretar = true;
            if (o.includes('E')) interpretar = false;
            if (o.includes('n')) sinSalto = true;
          }
          texto = args.join(' ');
          if (interpretar) texto = texto.replace(/\\n/g, '\n').replace(/\\t/g, '\t');
          sinSaltoEcho = sinSalto;
        } else {
          const formato = args.shift() ?? '';
          let k = 0;
          texto = formato
            .replace(/%(-?\d*)([sdif%])/g, (_m, _a: string, c: string) =>
              c === '%' ? '%' : (args[k++] ?? ''),
            )
            .replace(/\\n/g, '\n')
            .replace(/\\t/g, '\t');
          sinSaltoEcho = !texto.endsWith('\n');
          texto = texto.replace(/\n$/, '');
        }
        if (red.silencio) return;
        const lineas = texto.split('\n');
        lineas.forEach((l, k) => {
          if (red.destino)
            this.emitir({ clase: 'archivo', texto: l, destino: red.destino, vacias });
          else if (red.errores) this.emitir({ clase: 'error', texto: l, vacias });
          else this.salida(l, vacias, k === lineas.length - 1 && sinSaltoEcho);
        });
        return;
      }
      case 'cat':
        if (documento) {
          const lineas = documento.map((l) => (citado ? l : this.palabrasPosixLinea(l, vacias)));
          for (const l of lineas) {
            if (red.destino)
              this.emitir({ clase: 'archivo', texto: l, destino: red.destino, vacias });
            else this.salida(l, vacias);
          }
          return;
        }
        break;
      case 'read': {
        let pregunta = '';
        const nombres: string[] = [];
        for (let k = 0; k < args.length; k++) {
          if (args[k] === '-p') pregunta = args[++k] ?? '';
          else if (/^-[rsea]+$/.test(args[k]!)) continue;
          else if (/^-[tnud]$/.test(args[k]!)) k++;
          else nombres.push(args[k]!);
        }
        const dato = this.pedir('lectura', pregunta, nombres.join(' ') || 'REPLY', vacias);
        if (!this.omitida()) {
          const destinos = nombres.length ? nombres : ['REPLY'];
          // El shell reparte el dato entre las variables; la última se queda con el resto.
          const partes = (dato ?? '').split(/\s+/);
          destinos.forEach((n, idx) => {
            const v =
              idx === destinos.length - 1 ? partes.slice(idx).join(' ') : (partes[idx] ?? '');
            this.vars.set(n, v);
          });
        }
        return;
      }
      case 'export':
      case 'local':
      case 'readonly':
      case 'declare':
      case 'typeset': {
        const resto = red.texto
          .slice(w0.length)
          .trim()
          .replace(/^(-\w+\s+)+/, '');
        if (/^[A-Za-z_]\w*\+?=/.test(resto)) {
          this.ordenPosix(resto, documento, citado);
          return;
        }
        return;
      }
      case 'unset':
        if (!this.omitida()) for (const a of args) this.vars.delete(a);
        return;
      case 'shift':
        if (!this.omitida() && !this.incierto())
          this.args = this.args.slice(Number(args[0] ?? 1) || 1);
        return;
      case 'exit':
        this.terminar(esEntero(args[0] ?? '') ? Number(args[0]) : 0);
        return;
      case 'return':
        return;
      case 'let': {
        for (const a of args) {
          const m = /^([A-Za-z_]\w*)([-+*/%]?)=(.+)$/.exec(a);
          if (!m) continue;
          const expr = m[2] ? `${m[1]} ${m[2]} (${m[3]})` : m[3]!;
          const v = calcularEntero(expr, (n) => this.leerPosix(n));
          this.asignar(m[1]!, v === null ? null : String(v), `${m[1]}=${v ?? desconocido(m[3]!)}`);
        }
        return;
      }
      case 'set':
        if (args.length && args.every((a) => /^[-+]\w+$|^pipefail$/.test(a))) {
          this.emitir({
            clase: 'orden',
            texto: p.palabras.join(' '),
            nota: 'opcionesShell',
            vacias,
          });
          return;
        }
        break;
    }
    if (/^\(\(.*\)\)$/.test(s)) {
      const m = /^\(\(\s*([A-Za-z_]\w*)\s*(\+\+|--|[-+*/%]?=)\s*(.*?)\s*\)\)$/.exec(s);
      if (m) {
        const expr =
          m[2] === '++'
            ? `${m[1]} + 1`
            : m[2] === '--'
              ? `${m[1]} - 1`
              : m[2] === '='
                ? m[3]!
                : `${m[1]} ${m[2]!.charAt(0)} (${m[3]})`;
        const v = calcularEntero(expr, (n) => this.leerPosix(n));
        this.asignar(m[1]!, v === null ? null : String(v), `${m[1]}=${v ?? desconocido(expr)}`);
      }
      return;
    }
    if (this.funciones.has(w0)) {
      this.emitir({
        clase: 'bloque',
        bloque: 'llamada',
        texto: p.palabras.join(' '),
        destino: w0,
        vacias,
      });
      return;
    }
    const mostrado = this.palabrasPosixLinea(s, vacias);
    this.orden(mostrado, s, vacias);
  }

  /** Expande variables en una línea sin partirla en palabras (para mostrar una orden). */
  private palabrasPosixLinea(t: string, vacias: string[]): string {
    let out = '';
    let i = 0;
    while (i < t.length) {
      const c = t[i]!;
      if (c === "'") {
        const fin = t.indexOf("'", i + 1);
        const tramo = t.slice(i, fin < 0 ? t.length : fin + 1);
        out += tramo;
        i += tramo.length;
        continue;
      }
      if (c === '$' || c === '`' || (c === '~' && (i === 0 || /\s/.test(t[i - 1]!)))) {
        let j = i + 1;
        if (c === '$' && t[j] === '(') {
          let p = 0;
          for (; j < t.length; j++) {
            if (t[j] === '(') p++;
            else if (t[j] === ')' && --p === 0) break;
          }
          j++;
        } else if (c === '$' && t[j] === '{') {
          j = t.indexOf('}', j) + 1 || t.length;
        } else if (c === '$') {
          const m = /^([A-Za-z_]\w*|[0-9@*#?$!])/.exec(t.slice(j));
          j += m ? m[0].length : 0;
        } else if (c === '`') {
          j = t.indexOf('`', j) + 1 || t.length;
        }
        const tramo = t.slice(i, j);
        const p = this.palabrasPosix(tramo.startsWith('~') ? tramo : `"${tramo}"`, vacias);
        out += p.palabras.join(' ');
        i = j;
        continue;
      }
      out += c;
      i++;
    }
    return out;
  }
}

/**
 * Simula el script sin ejecutar nada y devuelve lo que se vería en la consola, línea a línea.
 * `argumentos` son los que escribiría la persona después del nombre del script.
 */
export function simularScript(
  texto: string,
  tipo: TipoScript,
  opciones: OpcionesSimulacion = {},
): ResultadoSimulacion {
  const s = new Simulacion(tipo, opciones);
  s.correr(typeof texto === 'string' ? texto : '');
  return s.resultado();
}
