import { createHash, randomUUID, X509Certificate } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import {
  argsClamscan,
  ordenesInstalarClamav,
  PLAZO_ESCANER_MS,
  rutaClamscan,
  type EscanerLocal,
  type SalidaEscanerLocal,
} from './escanerLocal';
import {
  chmod,
  lstat,
  mkdtemp,
  readdir,
  readFile,
  rm,
  stat,
  statfs,
  writeFile,
} from 'node:fs/promises';
import {
  arch,
  cpus,
  freemem,
  homedir,
  networkInterfaces,
  tmpdir,
  totalmem,
  userInfo,
} from 'node:os';
import path from 'node:path';
import { equipoDesconocido, type InfoEquipo } from '../equipo/tipos';
import type {
  EventoDisco,
  FormatoUnidad,
  LecturaDiscos,
  ResultadoLecturaAdmin,
} from '../discos/tipos';
import { ErrorWolf } from '../errores';
import { esPrivadaRfc1918 } from '../miRed/rfc1918';
import { buscarEjecutableEnPath } from './buscar';
import { rutaBasePorDefecto } from './carpetas';
import { conexionDesdeInterfaces, type InterfazConexion } from './conexionRed';
import type { PerfilRed, ReglasEntrada } from './firewallWin';
import type { ReglaExportada, RegistroProtegido } from './firewallCambiosWin';
import type {
  InfoProceso,
  ObjetivoFinalizarElevado,
  ResultadoFinalizarElevado,
} from './inspeccionProcesosWin';
import type { LanzadorOculto } from './lanzarOculto';
import type { FilaNetstat } from './netstat';
import { PathUsuarioUnix } from './pathUsuarioUnix';
import type {
  AdaptadorRed,
  CarpetaCompartida,
  OpcionesPing,
  ResultadoPing,
  ResultadoRecursos,
  VecinoRed,
} from './redWin';
import { RESPALDO_MEMORIA_NEUTRO } from './respaldoMemoria';
import type { CarpetasVetadasSandbox } from './sandboxWin';
import { lanzarSeparado, type LanzadorSeparado } from './terminalWin';
import { ordenTerminalUnix, terminalesUnix } from './terminalUnix';
import type {
  AccesoPathSistema,
  AccesoPathUsuario,
  AtributosArchivo,
  CarpetaNubeDetectada,
  ComandoManual,
  ConexionActiva,
  EditorDisponible,
  Ejecutor,
  EstadoAntivirus,
  EstadoCaptura,
  EstadoPantalla,
  IdCatalogo,
  IdEditor,
  IdentidadUsuario,
  InstalacionAjena,
  MemoriaSistema,
  MuestraPlataforma,
  NavegadorLimpieza,
  ObjetivoVaciado,
  OpcionesAbrirTerminal,
  OpcionesEscrituraAdmin,
  PerfilFirefoxSistema,
  PlataformaCompleta,
  ProcesoUsuario,
  RangoPuertos,
  ResultadoEscritura,
  ResultadoPurga,
  ResultadoVaciadoProceso,
  RutasCategoriaLimpieza,
  ServicioSistema,
  TerminalDisponible,
  UnidadDisco,
  AppxInstalada,
  InterfazDns,
} from './tipos';
import { permisoAceptado, type MotivoPermiso } from './permisoAdmin';
import { ENTORNO_REAL, type EntornoVirtualizado } from './virtualizacionWin';

/** Un proceso de la tabla del sistema (Linux: `/proc`; macOS: `ps`). */
export interface FilaProceso {
  pid: number;
  ppid: number;
  uid: number;
  /** Hora de creación: texto opaco, se compara por igualdad. */
  inicio: string;
  /** Lo mismo en milisegundos de 1970, para ordenar en el tiempo. */
  inicioMs: number;
  /** Ruta completa del programa; null si no se pudo leer (proceso de otra cuenta). */
  ruta: string | null;
  nombre: string;
  /** Memoria residente, en bytes. */
  memoria: number;
  /** Milisegundos de procesador gastados desde que empezó (Linux). */
  cpuMs?: number;
  /** % de un núcleo que ya calcula el sistema (macOS). */
  cpu?: number;
}

/** Puerto TCP en escucha y su dueño (`pid` 0: el sistema no deja ver de quién es). */
export interface EscuchaTcp {
  puerto: number;
  pid: number;
}

export interface OpcionesUnix {
  entorno?: NodeJS.ProcessEnv;
  existe?: (ruta: string) => boolean;
  lanzar?: LanzadorSeparado;
  arquitectura?: string;
  inicio?: string;
}

const CARPETAS_SISTEMA = ['/usr/bin', '/bin', '/usr/sbin', '/sbin'] as const;

/** Donde quedan los programas instalados a mano, con Homebrew, Flatpak o Snap. */
const CARPETAS_EXTRA = [
  '/usr/local/bin',
  '/opt/homebrew/bin',
  '/opt/homebrew/sbin',
  '/usr/local/sbin',
  '/snap/bin',
  '/var/lib/flatpak/exports/bin',
];

const NOMBRE_SERVICIO = /^[A-Za-z0-9][A-Za-z0-9_.@-]{0,79}$/;
const HUELLA_SHA1 = /^[0-9A-Fa-f]{40}$/;

/** Texto entre comillas simples para `sh` (sirve con cualquier contenido). */
export const comillasSh = (t: string): string => `'${t.replace(/'/g, `'\\''`)}'`;

/** SHA-1 (en minúsculas) de cada certificado de un texto PEM; los ilegibles se saltan. */
export function huellasDePem(texto: string): string[] {
  const res: string[] = [];
  for (const m of texto.matchAll(/-----BEGIN CERTIFICATE-----[\s\S]+?-----END CERTIFICATE-----/g)) {
    try {
      res.push(new X509Certificate(m[0]).fingerprint.replace(/:/g, '').toLowerCase());
    } catch {
      // no es un certificado válido
    }
  }
  return res;
}

/** Descendientes (hijos, nietos…) de cada PID en una tabla ya leída. */
export function descendientesDe(
  tabla: readonly Pick<FilaProceso, 'pid' | 'ppid'>[],
  pids: readonly number[],
): Map<number, number[]> {
  const hijos = new Map<number, number[]>();
  for (const f of tabla) hijos.set(f.ppid, [...(hijos.get(f.ppid) ?? []), f.pid]);
  const res = new Map<number, number[]>();
  for (const raiz of new Set(pids)) {
    const vistos = new Set<number>();
    const cola = [...(hijos.get(raiz) ?? [])];
    while (cola.length > 0) {
      const p = cola.shift()!;
      if (p === raiz || vistos.has(p)) continue;
      vistos.add(p);
      cola.push(...(hijos.get(p) ?? []));
    }
    res.set(raiz, [...vistos]);
  }
  return res;
}

/** Perfiles de `profiles.ini` con rutas de Unix (sin `..`; fuera de la carpeta, marcados). */
export function perfilesFirefoxUnix(texto: string, base: string): PerfilFirefoxSistema[] {
  const res: PerfilFirefoxSistema[] = [];
  for (const bloque of texto.split(/^\s*\[/m)) {
    if (!/^Profile\d+\]/i.test(bloque)) continue;
    const ruta = /^\s*Path\s*=\s*(.+?)\s*$/im.exec(bloque)?.[1];
    const relativa = !/^\s*IsRelative\s*=\s*0\s*$/im.test(bloque);
    if (!ruta || ruta.split('/').includes('..')) continue;
    if (relativa) {
      if (!ruta.startsWith('/')) res.push({ ruta: path.posix.join(base, ruta), fuera: false });
    } else if (ruta.startsWith('/')) {
      const normal = path.posix.normalize(ruta);
      res.push({ ruta: normal, fuera: !normal.startsWith(`${base}/`) });
    }
  }
  return res;
}

/** Resultado de `ping` de Linux y macOS: un `time=` por respuesta. */
export function interpretarPingUnix(salida: string): number[] {
  return [...salida.matchAll(/time[=<]\s*([\d.]+)\s*ms/gi)].map((m) => Number(m[1]));
}

/**
 * Lo que comparten Linux y macOS. Las mismas reglas que en Windows: los programas del sistema van
 * por ruta absoluta (nunca los del PATH ni los de la carpeta actual), nada se eleva sin que la
 * persona lo pida y lo que no se puede leer se dice, no se inventa.
 */
export abstract class PlataformaUnix implements PlataformaCompleta {
  protected readonly entorno: NodeJS.ProcessEnv;
  protected readonly existe: (ruta: string) => boolean;
  protected readonly lanzar: LanzadorSeparado;
  private readonly arquitectura: string;
  private readonly inicio: string;
  /** Un solo permiso a la vez, y se puede cortar al cerrar la app. */
  private cola: Promise<unknown> = Promise.resolve();
  private readonly elevaciones = new Set<AbortController>();
  private generacion = 0;

  constructor(
    protected readonly ejecutar: Ejecutor,
    o: OpcionesUnix = {},
  ) {
    this.entorno = o.entorno ?? process.env;
    this.existe = o.existe ?? existsSync;
    this.lanzar = o.lanzar ?? lanzarSeparado;
    this.arquitectura = o.arquitectura ?? arch();
    this.inicio = o.inicio ?? homedir();
  }

  // ---- Lo propio de cada sistema ----

  protected abstract readonly sistema: 'linux' | 'darwin';
  /** Todos los procesos, o solo el pedido (una lista vacía si no existe). */
  protected abstract tabla(pid?: number): Promise<FilaProceso[]>;
  protected abstract escuchas(): Promise<EscuchaTcp[]>;
  /** Orden completa que pide permiso de administrador y corre `sh -c <script> sh <args…>`. */
  protected abstract ordenElevada(script: string, args: string[]): { cmd: string; args: string[] };
  /** ¿La persona cerró el aviso del permiso? */
  protected abstract canceloPermiso(codigo: number, stderr: string): boolean;
  protected abstract programaSha256(): string;
  protected abstract candidatosEditor(): Record<IdEditor, string[]>;
  abstract instalarCertificadoUsuario(rutaCrt: string): Promise<ResultadoEscritura>;
  abstract quitarCertificadoUsuario(huella: string): Promise<ResultadoEscritura>;
  abstract certificadoInstalado(huella: string): Promise<boolean>;
  abstract raicesSistema(): Promise<string>;
  abstract carpetaConfigApps(): string;
  abstract carpetasPerfil(): string[];
  abstract carpetasDelSistema(): string[];
  abstract instalacionesAjenas(): Promise<InstalacionAjena[]>;
  abstract carpetasNube(): Promise<CarpetaNubeDetectada[]>;
  abstract serviciosSistema(nombres: string[]): Promise<ServicioSistema[]>;
  abstract detenerServicioSistema(nombre: string): Promise<ResultadoEscritura>;
  abstract comandoManual(c: ComandoManual): string;
  abstract libreOffice(): Promise<string | null>;
  abstract capturaDisponible(): Promise<EstadoCaptura>;
  abstract infoEquipo(): Promise<InfoEquipo>;
  abstract saludDiscos(): Promise<LecturaDiscos | null>;
  abstract saludDiscosAdmin(): Promise<ResultadoLecturaAdmin>;
  abstract formatoUnidades(): Promise<FormatoUnidad[]>;
  abstract eventosDisco(): Promise<EventoDisco[] | null>;
  abstract unidadesLocales(): Promise<UnidadDisco[]>;
  abstract memoriaDelSistema(): Promise<MemoriaSistema | null>;
  abstract purgarListaEspera(): Promise<ResultadoPurga>;
  abstract vecinosRed(): Promise<VecinoRed[] | null>;
  abstract carpetasCompartidas(): Promise<CarpetaCompartida[] | null>;
  abstract dejarDeCompartir(nombre: string, ruta: string): Promise<ResultadoEscritura>;
  protected abstract rutaDefecto(): Promise<{ interfaz: string; puerta: string | null } | null>;
  protected abstract servidoresDns(): Promise<string[]>;
  protected abstract carpetaFirefox(): string;
  protected abstract cachesNavegador(): Record<NavegadorLimpieza, string[]>;
  protected abstract argsPing(ip: string, o: OpcionesPing): string[];
  protected abstract puertoMinimo(): number;

  /** TCP en escucha y UDP abiertos, con su dirección. */
  abstract puertosAbiertos(): Promise<FilaNetstat[]>;
  protected abstract contadores(): Promise<Omit<MuestraPlataforma, 'procesos'>>;

  /** La tabla de procesos del sistema. */
  procesos(): Promise<FilaProceso[]> {
    return this.tabla();
  }

  private cpuPrevia: { en: number; ms: Map<string, number> } | null = null;

  /** Uso de los procesos pedidos, de la red y de los discos. El % es desde la muestra anterior. */
  async muestra(pids: number[]): Promise<MuestraPlataforma> {
    const pedidos = new Set(pids);
    const [tabla, resto] = await Promise.all([
      pids.length > 0 ? this.tabla() : Promise.resolve([]),
      this.contadores(),
    ]);
    const en = Date.now();
    const antes = this.cpuPrevia;
    const ms = new Map<string, number>();
    const procesos = tabla
      .filter((f) => pedidos.has(f.pid))
      .map((f) => {
        const clave = `${f.pid}|${f.inicio}`;
        let cpu = f.cpu ?? 0;
        if (f.cpuMs !== undefined) {
          ms.set(clave, f.cpuMs);
          const previo = antes?.ms.get(clave);
          if (antes && previo !== undefined && en > antes.en) {
            cpu = Math.max(0, ((f.cpuMs - previo) / (en - antes.en)) * 100);
          }
        }
        return {
          pid: f.pid,
          cpu,
          ramBytes: f.memoria,
          uptimeS: Math.max(0, Math.round((en - f.inicioMs) / 1000)),
        };
      });
    this.cpuPrevia = { en, ms };
    return { procesos, ...resto };
  }

  // ---- Utilidades ----

  /** Programa del sistema por ruta absoluta, o null si no está. */
  protected delSistema(nombre: string): string | null {
    for (const c of CARPETAS_SISTEMA) {
      const r = `${c}/${nombre}`;
      if (this.existe(r)) return r;
    }
    return null;
  }

  /** Salida de un programa del sistema en inglés y sin variables raras; null si falla o no está. */
  protected async leer(
    nombre: string,
    args: string[],
    timeoutMs = 15_000,
    senal?: AbortSignal,
  ): Promise<string | null> {
    const cmd = nombre.startsWith('/') ? nombre : this.delSistema(nombre);
    if (!cmd) return null;
    const r = await this.ejecutar(cmd, args, {
      timeoutMs,
      env: { LC_ALL: 'C', LANG: 'C' },
      ...(senal ? { senal } : {}),
    });
    return r.codigo === 0 ? r.stdout : null;
  }

  // ---- Permiso de administrador ----

  /**
   * Corre un guion con permiso de administrador: el sistema muestra su propia ventana y la clave
   * la escribe la persona ahí (WolfCore Dev nunca la ve). Los datos van como argumentos, nunca
   * dentro del texto del guion.
   */
  protected elevar(
    script: string,
    args: string[] = [],
    plazoMs = 120_000,
    vencimiento?: number,
    motivo: MotivoPermiso = 'general',
  ): Promise<ResultadoEscritura> {
    const generacion = this.generacion;
    const p = this.cola.then(async (): Promise<ResultadoEscritura> => {
      if (generacion !== this.generacion) return { ok: false, motivo: 'cancelado' };
      if (vencimiento !== undefined && vencimiento <= Date.now()) {
        return { ok: false, motivo: 'tiempo' };
      }
      if (!(await permisoAceptado(motivo))) return { ok: false, motivo: 'cancelado' };
      if (generacion !== this.generacion) return { ok: false, motivo: 'cancelado' };
      // Lo que quede tras leer el aviso.
      const queda = vencimiento === undefined ? plazoMs : vencimiento - Date.now();
      if (queda <= 0) return { ok: false, motivo: 'tiempo' };
      const control = new AbortController();
      this.elevaciones.add(control);
      const plazo = Math.min(plazoMs, queda);
      let vencio = false;
      const reloj = setTimeout(() => {
        vencio = true;
        control.abort();
      }, plazo);
      try {
        const o = this.ordenElevada(script, args);
        const r = await this.ejecutar(o.cmd, o.args, { senal: control.signal });
        if (vencio) return { ok: false, motivo: 'tiempo' };
        if (r.codigo === 0) return { ok: true };
        if (control.signal.aborted || this.canceloPermiso(r.codigo, r.stderr)) {
          return { ok: false, motivo: 'cancelado' };
        }
        const detalle = r.stderr.trim().slice(0, 300);
        return { ok: false, motivo: 'error', ...(detalle ? { detalle } : {}) };
      } catch (e) {
        return { ok: false, motivo: 'error', detalle: e instanceof Error ? e.message : String(e) };
      } finally {
        clearTimeout(reloj);
        this.elevaciones.delete(control);
      }
    });
    this.cola = p.catch(() => undefined);
    return p;
  }

  cancelarEscriturasAdmin(): void {
    this.generacion++;
    for (const c of this.elevaciones) c.abort();
  }

  async limpiarTemporalesAdmin(): Promise<void> {
    const dir = tmpdir();
    const uid = userInfo().uid;
    for (const n of await readdir(dir).catch(() => [] as string[])) {
      if (!/^wolfcore-admin-[A-Za-z0-9]{6}$/.test(n)) continue;
      const r = path.join(dir, n);
      const st = await lstat(r).catch(() => null);
      if (st?.isDirectory() && st.uid === uid && Date.now() - st.mtimeMs > 3_600_000) {
        await rm(r, { recursive: true, force: true }).catch(() => undefined);
      }
    }
  }

  rutaHosts(): string {
    return '/etc/hosts';
  }

  /**
   * El guion elevado vuelve a comprobar que lo que va a escribir es lo que se le pidió (SHA-256
   * sobre una copia que solo administra root) y que el destino no cambió mientras se esperaba el
   * permiso. Se escribe dentro del mismo archivo para no perder sus permisos ni sus enlaces.
   */
  async escribirComoAdmin(
    destino: string,
    contenido: string,
    o: OpcionesEscrituraAdmin = {},
  ): Promise<ResultadoEscritura> {
    if (!path.posix.isAbsolute(destino) || /[\0\r\n]/.test(destino)) {
      return { ok: false, motivo: 'error', detalle: 'Ruta no válida' };
    }
    const datos = Buffer.from(contenido, 'utf8');
    const huella = createHash('sha256').update(datos).digest('hex');
    const dir = await mkdtemp(path.join(tmpdir(), 'wolfcore-admin-'));
    const origen = path.join(dir, 'contenido');
    try {
      await writeFile(origen, datos, { mode: 0o600 });
      const suma = this.programaSha256();
      const script = [
        'set -eu',
        'umask 077',
        'copia=$(mktemp)',
        'trap \'rm -f "$copia"\' EXIT',
        'cat -- "$1" > "$copia"',
        `[ "$(${suma} < "$copia" | cut -c1-64)" = "$3" ] || { echo "el contenido cambio" >&2; exit 21; }`,
        'if [ "$4" != "-" ]; then',
        '  if [ -e "$2" ]; then',
        `    actual=$(${suma} < "$2" | cut -c1-64)`,
        '  else',
        '    actual=NINGUNO',
        '  fi',
        '  [ "$actual" = "$4" ] || { echo "cambio-concurrente" >&2; exit 22; }',
        'fi',
        'if [ -e "$2" ]; then cat -- "$copia" > "$2"; else cat -- "$copia" > "$2"; chmod 644 -- "$2"; fi',
      ].join('\n');
      return await this.elevar(
        script,
        [origen, destino, huella, o.hashPrevio ?? '-'],
        o.tiempoLimiteMs ?? 120_000,
        o.vencimientoUnixMs,
        'hosts',
      );
    } finally {
      await rm(dir, { recursive: true, force: true }).catch(() => undefined);
    }
  }

  async quitarSoloLecturaHosts(): Promise<ResultadoEscritura> {
    return this.elevar('chmod u+w /etc/hosts', [], 120_000, undefined, 'hosts');
  }

  async esAdministrador(): Promise<boolean> {
    return userInfo().uid === 0;
  }

  // ---- Carpetas e identidad ----

  carpetaDatos(): string {
    return rutaBasePorDefecto(this.entorno, this.sistema);
  }

  carpetaInicio(): string {
    return this.inicio;
  }

  idCatalogo(): IdCatalogo {
    const s = this.sistema === 'darwin' ? 'mac' : 'linux';
    return this.arquitectura === 'arm64' ? `${s}-arm64` : `${s}-x64`;
  }

  nombreEjecutable(base: string): string {
    return base;
  }

  ejecutable(nombre: 'nginx' | 'httpd' | 'php-cgi' | 'php' | 'cloudflared'): string {
    return nombre;
  }

  carpetasNpmGlobal(): string[] {
    return [
      path.posix.join(this.inicio, '.npm-global'),
      path.posix.join(this.inicio, '.local'),
      '/usr/local',
      '/opt/homebrew',
      '/usr',
    ];
  }

  async carpetasContenedores(motor: 'docker' | 'podman'): Promise<string[]> {
    return [
      ...(motor === 'docker'
        ? [
            '/Applications/Docker.app/Contents/Resources/bin',
            path.posix.join(this.inicio, '.docker/bin'),
          ]
        : ['/opt/podman/bin']),
      ...CARPETAS_EXTRA,
    ];
  }

  async buscarEjecutable(nombre: string, extras: string[] = []): Promise<string | null> {
    return buscarEjecutableEnPath(
      nombre.replace(/\.exe$/i, ''),
      {
        entorno: this.entorno,
        existe: this.existe,
        extras: [
          ...extras,
          path.posix.join(this.inicio, '.local/bin'),
          ...CARPETAS_EXTRA,
          ...CARPETAS_SISTEMA,
        ],
      },
      this.sistema,
    );
  }

  pathUsuario(o: { respaldo?: string } = {}): AccesoPathUsuario {
    return new PathUsuarioUnix({ inicio: this.inicio, entorno: this.entorno, ...o });
  }

  /** El PATH del sistema (`/etc/paths`, `/etc/environment`) se ve, pero no se cambia desde la app. */
  pathSistema(): AccesoPathSistema {
    return {
      valorCrudo: async () => ({
        valor: this.entorno.PATH ?? CARPETAS_SISTEMA.join(':'),
        tipo: 'PATH',
      }),
      escribir: async () => ({
        ok: false,
        motivo: 'denegado',
        detalle: 'El PATH del sistema lo administra el propio sistema',
      }),
    };
  }

  async leerVariableUsuario(nombre: string): Promise<string | null> {
    return new PathUsuarioUnix({ inicio: this.inicio, entorno: this.entorno }).leerVariable(nombre);
  }

  async variableUsuario(nombre: string, valor: string | null): Promise<ResultadoEscritura> {
    try {
      await new PathUsuarioUnix({
        inicio: this.inicio,
        entorno: this.entorno,
      }).escribirVariable(nombre, valor);
      return { ok: true };
    } catch (e) {
      return { ok: false, motivo: 'error', detalle: e instanceof Error ? e.message : String(e) };
    }
  }

  async carpetaDocumentos(): Promise<string> {
    return path.posix.join(this.inicio, 'Documents');
  }

  // ---- Terminales y editores ----

  async terminalesInstaladas(): Promise<TerminalDisponible[]> {
    return terminalesUnix(this.sistema, this.existe);
  }

  async abrirTerminal(cwd: string, o: OpcionesAbrirTerminal = {}): Promise<void> {
    const hay = await this.terminalesInstaladas();
    const elegida = hay.find((t) => t.id === o.terminal) ?? hay[0];
    if (!elegida) {
      throw new ErrorWolf('terminal.no_instalada', 'No se encontró ninguna terminal instalada.');
    }
    const variables = Object.entries(o.env ?? {}).filter(([k]) => /^[A-Za-z_]\w*$/.test(k));
    const comando = o.comando ?? [];
    if (comando.length === 0 && variables.length === 0) {
      const orden = ordenTerminalUnix(this.sistema, elegida, cwd)!;
      await this.lanzar(orden.cmd, orden.args, { cwd, env: { ...this.entorno } });
      return;
    }
    // Con un comando o con variables: un guion propio, solo legible por el usuario, que se borra
    // al empezar. Así vale igual en una terminal que no hereda el entorno de quien la abre.
    const dir = await mkdtemp(path.join(tmpdir(), 'wolfcore-terminal-'));
    const guion = path.join(dir, 'WolfCore Dev.command');
    const shell = this.entorno.SHELL?.startsWith('/') ? this.entorno.SHELL : '/bin/sh';
    const lineas = [
      '#!/bin/sh',
      `rm -rf -- ${comillasSh(dir)}`,
      `cd -- ${comillasSh(cwd)} || exit 1`,
      ...variables.map(([k, v]) =>
        v === undefined ? `unset ${k}` : `export ${k}=${comillasSh(v)}`,
      ),
      ...(comando.length > 0 ? [comando.map(comillasSh).join(' ')] : []),
      `exec ${comillasSh(shell)} -i`,
    ];
    await writeFile(guion, `${lineas.join('\n')}\n`, { mode: 0o700 });
    const orden = ordenTerminalUnix(this.sistema, elegida, cwd, guion)!;
    await this.lanzar(orden.cmd, orden.args, { cwd, env: { ...this.entorno } });
  }

  async editoresInstalados(): Promise<EditorDisponible[]> {
    const { NOMBRES_EDITOR } = await import('./editoresWin');
    const res: EditorDisponible[] = [];
    for (const [id, rutas] of Object.entries(this.candidatosEditor()) as [IdEditor, string[]][]) {
      const ruta = rutas.find((r) => this.existe(r));
      if (ruta) res.push({ id, nombre: NOMBRES_EDITOR[id], ruta });
    }
    return res;
  }

  async abrirUrl(url: string): Promise<void> {
    let u: URL;
    try {
      u = new URL(url);
    } catch {
      throw new Error(`URL no permitida: ${url}`);
    }
    if (u.protocol !== 'http:' && u.protocol !== 'https:') {
      throw new Error(`URL no permitida: ${url}`);
    }
    const cmd = this.delSistema(this.sistema === 'darwin' ? 'open' : 'xdg-open');
    if (!cmd) throw new Error('No se encontró con qué abrir el navegador.');
    await this.lanzar(cmd, [u.href], { cwd: this.inicio, env: { ...this.entorno } });
  }

  // ---- Procesos ----

  /** Los servidores se lanzan directamente: aquí ningún programa abre una ventana de consola. */
  lanzadorOculto(): LanzadorOculto | null {
    return null;
  }

  private async fila(pid: number): Promise<FilaProceso | null> {
    if (!Number.isSafeInteger(pid) || pid <= 0) return null;
    return (await this.tabla(pid)).find((f) => f.pid === pid) ?? null;
  }

  async descendientes(pids: number[]): Promise<Map<number, number[]>> {
    return descendientesDe(await this.tabla(), pids);
  }

  async procesoVivo(pid: number): Promise<{ vivo: boolean; ejecutable?: string }> {
    const f = await this.fila(pid).catch(() => null);
    if (f) return { vivo: true, ejecutable: f.nombre };
    try {
      process.kill(pid, 0);
      return { vivo: true };
    } catch (e) {
      return { vivo: (e as NodeJS.ErrnoException).code === 'EPERM' };
    }
  }

  async inicioProceso(pid: number): Promise<string | null> {
    return (await this.fila(pid).catch(() => null))?.inicio ?? null;
  }

  async inicioDeProceso(pid: number): Promise<string | null> {
    return (await this.fila(pid))?.inicio ?? null;
  }

  mismoInicio(a: string, b: string): boolean {
    return a === b;
  }

  inicioAnteriorA(inicio: string, instanteMs: number): boolean {
    const ms = Number(inicio.split(':')[0]);
    return Number.isFinite(ms) && ms > 0 && ms < instanteMs;
  }

  async rutaProceso(pid: number): Promise<string | null> {
    return (await this.fila(pid).catch(() => null))?.ruta ?? null;
  }

  async inspeccionarProcesos(pids: number[]): Promise<Map<number, InfoProceso>> {
    const pedidos = new Set(pids);
    const uid = userInfo().uid;
    const res = new Map<number, InfoProceso>();
    for (const f of await this.tabla().catch(() => [] as FilaProceso[])) {
      if (!pedidos.has(f.pid)) continue;
      res.set(f.pid, {
        pid: f.pid,
        ruta: f.ruta,
        creado: f.inicio,
        creadoExacto: f.inicio,
        privilegio: f.uid === uid ? 'usuario' : f.uid === 0 ? 'elevado' : 'otroUsuario',
      });
    }
    return res;
  }

  async finalizarProcesoElevado(o: ObjetivoFinalizarElevado): Promise<ResultadoFinalizarElevado> {
    const antes = await this.fila(o.pid);
    if (!antes) return 'inexistente';
    if (antes.inicio !== o.creadoExacto || (antes.ruta !== null && antes.ruta !== o.ruta)) {
      return 'cambio';
    }
    const r = await this.elevar(
      'kill -TERM "$1" && sleep 2; kill -0 "$1" 2>/dev/null && kill -KILL "$1"; exit 0',
      [String(o.pid)],
      120_000,
      undefined,
      'proceso',
    );
    if (!r.ok) return r.motivo === 'error' ? 'error' : r.motivo;
    const despues = await this.fila(o.pid).catch(() => null);
    return despues?.inicio === o.creadoExacto ? 'fallo' : 'finalizado';
  }

  /**
   * Si WolfCore Dev se cae, el proceso se cierra solo (en Windows lo hace un Job Object): un `sh`
   * aparte mira cada segundo si la app sigue y, cuando falta, lo termina. Se va si termina antes él.
   */
  async atarAlCicloDeVida(
    pid: number,
    esperado?: { ruta: string; desdeMs: number },
  ): Promise<boolean> {
    const f = await this.fila(pid).catch(() => null);
    if (!f || pid === process.pid) return false;
    // El reloj de arranque del sistema tiene un segundo de precisión.
    // Un hijo directo ya es el que se acaba de lanzar, aunque su nombre sea el de su intérprete.
    if (
      esperado &&
      ((f.ppid !== process.pid && f.ruta !== esperado.ruta) || f.inicioMs < esperado.desdeMs - 2000)
    ) {
      return false;
    }
    try {
      await this.lanzar(
        '/bin/sh',
        [
          '-c',
          'while kill -0 "$1" 2>/dev/null; do kill -0 "$2" 2>/dev/null || exit 0; sleep 1; done; kill "$2" 2>/dev/null',
          'sh',
          String(process.pid),
          String(pid),
        ],
        { cwd: '/', env: { PATH: '/usr/bin:/bin' } },
      );
      return true;
    } catch {
      return false;
    }
  }

  /** Primero se pide que terminen (SIGTERM) y, si alguno sigue, se corta. Solo el árbol del PID. */
  async matarArbol(pid: number): Promise<void> {
    if (!Number.isSafeInteger(pid) || pid <= 1 || pid === process.pid) return;
    const tabla = await this.tabla().catch(() => [] as FilaProceso[]);
    const arbol = [...(descendientesDe(tabla, [pid]).get(pid) ?? []).reverse(), pid];
    const inicios = new Map(tabla.map((f) => [f.pid, f.inicio]));
    const senal = (p: number, s: NodeJS.Signals): boolean => {
      try {
        process.kill(p, s);
        return true;
      } catch {
        return false;
      }
    };
    let vivos = arbol.filter((p) => senal(p, 'SIGTERM'));
    for (let i = 0; i < 20 && vivos.length > 0; i++) {
      await new Promise((r) => setTimeout(r, 100));
      vivos = vivos.filter((p) => {
        try {
          process.kill(p, 0);
          return true;
        } catch {
          return false;
        }
      });
    }
    if (vivos.length === 0) return;
    const ahora = new Map(
      (await this.tabla().catch(() => [] as FilaProceso[])).map((f) => [f.pid, f.inicio]),
    );
    // Un PID que ahora es de otro proceso (otra hora de inicio) nunca se toca.
    for (const p of vivos) if (ahora.get(p) === inicios.get(p)) senal(p, 'SIGKILL');
  }

  async procesosDelUsuario(): Promise<ProcesoUsuario[]> {
    const { uid, username } = userInfo();
    return (await this.tabla())
      .filter((f) => f.uid === uid)
      .map((f) => ({
        pid: f.pid,
        nombre: f.nombre,
        ruta: f.ruta,
        inicio: f.inicio,
        memoria: f.memoria,
        memoriaPrivada: null,
        ventana: false,
        sesion: 0,
        usuario: username,
      }));
  }

  async identidadActual(): Promise<IdentidadUsuario> {
    return { usuario: userInfo().username, sesion: 0 };
  }

  rutasProtegidas(): string[] {
    return this.carpetasDelSistema();
  }

  // ---- Puertos ----

  puertoMinimoSinPrivilegios(): number {
    return this.puertoMinimo();
  }

  async duenosDePuertos(puertos: number[]): Promise<Map<number, { pid: number; nombre: string }>> {
    const res = new Map<number, { pid: number; nombre: string }>();
    if (puertos.length === 0) return res;
    const pedidos = new Set(puertos);
    const hallados = (await this.escuchas()).filter((e) => pedidos.has(e.puerto));
    if (hallados.length === 0) return res;
    const nombres = new Map((await this.tabla()).map((f) => [f.pid, f.nombre]));
    for (const e of hallados) {
      const previo = res.get(e.puerto);
      if (previo && previo.pid !== 0 && (e.pid === 0 || previo.pid < e.pid)) continue;
      res.set(e.puerto, { pid: e.pid, nombre: nombres.get(e.pid) ?? 'desconocido' });
    }
    return res;
  }

  async quienUsaPuerto(puerto: number): Promise<{ pid: number; nombre: string } | null> {
    return (await this.duenosDePuertos([puerto])).get(puerto) ?? null;
  }

  async rangosReservados(): Promise<RangoPuertos[]> {
    return [];
  }

  abstract conexionesActivas(): Promise<ConexionActiva[]>;

  // ---- Archivos ----

  async restringirAlUsuario(ruta: string, o: { carpeta?: boolean } = {}): Promise<boolean> {
    try {
      await chmod(ruta, o.carpeta ? 0o700 : 0o600);
      return true;
    } catch {
      return false;
    }
  }

  async duenoEsUsuario(ruta: string): Promise<boolean> {
    try {
      return (await stat(ruta)).uid === userInfo().uid;
    } catch {
      return false;
    }
  }

  async atributosArchivo(ruta: string): Promise<AtributosArchivo | null> {
    try {
      const st = await lstat(ruta);
      return { soloLectura: (st.mode & 0o222) === 0, oculto: path.basename(ruta).startsWith('.') };
    } catch {
      return null;
    }
  }

  private papelera: ((ruta: string) => Promise<void>) | null = null;

  registrarPapelera(enviar: (ruta: string) => Promise<void>): void {
    this.papelera = enviar;
  }

  async aPapelera(ruta: string): Promise<boolean> {
    if (!this.papelera) return false;
    try {
      await this.papelera(ruta);
      return true;
    } catch {
      return false;
    }
  }

  // La Papelera de reciclaje (SHQueryRecycleBin/SHEmptyRecycleBin) es solo de Windows.
  async tamanoPapelera(): Promise<{ bytes: number; elementos: number } | null> {
    return null;
  }

  async vaciarPapelera(): Promise<boolean> {
    return false;
  }

  async listarAppx(): Promise<AppxInstalada[]> {
    return [];
  }

  async desinstalarAppx(): Promise<boolean> {
    return false;
  }

  async listarDns(): Promise<InterfazDns[]> {
    return [];
  }

  async aplicarDns(): Promise<ResultadoEscritura> {
    return { ok: false, motivo: 'error', detalle: 'Solo Windows.' };
  }

  // ---- Navegadores y limpieza ----

  async perfilesFirefox(): Promise<PerfilFirefoxSistema[]> {
    const base = this.carpetaFirefox();
    const ini = await readFile(path.posix.join(base, 'profiles.ini'), 'utf8').catch(() => null);
    return ini === null ? [] : perfilesFirefoxUnix(ini, base);
  }

  /** Firefox deja `lock` (un enlace a `ip:+pid`) mientras tiene el perfil abierto. */
  async firefoxEnUso(perfil: string): Promise<boolean> {
    const enlace = await lstat(path.posix.join(perfil, 'lock')).catch(() => null);
    if (!enlace?.isSymbolicLink()) return false;
    return (await this.navegadoresAbiertos()).includes('firefox');
  }

  async navegadoresAbiertos(): Promise<NavegadorLimpieza[]> {
    const rutas = (await this.procesosDelUsuario()).map((p) => (p.ruta ?? p.nombre).toLowerCase());
    const patron: Record<NavegadorLimpieza, RegExp> = {
      chrome: /google.?chrome|\/chrome$/,
      edge: /microsoft.?edge|\/msedge$/,
      brave: /brave/,
      firefox: /firefox/,
    };
    return (Object.keys(patron) as NavegadorLimpieza[]).filter((n) =>
      rutas.some((r) => patron[n].test(r)),
    );
  }

  async rutasLimpieza(carpetaDatos: string): Promise<RutasCategoriaLimpieza[]> {
    const res: RutasCategoriaLimpieza[] = [];
    for (const [navegador, bases] of Object.entries(this.cachesNavegador()) as [
      NavegadorLimpieza,
      string[],
    ][]) {
      const rutas: string[] = [];
      for (const base of bases) {
        for (const perfil of await readdir(base).catch(() => [] as string[])) {
          for (const c of ['Cache', 'Code Cache', 'GPUCache', 'cache2']) {
            const r = path.posix.join(base, perfil, c);
            const st = await lstat(r).catch(() => null);
            if (st?.isDirectory()) rutas.push(r);
          }
        }
      }
      if (rutas.length > 0) {
        res.push({
          categoria: `cache-${navegador}`,
          rutas,
          requiereAdmin: false,
          navegador,
          anclas: [this.inicio],
        });
      }
    }
    res.push(
      {
        categoria: 'wolfcore-descargas',
        rutas: [path.posix.join(carpetaDatos, 'tmp')],
        requiereAdmin: false,
        anclas: [carpetaDatos],
      },
      {
        categoria: 'wolfcore-registros',
        rutas: [path.posix.join(carpetaDatos, 'logs')],
        requiereAdmin: false,
        anclas: [carpetaDatos],
      },
    );
    return res;
  }

  // ---- Red ----

  async adaptadoresRed(): Promise<AdaptadorRed[] | null> {
    const con = await this.conexionRed();
    if (!con) return null;
    const res: AdaptadorRed[] = [];
    for (const i of con) {
      for (const d of i.ipv4) {
        res.push({
          indice: i.indice,
          nombre: i.nombre,
          ip: d.ip,
          prefijo: d.prefijo,
          predeterminado: i.metrica === 0,
          perfil: null,
          ...(i.tipo === 'vpn' ? { tunel: true } : {}),
          ...(i.puertaIpv4 ? { puerta: i.puertaIpv4 } : {}),
          ...(i.mac ? { mac: i.mac } : {}),
        });
      }
    }
    return res;
  }

  async conexionRed(): Promise<InterfazConexion[] | null> {
    const lista = conexionDesdeInterfaces(networkInterfaces());
    const [ruta, dns] = await Promise.all([
      this.rutaDefecto().catch(() => null),
      this.servidoresDns().catch(() => [] as string[]),
    ]);
    if (!ruta) return lista;
    return lista.map((i) =>
      i.nombre === ruta.interfaz
        ? { ...i, metrica: 0, puertaIpv4: ruta.puerta, dns }
        : { ...i, metrica: null },
    );
  }

  /** Estos sistemas no clasifican la red como privada o pública. */
  async perfilRedDe(): Promise<PerfilRed | null> {
    return null;
  }

  async pingEquipo(ip: string, o: OpcionesPing): Promise<ResultadoPing> {
    if (!esPrivadaRfc1918(ip)) {
      throw new ErrorWolf('red.equipo_no_valido', 'Solo se puede hacer ping a equipos de su red.');
    }
    const intentos = Math.min(10, Math.max(1, Math.trunc(o.intentos)));
    const cmd = this.delSistema('ping');
    if (!cmd) return { enviados: 0, recibidos: 0, tiemposMs: [], cancelado: false };
    const r = await this.ejecutar(cmd, this.argsPing(ip, { ...o, intentos }), {
      env: { LC_ALL: 'C' },
      timeoutMs: intentos * (Math.max(1000, o.plazoMs) + 500) + 2000,
      ...(o.senal ? { senal: o.senal } : {}),
    });
    const tiemposMs = interpretarPingUnix(r.stdout);
    return {
      enviados: intentos,
      recibidos: tiemposMs.length,
      tiemposMs,
      cancelado: o.senal?.aborted === true,
    };
  }

  /** `smbclient` si está instalado: pregunta al equipo elegido por sus carpetas, como `net view`. */
  async recursosDeEquipo(ip: string, senal?: AbortSignal): Promise<ResultadoRecursos> {
    const cmd = await this.buscarEjecutable('smbclient');
    if (!cmd) return { ok: false, motivo: 'error' };
    const r = await this.ejecutar(cmd, ['-g', '-N', '-L', ip], {
      env: { LC_ALL: 'C' },
      timeoutMs: 20_000,
      ...(senal ? { senal } : {}),
    });
    if (r.codigo !== 0) {
      return {
        ok: false,
        motivo: /DENIED|LOGON/i.test(r.stdout + r.stderr) ? 'denegado' : 'inaccesible',
      };
    }
    return {
      ok: true,
      recursos: r.stdout
        .split('\n')
        .map((l) => l.split('|'))
        .filter((c) => c.length === 3 && !c[1]!.endsWith('$'))
        .map(([tipo, nombre, comentario]) => ({
          tipo: tipo!,
          nombre: nombre!.slice(0, 80),
          comentario: comentario!.slice(0, 200),
        })),
    };
  }

  // ---- Memoria ----

  /** Aquí el núcleo ya recorta solo los procesos: no hay nada que vaciar uno a uno. */
  async vaciarWorkingSets(objetivos: ObjetivoVaciado[]): Promise<ResultadoVaciadoProceso[]> {
    return objetivos.map((o) => ({ pid: o.pid, estado: 'no-se-pudo', antes: 0, despues: 0 }));
  }

  async estadoPantalla(): Promise<EstadoPantalla | null> {
    return null;
  }

  // ---- Otros programas ----

  async tailscale(): Promise<{ ruta: string | null; sesion: boolean }> {
    const ruta = await this.buscarEjecutable('tailscale', [
      '/Applications/Tailscale.app/Contents/MacOS',
    ]);
    if (!ruta) return { ruta: null, sesion: false };
    try {
      const r = await this.ejecutar(ruta, ['status', '--json'], {
        timeoutMs: 8000,
        quitarEntorno: ['TS_', 'TAILSCALE_'],
      });
      const estado = (JSON.parse(r.stdout) as { BackendState?: unknown }).BackendState;
      return { ruta, sesion: r.codigo === 0 && estado === 'Running' };
    } catch {
      return { ruta, sesion: false };
    }
  }

  generadorClavesSsh(): string | null {
    return this.delSistema('ssh-keygen');
  }

  /** Convertir un script en .exe es solo de Windows. */
  compiladorCsharp(): string | null {
    return null;
  }

  /** ClamAV (`clamscan`) en una carpeta del sistema o de Homebrew; si no, cómo instalarlo. */
  escanerLocal(): EscanerLocal {
    const ruta = rutaClamscan(this.existe);
    return ruta
      ? { disponible: true, motor: 'clamav', ejecutable: ruta }
      : { disponible: false, motor: 'clamav', instalar: ordenesInstalarClamav(this.sistema) };
  }

  /** clamscan revisa UN archivo (solo informa: no borra ni mueve); sin shell y con plazo. */
  async escanearConAntivirus(
    archivo: string,
    o: { senal?: AbortSignal } = {},
  ): Promise<SalidaEscanerLocal | null> {
    const e = this.escanerLocal();
    if (!e.disponible) return null;
    const r = await this.ejecutar(e.ejecutable, argsClamscan(archivo), {
      timeoutMs: PLAZO_ESCANER_MS,
      env: { LC_ALL: 'C', LANG: 'C' },
      ...(o.senal ? { senal: o.senal } : {}),
    });
    return { motor: 'clamav', codigo: r.codigo, salida: `${r.stdout}\n${r.stderr}` };
  }

  async antivirus(): Promise<EstadoAntivirus | null> {
    return null;
  }

  async sesionesPutty(): Promise<string> {
    return '';
  }

  async programasInstalados(): Promise<Record<string, string>[]> {
    return [];
  }

  async detectorSoloNube(): Promise<((ruta: string) => boolean) | null> {
    return null;
  }

  // ---- Lo que solo existe en Windows: aquí no hace falta o no aplica ----

  async vcRedistInstalado(): Promise<boolean> {
    return true;
  }
  /** En Linux y macOS enlaza el compilador del sistema (`cc`). */
  async enlazadorMsvc(): Promise<boolean> {
    return this.delSistema('cc') !== null;
  }
  async entornoVirtualizado(): Promise<EntornoVirtualizado> {
    return ENTORNO_REAL;
  }
  async limpiarEntradaRustup(): Promise<'ausente'> {
    return 'ausente';
  }
  async instalarVcRedist(): Promise<ResultadoEscritura> {
    return { ok: true };
  }
  async instalarMsiElevado(): Promise<ResultadoEscritura> {
    return { ok: false, motivo: 'error', detalle: 'Los paquetes MSI son de Windows' };
  }
  async wireguardActivar(): Promise<ResultadoEscritura> {
    return { ok: false, motivo: 'error', detalle: 'La activación de túnel-servicio es de Windows' };
  }
  async wireguardDesactivar(): Promise<ResultadoEscritura> {
    return { ok: false, motivo: 'error', detalle: 'La activación de túnel-servicio es de Windows' };
  }
  async wireguardEstado(): Promise<'activo' | 'inactivo' | 'ausente'> {
    return 'ausente';
  }
  async wireguardInstalar(): Promise<ResultadoEscritura> {
    return { ok: false, motivo: 'error', detalle: 'El instalador de WireGuard es de Windows' };
  }
  async wireguardVerificarFirmaInstalador(): Promise<boolean> {
    return false;
  }
  async wireguardProgramaInstalado(): Promise<boolean> {
    return false;
  }
  async reglasEntradaPermitidas(): Promise<ReglasEntrada> {
    return { ok: false, reglas: [] };
  }
  async exportarReglasFirewall(): Promise<ReglaExportada[] | null> {
    return null;
  }
  async quitarReglasFirewall(): Promise<ResultadoEscritura> {
    return { ok: false, motivo: 'error', detalle: 'No disponible en este sistema' };
  }
  async leerAlmacenFirewall(): Promise<RegistroProtegido[] | null> {
    return null;
  }
  async restaurarReglasFirewall(): Promise<ResultadoEscritura> {
    return { ok: false, motivo: 'error', detalle: 'No disponible en este sistema' };
  }

  edicionWindows = RESPALDO_MEMORIA_NEUTRO.edicionWindows;
  windowsSandbox = RESPALDO_MEMORIA_NEUTRO.windowsSandbox;
  activarWindowsSandbox = RESPALDO_MEMORIA_NEUTRO.activarWindowsSandbox;
  abrirWindowsSandbox = RESPALDO_MEMORIA_NEUTRO.abrirWindowsSandbox;
  wslDistribuciones = RESPALDO_MEMORIA_NEUTRO.wslDistribuciones;
  wslDiagnostico = RESPALDO_MEMORIA_NEUTRO.wslDiagnostico;
  abrirCaracteristicasWindows = RESPALDO_MEMORIA_NEUTRO.abrirCaracteristicasWindows;
  wslDistribucionesEnLinea = RESPALDO_MEMORIA_NEUTRO.wslDistribucionesEnLinea;
  instalarWsl = RESPALDO_MEMORIA_NEUTRO.instalarWsl;
  cambiarEdicionAPro = RESPALDO_MEMORIA_NEUTRO.cambiarEdicionAPro;
  crearPuntoRestauracion = RESPALDO_MEMORIA_NEUTRO.crearPuntoRestauracion;
  proteccionSistema = RESPALDO_MEMORIA_NEUTRO.proteccionSistema;
  abrirProteccionSistema = RESPALDO_MEMORIA_NEUTRO.abrirProteccionSistema;
  programarReinicio = RESPALDO_MEMORIA_NEUTRO.programarReinicio;
  cancelarReinicio = RESPALDO_MEMORIA_NEUTRO.cancelarReinicio;

  carpetasVetadasSandbox(): CarpetasVetadasSandbox {
    return {
      usuario: [this.inicio, ...this.carpetasPerfil(), path.posix.join(this.inicio, '.ssh')],
      sistema: this.carpetasDelSistema(),
    };
  }

  // ---- Piezas comunes para las hijas ----

  /** Sistema, procesador y memoria con lo que da Node; cada hija añade lo suyo. */
  protected equipoBase(): InfoEquipo {
    const e = equipoDesconocido();
    const lista = cpus();
    e.cpu.modelo = lista[0]?.model.trim() || null;
    e.cpu.hilos = lista.length || null;
    e.ram = { totalBytes: totalmem(), libreBytes: freemem() };
    return e;
  }

  protected async espacio(ruta: string): Promise<{ total: number; libre: number } | null> {
    try {
      const s = await statfs(ruta);
      return { total: s.blocks * s.bsize, libre: s.bavail * s.bsize };
    } catch {
      return null;
    }
  }

  protected huellaDeArchivo(rutaCrt: string): string | null {
    try {
      return huellasDePem(readFileSync(rutaCrt, 'utf8'))[0] ?? null;
    } catch {
      return null;
    }
  }

  protected validarHuella(h: string): string | null {
    return HUELLA_SHA1.test(h) ? h.toLowerCase() : null;
  }

  protected validarServicio(n: string): string {
    if (!NOMBRE_SERVICIO.test(n)) throw new Error(`Nombre de servicio no válido: ${n}`);
    return n;
  }

  protected idTemporal(): string {
    return randomUUID().slice(0, 8);
  }
}
