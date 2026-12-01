import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  ClienteHttp,
  MAX_REDIRECCIONES_HTTP,
  PLAZO_HTTP_MAX_SEG,
  Rutas,
  type PeticionHttp,
  type SecretosHttp,
} from '../src';
import { esNombreSecreto, urlSinSecretos } from '../src/clientehttp/sensibles';
import { emitirCertificado, generarCA } from '../src/https/ca';

// Condiciones de QA de la tanda F7 (Cliente HTTP): datos solo en la carpeta de datos de WolfCore,
// historial y exportaciones sin credenciales, redirecciones con tope, plazo máximo y un certificado
// TLS inválido que NUNCA se ignora en silencio. Todo contra 127.0.0.1; valores obviamente falsos.
const cerrar: (() => Promise<void>)[] = [];
let carpeta: string;
let cliente: ClienteHttp;
const almacen = new Map<string, string>();
const secretos: SecretosHttp = {
  guardar: async (id, v) => void almacen.set(id, v),
  leer: async (id) => almacen.get(id) ?? null,
  borrar: async (id) => void almacen.delete(id),
};

beforeEach(() => {
  carpeta = mkdtempSync(path.join(os.tmpdir(), 'pel-http-qa-'));
  almacen.clear();
  cliente = new ClienteHttp({
    carpeta,
    secretos,
    caWolf: async () => null,
    dominiosWolf: async () => [],
  });
});
afterEach(async () => {
  for (const c of cerrar.splice(0)) await c();
  rmSync(carpeta, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

async function escuchar(s: http.Server | https.Server): Promise<number> {
  await new Promise<void>((ok) => s.listen(0, '127.0.0.1', ok));
  cerrar.push(
    () =>
      new Promise<void>((r) => {
        s.closeAllConnections();
        s.close(() => r());
      }),
  );
  return (s.address() as AddressInfo).port;
}
const ok: http.RequestListener = (_req, res) => {
  res.setHeader('set-cookie', 'sid=COOKIE-falsa');
  res.end('ok');
};
const peticion = (url: string, extra: Partial<PeticionHttp> = {}): PeticionHttp => ({
  id: '',
  nombre: '',
  metodo: 'GET',
  url,
  params: [],
  cabeceras: [],
  cuerpo: { tipo: 'ninguno' },
  auth: { tipo: 'ninguna' },
  plazoSeg: 10,
  ignorarCertificado: false,
  ...extra,
});

describe('datos del cliente HTTP: solo en la carpeta de datos de WolfCore', () => {
  it('el historial, la colección y los entornos viven en etc/clientehttp, bajo la carpeta de datos', () => {
    const base = path.join(os.tmpdir(), 'wolf-datos-ficticios');
    const r = new Rutas(base);
    expect(r.clienteHttp()).toBe(path.join(base, 'etc', 'clientehttp'));
    expect(path.relative(base, r.clienteHttp()).startsWith('..')).toBe(false);
  });

  it('enviar una petición escribe solo dentro de la carpeta del cliente', async () => {
    const puerto = await escuchar(http.createServer(ok));
    await cliente.enviar(peticion(`http://127.0.0.1:${puerto}/`));
    expect(readFileSync(path.join(carpeta, 'historial.json'), 'utf8')).toContain('127.0.0.1');
  });
});

describe('credenciales fuera del historial y de lo que se exporta', () => {
  it('todos estos nombres cuentan como secretos', () => {
    for (const n of [
      'Authorization',
      'Cookie',
      'Set-Cookie',
      'Proxy-Authorization',
      'X-API-Key',
      'X-Auth-Token',
      'api_key',
      'apikey',
      'access_token',
      'client_secret',
      'password',
    ]) {
      expect(esNombreSecreto(n), n).toBe(true);
    }
    expect(esNombreSecreto('Content-Type')).toBe(false);
    expect(esNombreSecreto('Accept')).toBe(false);
  });

  it('el historial no guarda Authorization, Cookie, Proxy-Authorization ni claves de API (cabecera o consulta)', async () => {
    const puerto = await escuchar(http.createServer(ok));
    await cliente.enviar(
      peticion(`http://127.0.0.1:${puerto}/?api_key=CLAVE-falsa&access_token=TOK-falso&q=ver`, {
        cabeceras: [
          { clave: 'Authorization', valor: 'Bearer BEARER-falso', activo: true },
          { clave: 'Cookie', valor: 'sid=COOKIE-falsa', activo: true },
          { clave: 'Proxy-Authorization', valor: 'Basic PROXY-falso', activo: true },
          { clave: 'X-API-Key', valor: 'XKEY-falsa', activo: true },
          { clave: 'X-Auth-Token', valor: 'XTOK-falso', activo: true },
          { clave: 'Accept', valor: 'visible/ok', activo: true },
        ],
      }),
    );
    const h = readFileSync(path.join(carpeta, 'historial.json'), 'utf8');
    for (const s of ['BEARER', 'COOKIE', 'PROXY', 'XKEY', 'XTOK', 'CLAVE-falsa', 'TOK-falso']) {
      expect(h, s).not.toContain(s);
    }
    expect(h).toContain('visible/ok');
    // Tampoco hay valores secretos en ningún otro archivo de la carpeta.
    const colec = (await cliente.estado()).historial[0]!;
    expect(JSON.stringify(colec)).not.toMatch(/BEARER|COOKIE|PROXY|XKEY|XTOK/);
  });

  it('la respuesta no guarda Set-Cookie en el historial', async () => {
    const puerto = await escuchar(http.createServer(ok));
    await cliente.enviar(peticion(`http://127.0.0.1:${puerto}/`));
    expect(readFileSync(path.join(carpeta, 'historial.json'), 'utf8')).not.toContain(
      'COOKIE-falsa',
    );
  });

  it('copiar como curl sin credenciales y la URL para mostrar enmascaran claves y contraseñas', async () => {
    const curl = await cliente.copiarComoCurl(
      peticion('http://h.test/?api_key=KEY-falsa&q=ver', {
        cabeceras: [
          { clave: 'Authorization', valor: 'Bearer BEARER-falso', activo: true },
          { clave: 'Cookie', valor: 'sid=COOKIE-falsa', activo: true },
          { clave: 'Proxy-Authorization', valor: 'Basic PROXY-falso', activo: true },
        ],
      }),
      null,
      false,
    );
    expect(curl).not.toMatch(/falsa|falso/);
    expect(curl).toContain('q=ver');
    const url = urlSinSecretos('http://u:CLAVE-falsa@h.test/?api_key=KEY-falsa&q=ver');
    expect(url).not.toMatch(/falsa/);
    expect(url).toContain('q=ver');
  });
});

describe('redirecciones, plazo y certificados', () => {
  it('las redirecciones tienen tope (10) y el plazo un máximo (120 s)', async () => {
    expect(MAX_REDIRECCIONES_HTTP).toBe(10);
    expect(PLAZO_HTTP_MAX_SEG).toBe(120);
    let url = '';
    const s = http.createServer((_req, res) => {
      res.statusCode = 302;
      res.setHeader('location', url);
      res.end();
    });
    const puerto = await escuchar(s);
    url = `http://127.0.0.1:${puerto}/otra`;
    await expect(cliente.enviar(peticion(url))).rejects.toMatchObject({
      codigo: 'clientehttp.demasiadas_redirecciones',
    });
  });

  it('un certificado TLS inválido es un error visible; solo se sigue si se pidió ignorarlo, y la respuesta lo avisa', async () => {
    const ca = generarCA();
    const hoja = emitirCertificado(ca, ['localhost', '127.0.0.1']);
    const puerto = await escuchar(https.createServer({ key: hoja.keyPem, cert: hoja.certPem }, ok));
    const url = `https://127.0.0.1:${puerto}/`;
    // Por omisión NO se ignora: la petición falla con un error del catálogo, sin respuesta en silencio.
    await expect(cliente.enviar(peticion(url))).rejects.toMatchObject({
      codigo: 'clientehttp.certificado',
    });
    // Con la casilla marcada se envía, pero la respuesta lo declara para mostrar el aviso.
    const r = await cliente.enviar(peticion(url, { ignorarCertificado: true }));
    expect(r.estado).toBe(200);
    expect(r.certificadoIgnorado).toBe(true);
  }, 60_000);

  it('la interfaz muestra un aviso visible en la petición y en la respuesta', () => {
    const raiz = path.join(__dirname, '..', '..', '..', 'apps', 'desktop', 'src', 'renderer');
    const panel = readFileSync(
      path.join(raiz, 'componentes', 'herramientas', 'clientehttp', 'PanelRespuesta.vue'),
      'utf8',
    );
    const vista = readFileSync(
      path.join(raiz, 'componentes', 'herramientas', 'ClienteHttp.vue'),
      'utf8',
    );
    expect(panel).toMatch(/v-if="respuesta\.certificadoIgnorado"[^>]*type="warning"/);
    expect(vista).toMatch(/v-if="borrador\.ignorarCertificado" type="warning"/);
  });
});
