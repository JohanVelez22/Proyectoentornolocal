import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ErrorWolf } from '../src/errores';
import {
  ClienteS3,
  firmarSigV4,
  validarDestinoS3,
  validarEndpoint,
  validarPrefijo,
} from '../src/copias/s3';
import type { DestinoS3 } from '../src/copias/tipos';
import { servidorS3Falso } from './s3-falso';

/**
 * S3 de G3d: la firma SigV4 contra el ejemplo publicado por AWS y el cliente contra un servidor
 * FALSO en 127.0.0.1 dentro de la prueba (nunca se habla con una nube de verdad).
 */
export const CRED = {
  clave: 'AKIAIOSFODNN7EXAMPLE',
  secreta: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY',
};

describe('firma SigV4', () => {
  it('coincide con el ejemplo «GET Object» de la documentación de AWS', () => {
    const cab = firmarSigV4(
      {
        metodo: 'GET',
        host: 'examplebucket.s3.amazonaws.com',
        ruta: '/test.txt',
        consulta: {},
        cabeceras: { range: 'bytes=0-9' },
        hashCarga: createHash('sha256').update('').digest('hex'),
        region: 'us-east-1',
        fecha: new Date('2013-05-24T00:00:00Z'),
      },
      CRED,
    );
    expect(cab['authorization']).toBe(
      'AWS4-HMAC-SHA256 Credential=AKIAIOSFODNN7EXAMPLE/20130524/us-east-1/s3/aws4_request, SignedHeaders=host;range;x-amz-content-sha256;x-amz-date, Signature=f0e8bdb87c964420e857bd35b5d6ed310bd44f0170aba48dd91039c6036bdb41',
    );
  });

  it('coincide con el ejemplo «GET Bucket (List Objects)» de AWS', () => {
    const cab = firmarSigV4(
      {
        metodo: 'GET',
        host: 'examplebucket.s3.amazonaws.com',
        ruta: '/',
        consulta: { 'max-keys': '2', prefix: 'J' },
        cabeceras: {},
        hashCarga: createHash('sha256').update('').digest('hex'),
        region: 'us-east-1',
        fecha: new Date('2013-05-24T00:00:00Z'),
      },
      CRED,
    );
    expect(cab['authorization']).toMatch(
      /Signature=34b48302e7b5fa45bde8084f4b7868a86f0a534bc59db6670ed5711ef69dc6f7$/,
    );
  });
});

describe('validación del destino S3', () => {
  it('solo HTTPS, salvo 127.0.0.1 o localhost', () => {
    expect(validarEndpoint('https://s3.eu-west-1.amazonaws.com')).toBe(
      'https://s3.eu-west-1.amazonaws.com',
    );
    expect(validarEndpoint('http://127.0.0.1:9000')).toBe('http://127.0.0.1:9000');
    expect(validarEndpoint('http://[::1]:9000/')).toBe('http://[::1]:9000');
    const codigo = (f: () => unknown): string => {
      try {
        f();
      } catch (e) {
        return (e as ErrorWolf).codigo;
      }
      return 'sin error';
    };
    expect(codigo(() => validarEndpoint('http://s3.example.com'))).toBe('copias.s3_sin_https');
    expect(codigo(() => validarEndpoint('http://192.168.1.5:9000'))).toBe('copias.s3_sin_https');
    // localhost pasa por el archivo hosts: sin HTTPS solo valen las IP de bucle local.
    expect(codigo(() => validarEndpoint('http://localhost:9000'))).toBe('copias.s3_sin_https');
    // Sin HTTPS, el estilo de host virtual (bucket.127.0.0.1) iría al DNS: se rechaza.
    const local = { endpoint: 'http://127.0.0.1:9000', region: 'eu-1', bucket: 'b1b' };
    expect(validarDestinoS3({ ...local, estiloRuta: true }).estiloRuta).toBe(true);
    expect(codigo(() => validarDestinoS3({ ...local, estiloRuta: false }))).toBe(
      'copias.s3_invalido',
    );
    expect(
      codigo(
        () =>
          new ClienteS3(
            { tipo: 's3', ...local, prefijo: '', estiloRuta: false },
            { clave: 'CLAVE1234', secreta: 'secreta1234' },
          ),
      ),
    ).toBe('copias.s3_invalido');
    expect(
      validarDestinoS3({
        endpoint: 'https://s3.example.com',
        region: 'eu-1',
        bucket: 'b1b',
        estiloRuta: false,
      }).estiloRuta,
    ).toBe(false);
    expect(codigo(() => validarEndpoint('https://clave:secreta@s3.example.com'))).toBe(
      'copias.s3_invalido',
    );
    expect(codigo(() => validarEndpoint('https://s3.example.com/otra/ruta'))).toBe(
      'copias.s3_invalido',
    );
    expect(codigo(() => validarEndpoint('ftp://s3.example.com'))).toBe('copias.s3_invalido');
    expect(codigo(() => validarPrefijo('a/../b'))).toBe('copias.s3_invalido');
    expect(validarPrefijo('/copias/equipo')).toBe('copias/equipo/');
    expect(validarPrefijo('')).toBe('');
    expect(
      codigo(() => validarDestinoS3({ endpoint: 'https://x.y', region: 'EU', bucket: 'b1b' })),
    ).toBe('copias.s3_invalido');
  });
});

describe('cliente S3 contra un servidor falso en 127.0.0.1', () => {
  let s3: ReturnType<typeof servidorS3Falso>;
  let destino: DestinoS3;
  let dir: string;

  beforeEach(async () => {
    s3 = servidorS3Falso();
    const url = await s3.iniciar();
    destino = {
      tipo: 's3',
      endpoint: url,
      region: 'eu-test-1',
      bucket: 'copias-wc',
      prefijo: 'equipo uno/',
      estiloRuta: true,
    };
    dir = mkdtempSync(path.join(os.tmpdir(), 'pel-s3-'));
  });
  afterEach(async () => {
    await s3.cerrar();
    await rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  });

  it('sube con firma, SHA-256 y MD5; lista, baja y borra', async () => {
    const c = new ClienteS3(destino, CRED);
    await c.probar();
    const archivo = path.join(dir, 'a.zip');
    writeFileSync(archivo, 'contenido de la copia');
    const datos = readFileSync(archivo);
    await c.subir(archivo, 'wolfcore-copia-20261201-100000-aaaaaaaa-completa.zip', {
      sha256: createHash('sha256').update(datos).digest('hex'),
      md5: createHash('md5').update(datos).digest('hex'),
    });
    expect([...s3.objetos.keys()]).toEqual([
      'equipo uno/wolfcore-copia-20261201-100000-aaaaaaaa-completa.zip',
    ]);
    expect(await c.listar('wolfcore-copia-')).toEqual([
      { nombre: 'wolfcore-copia-20261201-100000-aaaaaaaa-completa.zip', bytes: datos.length },
    ]);
    const bajado = path.join(dir, 'b.zip');
    await c.bajar('wolfcore-copia-20261201-100000-aaaaaaaa-completa.zip', bajado);
    expect(readFileSync(bajado, 'utf8')).toBe('contenido de la copia');
    await c.borrar('wolfcore-copia-20261201-100000-aaaaaaaa-completa.zip');
    expect(s3.objetos.size).toBe(0);
    // Ninguna petición llevó la clave secreta (ni en la URL ni en las cabeceras).
    for (const p of s3.peticiones) {
      expect(p.url).not.toContain(CRED.secreta);
      expect(p.autorizacion).not.toContain(CRED.secreta);
      expect(p.url).not.toContain(CRED.clave);
    }
  });

  it('la descarga no pasa del tope (tamaño del listado + margen)', async () => {
    const c = new ClienteS3(destino, CRED);
    const archivo = path.join(dir, 'a.zip');
    writeFileSync(archivo, 'contenido de la copia');
    const datos = readFileSync(archivo);
    const nombre = 'wolfcore-copia-20261201-100000-aaaaaaaa-completa.zip';
    await c.subir(archivo, nombre, {
      sha256: createHash('sha256').update(datos).digest('hex'),
      md5: createHash('md5').update(datos).digest('hex'),
    });
    const bajado = path.join(dir, 'b.zip');
    const e = await c.bajar(nombre, bajado, 5).catch((x: unknown) => x);
    expect((e as ErrorWolf).codigo).toBe('copias.copia_danada');
    expect(existsSync(bajado)).toBe(false);
    await c.bajar(nombre, bajado, datos.length);
    expect(readFileSync(bajado, 'utf8')).toBe('contenido de la copia');
  });

  it('claves rechazadas y bucket que no existe: errores del catálogo, sin texto del servidor', async () => {
    s3.rechazarFirma = true;
    const e1 = await new ClienteS3(destino, CRED).probar().catch((e: unknown) => e);
    expect((e1 as ErrorWolf).codigo).toBe('copias.s3_credenciales');
    expect(String((e1 as Error).message)).not.toContain('SignatureDoesNotMatch');
    s3.rechazarFirma = false;
    const e2 = await new ClienteS3({ ...destino, bucket: 'otro-bucket' }, CRED)
      .probar()
      .catch((e: unknown) => e);
    expect((e2 as ErrorWolf).codigo).toBe('copias.s3_no_existe');
    const e3 = await new ClienteS3(destino, { ...CRED, secreta: 'otra-secreta-mala' })
      .probar()
      .catch((e: unknown) => e);
    expect((e3 as ErrorWolf).codigo).toBe('copias.s3_credenciales');
    expect(JSON.stringify(e3)).not.toContain('otra-secreta-mala');
  });

  it('sin servidor: error de red del catálogo', async () => {
    await s3.cerrar();
    s3 = servidorS3Falso();
    await s3.iniciar();
    const e = await new ClienteS3({ ...destino, endpoint: 'http://127.0.0.1:1' }, CRED)
      .probar()
      .catch((x: unknown) => x);
    expect((e as ErrorWolf).codigo).toBe('copias.s3_red');
  });
});
