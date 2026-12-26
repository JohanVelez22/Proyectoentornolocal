/** Conexión remota: archivos por SSH (SFTP) contra un servidor local de verdad y escritorio (RDP). */
import { EventEmitter } from 'node:events';
import * as fs from 'node:fs';
import { mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import { createServer, type AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { PassThrough } from 'node:stream';
import ssh2 from 'ssh2';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  EscritorioRemoto,
  argsFreerdp,
  argsMstsc,
  argsRemmina,
  comprobarPuerto,
  enlaceWindowsApp,
  type DepsEscritorio,
} from '../src/plataforma/escritorioRemoto';
import { TerminalRemota } from '../src/terminalRemota/servicio';
import { nombreRemotoValido, rutaRemotaValida } from '../src/terminalRemota/archivos';
import { ConfigSchema } from '../src/tipos';
import type { EstadoTerminal, TransferenciaRemota } from '../src/terminalRemota/tipos';

const { Server, utils } = ssh2;
const LOCAL = '127.0.0.1';
const { STATUS_CODE: E } = utils.sftp;

let base: string;
let raiz: string;
let srv: InstanceType<typeof Server>;
let t: TerminalRemota;
let id: string;
let avances: TransferenciaRemota[] = [];
let lenta = false;
let conSftp = true;
/** El servidor rechaza poner un archivo nuevo en su sitio (cuota, permisos…). */
let fallaEntrar = false;
let permisos: number[] = [];
let config = ConfigSchema.parse({});

/** Servidor SFTP mínimo sobre una carpeta temporal (`/` del servidor = `raiz`). */
function atenderSftp(s: ssh2.SFTPWrapper): void {
  const real = (p: string): string => path.join(raiz, path.posix.normalize(`/${p}`));
  const abiertos = new Map<number, { fd?: number; dir?: string; leido?: boolean }>();
  let n = 0;
  const asa = (x: { fd?: number; dir?: string }): Buffer => {
    const b = Buffer.alloc(4);
    b.writeUInt32BE(++n);
    abiertos.set(n, x);
    return b;
  };
  const de = (h: Buffer) => abiertos.get(h.readUInt32BE(0))!;
  const attrs = (st: fs.Stats) => ({
    mode: st.mode,
    uid: 0,
    gid: 0,
    size: st.size,
    atime: 1,
    mtime: Math.floor(st.mtimeMs / 1000),
  });
  const hacer = (req: number, fn: () => void): void => {
    try {
      fn();
    } catch (e) {
      const c = (e as { code?: string }).code;
      s.status(req, c === 'ENOENT' ? E.NO_SUCH_FILE : E.FAILURE);
    }
  };
  s.on('REALPATH', (r, p) => {
    const nombre = p === '.' ? '/casa' : path.posix.normalize(p);
    s.name(r, [{ filename: nombre, longname: nombre, attrs: {} as never }]);
  });
  s.on('OPENDIR', (r, p) =>
    p === '/secreta'
      ? s.status(r, E.PERMISSION_DENIED)
      : hacer(r, () => {
          fs.readdirSync(real(p));
          s.handle(r, asa({ dir: p }));
        }),
  );
  s.on('READDIR', (r, h) => {
    const x = de(h);
    if (x.leido) return s.status(r, E.EOF);
    x.leido = true;
    s.name(r, [
      { filename: '.', longname: '.', attrs: attrs(fs.statSync(raiz)) },
      ...fs.readdirSync(real(x.dir!)).map((f) => ({
        filename: f,
        longname: f,
        attrs: attrs(fs.statSync(path.join(real(x.dir!), f))),
      })),
    ]);
  });
  for (const ev of ['STAT', 'LSTAT'] as const) {
    s.on(ev as 'STAT', (r: number, p: string) =>
      hacer(r, () => s.attrs(r, attrs(fs.statSync(real(p))))),
    );
  }
  s.on('FSTAT', (r, h) => hacer(r, () => s.attrs(r, attrs(fs.fstatSync(de(h).fd!)))));
  s.on('OPEN', (r, p, flags, a) =>
    hacer(r, () => {
      if (a.mode !== undefined) permisos.push(a.mode & 0o777);
      s.handle(r, asa({ fd: fs.openSync(real(p), utils.sftp.flagsToString(flags)!) }));
    }),
  );
  s.on('READ', (r, h, desde, cuanto) => {
    const leer = (): void => {
      if (!abiertos.has(h.readUInt32BE(0))) return;
      const b = Buffer.alloc(cuanto);
      const c = fs.readSync(de(h).fd!, b, 0, cuanto, desde);
      if (c) s.data(r, b.subarray(0, c));
      else s.status(r, E.EOF);
    };
    if (lenta) setTimeout(leer, 60);
    else leer();
  });
  s.on('WRITE', (r, h, desde, d) =>
    hacer(r, () => {
      fs.writeSync(de(h).fd!, d, 0, d.length, desde);
      s.status(r, E.OK);
    }),
  );
  s.on('CLOSE', (r, h) => {
    const x = de(h);
    if (x.fd !== undefined) fs.closeSync(x.fd);
    abiertos.delete(h.readUInt32BE(0));
    s.status(r, E.OK);
  });
  const orden = (ev: string, fn: (...a: string[]) => void): void => {
    (s as unknown as EventEmitter).on(ev, (r: number, ...a: string[]) =>
      hacer(r, () => {
        fn(...a);
        s.status(r, E.OK);
      }),
    );
  };
  orden('REMOVE', (p) => fs.unlinkSync(real(p)));
  orden('RMDIR', (p) => fs.rmdirSync(real(p)));
  orden('MKDIR', (p) => fs.mkdirSync(real(p)));
  orden('RENAME', (a, b) => {
    if (fallaEntrar && a!.endsWith('.parcial')) throw new Error('rechazado');
    // Como en un servidor de verdad: el cambio de nombre corriente no pisa lo que ya existe.
    if (fs.existsSync(real(b!))) throw new Error('ya existe');
    fs.renameSync(real(a!), real(b!));
  });
}

beforeAll(async () => {
  base = await mkdtemp(path.join(tmpdir(), 'wolf-conexion-'));
  const clave = utils.generateKeyPairSync('ecdsa', { bits: 256 });
  srv = new Server({ hostKeys: [clave.private] }, (c) => {
    c.on('authentication', (x) => x.accept());
    c.on('error', () => undefined);
    c.on('session', (ok) => {
      const s = ok();
      s.on('pty', (si) => si?.());
      s.on('shell', (si) => si().write('$ '));
      s.on('sftp', (si, no) => (conSftp ? atenderSftp(si()) : no?.()));
    });
  });
  await new Promise<void>((r) => srv.listen(0, LOCAL, r));
});
afterAll(async () => {
  await t?.cerrarTodo();
  await new Promise<void>((r) => srv.close(() => r()));
  await rm(base, { recursive: true, force: true });
});

beforeEach(async () => {
  await t?.cerrarTodo();
  avances = [];
  lenta = false;
  conSftp = true;
  fallaEntrar = false;
  permisos = [];
  config = ConfigSchema.parse({});
  raiz = await mkdtemp(path.join(base, 'srv-'));
  await mkdir(path.join(raiz, 'casa', 'web'), { recursive: true });
  await writeFile(path.join(raiz, 'casa', 'nota.txt'), 'hola');
  let conectado!: () => void;
  const listo = new Promise<void>((r) => (conectado = r));
  t = new TerminalRemota({
    rutaHuellas: path.join(raiz, '..', `huellas-${path.basename(raiz)}.json`),
    rutaGrabaciones: path.join(base, 'grab'),
    leerConfig: async () => structuredClone(config),
    modificarConfig: async (fn) => {
      const c = structuredClone(config);
      fn(c);
      config = ConfigSchema.parse(c);
    },
    alDatos: () => undefined,
    alEstado: (e: EstadoTerminal) => {
      if (e.fase === 'huella') t.confirmarHuella(e.id, true);
      if (e.fase === 'conectado') conectado();
    },
    alTransferir: (x) => avances.push(x),
    agenteSsh: () => null,
  });
  ({ id } = await t.conectar(
    {
      protocolo: 'ssh',
      host: LOCAL,
      puerto: (srv.address() as AddressInfo).port,
      usuario: 'ana',
      columnas: 80,
      filas: 24,
    },
    { contrasena: 'x' },
  ));
  await listo;
});

const conCodigo = (codigo: string) => expect.objectContaining({ codigo });

describe('archivos del servidor por la misma conexión SSH', () => {
  it('lista la carpeta de inicio con las carpetas primero y deja subir hasta la raíz', async () => {
    const r = await t.listarArchivos(id, null);
    expect(r).toMatchObject({ ruta: '/casa', superior: '/', recortada: false });
    expect(r.entradas.map((e) => [e.nombre, e.carpeta, e.bytes])).toEqual([
      ['web', true, null],
      ['nota.txt', false, 4],
    ]);
    expect((await t.listarArchivos(id, '/')).superior).toBeNull();
  });

  it('baja sin pisar lo que ya había en el equipo y avisa del avance', async () => {
    const destino = path.join(raiz, 'bajado.txt');
    await writeFile(destino, 'mío');
    const r = await t.bajarArchivo(id, '/casa/nota.txt', destino);
    expect(path.basename(r.ruta)).toBe('bajado (1).txt');
    expect(await readFile(r.ruta, 'utf8')).toBe('hola');
    expect(await readFile(destino, 'utf8')).toBe('mío');
    expect(avances.at(-1)).toEqual({
      id,
      sentido: 'bajar',
      nombre: 'nota.txt',
      hechos: 4,
      total: 4,
    });
  });

  it('sube; si ya existe pide permiso, y con permiso lo reemplaza entero', async () => {
    const local = path.join(base, 'nota.txt');
    await writeFile(local, 'contenido nuevo');
    await expect(t.subirArchivo(id, local, '/casa', false)).rejects.toEqual(
      conCodigo('sftp.ya_existe'),
    );
    expect(await readFile(path.join(raiz, 'casa', 'nota.txt'), 'utf8')).toBe('hola');
    await t.subirArchivo(id, local, '/casa', true);
    expect(await readFile(path.join(raiz, 'casa', 'nota.txt'), 'utf8')).toBe('contenido nuevo');
    await t.subirArchivo(id, local, '/casa/web', false);
    // No queda ningún «.parcial».
    expect((await readdir(path.join(raiz, 'casa'))).sort()).toEqual(['nota.txt', 'web']);
  });

  it('un archivo nuevo no queda abierto a que cualquiera del servidor lo cambie', async () => {
    const local = path.join(base, 'config.php');
    await writeFile(local, 'x');
    await t.subirArchivo(id, local, '/casa', false);
    expect(permisos).toEqual([0o644]);
  });

  it('si reemplazar falla, el original del servidor sigue ahí, entero', async () => {
    const local = path.join(base, 'nota.txt');
    await writeFile(local, 'contenido nuevo');
    fallaEntrar = true;
    await expect(t.subirArchivo(id, local, '/casa', true)).rejects.toEqual(conCodigo('sftp.fallo'));
    expect(await readFile(path.join(raiz, 'casa', 'nota.txt'), 'utf8')).toBe('hola');
    expect((await readdir(path.join(raiz, 'casa'))).sort()).toEqual(['nota.txt', 'web']);
  });

  it('cancelar una bajada no deja un archivo a medias y permite empezar otra', async () => {
    await writeFile(path.join(raiz, 'casa', 'grande.bin'), Buffer.alloc(6 * 1024 * 1024, 7));
    lenta = true;
    const destino = path.join(raiz, 'grande.bin');
    const p = t.bajarArchivo(id, '/casa/grande.bin', destino);
    const fallo = expect(p).rejects.toEqual(conCodigo('sftp.cancelado'));
    await vi.waitFor(() => expect(avances.some((a) => a.hechos > 0)).toBe(true));
    await expect(t.bajarArchivo(id, '/casa/nota.txt', destino)).rejects.toEqual(
      conCodigo('sftp.ocupado'),
    );
    t.cancelarTransferencia(id);
    await fallo;
    expect(fs.existsSync(destino)).toBe(false);
    lenta = false;
    await t.bajarArchivo(id, '/casa/nota.txt', destino);
  });

  it('crea, cambia de nombre y borra; una carpeta con cosas dentro no se borra', async () => {
    await t.crearCarpeta(id, '/casa', 'nueva');
    await expect(t.crearCarpeta(id, '/casa', 'nueva')).rejects.toEqual(conCodigo('sftp.ya_existe'));
    await t.renombrarArchivo(id, '/casa/nueva', 'otra');
    await expect(t.renombrarArchivo(id, '/casa/otra', 'web')).rejects.toEqual(
      conCodigo('sftp.ya_existe'),
    );
    await expect(t.borrarArchivo(id, '/casa/otra', undefined)).rejects.toEqual(
      conCodigo('terminal.confirmacion_requerida'),
    );
    await t.borrarArchivo(id, '/casa/otra', true);
    await expect(t.borrarArchivo(id, '/casa', true)).rejects.toEqual(
      conCodigo('sftp.carpeta_no_vacia'),
    );
    expect((await readdir(path.join(raiz, 'casa'))).sort()).toEqual(['nota.txt', 'web']);
  });

  it('explica lo que falla: sin permiso, no existe, servidor sin SFTP, sesión cerrada', async () => {
    await expect(t.listarArchivos(id, '/secreta')).rejects.toEqual(conCodigo('sftp.sin_permiso'));
    await expect(t.listarArchivos(id, '/nada')).rejects.toEqual(conCodigo('sftp.no_existe'));
    await expect(t.listarArchivos(id, '../x')).rejects.toEqual(conCodigo('sftp.nombre_invalido'));
  });

  it('un servidor que no ofrece SFTP lo dice, sin cortar la terminal', async () => {
    conSftp = false;
    await expect(t.listarArchivos(id, null)).rejects.toEqual(conCodigo('sftp.no_disponible'));
    conSftp = true;
    expect((await t.listarArchivos(id, null)).ruta).toBe('/casa');
  });

  it('valida nombres y rutas', () => {
    expect(['a', 'a b.txt', '.env'].every(nombreRemotoValido)).toBe(true);
    expect(['', ' ', '.', '..', 'a/b', 'a\nb'].some(nombreRemotoValido)).toBe(false);
    expect(rutaRemotaValida('/a')).toBe(true);
    expect(['a', '', '/a\u0000'].some(rutaRemotaValida)).toBe(false);
  });
});

describe('copia entre paneles (estilo WinSCP, con confirmación en el proceso principal)', () => {
  let local = '';
  beforeEach(async () => {
    local = await mkdtemp(path.join(base, 'local-'));
    await writeFile(path.join(local, 'sube.txt'), 'contenido local');
  });

  it('sin confirmador no sube ni baja nada (falla cerrada)', async () => {
    const r = await t.copiarARemoto(id, local, ['sube.txt'], '/casa');
    expect(r).toEqual({ copiados: 0, cancelado: true });
    await expect(readFile(path.join(raiz, 'casa', 'sube.txt'))).rejects.toThrow();
    const b = await t.copiarALocal(id, '/casa', ['nota.txt'], local);
    expect(b).toEqual({ copiados: 0, cancelado: true });
    await expect(readFile(path.join(local, 'nota.txt'))).rejects.toThrow();
  });

  it('si el confirmador dice que no, tampoco copia', async () => {
    t.fijarConfirmadorCopia(async () => false);
    expect(await t.copiarARemoto(id, local, ['sube.txt'], '/casa')).toEqual({
      copiados: 0,
      cancelado: true,
    });
    await expect(readFile(path.join(raiz, 'casa', 'sube.txt'))).rejects.toThrow();
  });

  it('sube del panel local al remoto cuando se confirma', async () => {
    t.fijarConfirmadorCopia(async () => true);
    const r = await t.copiarARemoto(id, local, ['sube.txt'], '/casa');
    expect(r).toEqual({ copiados: 1, cancelado: false });
    expect(await readFile(path.join(raiz, 'casa', 'sube.txt'), 'utf8')).toBe('contenido local');
  });

  it('baja del panel remoto al local cuando se confirma', async () => {
    t.fijarConfirmadorCopia(async () => true);
    const r = await t.copiarALocal(id, '/casa', ['nota.txt'], local);
    expect(r).toEqual({ copiados: 1, cancelado: false });
    expect(await readFile(path.join(local, 'nota.txt'), 'utf8')).toBe('hola');
  });

  it('la bajada nunca pisa un archivo local: lo guarda como «(1)»', async () => {
    t.fijarConfirmadorCopia(async () => true);
    await writeFile(path.join(local, 'nota.txt'), 'ya estaba');
    await t.copiarALocal(id, '/casa', ['nota.txt'], local);
    expect(await readFile(path.join(local, 'nota.txt'), 'utf8')).toBe('ya estaba');
    expect(await readFile(path.join(local, 'nota (1).txt'), 'utf8')).toBe('hola');
  });

  it('el confirmador recibe la lista de lo que se sobrescribiría al subir', async () => {
    await writeFile(path.join(local, 'nota.txt'), 'nueva nota');
    let visto: unknown = null;
    t.fijarConfirmadorCopia(async (d) => {
      visto = d;
      return true;
    });
    await t.copiarARemoto(id, local, ['sube.txt', 'nota.txt'], '/casa');
    // El diálogo recibe origen, servidor y los nombres exactos (no solo «N elementos»).
    expect(visto).toMatchObject({
      sentido: 'subir',
      cantidad: 2,
      origen: local,
      destino: '/casa',
      nombres: ['sube.txt', 'nota.txt'],
      sobrescribir: ['nota.txt'],
      sensibles: [],
      enlaces: [],
    });
    expect((visto as { servidor: string }).servidor).toBeTruthy();
    // «nota.txt» estaba en la lista, así que se reemplaza; «sube.txt» era nuevo.
    expect(await readFile(path.join(raiz, 'casa', 'nota.txt'), 'utf8')).toBe('nueva nota');
  });

  it('no sigue un enlace al subir: lo omite y lo lista en el diálogo', async () => {
    await mkdir(path.join(local, 'secreto'));
    await writeFile(path.join(local, 'secreto', 'clave'), 'NO DEBE SALIR');
    // Un junction (enlace) dentro de la carpeta, sin privilegios de administrador en Windows.
    await symlink(path.join(local, 'secreto'), path.join(local, 'atajo'), 'junction');
    let visto: { nombres: string[]; enlaces: string[] } | null = null;
    t.fijarConfirmadorCopia(async (d) => {
      visto = d as typeof visto;
      return true;
    });
    const r = await t.copiarARemoto(id, local, ['sube.txt', 'atajo'], '/casa');
    expect(r).toEqual({ copiados: 1, cancelado: false });
    expect(visto!.nombres).toEqual(['sube.txt']);
    expect(visto!.enlaces).toEqual(['atajo']);
    // El enlace no se subió al servidor.
    await expect(readFile(path.join(raiz, 'casa', 'atajo'))).rejects.toThrow();
  });

  it('rechaza explícitamente copiar una carpeta (no hay subida recursiva)', async () => {
    t.fijarConfirmadorCopia(async () => true);
    await mkdir(path.join(local, 'documentos'));
    await expect(t.copiarARemoto(id, local, ['documentos'], '/casa')).rejects.toEqual(
      conCodigo('sftp.solo_archivos'),
    );
  });

  it('avisa en el diálogo de los nombres con pinta de secreto', async () => {
    await writeFile(path.join(local, '.env'), 'SECRET=1');
    await writeFile(path.join(local, 'clave.pem'), 'x');
    let sensibles: string[] = [];
    t.fijarConfirmadorCopia(async (d) => {
      sensibles = d.sensibles;
      return false; // no copiar: solo comprobamos el aviso
    });
    await t.copiarARemoto(id, local, ['sube.txt', '.env', 'clave.pem'], '/casa');
    expect(sensibles.sort()).toEqual(['.env', 'clave.pem']);
  });

  it('rechaza nombres con salto de carpeta o reservados, contra la raíz del panel', async () => {
    t.fijarConfirmadorCopia(async () => true);
    await expect(t.copiarARemoto(id, local, ['../fuera.txt'], '/casa')).rejects.toEqual(
      conCodigo('archivos.nombre_invalido'),
    );
    await expect(t.copiarARemoto(id, local, ['nul'], '/casa')).rejects.toEqual(
      conCodigo('archivos.nombre_invalido'),
    );
    await expect(t.copiarALocal(id, '/casa', ['../secreta'], local)).rejects.toEqual(
      conCodigo('sftp.nombre_invalido'),
    );
    // Una ruta local de red no vale como base.
    await expect(t.copiarARemoto(id, '\\\\servidor\\x', ['sube.txt'], '/casa')).rejects.toEqual(
      conCodigo('archivos.ruta_invalida'),
    );
  });
});

describe('servidores guardados', () => {
  const rdp = {
    nombre: 'VPS Windows',
    protocolo: 'rdp' as const,
    host: '203.0.113.7',
    puerto: 3389,
    usuario: 'Administrador',
    auth: 'contrasena' as const,
    rutaClave: null,
    agente: 'openssh' as const,
    recordarContrasena: false,
    keepalive: true,
    grupo: 'Clientes',
    pantalla: 'completa' as const,
  };
  it('el escritorio va en su propia lista (una versión anterior no pierde sus servidores)', async () => {
    const a = await t.guardarHost(rdp);
    const b = await t.guardarHost({ ...rdp, nombre: 'Linux', protocolo: 'ssh', puerto: 22 });
    expect(config.terminalRemota.escritorios.map((h) => h.id)).toEqual([a.id]);
    expect(config.terminalRemota.hosts.map((h) => h.id)).toEqual([b.id]);
    expect((await t.hosts()).map((h) => h.grupo)).toEqual(['Clientes', 'Clientes']);
    // Pasarlo a SSH lo cambia de lista, sin duplicarlo.
    await t.guardarHost({ ...a, protocolo: 'ssh', puerto: 22 });
    expect(config.terminalRemota.escritorios).toEqual([]);
    expect(await t.hosts()).toHaveLength(2);
    await t.borrarHost(a.id, true);
    expect(await t.hosts()).toHaveLength(1);
  });
});

describe('escritorio remoto (RDP)', () => {
  const o = { host: '203.0.113.7', puerto: 3390, usuario: 'CASA\\ana' };

  it('prepara las opciones de cada cliente', () => {
    expect(argsMstsc(o)).toEqual(['/v:203.0.113.7:3390', '/f']);
    expect(argsMstsc({ ...o, host: '::1', pantalla: '1600x900', administrar: true })).toEqual([
      '/v:[::1]:3390',
      '/w:1600',
      '/h:900',
      '/admin',
    ]);
    expect(argsMstsc({ ...o, pantalla: 'monitores' })).toContain('/multimon');
    expect(argsFreerdp(o)).toEqual(expect.arrayContaining(['/from-stdin:force', '/cert:tofu']));
    expect(argsRemmina({ ...o, usuario: 'ana' })).toEqual(['-c', 'rdp://ana@203.0.113.7:3390']);
    expect(enlaceWindowsApp(o)).toBe(
      'rdp://full%20address=s:203.0.113.7:3390&username=s:CASA%5Cana&screen%20mode%20id=i:2',
    );
  });

  function banco(plataforma: NodeJS.Platform, extra: DepsEscritorio = {}, salida?: number) {
    const lanzados: { programa: string; args: string[]; entrada: string; h: EventEmitter }[] = [];
    const cred = new Map<string, string>();
    const e = new EscritorioRemoto({
      plataforma,
      entorno: { SystemRoot: 'C:\\Windows' },
      responde: async () => undefined,
      esperaMs: 30,
      buscar: () => null,
      credenciales: async () => ({
        mirar: (d) => (cred.get(d) === 'ajena' ? 'ajena' : cred.has(d) ? 'propia' : 'no'),
        poner: (d, u) => (cred.get(d) === 'ajena' ? false : !!cred.set(d, u)),
        quitar: (d) => void (cred.get(d) !== 'ajena' && cred.delete(d)),
      }),
      lanzar: (programa, args) => {
        const h = Object.assign(new EventEmitter(), {
          unref: () => undefined,
          stdin: new PassThrough(),
        });
        const x = { programa, args, entrada: '', h };
        h.stdin.on('data', (b: Buffer) => (x.entrada += b.toString()));
        lanzados.push(x);
        setImmediate(() => {
          h.emit('spawn');
          if (salida !== undefined) setImmediate(() => h.emit('exit', salida));
        });
        return h as never;
      },
      ...extra,
    });
    return { e, lanzados, cred };
  }

  it('Windows: la contraseña va al Administrador de credenciales, nunca a la línea de órdenes', async () => {
    const { e, lanzados, cred } = banco('win32');
    expect(await e.abrir(o, 'clave-secreta')).toEqual({ cliente: 'mstsc', contrasena: 'puesta' });
    expect(lanzados[0]!.programa).toMatch(/System32\\mstsc\.exe$/i);
    expect(JSON.stringify(lanzados[0]!.args)).not.toContain('clave-secreta');
    expect(cred.get('TERMSRV/203.0.113.7')).toBe('CASA\\ana');
    // Dos ventanas al mismo servidor: la credencial dura hasta cerrar la última.
    await e.abrir(o, 'clave-secreta');
    lanzados[0]!.h.emit('exit', 0);
    expect(cred.size).toBe(1);
    lanzados[1]!.h.emit('exit', 0);
    expect(cred.size).toBe(0);
    // Y al cerrar la app con una abierta tampoco queda.
    await e.abrir(o, 'clave-secreta');
    await e.olvidar();
    expect(cred.size).toBe(0);
  });

  it('Windows: respeta la que la persona ya tenía guardada, y sin contraseña la pide Windows', async () => {
    const { e, cred } = banco('win32');
    expect((await e.abrir(o, null)).contrasena).toBe('pedira');
    // Con otra ventana abierta por otro usuario, su contraseña no sirve para esta.
    await e.abrir({ ...o, usuario: 'admin' }, 'de-admin');
    expect((await e.abrir(o, null)).contrasena).toBe('pedira');
    expect(cred.size).toBe(0);
    cred.set('TERMSRV/203.0.113.7', 'ajena');
    expect((await e.abrir(o, 'otra')).contrasena).toBe('sistema');
    await e.olvidar();
    expect(cred.size).toBe(1);
  });

  it('Linux: FreeRDP recibe la contraseña por la entrada; si se cierra enseguida, se explica', async () => {
    const buscar = (n: string) => (n === 'xfreerdp' ? '/usr/bin/xfreerdp' : null);
    const { e, lanzados } = banco('linux', { buscar });
    expect(await e.abrir(o, 'secreta')).toEqual({ cliente: 'freerdp', contrasena: 'puesta' });
    expect(lanzados[0]!.entrada).toBe('secreta\n');
    expect(JSON.stringify(lanzados[0]!.args)).not.toContain('secreta');
    await expect(banco('linux', { buscar }, 131).e.abrir(o, 'mala')).rejects.toEqual(
      conCodigo('escritorio.no_abrio'),
    );
    await expect(e.abrir(o, null)).rejects.toEqual(conCodigo('ssh.contrasena_requerida'));
  });

  it('Linux sin FreeRDP usa Remmina; sin ninguno, o en Mac sin Windows App, dice qué falta', async () => {
    const r = banco('linux', { buscar: (n) => (n === 'remmina' ? '/usr/bin/remmina' : null) });
    expect(await r.e.abrir(o, null)).toEqual({ cliente: 'remmina', contrasena: 'pedira' });
    await expect(banco('linux').e.abrir(o, 'x')).rejects.toEqual(
      conCodigo('escritorio.sin_cliente'),
    );
    await expect(banco('darwin', {}, 1).e.abrir(o, 'x')).rejects.toEqual(
      conCodigo('escritorio.sin_cliente'),
    );
    expect((await banco('darwin', {}, 0).e.abrir(o, 'x')).cliente).toBe('windowsapp');
  });

  it('antes de abrir nada comprueba que el servidor responde', async () => {
    const s = createServer((c) => c.destroy());
    await new Promise<void>((r) => s.listen(0, LOCAL, r));
    const { port } = s.address() as AddressInfo;
    await expect(comprobarPuerto(LOCAL, port)).resolves.toBeUndefined();
    await new Promise<void>((r) => s.close(() => r()));
    const { e, lanzados } = banco('win32', { responde: comprobarPuerto });
    const tr = new TerminalRemota({
      rutaHuellas: path.join(base, 'h.json'),
      rutaGrabaciones: base,
      leerConfig: async () => config,
      modificarConfig: async () => undefined,
      alDatos: () => undefined,
      alEstado: () => undefined,
      agenteSsh: () => null,
      escritorio: e,
    });
    await expect(tr.abrirEscritorio({ ...o, host: LOCAL, puerto: port }, 'x')).rejects.toEqual(
      conCodigo('terminal.conexion_rechazada'),
    );
    await expect(tr.abrirEscritorio({ ...o, host: 'a b' }, 'x')).rejects.toEqual(
      conCodigo('terminal.host_invalido'),
    );
    expect(lanzados).toEqual([]);
  });
});
