// Compatibilidad de «Conectar asistentes» con los clientes reales (Claude Code y Codex), sobre la
// app empaquetada. Solo corre en GitHub Actions (Windows): escribe la configuración de `claude` y
// de `codex`, y aunque lo hace en carpetas temporales propias (CLAUDE_CONFIG_DIR, CODEX_HOME y un
// perfil de usuario aparte), en un equipo de trabajo no debe correr nunca.
//
// Qué comprueba, sin iniciar sesión ni usar ninguna clave:
//   1. La app empaquetada arranca con datos aislados (como humo.mjs), con la CLI y el MCP encendidos.
//   2. Claude Code: registra `wolf mcp` con la MISMA orden que la app copia en Ajustes › MCP, la
//      entrada queda escrita como la app dice y `claude mcp list` (que comprueba la conexión de
//      cada servidor) la da por conectada.
//   3. Codex: escribe el MISMO bloque de config.toml que la app copia en Conectar asistentes y
//      comprueba que `codex mcp get/list` lo leen como un servidor por stdio con ese comando.
//      Codex no tiene una orden que pruebe la conexión sin una cuenta: su prueba llega hasta ahí.
//   4. Un cliente MCP propio por stdio, lanzando la orden registrada: initialize, tools/list y una
//      herramienta de solo lectura responden; una acción delicada (detener_servicio) NO se ejecuta
//      sin la confirmación de la ventana, y cancelar la llamada cierra la confirmación.
//   5. Ningún token (el de la CLI ni el del MCP) aparece en nada de lo que sale.
//
// Uso (CI, después de `npm run dist:dir -w @pel/desktop` y de instalar los dos clientes):
//   node scripts/probar-asistentes.mjs --claude <ruta de claude> --codex <ruta de codex>
//        [--exe <WolfCore Dev.exe>] [--salida <carpeta de electron-builder>] [--tolerar-sin-sesion]
//
// `--tolerar-sin-sesion`: si `claude mcp list` se niega a comprobar la conexión sin una sesión
// iniciada, lo deja como aviso en vez de fallo (la documentación no dice que la exija).

if (process.env.GITHUB_ACTIONS !== 'true' || process.platform !== 'win32') {
  console.error(
    'Solo corre en GitHub Actions (Windows): registra servidores MCP en Claude Code y en Codex.',
  );
  process.exit(2);
}

const { execFileSync, spawn, spawnSync } = await import('node:child_process');
const fs = await import('node:fs');
const net = await import('node:net');
const { tmpdir } = await import('node:os');
const path = (await import('node:path')).default;
const { fileURLToPath } = await import('node:url');
const {
  argumentosDeOrden,
  comandoClaude,
  contenidoWolfCmd,
  entradaClaude,
  entradaLeidaPorCodex,
  estadoEnListaClaude,
  fragmentoCodex,
} = await import('./lib/registroAsistentes.mjs');

const DESKTOP = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opcion = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const tolerarSinSesion = args.includes('--tolerar-sin-sesion');
const rutaClaude = opcion('--claude');
const rutaCodex = opcion('--codex');
for (const [nombre, ruta] of [
  ['--claude', rutaClaude],
  ['--codex', rutaCodex],
]) {
  if (!ruta || !path.isAbsolute(ruta) || !fs.existsSync(ruta)) {
    console.error(`Falta ${nombre} <ruta absoluta del programa> (o no existe: ${ruta ?? ''}).`);
    process.exit(2);
  }
}

const fallos = [];
const avisos = [];
const falla = (m) => {
  fallos.push(m);
  console.error(`FALLO: ${m}`);
};
const aviso = (m) => {
  avisos.push(m);
  console.log(`--   ${m}`);
};
const ok = (m) => console.log(`ok   ${m}`);
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
/** Espera a que `fn` devuelva algo distinto de null/false/undefined, o null al vencer. */
async function hasta(fn, plazoMs, pasoMs = 250) {
  const fin = Date.now() + plazoMs;
  for (;;) {
    const v = await fn();
    if (v !== null && v !== false && v !== undefined) return v;
    if (Date.now() >= fin) return null;
    await espera(pasoMs);
  }
}

/** Todo lo que sale de los clientes y de la app: al final se busca que no lleve ningún token. */
const salidas = [];
const anotar = (origen, texto) => {
  if (texto) salidas.push(`[${origen}] ${texto}`);
};

function buscarEjecutable() {
  const directo = opcion('--exe');
  if (directo) return directo;
  const salida = path.resolve(opcion('--salida') ?? path.join(DESKTOP, 'release'));
  const dir = path.join(salida, 'win-unpacked');
  const exe = fs.existsSync(dir) && fs.readdirSync(dir).find((n) => /^WolfCore Dev\.exe$/i.test(n));
  if (!exe) throw new Error(`No hay app empaquetada en ${dir}: falta npm run dist:dir.`);
  return path.join(dir, exe);
}

/** Argumento para una línea de cmd.exe: entre comillas si trae espacios o caracteres de cmd. */
const paraCmd = (a) => (/[\s"&|<>^()%!]/.test(a) || a === '' ? `"${a.replace(/"/g, '""')}"` : a);

/**
 * Programa y argumentos para lanzar sin intérprete, salvo que sea un `.cmd`/`.bat` (así llegan
 * `claude` y `codex` instalados con npm, y `wolf.cmd`): esos solo corren con cmd.exe.
 */
function lanzable(programa, argumentos) {
  if (!/\.(cmd|bat)$/i.test(programa)) return { cmd: programa, args: argumentos, opciones: {} };
  const linea = [programa, ...argumentos].map(paraCmd).join(' ');
  return {
    cmd: path.join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'cmd.exe'),
    args: ['/d', '/s', '/c', `"${linea}"`],
    opciones: { windowsVerbatimArguments: true },
  };
}

/** Corre un programa hasta que termina y devuelve su código y lo que escribió. */
function correr(origen, programa, argumentos, env, cwd) {
  const l = lanzable(programa, argumentos);
  const r = spawnSync(l.cmd, l.args, {
    ...l.opciones,
    env,
    cwd,
    encoding: 'utf8',
    timeout: 180_000,
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const salida = `${r.stdout ?? ''}${r.stderr ?? ''}`;
  anotar(origen, salida);
  return { codigo: r.status, salida, error: r.error ? String(r.error) : null };
}

function powershell(orden) {
  return execFileSync(
    path.join(
      process.env.SystemRoot ?? 'C:\\Windows',
      'System32',
      'WindowsPowerShell',
      'v1.0',
      'powershell.exe',
    ),
    ['-NoProfile', '-NonInteractive', '-Command', orden],
    { encoding: 'utf8', windowsHide: true, timeout: 60_000, stdio: ['ignore', 'pipe', 'pipe'] },
  );
}

/** El texto que la app acaba de copiar (o null si este equipo no deja leer el portapapeles). */
function portapapeles() {
  try {
    const t = powershell('[Console]::OutputEncoding=[Text.Encoding]::UTF8; Get-Clipboard -Raw');
    return t.trim() === '' ? null : t;
  } catch {
    return null;
  }
}

function puertoLibre() {
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.once('error', reject);
    s.listen(0, '127.0.0.1', () => {
      const p = s.address().port;
      s.close(() => resolve(p));
    });
  });
}

/**
 * En los ejecutores de GitHub el dueño de lo que crea un proceso elevado es el grupo
 * Administradores, no el usuario. El servidor de órdenes no escribe su token en una carpeta `run/`
 * de otro dueño, y el cliente `wolf` no usa un `cli.json` de otro dueño (es lo que deben hacer; se
 * prueba con dobles en las suites). Para que la prueba sea la de un equipo normal, el dueño de esos
 * dos se pone al usuario actual; los permisos no se tocan.
 */
function hacerDuenoAlUsuario(ruta) {
  const sid = /"(S-1-\d+(?:-\d+)+)"/.exec(
    execFileSync(
      path.join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'whoami.exe'),
      ['/user', '/fo', 'csv', '/nh'],
      { encoding: 'utf8', windowsHide: true },
    ),
  )?.[1];
  if (!sid) throw new Error('No se pudo leer el SID del usuario actual.');
  execFileSync(
    path.join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'icacls.exe'),
    [ruta, '/setowner', `*${sid}`],
    { encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] },
  );
}

/* ───────────── Cliente MCP propio por stdio ───────────── */

/** Lanza la orden registrada (`<wolf> mcp`) y habla JSON-RPC por líneas, como un asistente. */
function clienteMcp(wolf, env, cwd) {
  const l = lanzable(wolf, ['mcp']);
  const hijo = spawn(l.cmd, l.args, {
    ...l.opciones,
    env,
    cwd,
    windowsHide: true,
    stdio: ['pipe', 'pipe', 'pipe'],
  });
  const respuestas = new Map();
  const errores = [];
  let resto = '';
  hijo.stdout.setEncoding('utf8');
  hijo.stdout.on('data', (t) => {
    anotar('wolf mcp', t);
    resto += t;
    for (;;) {
      const i = resto.indexOf('\n');
      if (i < 0) break;
      const linea = resto.slice(0, i).trim();
      resto = resto.slice(i + 1);
      if (linea === '') continue;
      try {
        const m = JSON.parse(linea);
        if (m && Object.hasOwn(m, 'id')) respuestas.set(m.id, m);
      } catch {
        errores.push(
          `por la salida de wolf mcp llegó algo que no es JSON-RPC: ${linea.slice(0, 200)}`,
        );
      }
    }
  });
  hijo.stderr.setEncoding('utf8');
  hijo.stderr.on('data', (t) => anotar('wolf mcp (errores)', t));
  const enviar = (m) => hijo.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', ...m })}\n`);
  return {
    errores,
    enviar,
    llegó: (id) => respuestas.has(id),
    /** Manda una petición y espera su respuesta (null si no llega en el plazo). */
    async pedir(id, method, params, plazoMs = 60_000) {
      enviar({ id, method, ...(params ? { params } : {}) });
      return hasta(() => respuestas.get(id) ?? null, plazoMs, 100);
    },
    esperar: (id, plazoMs) => hasta(() => respuestas.get(id) ?? null, plazoMs, 100),
    async cerrar() {
      hijo.stdin.end();
      await hasta(() => hijo.exitCode !== null, 10_000, 100);
      // Solo por su propio PID, y solo si no terminó al cerrarle la entrada.
      if (hijo.exitCode === null && hijo.pid) {
        try {
          process.kill(hijo.pid);
        } catch {
          /* ya salió */
        }
      }
    },
  };
}

const textoDe = (respuesta) => respuesta?.result?.content?.[0]?.text ?? '';

/* ───────────── La prueba ───────────── */

const exe = buscarEjecutable();
const datos = fs.realpathSync.native(fs.mkdtempSync(path.join(tmpdir(), 'wolfcore-asistentes-')));
const perfil = fs.realpathSync.native(
  fs.mkdtempSync(path.join(tmpdir(), 'wolfcore-asistentes-perfil-')),
);
const carpetaClaude = path.join(perfil, 'claude');
const carpetaCodex = path.join(perfil, 'codex');
const inicio = path.join(perfil, 'inicio');
const trabajo = path.join(perfil, 'trabajo');
for (const c of [carpetaClaude, carpetaCodex, inicio, trabajo])
  fs.mkdirSync(c, { recursive: true });

// Entorno de la app: datos aislados (nunca la carpeta real).
const envApp = { ...process.env, WOLFCORE_DATOS: datos, ELECTRON_ENABLE_LOGGING: '1' };
delete envApp.ELECTRON_RENDERER_URL;
delete envApp.ELECTRON_RUN_AS_NODE;

// Entorno de los clientes: su configuración y su perfil, en carpetas de esta prueba; sin ninguna
// clave ni sesión, y sin WOLFCORE_DATOS (el cliente `wolf` encuentra la app por su propia carpeta,
// como en un equipo normal).
const envCliente = {
  ...process.env,
  CLAUDE_CONFIG_DIR: carpetaClaude,
  CODEX_HOME: carpetaCodex,
  USERPROFILE: inicio,
  HOME: inicio,
};
for (const v of [
  'WOLFCORE_DATOS',
  'ELECTRON_RUN_AS_NODE',
  'ANTHROPIC_API_KEY',
  'ANTHROPIC_AUTH_TOKEN',
  'CLAUDE_CODE_OAUTH_TOKEN',
  'OPENAI_API_KEY',
  'CODEX_API_KEY',
  'WOLFCORE_MCP_TOKEN',
]) {
  delete envCliente[v];
}

let proc = null;
let browser = null;
let mcp = null;
const salidaApp = [];
try {
  // 1. El cliente `wolf` en `bin/cli/` de la carpeta de datos: con datos de prueba la app no lo
  //    instala (tocaría el PATH del usuario), así que se pone aquí lo mismo que ella instala.
  const cli = path.join(datos, 'bin', 'cli');
  fs.mkdirSync(cli, { recursive: true });
  const wolfEnPaquete = path.join(
    path.dirname(exe),
    'resources',
    'app.asar',
    'out',
    'cli',
    'wolf.cjs',
  );
  // El Electron de la app, como Node, sabe leer dentro del .asar.
  execFileSync(
    exe,
    [
      '-e',
      "const fs=require('fs');fs.writeFileSync(process.argv[2],fs.readFileSync(process.argv[1]))",
      wolfEnPaquete,
      path.join(cli, 'wolf.cjs'),
    ],
    { env: { ...envApp, ELECTRON_RUN_AS_NODE: '1' }, windowsHide: true, timeout: 60_000 },
  );
  fs.writeFileSync(path.join(cli, 'wolf.cmd'), contenidoWolfCmd(exe));
  const wolf = path.join(cli, 'wolf.cmd');
  ok(`cliente wolf de la app empaquetada en ${cli}`);

  const puertoMcp = await puertoLibre();
  fs.writeFileSync(
    path.join(datos, 'config.json'),
    JSON.stringify({
      cli: { activo: true },
      mcp: { activo: true, puerto: puertoMcp },
      ui: { perfilUso: 'intermedio' },
    }),
  );
  fs.mkdirSync(path.join(datos, 'run'), { recursive: true });
  hacerDuenoAlUsuario(path.join(datos, 'run'));

  // 2. La app empaquetada, como en humo.mjs.
  const puertoDepuracion = String(9400 + Math.floor(Math.random() * 400));
  console.log(`Arrancando ${exe} (datos aislados en ${datos})`);
  proc = spawn(exe, [`--remote-debugging-port=${puertoDepuracion}`, '--wolfcore-humo'], {
    cwd: path.dirname(exe),
    env: envApp,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const guardar = (t) => salidaApp.push(String(t));
  proc.stdout.on('data', guardar);
  proc.stderr.on('data', guardar);
  proc.on('exit', (c, sg) => salidaApp.push(`[proceso terminó: código ${c}, señal ${sg}]`));
  const ws = await hasta(
    () => {
      if (proc.exitCode !== null) throw new Error('La app terminó antes de abrir la depuración.');
      return /DevTools listening on (ws:\/\/\S+)/.exec(salidaApp.join(''))?.[1] ?? null;
    },
    120_000,
    500,
  );
  if (!ws) throw new Error('La app no abrió el puerto de depuración en 120 s.');
  const { chromium } = await import('playwright-core');
  browser = await chromium.connectOverCDP(ws, { timeout: 60_000 });
  const contexto = browser.contexts()[0];
  const ventana = await hasta(
    () => contexto.pages().find((p) => !p.url().startsWith('devtools:')) ?? null,
    120_000,
    500,
  );
  if (!ventana) throw new Error('La app no abrió ninguna ventana en 120 s.');
  await ventana.waitForSelector('.marco .contenido-interno', { timeout: 120_000 });
  ok('la app empaquetada abrió su ventana');

  const archivoCli = path.join(datos, 'run', 'cli.json');
  if (!(await hasta(() => fs.existsSync(archivoCli), 60_000, 500))) {
    throw new Error(
      'El servidor de órdenes no escribió run/cli.json (¿el dueño de run/ no es el usuario?).',
    );
  }
  hacerDuenoAlUsuario(archivoCli);
  const estadoMcp = await hasta(
    async () => {
      const e = await ventana.evaluate(() => window.entorno.mcp.estado());
      return e?.activo ? e : null;
    },
    60_000,
    500,
  );
  if (!estadoMcp) throw new Error('El servidor MCP de la app no arrancó.');
  ok(`CLI y servidor MCP encendidos (MCP en 127.0.0.1:${estadoMcp.puerto})`);

  // Los dos secretos de esta instancia: se leen solo para comprobar que no salen por ningún lado.
  const tokenCli = JSON.parse(fs.readFileSync(archivoCli, 'utf8')).token;
  let tokenMcp = null;
  try {
    tokenMcp = JSON.parse(fs.readFileSync(path.join(datos, 'etc', 'credenciales.json'), 'utf8'))
      ?.mcp?.clave;
  } catch {
    /* si la app lo guarda cifrado o en otro sitio, solo se comprueba el de la CLI */
  }

  // 3. Lo que la app ofrece copiar.
  let ordenClaude = comandoClaude(wolf);
  let entradaEsperada = entradaClaude(wolf);
  await ventana.evaluate(() => window.entorno.mcp.configuracion());
  await espera(500);
  const copiadoClaude = portapapeles();
  try {
    const c = JSON.parse(copiadoClaude ?? '');
    if (typeof c.comando !== 'string') throw new Error('sin orden');
    if (c.comando !== ordenClaude) {
      falla(
        `La orden que copia la app no es la esperada.\n  app:      ${c.comando}\n  esperada: ${ordenClaude}`,
      );
    } else ok('«Copiar configuración» (Ajustes › MCP) copió la orden de wolf mcp para Claude Code');
    ordenClaude = c.comando;
    entradaEsperada = c.mcpJson?.mcpServers?.wolfcore ?? entradaEsperada;
  } catch {
    aviso(
      'no se pudo leer el portapapeles: se usa la orden calculada (test/probar-asistentes.test.ts la compara con la de la app)',
    );
  }
  let bloqueCodex = fragmentoCodex(wolf);
  await ventana.evaluate(() => window.entorno.asistentes.copiarConfiguracion('codex', 'puente'));
  await espera(500);
  const copiadoCodex = portapapeles();
  if (copiadoCodex && copiadoCodex.includes('[mcp_servers.wolfcore]')) {
    const normal = copiadoCodex.replace(/\r\n/g, '\n').trimEnd() + '\n';
    if (normal !== bloqueCodex) {
      falla(
        `El bloque de Codex que copia la app no es el esperado.\n  app:\n${normal}\n  esperado:\n${bloqueCodex}`,
      );
    } else ok('«Copiar» (Conectar asistentes) copió el bloque de wolf mcp para Codex');
    bloqueCodex = normal;
  } else {
    aviso('no se pudo leer del portapapeles el bloque de Codex: se usa el calculado');
  }

  // 4. Claude Code: la orden de la app, tal cual, con el programa que se recibió.
  const version = correr('claude --version', rutaClaude, ['--version'], envCliente, trabajo);
  console.log(`     Claude Code: ${version.salida.trim().split(/\r?\n/)[0] ?? '(sin versión)'}`);
  const argsClaude = argumentosDeOrden(ordenClaude);
  if (argsClaude[0] !== 'claude') throw new Error(`La orden no empieza por claude: ${ordenClaude}`);
  const alta = correr('claude mcp add', rutaClaude, argsClaude.slice(1), envCliente, trabajo);
  if (alta.codigo !== 0) {
    falla(`\`${ordenClaude}\` terminó con código ${alta.codigo}: ${alta.salida.slice(0, 600)}`);
  } else ok(`Claude Code aceptó la orden de la app: ${alta.salida.trim().split(/\r?\n/)[0] ?? ''}`);
  const candidatos = [path.join(carpetaClaude, '.claude.json'), path.join(inicio, '.claude.json')];
  const escrito = candidatos.find((c) => fs.existsSync(c));
  if (!escrito) falla('Claude Code no escribió su .claude.json en las carpetas de la prueba.');
  else {
    const entrada = JSON.parse(fs.readFileSync(escrito, 'utf8'))?.mcpServers?.wolfcore;
    const igual =
      entrada?.command === entradaEsperada.command &&
      JSON.stringify(entrada?.args) === JSON.stringify(entradaEsperada.args) &&
      (entrada?.type ?? 'stdio') === 'stdio';
    if (!igual) {
      falla(
        `La entrada escrita por Claude Code no es la que la app describe: ${JSON.stringify(entrada)}`,
      );
    } else ok(`el registro quedó en ${escrito} con el comando y el argumento de la app`);
  }
  // Claude Code no comprueba servidores en una carpeta que nadie marcó como de confianza: en un
  // equipo real eso lo contesta la persona al abrirlo. Aquí, solo en el perfil de esta prueba.
  if (escrito) {
    const c = JSON.parse(fs.readFileSync(escrito, 'utf8'));
    c.projects ??= {};
    for (const ruta of [trabajo, trabajo.replaceAll('\\', '/')]) {
      c.projects[ruta] = { ...c.projects[ruta], hasTrustDialogAccepted: true };
    }
    fs.writeFileSync(escrito, JSON.stringify(c, null, 2));
  }
  const lista = correr('claude mcp list', rutaClaude, ['mcp', 'list'], envCliente, trabajo);
  const enLista = estadoEnListaClaude(lista.salida);
  if (enLista.estado === 'conectado') {
    ok(`claude mcp list: ${enLista.linea.trim()}`);
  } else if (
    enLista.estado !== 'fallo' &&
    /log ?in|sign ?in|authenticat|not logged|\/login/i.test(lista.salida)
  ) {
    const m = `claude mcp list no comprobó la conexión sin una sesión iniciada: ${lista.salida.trim().slice(0, 400)}`;
    if (tolerarSinSesion) aviso(m);
    else falla(m);
  } else {
    falla(
      `claude mcp list no da wolfcore por conectado (${enLista.estado}, código ${lista.codigo}): ${lista.salida.trim().slice(0, 800)}`,
    );
  }

  // 5. Codex: el bloque de la app en su config.toml y lo que Codex lee de él.
  const versionCodex = correr('codex --version', rutaCodex, ['--version'], envCliente, trabajo);
  console.log(`     Codex: ${versionCodex.salida.trim().split(/\r?\n/)[0] ?? '(sin versión)'}`);
  fs.writeFileSync(path.join(carpetaCodex, 'config.toml'), bloqueCodex);
  let leida = null;
  const get = correr(
    'codex mcp get',
    rutaCodex,
    ['mcp', 'get', 'wolfcore', '--json'],
    envCliente,
    trabajo,
  );
  if (get.codigo === 0) leida = entradaLeidaPorCodex(get.salida.slice(get.salida.indexOf('{')));
  if (!leida) {
    const listaCodex = correr(
      'codex mcp list',
      rutaCodex,
      ['mcp', 'list', '--json'],
      envCliente,
      trabajo,
    );
    const desde = listaCodex.salida.search(/[[{]/);
    if (listaCodex.codigo === 0 && desde >= 0) {
      leida = entradaLeidaPorCodex(listaCodex.salida.slice(desde));
    }
  }
  if (leida) {
    if (leida.command !== wolf || JSON.stringify(leida.args) !== '["mcp"]') {
      falla(`Codex leyó otra cosa que la que la app escribió: ${JSON.stringify(leida)}`);
    } else
      ok(
        'Codex lee el registro: servidor wolfcore por stdio con el comando y el argumento de la app',
      );
  } else {
    // Versiones sin `--json`: la salida de texto tiene que nombrar el servidor y su comando.
    const texto = correr(
      'codex mcp get (texto)',
      rutaCodex,
      ['mcp', 'get', 'wolfcore'],
      envCliente,
      trabajo,
    );
    if (texto.codigo === 0 && texto.salida.includes('wolf.cmd') && /\bmcp\b/.test(texto.salida)) {
      ok('Codex lee el registro (salida de texto): nombra wolfcore y su comando');
    } else {
      falla(
        `Codex no lee el registro que la app ofrece: ${`${get.salida}\n${texto.salida}`.trim().slice(0, 800)}`,
      );
    }
  }
  aviso(
    'Codex no tiene una orden que pruebe la conexión de un servidor MCP sin una cuenta: su prueba llega hasta que el registro se lee',
  );

  // 6. Un cliente MCP propio por stdio, con la orden registrada.
  mcp = clienteMcp(wolf, envCliente, trabajo);
  const inicial = await mcp.pedir(1, 'initialize', {
    protocolVersion: '2025-06-18',
    capabilities: {},
    clientInfo: { name: 'probar-asistentes', version: '1' },
  });
  if (inicial?.result?.serverInfo?.name !== 'wolfcore') {
    throw new Error(
      `initialize no respondió como wolfcore: ${JSON.stringify(inicial).slice(0, 400)}`,
    );
  }
  ok(
    `initialize: ${inicial.result.serverInfo.name} ${inicial.result.serverInfo.version}, protocolo ${inicial.result.protocolVersion}`,
  );
  mcp.enviar({ method: 'notifications/initialized' });
  const herramientas = (await mcp.pedir(2, 'tools/list'))?.result?.tools ?? [];
  const nombres = herramientas.map((h) => h.name);
  if (!nombres.includes('estado_servicios') || !nombres.includes('detener_servicio')) {
    falla(`tools/list no trae las herramientas esperadas: ${nombres.join(', ')}`);
  } else ok(`tools/list: ${nombres.length} herramientas`);
  const prohibidas = nombres.filter((n) =>
    /preguntar|permitir|confirmar|aprobar|confia|ajuste|config|token/i.test(n),
  );
  if (prohibidas.length > 0)
    falla(`Hay herramientas que no deberían existir: ${prohibidas.join(', ')}`);

  const antes = await mcp.pedir(3, 'tools/call', { name: 'estado_servicios', arguments: {} });
  if (!antes?.result || antes.result.isError || !/nginx/.test(textoDe(antes))) {
    falla(`estado_servicios (solo lectura) no respondió: ${JSON.stringify(antes).slice(0, 400)}`);
  } else ok('una herramienta de solo lectura (estado_servicios) responde sin preguntar');

  /** El diálogo de confirmación de la ventana: su texto, o null si no está. */
  const dialogo = () =>
    ventana.evaluate(() => document.querySelector('.confirmacion-mcp')?.innerText ?? null);
  const sinPreguntar =
    JSON.parse(fs.readFileSync(path.join(datos, 'config.json'), 'utf8'))?.mcp?.sinPreguntar ===
    true;
  if (sinPreguntar) falla('«Permitir sin preguntar» está encendido en una instalación nueva.');

  // La acción delicada: tiene que quedar esperando a la ventana.
  mcp.enviar({
    id: 10,
    method: 'tools/call',
    params: { name: 'detener_servicio', arguments: { id: 'nginx' } },
  });
  const visto = await hasta(dialogo, 30_000);
  if (!visto) {
    falla(
      mcp.llegó(10)
        ? `detener_servicio respondió SIN pasar por la confirmación: ${JSON.stringify(await mcp.esperar(10, 1)).slice(0, 400)}`
        : 'detener_servicio no abrió la confirmación en la ventana en 30 s.',
    );
  } else {
    if (!visto.includes('detener_servicio') || !visto.includes('nginx')) {
      falla(`La confirmación no dice qué se va a hacer: ${visto.slice(0, 300)}`);
    }
    await espera(3000);
    if (mcp.llegó(10))
      falla('detener_servicio respondió antes de que nadie contestara en la ventana.');
    else ok('detener_servicio espera la confirmación de la ventana y no hace nada mientras tanto');
    // Rechazar en la ventana (el primer botón; se habilita 0,8 s después de aparecer).
    const pulsado = await hasta(
      () =>
        ventana.evaluate(() => {
          const b = document.querySelector('.confirmacion-mcp .pie button');
          if (!b || b.disabled) return false;
          b.click();
          return true;
        }),
      10_000,
    );
    if (!pulsado) falla('No se pudo pulsar «Rechazar» en la confirmación.');
    const rechazo = await mcp.esperar(10, 20_000);
    if (!rechazo?.result?.isError) {
      falla(
        `Tras rechazar, detener_servicio no devolvió un error: ${JSON.stringify(rechazo).slice(0, 400)}`,
      );
    } else
      ok(
        `rechazada en la ventana, la herramienta devuelve un error y no se ejecuta: ${textoDe(rechazo).slice(0, 120)}`,
      );
    await hasta(async () => (await dialogo()) === null, 10_000);
  }

  // Cancelar la llamada a mitad de la confirmación la cierra.
  mcp.enviar({
    id: 11,
    method: 'tools/call',
    params: { name: 'detener_servicio', arguments: { id: 'nginx' } },
  });
  if (!(await hasta(dialogo, 30_000))) falla('La segunda llamada no abrió la confirmación.');
  else {
    mcp.enviar({ method: 'notifications/cancelled', params: { requestId: 11, reason: 'prueba' } });
    const cerrado = await hasta(async () => (await dialogo()) === null, 15_000);
    if (!cerrado) falla('Cancelar la llamada no cerró la confirmación de la ventana.');
    else if (mcp.llegó(11)) falla('Una llamada cancelada recibió respuesta.');
    else ok('cancelar la llamada cierra la confirmación y no ejecuta nada');
  }

  const despues = await mcp.pedir(4, 'tools/call', { name: 'estado_servicios', arguments: {} });
  if (textoDe(despues) !== textoDe(antes)) {
    falla('El estado de los servicios cambió durante la prueba (nada se aprobó).');
  } else ok('el estado de los servicios es el mismo que antes de pedir la acción delicada');
  for (const e of mcp.errores) falla(e);

  // 7. Ningún token en nada de lo que salió (clientes, puente y app).
  const todo = `${salidas.join('\n')}\n${salidaApp.join('')}`;
  const fugas = [
    ['el token de la CLI', tokenCli],
    ['el token del MCP', tokenMcp],
  ].filter(([, t]) => typeof t === 'string' && t.length >= 16 && todo.includes(t));
  if (fugas.length > 0) falla(`Apareció ${fugas.map(([n]) => n).join(' y ')} en la salida.`);
  else ok('ni el token de la CLI ni el del MCP aparecen en ninguna salida');
  for (const archivo of [path.join(carpetaCodex, 'config.toml'), ...candidatos]) {
    if (!fs.existsSync(archivo)) continue;
    const t = fs.readFileSync(archivo, 'utf8');
    if (
      [tokenCli, tokenMcp].some((s) => typeof s === 'string' && s.length >= 16 && t.includes(s))
    ) {
      falla(`Hay un token escrito en ${archivo}.`);
    }
  }
} catch (e) {
  falla(`excepción en la prueba: ${e?.stack ?? e}`);
} finally {
  if (mcp) await mcp.cerrar().catch(() => undefined);
  if (browser) await browser.close().catch(() => undefined);
  // Solo por su propio PID.
  if (proc && proc.exitCode === null && proc.pid) {
    try {
      process.kill(proc.pid);
    } catch {
      /* ya salió */
    }
    await espera(1500);
  }
  if (fallos.length > 0 && salidaApp.length > 0) {
    console.error('--- salida de la app (últimas líneas) ---');
    console.error(salidaApp.join('').split('\n').slice(-40).join('\n'));
  }
  for (const c of [datos, perfil]) {
    try {
      fs.rmSync(c, { recursive: true, force: true });
    } catch {
      /* un archivo aún abierto en Windows: es una carpeta temporal */
    }
  }
}

if (avisos.length > 0) console.log(`\nAvisos (${avisos.length}): no hacen fallar la prueba.`);
if (fallos.length > 0) {
  console.error(`\nPrueba de asistentes FALLIDA (${fallos.length}).`);
  process.exit(1);
}
console.log('\nPrueba de asistentes correcta.');
process.exit(0);
