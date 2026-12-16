// Apoyo de `probar-asistentes.mjs`: lo que WolfCore Dev ofrece copiar para registrar `wolf mcp` en
// Claude Code y en Codex, y cómo leer lo que cada cliente contesta. Sin dependencias y sin efectos:
// `test/probar-asistentes.test.ts` compara cada texto con el que arma el núcleo, así el script de
// CI registra exactamente lo mismo que copia la app aunque no pueda leer el portapapeles.

/** Nombre de la entrada que la app registra en cada asistente. */
export const NOMBRE_ENTRADA = 'wolfcore';

/** Igual que `entreComillas` de `packages/core/src/mcp/servidor.ts`. */
function entreComillas(ruta) {
  return /[$`%"!]/.test(ruta) ? `'${ruta.replaceAll("'", "''")}'` : `"${ruta}"`;
}

/** La orden de «Copiar configuración» (Ajustes › MCP) para Claude Code por el puente `wolf mcp`. */
export function comandoClaude(wolf) {
  return `claude mcp add --scope user ${NOMBRE_ENTRADA} -- ${entreComillas(wolf)} mcp`;
}

/** La entrada que esa orden deja en `.claude.json` (el bloque `mcpJson` que la app copia). */
export function entradaClaude(wolf) {
  return { type: 'stdio', command: wolf, args: ['mcp'] };
}

/** El bloque de `config.toml` que «Copiar» da para Codex en Conectar asistentes (puente). */
export function fragmentoCodex(wolf) {
  return `[mcp_servers.${NOMBRE_ENTRADA}]\ncommand = ${JSON.stringify(wolf)}\nargs = ["mcp"]\n`;
}

/**
 * Trocea la orden que copia la app en argumentos, como lo haría PowerShell o bash con lo que la app
 * escribe: comillas dobles literales (la app solo las usa si la ruta no trae `$`, `` ` ``, `%`, `"`
 * ni `!`) y comillas simples con `''` como apóstrofo. Sin shell: nada se interpreta.
 */
export function argumentosDeOrden(orden) {
  const args = [];
  let actual = '';
  let abierto = false;
  let i = 0;
  while (i < orden.length) {
    const c = orden[i];
    if (c === '"' || c === "'") {
      const fin = c;
      abierto = true;
      i++;
      for (;;) {
        if (i >= orden.length) throw new Error('La orden tiene unas comillas sin cerrar.');
        if (orden[i] === fin) {
          if (fin === "'" && orden[i + 1] === "'") {
            actual += "'";
            i += 2;
            continue;
          }
          i++;
          break;
        }
        actual += orden[i];
        i++;
      }
      continue;
    }
    if (c === ' ' || c === '\t') {
      if (abierto || actual !== '') args.push(actual);
      actual = '';
      abierto = false;
      i++;
      continue;
    }
    actual += c;
    abierto = true;
    i++;
  }
  if (abierto || actual !== '') args.push(actual);
  return args;
}

const MENSAJES_SIN_APP = [
  'wolf: no se encuentra WolfCore Dev. Abra la app de nuevo para repararlo.',
  'wolf: WolfCore Dev was not found. Open the app again to repair it.',
  'wolf: WolfCore Dev nao foi encontrado. Abra o app de novo para repara-lo.',
  'wolf: WolfCore Dev est introuvable. Rouvrez l application pour le reparer.',
];

/**
 * El `wolf.cmd` que la app instala en `bin/cli/` (empaquetada y con una ruta ASCII): corre
 * `wolf.cjs` de su misma carpeta con el Electron de la app como Node. Con una carpeta de datos de
 * prueba la app no instala el cliente (tocaría el PATH del usuario), así que el script de CI
 * escribe este mismo archivo. Igual que `contenidoWolfCmd` del núcleo.
 */
export function contenidoWolfCmd(exe) {
  // eslint-disable-next-line no-control-regex
  if (exe.length === 0 || /[\u0000-\u001f\u007f"]/.test(exe) || /[^\u0000-\u007f]/.test(exe)) {
    throw new Error('La ruta de la app no se puede escribir en wolf.cmd (use una ruta ASCII).');
  }
  const ruta = exe.replace(/%/g, '%%');
  const l = [
    '@echo off',
    'rem Generado por WolfCore Dev: se reescribe al abrir la app. No lo edite.',
    'setlocal DisableDelayedExpansion',
    `if not exist "${ruta}" (`,
    ...MENSAJES_SIN_APP.map((m) => `  echo ${m.replace(/[()&|<>^%]/g, ' ')} 1>&2`),
    '  exit /b 3',
    ')',
    'set "ELECTRON_RUN_AS_NODE=1"',
    'set "WOLFCORE_APP_DIR="',
    `"${ruta}" "%~dp0wolf.cjs" %*`,
    'exit /b %ERRORLEVEL%',
  ];
  return `${l.join('\r\n')}\r\n`;
}

/**
 * Estado de `wolfcore` en la salida de `claude mcp list`, que comprueba la conexión de cada
 * servidor y lo dice junto a su nombre (documentación de Claude Code, «Server status»):
 * `conectado` (`✔ Connected`), `fallo` (`✘ Failed to connect`), `sin-estado` (la línea está pero
 * sin una marca conocida) o `ausente` (no lo lista).
 */
export function estadoEnListaClaude(salida) {
  const linea = salida
    .split(/\r?\n/)
    .find((l) => new RegExp(`^\\s*${NOMBRE_ENTRADA}\\s*:`).test(l));
  if (!linea) return { estado: 'ausente', linea: '' };
  if (/Failed to connect|✘|✗/i.test(linea)) return { estado: 'fallo', linea };
  if (/Connected/i.test(linea)) return { estado: 'conectado', linea };
  return { estado: 'sin-estado', linea };
}

/**
 * La entrada `wolfcore` tal como la lee Codex (`codex mcp get wolfcore --json` o un elemento de
 * `codex mcp list --json`): `{ command, args }` de un servidor por stdio, o null si la salida no
 * lo trae. La forma exacta del JSON cambia entre versiones (`transport: { type, command, args }` o
 * los campos sueltos): se buscan en cualquier nivel.
 */
export function entradaLeidaPorCodex(json) {
  let dato;
  try {
    dato = typeof json === 'string' ? JSON.parse(json) : json;
  } catch {
    return null;
  }
  const buscar = (v, nivel) => {
    if (v === null || typeof v !== 'object' || nivel > 6) return null;
    if (Array.isArray(v)) {
      for (const x of v) {
        const r = buscar(x, nivel + 1);
        if (r) return r;
      }
      return null;
    }
    if (typeof v.command === 'string' && Array.isArray(v.args)) {
      return { command: v.command, args: v.args.map(String) };
    }
    // En una lista, solo la entrada con nuestro nombre.
    if (typeof v.name === 'string' && v.name !== NOMBRE_ENTRADA) return null;
    for (const x of Object.values(v)) {
      const r = buscar(x, nivel + 1);
      if (r) return r;
    }
    return null;
  };
  return buscar(dato, 0);
}
