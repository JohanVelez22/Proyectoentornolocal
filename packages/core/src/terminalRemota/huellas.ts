/**
 * known_hosts propio de WolfCore (`etc/ssh-huellas.json`): la huella SHA256 de la clave de cada
 * servidor SSH que la persona confirmó (TOFU). No se usa el `~/.ssh/known_hosts` del sistema: así
 * WolfCore nunca lo modifica. Si la huella de un servidor cambia, la conexión se bloquea hasta que
 * la persona borre de forma explícita la huella antigua.
 */
import { createHash, randomBytes } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import type { HuellaConocida } from './tipos';

const HuellaSchema = z.object({
  host: z.string().min(1).max(253),
  puerto: z.number().int().min(1).max(65535),
  algoritmo: z.string().min(1).max(64),
  huella: z.string().regex(/^SHA256:[A-Za-z0-9+/]{43}$/),
  fecha: z.string().max(40),
});
const ArchivoSchema = z.object({ version: z.literal(1), huellas: z.array(HuellaSchema).max(5000) });

/** `SHA256:<base64 sin relleno>` de la clave pública en bruto, como `ssh-keygen -l`. */
export function huellaSha256(clave: Buffer): string {
  return 'SHA256:' + createHash('sha256').update(clave).digest('base64').replace(/=+$/, '');
}

const clave = (host: string, puerto: number): string => `${host.toLowerCase()}:${puerto}`;

export class HuellasConocidas {
  private cola: Promise<unknown> = Promise.resolve();

  constructor(private readonly ruta: string) {}

  private serializar<T>(fn: () => Promise<T>): Promise<T> {
    const r = this.cola.then(fn, fn);
    this.cola = r.catch(() => undefined);
    return r;
  }

  async listar(): Promise<HuellaConocida[]> {
    let texto: string;
    try {
      texto = await readFile(this.ruta, 'utf8');
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'ENOENT') return [];
      throw e;
    }
    const p = ArchivoSchema.safeParse(
      (() => {
        try {
          return JSON.parse(texto) as unknown;
        } catch {
          return null;
        }
      })(),
    );
    // Un archivo roto NO se trata como vacío (eso aceptaría cualquier servidor): se aparta y la
    // primera conexión vuelve a pedir confirmación.
    if (!p.success) {
      const fecha = new Date().toISOString().replace(/[:.]/g, '-');
      await rename(this.ruta, `${this.ruta}.corrupto-${fecha}`).catch(() => undefined);
      return [];
    }
    return p.data.huellas;
  }

  async buscar(host: string, puerto: number): Promise<HuellaConocida | null> {
    const k = clave(host, puerto);
    return (await this.listar()).find((h) => clave(h.host, h.puerto) === k) ?? null;
  }

  private async escribir(huellas: HuellaConocida[]): Promise<void> {
    await mkdir(path.dirname(this.ruta), { recursive: true });
    const tmp = `${this.ruta}.${randomBytes(4).toString('hex')}.tmp`;
    try {
      await writeFile(tmp, JSON.stringify({ version: 1, huellas }, null, 2) + '\n', {
        encoding: 'utf8',
        mode: 0o600,
      });
      await rename(tmp, this.ruta);
    } catch (e) {
      await rm(tmp, { force: true });
      throw e;
    }
  }

  /** Guarda la huella confirmada (solo si no había otra: una distinta nunca se pisa aquí). */
  guardar(h: Omit<HuellaConocida, 'fecha'>): Promise<void> {
    return this.serializar(async () => {
      const lista = await this.listar();
      const k = clave(h.host, h.puerto);
      const previa = lista.find((x) => clave(x.host, x.puerto) === k);
      if (previa) {
        if (previa.huella === h.huella) return;
        throw new Error('Ya hay otra huella guardada para ese servidor.');
      }
      lista.push({ ...h, host: h.host.toLowerCase(), fecha: new Date().toISOString() });
      await this.escribir(lista);
    });
  }

  /** Borra la huella de un servidor. Devuelve si había una. */
  borrar(host: string, puerto: number): Promise<boolean> {
    return this.serializar(async () => {
      const lista = await this.listar();
      const k = clave(host, puerto);
      const resto = lista.filter((x) => clave(x.host, x.puerto) !== k);
      if (resto.length === lista.length) return false;
      await this.escribir(resto);
      return true;
    });
  }
}
