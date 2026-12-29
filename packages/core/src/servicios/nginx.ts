import { existsSync } from 'node:fs';
import { ErrorWolf } from '../errores';
import { copyFile, mkdir, mkdtemp, readdir, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Instalador } from '../catalogo/instalador';
import { generarNginxPrincipal } from '../nginx/principal';
import type { Ejecutor, Plataforma } from '../plataforma/tipos';
import { separadorPath } from '../plataforma/sistema';
import { ejecutorPorDefecto } from '../plataforma/win';
import type { Supervisor } from '../procesos/supervisor';
import type { Rutas } from '../rutas';
import type { Config } from '../tipos';

export class ErrorPuertoOcupado extends ErrorWolf {
  constructor(
    readonly puerto: number,
    readonly pid: number,
    readonly nombre: string,
    /** Puerto libre que se sugiere usar en su lugar. */
    readonly alternativo?: number,
  ) {
    super(
      'servicios.puerto_ocupado',
      alternativo === undefined
        ? `El puerto ${puerto} lo usa ${nombre} (PID ${pid}). Ciérrelo o cambie el puerto en Ajustes.`
        : `El puerto ${puerto} lo usa ${nombre} (PID ${pid}). Use el puerto ${alternativo}.`,
      { puerto, pid, nombre, ...(alternativo === undefined ? {} : { alternativo }) },
    );
    this.name = 'ErrorPuertoOcupado';
  }
}

export type SupervisorServicios = Pick<Supervisor, 'iniciar' | 'detener' | 'estado' | 'pid'> &
  Partial<Pick<Supervisor, 'marcarDeteniendo' | 'mensaje' | 'renombrarRegistro'>>;
export type InstaladorServicios = Pick<Instalador, 'instalados' | 'instalado'>;
/** Upstream de PHP para nginx.conf: el de la rama (`php84`) o, con `nombre`, el pool de un sitio. */
export type UpstreamPhp = { version: string; puertos: number[]; nombre?: string };

/** Lanza ErrorPuertoOcupado si otro proceso (no el nuestro con ese id) usa el puerto. */
export async function verificarPuerto(
  plataforma: Plataforma,
  supervisor: SupervisorServicios,
  id: string,
  puerto: number,
): Promise<void> {
  const uso = await plataforma.quienUsaPuerto(puerto);
  if (!uso) return;
  if (supervisor.pid(id) === uso.pid) return;
  throw new ErrorPuertoOcupado(puerto, uso.pid, uso.nombre);
}

/** Orden numérico de versiones "1.28.0" < "1.30.6". */
export const compararVersiones = (a: string, b: string): number => {
  const pa = a.split('.').map((n) => Number.parseInt(n, 10) || 0);
  const pb = b.split('.').map((n) => Number.parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
};

const pausa = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

export class ServicioNginx {
  constructor(
    private readonly rutas: Rutas,
    private readonly plataforma: Plataforma,
    private readonly supervisor: SupervisorServicios,
    private readonly instalador: InstaladorServicios,
    private readonly leerConfig: () => Promise<Config>,
    private readonly obtenerUpstreams: () => Promise<UpstreamPhp[]> = async () => [],
    private readonly exec: Ejecutor = ejecutorPorDefecto,
    /** Certificado de localhost para el servidor por defecto; null si el HTTPS no es usable. */
    private readonly httpsPrincipal: () => Promise<{
      puerto: number;
      crt: string;
      key: string;
    } | null> = async () => null,
    /** Vhost interno de Adminer (null si no está instalado). */
    private readonly adminer: () => Promise<{
      raiz: string;
      puertos: number[];
    } | null> = async () => null,
    /** Vhost interno de phpMyAdmin (null si no está instalado). */
    private readonly phpmyadmin: () => Promise<{
      raiz: string;
      puertos: number[];
    } | null> = async () => null,
    /** Poda lo compartido en la red local cuya IP ya no existe (un `listen` que no abriría). */
    private readonly podarRed: () => Promise<boolean> = async () => false,
    /**
     * Deja los vhosts de los sitios con la plantilla actual (D40); sin él no se toca ninguno.
     * Devuelve, si cambió algo, cómo volver a los archivos anteriores (`deshacer` da true si
     * restauró alguno).
     */
    private readonly alinearVhosts: () => Promise<{
      deshacer(): Promise<boolean>;
    } | void> = async () => undefined,
  ) {}

  /** Versión configurada si está instalada; si no, la más reciente instalada. */
  async versionActiva(config?: Config): Promise<string> {
    const cfg = config ?? (await this.leerConfig());
    const instaladas = await this.instalador.instalados('nginx');
    const elegida = cfg.servicios.nginx.version;
    if (elegida && instaladas.includes(elegida)) return elegida;
    const nueva = [...instaladas].sort(compararVersiones).at(-1);
    if (!nueva)
      throw new ErrorWolf(
        'servicios.no_instalado',
        'Nginx no está instalado. Instálelo desde Servicios.',
        { nombre: 'Nginx' },
      );
    return nueva;
  }

  private async argsBase(): Promise<{ bin: string; args: string[] }> {
    const bin = this.rutas.bin('nginx', await this.versionActiva());
    // nginx abre <prefijo>/logs/error.log antes de leer el conf y usa <prefijo>/temp/*
    await mkdir(path.join(bin, 'logs'), { recursive: true });
    await mkdir(path.join(bin, 'temp'), { recursive: true });
    return { bin, args: ['-p', bin, '-c', this.rutas.nginxConf()] };
  }

  /** nginx resuelve los include relativos contra la carpeta del conf principal. */
  private async copiarIncluidos(
    bin: string,
    etc = path.dirname(this.rutas.nginxConf()),
  ): Promise<void> {
    await mkdir(etc, { recursive: true });
    for (const f of ['mime.types', 'fastcgi_params']) {
      const origen = path.join(bin, 'conf', f);
      if (existsSync(origen)) await copyFile(origen, path.join(etc, f));
    }
  }

  private async generarConf(
    bin: string,
    destino: string,
    sitesDir = path.dirname(this.rutas.vhost('x')),
  ): Promise<void> {
    // Antes de leer los vhost: uno de la red local con una IP que ya no es nuestra no abriría.
    await this.podarRed();
    const https = await this.httpsPrincipal();
    const adminer = await this.adminer();
    const phpmyadmin = await this.phpmyadmin();
    const contenido = generarNginxPrincipal({
      prefijo: bin,
      sitesDir,
      extrasDir: path.dirname(this.rutas.vhostAux('x')),
      phpUpstreams: await this.obtenerUpstreams(),
      logsDir: this.rutas.logs(),
      puerto: (await this.leerConfig()).servicios.nginx.puerto,
      ...(this.plataforma.puertosBajosEnTodas?.() ? { enTodas: true } : {}),
      ...(https ? { https } : {}),
      ...(adminer ? { adminer } : {}),
      ...(phpmyadmin ? { phpmyadmin } : {}),
    });
    await mkdir(this.rutas.logs(), { recursive: true });
    await mkdir(path.dirname(this.rutas.vhost('x')), { recursive: true });
    await mkdir(path.dirname(this.rutas.vhostAux('x')), { recursive: true });
    await this.copiarIncluidos(bin);
    await writeFile(destino, contenido, 'utf8');
  }

  async probarConfig(conf?: string): Promise<{ ok: boolean; salida: string }> {
    const { bin, args: base } = await this.argsBase();
    const args = conf ? ['-p', bin, '-c', conf] : base;
    await this.copiarIncluidos(bin);
    const r = await this.exec(
      path.join(bin, this.plataforma.ejecutable('nginx')),
      ['-t', ...args],
      {
        timeoutMs: 10_000,
      },
    );
    return { ok: r.codigo === 0, salida: `${r.stderr}${r.stdout}`.trim() };
  }

  /**
   * `nginx -t` de toda la configuración con el vhost `contenido` en lugar del del sitio `id`, sobre
   * una copia temporal (nginx.conf, los vhosts de los demás sitios y los include estándar): nada de
   * lo que usa el Nginx en marcha se toca. Las rutas temporales de la salida se cambian por las
   * reales para que el usuario reconozca el archivo.
   */
  async probarConVhost(id: string, contenido: string): Promise<{ ok: boolean; salida: string }> {
    const { bin } = await this.argsBase();
    await mkdir(this.rutas.tmp(), { recursive: true });
    const dir = await mkdtemp(path.join(this.rutas.tmp(), 'nginx-prueba-'));
    const sitesReal = path.dirname(this.rutas.vhost('x'));
    const sites = path.join(dir, 'sites');
    try {
      await mkdir(sites, { recursive: true });
      const nombre = path.basename(this.rutas.vhost(id));
      for (const n of await readdir(sitesReal).catch(() => [] as string[])) {
        if (n.endsWith('.conf') && n !== nombre) {
          await copyFile(path.join(sitesReal, n), path.join(sites, n));
        }
      }
      await writeFile(path.join(sites, nombre), contenido, 'utf8');
      const conf = path.join(dir, 'nginx.conf');
      await this.generarConf(bin, conf, sites);
      await this.copiarIncluidos(bin, dir);
      const r = await this.probarConfig(conf);
      let salida = r.salida;
      for (const [tmp, real] of [
        [sites, sitesReal],
        [dir, path.dirname(this.rutas.nginxConf())],
      ] as const) {
        salida = salida
          .split(tmp)
          .join(real)
          .split(tmp.replace(/\\/g, '/'))
          .join(real.replace(/\\/g, '/'));
      }
      return { ok: r.ok, salida };
    } finally {
      await rm(dir, { recursive: true, force: true }).catch(() => undefined);
    }
  }

  /** Genera un candidato, lo valida y solo entonces reemplaza nginx.conf. */
  private async prepararYProbar(): Promise<{ bin: string; args: string[] }> {
    const base = await this.argsBase();
    const candidato = `${this.rutas.nginxConf()}.nuevo`;
    await this.generarConf(base.bin, candidato);
    let prueba = await this.probarConfig(candidato);
    // `nginx -t` falló: si es por un `listen` de la red local cuya IP cambió, se poda y se reintenta.
    if (!prueba.ok && (await this.podarRed())) {
      await this.generarConf(base.bin, candidato);
      prueba = await this.probarConfig(candidato);
    }
    if (!prueba.ok) {
      await rm(candidato, { force: true });
      throw new Error(prueba.salida || 'La configuración de nginx no es válida');
    }
    await rename(candidato, this.rutas.nginxConf());
    return base;
  }

  /** Genera y valida la configuración (reemplaza nginx.conf solo si es válida) sin iniciar ni recargar. */
  async validar(): Promise<{ ok: boolean; salida: string }> {
    try {
      await this.prepararYProbar();
      return { ok: true, salida: 'La configuración de nginx es válida.' };
    } catch (e) {
      return { ok: false, salida: e instanceof Error ? e.message : String(e) };
    }
  }

  async iniciar(): Promise<void> {
    // Ya en marcha: nada que hacer. En Windows el puerto lo tiene el proceso hijo de nginx, no el
    // maestro, y sin esto «Iniciar todo» lo tomaba por un programa ajeno.
    const e = this.supervisor.estado('nginx');
    if (e === 'encendido' || e === 'iniciando') return;
    const cfg = await this.leerConfig();
    const puerto = cfg.servicios.nginx.puerto;
    await verificarPuerto(this.plataforma, this.supervisor, 'nginx', puerto);
    const https = await this.httpsPrincipal();
    const menor = Math.min(puerto, https?.puerto ?? puerto);
    if ((await this.plataforma.habilitarPuerto?.(menor)) === false) {
      throw new ErrorWolf(
        'servicios.puerto_privilegiado',
        `El puerto ${menor} necesita permisos de administrador en este sistema.`,
        { puerto: menor, alternativo: menor === puerto ? 8080 : 8443 },
      );
    }
    // Un nginx.conf nuevo con vhosts de una versión anterior (sin dirección en el `listen`) deja
    // los sitios tapados por el servidor por defecto: los vhosts se alinean antes de probar.
    let alineado: { deshacer(): Promise<boolean> } | void = undefined;
    try {
      alineado = await this.alinearVhosts();
    } catch (e) {
      console.error(
        'No se pudieron poner al día los vhosts de los sitios:',
        e instanceof Error ? e.message : e,
      );
    }
    let preparado: { bin: string; args: string[] };
    try {
      preparado = await this.prepararYProbar();
    } catch (e) {
      // Unas reglas propias pueden pasar la revisión y no `nginx -t` con la plantilla nueva: se
      // vuelve a los vhosts anteriores y se reintenta una sola vez.
      if (!alineado || !(await alineado.deshacer().catch(() => false))) throw e;
      console.error(
        'Nginx no aceptó los vhosts puestos al día; se restauraron los anteriores y se reintenta:',
        e instanceof Error ? e.message : e,
      );
      preparado = await this.prepararYProbar();
    }
    const { bin, args } = preparado;
    await this.supervisor.iniciar({
      id: 'nginx',
      nombre: 'nginx',
      comando: path.join(bin, this.plataforma.ejecutable('nginx')),
      // En Linux y macOS nginx se separa de quien lo lanza: sin esto no se sabría cuál es el suyo.
      args: separadorPath() === ':' ? [...args, '-g', 'daemon off;'] : args,
      cwd: bin,
      puerto,
      log: this.rutas.logs('nginx.log'),
      reiniciar: true,
    });
  }

  async recargar(): Promise<void> {
    const e = this.supervisor.estado('nginx');
    if (e === 'apagado' || e === 'error') return;
    const { bin, args } = await this.prepararYProbar();
    const r = await this.exec(
      path.join(bin, this.plataforma.ejecutable('nginx')),
      ['-s', 'reload', ...args],
      { timeoutMs: 10_000 },
    );
    if (r.codigo !== 0) throw new Error(`${r.stderr}${r.stdout}`.trim() || 'No se pudo recargar');
  }

  async detener(): Promise<void> {
    const pid = this.supervisor.pid('nginx');
    if (pid !== null) {
      try {
        const { bin, args } = await this.argsBase();
        await this.exec(
          path.join(bin, this.plataforma.ejecutable('nginx')),
          ['-s', 'quit', ...args],
          { timeoutMs: 5000 },
        );
        const limite = Date.now() + 3000;
        while (Date.now() < limite && (await this.plataforma.procesoVivo(pid)).vivo) {
          await pausa(100);
        }
      } catch {
        // si quit falla, el supervisor lo detiene a la fuerza
      }
    }
    await this.supervisor.detener('nginx');
  }
}
