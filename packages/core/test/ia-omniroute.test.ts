import net from 'node:net';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  detectarOmniRoute,
  PUERTO_OMNIROUTE,
  sondearPuertoLocal,
  URL_BASE_OMNIROUTE,
} from '../src/ia/omniroute';
import { validarUrlBase } from '../src/ia/proveedores';

const temporales: string[] = [];
afterEach(async () => {
  for (const d of temporales.splice(0))
    await rm(d, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});
async function prefijoCon(
  paquete: Record<string, unknown> | null,
  sub = 'node_modules',
): Promise<string> {
  const p = await mkdtemp(path.join(tmpdir(), 'wc-omni-'));
  temporales.push(p);
  if (paquete) {
    const dir = path.join(p, sub, 'omniroute');
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, 'package.json'), JSON.stringify(paquete));
  }
  return p;
}

describe('detectarOmniRoute (G1b)', () => {
  it('la URL base que ofrece es la documentada, local y válida para un proveedor', () => {
    expect(PUERTO_OMNIROUTE).toBe(20128);
    expect(URL_BASE_OMNIROUTE).toBe('http://127.0.0.1:20128/v1');
    expect(() => validarUrlBase(URL_BASE_OMNIROUTE)).not.toThrow();
  });

  it('encuentra el paquete en el npm global y lee su versión', async () => {
    const p = await prefijoCon({ name: 'omniroute', version: '3.8.54' });
    const e = await detectarOmniRoute({ carpetasNpmGlobal: () => [p], sondear: async () => false });
    expect(e).toMatchObject({ instalado: true, version: '3.8.54', escuchando: false });
  });

  it('también lo encuentra en lib/node_modules (npm de Linux y macOS)', async () => {
    const p = await prefijoCon(
      { name: 'omniroute', version: '1.0.0' },
      path.join('lib', 'node_modules'),
    );
    const e = await detectarOmniRoute({ carpetasNpmGlobal: () => [p], sondear: async () => false });
    expect(e.instalado).toBe(true);
  });

  it('un paquete con otro nombre o sin el paquete no cuenta como instalado', async () => {
    const otro = await prefijoCon({ name: 'omniroute-falso', version: '9.9.9' });
    const vacio = await prefijoCon(null);
    const e = await detectarOmniRoute({
      carpetasNpmGlobal: () => [otro, vacio, path.join(vacio, 'no-existe')],
      sondear: async () => false,
    });
    expect(e).toMatchObject({ instalado: false, version: null });
  });

  it('un package.json roto no hace fallar la detección', async () => {
    const p = await mkdtemp(path.join(tmpdir(), 'wc-omni-'));
    temporales.push(p);
    await mkdir(path.join(p, 'node_modules', 'omniroute'), { recursive: true });
    await writeFile(path.join(p, 'node_modules', 'omniroute', 'package.json'), '{no es json');
    const e = await detectarOmniRoute({ carpetasNpmGlobal: () => [p], sondear: async () => false });
    expect(e.instalado).toBe(false);
  });

  it('sondea solo el puerto documentado y dice si escucha; un fallo del sondeo es «no escucha»', async () => {
    const vistos: number[] = [];
    const si = await detectarOmniRoute({
      carpetasNpmGlobal: () => [],
      sondear: async (puerto) => {
        vistos.push(puerto);
        return true;
      },
    });
    expect(si.escuchando).toBe(true);
    expect(vistos).toEqual([20128]);
    const roto = await detectarOmniRoute({
      carpetasNpmGlobal: () => [],
      sondear: async () => {
        throw new Error('x');
      },
    });
    expect(roto.escuchando).toBe(false);
  });
});

describe('sondearPuertoLocal', () => {
  it('detecta un puerto abierto en 127.0.0.1 y uno cerrado', async () => {
    const servidor = net.createServer((s) => s.end());
    await new Promise<void>((ok) => servidor.listen(0, '127.0.0.1', ok));
    const { port } = servidor.address() as net.AddressInfo;
    try {
      expect(await sondearPuertoLocal(port)).toBe(true);
    } finally {
      await new Promise((ok) => servidor.close(ok));
    }
    expect(await sondearPuertoLocal(port)).toBe(false);
  });
});
