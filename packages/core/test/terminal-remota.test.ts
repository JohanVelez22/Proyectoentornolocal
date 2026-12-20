import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer as crearHttp, type IncomingMessage } from 'node:http';
import { createServer as crearTcp, type AddressInfo, type Server as ServidorTcp } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { timingSafeEqual } from 'node:crypto';
import ssh2 from 'ssh2';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { ConfigSchema, type Config } from '../src/tipos';
import { TerminalRemota } from '../src/terminalRemota/servicio';
import { HuellasConocidas, huellaSha256 } from '../src/terminalRemota/huellas';
import { GrabadorCast, leerCast, revisarCast, sinAnsi } from '../src/terminalRemota/asciicast';
import {
  DO,
  DONT,
  IAC,
  NegociadorTelnet,
  OPC_ECHO,
  OPC_NAWS,
  OPC_SGA,
  SB,
  SE,
  WILL,
  WONT,
  escaparSalida,
} from '../src/terminalRemota/telnet';
import {
  idSecretoAsciinema,
  leerAcotado,
  servidorAsciinemaValido,
  urlVincular,
} from '../src/terminalRemota/asciinema';
import { sesionesDePutty } from '../src/terminalRemota/putty';
import { normalizarHost } from '../src/terminalRemota/tipos';
import { algoritmoDeClave, comprobarClavePrivada } from '../src/terminalRemota/ssh';
import { rutaAgenteSsh } from '../src/plataforma/terminalRemota';
import type { DatosTerminal, EstadoTerminal } from '../src/terminalRemota/tipos';

const { Server, utils } = ssh2;

/** Nada de esto sale del equipo: todos los servidores escuchan en 127.0.0.1 en un puerto libre. */
const LOCAL = '127.0.0.1';

let carpeta: string;
const sesionesAbiertas: TerminalRemota[] = [];

beforeAll(async () => {
  carpeta = await mkdtemp(path.join(tmpdir(), 'wolf-terminal-'));
});
afterAll(async () => {
  await rm(carpeta, { recursive: true, force: true });
});
afterEach(() => {
  for (const t of sesionesAbiertas.splice(0)) t.cerrarTodo();
});

interface Banco {
  t: TerminalRemota;
  estados: EstadoTerminal[];
  datos: Map<string, string>;
  config: () => Config;
  rutaHuellas: string;
  esperar(pred: (e: EstadoTerminal) => boolean, ms?: number): Promise<EstadoTerminal>;
  esperarTexto(id: string, texto: string, ms?: number): Promise<void>;
}

let nBanco = 0;
function banco(extra: Partial<ConstructorParameters<typeof TerminalRemota>[0]> = {}): Banco {
  let config = ConfigSchema.parse({});
  const estados: EstadoTerminal[] = [];
  const datos = new Map<string, string>();
  const oyentes = new Set<() => void>();
  const rutaHuellas = path.join(carpeta, `huellas-${++nBanco}.json`);
  const t = new TerminalRemota({
    rutaHuellas,
    rutaGrabaciones: path.join(carpeta, 'grabaciones'),
    leerConfig: async () => structuredClone(config),
    modificarConfig: async (fn) => {
      const c = structuredClone(config);
      fn(c);
      config = ConfigSchema.parse(c);
    },
    alDatos: (d: DatosTerminal) => {
      datos.set(d.id, (datos.get(d.id) ?? '') + d.datos);
      for (const o of oyentes) o();
    },
    alEstado: (e) => {
      estados.push(e);
      for (const o of oyentes) o();
    },
    agenteSsh: () => null,
    ...extra,
  });
  sesionesAbiertas.push(t);
  const esperarCond = (cond: () => boolean, ms: number, que: string): Promise<void> =>
    new Promise((resolver, rechazar) => {
      if (cond()) return resolver();
      const fin = setTimeout(() => {
        oyentes.delete(o);
        rechazar(new Error(`plazo esperando ${que}: ${JSON.stringify(estados.at(-1))}`));
      }, ms);
      const o = (): void => {
        if (!cond()) return;
        clearTimeout(fin);
        oyentes.delete(o);
        resolver();
      };
      oyentes.add(o);
    });
  return {
    t,
    estados,
    datos,
    config: () => config,
    rutaHuellas,
    async esperar(pred, ms = 10_000) {
      let hallado: EstadoTerminal | undefined;
      await esperarCond(() => (hallado = estados.find(pred)) !== undefined, ms, 'estado');
      return hallado!;
    },
    esperarTexto(id, texto, ms = 10_000) {
      return esperarCond(() => (datos.get(id) ?? '').includes(texto), ms, texto);
    },
  };
}

// ----------------------------------------------------------------------- servidor SSH de prueba

interface ServidorSsh {
  puerto: number;
  huella: string;
  ventanas: { cols: number; rows: number }[];
  ptys: { cols: number; rows: number; term: string }[];
  cierres: number;
  respuestasTeclado: string[][];
  cerrar(): Promise<void>;
}

/**
 * `ssh2` (keygen.js) quita los ceros iniciales de la clave pública ed25519: si el par aleatorio
 * empieza por 0x00 (1 de cada 256) la clave sale con 31 bytes y `parseKey` la rechaza
 * («Malformed OpenSSH public key»). Se genera de nuevo hasta que la pública sea válida.
 */
function parEd25519(
  opciones?: Parameters<typeof utils.generateKeyPairSync>[1],
): ReturnType<typeof utils.generateKeyPairSync> {
  for (let i = 0; i < 20; i++) {
    const par = opciones
      ? utils.generateKeyPairSync('ed25519', opciones as never)
      : utils.generateKeyPairSync('ed25519');
    if (!(utils.parseKey(par.public) instanceof Error)) return par;
  }
  throw new Error('No se pudo generar una clave ed25519 válida');
}

const claveCliente = parEd25519({
  passphrase: 'frase-correcta',
  cipher: 'aes256-cbc',
  rounds: 16,
});
const clienteSinFrase = parEd25519();

function igual(a: Buffer, b: Buffer): boolean {
  return a.length === b.length && timingSafeEqual(a, b);
}

async function servidorSsh(): Promise<ServidorSsh> {
  const host = parEd25519();
  const pubHost = utils.parseKey(host.public);
  if (pubHost instanceof Error) throw pubHost;
  const huella = huellaSha256((Array.isArray(pubHost) ? pubHost[0] : pubHost).getPublicSSH());
  const permitidas = [claveCliente.public, clienteSinFrase.public].map((k) => {
    const p = utils.parseKey(k);
    if (p instanceof Error) throw p;
    return Array.isArray(p) ? p[0]! : p;
  });
  const estado: ServidorSsh = {
    puerto: 0,
    huella,
    ventanas: [],
    ptys: [],
    cierres: 0,
    respuestasTeclado: [],
    cerrar: async () => undefined,
  };
  const srv = new Server({ hostKeys: [host.private] }, (cliente) => {
    cliente.on('authentication', (ctx) => {
      // Teclado interactivo: «kbd1» pregunta solo la contraseña (sin eco); «kbd2» dos cosas.
      if (ctx.username === 'kbd1' || ctx.username === 'kbd2') {
        if (ctx.method !== 'keyboard-interactive') return ctx.reject(['keyboard-interactive']);
        const preguntas =
          ctx.username === 'kbd1'
            ? [{ prompt: 'Password: ', echo: false }]
            : [
                { prompt: 'Password: ', echo: false },
                { prompt: 'Código: ', echo: true },
              ];
        return ctx.prompt(preguntas, (respuestas) => {
          estado.respuestasTeclado.push([...respuestas]);
          return respuestas.length === 1 && respuestas[0] === 'clave secreta'
            ? ctx.accept()
            : ctx.reject();
        });
      }
      if (ctx.username !== 'ana') return ctx.reject();
      if (ctx.method === 'password') {
        return ctx.password === 'clave secreta' ? ctx.accept() : ctx.reject();
      }
      if (ctx.method === 'publickey') {
        const k = permitidas.find(
          (p) => ctx.key.algo === p.type && igual(ctx.key.data, p.getPublicSSH()),
        );
        if (!k) return ctx.reject();
        if (ctx.signature && k.verify(ctx.blob!, ctx.signature, ctx.hashAlgo) !== true) {
          return ctx.reject();
        }
        return ctx.accept();
      }
      ctx.reject(['password', 'publickey']);
    });
    cliente.on('ready', () => {
      cliente.on('session', (aceptar) => {
        const sesion = aceptar();
        sesion.on('pty', (ok, _no, info) => {
          estado.ptys.push({ cols: info.cols, rows: info.rows, term: info.term });
          ok?.();
        });
        sesion.on('window-change', (ok, _no, info) => {
          estado.ventanas.push({ cols: info.cols, rows: info.rows });
          ok?.();
        });
        sesion.on('shell', (ok) => {
          const canal = ok();
          canal.write('hola desde el servidor\r\n$ ');
          canal.on('data', (d: Buffer) => {
            const t = d.toString('utf8');
            if (t === 'salir\r') {
              canal.write('adios\r\n');
              canal.exit(0);
              canal.end();
            } else canal.write(`eco:${t}`);
          });
        });
      });
    });
    cliente.on('close', () => estado.cierres++);
    cliente.on('error', () => undefined);
  });
  await new Promise<void>((r) => srv.listen(0, LOCAL, r));
  estado.puerto = (srv.address() as AddressInfo).port;
  estado.cerrar = () => new Promise((r) => srv.close(() => r()));
  return estado;
}

let ssh: ServidorSsh;
beforeAll(async () => {
  ssh = await servidorSsh();
});
afterAll(async () => {
  await ssh.cerrar();
});

const opcionesSsh = (o: Partial<Parameters<TerminalRemota['conectar']>[0]> = {}) => ({
  protocolo: 'ssh' as const,
  host: LOCAL,
  puerto: ssh.puerto,
  usuario: 'ana',
  auth: 'contrasena' as const,
  columnas: 100,
  filas: 30,
  ...o,
});

describe('terminal remota: SSH con un servidor de prueba local', () => {
  it('primera conexión: muestra la huella SHA256, espera la confirmación y la guarda (TOFU)', async () => {
    const b = banco();
    const { id } = await b.t.conectar(opcionesSsh(), { contrasena: 'clave secreta' });
    expect(id).toMatch(/^[a-f0-9]{32}$/);
    const pedido = await b.esperar((e) => e.id === id && e.fase === 'huella');
    expect(pedido.huella).toEqual({
      host: LOCAL,
      puerto: ssh.puerto,
      algoritmo: 'ssh-ed25519',
      huella: ssh.huella,
    });
    // Sin confirmar no se autentica nada.
    expect(b.estados.some((e) => e.fase === 'conectado')).toBe(false);
    expect(await new HuellasConocidas(b.rutaHuellas).listar()).toEqual([]);

    b.t.confirmarHuella(id, true);
    await b.esperar((e) => e.id === id && e.fase === 'conectado');
    await b.esperarTexto(id, 'hola desde el servidor');
    expect(ssh.ptys.at(-1)).toEqual({ cols: 100, rows: 30, term: 'xterm-256color' });

    b.t.escribir(id, 'ls');
    await b.esperarTexto(id, 'eco:ls');

    b.t.redimensionar(id, 120, 40);
    await expect
      .poll(() => ssh.ventanas.at(-1), { timeout: 5000 })
      .toEqual({ cols: 120, rows: 40 });

    const guardadas = await new HuellasConocidas(b.rutaHuellas).listar();
    expect(guardadas).toHaveLength(1);
    expect(guardadas[0]).toMatchObject({ host: LOCAL, puerto: ssh.puerto, huella: ssh.huella });

    // Segunda conexión: la huella ya es conocida e igual, no se pregunta.
    const otra = await b.t.conectar(opcionesSsh(), { contrasena: 'clave secreta' });
    await b.esperar((e) => e.id === otra.id && e.fase === 'conectado');
    expect(b.estados.some((e) => e.id === otra.id && e.fase === 'huella')).toBe(false);
    expect(JSON.stringify(b.estados)).not.toContain('clave secreta');
  });

  it('huella cambiada: BLOQUEA la conexión y solo sigue tras borrar la antigua de forma explícita', async () => {
    const b = banco();
    const falsa = 'SHA256:' + 'A'.repeat(43);
    await new HuellasConocidas(b.rutaHuellas).guardar({
      host: LOCAL,
      puerto: ssh.puerto,
      algoritmo: 'ssh-ed25519',
      huella: falsa,
    });
    const antes = ssh.cierres;
    const { id } = await b.t.conectar(opcionesSsh(), { contrasena: 'clave secreta' });
    const cierre = await b.esperar((e) => e.id === id && e.fase === 'cerrado');
    expect(cierre.error?.codigo).toBe('ssh.huella_cambiada');
    expect(cierre.huellaAnterior).toBe(falsa);
    expect(cierre.huella?.huella).toBe(ssh.huella);
    // Nunca llegó a autenticarse ni a abrir la terminal.
    expect(b.estados.some((e) => e.id === id && e.fase === 'autenticando')).toBe(false);
    expect(b.datos.get(id) ?? '').toBe('');
    await expect.poll(() => ssh.cierres, { timeout: 5000 }).toBeGreaterThan(antes);

    // Borrar la huella exige la confirmación explícita.
    await expect(b.t.olvidarHuella(LOCAL, ssh.puerto, undefined)).rejects.toMatchObject({
      codigo: 'terminal.confirmacion_requerida',
    });
    expect((await b.t.listarHuellas())[0]?.huella).toBe(falsa);
    expect(await b.t.olvidarHuella(LOCAL, ssh.puerto, true)).toBe(true);

    // Tras borrarla, la próxima conexión vuelve a pedir confirmación.
    const nueva = await b.t.conectar(opcionesSsh(), { contrasena: 'clave secreta' });
    await b.esperar((e) => e.id === nueva.id && e.fase === 'huella');
    b.t.confirmarHuella(nueva.id, true);
    await b.esperar((e) => e.id === nueva.id && e.fase === 'conectado');
  });

  it('huella rechazada: no se conecta ni se guarda nada', async () => {
    const b = banco();
    const { id } = await b.t.conectar(opcionesSsh(), { contrasena: 'clave secreta' });
    await b.esperar((e) => e.id === id && e.fase === 'huella');
    b.t.confirmarHuella(id, false);
    const cierre = await b.esperar((e) => e.id === id && e.fase === 'cerrado');
    expect(cierre.error?.codigo).toBe('ssh.huella_rechazada');
    expect(await b.t.listarHuellas()).toEqual([]);
  });

  it('sin respuesta a la huella dentro del plazo: se cierra sin aceptar', async () => {
    const b = banco({ plazoHuellaMs: 200 });
    const { id } = await b.t.conectar(opcionesSsh(), { contrasena: 'clave secreta' });
    const cierre = await b.esperar((e) => e.id === id && e.fase === 'cerrado');
    expect(cierre.error?.codigo).toBe('ssh.huella_rechazada');
  });

  it('contraseña incorrecta: ssh.autenticacion_fallo, sin la contraseña en el error', async () => {
    const b = banco();
    await new HuellasConocidas(b.rutaHuellas).guardar({
      host: LOCAL,
      puerto: ssh.puerto,
      algoritmo: 'ssh-ed25519',
      huella: ssh.huella,
    });
    const { id } = await b.t.conectar(opcionesSsh(), { contrasena: 'otra-clave-mala' });
    const cierre = await b.esperar((e) => e.id === id && e.fase === 'cerrado');
    expect(cierre.error?.codigo).toBe('ssh.autenticacion_fallo');
    expect(JSON.stringify(b.estados)).not.toContain('otra-clave-mala');
  });

  it('sin contraseña no intenta conectar', async () => {
    const b = banco();
    await expect(b.t.conectar(opcionesSsh(), {})).rejects.toMatchObject({
      codigo: 'ssh.contrasena_requerida',
    });
    expect(b.estados).toEqual([]);
  });

  it('clave privada con frase de paso: la pide, rechaza la incorrecta y conecta con la buena', async () => {
    const b = banco();
    await new HuellasConocidas(b.rutaHuellas).guardar({
      host: LOCAL,
      puerto: ssh.puerto,
      algoritmo: 'ssh-ed25519',
      huella: ssh.huella,
    });
    const ruta = path.join(carpeta, 'id_ed25519');
    await writeFile(ruta, claveCliente.private);
    const op = opcionesSsh({ auth: 'clave', rutaClave: ruta });
    await expect(b.t.conectar(op, {})).rejects.toMatchObject({ codigo: 'ssh.frase_requerida' });
    await expect(b.t.conectar(op, { frase: 'mala' })).rejects.toMatchObject({
      codigo: 'ssh.frase_incorrecta',
    });
    const { id } = await b.t.conectar(op, { frase: 'frase-correcta' });
    await b.esperar((e) => e.id === id && e.fase === 'conectado');
    await b.esperarTexto(id, 'hola desde el servidor');
    expect(JSON.stringify(b.estados)).not.toContain('frase-correcta');
  });

  it('clave privada sin frase, ruta relativa y archivo que no es una clave', async () => {
    const b = banco();
    await new HuellasConocidas(b.rutaHuellas).guardar({
      host: LOCAL,
      puerto: ssh.puerto,
      algoritmo: 'ssh-ed25519',
      huella: ssh.huella,
    });
    const ruta = path.join(carpeta, 'id_sin_frase');
    await writeFile(ruta, clienteSinFrase.private);
    const { id } = await b.t.conectar(opcionesSsh({ auth: 'clave', rutaClave: ruta }));
    await b.esperar((e) => e.id === id && e.fase === 'conectado');

    await expect(
      b.t.conectar(opcionesSsh({ auth: 'clave', rutaClave: 'id_rsa' })),
    ).rejects.toMatchObject({ codigo: 'ssh.clave_no_elegida' });
    const basura = path.join(carpeta, 'no-es-clave.txt');
    await writeFile(basura, 'hola');
    await expect(
      b.t.conectar(opcionesSsh({ auth: 'clave', rutaClave: basura })),
    ).rejects.toMatchObject({ codigo: 'ssh.clave_ilegible' });
    expect(() => comprobarClavePrivada(Buffer.from(clienteSinFrase.public))).toThrow();
  });

  it('agente SSH no disponible: error claro antes de tocar la red', async () => {
    const b = banco();
    await expect(b.t.conectar(opcionesSsh({ auth: 'agente' }))).rejects.toMatchObject({
      codigo: 'ssh.agente_no_disponible',
    });
  });

  it('cierre: el servidor cierra (salir) y la sesión queda cerrada; cerrar() y cerrarTodo() cortan', async () => {
    const b = banco();
    await new HuellasConocidas(b.rutaHuellas).guardar({
      host: LOCAL,
      puerto: ssh.puerto,
      algoritmo: 'ssh-ed25519',
      huella: ssh.huella,
    });
    const a = await b.t.conectar(opcionesSsh(), { contrasena: 'clave secreta' });
    await b.esperar((e) => e.id === a.id && e.fase === 'conectado');
    b.t.escribir(a.id, 'salir\r');
    const fin = await b.esperar((e) => e.id === a.id && e.fase === 'cerrado');
    expect(fin.error).toBeUndefined();
    await b.esperarTexto(a.id, 'adios');

    const antes = ssh.cierres;
    const c = await b.t.conectar(opcionesSsh(), { contrasena: 'clave secreta' });
    await b.esperar((e) => e.id === c.id && e.fase === 'conectado');
    b.t.cerrar(c.id);
    expect(() => b.t.escribir(c.id, 'x')).toThrow();
    await expect.poll(() => ssh.cierres, { timeout: 5000 }).toBeGreaterThan(antes);

    const d = await b.t.conectar(opcionesSsh(), { contrasena: 'clave secreta' });
    await b.esperar((e) => e.id === d.id && e.fase === 'conectado');
    b.t.cerrarTodo();
    expect(b.t.abiertas).toBe(0);
    await expect(b.t.conectar(opcionesSsh(), { contrasena: 'x' })).rejects.toBeTruthy();
  });

  it('servidor que no escucha: terminal.conexion_rechazada', async () => {
    const libre = crearTcp();
    await new Promise<void>((r) => libre.listen(0, LOCAL, r));
    const puerto = (libre.address() as AddressInfo).port;
    await new Promise((r) => libre.close(r));
    const b = banco();
    const { id } = await b.t.conectar(opcionesSsh({ puerto }), { contrasena: 'x' });
    const fin = await b.esperar((e) => e.id === id && e.fase === 'cerrado');
    expect(fin.error?.codigo).toBe('terminal.conexion_rechazada');
  });

  it('plazo de conexión: un servidor que acepta TCP pero no habla SSH', async () => {
    const mudo = crearTcp((s) => s.resume());
    await new Promise<void>((r) => mudo.listen(0, LOCAL, r));
    const b = banco({ plazoConexionMs: 300 });
    const { id } = await b.t.conectar(
      opcionesSsh({ puerto: (mudo.address() as AddressInfo).port }),
      { contrasena: 'x' },
    );
    const fin = await b.esperar((e) => e.id === id && e.fase === 'cerrado');
    expect(fin.error?.codigo).toBe('terminal.plazo');
    await new Promise((r) => mudo.close(r));
  });
});

describe('terminal remota: validación y topes', () => {
  it('host: nombre DNS, IPv4 o IPv6; nada de esquemas, rutas, usuarios ni puertos pegados', () => {
    expect(normalizarHost('Servidor.Ejemplo.com')).toBe('servidor.ejemplo.com');
    expect(normalizarHost('10.0.0.5')).toBe('10.0.0.5');
    expect(normalizarHost('[::1]')).toBe('::1');
    expect(normalizarHost('fe80::1')).toBe('fe80::1');
    for (const malo of [
      '',
      'ssh://host',
      'ana@host',
      'host:22',
      'host/ruta',
      '999.1.1.1',
      '-host',
      'a b',
      'x'.repeat(300),
      42,
    ]) {
      expect(normalizarHost(malo), String(malo)).toBeNull();
    }
  });

  it('puerto, usuario, tamaño y escritura acotados', async () => {
    const b = banco();
    await expect(
      b.t.conectar(opcionesSsh({ puerto: 0 }), { contrasena: 'x' }),
    ).rejects.toMatchObject({ codigo: 'terminal.puerto_invalido' });
    await expect(
      b.t.conectar(opcionesSsh({ puerto: 70000 }), { contrasena: 'x' }),
    ).rejects.toMatchObject({ codigo: 'terminal.puerto_invalido' });
    await expect(
      b.t.conectar(opcionesSsh({ host: 'mal host' }), { contrasena: 'x' }),
    ).rejects.toMatchObject({ codigo: 'terminal.host_invalido' });
    await expect(
      b.t.conectar(opcionesSsh({ usuario: 'ana; rm -rf' }), { contrasena: 'x' }),
    ).rejects.toMatchObject({ codigo: 'terminal.usuario_invalido' });
    expect(() => b.t.escribir('f'.repeat(32), 'x')).toThrow();
    expect(() => b.t.escribir('../../etc', 'x')).toThrow();
  });

  it('no más de 12 sesiones abiertas a la vez', async () => {
    const mudo = crearTcp((s) => s.resume());
    await new Promise<void>((r) => mudo.listen(0, LOCAL, r));
    const puerto = (mudo.address() as AddressInfo).port;
    const b = banco();
    for (let i = 0; i < 12; i++) {
      await b.t.conectar({ protocolo: 'telnet', host: LOCAL, puerto, columnas: 80, filas: 24 });
    }
    await expect(
      b.t.conectar({ protocolo: 'telnet', host: LOCAL, puerto, columnas: 80, filas: 24 }),
    ).rejects.toMatchObject({ codigo: 'terminal.demasiadas_sesiones', datos: { maximo: 12 } });
    b.t.cerrarTodo();
    await new Promise((r) => mudo.close(r));
  });

  it('hosts guardados: sin secretos, validados, y borrar exige confirmación', async () => {
    const b = banco();
    const h = await b.t.guardarHost({
      nombre: 'Producción',
      protocolo: 'ssh',
      host: 'Srv.Ejemplo.com',
      puerto: 2222,
      usuario: 'ana',
      auth: 'clave',
      rutaClave: path.join(carpeta, 'id_ed25519'),
      agente: 'openssh',
      recordarContrasena: false,
      keepalive: true,
    });
    expect(h.id).toMatch(/^[a-f0-9]{16}$/);
    expect(h.host).toBe('srv.ejemplo.com');
    expect(b.config().terminalRemota.hosts).toHaveLength(1);
    expect(JSON.stringify(b.config().terminalRemota)).not.toMatch(/contrasena"\s*:\s*"/);
    await expect(b.t.guardarHost({ ...h, id: null, host: 'http://x' })).rejects.toMatchObject({
      codigo: 'terminal.host_invalido',
    });
    await expect(b.t.borrarHost(h.id, false)).rejects.toMatchObject({
      codigo: 'terminal.confirmacion_requerida',
    });
    await b.t.borrarHost(h.id, true);
    expect(b.config().terminalRemota.hosts).toEqual([]);
  });

  it('el esquema de config descarta hosts rotos sin perder el resto de la configuración', () => {
    const c = ConfigSchema.parse({ terminalRemota: { hosts: [{ id: 'x' }] } });
    expect(c.terminalRemota.hosts).toEqual([]);
    expect(c.terminalRemota.servidorAsciinema).toBe('https://asciinema.org');
  });

  it('agente SSH por sistema (capa de plataforma)', () => {
    expect(rutaAgenteSsh('openssh', 'win32', {})).toBe('\\\\.\\pipe\\openssh-ssh-agent');
    expect(rutaAgenteSsh('pageant', 'win32', {})).toBe('pageant');
    expect(rutaAgenteSsh('openssh', 'linux', { SSH_AUTH_SOCK: '/tmp/agent.sock' })).toBe(
      '/tmp/agent.sock',
    );
    expect(rutaAgenteSsh('openssh', 'linux', {})).toBeNull();
    expect(rutaAgenteSsh('pageant', 'darwin', {})).toBeNull();
  });

  it('algoritmo de la clave del servidor', () => {
    const b = Buffer.alloc(4 + 11);
    b.writeUInt32BE(11, 0);
    b.write('ssh-ed25519', 4, 'latin1');
    expect(algoritmoDeClave(b)).toBe('ssh-ed25519');
    expect(algoritmoDeClave(Buffer.from([0, 0]))).toBe('desconocido');
  });
});

// ----------------------------------------------------------------------- Telnet

describe('terminal remota: Telnet', () => {
  it('negociación mínima: acepta ECHO y SGA, rechaza el resto y contesta una sola vez', () => {
    const n = new NegociadorTelnet(80, 24);
    const r = n.recibir(
      Buffer.from([
        IAC,
        WILL,
        OPC_ECHO,
        IAC,
        WILL,
        OPC_SGA,
        IAC,
        WILL,
        24,
        104,
        105,
        IAC,
        WILL,
        OPC_ECHO,
      ]),
    );
    expect([...r.respuesta]).toEqual([IAC, DO, OPC_ECHO, IAC, DO, OPC_SGA, IAC, DONT, 24]);
    expect(r.datos.toString()).toBe('hi');
    expect(n.ecoRemoto).toBe(true);
    // DO de algo desconocido → WONT; IAC IAC es un 0xFF de datos.
    const r2 = n.recibir(Buffer.from([IAC, DO, 39, IAC, IAC]));
    expect([...r2.respuesta]).toEqual([IAC, WONT, 39]);
    expect([...r2.datos]).toEqual([255]);
    // Una subnegociación que llega se descarta entera.
    const r3 = n.recibir(Buffer.from([IAC, SB, 24, 1, IAC, SE, 65]));
    expect(r3.datos.toString()).toBe('A');
    expect(r3.respuesta.length).toBe(0);
  });

  it('NAWS: al pedirlo se manda el tamaño y se vuelve a mandar al redimensionar', () => {
    const n = new NegociadorTelnet(80, 24);
    expect(n.redimensionar(100, 30).length).toBe(0);
    const r = n.recibir(Buffer.from([IAC, DO, OPC_NAWS]));
    expect([...r.respuesta]).toEqual([
      IAC,
      WILL,
      OPC_NAWS,
      IAC,
      SB,
      OPC_NAWS,
      0,
      100,
      0,
      30,
      IAC,
      SE,
    ]);
    expect([...n.redimensionar(255, 40)]).toEqual([IAC, SB, OPC_NAWS, 0, 255, 255, 0, 40, IAC, SE]);
  });

  it('salida: duplica 0xFF y manda el Intro como CR LF', () => {
    expect([...escaparSalida('a\r')]).toEqual([97, 13, 10]);
    expect([...escaparSalida('a\r\n')]).toEqual([97, 13, 10]);
    // ÿ en UTF-8 es C3 BF: el texto nunca lleva un 0xFF suelto que confundir con IAC.
    expect([...escaparSalida('\u00ff')]).toEqual([0xc3, 0xbf]);
  });

  it('con un servidor Telnet local: negocia, recibe el texto y manda lo escrito', async () => {
    const recibido: Buffer[] = [];
    const srv: ServidorTcp = crearTcp((s) => {
      s.write(Buffer.from([IAC, WILL, OPC_ECHO, IAC, DO, OPC_NAWS]));
      s.write('login: ');
      s.on('data', (d) => recibido.push(d));
    });
    await new Promise<void>((r) => srv.listen(0, LOCAL, r));
    const b = banco();
    const { id } = await b.t.conectar({
      protocolo: 'telnet',
      host: LOCAL,
      puerto: (srv.address() as AddressInfo).port,
      columnas: 90,
      filas: 20,
    });
    await b.esperar((e) => e.id === id && e.fase === 'conectado');
    await b.esperarTexto(id, 'login: ');
    b.t.escribir(id, 'root\r');
    await expect
      .poll(() => Buffer.concat(recibido), { timeout: 5000 })
      .toEqual(
        Buffer.from([
          IAC,
          DO,
          OPC_ECHO,
          IAC,
          WILL,
          OPC_NAWS,
          IAC,
          SB,
          OPC_NAWS,
          0,
          90,
          0,
          20,
          IAC,
          SE,
          ...Buffer.from('root\r\n'),
        ]),
      );
    b.t.cerrar(id);
    await new Promise((r) => srv.close(r));
  });
});

// ----------------------------------------------------------------------- asciicast

describe('grabación asciicast v2', () => {
  it('cabecera y eventos con tiempos relativos al inicio; la entrada no se graba por omisión', () => {
    let ahora = 1_000_000;
    const g = new GrabadorCast({
      columnas: 80,
      filas: 24,
      titulo: 'ana@srv',
      reloj: () => ahora,
      inicioUnix: 1700000000,
    });
    ahora += 1500;
    g.salida('hola\r\n');
    g.entrada('clave-secreta\r');
    ahora += 250.4;
    g.redimension(100, 30);
    ahora += 1000;
    g.salida('\u001b[32mverde\u001b[0m');
    const lineas = g
      .texto()
      .trimEnd()
      .split('\n')
      .map((l) => JSON.parse(l) as unknown);
    expect(lineas[0]).toEqual({
      version: 2,
      width: 80,
      height: 24,
      timestamp: 1700000000,
      title: 'ana@srv',
      env: { TERM: 'xterm-256color' },
    });
    expect(lineas.slice(1)).toEqual([
      [1.5, 'o', 'hola\r\n'],
      [1.7504, 'r', '100x30'],
      [2.7504, 'o', '\u001b[32mverde\u001b[0m'],
    ]);
    expect(g.texto()).not.toContain('clave-secreta');
    expect(g.eventos).toBe(3);
  });

  it('con entrada activada graba también las teclas (i)', () => {
    let ahora = 0;
    const g = new GrabadorCast({ columnas: 80, filas: 24, entrada: true, reloj: () => ahora });
    ahora = 10;
    g.entrada('ls\r');
    expect(g.texto()).toContain('[0.01,"i","ls\\r"]');
  });

  it('el tiempo nunca retrocede aunque el reloj salte hacia atrás', () => {
    let ahora = 5000;
    const g = new GrabadorCast({ columnas: 80, filas: 24, reloj: () => ahora });
    ahora = 7000;
    g.salida('a');
    ahora = 6000;
    g.salida('b');
    const ev = g
      .texto()
      .trimEnd()
      .split('\n')
      .slice(1)
      .map((l) => JSON.parse(l) as [number]);
    expect(ev.map((e) => e[0])).toEqual([2, 2]);
  });

  it('tope: al llenarse deja de grabar y lo grabado sigue siendo válido', () => {
    const g = new GrabadorCast({ columnas: 80, filas: 24, maxBytes: 300, reloj: () => 0 });
    for (let i = 0; i < 50; i++) g.salida('x'.repeat(20));
    expect(g.llena).toBe(true);
    expect(g.bytes).toBeLessThanOrEqual(300);
    const leido = leerCast(g.texto());
    expect(leido.eventos.length).toBe(g.eventos);
  });

  it('lee v2, v3 (intervalos) y v1; ignora entrada y marcadores', () => {
    const v2 = [
      JSON.stringify({ version: 2, width: 80, height: 24, title: 'demo' }),
      JSON.stringify([0.5, 'o', 'a']),
      JSON.stringify([0.7, 'i', 'tecla']),
      JSON.stringify([1.25, 'r', '90x30']),
      JSON.stringify([2, 'm', 'marca']),
      JSON.stringify([3, 'o', 'b']),
    ].join('\n');
    expect(leerCast(v2)).toEqual({
      version: 2,
      columnas: 80,
      filas: 24,
      titulo: 'demo',
      duracion: 3,
      eventos: [
        [0.5, 'o', 'a'],
        [1.25, 'r', '90x30'],
        [3, 'o', 'b'],
      ],
    });
    const v3 = [
      JSON.stringify({ version: 3, term: { cols: 100, rows: 40 } }),
      '# comentario',
      JSON.stringify([0.5, 'o', 'a']),
      JSON.stringify([1, 'o', 'b']),
      '',
      JSON.stringify([0.25, 'x', '0']),
    ].join('\n');
    const l3 = leerCast(v3);
    expect(l3.columnas).toBe(100);
    expect(l3.eventos).toEqual([
      [0.5, 'o', 'a'],
      [1.5, 'o', 'b'],
    ]);
    expect(l3.duracion).toBe(1.75);
    const v1 = JSON.stringify({
      version: 1,
      width: 40,
      height: 10,
      stdout: [
        [0.5, 'x'],
        [1, 'y'],
      ],
    });
    expect(leerCast(v1).eventos).toEqual([
      [0.5, 'o', 'x'],
      [1.5, 'o', 'y'],
    ]);
  });

  it('rechaza lo que no es asciicast y lo que pasa del tope', () => {
    for (const malo of [
      'hola',
      '[1,2]',
      JSON.stringify({ version: 4, width: 1, height: 1 }),
      JSON.stringify({ version: 2, width: 0, height: 1 }),
      JSON.stringify({ version: 2, width: 80, height: 24 }) + '\n[-1,"o","x"]',
      JSON.stringify({ version: 2, width: 80, height: 24 }) + '\n{"a":1}',
    ]) {
      expect(() => leerCast(malo), malo).toThrow(
        expect.objectContaining({ codigo: 'cast.invalido' }),
      );
    }
    expect(() => leerCast('x'.repeat(2000), 1000)).toThrow(
      expect.objectContaining({ codigo: 'cast.demasiado_grande' }),
    );
  });

  it('revisión antes de subir: cuenta posibles secretos visibles y avisa de teclas grabadas', () => {
    const cast = [
      JSON.stringify({ version: 2, width: 80, height: 24 }),
      JSON.stringify([0.1, 'o', 'export DB_PASSWORD=hunter2\r\n']),
      JSON.stringify([0.2, 'o', '\u001b[31mghp_abcdefghijklmnop0123\u001b[0m\r\n']),
      JSON.stringify([0.3, 'i', 'x']),
    ].join('\n');
    const r = revisarCast(cast);
    expect(r.secretos).toBeGreaterThanOrEqual(2);
    expect(r.conEntrada).toBe(true);
    const limpio = revisarCast(
      [
        JSON.stringify({ version: 2, width: 80, height: 24 }),
        JSON.stringify([0.1, 'o', 'ls\r\n']),
      ].join('\n'),
    );
    expect(limpio).toMatchObject({ secretos: 0, conEntrada: false });
    expect(sinAnsi('\u001b[1;31mrojo\u001b[0m\u001b]0;título\u0007')).toBe('rojo');
  });

  it('graba una sesión real y la guarda en un archivo NUEVO sin pisar ninguno', async () => {
    const b = banco();
    await new HuellasConocidas(b.rutaHuellas).guardar({
      host: LOCAL,
      puerto: ssh.puerto,
      algoritmo: 'ssh-ed25519',
      huella: ssh.huella,
    });
    const { id } = await b.t.conectar(opcionesSsh(), { contrasena: 'clave secreta' });
    await b.esperar((e) => e.id === id && e.fase === 'conectado');
    await b.esperarTexto(id, '$ ');
    expect(() => b.t.detenerGrabacion(id)).toThrow(
      expect.objectContaining({ codigo: 'cast.sin_grabacion' }),
    );
    b.t.iniciarGrabacion(id);
    await b.esperar((e) => e.id === id && e.grabando);
    expect(() => b.t.iniciarGrabacion(id)).toThrow(
      expect.objectContaining({ codigo: 'cast.ya_grabando' }),
    );
    b.t.escribir(id, 'pwd');
    await b.esperarTexto(id, 'eco:pwd');
    b.t.redimensionar(id, 90, 25);
    const r = b.t.detenerGrabacion(id);
    expect(r).toMatchObject({ conEntrada: false, llena: false });
    expect(r.eventos).toBeGreaterThanOrEqual(2);

    const destino = path.join(carpeta, 'sesion.cast');
    await writeFile(destino, 'ya existía');
    const { ruta } = await b.t.guardarGrabacion(id, destino);
    expect(ruta).toBe(path.join(carpeta, 'sesion (1).cast'));
    expect(await readFile(destino, 'utf8')).toBe('ya existía');
    const leido = await b.t.abrirCast(ruta);
    expect(leido.columnas).toBe(100);
    expect(leido.eventos.some((e) => e[1] === 'o' && e[2].includes('eco:pwd'))).toBe(true);
    expect(leido.eventos.some((e) => e[1] === 'r' && e[2] === '90x25')).toBe(true);
    expect(await readFile(ruta, 'utf8')).not.toContain('"i"');
    await expect(b.t.guardarGrabacion(id, destino)).rejects.toMatchObject({
      codigo: 'cast.sin_grabacion',
    });
  });
});

// ----------------------------------------------------------------------- asciinema

describe('subir a asciinema (servidor HTTP simulado local)', () => {
  interface Pedido {
    metodo: string;
    ruta: string;
    cabeceras: IncomingMessage['headers'];
    cuerpo: string;
  }
  let respuesta: { estado: number; cuerpo: unknown } = { estado: 201, cuerpo: {} };
  const pedidos: Pedido[] = [];
  let base = '';
  const srv = crearHttp((req, res) => {
    const trozos: Buffer[] = [];
    req.on('data', (d: Buffer) => trozos.push(d));
    req.on('end', () => {
      pedidos.push({
        metodo: req.method ?? '',
        ruta: req.url ?? '',
        cabeceras: req.headers,
        cuerpo: Buffer.concat(trozos).toString('utf8'),
      });
      res.writeHead(respuesta.estado, { 'content-type': 'application/json' });
      res.end(JSON.stringify(respuesta.cuerpo));
    });
  });
  beforeAll(async () => {
    await new Promise<void>((r) => srv.listen(0, LOCAL, r));
    base = `http://${LOCAL}:${(srv.address() as AddressInfo).port}`;
  });
  afterAll(async () => {
    await new Promise((r) => srv.close(r));
  });

  const ID = '0f0e0d0c-0b0a-4909-8807-060504030201';
  async function cast(): Promise<string> {
    const ruta = path.join(carpeta, `subir-${pedidos.length}-${Math.random()}.cast`);
    await writeFile(
      ruta,
      [
        JSON.stringify({ version: 2, width: 80, height: 24 }),
        JSON.stringify([0.1, 'o', 'hola']),
      ].join('\n'),
    );
    return ruta;
  }

  it('POST /api/v1/recordings con multipart, Basic con el install-id y la visibilidad', async () => {
    respuesta = { estado: 201, cuerpo: { url: `${base}/a/abc123`, visibility: 'unlisted' } };
    const b = banco();
    const r = await b.t.subirAsciinema(
      await cast(),
      { titulo: 'Demo de WolfCore', visibilidad: 'unlisted', servidor: base },
      ID,
      true,
      '1.2.3',
    );
    expect(r.url).toBe(`${base}/a/abc123`);
    const p = pedidos.at(-1)!;
    expect(p.metodo).toBe('POST');
    expect(p.ruta).toBe('/api/v1/recordings');
    expect(p.cabeceras['authorization']).toBe('Basic ' + Buffer.from(`:${ID}`).toString('base64'));
    expect(p.cabeceras['accept']).toBe('application/json');
    expect(p.cabeceras['user-agent']).toBe('WolfCoreDev/1.2.3');
    expect(p.cabeceras['content-type']).toMatch(/^multipart\/form-data; boundary=/);
    expect(p.cuerpo).toMatch(/name="file"; filename="subir-[^"]+\.cast"/);
    expect(p.cuerpo).toContain('name="title"\r\n\r\nDemo de WolfCore');
    expect(p.cuerpo).toContain('name="visibility"\r\n\r\nunlisted');
    expect(p.ruta).not.toContain(ID);
  });

  it('nunca sube sin confirmar, ni a un servidor http remoto, ni un archivo que no es .cast', async () => {
    const b = banco();
    const n = pedidos.length;
    await expect(
      b.t.subirAsciinema(await cast(), { servidor: base }, ID, undefined),
    ).rejects.toMatchObject({
      codigo: 'terminal.confirmacion_requerida',
    });
    await expect(
      b.t.subirAsciinema(await cast(), { servidor: 'http://ejemplo.com' }, ID, true),
    ).rejects.toMatchObject({ codigo: 'asciinema.servidor_invalido' });
    const malo = path.join(carpeta, 'no.cast');
    await writeFile(malo, 'no es un cast');
    await expect(b.t.subirAsciinema(malo, { servidor: base }, ID, true)).rejects.toMatchObject({
      codigo: 'cast.invalido',
    });
    expect(pedidos.length).toBe(n);
  });

  it('errores del servidor a códigos del catálogo, sin el install-id', async () => {
    const b = banco();
    const casos: [number, unknown, string][] = [
      [401, { type: 'unauthenticated', message: 'x' }, 'asciinema.no_autorizado'],
      [401, { type: 'account_required' }, 'asciinema.cuenta_requerida'],
      [403, { type: 'upload_limit_reached' }, 'asciinema.cuenta_requerida'],
      [413, {}, 'asciinema.demasiado_grande'],
      [422, { type: 'validation_failed' }, 'asciinema.rechazado'],
      [500, {}, 'asciinema.fallo'],
      [201, { url: 'https://otro-sitio.example/a/1' }, 'asciinema.respuesta_invalida'],
      [201, { nada: true }, 'asciinema.respuesta_invalida'],
    ];
    for (const [estado, cuerpo, codigo] of casos) {
      respuesta = { estado, cuerpo };
      const e = await b.t
        .subirAsciinema(await cast(), { servidor: base }, ID, true)
        .catch((x: unknown) => x);
      expect(e, `${estado}`).toMatchObject({ codigo });
      expect(JSON.stringify(e) + String((e as Error).message)).not.toContain(ID);
    }
  });

  it('servidor caído: asciinema.red', async () => {
    const libre = crearTcp();
    await new Promise<void>((r) => libre.listen(0, LOCAL, r));
    const puerto = (libre.address() as AddressInfo).port;
    await new Promise((r) => libre.close(r));
    const b = banco();
    await expect(
      b.t.subirAsciinema(await cast(), { servidor: `http://${LOCAL}:${puerto}` }, ID, true),
    ).rejects.toMatchObject({ codigo: 'asciinema.red' });
  });

  it('servidores admitidos y URL para vincular la cuenta', () => {
    expect(servidorAsciinemaValido('https://asciinema.org')).toBe('https://asciinema.org');
    expect(servidorAsciinemaValido('https://cast.mi-empresa.com/')).toBe(
      'https://cast.mi-empresa.com',
    );
    expect(servidorAsciinemaValido('http://127.0.0.1:4000')).toBe('http://127.0.0.1:4000');
    for (const malo of [
      'http://asciinema.org',
      'https://u:p@asciinema.org',
      'https://asciinema.org/ruta',
      'https://asciinema.org/?x=1',
      'ftp://asciinema.org',
      'nada',
    ]) {
      expect(servidorAsciinemaValido(malo), malo).toBeNull();
    }
    expect(urlVincular('https://asciinema.org', ID)).toBe(`https://asciinema.org/connect/${ID}`);
    expect(() => urlVincular('https://asciinema.org', 'mal id!')).toThrow();
  });
});

describe('importar sesiones de PuTTY (salida de reg query)', () => {
  it('solo SSH y Telnet con host válido; nombre decodificado; puerto y usuario', () => {
    const salida = [
      'HKEY_CURRENT_USER\\Software\\SimonTatham\\PuTTY\\Sessions\\Default%20Settings',
      '    HostName    REG_SZ    ',
      '    Protocol    REG_SZ    ssh',
      '',
      'HKEY_CURRENT_USER\\Software\\SimonTatham\\PuTTY\\Sessions\\Mi%20servidor',
      '    HostName    REG_SZ    srv.ejemplo.com',
      '    PortNumber    REG_DWORD    0x8ae',
      '    Protocol    REG_SZ    ssh',
      '    UserName    REG_SZ    ana',
      '    PublicKeyFile    REG_SZ    C:\\claves\\ana.ppk',
      '',
      'HKEY_CURRENT_USER\\Software\\SimonTatham\\PuTTY\\Sessions\\router',
      '    HostName    REG_SZ    192.168.1.1',
      '    PortNumber    REG_DWORD    0x17',
      '    Protocol    REG_SZ    telnet',
      '',
      'HKEY_CURRENT_USER\\Software\\SimonTatham\\PuTTY\\Sessions\\serie',
      '    HostName    REG_SZ    COM1',
      '    Protocol    REG_SZ    serial',
      '',
      'HKEY_CURRENT_USER\\Software\\SimonTatham\\PuTTY\\Sessions\\rara',
      '    HostName    REG_SZ    ana@host;rm',
      '    Protocol    REG_SZ    ssh',
    ].join('\r\n');
    expect(sesionesDePutty(salida)).toEqual([
      {
        nombre: 'Mi servidor',
        protocolo: 'ssh',
        host: 'srv.ejemplo.com',
        puerto: 2222,
        usuario: 'ana',
        rutaClave: 'C:\\claves\\ana.ppk',
      },
      {
        nombre: 'router',
        protocolo: 'telnet',
        host: '192.168.1.1',
        puerto: 23,
        usuario: null,
        rutaClave: null,
      },
    ]);
    expect(sesionesDePutty('')).toEqual([]);
  });

  it('el servicio usa la capa de plataforma y tolera que falle', async () => {
    const b = banco({ sesionesPutty: () => Promise.reject(new Error('sin registro')) });
    expect(await b.t.sesionesPutty()).toEqual([]);
  });
});

describe('known_hosts propio', () => {
  it('un archivo roto se aparta (no se trata como «todo vale») y no pisa una huella distinta', async () => {
    const ruta = path.join(carpeta, 'huellas-rotas.json');
    await writeFile(ruta, '{roto');
    const h = new HuellasConocidas(ruta);
    expect(await h.listar()).toEqual([]);
    const base = { host: 'Srv', puerto: 22, algoritmo: 'ssh-ed25519' };
    await h.guardar({ ...base, huella: 'SHA256:' + 'B'.repeat(43) });
    expect((await h.buscar('srv', 22))?.huella).toBe('SHA256:' + 'B'.repeat(43));
    await expect(h.guardar({ ...base, huella: 'SHA256:' + 'C'.repeat(43) })).rejects.toThrow();
    expect(await h.borrar('srv', 22)).toBe(true);
    expect(await h.borrar('srv', 22)).toBe(false);
  });
});

// ----------------------------------------------------------------------- revisión de seguridad

describe('revisión de seguridad de la terminal remota', () => {
  const huellaConocida = async (b: Banco): Promise<void> =>
    new HuellasConocidas(b.rutaHuellas).guardar({
      host: LOCAL,
      puerto: ssh.puerto,
      algoritmo: 'ssh-ed25519',
      huella: ssh.huella,
    });
  const hostBase = {
    nombre: 'Producción',
    protocolo: 'ssh' as const,
    host: 'srv.ejemplo.com',
    puerto: 22,
    usuario: 'ana',
    auth: 'contrasena' as const,
    rutaClave: null,
    agente: 'openssh' as const,
    keepalive: true,
  };

  it('cambiar servidor, puerto, usuario o método de un host invalida «recordar contraseña»', async () => {
    const b = banco();
    const h = await b.t.guardarHost({ ...hostBase, recordarContrasena: true });
    // Nuevo: nunca nace recordado (lo decide el proceso principal tras autenticarse).
    expect(h.recordarContrasena).toBe(false);
    const r = await b.t.guardarHost({ ...h, recordarContrasena: true });
    expect(r.recordarContrasena).toBe(true);
    const mismo = await b.t.guardarHost({ ...r, nombre: 'Otro nombre' });
    expect(mismo.recordarContrasena).toBe(true);
    for (const cambio of [
      { host: 'otro.ejemplo.com' },
      { puerto: 2222 },
      { usuario: 'root' },
      { auth: 'agente' as const },
    ]) {
      await b.t.guardarHost({ ...r, recordarContrasena: true });
      const x = await b.t.guardarHost({ ...r, ...cambio, recordarContrasena: true });
      expect(x.recordarContrasena, JSON.stringify(cambio)).toBe(false);
      await b.t.guardarHost({ ...r, recordarContrasena: true });
    }
  });

  it('la clave privada no puede ser una ruta UNC ni de dispositivo (ni se lee)', async () => {
    const b = banco();
    for (const ruta of [
      '\\\\servidor\\recurso\\id_rsa',
      '\\\\?\\C:\\claves\\id_rsa',
      '\\\\.\\pipe\\algo',
      '//servidor/recurso/id_rsa',
    ]) {
      await expect(
        b.t.conectar(opcionesSsh({ auth: 'clave', rutaClave: ruta })),
        ruta,
      ).rejects.toMatchObject({ codigo: 'ssh.clave_no_elegida' });
      await expect(
        b.t.guardarHost({ ...hostBase, auth: 'clave', rutaClave: ruta, recordarContrasena: false }),
      ).rejects.toMatchObject({ codigo: 'ssh.clave_no_elegida' });
    }
    // Un archivo grande no se lee entero: mismo error que cualquier otra clave inválida.
    const grande = path.join(carpeta, 'clave-grande');
    await writeFile(grande, Buffer.alloc(200 * 1024, 65));
    await expect(
      b.t.conectar(opcionesSsh({ auth: 'clave', rutaClave: grande })),
    ).rejects.toMatchObject({ codigo: 'ssh.clave_ilegible' });
    await expect(
      b.t.conectar(opcionesSsh({ auth: 'clave', rutaClave: path.join(carpeta, 'no-existe') })),
    ).rejects.toMatchObject({ codigo: 'ssh.clave_ilegible' });
  });

  it('esperarConexion: true al autenticarse y false si falla', async () => {
    const b = banco();
    await huellaConocida(b);
    const bien = await b.t.conectar(opcionesSsh(), { contrasena: 'clave secreta' });
    expect(await b.t.esperarConexion(bien.id)).toBe(true);
    const mal = await b.t.conectar(opcionesSsh(), { contrasena: 'mala' });
    expect(await b.t.esperarConexion(mal.id)).toBe(false);
  });

  it('cerrarSesiones (recarga de la ventana) corta todo pero deja abrir sesiones nuevas', async () => {
    const b = banco();
    await huellaConocida(b);
    const antes = ssh.cierres;
    const a = await b.t.conectar(opcionesSsh(), { contrasena: 'clave secreta' });
    await b.esperar((e) => e.id === a.id && e.fase === 'conectado');
    b.t.cerrarSesiones();
    expect(b.t.abiertas).toBe(0);
    expect(() => b.t.escribir(a.id, 'x')).toThrow();
    await expect.poll(() => ssh.cierres, { timeout: 5000 }).toBeGreaterThan(antes);
    const otra = await b.t.conectar(opcionesSsh(), { contrasena: 'clave secreta' });
    expect(await b.t.esperarConexion(otra.id)).toBe(true);
  });

  it('teclado interactivo: la contraseña solo responde a UNA pregunta sin eco', async () => {
    const b = banco();
    await huellaConocida(b);
    const uno = await b.t.conectar(opcionesSsh({ usuario: 'kbd1' }), {
      contrasena: 'clave secreta',
    });
    expect(await b.t.esperarConexion(uno.id)).toBe(true);
    const n = ssh.respuestasTeclado.length;
    const dos = await b.t.conectar(opcionesSsh({ usuario: 'kbd2' }), {
      contrasena: 'clave secreta',
    });
    expect(await b.t.esperarConexion(dos.id)).toBe(false);
    const nuevas = ssh.respuestasTeclado.slice(n).flat();
    expect(nuevas).not.toContain('clave secreta');
  });

  it('las sesiones cerradas se podan (como mucho 12) y liberan su grabación', async () => {
    const libre = crearTcp();
    await new Promise<void>((r) => libre.listen(0, LOCAL, r));
    const puerto = (libre.address() as AddressInfo).port;
    await new Promise((r) => libre.close(r));
    const b = banco();
    const ids: string[] = [];
    for (let i = 0; i < 15; i++) {
      const { id } = await b.t.conectar({
        protocolo: 'telnet',
        host: LOCAL,
        puerto,
        columnas: 80,
        filas: 24,
      });
      ids.push(id);
      await b.esperar((e) => e.id === id && e.fase === 'cerrado');
    }
    expect(() => b.t.descartarGrabacion(ids[0]!)).toThrow(
      expect.objectContaining({ codigo: 'terminal.sesion_no_existe' }),
    );
    expect(() => b.t.descartarGrabacion(ids[2]!)).toThrow();
    expect(() => b.t.descartarGrabacion(ids[3]!)).not.toThrow();
    expect(() => b.t.descartarGrabacion(ids[14]!)).not.toThrow();
  });

  it('Telnet: no repite DONT/WONT de una opción ya rechazada (RFC 1143)', () => {
    const n = new NegociadorTelnet(80, 24);
    const r1 = n.recibir(Buffer.from([IAC, WILL, 24, IAC, WILL, 24, IAC, DO, 39, IAC, DO, 39]));
    expect([...r1.respuesta]).toEqual([IAC, DONT, 24, IAC, WONT, 39]);
    const r2 = n.recibir(Buffer.from([IAC, WILL, 24, IAC, DO, 39]));
    expect(r2.respuesta.length).toBe(0);
  });

  it('contrapresión: una salida grande llega entera (la fuente se pausa y se reanuda)', async () => {
    const MB = 'x'.repeat(1024 * 1024);
    const srv = crearTcp((s) => s.end(MB + 'FIN'));
    await new Promise<void>((r) => srv.listen(0, LOCAL, r));
    const b = banco();
    const { id } = await b.t.conectar({
      protocolo: 'telnet',
      host: LOCAL,
      puerto: (srv.address() as AddressInfo).port,
      columnas: 80,
      filas: 24,
    });
    await b.esperarTexto(id, 'FIN', 15_000);
    expect(b.datos.get(id)!.length).toBe(MB.length + 3);
    await new Promise((r) => srv.close(r));
  });

  it('asciinema: nada de IP privadas ni del equipo (salvo http://127.0.0.1) e install-id por servidor', async () => {
    for (const malo of [
      'https://127.0.0.1',
      'https://10.1.2.3',
      'https://192.168.1.20',
      'https://172.20.0.1',
      'https://169.254.1.1',
      'https://[::1]',
      'https://[fd00::1]',
      'http://localhost:4000',
      'https://localhost',
      'https://servidor.local',
      'http://10.0.0.1',
    ]) {
      expect(servidorAsciinemaValido(malo), malo).toBeNull();
    }
    expect(servidorAsciinemaValido('http://127.0.0.1:4000')).toBe('http://127.0.0.1:4000');
    expect(servidorAsciinemaValido('https://cast.ejemplo.com')).toBe('https://cast.ejemplo.com');
    const a = idSecretoAsciinema('https://asciinema.org');
    expect(a).toMatch(/^asciinema:[a-f0-9]{16}$/);
    expect(idSecretoAsciinema('https://asciinema.org/')).toBe(a);
    expect(idSecretoAsciinema('https://cast.ejemplo.com')).not.toBe(a);
  });

  it('asciinema: una respuesta enorme se corta a 64 KB sin leerla entera', async () => {
    const enorme = 'x'.repeat(5 * 1024 * 1024);
    const r = new Response(enorme);
    expect(await leerAcotado(r, 64 * 1024)).toBeNull();
    expect(await leerAcotado(new Response('{"url":"x"}'), 64 * 1024)).toBe('{"url":"x"}');
  });
});
