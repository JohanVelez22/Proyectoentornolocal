import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  crearClaveOmniRoute,
  generarClaveOmniRoute,
  ID_SECRETO_OMNIROUTE,
} from '../src/main/claveOmniRoute';
import { AlmacenSecretos, type CifradoSeguro } from '../src/main/secretos';

const temporales: string[] = [];
afterEach(async () => {
  for (const d of temporales.splice(0))
    await rm(d, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

/** Cifrado falso reversible: el archivo nunca contiene el texto en claro. */
const cifrado: CifradoSeguro = {
  isEncryptionAvailable: () => true,
  encryptString: (t) => Buffer.from(`cifrado:${Buffer.from(t).toString('hex')}`),
  decryptString: (b) => Buffer.from(b.toString().slice(8), 'hex').toString(),
};

async function almacen(c: CifradoSeguro = cifrado): Promise<{ a: AlmacenSecretos; dir: string }> {
  const dir = await mkdtemp(path.join(tmpdir(), 'wc-omni-clave-'));
  temporales.push(dir);
  return { a: new AlmacenSecretos(dir, null, c), dir };
}

describe('clave de OmniRoute (proceso principal)', () => {
  it('es aleatoria, de 32 bytes o más y con forma que el registro enmascara', () => {
    const a = generarClaveOmniRoute();
    const b = generarClaveOmniRoute();
    expect(a).not.toBe(b);
    expect(a).toMatch(/^sk-wolfcore-[A-Za-z0-9_-]{43}$/);
    expect(Buffer.from(a.slice('sk-wolfcore-'.length), 'base64url')).toHaveLength(32);
  });

  it('se genera una sola vez, se guarda cifrada y se reutiliza', async () => {
    const { a, dir } = await almacen();
    const generar = vi.fn(generarClaveOmniRoute);
    const primera = await crearClaveOmniRoute(a, generar)();
    // Otra instancia (otro arranque de la app) reutiliza la guardada.
    const segunda = await crearClaveOmniRoute(a, generar)();
    expect(segunda).toBe(primera);
    expect(generar).toHaveBeenCalledTimes(1);
    expect(await a.leer(ID_SECRETO_OMNIROUTE)).toBe(primera);
    const archivos = await readdir(dir);
    expect(archivos).toEqual(['omniroute.bin']);
    expect(await readFile(path.join(dir, 'omniroute.bin'), 'utf8')).not.toContain(primera);
  });

  it('dos peticiones a la vez comparten la misma generación', async () => {
    const { a } = await almacen();
    const generar = vi.fn(generarClaveOmniRoute);
    const obtener = crearClaveOmniRoute(a, generar);
    const [x, y] = await Promise.all([obtener(), obtener()]);
    expect(x).toBe(y);
    expect(generar).toHaveBeenCalledTimes(1);
  });

  it('sin cifrado del sistema no hay clave (y nunca se guarda en claro)', async () => {
    const { a, dir } = await almacen({ ...cifrado, isEncryptionAvailable: () => false });
    await expect(crearClaveOmniRoute(a)()).rejects.toMatchObject({
      codigo: 'secretos.sin_cifrado',
    });
    expect(await readdir(dir)).toEqual([]);
  });

  it('una guardada ilegible se reemplaza por una nueva', async () => {
    const { a, dir } = await almacen();
    await a.guardar(ID_SECRETO_OMNIROUTE, 'sk-wolfcore-vieja-0123456789abcdefghijklmnopqrstuvwxyz');
    const roto = new AlmacenSecretos(dir, null, {
      ...cifrado,
      decryptString: () => {
        throw new Error('no');
      },
    });
    const nueva = await crearClaveOmniRoute(
      roto,
      () => 'sk-wolfcore-nueva-0123456789abcdefghijklmnop',
    )();
    expect(nueva).toBe('sk-wolfcore-nueva-0123456789abcdefghijklmnop');
  });

  it('el proceso principal la pasa al núcleo, nunca a config, URLs ni argumentos', async () => {
    const src = (f: string) => readFile(path.join(__dirname, '..', 'src', 'main', f), 'utf8');
    const indice = await src('index.ts');
    expect(indice).toContain('n.fijarProveedorClaveOmniRoute(crearClaveOmniRoute(secretos))');
    const modulo = await src('claveOmniRoute.ts');
    expect(modulo).not.toMatch(/console\.\w+\(|process\.argv|\.config\b|registrar\(/);
  });
});
