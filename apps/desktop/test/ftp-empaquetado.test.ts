import { createRequire } from 'node:module';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Client } from 'basic-ftp';
import { build } from 'vite';
import { afterAll, describe, expect, it } from 'vitest';
import config from '../electron.vite.config';

/**
 * G0: el FTP del instalador fallaba en LIST con «moment2.utc is not a function» porque, al
 * empaquetarse el proceso principal, `require('moment')` devolvía el módulo ESM sin `utc`. La
 * prueba empaqueta el servidor FTP con la misma resolución que el proceso principal y lista.
 */
function puertoLibre(): Promise<number> {
  return new Promise((ok, mal) => {
    const s = createServer();
    s.once('error', mal);
    s.listen(0, '127.0.0.1', () => {
      const p = (s.address() as { port: number }).port;
      s.close(() => ok(p));
    });
  });
}

const carpetas: string[] = [];
afterAll(async () => {
  for (const c of carpetas)
    await rm(c, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

describe('FTP empaquetado como el proceso principal', () => {
  it('lista y da la fecha de un archivo (usa moment)', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'wc-ftp-emp-'));
    carpetas.push(dir);
    const sitio = join(dir, 'sitio');
    const { mkdir } = await import('node:fs/promises');
    await mkdir(sitio);
    await writeFile(join(sitio, 'a.txt'), 'hola');
    await build({
      configFile: false,
      logLevel: 'silent',
      resolve: { alias: config.main?.resolve?.alias as never },
      ssr: { noExternal: true, external: ['koffi'] },
      build: {
        ssr: join(__dirname, '../../../packages/core/src/ftp/servidorFtp.ts'),
        outDir: join(dir, 'out'),
        minify: false,
        rollupOptions: { external: ['koffi'], output: { format: 'cjs', entryFileNames: 'f.cjs' } },
      },
    });
    const { ServidorFtp } = createRequire(import.meta.url)(join(dir, 'out', 'f.cjs')) as {
      ServidorFtp: typeof import('@pel/core/src/ftp/servidorFtp').ServidorFtp;
    };
    const puerto = await puertoLibre();
    const pasivo = await puertoLibre();
    const cfg = {
      ftp: { puerto, redLocal: false, pasivos: [pasivo, pasivo + 5] },
      sitios: [
        { id: 's1', carpeta: sitio, ftp: { activo: true, usuario: 's1', soloLectura: false } },
      ],
    };
    const s = new ServidorFtp({
      leerConfig: async () => cfg as never,
      modificarConfig: async (f) => f(cfg as never),
      credenciales: {
        leer: async () => ({ usuario: 's1', clave: 'clave-de-prueba-123' }),
        guardar: async () => undefined,
        borrar: async () => undefined,
      },
    });
    await s.iniciar();
    const c = new Client(10_000);
    try {
      await c.access({
        host: '127.0.0.1',
        port: puerto,
        user: 's1',
        password: 'clave-de-prueba-123',
      });
      expect((await c.list()).map((x) => x.name)).toEqual(['a.txt']);
      expect(await c.lastMod('a.txt')).toBeInstanceOf(Date);
    } finally {
      c.close();
      await s.detener();
    }
  }, 60_000);
});
