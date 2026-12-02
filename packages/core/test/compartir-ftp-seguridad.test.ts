import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { rm } from 'node:fs/promises';
import net from 'node:net';
import path from 'node:path';
import { Readable } from 'node:stream';
import { Client } from 'basic-ftp';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Compartir } from '../src/compartir/compartir';
import {
  BLOQUEO_IP_MS,
  CompartirFtp,
  MAX_FALLOS_POR_IP,
  MAX_TRAMOS_RUTA,
  type DepsCompartirFtp,
  type EstadoCompartirFtp,
} from '../src/compartir/ftpLocal';
import type { AccesoCompartido } from '../src/compartir/servidor';
import {
  cortarDatos,
  crearServidorFtp,
  ipNormal,
  MAX_CONEXIONES_FTP,
  MAX_CONEXIONES_POR_IP,
  PLAZO_AUTENTICAR_MS,
  type ServidorBase,
} from '../src/ftp/servidorFtp';

/**
 * Revisión de seguridad del FTP de Compartir (ronda usuario, sobre ede25eac): topes de conexiones,
 * plazo para entrar, canal pasivo endurecido, cortes al parar o cambiar de red, bloqueo por IP con
 * retardo, metadatos sin abrir el archivo, tramos de ruta seguros y órdenes peligrosas. Todo en
 * 127.0.0.1 con clientes de verdad (basic-ftp o un socket crudo); nunca la red real.
 */
const DIR_PRUEBAS = path.resolve(__dirname, '..');
let base: string;
let inicio: string;
let compartido: string;
let fuera: string;
let estados: EstadoCompartirFtp[];
let accesos: AccesoCompartido[];
let reloj: number;
let plazos: Array<{ fn: () => void; ms: number; cancelado: boolean }>;
let ip: string | null;
let ftp: CompartirFtp;
let puertos: number[];
const clientes: Client[] = [];
const crudos: net.Socket[] = [];

function depsDe(extra: Partial<DepsCompartirFtp> = {}): DepsCompartirFtp {
  const compartir = new Compartir({
    tunel: async () => {
      throw new Error('sin túnel en esta prueba');
    },
    carpetasPropias: () => [path.join(base, 'datos-wolfcore')],
    carpetaInicio: () => inicio,
    carpetasSistema: () => [path.join(base, 'Windows')],
    carpetasPerfil: () => [],
    sitios: async () => [],
    alEstado: () => undefined,
    alAcceso: () => undefined,
  });
  return {
    validar: (r) => compartir.validar(r),
    noEsDeSitio: (r) => compartir.noEsDeSitio(r),
    ipLocal: () => ip,
    puertosReservados: async () => ({ puerto: puertos[0]!, pasivos: [30000, 30100] }),
    alEstado: (e) => estados.push(e),
    alAcceso: (a) => accesos.push(a),
    marcarRecibido: async () => true,
    ahora: () => reloj,
    programar: (fn, ms) => {
      const p = { fn, ms, cancelado: false };
      plazos.push(p);
      return () => {
        p.cancelado = true;
      };
    },
    puertos,
    espacioLibre: async () => ({ libre: 500 * 1024 ** 3, total: 1000 * 1024 ** 3 }),
    retardoFalloMs: 0,
    ...extra,
  };
}

beforeEach(() => {
  base = realpathSync.native(mkdtempSync(path.join(DIR_PRUEBAS, '.tmp-ftp-seg-')));
  inicio = path.join(base, 'usuario');
  compartido = path.join(inicio, 'Compartida');
  fuera = path.join(inicio, 'Privada');
  for (const d of [compartido, path.join(compartido, 'sub'), fuera]) {
    mkdirSync(d, { recursive: true });
  }
  writeFileSync(path.join(compartido, 'a.txt'), 'contenido de a');
  writeFileSync(path.join(compartido, 'sub', 'b.txt'), 'contenido de b');
  writeFileSync(path.join(compartido, '.env'), 'DB_PASSWORD=secreta');
  writeFileSync(path.join(fuera, 'privado.txt'), 'no se comparte');
  estados = [];
  accesos = [];
  plazos = [];
  reloj = 1_000_000;
  ip = '127.0.0.1';
  const p = 47000 + Math.floor(Math.random() * 1500) * 4;
  puertos = [p, p + 1, p + 2, p + 3];
  ftp = new CompartirFtp(depsDe());
});

afterEach(async () => {
  for (const c of clientes.splice(0)) c.close();
  for (const s of crudos.splice(0)) s.destroy();
  await ftp.cerrar();
  await rm(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

const iniciar = (extra: Partial<Parameters<CompartirFtp['iniciar']>[0]> = {}) =>
  ftp.iniciar({ ruta: compartido, duracionMin: 60, confirmado: true, ...extra });

async function conectar(e: EstadoCompartirFtp, clave = e.clave!): Promise<Client> {
  const c = new Client(10_000);
  clientes.push(c);
  try {
    await c.access({ host: '127.0.0.1', port: e.puerto!, user: e.usuario!, password: clave });
  } catch (error) {
    // Un intento fallido cierra su conexión (si no, cuenta para el tope por IP).
    c.close();
    throw error;
  }
  return c;
}

/** Cliente FTP crudo: cada orden devuelve la respuesta completa (con su código). */
class Crudo {
  private buffer = '';
  private esperas: Array<(l: string) => void> = [];
  readonly cerrado: Promise<void>;
  constructor(readonly s: net.Socket) {
    crudos.push(s);
    s.setEncoding('utf8');
    s.on('data', (d: string) => {
      this.buffer += d;
      for (;;) {
        const m = /^(\d{3}) .*\r?\n/m.exec(this.buffer);
        if (!m) break;
        const fin = m.index + m[0].length;
        const linea = this.buffer.slice(0, fin);
        this.buffer = this.buffer.slice(fin);
        this.esperas.shift()?.(linea.trim());
      }
    });
    s.on('error', () => undefined);
    this.cerrado = new Promise((r) => s.once('close', () => r()));
  }
  static async abrir(puerto: number, localAddress?: string): Promise<Crudo> {
    const s = net.connect({
      host: '127.0.0.1',
      port: puerto,
      ...(localAddress ? { localAddress } : {}),
    });
    const c = new Crudo(s);
    await new Promise<void>((ok, mal) => {
      s.once('connect', () => ok());
      s.once('error', mal);
    });
    return c;
  }
  siguiente(): Promise<string> {
    return new Promise((r) => this.esperas.push(r));
  }
  async orden(texto: string): Promise<string> {
    const p = this.siguiente();
    this.s.write(`${texto}\r\n`);
    return p;
  }
  /**
   * Una orden que usa el canal de datos: PASV, se abre el canal y se manda la orden. Devuelve la
   * respuesta final (226, o el error que dé el servidor).
   */
  async conDatos(texto: string, enviar?: string): Promise<string> {
    const r = await this.orden('PASV');
    expect(r).toMatch(/^227/);
    const datos = net.connect({ host: '127.0.0.1', port: puertoPasv(r) });
    datos.on('error', () => undefined);
    datos.resume();
    await new Promise<void>((ok) => datos.once('connect', () => ok()));
    const primera = await this.orden(texto);
    if (!/^1\d\d/.test(primera)) {
      datos.destroy();
      return primera;
    }
    if (enviar !== undefined) datos.end(enviar);
    const fin = await this.siguiente();
    datos.destroy();
    return fin;
  }
  async entrar(e: EstadoCompartirFtp): Promise<void> {
    expect(await this.orden(`USER ${e.usuario}`)).toMatch(/^331/);
    expect(await this.orden(`PASS ${e.clave}`)).toMatch(/^230/);
  }
}

async function crudo(e: EstadoCompartirFtp): Promise<Crudo> {
  const c = await Crudo.abrir(e.puerto!);
  expect(await c.siguiente()).toMatch(/^220/);
  return c;
}

const puertoPasv = (r: string): number => {
  const n = /\((\d+),(\d+),(\d+),(\d+),(\d+),(\d+)\)/.exec(r)!;
  return Number(n[5]) * 256 + Number(n[6]);
};

describe('M1: topes de conexiones y plazo para entrar (común con el FTP de los sitios)', () => {
  it('el net.Server interno admite 32 conexiones; 8 por IP y 30 s para entrar por omisión', async () => {
    expect([MAX_CONEXIONES_FTP, MAX_CONEXIONES_POR_IP, PLAZO_AUTENTICAR_MS]).toEqual([
      32, 8, 30_000,
    ]);
    const s = crearServidorFtp({
      host: '127.0.0.1',
      puerto: puertos[3]!,
      pasivos: [30000, 30001],
      autenticar: async () => {
        throw new Error('no');
      },
    });
    expect((s as unknown as { server: net.Server }).server.maxConnections).toBe(32);
    // Sin la opción `timeout` de ftp-srv (cortaría las transferencias largas).
    expect((s as unknown as { options: { timeout: number } }).options.timeout).toBe(0);
    await s.close();
    expect(ipNormal('::ffff:192.168.1.5')).toBe('192.168.1.5');
    expect(ipNormal('::1')).toBe('::1');
  });

  it('más conexiones que el tope por IP se cortan al llegar (421)', async () => {
    ftp = new CompartirFtp(depsDe({ limites: { maxPorIp: 2 } }));
    const e = await iniciar();
    const a = await crudo(e);
    const b = await crudo(e);
    const c = await Crudo.abrir(e.puerto!);
    expect(await c.siguiente()).toMatch(/^(220|421)/);
    await c.cerrado;
    // Las dos primeras siguen vivas y entran.
    await a.entrar(e);
    await b.entrar(e);
    // Al cerrar una, la IP vuelve a tener sitio.
    a.s.destroy();
    await a.cerrado;
    await new Promise((r) => setTimeout(r, 50));
    const d = await crudo(e);
    await d.entrar(e);
  });

  it('una conexión que no entra en el plazo se corta; una que entró sigue', async () => {
    ftp = new CompartirFtp(depsDe({ limites: { plazoAutenticarMs: 200 } }));
    const e = await iniciar();
    const ociosa = await crudo(e);
    const dentro = await crudo(e);
    await dentro.entrar(e);
    await ociosa.cerrado;
    await new Promise((r) => setTimeout(r, 300));
    expect(await dentro.orden('PWD')).toMatch(/^257/);
  });
});

describe('B1: lo subido por FTP lleva su tamaño y la marca «por FTP»', () => {
  it('recibidos con bytes y porFtp (la ventana avisa de que puede estar incompleto)', async () => {
    const e = await iniciar({ subir: { maxArchivoMb: 1, maxTotalMb: 2 } });
    const c = await conectar(e);
    await c.uploadFrom(Readable.from(['doce bytes!!']), `${e.carpetaSubida}/n.txt`);
    expect(ftp.estado().recepcion!.recibidos[0]).toMatchObject({
      nombre: 'n.txt',
      bytes: 12,
      porFtp: true,
    });
  });
});

describe('B2: el canal pasivo no se puede robar ni cortar desde otra IP', () => {
  // macOS solo tiene 127.0.0.1 en lo0 (127.0.0.2 no existe sin un alias), así que allí se salta.
  it.skipIf(process.platform === 'darwin')(
    'una conexión al puerto pasivo desde otra IP se corta sola; la sesión sigue y lista',
    async () => {
      const e = await iniciar();
      const c = await crudo(e);
      await c.entrar(e);
      const r = await c.orden('PASV');
      expect(r).toMatch(/^227/);
      const puerto = puertoPasv(r);
      // 127.0.0.2 hace de «otro equipo» (Windows enruta todo 127.0.0.0/8 por el loopback).
      const intruso = net.connect({ host: '127.0.0.1', port: puerto, localAddress: '127.0.0.2' });
      intruso.on('error', () => undefined);
      await new Promise<void>((ok) => intruso.once('close', () => ok()));
      // El cliente legítimo abre su canal de datos y LIST funciona.
      const datos = net.connect({ host: '127.0.0.1', port: puerto });
      const trozos: string[] = [];
      datos.setEncoding('utf8');
      datos.on('data', (d: string) => trozos.push(d));
      await new Promise<void>((ok) => datos.once('connect', () => ok()));
      expect(await c.orden('LIST')).toMatch(/^150/);
      expect(await c.siguiente()).toMatch(/^226/);
      await new Promise<void>((ok) => (datos.closed ? ok() : datos.once('close', () => ok())));
      expect(trozos.join('')).toContain('a.txt');
      expect(accesos.some((a) => a.metodo === 'PASV' && a.ip === '127.0.0.2')).toBe(true);
    },
  );
});

describe('B3 y B4: parar corta los canales de datos; cambiar de red deja de compartir', () => {
  it('cortarDatos destruye el canal de datos y su servidor de cada conexión', () => {
    let destruidos = 0;
    let cerrados = 0;
    const falso = {
      connections: {
        a: {
          connector: {
            dataSocket: { destroy: () => destruidos++ },
            dataServer: { close: () => cerrados++ },
          },
        },
        b: { connector: { dataSocket: null, dataServer: null } },
        c: {},
      },
    } as unknown as ServidorBase;
    cortarDatos(falso);
    expect([destruidos, cerrados]).toEqual([1, 1]);
  });

  it('si la IP de la red local cambia, se deja de compartir con fin «red»', async () => {
    const e = await iniciar();
    const c = await conectar(e);
    ip = '192.168.50.7';
    plazos
      .filter((p) => !p.cancelado)
      .pop()!
      .fn();
    await new Promise((r) => setTimeout(r, 100));
    expect(ftp.estado()).toMatchObject({ fase: 'inactiva', fin: 'red', clave: null });
    await expect(c.list()).rejects.toThrow();
  });

  it('con la misma IP la revisión sigue y programa la siguiente', async () => {
    await iniciar();
    const antes = plazos.length;
    plazos
      .filter((p) => !p.cancelado)
      .pop()!
      .fn();
    expect(ftp.estado().fase).toBe('activa');
    expect(plazos.length).toBe(antes + 1);
  });
});

describe('B5: bloqueo por IP de 15 minutos, con retardo y visible en el registro', () => {
  it(`tras ${MAX_FALLOS_POR_IP} fallos la IP queda bloqueada (421 en el registro) y a los 15 min vuelve a entrar`, async () => {
    const e = await iniciar();
    for (let i = 0; i < MAX_FALLOS_POR_IP; i++) {
      await expect(conectar(e, `mala-${i}-xxxxxxxx`)).rejects.toThrow(/530/);
    }
    await expect(conectar(e)).rejects.toThrow(/530/);
    const fallidos = accesos.filter((a) => a.metodo === 'USER' && a.codigo !== 230);
    expect(fallidos.filter((a) => a.codigo === 530)).toHaveLength(MAX_FALLOS_POR_IP - 1);
    // El intento que bloquea y los de después se ven como 421 (bloqueada).
    expect(fallidos.filter((a) => a.codigo === 421).length).toBeGreaterThanOrEqual(2);
    reloj += BLOQUEO_IP_MS - 1;
    await expect(conectar(e)).rejects.toThrow(/530/);
    reloj += 2;
    const c = await conectar(e);
    expect((await c.list()).map((x) => x.name).sort()).toEqual(['a.txt', 'sub']);
  });

  it('cada entrada fallida espera ~500 ms antes de responder', async () => {
    ftp = new CompartirFtp(depsDe({ retardoFalloMs: undefined }));
    const e = await iniciar();
    const t0 = Date.now();
    await expect(conectar(e, 'mala-clave-xxxxxxxx')).rejects.toThrow(/530/);
    expect(Date.now() - t0).toBeGreaterThanOrEqual(450);
  });
});

describe('B6, B7 y B8: metadatos, rutas y órdenes', () => {
  it('SIZE y MDTM dan los datos sin analizar el contenido; lo vetado por ruta sigue fuera', async () => {
    const e = await iniciar();
    const c = await crudo(e);
    await c.entrar(e);
    expect(await c.orden('SIZE a.txt')).toBe('213 14');
    expect(await c.orden('MDTM sub/b.txt')).toMatch(/^213 \d{14}/);
    expect(await c.orden('SIZE .env')).toMatch(/^550/);
  });

  it('..\\, unidades, UNC, flujos y rutas de más de 64 tramos se rechazan en CWD, RETR y SIZE', async () => {
    const e = await iniciar();
    const c = await crudo(e);
    await c.entrar(e);
    const malas = [
      '..\\Privada\\privado.txt',
      '..\\..\\usuario\\Privada',
      'C:\\Windows\\win.ini',
      'C:',
      '\\\\servidor\\recurso\\x.txt',
      '//servidor/recurso/x.txt',
      'a.txt:secreto',
      'a.txt::$DATA',
      'CON',
      'sub/NUL.txt',
      Array.from({ length: MAX_TRAMOS_RUTA + 1 }, () => 'sub').join('/'),
    ];
    for (const m of malas) {
      expect(await c.orden(`SIZE ${m}`), `SIZE ${m}`).toMatch(/^5\d\d/);
      expect(await c.orden(`CWD ${m}`), `CWD ${m}`).toMatch(/^5\d\d/);
      expect(await c.conDatos(`RETR ${m}`), `RETR ${m}`).toMatch(/^5\d\d/);
    }
    // Y lo bueno sí se baja por el mismo camino.
    expect(await c.conDatos('RETR a.txt')).toMatch(/^226/);
    expect(await c.orden('PWD')).toMatch(/^257 "\/"/);
  });

  it('una unión (junction) que apunta fuera no se lista ni se puede abrir', async () => {
    let creada = true;
    try {
      symlinkSync(fuera, path.join(compartido, 'enlace'), 'junction');
    } catch {
      creada = false;
    }
    if (!creada) return;
    const e = await iniciar();
    const c = await conectar(e);
    expect((await c.list()).map((x) => x.name)).not.toContain('enlace');
    await expect(c.cd('enlace')).rejects.toThrow(/55\d/);
    const crudoC = await crudo(e);
    await crudoC.entrar(e);
    expect(await crudoC.orden('SIZE enlace/privado.txt')).toMatch(/^550/);
  });

  it('APPE, STOU y REST+STOR se rechazan; PORT y EPRT dan 502', async () => {
    const e = await iniciar({ subir: { maxArchivoMb: 1, maxTotalMb: 2 } });
    const c = await crudo(e);
    await c.entrar(e);
    expect(await c.orden('PORT 127,0,0,1,200,10')).toMatch(/^502/);
    expect(await c.orden('EPRT |1|127.0.0.1|51210|')).toMatch(/^502/);
    for (const orden of [`APPE ${e.carpetaSubida}/x.txt`, 'STOU', 'STOU raiz.txt']) {
      expect(await c.conDatos(orden, 'datos'), orden).toMatch(/^5\d\d/);
    }
    // STOU sobre algo que ya existe: el nombre único de ftp-srv cae fuera de la subcarpeta y se
    // rechaza; lo que había queda intacto (nunca se pisa nada).
    writeFileSync(path.join(compartido, e.carpetaSubida!, 'y.txt'), 'previo');
    expect(await c.conDatos(`STOU ${e.carpetaSubida}/y.txt`, 'nuevo')).toMatch(/^5\d\d/);
    expect(readFileSync(path.join(compartido, e.carpetaSubida!, 'y.txt'), 'utf8')).toBe('previo');
    expect(await c.orden('REST 5')).toMatch(/^350/);
    expect(await c.conDatos(`STOR ${e.carpetaSubida}/z.txt`, 'datos')).toMatch(/^5\d\d/);
    expect(ftp.estado().recepcion?.archivos).toBe(0);
    // Sin REST (el desplazamiento sigue puesto hasta que se vuelve a 0), la misma subida sí entra.
    expect(await c.orden('REST 0')).toMatch(/^350/);
    expect(await c.conDatos(`STOR ${e.carpetaSubida}/z.txt`, 'datos')).toMatch(/^226/);
    expect(ftp.estado().recepcion?.archivos).toBe(1);
  });
});
