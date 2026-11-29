import { spawn } from 'node:child_process';
import { lstat, mkdir, mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import { ErrorWolf } from '../errores';
import type { NavegadorRegion } from '../plataforma/tipos';
import { clienteCdp, conectarCdpReal, leerPuertoCdp, type ConectarCdp } from './cdp';
import { paisRegion, type PaisRegion } from './paises';

/**
 * Simular región (F11, idea 21): abre Chrome o Edge en un perfil TEMPORAL propio con otro idioma,
 * zona horaria y geolocalización, y lo borra al cerrar. Solo afecta a esa sesión del navegador:
 * nunca cambia la zona horaria, la región ni el registro del sistema, no usa VPN ni proxies y
 * nunca toca el perfil real. El puerto de DevTools es aleatorio y escucha solo en 127.0.0.1.
 */
export const MAX_SESIONES_REGION = 3;
/** Los perfiles temporales: `region-` y seis caracteres de `mkdtemp`. */
const PERFIL_TEMPORAL = /^region-[A-Za-z0-9]{6}$/;

/** El proceso del navegador, reducido a lo que se usa (se inyecta en las pruebas). */
export interface HijoRegion {
  alSalir(f: () => void): void;
  /** Termina ESTE proceso (el que lanzamos), nunca otro por su nombre. */
  matar(): void;
}
export type LanzarRegion = (ruta: string, args: string[]) => HijoRegion;

export const lanzarRegionReal: LanzarRegion = (ruta, args) => {
  const hijo = spawn(ruta, args, { stdio: 'ignore', windowsHide: false });
  let salio = false;
  const oyentes: (() => void)[] = [];
  const fin = (): void => {
    if (salio) return;
    salio = true;
    for (const f of oyentes) f();
  };
  hijo.once('exit', fin);
  hijo.once('error', fin);
  return {
    alSalir: (f) => (salio ? f() : void oyentes.push(f)),
    matar: () => void hijo.kill(),
  };
};

export interface SesionRegion {
  id: string;
  navegador: NavegadorRegion['id'];
  pais: string;
  /** Hora de inicio (ISO). */
  inicio: string;
}

export interface EstadoRegion {
  navegadores: { id: NavegadorRegion['id']; nombre: string }[];
  sesiones: SesionRegion[];
}

export interface DepsSimularRegion {
  /** Carpeta `tmp` de la app: ahí viven los perfiles temporales. */
  carpetaTmp: string;
  navegadores: () => Promise<NavegadorRegion[]>;
  lanzar?: LanzarRegion;
  conectar?: ConectarCdp;
  /** Espera entre lecturas de `DevToolsActivePort` (pruebas: pocos ms). */
  esperaMs?: number;
  plazoCdpMs?: number;
  plazoCierreMs?: number;
  ahora?: () => Date;
}

interface Interna extends SesionRegion {
  perfil: string;
  hijo: HijoRegion;
  cdp: { cerrar(): void; enviar(m: string, p?: object): Promise<unknown> } | null;
  fin: Promise<void>;
  terminada: boolean;
}

const urlInvalida = (): ErrorWolf =>
  new ErrorWolf('region.url_invalida', 'Escriba una dirección http o https sin usuario ni clave.');

/** URL inicial: vacía = página en blanco; si no, http o https sin credenciales. */
export function urlInicialValida(url: unknown): string {
  if (url === undefined || url === null || url === '') return 'about:blank';
  if (typeof url !== 'string' || url.length > 2048) throw urlInvalida();
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    throw urlInvalida();
  }
  if ((u.protocol !== 'http:' && u.protocol !== 'https:') || u.username || u.password) {
    throw urlInvalida();
  }
  return u.href;
}

/** Argumentos del navegador: el perfil SIEMPRE es la carpeta temporal propia. */
export function argumentosRegion(perfil: string, pais: PaisRegion, url: string): string[] {
  const idiomas = pais.aceptar
    .split(',')
    .map((x) => x.split(';')[0]!.trim())
    .join(',');
  return [
    `--user-data-dir=${perfil}`,
    // Puerto aleatorio que elige el navegador; escucha solo en 127.0.0.1 (el valor por omisión).
    '--remote-debugging-port=0',
    `--lang=${pais.idioma}`,
    `--accept-lang=${idiomas}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-sync',
    url,
  ];
}

function publica(s: SesionRegion): SesionRegion {
  return { id: s.id, navegador: s.navegador, pais: s.pais, inicio: s.inicio };
}

export class SimularRegion {
  private readonly sesiones = new Map<string, Interna>();
  private barrido = false;
  private readonly lanzar: LanzarRegion;
  private readonly conectar: ConectarCdp;

  constructor(private readonly d: DepsSimularRegion) {
    this.lanzar = d.lanzar ?? lanzarRegionReal;
    this.conectar = d.conectar ?? conectarCdpReal;
  }

  async estado(): Promise<EstadoRegion> {
    if (!this.barrido) {
      this.barrido = true;
      await this.barrerHuerfanos();
    }
    return {
      navegadores: (await this.d.navegadores()).map(({ id, nombre }) => ({ id, nombre })),
      sesiones: [...this.sesiones.values()].filter((s) => !s.terminada).map(publica),
    };
  }

  async abrir(o: { navegador: unknown; pais: unknown; url?: unknown }): Promise<SesionRegion> {
    const pais = paisRegion(o.pais);
    if (!pais) throw new ErrorWolf('region.pais_invalido', 'Elija un país de la lista.');
    const url = urlInicialValida(o.url);
    const nav = (await this.d.navegadores()).find((n) => n.id === o.navegador);
    if (!nav) {
      throw new ErrorWolf(
        'region.navegador_no_disponible',
        'Ese navegador no está instalado en este equipo.',
      );
    }
    if ([...this.sesiones.values()].filter((s) => !s.terminada).length >= MAX_SESIONES_REGION) {
      throw new ErrorWolf('region.limite', `Hay ${MAX_SESIONES_REGION} sesiones abiertas.`, {
        max: MAX_SESIONES_REGION,
      });
    }
    await mkdir(this.d.carpetaTmp, { recursive: true });
    const perfil = await mkdtemp(path.join(this.d.carpetaTmp, 'region-'));
    let hijo: HijoRegion;
    try {
      hijo = this.lanzar(nav.ruta, argumentosRegion(perfil, pais, url));
    } catch (e) {
      await this.borrarPerfil(perfil);
      throw new ErrorWolf('region.no_abrio', 'No se pudo abrir el navegador.', undefined, {
        cause: e,
      });
    }
    let terminar: () => void = () => undefined;
    const s: Interna = {
      id: randomBytes(8).toString('hex'),
      navegador: nav.id,
      pais: pais.id,
      inicio: (this.d.ahora?.() ?? new Date()).toISOString(),
      perfil,
      hijo,
      cdp: null,
      fin: new Promise<void>((r) => (terminar = r)),
      terminada: false,
    };
    this.sesiones.set(s.id, s);
    hijo.alSalir(() => void this.limpiar(s).then(terminar));
    try {
      await this.configurar(s, pais);
    } catch (e) {
      await this.cerrarInterna(s);
      throw new ErrorWolf('region.no_abrio', 'No se pudo preparar la región simulada.', undefined, {
        cause: e,
      });
    }
    return publica(s);
  }

  async cerrar(id: unknown): Promise<void> {
    const s = typeof id === 'string' ? this.sesiones.get(id) : undefined;
    if (!s) throw new ErrorWolf('region.sesion_inexistente', 'Esa sesión ya no existe.');
    await this.cerrarInterna(s);
  }

  async cerrarTodas(): Promise<void> {
    await Promise.all([...this.sesiones.values()].map((s) => this.cerrarInterna(s)));
  }

  /** Borra los perfiles `region-*` de una sesión anterior que no se cerró bien. */
  async barrerHuerfanos(): Promise<void> {
    const vivos = new Set([...this.sesiones.values()].map((s) => path.basename(s.perfil)));
    let nombres: string[];
    try {
      nombres = await readdir(this.d.carpetaTmp);
    } catch {
      return;
    }
    for (const n of nombres) {
      if (!PERFIL_TEMPORAL.test(n) || vivos.has(n)) continue;
      const ruta = path.join(this.d.carpetaTmp, n);
      const info = await lstat(ruta).catch(() => null);
      if (info?.isDirectory() && !info.isSymbolicLink()) await this.borrarPerfil(ruta);
    }
  }

  private async cerrarInterna(s: Interna): Promise<void> {
    if (!s.terminada) {
      // Cierre amable por DevTools; si no responde a tiempo, se termina el proceso propio.
      await s.cdp?.enviar('Browser.close').catch(() => undefined);
      let t: NodeJS.Timeout | undefined;
      await Promise.race([
        s.fin,
        new Promise<void>((r) => {
          t = setTimeout(() => {
            s.hijo.matar();
            r();
          }, this.d.plazoCierreMs ?? 4000);
        }),
      ]);
      clearTimeout(t);
    }
    await this.limpiar(s);
  }

  /** Idempotente: cierra DevTools, borra el perfil temporal y olvida la sesión. */
  private async limpiar(s: Interna): Promise<void> {
    s.terminada = true;
    s.cdp?.cerrar();
    s.cdp = null;
    await this.borrarPerfil(s.perfil);
    this.sesiones.delete(s.id);
  }

  /** Solo borra una carpeta `region-xxxxxx` directamente dentro de la carpeta temporal propia. */
  private async borrarPerfil(ruta: string): Promise<void> {
    if (path.dirname(ruta) !== this.d.carpetaTmp || !PERFIL_TEMPORAL.test(path.basename(ruta))) {
      return;
    }
    await rm(ruta, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 }).catch(
      () => undefined,
    );
  }

  /** Espera `DevToolsActivePort`, conecta por 127.0.0.1 y aplica la región a cada pestaña. */
  private async configurar(s: Interna, pais: PaisRegion): Promise<void> {
    const espera = this.d.esperaMs ?? 150;
    const limite = Date.now() + (this.d.plazoCdpMs ?? 20_000);
    let url: string | null = null;
    while (!url) {
      if (s.terminada) throw new Error('el navegador se cerró');
      url = leerPuertoCdp(
        await readFile(path.join(s.perfil, 'DevToolsActivePort'), 'utf8').catch(() => ''),
      );
      if (url) break;
      if (Date.now() > limite) throw new Error('DevTools no apareció');
      await new Promise((r) => setTimeout(r, espera));
    }
    const cdp = clienteCdp(await this.conectar(url));
    s.cdp = cdp;
    const version = await cdp.enviar('Browser.getVersion');
    const userAgent = typeof version.userAgent === 'string' ? version.userAgent : null;
    // Permiso de geolocalización dentro de ESTE perfil temporal (nada de otros perfiles).
    await cdp.enviar('Browser.grantPermissions', { permissions: ['geolocation'] }).catch(() => {});
    const aplicar = async (sesionId: string): Promise<void> => {
      const en = (m: string, p: object): Promise<unknown> =>
        cdp.enviar(m, p, sesionId).catch(() => undefined);
      await en('Emulation.setTimezoneOverride', { timezoneId: pais.zona });
      await en('Emulation.setLocaleOverride', { locale: pais.idioma });
      await en('Emulation.setGeolocationOverride', {
        latitude: pais.lat,
        longitude: pais.lon,
        accuracy: 100,
      });
      if (userAgent) {
        await en('Emulation.setUserAgentOverride', { userAgent, acceptLanguage: pais.aceptar });
      }
    };
    const enCurso = new Set<Promise<void>>();
    cdp.alEvento((metodo, params) => {
      if (metodo !== 'Target.attachedToTarget') return;
      const sesionId = params.sessionId;
      const tipo = (params.targetInfo as { type?: unknown } | undefined)?.type;
      if (typeof sesionId !== 'string') return;
      const p = (async () => {
        if (tipo === 'page') await aplicar(sesionId);
        // Siempre se reanuda: una pestaña sin reanudar se queda congelada.
        await cdp.enviar('Runtime.runIfWaitingForDebugger', {}, sesionId).catch(() => undefined);
      })();
      enCurso.add(p);
      void p.finally(() => enCurso.delete(p));
    });
    await cdp.enviar('Target.setAutoAttach', {
      autoAttach: true,
      waitForDebuggerOnStart: true,
      flatten: true,
    });
    const { targetInfos } = (await cdp.enviar('Target.getTargets')) as {
      targetInfos?: { targetId?: string; type?: string }[];
    };
    for (const t of targetInfos ?? []) {
      if (t.type === 'page' && typeof t.targetId === 'string') {
        await cdp
          .enviar('Target.attachToTarget', { targetId: t.targetId, flatten: true })
          .catch(() => undefined);
      }
    }
    // `abrir` no vuelve hasta que la región está puesta en las pestañas que ya existían.
    for (let i = 0; i < 5; i++) {
      await new Promise((r) => setTimeout(r, 0));
      if (enCurso.size === 0) break;
      await Promise.all([...enCurso]);
    }
  }
}
