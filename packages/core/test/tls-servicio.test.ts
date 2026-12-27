import { generateKeyPairSync } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import forge from 'node-forge';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Rutas } from '../src/rutas';
import { ServicioAcme } from '../src/tls/servicio';
import type { FetchLike, RespuestaHttp } from '../src/tls/acme';

/**
 * Servicio de alto nivel de Let's Encrypt: une motor + almacén y conserva la emisión entre los dos
 * pasos. Se prueba contra un servidor ACME simulado y una carpeta de datos temporal real.
 */

function certificadoFalso(caducidad: Date): string {
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const privada = forge.pki.privateKeyFromPem(
    privateKey.export({ type: 'pkcs1', format: 'pem' }) as string,
  ) as forge.pki.rsa.PrivateKey;
  const cert = forge.pki.createCertificate();
  cert.publicKey = forge.pki.setRsaPublicKey(privada.n, privada.e);
  cert.serialNumber = '01';
  cert.validity.notBefore = new Date(caducidad.getTime() - 90 * 86_400_000);
  cert.validity.notAfter = caducidad;
  const s = [{ name: 'commonName', value: 'midominio.com' }];
  cert.setSubject(s);
  cert.setIssuer(s);
  cert.sign(privada, forge.md.sha256.create());
  return forge.pki.certificateToPem(cert);
}

/** Servidor ACME simulado mínimo para un comodín, que cuenta cuántas cuentas se crean. */
function servidor(caducidad: Date) {
  const base = 'https://acme.sim';
  let nonce = 0;
  let cuentasCreadas = 0;
  let retada = false;
  const certPem = certificadoFalso(caducidad);
  const cab = (extra: Record<string, string> = {}) => {
    const h: Record<string, string> = { 'replay-nonce': `n-${++nonce}`, ...extra };
    return { get: (k: string) => h[k.toLowerCase()] ?? null };
  };
  const json = (
    status: number,
    cuerpo: unknown,
    extra?: Record<string, string>,
  ): RespuestaHttp => ({
    status,
    headers: cab(extra),
    text: async () => JSON.stringify(cuerpo),
  });
  const fetch: FetchLike = async (url, init) => {
    const m = init?.method ?? 'GET';
    if (url.endsWith('/directory'))
      return json(200, {
        newNonce: `${base}/nonce`,
        newAccount: `${base}/acct`,
        newOrder: `${base}/order`,
        meta: { termsOfService: `${base}/tos` },
      });
    if (url === `${base}/nonce`) return { status: 200, headers: cab(), text: async () => '' };
    if (url === `${base}/acct`) {
      cuentasCreadas++;
      return json(200, {}, { location: `${base}/acct/1` });
    }
    if (url === `${base}/order`)
      return json(
        201,
        { status: 'pending', finalize: `${base}/finalize`, authorizations: [`${base}/authz/0`] },
        { location: `${base}/order/1` },
      );
    if (url === `${base}/authz/0`)
      return json(200, {
        status: retada ? 'valid' : 'pending',
        identifier: { type: 'dns', value: 'midominio.com' },
        wildcard: true,
        challenges: [{ type: 'dns-01', url: `${base}/authz/0/dns`, token: 'tok-abcdef' }],
      });
    if (url === `${base}/authz/0/dns` && m === 'POST') {
      retada = true;
      return json(200, { status: 'processing' });
    }
    if (url === `${base}/finalize`) return json(200, { status: 'processing' });
    if (url === `${base}/order/1`)
      return json(200, { status: 'valid', certificate: `${base}/cert/1` });
    if (url === `${base}/cert/1`) return { status: 200, headers: cab(), text: async () => certPem };
    return json(404, { detail: url });
  };
  return { fetch, base, cuentas: () => cuentasCreadas };
}

describe('ServicioAcme (motor + almacén)', () => {
  let dir: string;
  let rutas: Rutas;
  beforeEach(async () => {
    dir = await mkdtemp(path.join(tmpdir(), 'wc-acme-serv-'));
    rutas = new Rutas(dir);
  });
  afterEach(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  // El `fetch` inyectado atiende la primera llamada al directorio (la URL de pruebas de Let's
  // Encrypt termina en «/directory») y a partir de ahí el cliente sigue las URL que ese directorio
  // devuelve (todas del simulado), así que el global nunca se usa.
  const deps = (s: ReturnType<typeof servidor>) => ({
    rutas,
    fetch: s.fetch,
    ahora: () => new Date('2027-01-01T00:00:00Z'),
    // En pruebas no se ajusta la ACL real del sistema.
    proteger: async () => {},
  });

  it('prepara, finaliza y guarda el certificado de extremo a extremo', async () => {
    const s = servidor(new Date('2027-04-01T00:00:00Z'));
    const serv = new ServicioAcme(deps(s));
    const prep = await serv.preparar(['*.midominio.com'], true);
    expect(prep.retos).toHaveLength(1);
    expect(prep.retos[0]!.nombre).toBe('_acme-challenge.midominio.com');
    expect(prep.pruebas).toBe(true);
    expect(serv.estadoPreparacion()).not.toBeNull();

    const cert = await serv.finalizar();
    expect(cert.id).toBe('midominio.com');
    expect(cert.caducidad).toBe('2027-04-01T00:00:00.000Z');
    expect(cert.diasRestantes).toBe(90);
    expect(serv.estadoPreparacion()).toBeNull();

    const lista = await serv.listar();
    expect(lista.map((c) => c.id)).toEqual(['midominio.com']);

    // vencimientos() da la misma forma que la fuente de HTTPS, para el centro de avisos.
    expect(await serv.vencimientos()).toEqual([{ id: 'midominio.com', dias: 90 }]);
  });

  it('reutiliza la clave de la cuenta en una segunda preparación', async () => {
    const s = servidor(new Date('2027-04-01T00:00:00Z'));
    const serv = new ServicioAcme(deps(s));
    await serv.preparar(['*.uno.com'], true);
    await serv.preparar(['*.dos.com'], true);
    // La segunda vez la clave ya estaba guardada; el servidor registró la cuenta las dos veces con
    // la MISMA clave (el almacén solo guarda una), y la clave persiste en disco.
    expect(existsSync(rutas.acmeCuenta())).toBe(true);
    expect(s.cuentas()).toBe(2);
  });

  it('cancelar descarta la emisión en curso', async () => {
    const s = servidor(new Date('2027-04-01T00:00:00Z'));
    const serv = new ServicioAcme(deps(s));
    await serv.preparar(['*.midominio.com'], true);
    serv.cancelar();
    expect(serv.estadoPreparacion()).toBeNull();
    await expect(serv.finalizar()).rejects.toThrow();
  });

  it('el valor del TXT es base64url no vacío', async () => {
    const s = servidor(new Date('2027-04-01T00:00:00Z'));
    const serv = new ServicioAcme(deps(s));
    const prep = await serv.preparar(['*.midominio.com'], true);
    expect(prep.retos[0]!.valor).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it('lee el enlace a los términos del directorio sin crear cuenta ni pedido', async () => {
    const s = servidor(new Date('2027-04-01T00:00:00Z'));
    const serv = new ServicioAcme(deps(s));
    const url = await serv.terminos(true);
    expect(url).toBe(`${s.base}/tos`);
    // No se registró ninguna cuenta al solo consultar los términos.
    expect(s.cuentas()).toBe(0);
  });
});
