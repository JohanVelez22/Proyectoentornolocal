import { copyFile, mkdir, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { generarApacheConf, vhostApache } from '../apache/plantillas';
import { ErrorWolf } from '../errores';
import type { Ejecutor, Plataforma } from '../plataforma/tipos';
import { ejecutorPorDefecto } from '../plataforma/win';
import type { Rutas } from '../rutas';
import { usaApache, type Config, type Sitio } from '../tipos';
import { randomBytes } from 'node:crypto';
import {
  compararVersiones,
  ErrorPuertoOcupado,
  verificarPuerto,
  type InstaladorServicios,
  type SupervisorServicios,
  type UpstreamPhp,
} from './nginx';
import { nombreUpstream } from '../nginx/plantillas';

export const ID_APACHE = 'apache';

export interface DepsApache {
  rutas: Rutas;
  plataforma: Plataforma;
  supervisor: SupervisorServicios;
  instalador: InstaladorServicios;
  leerConfig: () => Promise<Config>;
  leerSitios: () => Promise<Sitio[]>;
  /** Upstreams de PHP (ramas y pools propios), los mismos que recibe Nginx. */
  upstreams: () => Promise<UpstreamPhp[]>;
  exec?: Ejecutor;
  /** Cuánto se reintenta un puerto ocupado al encender (ms; pruebas: 0). */
  esperaPuertoMs?: number;
}

const mensaje = (e: unknown): string => (e instanceof Error ? e.message : String(e));

/**
 * Apache interno (G5b): un solo proceso, propio (supervisor, PID propio), solo en 127.0.0.1 y en
 * un puerto interno. La configuración se genera, se prueba con `httpd -t` sobre un candidato y
 * solo entonces reemplaza a la anterior (que queda como `httpd.conf.anterior`).
 */
export class ServicioApache {
  constructor(private readonly d: DepsApache) {}

  private get exec(): Ejecutor {
    return this.d.exec ?? ejecutorPorDefecto;
  }

  /** Versión configurada si está instalada; si no, la más reciente instalada. */
  async versionActiva(config?: Config): Promise<string> {
    const cfg = config ?? (await this.d.leerConfig());
    const instaladas = await this.d.instalador.instalados('apache');
    const elegida = cfg.servicios.apache.version;
    if (elegida && instaladas.includes(elegida)) return elegida;
    const nueva = [...instaladas].sort(compararVersiones).at(-1);
    if (!nueva) {
      throw new ErrorWolf(
        'servicios.no_instalado',
        'Apache no está instalado. Instálelo desde Servicios.',
        { nombre: 'Apache' },
      );
    }
    return nueva;
  }

  async instalado(): Promise<boolean> {
    return (await this.d.instalador.instalados('apache')).length > 0;
  }

  /** ¿Algún sitio se sirve con Apache? */
  async enUso(): Promise<boolean> {
    return (await this.d.leerSitios()).some((s) => usaApache(s));
  }

  private async rutaBin(): Promise<string> {
    return this.d.rutas.bin('apache', await this.versionActiva());
  }

  private httpd(bin: string): string {
    return path.join(bin, 'bin', this.d.plataforma.ejecutable('httpd'));
  }

  /**
   * Upstreams de PHP para Apache: los de Nginx (ramas en uso y pools propios). Si una rama no
   * llegó (no está instalada), el sitio sale sin PHP y su `.php` da 404 en vez de un 502.
   */
  private async upstreams(): Promise<{ nombre: string; puertos: number[] }[]> {
    return (await this.d.upstreams()).map((u) => ({
      nombre: u.nombre ?? nombreUpstream(u.version),
      puertos: u.puertos,
    }));
  }

  /** Texto de httpd.conf con los sitios actuales (vista previa; no escribe nada). */
  async generar(serverRoot?: string): Promise<string> {
    const cfg = await this.d.leerConfig();
    return generarApacheConf({
      serverRoot: serverRoot ?? (await this.rutaBin()),
      puerto: cfg.servicios.apache.puerto,
      logsDir: this.d.rutas.logs(),
      sitios: await this.d.leerSitios(),
      upstreams: await this.upstreams(),
    });
  }

  /** El `VirtualHost` que se generaría para el sitio si se sirviera con Apache (vista previa). */
  async vistaSitio(s: Sitio): Promise<string> {
    const cfg = await this.d.leerConfig();
    const lineas = vhostApache(
      { ...s, servidorWeb: 'apache' },
      { puerto: cfg.servicios.apache.puerto, upstreams: await this.upstreams() },
    );
    return lineas.length > 0 ? `${lineas.join('\n')}\n` : '';
  }

  /** `httpd -t` de un archivo de configuración. */
  async probar(conf: string): Promise<{ ok: boolean; salida: string }> {
    const bin = await this.rutaBin();
    const r = await this.exec(this.httpd(bin), ['-t', '-f', conf, '-d', bin], {
      timeoutMs: 15_000,
    });
    return { ok: r.codigo === 0, salida: `${r.stderr}${r.stdout}`.trim() };
  }

  /**
   * Escribe un candidato, lo prueba y solo entonces lo pone en su sitio (renombrado atómico),
   * guardando antes una copia del anterior. Lanza con la salida de `httpd -t` si no es válido.
   */
  escribir(): Promise<{ bin: string; conf: string }> {
    // Una escritura a la vez (B7): dos aplicar seguidos no se pisan el candidato ni el renombrado.
    const r = this.cola.then(
      () => this.escribirSinCola(),
      () => this.escribirSinCola(),
    );
    this.cola = r.catch(() => undefined);
    return r;
  }

  private cola: Promise<unknown> = Promise.resolve();

  private async escribirSinCola(): Promise<{ bin: string; conf: string }> {
    const bin = await this.rutaBin();
    const conf = this.d.rutas.apacheConf();
    await mkdir(path.dirname(conf), { recursive: true });
    await mkdir(this.d.rutas.logs(), { recursive: true });
    const candidato = `${conf}.${randomBytes(4).toString('hex')}.nuevo`;
    await writeFile(candidato, await this.generar(bin), 'utf8');
    const prueba = await this.probar(candidato);
    if (!prueba.ok) {
      await rm(candidato, { force: true });
      throw new Error(prueba.salida || 'La configuración de Apache no es válida.');
    }
    await copyFile(conf, `${conf}.anterior`).catch(() => undefined);
    await rename(candidato, conf);
    return { bin, conf };
  }

  async iniciar(): Promise<void> {
    const cfg = await this.d.leerConfig();
    const puerto = cfg.servicios.apache.puerto;
    // Tras detenerlo (reinicio al aplicar) el puerto puede tardar un momento en liberarse.
    const limite = Date.now() + (this.d.esperaPuertoMs ?? 3000);
    for (;;) {
      try {
        await verificarPuerto(this.d.plataforma, this.d.supervisor, ID_APACHE, puerto);
        break;
      } catch (e) {
        if (!(e instanceof ErrorPuertoOcupado) || Date.now() >= limite) throw e;
        await new Promise((r) => setTimeout(r, 250));
      }
    }
    const { bin, conf } = await this.escribir();
    await this.d.supervisor.iniciar({
      id: ID_APACHE,
      nombre: 'Apache',
      comando: this.httpd(bin),
      args: ['-f', conf, '-d', bin],
      cwd: bin,
      puerto,
      log: this.d.rutas.logs('apache.log'),
      reiniciar: true,
    });
  }

  /** Programa ajeno que escucha en el puerto interno (null si está libre o es nuestro Apache). */
  async ocupantePuerto(): Promise<{ pid: number; nombre: string } | null> {
    const puerto = (await this.d.leerConfig()).servicios.apache.puerto;
    const uso = await this.d.plataforma.quienUsaPuerto(puerto);
    if (!uso || uso.pid === this.d.supervisor.pid(ID_APACHE)) return null;
    return { pid: uso.pid, nombre: uso.nombre };
  }

  /** Detiene solo el proceso propio (por su PID, con su árbol: el hijo de mpm_winnt). */
  async detener(): Promise<void> {
    await this.d.supervisor.detener(ID_APACHE);
  }

  encendido(): boolean {
    const e = this.d.supervisor.estado(ID_APACHE);
    return e === 'encendido' || e === 'iniciando';
  }

  /**
   * Tras aplicar los sitios: con Apache instalado se reescribe su configuración y, si estaba
   * encendido, se reinicia (en Windows no hay recarga suave fuera de un servicio). Si ya no
   * queda ningún sitio con Apache, se apaga. Nunca lanza: devuelve el resultado.
   */
  async aplicar(): Promise<{ ok: boolean; salida: string }> {
    try {
      if (!(await this.instalado())) {
        return (await this.enUso())
          ? { ok: false, salida: 'Apache no está instalado. Instálelo desde Servicios.' }
          : { ok: true, salida: '' };
      }
      if (!this.encendido()) {
        // Sin sitios con Apache no hace falta ni probar: se escribirá al encenderlo.
        if (!(await this.enUso())) return { ok: true, salida: '' };
        await this.escribir();
        return { ok: true, salida: 'Configuración de Apache válida.' };
      }
      if (!(await this.enUso())) {
        await this.detener();
        return { ok: true, salida: 'Apache detenido: ningún sitio lo usa.' };
      }
      await this.escribir();
      await this.detener();
      await this.iniciar();
      return { ok: true, salida: 'Apache reiniciado.' };
    } catch (e) {
      return { ok: false, salida: mensaje(e) };
    }
  }
}
