import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { comprobarSitio } from '../src/primerosPasos/estado';
import { diagnosticarRespuesta, pedirPortada } from '../src/primerosPasos/respuesta';

const NGINX = (t: string): string =>
  `<html><head><title>${t}</title></head><body><center><h1>${t}</h1></center><hr><center>nginx/1.30.9</center></body></html>`;

let carpeta: string;
beforeEach(async () => {
  carpeta = await mkdtemp(path.join(os.tmpdir(), 'wolf-resp-'));
});
afterEach(() => rm(carpeta, { recursive: true, force: true }));

const causa = (
  estado: number,
  cuerpo: string,
  o: { php?: string | null; proceso?: boolean } = {},
) =>
  diagnosticarRespuesta(
    { estado, cuerpo },
    { carpeta, php: o.php === undefined ? '8.4' : o.php, conProceso: o.proceso ?? false },
  );

describe('diagnosticarRespuesta', () => {
  it.each([200, 204, 302, 401])('un %i es una página que abre', async (e) => {
    expect(await causa(e, 'hola')).toBeNull();
  });

  it('un texto sobre errores en una página buena no es un error', async () => {
    expect(await causa(200, 'Guía: Unknown database y Access denied for user')).toBeNull();
  });

  it('404 y 403 de Nginx: la carpeta elegida no tiene página de inicio', async () => {
    expect(await causa(404, NGINX('404 Not Found'))).toBe('carpeta');
    expect(await causa(403, NGINX('403 Forbidden'))).toBe('carpeta');
  });

  it('un 404 del propio proyecto no culpa a la carpeta; la bienvenida de Symfony está bien', async () => {
    expect(await causa(404, '<h1>Not Found</h1>')).toBe('sin_portada');
    expect(await causa(404, '<title>Welcome to Symfony!</title>')).toBeNull();
  });

  it.each([
    ['sitio_desconocido', 404, '<h1>Sitio no encontrado en WolfCore Dev</h1>'],
    ['host_rechazado', 400, 'DisallowedHost at / Invalid HTTP_HOST header'],
    ['host_rechazado', 403, 'Blocked request. This host ("a.test") is not allowed.'],
    ['base_falta', 500, "SQLSTATE[HY000] [1049] Unknown database 'tienda'"],
    ['base_falta', 500, 'FATAL:  database &quot;tienda&quot; does not exist'],
    ['base_clave', 500, "SQLSTATE[HY000] [1045] Access denied for user 'root'@'localhost'"],
    ['base_clave', 500, 'FATAL: password authentication failed for user "a"'],
    ['base_apagada', 500, 'SQLSTATE[HY000] [2002] No connection could be made'],
    [
      'base_apagada',
      500,
      'SQLSTATE[08006] [7] connection to server at "127.0.0.1", port 5432 failed: Connection refused',
    ],
    ['base_tablas', 500, "SQLSTATE[42S02]: Base table or view not found: 1146 Table 'a.b'"],
    ['base_tablas', 500, 'SQLSTATE[42P01]: ERROR:  relation "clientes" does not exist'],
    ['base_controlador', 500, 'could not find driver (Connection: pgsql)'],
    ['clave_app', 500, 'No application encryption key has been specified.'],
    ['compilar', 500, 'Vite manifest not found at: C:\\x\\public\\build\\manifest.json'],
    [
      'dependencias',
      200,
      "<b>Fatal error</b>: Uncaught Error: Failed opening required 'C:/x/vendor/autoload.php'",
    ],
  ] as const)('%s (%i)', async (c, estado, cuerpo) => {
    expect(await causa(estado, cuerpo)).toBe(c);
  });

  it('502: proceso propio apagado, o PHP si el sitio es de PHP', async () => {
    const malo = NGINX('502 Bad Gateway');
    expect(await causa(502, malo, { php: null, proceso: true })).toBe('proceso');
    expect(await causa(502, malo)).toBe('php');
  });

  it('un error sin detalles mira la carpeta: sin vendor o node_modules faltan las dependencias', async () => {
    expect(await causa(500, '')).toBe('error_proyecto');
    await writeFile(path.join(carpeta, 'composer.json'), '{}');
    expect(await causa(500, '')).toBe('dependencias');
    await mkdir(path.join(carpeta, 'vendor'));
    expect(await causa(500, '')).toBe('error_proyecto');
    await writeFile(path.join(carpeta, 'package.json'), '{}');
    expect(await causa(502, NGINX('502'), { php: null, proceso: true })).toBe('dependencias');
  });

  it('sin contestar a tiempo', async () => {
    expect(await causa(0, '')).toBe('tarda');
  });
});

describe('pedirPortada', () => {
  it('pide con el nombre del sitio, no sigue redirecciones y respeta el plazo', async () => {
    const hosts: string[] = [];
    const s = http.createServer((q, r) => {
      hosts.push(q.headers.host ?? '');
      if (hosts.length === 1) r.writeHead(302, { location: '/entrar' }).end('x');
      // La segunda nunca contesta.
    });
    await new Promise<void>((ok) => s.listen(0, '127.0.0.1', ok));
    const puerto = (s.address() as AddressInfo).port;
    try {
      const d = { dominio: 'tienda.test', puerto, seguro: false };
      expect(await pedirPortada(d)).toEqual({ estado: 302, cuerpo: 'x' });
      expect(hosts).toEqual([`tienda.test:${puerto}`]);
      expect(await pedirPortada({ ...d, plazoMs: 150 })).toEqual({ estado: 0, cuerpo: '' });
    } finally {
      s.closeAllConnections();
      await new Promise((ok) => s.close(ok));
    }
    expect(await pedirPortada({ dominio: 'tienda.test', puerto, seguro: false })).toBeNull();
  });
});

describe('comprobarSitio con la página', () => {
  it('abre el puerto pero la página falla: lo dice; sin autoridad también', async () => {
    const base = {
      sitio: { dominio: 'a.test', https: true, php: null },
      encendidos: async () => new Set(['nginx']),
      puertosWeb: async () => ({ http: 80, https: 443 }),
      ocupantes: async () => new Map<number, string>(),
      responde: async () => true,
      portada: async () => ({ causa: 'carpeta' as const, estado: 404 }),
    };
    const falla = { tipo: 'respuesta', causa: 'carpeta', estado: 404 };
    expect((await comprobarSitio({ ...base, caInstalada: async () => true })).bloqueos).toEqual([
      falla,
    ]);
    expect((await comprobarSitio({ ...base, caInstalada: async () => false })).bloqueos).toEqual([
      { tipo: 'ca' },
      falla,
    ]);
  });
});
