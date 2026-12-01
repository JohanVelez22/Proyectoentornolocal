import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { crearDetectorSensible } from '../src/herramientas/archivoSensible';
import { topesRecepcion } from '../src/compartir/compartir';
import { esEjecutable, nombreSubida, variante } from '../src/compartir/recepcion';
import { ServidorCompartir } from '../src/compartir/servidor';
import { CONTENIDO_ZONA, marcarZonaInternet } from '../src/plataforma/marcaOrigen';
import { sistemaActual } from '../src/plataforma/sistema';
import { esErrorWolf } from '../src/errores';

/** Todo en 127.0.0.1 y en una carpeta temporal: nada sale a la red. */
const TOKEN = 'Tok3n_de-recepcion_0123456789';
let base: string;
let destino: string;
let servidores: ServidorCompartir[];
let recibidos: { nombre: string; bytes: number }[];
let topes: number;

interface Resp {
  codigo: number;
  cabeceras: http.IncomingHttpHeaders;
  cuerpo: string;
}

function pedir(
  puerto: number,
  ruta: string,
  o: { metodo?: string; cabeceras?: Record<string, string>; cuerpo?: Buffer | string } = {},
): Promise<Resp> {
  return new Promise((ok, mal) => {
    const r = http.request(
      {
        host: '127.0.0.1',
        port: puerto,
        path: ruta,
        method: o.metodo ?? 'GET',
        headers: o.cabeceras,
      },
      (res) => {
        const t: Buffer[] = [];
        res.on('data', (x: Buffer) => t.push(x));
        res.on('end', () =>
          ok({
            codigo: res.statusCode ?? 0,
            cabeceras: res.headers,
            cuerpo: Buffer.concat(t).toString(),
          }),
        );
      },
    );
    r.on('error', mal);
    r.end(o.cuerpo);
  });
}

const subir = (
  puerto: number,
  nombre: string,
  datos: Buffer | string,
  extra: Record<string, string> = {},
) =>
  pedir(puerto, `/${TOKEN}/subir`, {
    metodo: 'POST',
    cabeceras: { 'X-Wolfcore-Nombre': encodeURIComponent(nombre), ...extra },
    cuerpo: datos,
  });

async function iniciar(
  maxArchivo = 1000,
  maxTotal = 5000,
  extra: { expira?: number; ahora?: () => number } = {},
) {
  const s = await ServidorCompartir.iniciar({
    raiz: destino,
    tipo: 'carpeta',
    token: TOKEN,
    detector: crearDetectorSensible([]),
    alAcceso: () => undefined,
    recepcion: {
      maxArchivo,
      maxTotal,
      alRecibido: (r) => recibidos.push(r),
      alTope: () => topes++,
    },
    ...extra,
  });
  servidores.push(s);
  return s;
}

beforeEach(() => {
  base = realpathSync.native(mkdtempSync(path.join(os.tmpdir(), 'wc-recibir-')));
  destino = path.join(base, 'destino');
  mkdirSync(destino);
  writeFileSync(path.join(destino, 'ya-estaba.txt'), 'ORIGINAL');
  servidores = [];
  recibidos = [];
  topes = 0;
});

afterEach(async () => {
  await Promise.all(servidores.map((s) => s.cerrar()));
  rmSync(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

describe('nombres saneados', () => {
  it.each([
    ['../../malo.txt', 'malo.txt'],
    ['..\\..\\Windows\\malo.dll', 'malo.dll'],
    ['C:\\x\\y.txt', 'y.txt'],
    ['a<b>c:d"e|f?g*.txt', 'a_b_c_d_e_f_g_.txt'],
    ['nota.txt. . ', 'nota.txt'],
    ['CON', '_CON'],
    ['nul.txt', '_nul.txt'],
    ['com1 .log', '_com1 .log'],
    ['LPT9.tar.gz', '_LPT9.tar.gz'],
    ['factura\u202Etxt.exe', 'facturatxt.exe'],
    ['ok\u0000\u0007.txt', 'ok.txt'],
    ['archivo.txt:secreto', 'archivo.txt_secreto'],
  ])('%j → %j', (crudo, esperado) => {
    expect(nombreSubida(crudo)).toBe(esperado);
  });

  it.each(['', '.', '..', '...', '/', '\\', ' . ', 'a/..'])('%j no es usable', (crudo) => {
    expect(nombreSubida(crudo)).toBeNull();
  });

  it('los nombres largos se recortan conservando la extensión', () => {
    const n = nombreSubida(`${'x'.repeat(400)}.pdf`)!;
    expect(n.length).toBeLessThanOrEqual(180);
    expect(n.endsWith('.pdf')).toBe(true);
  });

  it('las variantes no pisan: «nombre (1).ext»', () => {
    expect(variante('a.txt', 0)).toBe('a.txt');
    expect(variante('a.txt', 2)).toBe('a (2).txt');
    expect(variante('.htaccess', 1)).toBe('.htaccess (1)');
    expect(variante('sin', 1)).toBe('sin (1)');
  });

  it('marca los tipos ejecutables', () => {
    for (const n of ['setup.exe', 'x.MSI', 'a.ps1', 'b.bat', 'c.lnk', 'd.js', 'e.sh', 'f.jar']) {
      expect(esEjecutable(n), n).toBe(true);
    }
    for (const n of ['foto.jpg', 'notas.txt', 'datos.zip', 'sin'])
      expect(esEjecutable(n), n).toBe(false);
  });
});

describe('topes', () => {
  it('valida los MB (enteros, en rango, archivo ≤ total)', () => {
    expect(topesRecepcion({ maxArchivoMb: 100, maxTotalMb: 100 })).toEqual({
      maxArchivo: 100 * 1024 * 1024,
      maxTotal: 100 * 1024 * 1024,
    });
    for (const malo of [
      null,
      {},
      { maxArchivoMb: 0, maxTotalMb: 10 },
      { maxArchivoMb: 1.5, maxTotalMb: 10 },
      { maxArchivoMb: '5', maxTotalMb: 10 },
      { maxArchivoMb: 20, maxTotalMb: 10 },
      { maxArchivoMb: 5000, maxTotalMb: 10000 },
      { maxArchivoMb: 5, maxTotalMb: 99999 },
    ]) {
      let codigo: string | null = null;
      try {
        topesRecepcion(malo);
      } catch (e) {
        codigo = esErrorWolf(e) ? e.codigo : 'otro';
      }
      expect(codigo, JSON.stringify(malo)).toBe('ia.argumento_invalido');
    }
  });
});

describe('servidor de recepción', () => {
  it('la página de subida lleva CSP con nonce y no lista la carpeta', async () => {
    const s = await iniciar();
    const r = await pedir(s.puerto, `/${TOKEN}/`);
    expect(r.codigo).toBe(200);
    expect(r.cuerpo).not.toContain('ya-estaba.txt');
    const csp = String(r.cabeceras['content-security-policy']);
    const nonce = /'nonce-([^']+)'/.exec(csp)?.[1];
    expect(nonce).toBeTruthy();
    expect(r.cuerpo).toContain(`<script nonce="${nonce}">`);
    expect(csp).toContain("default-src 'none'");
    expect(csp).toContain("connect-src 'self'");
    // Nada de la carpeta se sirve.
    expect((await pedir(s.puerto, `/${TOKEN}/ya-estaba.txt`)).codigo).toBe(404);
    // Sin el token, 404.
    expect(
      (
        await subir(s.puerto, 'x.txt', 'x').then(() =>
          pedir(s.puerto, '/otro/subir', { metodo: 'POST', cuerpo: 'x' }),
        )
      ).codigo,
    ).toBe(404);
  });

  it('guarda con el nombre saneado, sin sobrescribir y dentro del destino', async () => {
    const s = await iniciar();
    expect((await subir(s.puerto, 'ya-estaba.txt', 'NUEVO')).codigo).toBe(201);
    expect((await subir(s.puerto, 'ya-estaba.txt', 'OTRO')).codigo).toBe(201);
    expect((await subir(s.puerto, '../../fuera.txt', 'F')).codigo).toBe(201);
    expect((await subir(s.puerto, 'CON', 'C')).codigo).toBe(201);
    expect(readFileSync(path.join(destino, 'ya-estaba.txt'), 'utf8')).toBe('ORIGINAL');
    expect(readFileSync(path.join(destino, 'ya-estaba (1).txt'), 'utf8')).toBe('NUEVO');
    expect(readFileSync(path.join(destino, 'ya-estaba (2).txt'), 'utf8')).toBe('OTRO');
    expect(readFileSync(path.join(destino, 'fuera.txt'), 'utf8')).toBe('F');
    expect(existsSync(path.join(base, 'fuera.txt'))).toBe(false);
    expect(readFileSync(path.join(destino, '_CON'), 'utf8')).toBe('C');
    expect(recibidos.map((r) => r.nombre)).toEqual([
      'ya-estaba (1).txt',
      'ya-estaba (2).txt',
      'fuera.txt',
      '_CON',
    ]);
  });

  it('nombre inválido 400, sin longitud 411, otro método 405', async () => {
    const s = await iniciar();
    expect((await subir(s.puerto, '..', 'x')).codigo).toBe(400);
    expect((await pedir(s.puerto, `/${TOKEN}/subir`, { metodo: 'POST', cuerpo: 'x' })).codigo).toBe(
      400,
    );
    expect((await subir(s.puerto, 'a.txt', 'x', { 'Transfer-Encoding': 'chunked' })).codigo).toBe(
      411,
    );
    expect((await pedir(s.puerto, `/${TOKEN}/subir`)).codigo).toBe(405);
    expect((await pedir(s.puerto, `/${TOKEN}/`, { metodo: 'POST', cuerpo: 'x' })).codigo).toBe(405);
    expect(readdirSync(destino)).toEqual(['ya-estaba.txt']);
  });

  it('respeta el tope por archivo y el total, y avisa del tope al llenarse', async () => {
    const s = await iniciar(10, 25);
    expect((await subir(s.puerto, 'grande.bin', Buffer.alloc(11))).codigo).toBe(413);
    expect((await subir(s.puerto, 'a.bin', Buffer.alloc(10))).codigo).toBe(201);
    expect((await subir(s.puerto, 'b.bin', Buffer.alloc(10))).codigo).toBe(201);
    expect(topes).toBe(0);
    expect((await subir(s.puerto, 'c.bin', Buffer.alloc(6))).codigo).toBe(413);
    expect((await subir(s.puerto, 'c.bin', Buffer.alloc(5))).codigo).toBe(201);
    await new Promise((r) => setTimeout(r, 50));
    expect(topes).toBe(1);
    expect(existsSync(path.join(destino, 'grande.bin'))).toBe(false);
    expect(recibidos.reduce((n, r) => n + r.bytes, 0)).toBe(25);
  });

  it('una subida que no llega entera se borra', async () => {
    const s = await iniciar();
    await new Promise<void>((ok) => {
      const r = http.request({
        host: '127.0.0.1',
        port: s.puerto,
        path: `/${TOKEN}/subir`,
        method: 'POST',
        headers: { 'X-Wolfcore-Nombre': 'corta.txt', 'Content-Length': '100' },
      });
      r.on('error', () => ok());
      r.write('solo un poco');
      setTimeout(() => {
        r.destroy();
        ok();
      }, 100);
    });
    await new Promise((r) => setTimeout(r, 200));
    expect(existsSync(path.join(destino, 'corta.txt'))).toBe(false);
    expect(recibidos).toHaveLength(0);
  });

  it('con usuario y contraseña, la página y la subida los piden', async () => {
    const s = await ServidorCompartir.iniciar({
      raiz: destino,
      tipo: 'carpeta',
      token: TOKEN,
      detector: crearDetectorSensible([]),
      alAcceso: () => undefined,
      autenticacion: { usuario: 'u', clave: 'clave-larga' },
      recepcion: {
        maxArchivo: 100,
        maxTotal: 100,
        alRecibido: () => undefined,
        alTope: () => undefined,
      },
    });
    servidores.push(s);
    expect((await pedir(s.puerto, `/${TOKEN}/`)).codigo).toBe(401);
    expect((await subir(s.puerto, 'a.txt', 'x')).codigo).toBe(401);
    const auth = `Basic ${Buffer.from('u:clave-larga').toString('base64')}`;
    expect((await subir(s.puerto, 'a.txt', 'x', { Authorization: auth })).codigo).toBe(201);
  });

  it('vencido: 410 también para subir', async () => {
    let ahora = 1000;
    const s = await iniciar(100, 100, { expira: 2000, ahora: () => ahora });
    ahora = 2000;
    const r = await subir(s.puerto, 'a.txt', 'x');
    expect(r.codigo).toBe(410);
    expect(r.cuerpo).toBe('');
    expect(existsSync(path.join(destino, 'a.txt'))).toBe(false);
  });
});

describe('marca de «llegado de internet» (Mark-of-the-Web)', () => {
  it('la plataforma falsa recibe la ruta final dentro del destino; si falla, el archivo se conserva', async () => {
    const marcadas: string[] = [];
    let falla = false;
    const anotados: { nombre: string; marca: string }[] = [];
    const s = await ServidorCompartir.iniciar({
      raiz: destino,
      tipo: 'carpeta',
      token: TOKEN,
      detector: crearDetectorSensible([]),
      alAcceso: () => undefined,
      recepcion: {
        maxArchivo: 100,
        maxTotal: 1000,
        alRecibido: (r) => anotados.push(r),
        alTope: () => undefined,
        marcar: async (ruta) => {
          if (falla) throw new Error('sin flujos alternativos');
          marcadas.push(ruta);
          return true;
        },
      },
    });
    servidores.push(s);
    expect((await subir(s.puerto, 'a.txt', 'A')).codigo).toBe(201);
    falla = true;
    expect((await subir(s.puerto, 'b.txt', 'B')).codigo).toBe(201);
    expect(marcadas).toEqual([path.join(destino, 'a.txt')]);
    expect(anotados.map((a) => [a.nombre, a.marca])).toEqual([
      ['a.txt', 'si'],
      ['b.txt', 'fallo'],
    ]);
    expect(readFileSync(path.join(destino, 'b.txt'), 'utf8')).toBe('B');
  });

  it('fuera de Windows no hace nada', async () => {
    const f = path.join(destino, 'ya-estaba.txt');
    expect(await marcarZonaInternet(f, 'linux')).toBe(false);
    expect(readdirSync(destino)).toEqual(['ya-estaba.txt']);
  });

  it.runIf(sistemaActual() === 'win32')(
    'en Windows escribe Zone.Identifier con ZoneId=3 y nada más',
    async () => {
      const f = path.join(destino, 'ya-estaba.txt');
      expect(await marcarZonaInternet(f)).toBe(true);
      const ads = readFileSync(`${f}:Zone.Identifier`, 'utf8');
      expect(ads).toBe(CONTENIDO_ZONA);
      expect(ads).toContain('ZoneId=3');
      expect(ads).not.toMatch(/HostUrl|ReferrerUrl/);
      // El contenido del archivo no cambia.
      expect(readFileSync(f, 'utf8')).toBe('ORIGINAL');
    },
  );
});
