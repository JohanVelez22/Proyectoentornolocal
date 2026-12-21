import { existsSync } from 'node:fs';
import { mkdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { AccesoPathUsuario } from './tipos';

/**
 * PATH y variables del usuario en Linux y macOS. Aquí no hay un registro: cada shell lee su propio
 * archivo. WolfCore Dev guarda lo suyo en UN archivo (`~/.config/wolfcore-dev/entorno.sh`) y en
 * los de cada shell solo deja una línea marcada que lo carga. Así quitarlo es borrar esa línea, y
 * lo que la persona escribió en sus archivos no se toca.
 */

const MARCA = '# WolfCore Dev';
const LINEA = `[ -f "$HOME/.config/wolfcore-dev/entorno.sh" ] && . "$HOME/.config/wolfcore-dev/entorno.sh" ${MARCA}`;
const NOMBRE = /^[A-Za-z_][A-Za-z0-9_]{0,99}$/;

interface Entorno {
  rutas: string[];
  variables: Record<string, string>;
}

const citar = (t: string): string => `'${t.replace(/'/g, `'\\''`)}'`;
const descitar = (t: string): string => t.slice(1, -1).replace(/'\\''/g, "'");

/** Texto de `entorno.sh`: una línea por carpeta y otra por variable, siempre entre comillas simples. */
export function escribirEntornoSh(e: Entorno): string {
  return [
    '# Lo escribe WolfCore Dev. Se quita desde Herramientas > PATH.',
    ...e.rutas.map((r) => `wolfcore_ruta=${citar(r)}; PATH="$wolfcore_ruta:$PATH"`),
    'export PATH',
    ...Object.entries(e.variables).map(([k, v]) => `export ${k}=${citar(v)}`),
    '',
  ].join('\n');
}

export function leerEntornoSh(texto: string): Entorno {
  const e: Entorno = { rutas: [], variables: {} };
  for (const l of texto.split('\n')) {
    const r = /^wolfcore_ruta=('(?:[^']|'\\'')*'); PATH=/.exec(l);
    if (r) e.rutas.push(descitar(r[1]!));
    const v = /^export ([A-Za-z_]\w*)=('(?:[^']|'\\'')*')$/.exec(l);
    if (v) e.variables[v[1]!] = descitar(v[2]!);
  }
  return e;
}

/** Entradas quitadas en esta sesión: el PATH con el que arrancó la app todavía las trae. */
const quitadas = new Set<string>();

export class PathUsuarioUnix implements AccesoPathUsuario {
  constructor(
    private readonly d: { inicio: string; entorno: NodeJS.ProcessEnv; respaldo?: string },
  ) {}

  private get archivo(): string {
    return path.join(this.d.inicio, '.config', 'wolfcore-dev', 'entorno.sh');
  }

  private async propio(): Promise<Entorno> {
    return leerEntornoSh(await readFile(this.archivo, 'utf8').catch(() => ''));
  }

  private delProceso(): string[] {
    return (this.d.entorno.PATH ?? '').split(':').filter((x) => x !== '');
  }

  async leer(): Promise<string[]> {
    const { rutas } = await this.propio();
    return [...new Set([...rutas, ...this.delProceso().filter((r) => !quitadas.has(r))])];
  }

  async valorCrudo(): Promise<{ valor: string; tipo: string }> {
    return { valor: (await this.leer()).join(':'), tipo: 'PATH' };
  }

  async escribir(entradas: string[]): Promise<void> {
    for (const e of entradas) {
      if (!path.posix.isAbsolute(e) || /[\0\r\n:]/.test(e)) {
        throw new Error(`La carpeta no se puede guardar en el PATH: ${e.slice(0, 80)}`);
      }
    }
    const e = await this.propio();
    const mias = new Set(e.rutas);
    const heredadas = new Set(this.delProceso().filter((r) => !mias.has(r) && !quitadas.has(r)));
    for (const r of await this.leer()) if (!entradas.includes(r)) quitadas.add(r);
    for (const r of entradas) quitadas.delete(r);
    await this.guardar({ ...e, rutas: entradas.filter((r) => !heredadas.has(r)) });
  }

  async leerVariable(nombre: string): Promise<string | null> {
    if (!NOMBRE.test(nombre)) throw new Error(`Nombre de variable no válido: ${nombre}`);
    const { variables } = await this.propio();
    return Object.hasOwn(variables, nombre) ? variables[nombre]! : null;
  }

  async escribirVariable(nombre: string, valor: string | null): Promise<void> {
    if (!NOMBRE.test(nombre) || nombre === 'PATH' || (valor !== null && /[\0\r\n]/.test(valor))) {
      throw new Error(`Nombre de variable no válido: ${nombre}`);
    }
    const e = await this.propio();
    if (valor === null) delete e.variables[nombre];
    else e.variables[nombre] = valor;
    await this.guardar(e);
  }

  private async guardar(e: Entorno): Promise<void> {
    if (this.d.respaldo && !existsSync(this.d.respaldo)) {
      await mkdir(path.dirname(this.d.respaldo), { recursive: true });
      await writeFile(this.d.respaldo, `${this.d.entorno.PATH ?? ''}\n`, 'utf8');
    }
    const vacio = e.rutas.length === 0 && Object.keys(e.variables).length === 0;
    if (vacio) await rm(this.archivo, { force: true });
    else {
      await mkdir(path.dirname(this.archivo), { recursive: true });
      await this.reemplazar(this.archivo, escribirEntornoSh(e), 0o600);
    }
    await this.fish(e, vacio);
    // `.profile` y `.zprofile` valen para las sesiones; los `rc`, para cada terminal nueva.
    for (const [n, crear] of [
      ['.profile', true],
      ['.zprofile', this.d.entorno.SHELL?.endsWith('/zsh') === true],
      ['.bash_profile', false],
      ['.bashrc', false],
      ['.zshrc', false],
    ] as const) {
      await this.enlazar(path.join(this.d.inicio, n), vacio, crear);
    }
  }

  /** Deja (o quita) la línea marcada en el archivo de un shell; el resto queda igual. */
  private async enlazar(archivo: string, quitar: boolean, crear: boolean): Promise<void> {
    const antes = await readFile(archivo, 'utf8').catch(() => null);
    if (antes === null && (quitar || !crear)) return;
    const lineas = (antes ?? '').split('\n').filter((l) => !l.endsWith(MARCA));
    while (lineas.at(-1) === '') lineas.pop();
    const nuevo = `${[...lineas, ...(quitar ? [] : [LINEA])].join('\n')}\n`;
    if (nuevo === antes) return;
    const modo = (await stat(archivo).catch(() => null))?.mode;
    await this.reemplazar(archivo, nuevo, modo === undefined ? 0o644 : modo & 0o777);
  }

  private async fish(e: Entorno, vacio: boolean): Promise<void> {
    const base = path.join(this.d.inicio, '.config', 'fish');
    if (!existsSync(base)) return;
    const archivo = path.join(base, 'conf.d', 'wolfcore-dev.fish');
    if (vacio) return void (await rm(archivo, { force: true }));
    const f = (t: string): string => `'${t.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
    await mkdir(path.dirname(archivo), { recursive: true });
    await writeFile(
      archivo,
      [
        ...e.rutas.map((r) => `set -gx PATH ${f(r)} $PATH`),
        ...Object.entries(e.variables).map(([k, v]) => `set -gx ${k} ${f(v)}`),
        '',
      ].join('\n'),
      { mode: 0o600 },
    );
  }

  /** Un archivo de shell que es un enlace (dotfiles) se escribe en su destino, sin romper el enlace. */
  private async reemplazar(archivo: string, texto: string, modo: number): Promise<void> {
    const { realpath } = await import('node:fs/promises');
    const real = await realpath(archivo).catch(() => archivo);
    const tmp = `${real}.wolfcore-${process.pid}`;
    await writeFile(tmp, texto, { mode: modo });
    await rename(tmp, real);
  }
}
