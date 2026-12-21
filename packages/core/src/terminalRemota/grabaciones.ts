/**
 * «Mis grabaciones»: las sesiones de terminal grabadas (`.cast`, el formato de asciinema) que la
 * persona guardó, en una carpeta de la app con un índice (título, duración, origen y, si se subió, su
 * enlace). El índice solo añade datos: un `.cast` copiado a mano en la carpeta también aparece, y uno
 * borrado a mano desaparece de la lista.
 */
import { randomBytes } from 'node:crypto';
import { copyFile, mkdir, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import type { Stats } from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { ErrorWolf } from '../errores';
import { leerCast, revisarCast } from './asciicast';
import {
  LIMITES_TERMINAL,
  ORIGENES_GRABACION,
  VISIBILIDADES_ASCIINEMA,
  type EnlaceGrabacion,
  type Grabacion,
  type OrigenGrabacion,
} from './tipos';

/** Nombre de archivo de una grabación: sin carpetas, sin puntos al principio y siempre `.cast`. */
const ARCHIVO = /^[\p{L}\p{N}_][\p{L}\p{N} _.@()+-]{0,150}\.cast$/iu;

const FichaSchema = z.object({
  titulo: z.string().max(200),
  origen: z.enum(ORIGENES_GRABACION),
  fecha: z.string().max(40),
  segundos: z.number().nonnegative(),
  conEntrada: z.boolean(),
  /** Tamaño cuando se leyó: si cambia, se vuelve a leer. */
  bytes: z.number().nonnegative(),
  enlace: z
    .object({
      url: z
        .string()
        .max(500)
        .regex(/^https:\/\//),
      visibilidad: z.enum(VISIBILIDADES_ASCIINEMA),
      fecha: z.string().max(40),
    })
    .nullable()
    .catch(null),
});
type Ficha = z.infer<typeof FichaSchema>;

const noExiste = (): ErrorWolf =>
  new ErrorWolf('cast.no_existe', 'Esa grabación ya no está en la carpeta.');

/** Título en una línea, sin caracteres de control. */
export function tituloGrabacion(v: unknown): string {
  if (typeof v !== 'string') return '';
  return (
    v
      // eslint-disable-next-line no-control-regex -- se quitan justamente los caracteres de control.
      .replace(/[\u0000-\u001f\u007f]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 120)
  );
}

export class GrabacionesTerminal {
  private cola: Promise<unknown> = Promise.resolve();

  constructor(
    readonly carpeta: string,
    private readonly ahora: () => Date = () => new Date(),
  ) {}

  private enFila<T>(f: () => Promise<T>): Promise<T> {
    const r = this.cola.then(f, f);
    this.cola = r.catch(() => undefined);
    return r;
  }

  /** Crea la carpeta si falta (para abrirla en el explorador). */
  async asegurarCarpeta(): Promise<void> {
    await mkdir(this.carpeta, { recursive: true });
  }

  private get indice(): string {
    return path.join(this.carpeta, 'indice.json');
  }

  private async leerIndice(): Promise<Record<string, Ficha>> {
    const res: Record<string, Ficha> = {};
    try {
      const o = JSON.parse(await readFile(this.indice, 'utf8')) as { grabaciones?: unknown };
      for (const [k, v] of Object.entries((o?.grabaciones ?? {}) as Record<string, unknown>)) {
        const p = FichaSchema.safeParse(v);
        if (p.success && ARCHIVO.test(k)) res[k] = p.data;
      }
    } catch {
      // Sin índice (o ilegible) se vuelve a leer cada archivo.
    }
    return res;
  }

  private async escribirIndice(g: Record<string, Ficha>): Promise<void> {
    await mkdir(this.carpeta, { recursive: true });
    const tmp = `${this.indice}.${randomBytes(4).toString('hex')}.tmp`;
    await writeFile(tmp, `${JSON.stringify({ version: 1, grabaciones: g }, null, 2)}\n`, 'utf8');
    await rename(tmp, this.indice).catch(async (e: unknown) => {
      await rm(tmp, { force: true });
      throw e;
    });
  }

  /** Ruta de una grabación de la carpeta; nunca sale de ella. */
  ruta(archivo: unknown): string {
    if (typeof archivo !== 'string' || !ARCHIVO.test(archivo)) throw noExiste();
    return path.join(this.carpeta, archivo);
  }

  /** ¿Es un archivo de esta carpeta? Devuelve su nombre. */
  private archivoDe(ruta: string): string | null {
    const nombre = path.basename(ruta);
    if (!ARCHIVO.test(nombre)) return null;
    return path.relative(path.dirname(path.resolve(ruta)), path.resolve(this.carpeta)) === ''
      ? nombre
      : null;
  }

  /** Una grabación más grande que lo que se puede leer no se acepta (ni se copia). */
  private async exigirTamano(ruta: string): Promise<Stats> {
    const st = await stat(ruta);
    if (st.size > LIMITES_TERMINAL.bytesCastLeido) {
      throw new ErrorWolf('cast.demasiado_grande', 'La grabación es demasiado grande.', {
        megas: Math.round(LIMITES_TERMINAL.bytesCastLeido / (1024 * 1024)),
      });
    }
    return st;
  }

  private async ficha(archivo: string, origen: OrigenGrabacion, titulo = ''): Promise<Ficha> {
    const ruta = this.ruta(archivo);
    const st = await this.exigirTamano(ruta);
    const texto = await readFile(ruta, 'utf8');
    const c = leerCast(texto);
    return {
      titulo: titulo || tituloGrabacion(c.titulo) || archivo.replace(/\.cast$/i, ''),
      origen,
      fecha: st.mtime.toISOString(),
      segundos: c.duracion,
      conEntrada: revisarCast(texto).conEntrada,
      bytes: st.size,
      enlace: null,
    };
  }

  private publica(archivo: string, f: Ficha): Grabacion {
    return { archivo, ruta: path.join(this.carpeta, archivo), ...f };
  }

  /** Las grabaciones, la más reciente primero. */
  lista(): Promise<Grabacion[]> {
    return this.enFila(async () => {
      let archivos: string[];
      try {
        archivos = (await readdir(this.carpeta)).filter((a) => ARCHIVO.test(a));
      } catch {
        return [];
      }
      const antes = await this.leerIndice();
      const ahora: Record<string, Ficha> = {};
      let cambio = Object.keys(antes).length !== archivos.length;
      for (const a of archivos) {
        const ya = antes[a];
        const st = await stat(this.ruta(a)).catch(() => null);
        if (!st?.isFile()) continue;
        if (ya && ya.bytes === st.size) {
          ahora[a] = ya;
          continue;
        }
        // Copiada a mano (o cambiada): se lee. Una que no sea una grabación no se muestra.
        const f = await this.ficha(a, ya?.origen ?? 'importada', ya?.titulo).catch(() => null);
        if (f) ahora[a] = f;
        cambio = true;
      }
      if (cambio) await this.escribirIndice(ahora).catch(() => undefined);
      return Object.entries(ahora)
        .map(([a, f]) => this.publica(a, f))
        .sort((x, y) => y.fecha.localeCompare(x.fecha) || x.archivo.localeCompare(y.archivo));
    });
  }

  /** Nombre libre: `2026-12-20 1530 Título.cast`, con ` (1)` si ya existe. */
  private async nombreLibre(titulo: string): Promise<string> {
    const d = this.ahora();
    const p = (n: number): string => String(n).padStart(2, '0');
    const sello = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}${p(d.getMinutes())}`;
    const limpio = titulo
      .replace(/[^\p{L}\p{N} _.@-]+/gu, ' ')
      .replace(/\s+/g, ' ')
      .slice(0, 60)
      .replace(/^[ .]+|[ .]+$/g, '');
    const base = limpio ? `${sello} ${limpio}` : sello;
    const hay = new Set(
      (await readdir(this.carpeta).catch(() => [])).map((a) => a.toLocaleLowerCase()),
    );
    for (let i = 0; ; i++) {
      const n = `${base}${i ? ` (${i})` : ''}.cast`;
      if (!hay.has(n.toLocaleLowerCase())) return n;
    }
  }

  private async anotar(archivo: string, f: Ficha): Promise<Grabacion> {
    await this.escribirIndice({ ...(await this.leerIndice()), [archivo]: f });
    return this.publica(archivo, f);
  }

  /** Guarda una grabación recién hecha. */
  guardar(texto: string, titulo: unknown, origen: OrigenGrabacion): Promise<Grabacion> {
    return this.enFila(async () => {
      await mkdir(this.carpeta, { recursive: true });
      const t = tituloGrabacion(titulo);
      const archivo = await this.nombreLibre(t);
      await writeFile(this.ruta(archivo), texto, { encoding: 'utf8', flag: 'wx', mode: 0o600 });
      return this.anotar(archivo, await this.ficha(archivo, origen, t));
    });
  }

  /** Copia a la carpeta un `.cast` elegido por la persona (el original no se toca). */
  importar(ruta: string): Promise<Grabacion> {
    return this.enFila(async () => {
      const ya = this.archivoDe(ruta);
      if (ya) return this.anotar(ya, await this.ficha(ya, 'importada'));
      // Antes de copiar: un archivo enorme no llega a ocupar el disco.
      await this.exigirTamano(ruta);
      await mkdir(this.carpeta, { recursive: true });
      const nombre = path.basename(ruta).replace(/\.(cast|json)$/i, '');
      const archivo = await this.nombreLibre(nombre);
      await copyFile(ruta, this.ruta(archivo));
      try {
        return await this.anotar(archivo, await this.ficha(archivo, 'importada'));
      } catch (e) {
        await rm(this.ruta(archivo), { force: true });
        throw e;
      }
    });
  }

  /** Cambia el título (el archivo conserva su nombre). */
  renombrar(archivo: string, titulo: unknown): Promise<Grabacion> {
    return this.enFila(async () => {
      this.ruta(archivo);
      const f = (await this.leerIndice())[archivo];
      if (!f) throw noExiste();
      return this.anotar(archivo, { ...f, titulo: tituloGrabacion(titulo) || f.titulo });
    });
  }

  /** Borra la grabación de este equipo. Lo que ya se subió a asciinema sigue allí. */
  borrar(archivo: string, confirmado: unknown): Promise<void> {
    if (confirmado !== true) {
      return Promise.reject(
        new ErrorWolf('terminal.confirmacion_requerida', 'Confirme la acción en la ventana.'),
      );
    }
    return this.enFila(async () => {
      await rm(this.ruta(archivo), { force: true });
      const g = await this.leerIndice();
      delete g[archivo];
      await this.escribirIndice(g);
    });
  }

  /** Copia una grabación a otro sitio (nunca pisa un archivo: lo decide el diálogo del sistema). */
  async exportar(archivo: string, destino: string): Promise<void> {
    const origen = this.ruta(archivo);
    await stat(origen).catch(() => {
      throw noExiste();
    });
    if (path.resolve(origen) === path.resolve(destino)) return;
    await copyFile(origen, destino);
  }

  /** Recuerda el enlace de una grabación subida, si es de esta carpeta. */
  anotarEnlace(ruta: string, enlace: Omit<EnlaceGrabacion, 'fecha'>): Promise<void> {
    return this.enFila(async () => {
      const archivo = this.archivoDe(ruta);
      const f = archivo ? (await this.leerIndice())[archivo] : undefined;
      if (!archivo || !f) return;
      const p = FichaSchema.safeParse({
        ...f,
        enlace: { ...enlace, fecha: this.ahora().toISOString() },
      });
      if (p.success) await this.anotar(archivo, p.data);
    });
  }
}
