import { copyFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import { resumen, type Git } from './git';
import type { GuardadorGit } from './guardarGit';
import { esHash } from './lectura';

/** Con qué versión se queda un archivo que cambió en los dos lados. */
export type LadoUnion = 'mio' | 'suyo';

export interface PreviaUnion {
  estado: 'limpia' | 'conflictos' | 'cambios_locales' | 'al_dia' | 'sin_upstream' | 'sin_rama';
  /** Commit remoto que se uniría: la unión avanza exactamente hasta él. */
  destino: string | null;
  /** Rama remota, p. ej. `origin/main`. */
  upstream: string | null;
  adelante: number;
  atras: number;
  /** Archivos que cambiaron en los dos lados y git no sabe juntar solo. */
  conflictos: string[];
}

export interface ResultadoUnion {
  estado: 'unida' | 'faltan_elecciones';
  conflictos: string[];
}

/**
 * Nombre de rama que aceptan git y los tres sistemas: sin espacios, sin `..`, sin empezar por `-`.
 * Se admiten letras de cualquier idioma (tildes, ñ, …): git las acepta y el usuario las escribe.
 */
const RAMA =
  /^(?!.*(?:\.\.|\/\/|@\{|\.lock(?:\/|$)|\/\.|\.\/|\.$|\/$))[\p{L}\p{N}_][\p{L}\p{N}_./#+-]{0,119}$/u;

export function validarRama(v: unknown): string {
  const n = typeof v === 'string' ? v.trim() : '';
  if (!RAMA.test(n) || n === 'HEAD')
    throw new ErrorWolf('git.rama_invalida', 'Ese nombre de rama no es válido.');
  return n;
}

/**
 * Unir lo de este equipo con lo del repositorio cuando los dos avanzaron, y cambiar de rama. Antes
 * «Traer» y «Subir» se mandaban la una a la otra y no había salida sin una consola. Nunca reescribe
 * el historial ni deja una unión a medias: si algo falla, el repositorio vuelve a como estaba.
 */
export class UnionGit {
  constructor(
    private readonly git: Git,
    private readonly g: GuardadorGit,
  ) {}

  private async lineas(raiz: string, args: string[]): Promise<string[]> {
    const r = await this.g.correr(raiz, args);
    return r.codigo === 0 ? r.stdout.split('\0').filter(Boolean) : [];
  }

  private async uno(raiz: string, args: string[]): Promise<string | null> {
    const r = await this.g.correr(raiz, args);
    return r.codigo === 0 && r.stdout.trim() ? r.stdout.trim() : null;
  }

  /** Cambios sin guardar en archivos que git ya sigue (los nuevos no estorban a una unión). */
  private async sinGuardar(raiz: string): Promise<boolean> {
    const r = await this.g.correr(raiz, ['status', '--porcelain', '--untracked-files=no']);
    if (r.codigo !== 0) throw this.fallo(r.stderr);
    return r.stdout.trim() !== '';
  }

  private fallo(detalle: string): ErrorWolf {
    return new ErrorWolf('git.unir_fallo', 'No se pudo unir.', { detalle: resumen(detalle) });
  }

  /** Qué pasaría al unir, calculado sin tocar ningún archivo. Trae antes lo último del remoto. */
  async previa(carpeta: string, o: { token?: string } = {}): Promise<PreviaUnion> {
    const p = await this.git.previaTraer(carpeta, o);
    const base = {
      destino: p.destino,
      upstream: p.upstream,
      adelante: p.adelante,
      atras: p.atras,
      conflictos: [] as string[],
    };
    if (p.estado === 'sin_rama' || p.estado === 'sin_upstream')
      return { ...base, estado: p.estado };
    if (p.atras === 0 || !p.destino) return { ...base, estado: 'al_dia' };
    const raiz = await this.g.raiz(carpeta);
    if (await this.sinGuardar(raiz)) return { ...base, estado: 'cambios_locales' };
    const conflictos = await this.conflictos(raiz, p.destino);
    return { ...base, conflictos, estado: conflictos.length ? 'conflictos' : 'limpia' };
  }

  private async conflictos(raiz: string, destino: string): Promise<string[]> {
    const r = await this.g.correr(raiz, [
      'merge-tree',
      '--write-tree',
      '--name-only',
      '--no-messages',
      '-z',
      'HEAD',
      destino,
    ]);
    // 0: se juntan solos; 1: hay choques (el primer campo es el árbol, el resto las rutas).
    if (r.codigo === 0) return [];
    if (r.codigo !== 1) throw this.fallo(r.stderr);
    return [...new Set(r.stdout.split('\0').slice(1).filter(Boolean))];
  }

  /**
   * Une el commit revisado en la previa. Donde los dos tocaron las mismas líneas gana el lado
   * elegido para ese archivo; lo demás de ambos se conserva. Sin una elección para cada choque no
   * se cambia nada.
   */
  async unir(
    carpeta: string,
    o: { destino: string; elecciones: Readonly<Record<string, LadoUnion>>; confirmado: boolean },
  ): Promise<ResultadoUnion> {
    if (o.confirmado !== true) throw this.fallo('Falta confirmar.');
    if (!esHash(o.destino))
      throw new ErrorWolf('git.destino_invalido', 'El commit de destino no es válido.');
    const raiz = await this.g.raiz(carpeta);
    // Lo revisado tiene que seguir siendo parte de la rama remota.
    const enRemoto = await this.g.correr(raiz, [
      'merge-base',
      '--is-ancestor',
      o.destino,
      '@{upstream}',
    ]);
    if (enRemoto.codigo !== 0)
      throw new ErrorWolf('git.destino_invalido', 'El commit de destino no es válido.');
    if (await this.sinGuardar(raiz))
      throw new ErrorWolf('git.cambios_locales', 'Hay cambios sin guardar.');
    const elegido = new Map(Object.entries(o.elecciones));
    const previstos = await this.conflictos(raiz, o.destino);
    if (previstos.some((r) => !elegido.has(r)))
      return { estado: 'faltan_elecciones', conflictos: previstos };
    const quien = await this.g.identidad(carpeta);
    if (!quien.nombre || !quien.correo)
      throw new ErrorWolf('git.sin_identidad', 'Falta decir quién firma los commits.');

    const m = await this.g.correr(
      raiz,
      ['merge', '--no-ff', '--no-commit', '--no-edit', o.destino],
      {
        timeoutMs: 120_000,
      },
    );
    try {
      const choques = await this.lineas(raiz, ['diff', '--name-only', '--diff-filter=U', '-z']);
      if (m.codigo !== 0 && choques.length === 0) throw this.fallo(`${m.stderr}\n${m.stdout}`);
      for (const ruta of choques) {
        const lado = elegido.get(ruta);
        if (!lado) throw this.fallo(ruta);
        await this.resolver(raiz, ruta, lado);
      }
      const c = await this.g.correr(raiz, ['commit', '--no-edit'], { timeoutMs: 120_000 });
      if (c.codigo !== 0) throw this.fallo(`${c.stderr}\n${c.stdout}`);
    } catch (e) {
      // El árbol estaba limpio al empezar: abortar lo deja exactamente igual.
      await this.g.correr(raiz, ['merge', '--abort']).catch(() => undefined);
      throw e;
    }
    return { estado: 'unida', conflictos: [] };
  }

  private async resolver(raiz: string, ruta: string, lado: LadoUnion): Promise<void> {
    // git deja las tres versiones en archivos temporales, con sus bytes tal cual.
    const t = await this.g.correr(raiz, ['checkout-index', '--stage=all', '--temp', '--', ruta]);
    if (t.codigo !== 0) throw this.fallo(t.stderr);
    const [base, mio, suyo] = (t.stdout.split('\t')[0] ?? '')
      .trim()
      .split(' ')
      .map((x) => (/^\.merge_file_\w+$/.test(x) ? path.join(raiz, x) : null));
    try {
      const gana = lado === 'mio' ? mio : suyo;
      if (!gana) {
        // Ese lado borró el archivo: quedarse con él es borrarlo.
        const q = await this.g.correr(raiz, ['rm', '--quiet', '--force', '--', ruta]);
        if (q.codigo !== 0) throw this.fallo(q.stderr);
        return;
      }
      const destino = path.join(raiz, ruta);
      if (base && mio && suyo) {
        const u = await this.g.correr(raiz, [
          'merge-file',
          '--quiet',
          lado === 'mio' ? '--ours' : '--theirs',
          mio,
          base,
          suyo,
        ]);
        // Un binario no se puede juntar por líneas: se queda entero el del lado elegido.
        await copyFile(u.codigo === 0 ? mio : gana, destino);
      } else {
        await copyFile(gana, destino);
      }
      const a = await this.g.correr(raiz, ['add', '--', ruta]);
      if (a.codigo !== 0) throw this.fallo(a.stderr);
    } finally {
      for (const f of [base, mio, suyo]) if (f) await rm(f, { force: true });
    }
  }

  /** Lista viva de ramas remotas por su nombre corto («origin/rama»), sin el puntero `origin/HEAD`. */
  private async ramasRemotasVivas(raiz: string): Promise<string[]> {
    const r = await this.g.correr(raiz, ['branch', '--remotes', '--format=%(refname:short)']);
    if (r.codigo !== 0) return [];
    return (
      r.stdout
        .split(/\r?\n/)
        .map((l) => l.trim())
        // Solo «remoto/rama»: fuera el puntero `origin/HEAD` (que `refname:short` deja en «origin»
        // suelto, sin barra) y cualquier línea con flecha «origin/HEAD -> origin/main».
        .filter((l) => l.includes('/') && !l.endsWith('/HEAD') && !l.includes(' -> '))
    );
  }

  /**
   * `git check-ref-format --branch` tiene la última palabra sobre si el nombre vale: el filtro de
   * `validarRama` evita nombres peligrosos antes de llegar a git, y esto confirma el resto.
   */
  private async comprobarFormatoRama(raiz: string, nombre: string): Promise<void> {
    const r = await this.g.correr(raiz, ['check-ref-format', '--branch', nombre]);
    if (r.codigo !== 0)
      throw new ErrorWolf('git.rama_invalida', 'Ese nombre de rama no es válido.');
  }

  /** Cambia a otra rama de este equipo, o a una del remoto que aún no está aquí. */
  async cambiar(carpeta: string, rama: string): Promise<void> {
    const raiz = await this.g.raiz(carpeta);
    // Una rama solo remota llega como «remoto/rama»: se usa --track con el nombre EXACTO del
    // listado vivo de git (nunca un nombre libre), y git crea la rama local que la sigue.
    if (rama.includes('/') && (await this.ramasRemotasVivas(raiz)).includes(rama)) {
      await this.aRama(raiz, ['switch', '--track', rama]);
      return;
    }
    const nombre = validarRama(rama);
    await this.comprobarFormatoRama(raiz, nombre);
    await this.aRama(raiz, ['switch', '--guess', nombre]);
  }

  /** Crea una rama desde donde está el proyecto y se cambia a ella: los cambios sin guardar siguen. */
  async crear(carpeta: string, rama: string): Promise<void> {
    const nombre = validarRama(rama);
    const raiz = await this.g.raiz(carpeta);
    await this.comprobarFormatoRama(raiz, nombre);
    if (await this.uno(raiz, ['rev-parse', '--verify', '--quiet', `refs/heads/${nombre}`]))
      throw new ErrorWolf('git.rama_existe', 'Ya hay una rama con ese nombre.');
    await this.aRama(raiz, ['switch', '--create', nombre]);
  }

  private async aRama(raiz: string, args: string[]): Promise<void> {
    const r = await this.g.correr(raiz, args, { timeoutMs: 120_000 });
    if (r.codigo === 0) return;
    if (/would be overwritten|local changes/i.test(r.stderr))
      throw new ErrorWolf('git.cambios_locales', 'Hay cambios sin guardar que se perderían.');
    throw new ErrorWolf('git.rama_fallo', 'No se pudo cambiar de rama.', {
      detalle: resumen(r.stderr),
    });
  }
}
