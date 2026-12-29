import { createHash, createPublicKey, generateKeyPairSync } from 'node:crypto';
import forge from 'node-forge';
import { describe, expect, it } from 'vitest';
import {
  ClienteAcme,
  generarClaveCuentaAcme,
  type FetchLike,
  type RespuestaHttp,
} from '../src/tls/acme';
import { esErrorWolf } from '../src/errores';

/**
 * Pruebas del motor ACME (Let's Encrypt, DNS-01 comodín) contra un servidor ACME SIMULADO: no hay
 * red ni emisión real. Se comprueba el flujo (preparar → TXT → finalizar) y la criptografía (el
 * valor del TXT se recomputa aquí de forma independiente).
 */

const b64url = (b: Buffer | string): string =>
  (typeof b === 'string' ? Buffer.from(b) : b).toString('base64url');

/** Certificado autofirmado con una caducidad conocida, para que `finalizar` tenga qué descargar. */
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
  const sujeto = [{ name: 'commonName', value: 'midominio.com' }];
  cert.setSubject(sujeto);
  cert.setIssuer(sujeto);
  cert.sign(privada, forge.md.sha256.create());
  return forge.pki.certificateToPem(cert);
}

interface OpcionesServidor {
  identificadores?: string[];
  /** La autorización termina «invalid» (TXT no comprobado). */
  invalida?: boolean;
  /** Falla una vez con badNonce antes de aceptar newOrder. */
  badNonceUnaVez?: boolean;
  caducidad?: Date;
}

/** Construye un `fetch` que simula un servidor ACME y guarda lo que recibe para comprobarlo. */
function servidorAcme(o: OpcionesServidor = {}) {
  const base = 'https://acme.ejemplo';
  const identificadores = o.identificadores ?? ['*.midominio.com', 'midominio.com'];
  const caducidad = o.caducidad ?? new Date('2027-03-01T00:00:00Z');
  const certPem = certificadoFalso(caducidad);
  let nonce = 0;
  let badNoncePendiente = o.badNonceUnaVez === true;
  // Una autorización por identificador, con su token.
  const authz = identificadores.map((ident, i) => ({
    url: `${base}/authz/${i}`,
    identifier: ident.replace(/^\*\./, ''),
    token: `token-${i}-abcdef`,
    retada: false,
  }));
  const jwks: unknown[] = [];
  const retosAvisados: string[] = [];
  let finalizeCsr = '';

  const cab = (extra: Record<string, string> = {}): RespuestaHttp['headers'] => {
    const h: Record<string, string> = { 'replay-nonce': `nonce-${++nonce}`, ...extra };
    return { get: (n: string) => h[n.toLowerCase()] ?? null };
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

  const decod = (body: string | undefined) => {
    const jws = JSON.parse(body ?? '{}') as { protected: string; payload: string };
    const prot = JSON.parse(Buffer.from(jws.protected, 'base64url').toString()) as {
      jwk?: unknown;
      kid?: string;
      url?: string;
    };
    const payload = jws.payload
      ? JSON.parse(Buffer.from(jws.payload, 'base64url').toString())
      : null;
    return { prot, payload };
  };

  const fetch: FetchLike = async (url, init) => {
    const metodo = init?.method ?? 'GET';
    if (url.endsWith('/directory'))
      return json(200, {
        newNonce: `${base}/nonce`,
        newAccount: `${base}/acct`,
        newOrder: `${base}/order`,
        meta: { termsOfService: `${base}/terminos` },
      });
    if (url === `${base}/nonce`) return { status: 200, headers: cab(), text: async () => '' };
    if (url === `${base}/acct`) {
      const { prot } = decod(init?.body);
      jwks.push(prot.jwk);
      return json(200, { status: 'valid' }, { location: `${base}/acct/1` });
    }
    if (url === `${base}/order`) {
      if (badNoncePendiente) {
        badNoncePendiente = false;
        return json(400, { type: 'urn:ietf:params:acme:error:badNonce', detail: 'nonce viejo' });
      }
      return json(
        201,
        {
          status: 'pending',
          finalize: `${base}/finalize`,
          authorizations: authz.map((a) => a.url),
        },
        { location: `${base}/order/1` },
      );
    }
    for (const a of authz) {
      if (url === a.url) {
        const estado = o.invalida
          ? a.retada
            ? 'invalid'
            : 'pending'
          : a.retada
            ? 'valid'
            : 'pending';
        return json(200, {
          status: estado,
          identifier: { type: 'dns', value: a.identifier },
          wildcard: true,
          challenges: [
            {
              type: 'dns-01',
              url: `${a.url}/dns`,
              token: a.token,
              ...(estado === 'invalid' ? { error: { detail: 'no se encontró el TXT' } } : {}),
            },
          ],
        });
      }
      if (url === `${a.url}/dns` && metodo === 'POST') {
        a.retada = true;
        retosAvisados.push(a.url);
        return json(200, { type: 'dns-01', url: `${a.url}/dns`, status: 'processing' });
      }
    }
    if (url === `${base}/finalize`) {
      const { payload } = decod(init?.body);
      finalizeCsr = String((payload as { csr?: string }).csr ?? '');
      return json(200, { status: 'processing' });
    }
    if (url === `${base}/order/1`)
      return json(200, { status: 'valid', certificate: `${base}/cert/1` });
    if (url === `${base}/cert/1`) return { status: 200, headers: cab(), text: async () => certPem };
    return json(404, { detail: `sin ruta: ${url}` });
  };

  return {
    fetch,
    base,
    certPem,
    caducidad,
    authz,
    jwks,
    retosAvisados,
    get finalizeCsr() {
      return finalizeCsr;
    },
  };
}

const deps = (s: ReturnType<typeof servidorAcme>, extra = {}) => ({
  fetch: s.fetch,
  directorio: `${s.base}/directory`,
  esperar: async () => {},
  maxSondeos: 5,
  ...extra,
});

/** Recalcula el valor del TXT de forma independiente, para comprobar la criptografía del cliente. */
function txtEsperado(cuentaPem: string, token: string): string {
  const jwk = createPublicKey(cuentaPem).export({ format: 'jwk' }) as Record<string, string>;
  const canon = `{"crv":"${jwk.crv}","kty":"${jwk.kty}","x":"${jwk.x}","y":"${jwk.y}"}`;
  const huella = b64url(createHash('sha256').update(canon).digest());
  return b64url(createHash('sha256').update(`${token}.${huella}`).digest());
}

describe('motor ACME (Let’s Encrypt DNS-01 comodín)', () => {
  it('preparar: devuelve el TXT exacto de _acme-challenge con el valor correcto', async () => {
    const s = servidorAcme({ identificadores: ['*.midominio.com'] });
    const clave = generarClaveCuentaAcme();
    const cliente = new ClienteAcme(deps(s, { claveCuentaPem: clave }));
    const prep = await cliente.preparar(['*.midominio.com']);

    expect(prep.cuentaPem).toBe(clave);
    expect(prep.terminos).toBe(`${s.base}/terminos`);
    expect(prep.pedidoUrl).toBe(`${s.base}/order/1`);
    expect(prep.retos).toHaveLength(1);
    expect(prep.retos[0]).toMatchObject({ nombre: '_acme-challenge.midominio.com', tipo: 'TXT' });
    // La criptografía: el valor del TXT coincide con el recalculado aquí.
    expect(prep.retos[0]!.valor).toBe(txtEsperado(clave, s.authz[0]!.token));
  });

  it('comodín + base: dos autorizaciones del mismo dominio dan dos TXT con el mismo nombre', async () => {
    const s = servidorAcme({ identificadores: ['*.midominio.com', 'midominio.com'] });
    const cliente = new ClienteAcme(deps(s));
    const prep = await cliente.preparar(['*.midominio.com', 'midominio.com']);
    expect(prep.retos).toHaveLength(2);
    expect(new Set(prep.retos.map((r) => r.nombre))).toEqual(
      new Set(['_acme-challenge.midominio.com']),
    );
    expect(prep.retos[0]!.valor).not.toBe(prep.retos[1]!.valor);
  });

  it('finalizar: emite el certificado, con su clave y su caducidad; el CSR lleva los dominios', async () => {
    const s = servidorAcme();
    const cliente = new ClienteAcme(deps(s));
    await cliente.preparar(['*.midominio.com', 'midominio.com']);
    const cert = await cliente.finalizar();

    expect(cert.certPem).toContain('BEGIN CERTIFICATE');
    expect(cert.keyPem).toContain('BEGIN RSA PRIVATE KEY');
    expect(cert.caducidad.getTime()).toBe(s.caducidad.getTime());
    // Se avisó a los dos retos.
    expect(s.retosAvisados).toHaveLength(2);
    // El CSR (base64url, DER) incluye los dos dominios en el SAN.
    const der = forge.util.createBuffer(Buffer.from(s.finalizeCsr, 'base64url').toString('binary'));
    const csr = forge.pki.certificationRequestFromAsn1(forge.asn1.fromDer(der));
    const san = csr
      .getAttribute({ name: 'extensionRequest' })
      ?.extensions?.find((e: { name?: string }) => e.name === 'subjectAltName') as
      { altNames?: { value: string }[] } | undefined;
    const nombres = (san?.altNames ?? []).map((a) => a.value);
    expect(new Set(nombres)).toEqual(new Set(['*.midominio.com', 'midominio.com']));
  });

  it('si Let’s Encrypt no valida el TXT, lanza acme.dns_sin_verificar', async () => {
    const s = servidorAcme({ invalida: true });
    const cliente = new ClienteAcme(deps(s));
    await cliente.preparar(['*.midominio.com', 'midominio.com']);
    await expect(cliente.finalizar()).rejects.toSatisfy(
      (e) => esErrorWolf(e) && e.codigo === 'acme.dns_sin_verificar',
    );
  });

  it('reintenta una vez si el nonce venció (badNonce)', async () => {
    const s = servidorAcme({ badNonceUnaVez: true });
    const cliente = new ClienteAcme(deps(s));
    const prep = await cliente.preparar(['*.midominio.com']);
    expect(prep.pedidoUrl).toBe(`${s.base}/order/1`);
  });

  it('genera una clave de cuenta propia si no se le pasa ninguna', async () => {
    const s = servidorAcme({ identificadores: ['*.midominio.com'] });
    const cliente = new ClienteAcme(deps(s));
    const prep = await cliente.preparar(['*.midominio.com']);
    expect(prep.cuentaPem).toContain('BEGIN PRIVATE KEY');
    // La cuenta se registró con su clave pública (jwk) en newAccount.
    expect(s.jwks[0]).toMatchObject({ kty: 'EC', crv: 'P-256' });
  });

  it('rechaza un dominio no válido antes de tocar la red', async () => {
    const s = servidorAcme();
    const cliente = new ClienteAcme(deps(s));
    await expect(cliente.preparar(['no válido'])).rejects.toThrow();
  });
});
