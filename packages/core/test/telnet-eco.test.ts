import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { createServer, type AddressInfo, type Server, type Socket } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { TerminalRemota } from '../src/terminalRemota/servicio';
import { DO, DONT, EcoLocalTelnet, IAC, OPC_ECHO, WILL, WONT } from '../src/terminalRemota/telnet';
import type { EstadoTerminal } from '../src/terminalRemota/tipos';
import { ConfigSchema } from '../src/tipos';

/**
 * Eco de Telnet (RFC 857). Por omisión NADIE hace eco por la red: la terminal muestra ella misma lo
 * que se escribe. Si el servidor anuncia WILL ECHO, el eco es suyo y la terminal deja de mostrarlo
 * (así es como un servidor oculta una contraseña); con WONT ECHO vuelve el eco local.
 * Todo contra un servidor propio en 127.0.0.1 y un puerto libre: nada sale del equipo.
 */
const LOCAL = '127.0.0.1';
const ESC = String.fromCharCode(27);
const DEL = String.fromCharCode(127);

let carpeta: string;
const abiertas: TerminalRemota[] = [];
const servidores: Server[] = [];
beforeAll(async () => {
  carpeta = await mkdtemp(path.join(tmpdir(), 'wolf-telnet-eco-'));
});
afterAll(async () => {
  await rm(carpeta, { recursive: true, force: true });
});
afterEach(async () => {
  for (const t of abiertas.splice(0)) t.cerrarTodo();
  for (const s of servidores.splice(0)) await new Promise((r) => s.close(r));
});

/** Lo que llegó al servidor sin las negociaciones (IAC verbo opción). */
function sinComandos(bytes: Iterable<number>): Buffer {
  const b = [...bytes];
  const r: number[] = [];
  for (let i = 0; i < b.length; i++) {
    if (b[i] === IAC) i += 2;
    else r.push(b[i]!);
  }
  return Buffer.from(r);
}

async function servidor(alConectar: (s: Socket) => void): Promise<number> {
  const srv = createServer(alConectar);
  servidores.push(srv);
  await new Promise<void>((r) => srv.listen(0, LOCAL, r));
  return (srv.address() as AddressInfo).port;
}

function banco() {
  let n = 0;
  const estados: EstadoTerminal[] = [];
  const pantalla = new Map<string, string>();
  const t = new TerminalRemota({
    rutaHuellas: path.join(carpeta, `huellas-${++n}.json`),
    rutaGrabaciones: path.join(
      path.dirname(path.join(carpeta, `huellas-${++n}.json`)),
      'grabaciones',
    ),
    leerConfig: async () => ConfigSchema.parse({}),
    modificarConfig: async () => undefined,
    alDatos: (d) => pantalla.set(d.id, (pantalla.get(d.id) ?? '') + d.datos),
    alEstado: (e) => estados.push(e),
    agenteSsh: () => null,
  });
  abiertas.push(t);
  const ver = (id: string): string => pantalla.get(id) ?? '';
  return { t, estados, ver };
}

async function conectar(b: ReturnType<typeof banco>, puerto: number): Promise<string> {
  const { id } = await b.t.conectar({
    protocolo: 'telnet',
    host: LOCAL,
    puerto,
    columnas: 80,
    filas: 24,
  });
  expect(await b.t.esperarConexion(id)).toBe(true);
  return id;
}

describe('EcoLocalTelnet: qué se pinta de lo que se escribe', () => {
  it('texto tal cual; Intro baja de línea; los controles y las flechas no se pintan', () => {
    const e = new EcoLocalTelnet();
    expect(e.de('hola')).toBe('hola');
    expect(e.de('\r')).toBe('\r\n');
    expect(e.de('a\r\nb\n')).toBe('a\r\nb\r\n');
    expect(e.de(`${ESC}[A${ESC}OP${ESC}[200~x${ESC}[201~`)).toBe('x');
    expect(e.de(`${String.fromCharCode(3)}\t${String.fromCharCode(0)}`)).toBe('');
    expect(e.de('añ 日本')).toBe('añ 日本');
  });

  it('Retroceso borra solo lo que el eco pintó en esa línea (nunca el texto del servidor)', () => {
    const e = new EcoLocalTelnet();
    expect(e.de(DEL)).toBe('');
    expect(e.de('ab')).toBe('ab');
    expect(e.de(`${DEL}\b${DEL}`)).toBe('\b \b\b \b');
    expect(e.de(`x\r${DEL}`)).toBe('x\r\n');
  });
});

describe('Telnet con un servidor propio en 127.0.0.1', () => {
  it('servidor que no negocia ECHO: lo escrito se ve (eco local) y llega tal cual', async () => {
    const recibido: Buffer[] = [];
    const puerto = await servidor((s) => {
      s.write('220 listo\r\n');
      s.on('data', (d) => {
        recibido.push(d);
        if (Buffer.concat(recibido).includes('\n')) s.write('250 hola\r\n');
      });
    });
    const b = banco();
    const id = await conectar(b, puerto);
    await expect.poll(() => b.ver(id)).toContain('220 listo');
    expect(b.estados.at(-1)).toMatchObject({ fase: 'conectado', ecoLocal: true });
    b.t.escribir(id, 'HELO yo\r');
    await expect.poll(() => b.ver(id)).toContain('250 hola');
    expect(b.ver(id)).toBe('220 listo\r\nHELO yo\r\n250 hola\r\n');
    expect(Buffer.concat(recibido).toString()).toBe('HELO yo\r\n');
  });

  it('WILL ECHO: el eco es del servidor, la terminal no repite nada (ni la contraseña)', async () => {
    const recibido: number[] = [];
    let socket: Socket | undefined;
    const puerto = await servidor((s) => {
      socket = s;
      s.write('login: ');
      s.on('data', (d) => recibido.push(...d));
    });
    const texto = (): string => sinComandos(recibido).toString();
    const b = banco();
    const id = await conectar(b, puerto);
    await expect.poll(() => b.ver(id)).toContain('login: ');
    // El usuario se ve: el servidor todavía no asumió el eco.
    b.t.escribir(id, 'ana\r');
    await expect.poll(texto).toBe('ana\r\n');
    expect(b.ver(id)).toBe('login: ana\r\n');
    // Para pedir la contraseña el servidor asume el eco (y no la devuelve): no debe verse.
    socket!.write(Buffer.from([IAC, WILL, OPC_ECHO]));
    socket!.write('Password: ');
    await expect.poll(() => recibido.slice(-3)).toEqual([IAC, DO, OPC_ECHO]);
    await expect.poll(() => b.estados.at(-1)?.ecoLocal).toBe(false);
    await expect.poll(() => b.ver(id)).toContain('Password: ');
    b.t.escribir(id, 'S3creta!\r');
    await expect.poll(texto).toBe('ana\r\nS3creta!\r\n');
    // Al devolver el eco (WONT ECHO), lo siguiente vuelve a verse.
    socket!.write(Buffer.from([IAC, WONT, OPC_ECHO]));
    socket!.write('\r\n$ ');
    await expect.poll(() => recibido.slice(-3)).toEqual([IAC, DONT, OPC_ECHO]);
    await expect.poll(() => b.estados.at(-1)?.ecoLocal).toBe(true);
    await expect.poll(() => b.ver(id)).toContain('$ ');
    b.t.escribir(id, 'ls\r');
    await expect.poll(texto).toBe('ana\r\nS3creta!\r\nls\r\n');
    expect(b.ver(id)).toBe('login: ana\r\nPassword: \r\n$ ls\r\n');
    expect(b.ver(id)).not.toContain('S3creta');
  });

  it('servidor que hace eco desde el principio: no se duplica lo escrito', async () => {
    const puerto = await servidor((s) => {
      s.write(Buffer.from([IAC, WILL, OPC_ECHO]));
      s.write('> ');
      s.on('data', (d) => {
        const t = sinComandos(d);
        if (t.length) s.write(t);
      });
    });
    const b = banco();
    const id = await conectar(b, puerto);
    await expect.poll(() => b.ver(id)).toContain('> ');
    await expect.poll(() => b.estados.at(-1)?.ecoLocal).toBe(false);
    b.t.escribir(id, 'hola');
    await expect.poll(() => b.ver(id)).toBe('> hola');
  });

  it('el eco local no se graba salvo que la persona pidiera grabar también lo que escribe', async () => {
    const puerto = await servidor((s) => {
      s.write('listo\r\n');
      s.on('data', () => s.write('ok\r\n'));
    });
    for (const entrada of [false, true]) {
      const b = banco();
      const id = await conectar(b, puerto);
      await expect.poll(() => b.ver(id)).toContain('listo');
      b.t.iniciarGrabacion(id, { entrada });
      b.t.escribir(id, 'clave-escrita\r');
      await expect.poll(() => b.ver(id)).toContain('ok');
      expect(b.ver(id)).toContain('clave-escrita');
      b.t.detenerGrabacion(id);
      const { ruta } = await b.t.guardarGrabacion(id, path.join(carpeta, `eco-${entrada}.cast`));
      const cast = await readFile(ruta, 'utf8');
      expect(cast).toContain('ok');
      expect(cast.includes('clave-escrita')).toBe(entrada);
    }
  });
});
