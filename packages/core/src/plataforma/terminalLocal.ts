/**
 * Una consola de ESTE equipo dentro de WolfCore Dev (para grabarla): pseudoterminal del sistema, sin
 * dependencias nuevas.
 *
 * - Windows 10 1809 o posterior: ConPTY (`CreatePseudoConsole`) por FFI con koffi. La entrada y la
 *   salida van por dos tuberías con nombre al azar que atiende Node, así ninguna lectura bloquea.
 * - Linux y macOS: `script`, que viene con el sistema y crea la pseudoterminal; el tamaño se cambia
 *   con `stty` sobre ella.
 *
 * La consola corre con los permisos de la persona, en la carpeta elegida, y muere al cerrarse la app.
 */
import { execFile, spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { createServer, type Server, type Socket } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import { crearJobDeLaApp, type JobDeLaApp } from './jobWin';
import { citarArgWindows } from './terminalWin';
import type { TerminalDisponible } from './tipos';

export interface OpcionesPty {
  programa: string;
  args: string[];
  cwd: string;
  env: NodeJS.ProcessEnv;
  columnas: number;
  filas: number;
  alDatos: (b: Buffer) => void;
  /** La consola terminó (se escribió `exit`, se cerró o el sistema la mató). Una sola vez. */
  alCerrar: () => void;
}

export interface Pty {
  escribir(texto: string): void;
  redimensionar(columnas: number, filas: number): void;
  pausar(): void;
  reanudar(): void;
  cerrar(): void;
}

/** Una consola que se puede abrir y grabar dentro de la app. */
export interface ConsolaLocal {
  id: string;
  /** Nombre del programa (marca; no se traduce). */
  nombre: string;
  programa: string;
  args: string[];
  /** Variables propias de esta consola. */
  env?: Record<string, string>;
}

/** Las consolas de este equipo, la recomendada primero. Solo mira archivos. */
export function consolasLocales(
  instaladas: readonly TerminalDisponible[],
  entorno: NodeJS.ProcessEnv = process.env,
  plataforma: NodeJS.Platform = process.platform,
  existe: (r: string) => boolean = existsSync,
): ConsolaLocal[] {
  if (plataforma === 'win32') {
    const ruta = (id: string): string | undefined => instaladas.find((t) => t.id === id)?.ruta;
    const res: ConsolaLocal[] = [];
    const pwsh = ruta('pwsh');
    const powershell = ruta('powershell');
    const cmd = ruta('cmd');
    const git = ruta('git-bash');
    const sinLogo = ['-NoLogo'];
    if (pwsh) res.push({ id: 'pwsh', nombre: 'PowerShell 7', programa: pwsh, args: sinLogo });
    if (powershell) {
      const nombre = 'Windows PowerShell';
      res.push({ id: 'powershell', nombre, programa: powershell, args: sinLogo });
    }
    if (cmd) res.push({ id: 'cmd', nombre: 'CMD', programa: cmd, args: [] });
    // El `bash` de verdad y no `bin\\bash.exe`, que solo lo lanza: al cerrar quedaría el de dentro.
    const raiz = git ? path.win32.dirname(git) : null;
    const bash = raiz ? path.win32.join(raiz, 'usr', 'bin', 'bash.exe') : null;
    if (raiz && bash && existe(bash)) {
      const sistema =
        ['ucrt64', 'clangarm64', 'mingw64'].find((d) => existe(path.win32.join(raiz, d))) ??
        'mingw32';
      res.push({
        id: 'git-bash',
        nombre: 'Git Bash',
        programa: bash,
        args: ['--login', '-i'],
        // CHERE_INVOKING: se queda en la carpeta en lugar de ir a la personal.
        env: { MSYSTEM: sistema.toUpperCase(), CHERE_INVOKING: '1' },
      });
    }
    return res;
  }
  const vistas = new Map<string, ConsolaLocal>();
  for (const r of [entorno['SHELL'], '/bin/zsh', '/bin/bash', '/usr/bin/fish', '/bin/sh']) {
    if (!r || !/^\/[\w./+-]{1,200}$/.test(r) || !existe(r)) continue;
    const id = path.posix.basename(r);
    if (id === 'sh' && vistas.size > 0) continue;
    if (!vistas.has(id)) vistas.set(id, { id, nombre: id, programa: r, args: ['-i'] });
  }
  return [...vistas.values()];
}

const noAbrio = (detalle: string): ErrorWolf =>
  new ErrorWolf('terminal.no_abrio', `No se pudo abrir la terminal: ${detalle}`);

/** El entorno de la consola: el de la app sin lo que solo le sirve a Electron o a Node. */
export function entornoConsola(env: NodeJS.ProcessEnv): Record<string, string> {
  const res: Record<string, string> = {};
  for (const [k, v] of Object.entries(env)) {
    if (v === undefined || v.includes('\0') || k === '' || k.slice(1).includes('=')) continue;
    if (/^(ELECTRON_|NODE_OPTIONS$|NODE_CHANNEL_|WOLFCORE_CLI)/i.test(k)) continue;
    res[k] = v;
  }
  return res;
}

export function abrirPty(
  o: OpcionesPty,
  plataforma: NodeJS.Platform = process.platform,
): Promise<Pty> {
  return plataforma === 'win32' ? abrirConPty(o) : abrirConScript(o, plataforma);
}

/* ─────────────────────────────── Windows: ConPTY ─────────────────────────────── */

type Fn = ((...a: unknown[]) => unknown) & { async: (...a: unknown[]) => void };
interface Koffi {
  load(n: string): { func(firma: string): Fn };
  address(x: unknown): bigint;
}

/** Si WolfCore Dev se cae, el sistema cierra sus consolas (no lo que se abrió desde ellas). */
let jobConsolas: Promise<JobDeLaApp | null> | null = null;

let biblioteca: Promise<{ koffi: Koffi; k: Record<string, Fn> }> | null = null;

function kernel32(): Promise<{ koffi: Koffi; k: Record<string, Fn> }> {
  biblioteca ??= (async () => {
    const mod = (await import('koffi')) as unknown as { default?: unknown };
    const koffi = (mod.default ?? mod) as Koffi;
    const dll = koffi.load('kernel32.dll');
    const k = {
      CreateFileW: dll.func(
        'void * __stdcall CreateFileW(const char16_t *n, uint32 a, uint32 s, void *sa, uint32 c, uint32 f, void *t)',
      ),
      CreatePseudoConsole: dll.func(
        'int32 __stdcall CreatePseudoConsole(uint32 tam, void *i, void *o, uint32 f, _Out_ void **h)',
      ),
      ResizePseudoConsole: dll.func('int32 __stdcall ResizePseudoConsole(void *h, uint32 tam)'),
      ClosePseudoConsole: dll.func('void __stdcall ClosePseudoConsole(void *h)'),
      InitAttrs: dll.func(
        'int __stdcall InitializeProcThreadAttributeList(void *l, uint32 c, uint32 f, _Inout_ uint64 *s)',
      ),
      UpdateAttr: dll.func(
        'int __stdcall UpdateProcThreadAttribute(void *l, uint32 f, uint64 a, void *v, uint64 s, void *p, void *r)',
      ),
      DeleteAttrs: dll.func('void __stdcall DeleteProcThreadAttributeList(void *l)'),
      CreateProcessW: dll.func(
        'int __stdcall CreateProcessW(const char16_t *app, void *cmd, void *pa, void *ta, int h, uint32 f, void *env, const char16_t *cwd, void *si, _Out_ void **pi)',
      ),
      WaitForSingleObject: dll.func('uint32 __stdcall WaitForSingleObject(void *h, uint32 ms)'),
      TerminateProcess: dll.func('int __stdcall TerminateProcess(void *h, uint32 c)'),
      CloseHandle: dll.func('int __stdcall CloseHandle(void *h)'),
      GetProcessId: dll.func('uint32 __stdcall GetProcessId(void *h)'),
      GetLastError: dll.func('uint32 __stdcall GetLastError()'),
    };
    return { koffi, k };
  })();
  biblioteca.catch(() => (biblioteca = null));
  return biblioteca;
}

/** Variables como las quiere CreateProcessW: `A=1\0B=2\0\0` en UTF-16, en orden alfabético. */
export function bloqueEntorno(env: Record<string, string>): Buffer {
  const pares = Object.entries(env)
    .sort(([a], [b]) => (a.toUpperCase() < b.toUpperCase() ? -1 : 1))
    .map(([k, v]) => `${k}=${v}\0`);
  return Buffer.from(`${pares.join('')}\0`, 'utf16le');
}

/** Una tubería con nombre al azar que admite UNA conexión (la de la consola que se crea aquí). */
async function tuberia(): Promise<{
  nombre: string;
  servidor: Server;
  toma: Promise<Socket>;
  conexiones: Socket[];
}> {
  const nombre = `\\\\.\\pipe\\wolfcore-${randomBytes(16).toString('hex')}`;
  const servidor = createServer();
  // Se anotan TODAS: si otro programa se colara antes que la consola, habría dos y no se usa ninguna.
  const conexiones: Socket[] = [];
  servidor.on('connection', (c) => conexiones.push(c));
  const toma = new Promise<Socket>((r) => servidor.once('connection', r));
  await new Promise<void>((r, f) => {
    servidor.once('error', f);
    servidor.listen(nombre, r);
  });
  return { nombre, servidor, toma, conexiones };
}

const GENERIC_READ = 0x80000000;
const GENERIC_WRITE = 0x40000000;
const OPEN_EXISTING = 3;
const PROC_THREAD_ATTRIBUTE_PSEUDOCONSOLE = 0x20016;
const EXTENDED_STARTUPINFO_PRESENT = 0x80000;
const CREATE_UNICODE_ENVIRONMENT = 0x400;
const STARTF_USESTDHANDLES = 0x100;
const TAMANO_STARTUPINFOEX = 112;

const tamano = (columnas: number, filas: number): number => ((filas << 16) | columnas) >>> 0;

async function abrirConPty(o: OpcionesPty): Promise<Pty> {
  const { koffi, k } = await kernel32().catch(() => {
    throw noAbrio('koffi');
  });
  const job = await (jobConsolas ??= crearJobDeLaApp({ soloElProceso: true }));
  const entrada = await tuberia();
  const salida = await tuberia();
  const abiertos: unknown[] = [];
  const soltar = (): void => {
    for (const h of abiertos.splice(0)) k['CloseHandle']!(h);
  };
  const fallar = (paso: string): never => {
    const codigo = Number(k['GetLastError']!());
    soltar();
    entrada.servidor.close();
    salida.servidor.close();
    throw noAbrio(`${paso} ${codigo}`);
  };
  const abrir = (nombre: string, acceso: number): unknown => {
    const h = k['CreateFileW']!(nombre, acceso, 0, null, OPEN_EXISTING, 0, null);
    if (!h || koffi.address(h) === 0xffffffffffffffffn) return fallar('CreateFile');
    abiertos.push(h);
    return h;
  };
  const hEntrada = abrir(entrada.nombre, GENERIC_READ);
  const hSalida = abrir(salida.nombre, GENERIC_WRITE);
  const [sEntrada, sSalida] = await Promise.all([entrada.toma, salida.toma]);
  // Nadie más puede conectarse a esas tuberías.
  entrada.servidor.close();
  salida.servidor.close();
  await new Promise((r) => setImmediate(r));
  if (entrada.conexiones.length !== 1 || salida.conexiones.length !== 1) {
    // Alguien más se conectó: podría leer lo que se escribe. No se abre la consola.
    for (const c of [...entrada.conexiones, ...salida.conexiones]) c.destroy();
    return fallar('tubería ajena');
  }
  sEntrada.on('error', () => undefined);
  sSalida.on('error', () => undefined);

  const consola: unknown[] = [null];
  const t = tamano(o.columnas, o.filas);
  if (k['CreatePseudoConsole']!(t, hEntrada, hSalida, 0, consola) !== 0) {
    sEntrada.destroy();
    sSalida.destroy();
    return fallar('CreatePseudoConsole');
  }
  const pc = consola[0];
  sSalida.on('data', o.alDatos);

  const largo = [0n];
  k['InitAttrs']!(null, 1, 0, largo);
  const atributos = Buffer.alloc(Number(largo[0]));
  const inicio = Buffer.alloc(TAMANO_STARTUPINFOEX);
  inicio.writeUInt32LE(TAMANO_STARTUPINFOEX, 0);
  inicio.writeUInt32LE(STARTF_USESTDHANDLES, 60);
  const proceso: unknown[] = [null, null, null];
  const linea = [o.programa, ...o.args].map(citarArgWindows).join(' ');
  const orden = Buffer.from(`${linea}\0`, 'utf16le');
  let creado = false;
  if (
    k['InitAttrs']!(atributos, 1, 0, largo) &&
    k['UpdateAttr']!(atributos, 0, PROC_THREAD_ATTRIBUTE_PSEUDOCONSOLE, pc, 8, null, null)
  ) {
    inicio.writeBigUInt64LE(koffi.address(atributos), 104);
    creado = Boolean(
      k['CreateProcessW']!(
        o.programa,
        orden,
        null,
        null,
        0,
        EXTENDED_STARTUPINFO_PRESENT | CREATE_UNICODE_ENVIRONMENT,
        bloqueEntorno(entornoConsola(o.env)),
        o.cwd,
        inicio,
        proceso,
      ),
    );
  }
  if (!creado) {
    const codigo = Number(k['GetLastError']!());
    soltar();
    k['ClosePseudoConsole']!.async(pc, () => {
      sEntrada.destroy();
      sSalida.destroy();
    });
    throw noAbrio(`CreateProcess ${codigo}`);
  }
  k['DeleteAttrs']!(atributos);
  soltar();
  const [hProceso, hHilo] = proceso;
  k['CloseHandle']!(hHilo);
  job?.asignar(Number(k['GetProcessId']!(hProceso)));

  let cerrado = false;
  const terminado = (): boolean => Number(k['WaitForSingleObject']!(hProceso, 0)) === 0;
  const cerrar = (): void => {
    if (cerrado) return;
    cerrado = true;
    clearInterval(vigia);
    sSalida.resume();
    // Cierra la consola y, con ella, sus programas. En otro hilo: espera a que se vacíe la salida.
    k['ClosePseudoConsole']!.async(pc, () => {
      const acabar = (): void => {
        sEntrada.destroy();
        sSalida.destroy();
        k['CloseHandle']!(hProceso);
      };
      // Lo último que escribió la consola aún puede estar en la tubería.
      setTimeout(() => o.alCerrar(), 30);
      if (terminado()) return void setTimeout(acabar, 30);
      setTimeout(() => {
        if (!terminado()) k['TerminateProcess']!(hProceso, 1);
        acabar();
      }, 3000);
    });
  };
  const vigia = setInterval(() => {
    if (terminado()) cerrar();
  }, 200);
  vigia.unref?.();

  return {
    escribir: (texto) => {
      if (!cerrado) sEntrada.write(texto, 'utf8');
    },
    redimensionar: (c, f) => {
      if (!cerrado) k['ResizePseudoConsole']!(pc, tamano(c, f));
    },
    pausar: () => void (cerrado || sSalida.pause()),
    reanudar: () => void sSalida.resume(),
    cerrar,
  };
}

/* ───────────────────────────── Linux y macOS: script ───────────────────────────── */

/** Lo que corre dentro de la pseudoterminal: dice cuál es, fija el tamaño y pasa a la consola. */
const DENTRO =
  'tty > "$WOLF_TTY"; stty rows "$WOLF_FILAS" cols "$WOLF_COLUMNAS"; s="$WOLF_CONSOLA"; ' +
  'export SHELL="$s"; unset WOLF_TTY WOLF_FILAS WOLF_COLUMNAS WOLF_CONSOLA WOLF_DENTRO; exec "$s" -i';

async function abrirConScript(o: OpcionesPty, plataforma: NodeJS.Platform): Promise<Pty> {
  const mac = plataforma === 'darwin';
  const temporal = await mkdtemp(path.join(tmpdir(), 'wolf-tty-'));
  const archivoTty = path.join(temporal, 'tty');
  // `cat |`: el `script` de macOS no admite los sockets que Node usa como entrada, una tubería sí.
  // Al terminar la consola se cierra el grupo entero (si no, `cat` quedaría esperando).
  const grabar = mac
    ? 'script -q /dev/null /bin/sh -c "$WOLF_DENTRO"'
    : 'script -qfc "$WOLF_DENTRO" /dev/null';
  const hijo = spawn('/bin/sh', ['-c', `cat | { ${grabar}; kill -TERM 0; }`], {
    cwd: o.cwd,
    detached: true,
    stdio: ['pipe', 'pipe', 'ignore'],
    env: {
      ...entornoConsola(o.env),
      TERM: 'xterm-256color',
      SHELL: '/bin/sh',
      WOLF_TTY: archivoTty,
      WOLF_FILAS: String(o.filas),
      WOLF_COLUMNAS: String(o.columnas),
      WOLF_CONSOLA: o.programa,
      WOLF_DENTRO: DENTRO,
    },
  });
  const limpiar = (): void => void rm(temporal, { recursive: true, force: true }).catch(() => {});
  await new Promise<void>((r, f) => {
    hijo.once('spawn', r);
    hijo.once('error', (e) => {
      limpiar();
      f(noAbrio((e as NodeJS.ErrnoException).code ?? 'spawn'));
    });
  });
  let cerrado = false;
  hijo.on('error', () => undefined);
  hijo.stdin.on('error', () => undefined);
  hijo.stdout.on('data', o.alDatos);
  hijo.once('close', () => {
    cerrado = true;
    limpiar();
    o.alCerrar();
  });
  let tty: string | null = null;
  const leerTty = async (): Promise<string | null> => {
    const t = (await readFile(archivoTty, 'utf8').catch(() => '')).trim();
    if (/^\/dev\/(?:pts\/\d{1,6}|ttys?\d{1,6})$/.test(t)) tty = t;
    return tty;
  };
  const matar = (senal: NodeJS.Signals): void => {
    try {
      process.kill(-hijo.pid!, senal);
    } catch {
      // ya no está
    }
  };
  return {
    escribir: (texto) => {
      if (!cerrado) hijo.stdin.write(texto, 'utf8');
    },
    redimensionar: (c, f) => {
      void (tty ? Promise.resolve(tty) : leerTty()).then((t) => {
        if (!t || cerrado) return;
        const args = [mac ? '-f' : '-F', t, 'rows', String(f), 'cols', String(c)];
        execFile('stty', args, { timeout: 3000 }, () => undefined);
      });
    },
    pausar: () => void hijo.stdout.pause(),
    reanudar: () => void hijo.stdout.resume(),
    cerrar: () => {
      if (cerrado) return;
      hijo.stdout.resume();
      matar('SIGTERM');
      setTimeout(() => cerrado || matar('SIGKILL'), 2000).unref();
    },
  };
}
