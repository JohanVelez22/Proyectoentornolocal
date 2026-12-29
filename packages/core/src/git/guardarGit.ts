import { lstat, readFile } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import type { Ejecutor } from '../plataforma/tipos';
import { resumen, type Git } from './git';
import { revisarArchivos, secretosEnTexto, type HallazgoPublicar } from './publicarGithub';

/** Tope de rutas por petición: una lista mayor se prepara con «Elegir todos». */
export const MAX_RUTAS_PREPARAR = 2000;

export interface ResultadoPreparar {
  /** Archivos cuyo estado cambió. */
  hechos: number;
  /** Los que se dejaron fuera porque parecen guardar claves, volcados o respaldos. */
  bloqueados: HallazgoPublicar[];
}

/** Texto con el que se guarda la copia de lo deshecho en el stash del repositorio. */
export const MARCA_DESHACER = 'WolfCore Dev: deshecho desde Cambios';

export interface ResultadoDeshacer {
  /** Archivos que volvieron a como estaban en el último commit. */
  hechos: number;
  /** Copias de lo deshecho que se pueden recuperar (las de WolfCore Dev en el stash). */
  copias: number;
}

export interface ResultadoSubir {
  estado:
    'subido' | 'al_dia' | 'traer_primero' | 'sin_remoto' | 'sin_commits' | 'sin_rama' | 'bloqueado';
  /** Commits que se subieron (o que esperan). */
  commits: number;
  /** Rama remota, p. ej. `origin/main`. */
  destino: string | null;
  bloqueados: HallazgoPublicar[];
}

/** Una subida o una recepción de commits, tal como git la anotó en este equipo. */
export interface MovimientoGit {
  tipo: 'subida' | 'recibido';
  /** Rama remota, p. ej. `origin/main`. */
  rama: string;
  corto: string;
  fecha: string;
}

export interface IdentidadGit {
  nombre: string | null;
  correo: string | null;
}

interface DepsGuardar {
  exec: Ejecutor;
  git: Git;
  /** Credenciales solo para este proceso (token guardado o sesión de gh). */
  entornoPush: (gh: string, url: string, token?: string) => Record<string, string>;
}

/** Lo que la persona puede decir que no es una clave de verdad: textos que lo parecen, nunca un .env. */
const admisible = (h: HallazgoPublicar): boolean =>
  (h.motivo === 'token' || h.motivo === 'historial') && h.detalle !== 'privada';

const CORREO = /^[^\s@<>"']{1,64}@[^\s@<>"']{1,190}$/;

/**
 * El ciclo completo de un repositorio sin salir de la aplicación (19-dic): elegir qué archivos
 * entran en el commit, saber quién firma y subirlo. Las mismas reglas que al publicar: nunca
 * `--force`, nunca todas las ramas, y los archivos con claves se quedan en el equipo.
 */
export class GuardadorGit {
  constructor(private readonly d: DepsGuardar) {}

  /** Una orden de git sobre el proyecto, con las mismas precauciones de siempre. */
  async correr(
    carpeta: string,
    args: string[],
    o: { entrada?: string; env?: Record<string, string>; timeoutMs?: number } = {},
  ): Promise<{ codigo: number; stdout: string; stderr: string }> {
    const ruta = this.d.git.buscar('git');
    if (!ruta) throw new ErrorWolf('git.no_encontrado', 'No se encontró git: instálelo primero');
    return this.d.exec(
      ruta,
      ['-c', 'core.quotepath=false', ...(await this.d.git.ordenSegura(carpeta, args))],
      {
        cwd: carpeta,
        timeoutMs: o.timeoutMs ?? 60_000,
        env: { ...this.d.git.entornoGit(), GIT_LITERAL_PATHSPECS: '1', ...o.env },
        ...(o.entrada !== undefined ? { entrada: o.entrada } : {}),
      },
    );
  }

  /** Raíz del repositorio: git da las rutas desde ahí aunque el proyecto sea una subcarpeta. */
  async raiz(carpeta: string): Promise<string> {
    const r = await this.correr(carpeta, ['rev-parse', '--show-toplevel']);
    if (r.codigo !== 0 || r.stdout.trim() === '') {
      throw new ErrorWolf('git.no_repositorio', 'La carpeta no es un repositorio de git.');
    }
    return path.resolve(r.stdout.trim());
  }

  /**
   * Quita lo que ya estaba igual en `base`: una línea que el repositorio ya tiene no sale de nuevo.
   * Sin esto, un ejemplo con forma de clave dentro de una prueba impedía guardar y subir ese
   * archivo para siempre. `linea` da el texto de cada hallazgo en el archivo de ahora.
   */
  private async soloNuevos(
    raiz: string,
    base: string,
    hallazgos: readonly HallazgoPublicar[],
    linea: (h: HallazgoPublicar) => Promise<string | null>,
  ): Promise<HallazgoPublicar[]> {
    const vistas = new Map<string, Set<string>>();
    const res: HallazgoPublicar[] = [];
    for (const h of hallazgos) {
      const texto = h.motivo === 'token' || h.motivo === 'historial' ? await linea(h) : null;
      if (texto !== null) {
        let antes = vistas.get(h.ruta);
        if (!antes) {
          const r = await this.correr(raiz, ['show', `${base}:${h.ruta}`]).catch(() => null);
          antes = new Set(r?.codigo === 0 ? r.stdout.split('\n').map((l) => l.trim()) : []);
          vistas.set(h.ruta, antes);
        }
        if (antes.has(texto.trim())) continue;
      }
      res.push(h);
    }
    return res;
  }

  /** Lee una línea del archivo tal como está en la carpeta. */
  private lineaDeDisco(raiz: string): (h: HallazgoPublicar) => Promise<string | null> {
    const textos = new Map<string, string[]>();
    return async (h) => {
      if (!h.linea) return null;
      let t = textos.get(h.ruta);
      if (!t) {
        t = await readFile(path.join(raiz, h.ruta), 'utf8').then(
          (x) => x.split('\n'),
          () => [],
        );
        textos.set(h.ruta, t);
      }
      return t[h.linea - 1] ?? null;
    };
  }

  private async revisar(raiz: string, rutas: readonly string[]): Promise<HallazgoPublicar[]> {
    const candidatos = [];
    for (const ruta of rutas) {
      const s = await lstat(path.join(raiz, ruta)).catch(() => null);
      // Un archivo borrado no lleva contenido: se puede guardar su borrado.
      if (s?.isFile()) candidatos.push({ ruta, tamano: s.size });
    }
    return revisarArchivos(raiz, candidatos);
  }

  /**
   * Mete en el próximo commit (`git add`) o saca de él (`git reset`) los archivos elegidos. Solo
   * rutas de la lista de cambios; sacar no toca el contenido de ningún archivo.
   */
  async preparar(
    carpeta: string,
    rutas: readonly string[],
    incluir: boolean,
    /** Archivos que la persona revisó y confirma que no llevan claves de verdad. */
    admitidos: readonly string[] = [],
  ): Promise<ResultadoPreparar> {
    const raiz = await this.raiz(carpeta);
    const lista = (await this.d.git.cambios(carpeta)).cambios;
    const validas = new Set(
      lista
        .filter((c) => (incluir ? c.zona !== 'preparado' : c.zona === 'preparado'))
        .map((c) => c.ruta),
    );
    const pedidas = [...new Set(rutas)].filter((r) => validas.has(r));
    if (pedidas.length === 0 || pedidas.length > MAX_RUTAS_PREPARAR) {
      throw new ErrorWolf('git.ruta_sin_cambios', 'Ese archivo ya no tiene cambios.');
    }
    const bien = new Set(admitidos);
    const bloqueados = incluir
      ? (
          await this.soloNuevos(
            raiz,
            'HEAD',
            await this.revisar(raiz, pedidas),
            this.lineaDeDisco(raiz),
          )
        ).filter((h) => !(bien.has(h.ruta) && admisible(h)))
      : [];
    const fuera = new Set(bloqueados.map((b) => b.ruta));
    const elegidas = pedidas.filter((r) => !fuera.has(r));
    // Un renombrado preparado son dos rutas: sacar solo la nueva dejaría el borrado de la antigua.
    if (!incluir)
      for (const c of lista)
        if (c.zona === 'preparado' && c.origen && elegidas.includes(c.ruta))
          elegidas.push(c.origen);
    if (elegidas.length === 0) return { hechos: 0, bloqueados };
    const porEntrada = ['--pathspec-from-file=-', '--pathspec-file-nul'];
    let orden = ['add', '-A', ...porEntrada];
    if (!incluir) {
      // Sin ningún commit todavía no hay a qué volver: se quita del índice y el archivo se queda.
      const hay = await this.correr(raiz, ['rev-parse', '--verify', '--quiet', 'HEAD']);
      orden =
        hay.codigo === 0
          ? ['reset', '--quiet', ...porEntrada]
          : ['rm', '--cached', '--quiet', '-r', ...porEntrada];
    }
    const r = await this.correr(raiz, orden, { entrada: elegidas.join('\0') });
    if (r.codigo !== 0) {
      throw new ErrorWolf('git.commit_fallo', 'No se pudieron preparar los archivos.', {
        detalle: resumen(r.stderr),
      });
    }
    return { hechos: pedidas.length - fuera.size, bloqueados };
  }

  /** Copias de WolfCore Dev en el stash, de la más nueva a la más vieja (`stash@{n}`). */
  private async copiasDeshecho(raiz: string): Promise<string[]> {
    const r = await this.correr(raiz, ['stash', 'list', '--format=%gd%x00%gs']);
    if (r.codigo !== 0) return [];
    return r.stdout
      .split('\n')
      .map((l) => l.split('\0'))
      .filter(([ref, asunto]) => ref && asunto?.endsWith(MARCA_DESHACER))
      .map(([ref]) => ref!);
  }

  /** ¿Cuántas copias de lo deshecho se pueden recuperar? 0 si no es un repositorio. */
  async deshechos(carpeta: string): Promise<number> {
    const raiz = await this.raiz(carpeta).catch(() => null);
    return raiz ? (await this.copiasDeshecho(raiz)).length : 0;
  }

  /**
   * Deshace los cambios de los archivos elegidos: vuelven a como estaban en el último commit, y
   * los nuevos (sin seguir) se quitan. No se pierde nada: todo va antes a una copia en el stash
   * del repositorio (`git stash push --include-untracked`), que «Recuperar» devuelve. Solo rutas
   * de la lista de cambios y nunca archivos en conflicto.
   */
  async deshacer(
    carpeta: string,
    rutas: readonly string[],
    confirmado: boolean,
  ): Promise<ResultadoDeshacer> {
    if (confirmado !== true) {
      throw new ErrorWolf('git.deshacer_sin_confirmar', 'Confirme antes de deshacer los cambios.');
    }
    const raiz = await this.raiz(carpeta);
    const hay = await this.correr(raiz, ['rev-parse', '--verify', '--quiet', 'HEAD']);
    if (hay.codigo !== 0) {
      throw new ErrorWolf(
        'git.deshacer_sin_commits',
        'Todavía no hay ningún commit al que volver.',
      );
    }
    const lista = (await this.d.git.cambios(carpeta)).cambios;
    const validas = new Set(lista.filter((c) => c.zona !== 'conflicto').map((c) => c.ruta));
    const pedidas = [...new Set(rutas)].filter((r) => validas.has(r));
    if (pedidas.length === 0 || pedidas.length > MAX_RUTAS_PREPARAR) {
      throw new ErrorWolf('git.ruta_sin_cambios', 'Ese archivo ya no tiene cambios.');
    }
    // Un renombrado son dos rutas: deshacer solo la nueva dejaría borrada la antigua.
    const elegidas = [...pedidas];
    for (const c of lista)
      if (c.origen && pedidas.includes(c.ruta) && !elegidas.includes(c.origen))
        elegidas.push(c.origen);
    const r = await this.correr(
      raiz,
      [
        'stash',
        'push',
        '--include-untracked',
        '--quiet',
        '-m',
        MARCA_DESHACER,
        '--pathspec-from-file=-',
        '--pathspec-file-nul',
      ],
      { entrada: elegidas.join('\0') },
    );
    if (r.codigo !== 0) {
      throw new ErrorWolf('git.deshacer_fallo', 'No se pudieron deshacer los cambios.', {
        detalle: resumen(r.stderr),
      });
    }
    return { hechos: pedidas.length, copias: (await this.copiasDeshecho(raiz)).length };
  }

  /**
   * Devuelve la última copia de lo deshecho (`git stash pop --index`). Si choca con cambios
   * hechos después, git no la borra y se avisa: nada se pierde.
   */
  async recuperarDeshecho(carpeta: string): Promise<ResultadoDeshacer> {
    const raiz = await this.raiz(carpeta);
    const [ultima] = await this.copiasDeshecho(raiz);
    if (!ultima) {
      throw new ErrorWolf('git.nada_que_recuperar', 'No hay nada deshecho que recuperar.');
    }
    const r = await this.correr(raiz, ['stash', 'pop', '--index', '--quiet', ultima]);
    if (r.codigo !== 0) {
      throw new ErrorWolf('git.recuperar_fallo', 'No se pudo recuperar lo deshecho.', {
        detalle: resumen(r.stderr || r.stdout),
      });
    }
    const quedan = (await this.copiasDeshecho(raiz)).length;
    return { hechos: 1, copias: quedan };
  }

  /** Subidas y recepciones de la rama remota de la rama actual, de la más nueva a la más vieja. */
  async movimientos(carpeta: string): Promise<MovimientoGit[]> {
    const u = await this.correr(carpeta, ['rev-parse', '--symbolic-full-name', '@{upstream}']);
    const ref = u.stdout.trim();
    if (u.codigo !== 0 || !ref.startsWith('refs/remotes/')) return [];
    const r = await this.correr(carpeta, [
      'log',
      '-g',
      '--max-count=100',
      '--date=iso-strict',
      '--format=%h%x1f%gd%x1f%gs',
      ref,
      '--',
    ]);
    if (r.codigo !== 0) return [];
    const rama = ref.slice('refs/remotes/'.length);
    const res: MovimientoGit[] = [];
    for (const l of r.stdout.split('\n')) {
      const [corto = '', sel = '', que = ''] = l.split('\x1f');
      const fecha = /@\{(.+)\}$/.exec(sel)?.[1];
      if (!corto || !fecha) continue;
      res.push({ tipo: /by push/i.test(que) ? 'subida' : 'recibido', rama, corto, fecha });
    }
    return res;
  }

  /** Con qué nombre y correo se firman los commits de este proyecto (lo exige git). */
  async identidad(carpeta: string): Promise<IdentidadGit> {
    const leer = async (clave: string): Promise<string | null> => {
      const r = await this.correr(carpeta, ['config', '--get', clave]);
      return r.codigo === 0 && r.stdout.trim() ? r.stdout.trim().slice(0, 200) : null;
    };
    return { nombre: await leer('user.name'), correo: await leer('user.email') };
  }

  /**
   * Guarda quién firma SOLO en este repositorio (`git config --local`): no cambia la configuración
   * de git del equipo, que puede ser de otra persona o de otro trabajo.
   */
  async guardarIdentidad(carpeta: string, nombre: string, correo: string): Promise<IdentidadGit> {
    const n = typeof nombre === 'string' ? nombre.trim() : '';
    const c = typeof correo === 'string' ? correo.trim() : '';
    // eslint-disable-next-line no-control-regex
    if (!n || n.length > 100 || /[\u0000-\u001f<>]/.test(n) || n.startsWith('-') || !CORREO.test(c))
      throw new ErrorWolf('github.sin_identidad', 'Falta el nombre o el correo de git.');
    if (c.startsWith('-'))
      throw new ErrorWolf('github.sin_identidad', 'Falta el nombre o el correo de git.');
    for (const [k, v] of [
      ['user.name', n],
      ['user.email', c],
    ] as const) {
      const r = await this.correr(carpeta, ['config', '--local', k, v]);
      if (r.codigo !== 0)
        throw new ErrorWolf('git.commit_fallo', 'No se pudo guardar.', {
          detalle: resumen(r.stderr),
        });
    }
    return this.identidad(carpeta);
  }

  /**
   * Sube los commits de la rama actual a su rama remota: push normal, sin `--force`, sin otras
   * ramas ni etiquetas. Antes consulta el remoto (si hay commits nuevos allí, pide traerlos) y
   * revisa que los archivos que saldrían no lleven claves.
   */
  async subir(
    carpeta: string,
    o: { token?: string; confirmado: boolean; admitidos?: readonly string[] },
  ): Promise<ResultadoSubir> {
    if (o.confirmado !== true)
      throw new ErrorWolf('github.publicar_fallo', 'Falta confirmar.', { paso: 'revisar' });
    const raiz = await this.raiz(carpeta);
    const nada = (estado: ResultadoSubir['estado'], commits = 0): ResultadoSubir => ({
      estado,
      commits,
      destino: null,
      bloqueados: [],
    });
    const cabeza = await this.correr(raiz, ['symbolic-ref', '--quiet', '--short', 'HEAD']);
    const rama = cabeza.stdout.trim();
    // Se admiten letras de cualquier idioma (tildes, ñ, …): el nombre lo da git, no el usuario.
    // Solo se descarta lo peligroso (empezar por «-», «..», espacios), que el patrón ya impide.
    if (cabeza.codigo !== 0 || !/^[\p{L}\p{N}._/][\p{L}\p{N}._/@#+-]{0,199}$/u.test(rama))
      return nada('sin_rama');
    const leer = async (args: string[]): Promise<string | null> => {
      const r = await this.correr(raiz, args);
      return r.codigo === 0 && r.stdout.trim() ? r.stdout.trim() : null;
    };
    const remoto = (await leer(['config', '--get', `branch.${rama}.remote`])) ?? 'origin';
    const url = /^[A-Za-z0-9._][A-Za-z0-9._/-]*$/.test(remoto)
      ? await leer(['remote', 'get-url', '--push', remoto])
      : null;
    if (!url) return nada('sin_remoto');
    // Repositorio con remoto pero todavía sin ningún commit: HEAD no resuelve y «git log HEAD»
    // daría un error en crudo. Se avisa con claridad en vez de dejar pasar ese error.
    if ((await this.correr(raiz, ['rev-parse', '--verify', '--quiet', 'HEAD'])).codigo !== 0)
      return nada('sin_commits');
    const fusion = await leer(['config', '--get', `branch.${rama}.merge`]);
    const ramaRemota = fusion?.startsWith('refs/heads/') ? fusion : `refs/heads/${rama}`;
    const corta = ramaRemota.slice('refs/heads/'.length);
    const seguimiento = `refs/remotes/${remoto}/${corta}`;
    const destino = `${remoto}/${corta}`;
    const env = this.d.entornoPush(this.d.git.buscar('gh') ?? "'", url, o.token);

    const f = await this.correr(raiz, ['fetch', '--prune', remoto], { env, timeoutMs: 300_000 });
    if (f.codigo !== 0) throw this.fallo(f.stderr, o.token);
    const existe = await leer(['rev-parse', '--verify', '--quiet', seguimiento]);
    // Rama nueva: lo que no está en ninguna rama del remoto.
    const rango = existe ? [`${seguimiento}..HEAD`] : ['HEAD', '--not', `--remotes=${remoto}`];
    const commits = Number((await leer(['rev-list', '--count', ...rango])) ?? '0');
    if (existe) {
      const atras = Number((await leer(['rev-list', '--count', `HEAD..${seguimiento}`])) ?? '0');
      if (atras > 0) return { ...nada('traer_primero', commits), destino };
      if (commits === 0) return { ...nada('al_dia'), destino };
    }
    const salen = await this.correr(raiz, [
      'log',
      '--name-only',
      '-z',
      '--format=',
      '--diff-filter=ACMR',
      '--no-renames',
      ...rango,
    ]);
    if (salen.codigo !== 0) throw this.fallo(salen.stderr, o.token);
    const archivos = [...new Set(salen.stdout.split(/[\0\n]/).filter(Boolean))];
    const base = existe ? seguimiento : null;
    const enDisco = await this.revisar(raiz, archivos);
    let bloqueados = base
      ? await this.soloNuevos(raiz, base, enDisco, this.lineaDeDisco(raiz))
      : enDisco;
    if (bloqueados.length === 0) bloqueados.push(...(await this.revisarCommits(raiz, rango, base)));
    const bien = new Set(o.admitidos ?? []);
    bloqueados = bloqueados.filter((h) => !(bien.has(h.ruta) && admisible(h)));
    if (bloqueados.length > 0) return { estado: 'bloqueado', commits, destino, bloqueados };

    const p = await this.correr(
      raiz,
      ['push', '--set-upstream', remoto, `refs/heads/${rama}:${ramaRemota}`],
      { env, timeoutMs: 30 * 60_000 },
    );
    if (p.codigo !== 0) {
      if (/non-fast-forward|fetch first|\[rejected\]/i.test(p.stderr))
        return { ...nada('traer_primero', commits), destino };
      throw this.fallo(p.stderr, o.token);
    }
    return { estado: 'subido', commits, destino, bloqueados: [] };
  }

  /** Claves que entraron en un commit y después se borraron: saldrían igual con el historial. */
  private async revisarCommits(
    raiz: string,
    rango: string[],
    base: string | null,
  ): Promise<HallazgoPublicar[]> {
    const r = await this.correr(
      raiz,
      [
        'log',
        '-p',
        '--unified=0',
        '--no-color',
        '--no-ext-diff',
        '--no-textconv',
        '--no-renames',
        '--format=',
        ...rango,
      ],
      { timeoutMs: 120_000 },
    ).catch(() => null);
    // Un historial enorme no cabe en la memoria de la lectura: queda la revisión de los archivos.
    if (!r || r.codigo !== 0) return [];
    const res: HallazgoPublicar[] = [];
    for (const parte of r.stdout.split(/^diff --git /m).slice(1)) {
      const ruta = /^\+\+\+ b\/(.+?)\t?$/m.exec(parte)?.[1];
      if (!ruta) continue;
      const nuevas = parte
        .split('\n')
        .filter((l) => l.startsWith('+') && !l.startsWith('+++ '))
        .map((l) => l.slice(1));
      const hallados = secretosEnTexto(nuevas.join('\n'), 20).map((s): HallazgoPublicar => ({
        ruta,
        motivo: 'historial',
        linea: s.linea,
        detalle: s.detalle,
      }));
      const nuevos = base
        ? await this.soloNuevos(raiz, base, hallados, async (h) => nuevas[h.linea! - 1] ?? null)
        : hallados;
      // La línea es la del cambio, no la del archivo: no se enseña.
      if (nuevos[0]) res.push({ ruta, motivo: 'historial', detalle: nuevos[0].detalle! });
      if (res.length >= 20) break;
    }
    return res;
  }

  private fallo(stderr: string, token?: string): ErrorWolf {
    if (/authentication failed|could not read username|permission denied|403|401/i.test(stderr))
      return new ErrorWolf('github.sin_sesion', 'No hay sesión de GitHub con permiso.');
    return new ErrorWolf('git.subir_fallo', 'No se pudo subir.', {
      detalle: resumen(stderr, token),
    });
  }
}
