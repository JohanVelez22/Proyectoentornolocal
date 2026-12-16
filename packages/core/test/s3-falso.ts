import { createHash } from 'node:crypto';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { firmarSigV4, type CredencialesS3 } from '../src/copias/s3';

/**
 * Servidor S3 FALSO para las pruebas de G3d: solo escucha en 127.0.0.1, guarda los objetos en
 * memoria y rehace la firma SigV4 de cada petición. Nunca se habla con una nube real.
 */
const CRED_POR_DEFECTO: CredencialesS3 = {
  clave: 'AKIAIOSFODNN7EXAMPLE',
  secreta: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY',
};

/** Servidor S3 falso: guarda objetos en memoria y comprueba la firma y la integridad de cada PUT. */
export function servidorS3Falso(cred: CredencialesS3 = CRED_POR_DEFECTO): {
  iniciar(): Promise<string>;
  cerrar(): Promise<void>;
  objetos: Map<string, Buffer>;
  peticiones: { metodo: string; url: string; autorizacion: string }[];
  rechazarFirma: boolean;
} {
  const objetos = new Map<string, Buffer>();
  const peticiones: { metodo: string; url: string; autorizacion: string }[] = [];
  const estado = { rechazarFirma: false };
  const srv = http.createServer((req, res) => {
    const trozos: Buffer[] = [];
    req.on('data', (t: Buffer) => trozos.push(t));
    req.on('end', () => {
      const cuerpo = Buffer.concat(trozos);
      const u = new URL(req.url ?? '/', 'http://127.0.0.1');
      const autorizacion = String(req.headers['authorization'] ?? '');
      peticiones.push({ metodo: req.method ?? '', url: req.url ?? '', autorizacion });
      // La firma se rehace con lo que llegó: método, ruta, consulta y cabeceras firmadas.
      const firmadas = /SignedHeaders=([^,]+)/.exec(autorizacion)?.[1]?.split(';') ?? [];
      const cab: Record<string, string> = {};
      for (const k of firmadas) {
        if (k !== 'host' && k !== 'x-amz-date' && k !== 'x-amz-content-sha256') {
          cab[k] = String(req.headers[k] ?? '');
        }
      }
      const consulta: Record<string, string> = {};
      for (const [k, v] of u.searchParams) consulta[k] = v;
      const fecha = String(req.headers['x-amz-date'] ?? '');
      const iso = `${fecha.slice(0, 4)}-${fecha.slice(4, 6)}-${fecha.slice(6, 8)}T${fecha.slice(9, 11)}:${fecha.slice(11, 13)}:${fecha.slice(13, 15)}Z`;
      const esperada = firmarSigV4(
        {
          metodo: req.method ?? '',
          host: String(req.headers['host']),
          ruta: decodeURIComponent(u.pathname),
          consulta,
          cabeceras: cab,
          hashCarga: String(req.headers['x-amz-content-sha256']),
          region: 'eu-test-1',
          fecha: new Date(iso),
        },
        cred,
      )['authorization'];
      if (estado.rechazarFirma || esperada !== autorizacion) {
        res.writeHead(403, { 'content-type': 'application/xml' });
        res.end('<Error><Code>SignatureDoesNotMatch</Code><Message>no</Message></Error>');
        return;
      }
      const partes = decodeURIComponent(u.pathname).split('/').filter(Boolean);
      const bucket = partes.shift();
      const clave = partes.join('/');
      if (bucket !== 'copias-wc') {
        res.writeHead(404);
        res.end('<Error><Code>NoSuchBucket</Code></Error>');
        return;
      }
      if (req.method === 'PUT') {
        const sha = createHash('sha256').update(cuerpo).digest('hex');
        const md5 = createHash('md5').update(cuerpo).digest('base64');
        if (sha !== req.headers['x-amz-content-sha256'] || md5 !== req.headers['content-md5']) {
          res.writeHead(400);
          res.end('<Error><Code>BadDigest</Code></Error>');
          return;
        }
        objetos.set(clave, cuerpo);
        res.writeHead(200, { etag: `"${createHash('md5').update(cuerpo).digest('hex')}"` });
        res.end();
        return;
      }
      if (req.method === 'DELETE') {
        objetos.delete(clave);
        res.writeHead(204);
        res.end();
        return;
      }
      if (req.method === 'GET' && clave === '') {
        const prefijo = u.searchParams.get('prefix') ?? '';
        const lista = [...objetos.entries()].filter(([k]) => k.startsWith(prefijo));
        const xml = `<?xml version="1.0"?><ListBucketResult><IsTruncated>false</IsTruncated>${lista
          .map(([k, v]) => `<Contents><Key>${k}</Key><Size>${v.length}</Size></Contents>`)
          .join('')}</ListBucketResult>`;
        res.writeHead(200, { 'content-type': 'application/xml' });
        res.end(xml);
        return;
      }
      if (req.method === 'GET') {
        const o = objetos.get(clave);
        if (!o) {
          res.writeHead(404);
          res.end('<Error><Code>NoSuchKey</Code></Error>');
          return;
        }
        res.writeHead(200);
        res.end(o);
        return;
      }
      res.writeHead(405);
      res.end();
    });
  });
  return {
    objetos,
    peticiones,
    get rechazarFirma() {
      return estado.rechazarFirma;
    },
    set rechazarFirma(v: boolean) {
      estado.rechazarFirma = v;
    },
    iniciar: () =>
      new Promise((resolve) =>
        srv.listen(0, '127.0.0.1', () =>
          resolve(`http://127.0.0.1:${(srv.address() as AddressInfo).port}`),
        ),
      ),
    cerrar: () => new Promise((resolve) => srv.close(() => resolve())),
  };
}
