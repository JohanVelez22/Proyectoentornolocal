import { mkdirSync, mkdtempSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { readFile, rm } from 'node:fs/promises';
import net from 'node:net';
import { puertosLibres } from './puertosLibres';
import path from 'node:path';
import { PassThrough, Readable, Writable } from 'node:stream';
import { Client } from 'basic-ftp';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Compartir } from '../src/compartir/compartir';
import {
  CompartirFtp,
  MAX_FALLOS_POR_IP,
  type DepsCompartirFtp,
  type EstadoCompartirFtp,
} from '../src/compartir/ftpLocal';
import type { AccesoCompartido } from '../src/compartir/servidor';
import { esErrorWolf } from '../src/errores';

/**
 * FTP de Compartir en la red local (ronda usuario), con un cliente FTP de verdad. Todo escucha en
 * 127.0.0.1 (la «IP de la red local» de la prueba también es 127.0.0.1): nunca la red real. Las
 * carpetas son temporales dentro del paquete (fuera de AppData, que Compartir rechaza).
 */
const DIR_PRUEBAS = path.resolve(__dirname, '..');
let base: string;
let inicio: string;
let compartido: string;
let estados: EstadoCompartirFtp[];
let accesos: AccesoCompartido[];
let reloj: number;
let plazos: Array<{ fn: () => void; ms: number; cancelado: boolean }>;
let marcados: string[];
let ftp: CompartirFtp;
let puertos: number[];
let ocupante: net.Server | null;
const clientes: Client[] = [];

function depsDe(extra: Partial<DepsCompartirFtp> = {}): DepsCompartirFtp {
  const compartir = new Compartir({
    tunel: async () => {
      throw new Error('sin túnel en esta prueba');
    },
    carpetasPropias: () => [path.join(base, 'datos-wolfcore')],
    carpetaInicio: () => inicio,
    carpetasSistema: () => [path.join(base, 'Windows')],
    carpetasPerfil: () => [],
    sitios: async () => [{ carpeta: path.join(inicio, 'sitio-real'), datosReales: true }],
    alEstado: () => undefined,
    alAcceso: () => undefined,
  });
  return {
    validar: (r) => compartir.validar(r),
    noEsDeSitio: (r) => compartir.noEsDeSitio(r),
    ipLocal: () => '127.0.0.1',
    puertosReservados: async () => ({ puerto: puertos[0]!, pasivos: [30000, 30100] }),
    alEstado: (e) => estados.push(e),
    alAcceso: (a) => accesos.push(a),
    marcarRecibido: async (r) => {
      marcados.push(r);
      return true;
    },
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
    // La espera tras una entrada fallida (B5) tiene su propia prueba.
    retardoFalloMs: 0,
    ...extra,
  };
}

beforeEach(async () => {
  base = realpathSync.native(mkdtempSync(path.join(DIR_PRUEBAS, '.tmp-d52-ftp-')));
  inicio = path.join(base, 'usuario');
  compartido = path.join(inicio, 'Fotos');
  for (const d of [
    compartido,
    path.join(compartido, 'sub'),
    path.join(compartido, 'sub', '.git'),
  ]) {
    mkdirSync(d, { recursive: true });
  }
  mkdirSync(path.join(inicio, 'sitio-real'), { recursive: true });
  writeFileSync(path.join(compartido, 'foto.txt'), 'hola desde la red local');
  writeFileSync(path.join(compartido, 'sub', 'otra.txt'), 'dentro');
  writeFileSync(path.join(compartido, '.env'), 'DB_PASSWORD=secreta');
  writeFileSync(path.join(compartido, 'sub', '.git', 'config'), '[core]');
  writeFileSync(path.join(compartido, 'id_rsa'), 'clave');
  estados = [];
  accesos = [];
  plazos = [];
  marcados = [];
  reloj = 1_000_000;
  ocupante = null;
  // Puertos libres que da el sistema: el primero hace de «FTP de los sitios» (reservado, nunca se usa).
  puertos = await puertosLibres(4);
  ftp = new CompartirFtp(depsDe());
});

afterEach(async () => {
  for (const c of clientes.splice(0)) c.close();
  await ftp.cerrar();
  await new Promise<void>((ok) => (ocupante ? ocupante.close(() => ok()) : ok()));
  await rm(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

const codigoDe = async (p: Promise<unknown>): Promise<string | null> => {
  try {
    await p;
    return null;
  } catch (e) {
    return esErrorWolf(e) ? e.codigo : `otro:${String(e)}`;
  }
};

async function conectar(
  e: EstadoCompartirFtp,
  usuario = e.usuario!,
  clave = e.clave!,
): Promise<Client> {
  const c = new Client(10_000);
  clientes.push(c);
  try {
    await c.access({ host: '127.0.0.1', port: e.puerto!, user: usuario, password: clave });
  } catch (error) {
    // Un intento fallido cierra su conexión (si no, cuenta para el tope de conexiones por IP).
    c.close();
    throw error;
  }
  return c;
}

async function bajar(c: Client, remoto: string): Promise<string> {
  const trozos: Buffer[] = [];
  const w = new Writable({
    write(t: Buffer, _e, listo) {
      trozos.push(t);
      listo();
    },
  });
  await c.downloadTo(w, remoto);
  return Buffer.concat(trozos).toString('utf8');
}

const iniciar = (extra: Partial<Parameters<CompartirFtp['iniciar']>[0]> = {}) =>
  ftp.iniciar({ ruta: compartido, duracionMin: 60, confirmado: true, ...extra });

describe('FTP de Compartir: la red en la que se comparte', () => {
  it('solo se abre en la dirección elegida, y nunca en una que no esté entre las redes', async () => {
    const redes = [{ ip: '127.0.0.1' }, { ip: '127.0.0.2' }];
    const presentes = new Set(['127.0.0.1', '127.0.0.2']);
    ftp = new CompartirFtp(
      depsDe({
        // Lo que daría el sistema por su cuenta (la primera, p. ej. una VPN): no decide nada.
        ipLocal: () => '10.8.0.2',
        redes: async () => redes,
        ipPresente: (ip) => presentes.has(ip),
      }),
    );
    expect(await codigoDe(iniciar({ ip: '10.8.0.2' }))).toBe('lan.ip_no_valida');
    expect(await codigoDe(iniciar({ ip: '0.0.0.0' }))).toBe('lan.ip_no_valida');
    expect(ftp.estado().fase).toBe('inactiva');
    // Sin elegir, la primera de la lista (la red real), no la del sistema.
    const e = await iniciar();
    expect(e.ip).toBe('127.0.0.1');
    expect(e.url).toContain('@127.0.0.1:');
    // Que aparezca otra red (o cambie el orden) no corta lo compartido…
    redes.unshift({ ip: '127.0.0.9' });
    plazos
      .filter((p) => !p.cancelado)
      .pop()!
      .fn();
    await new Promise((r) => setTimeout(r, 50));
    expect(ftp.estado().fase).toBe('activa');
    // …pero perder la dirección en la que se comparte sí.
    presentes.delete('127.0.0.1');
    plazos
      .filter((p) => !p.cancelado)
      .pop()!
      .fn();
    await new Promise((r) => setTimeout(r, 100));
    expect(ftp.estado()).toMatchObject({ fase: 'inactiva', fin: 'red' });
  });

  it('sin ninguna red no se comparte', async () => {
    ftp = new CompartirFtp(depsDe({ redes: async () => [] }));
    expect(await codigoDe(iniciar())).toBe('compartir.ftp_sin_red');
  });
});

describe('FTP de Compartir: confirmación y validación', () => {
  it('sin confirmado === true no abre nada', async () => {
    for (const confirmado of [undefined, false, 'true', 1] as unknown[]) {
      expect(
        await codigoDe(
          ftp.iniciar({ ruta: compartido, duracionMin: 60, confirmado: confirmado as boolean }),
        ),
      ).toBe('compartir.confirmacion_requerida');
    }
    expect(ftp.estado().fase).toBe('inactiva');
  });

  it('los mismos vetos que el enlace, duración válida y red local presente', async () => {
    expect(await codigoDe(iniciar({ ruta: inicio }))).toBe('compartir.carpeta_usuario');
    expect(await codigoDe(iniciar({ ruta: path.join(compartido, 'sub', '.git') }))).toBe(
      'compartir.carpeta_secretos',
    );
    expect(await codigoDe(iniciar({ ruta: path.join(inicio, 'sitio-real') }))).toBe(
      'compartir.sitio_datos_reales',
    );
    expect(await codigoDe(iniciar({ duracionMin: 5 }))).toBe('compartir.duracion_invalida');
    const sinRed = new CompartirFtp(depsDe({ ipLocal: () => null }));
    expect(
      await codigoDe(sinRed.iniciar({ ruta: compartido, duracionMin: 60, confirmado: true })),
    ).toBe('compartir.ftp_sin_red');
    expect(
      await codigoDe(
        iniciar({
          ruta: path.join(compartido, 'foto.txt'),
          subir: { maxArchivoMb: 1, maxTotalMb: 1 },
        }),
      ),
    ).toBe('compartir.ftp_subir_archivo');
    expect(ftp.estado().fase).toBe('inactiva');
  });

  it('nunca usa el puerto del FTP de los sitios y salta uno ocupado', async () => {
    ocupante = net.createServer();
    await new Promise<void>((ok) => ocupante!.listen(puertos[1], '127.0.0.1', () => ok()));
    const e = await iniciar();
    expect(e.puerto).toBe(puertos[2]);
    expect(e.url).toBe(`ftp://${e.usuario}@127.0.0.1:${puertos[2]}/`);
    expect(e.usuario).toMatch(/^wc-[0-9a-f]{6}$/);
    expect(e.clave).toHaveLength(16);
  });

  it('dos sesiones seguidas tienen usuario y contraseña distintos', async () => {
    const a = await iniciar();
    await ftp.detener();
    const b = await iniciar();
    expect(b.usuario).not.toBe(a.usuario);
    expect(b.clave).not.toBe(a.clave);
  });
});

describe('FTP de Compartir: solo lectura', () => {
  it('lista y descarga; lo sensible (.env, claves, .git) ni se lista ni se baja', async () => {
    const e = await iniciar();
    const c = await conectar(e);
    const nombres = (await c.list()).map((x) => x.name).sort();
    expect(nombres).toEqual(['foto.txt', 'sub']);
    expect(await bajar(c, 'foto.txt')).toBe('hola desde la red local');
    expect(await bajar(c, 'sub/otra.txt')).toBe('dentro');
    await expect(bajar(c, '.env')).rejects.toThrow(/55\d/);
    await expect(bajar(c, 'id_rsa')).rejects.toThrow(/55\d/);
    await expect(bajar(c, 'sub/.git/config')).rejects.toThrow(/55\d/);
    await expect(bajar(c, '../../usuario/Fotos/foto.txt')).rejects.toThrow(/55\d/);
    await expect(c.cd('sub/.git')).rejects.toThrow(/55\d/);
    expect((await c.list('sub')).map((x) => x.name)).toEqual(['otra.txt']);
    expect(accesos.some((a) => a.metodo === 'RETR' && a.codigo === 226)).toBe(true);
    expect(JSON.stringify(accesos)).not.toContain(e.clave!);
  });

  it('subir, borrar, renombrar o crear carpetas se rechaza', async () => {
    const e = await iniciar();
    const c = await conectar(e);
    await expect(c.uploadFrom(Readable.from(['x']), 'nuevo.txt')).rejects.toThrow(/55\d/);
    await expect(c.uploadFrom(Readable.from(['x']), 'sub/nuevo.txt')).rejects.toThrow(/55\d/);
    await expect(c.remove('foto.txt')).rejects.toThrow(/55\d/);
    await expect(c.rename('foto.txt', 'otra.txt')).rejects.toThrow(/55\d/);
    await expect(c.send('MKD nueva')).rejects.toThrow(/55\d/);
    expect(readdirSync(compartido).sort()).toEqual(['.env', 'foto.txt', 'id_rsa', 'sub']);
  });

  it('un archivo compartido es lo único que se ve', async () => {
    const e = await iniciar({ ruta: path.join(compartido, 'foto.txt') });
    expect(e.tipo).toBe('archivo');
    const c = await conectar(e);
    expect((await c.list()).map((x) => x.name)).toEqual(['foto.txt']);
    expect(await bajar(c, 'foto.txt')).toBe('hola desde la red local');
    await expect(bajar(c, 'sub/otra.txt')).rejects.toThrow(/55\d/);
    await expect(c.cd('sub')).rejects.toThrow(/55\d/);
  });

  it('usuario o contraseña incorrectos: rechazado (y anotado sin la contraseña)', async () => {
    const e = await iniciar();
    await expect(conectar(e, e.usuario!, 'mala-clave-1234')).rejects.toThrow(/530/);
    await expect(conectar(e, 'wolfcore', e.clave!)).rejects.toThrow(/530/);
    expect(accesos.filter((a) => a.codigo === 530)).toHaveLength(2);
    expect(JSON.stringify(accesos)).not.toContain('mala-clave-1234');
  });

  it(`tras ${MAX_FALLOS_POR_IP} fallos desde una IP, ni la clave buena entra`, async () => {
    const e = await iniciar();
    for (let i = 0; i < MAX_FALLOS_POR_IP; i++) {
      await expect(conectar(e, e.usuario!, `mala-${i}-xxxxxxxx`)).rejects.toThrow(/530/);
    }
    await expect(conectar(e)).rejects.toThrow(/530/);
  });

  it('vencida, se rechaza aunque el temporizador no haya corrido; al vencer se apaga', async () => {
    const e = await iniciar({ duracionMin: 15 });
    const c = await conectar(e);
    expect(await bajar(c, 'foto.txt')).toBe('hola desde la red local');
    reloj += 15 * 60_000;
    // La sesión ya abierta tampoco sirve nada.
    await expect(bajar(c, 'foto.txt')).rejects.toThrow(/42\d|55\d/);
    await expect(conectar(e)).rejects.toThrow(/530/);
    const vivo = plazos.filter((p) => !p.cancelado).pop()!;
    vivo.fn();
    await new Promise((r) => setTimeout(r, 50));
    expect(ftp.estado()).toMatchObject({ fase: 'inactiva', fin: 'vencio', clave: null });
    await expect(conectar(e)).rejects.toThrow();
  });

  it('«Dejar de compartir» cierra el puerto y corta las sesiones', async () => {
    const e = await iniciar();
    const c = await conectar(e);
    await ftp.detener();
    expect(ftp.estado()).toMatchObject({ fase: 'inactiva', fin: 'usuario', url: null });
    await expect(c.list()).rejects.toThrow();
    await expect(conectar(e)).rejects.toThrow();
  });
});

describe('FTP de Compartir: permitir subir', () => {
  const subir = { maxArchivoMb: 1, maxTotalMb: 2 };

  it('solo a la subcarpeta nueva, con nombre saneado, sin pisar nada y con la marca de internet', async () => {
    const e = await iniciar({ subir });
    expect(e.carpetaSubida).toMatch(/^Recibidos \d{4}-\d{2}-\d{2} \d{4}$/);
    const dir = path.join(compartido, e.carpetaSubida!);
    const c = await conectar(e);
    await expect(c.uploadFrom(Readable.from(['x']), 'raiz.txt')).rejects.toThrow(/55\d/);
    await c.uploadFrom(Readable.from(['uno']), `${e.carpetaSubida}/nota.txt`);
    await c.uploadFrom(Readable.from(['dos']), `${e.carpetaSubida}/nota.txt`);
    await c.uploadFrom(Readable.from(['[x]']), `${e.carpetaSubida}/desktop.ini`);
    expect(readdirSync(dir).sort()).toEqual(['desktop.ini.txt', 'nota (1).txt', 'nota.txt']);
    expect(await readFile(path.join(dir, 'nota.txt'), 'utf8')).toBe('uno');
    expect(await readFile(path.join(dir, 'nota (1).txt'), 'utf8')).toBe('dos');
    expect(marcados.length).toBeGreaterThanOrEqual(3);
    const r = ftp.estado().recepcion!;
    expect(r.archivos).toBe(3);
    expect(r.recibidos.find((x) => x.nombre === 'desktop.ini.txt')?.neutralizado).toBe(true);
    // Ni borrar ni pisar lo recibido.
    await expect(c.remove(`${e.carpetaSubida}/nota.txt`)).rejects.toThrow(/55\d/);
    await expect(c.appendFrom(Readable.from(['+']), `${e.carpetaSubida}/nota.txt`)).rejects.toThrow(
      /550/,
    );
  });

  it('lo que pasa del tope por archivo se rechaza y no queda nada a medias', async () => {
    const e = await iniciar({ subir });
    const dir = path.join(compartido, e.carpetaSubida!);
    const c = await conectar(e);
    const grande = Buffer.alloc(1024 * 1024 + 10, 7);
    await expect(
      c.uploadFrom(Readable.from([grande]), `${e.carpetaSubida}/grande.bin`),
    ).rejects.toThrow();
    await new Promise((r) => setTimeout(r, 100));
    expect(readdirSync(dir)).toEqual([]);
    expect(ftp.estado().recepcion?.archivos).toBe(0);
  });

  it('al llegar al tope total se deja de compartir solo', async () => {
    const e = await iniciar({ subir: { maxArchivoMb: 1, maxTotalMb: 1 } });
    const c = await conectar(e);
    await c.uploadFrom(Readable.from([Buffer.alloc(1024 * 1024, 1)]), `${e.carpetaSubida}/a.bin`);
    await new Promise((r) => setTimeout(r, 600));
    expect(ftp.estado()).toMatchObject({ fase: 'inactiva', fin: 'tope' });
    expect(ftp.estado().recepcion?.archivos).toBe(1);
  });

  it('una segunda subida a la vez dice que espere, no que «se llegó al tope»', async () => {
    // Cada subida reserva su tope: con los dos topes iguales la primera lo reserva todo. El
    // servidor FTP solo sabe responder 550, así que al menos el mensaje dice qué hacer.
    const e = await iniciar({ subir: { maxArchivoMb: 1, maxTotalMb: 1 } });
    const a = await conectar(e);
    const b = await conectar(e);
    const lenta = new PassThrough();
    lenta.write(Buffer.alloc(10, 1));
    const primera = a.uploadFrom(lenta, `${e.carpetaSubida}/a.bin`);
    try {
      await new Promise((r) => setTimeout(r, 400));
      const error = await b
        .uploadFrom(Readable.from([Buffer.alloc(10, 2)]), `${e.carpetaSubida}/b.bin`)
        .then(() => '')
        .catch((x: Error) => x.message);
      expect(error).toContain('otra subida en curso');
      expect(error).not.toContain('Se llegó al tope');
    } finally {
      lenta.end();
      await primera;
    }
    await new Promise((r) => setTimeout(r, 300));
    // Terminada la primera, la segunda cabe.
    await b.uploadFrom(Readable.from([Buffer.alloc(10, 2)]), `${e.carpetaSubida}/b.bin`);
    await new Promise((r) => setTimeout(r, 300));
    expect(ftp.estado().recepcion?.archivos).toBe(2);
  });

  it('sin nada recibido, la subcarpeta se quita al dejar de compartir', async () => {
    const e = await iniciar({ subir });
    expect(readdirSync(compartido)).toContain(e.carpetaSubida);
    await ftp.detener();
    expect(readdirSync(compartido)).not.toContain(e.carpetaSubida);
  });
});
