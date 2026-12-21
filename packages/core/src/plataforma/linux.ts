import { readdir, readFile, readlink, realpath } from 'node:fs/promises';
import { userInfo } from 'node:os';
import path from 'node:path';
import type {
  BusDisco,
  ContadoresDisco,
  DiscoLeido,
  EventoDisco,
  FormatoUnidad,
  LecturaDiscos,
  ResultadoLecturaAdmin,
} from '../discos/tipos';
import type { DiscoEquipo, GpuEquipo, InfoEquipo } from '../equipo/tipos';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import type { FilaNetstat } from './netstat';
import type { CarpetaCompartida, OpcionesPing, VecinoRed } from './redWin';
import { normalizarMac } from './redWin';
import type {
  CarpetaNubeDetectada,
  ComandoManual,
  ConexionActiva,
  ContadorDisco,
  EstadoCaptura,
  IdEditor,
  InstalacionAjena,
  MemoriaSistema,
  MuestraPlataforma,
  NavegadorLimpieza,
  ResultadoEscritura,
  ResultadoPurga,
  ServicioSistema,
  UnidadDisco,
} from './tipos';
import {
  comillasSh,
  huellasDePem,
  PlataformaUnix,
  type EscuchaTcp,
  type FilaProceso,
} from './unix';

/** Una línea de `/proc/net/tcp`: dirección:puerto (hex) local y remota, estado e inodo. */
export interface SocketTcp {
  /** Dirección local en hexadecimal, tal cual. */
  local: string;
  puertoLocal: number;
  puertoRemoto: number;
  /** `0A` en escucha, `01` establecida. */
  estado: string;
  inodo: string;
}

export function interpretarProcNetTcp(texto: string): SocketTcp[] {
  const res: SocketTcp[] = [];
  for (const l of texto.split('\n').slice(1)) {
    const c = l.trim().split(/\s+/);
    const local = /^([0-9A-F]+):([0-9A-F]{4})$/i.exec(c[1] ?? '');
    const remoto = /^([0-9A-F]+):([0-9A-F]{4})$/i.exec(c[2] ?? '');
    if (!local || !remoto || !c[3] || !c[9]) continue;
    res.push({
      local: local[1]!.toUpperCase(),
      puertoLocal: parseInt(local[2]!, 16),
      puertoRemoto: parseInt(remoto[2]!, 16),
      estado: c[3].toUpperCase(),
      inodo: c[9],
    });
  }
  return res;
}

/** Dirección de `/proc/net/*`: grupos de 32 bits con los bytes al revés. */
export function direccionDeProc(hex: string): string {
  const bytes = (hex.match(/.{8}/g) ?? []).flatMap((g) =>
    (g.match(/../g) ?? []).reverse().map((b) => parseInt(b, 16)),
  );
  if (bytes.length === 4) return bytes.join('.');
  if (bytes.slice(0, 10).every((b) => b === 0) && bytes[10] === 255 && bytes[11] === 255) {
    return bytes.slice(12).join('.');
  }
  const g: string[] = [];
  for (let i = 0; i < 16; i += 2) g.push(((bytes[i]! << 8) | bytes[i + 1]!).toString(16));
  const t = g.join(':');
  const largo = (t.match(/(^|:)0(:0)+(?=:|$)/g) ?? []).sort((a, b) => b.length - a.length)[0];
  if (!largo) return t;
  const i = t.indexOf(largo);
  return `${t.slice(0, i)}::${t.slice(i + largo.length).replace(/^:/, '')}`;
}

/** `/proc/<pid>/stat`: el nombre va entre paréntesis y puede traer espacios y paréntesis. */
export function interpretarProcStat(
  texto: string,
): { ppid: number; ticks: number; paginas: number; nombre: string; cpu: number } | null {
  const a = texto.indexOf('(');
  const b = texto.lastIndexOf(')');
  if (a < 0 || b < a) return null;
  const c = texto.slice(b + 2).split(' ');
  const [ppid, ticks, paginas] = [Number(c[1]), Number(c[19]), Number(c[21])];
  if (![ppid, ticks, paginas].every(Number.isFinite)) return null;
  return {
    ppid,
    ticks,
    paginas,
    nombre: texto.slice(a + 1, b),
    cpu: (Number(c[11]) || 0) + (Number(c[12]) || 0),
  };
}

/** `clave: valor kB` de `/proc/meminfo`, en bytes. */
export function interpretarMeminfo(texto: string): MemoriaSistema | null {
  const v = (k: string): number | null => {
    const m = new RegExp(`^${k}:\\s+(\\d+) kB`, 'm').exec(texto);
    return m ? Number(m[1]) * 1024 : null;
  };
  const total = v('MemTotal');
  const disponible = v('MemAvailable');
  if (total === null || disponible === null) return null;
  const cache = v('Cached');
  return { total, disponible, libre: v('MemFree'), listaEspera: cache };
}

interface NodoLsblk {
  name?: unknown;
  path?: unknown;
  type?: unknown;
  size?: unknown;
  model?: unknown;
  rota?: unknown;
  tran?: unknown;
  fstype?: unknown;
  label?: unknown;
  pttype?: unknown;
  mountpoint?: unknown;
  rm?: unknown;
  children?: NodoLsblk[];
}

const texto = (x: unknown): string | null =>
  typeof x === 'string' && x.trim() !== '' ? x.trim().slice(0, 120) : null;
const numero = (x: unknown): number | null => {
  const n = typeof x === 'string' ? Number(x) : x;
  return typeof n === 'number' && Number.isFinite(n) ? n : null;
};
const MONTAJE_INTERNO =
  /^\/(boot|snap|proc|sys|run\/(?!media)|var\/lib\/(docker|containers|snapd))/;

const recorrer = (n: NodoLsblk): NodoLsblk[] => [n, ...(n.children ?? []).flatMap(recorrer)];
const montajes = (n: NodoLsblk): string[] =>
  recorrer(n)
    .map((x) => texto(x.mountpoint))
    .filter((m): m is string => m !== null && m.startsWith('/') && !MONTAJE_INTERNO.test(m));

/** Discos físicos de `lsblk --json` (sin zram, bucles ni unidades ópticas). */
export function discosDeLsblk(json: string): NodoLsblk[] {
  try {
    const d = (JSON.parse(json) as { blockdevices?: NodoLsblk[] }).blockdevices ?? [];
    return d.filter((x) => x.type === 'disk' && !/^(zram|ram|loop)/.test(String(x.name)));
  } catch {
    return [];
  }
}

const busDe = (n: NodoLsblk): BusDisco | null => {
  const t = texto(n.tran);
  if (t === null) return null;
  return (['nvme', 'sata', 'ata', 'sas', 'usb'] as const).find((b) => b === t) ?? 'otro';
};

/** Contadores que da `smartctl --json --all`, con el mismo significado que en Windows. */
export function contadoresDeSmart(json: string): {
  salud: DiscoLeido['salud'];
  contadores: ContadoresDisco;
} | null {
  try {
    const s = JSON.parse(json) as {
      smart_status?: { passed?: unknown };
      temperature?: { current?: unknown; op_limit_max?: unknown };
      endurance_used?: { current_percent?: unknown };
      power_on_time?: { hours?: unknown };
      nvme_smart_health_information_log?: Record<string, unknown>;
    };
    const nvme = s['nvme_smart_health_information_log'];
    const paso = s['smart_status']?.passed;
    return {
      salud: paso === true ? 'healthy' : paso === false ? 'unhealthy' : null,
      contadores: {
        temperaturaC: numero(s['temperature']?.current),
        temperaturaMaxC: numero(s['temperature']?.op_limit_max),
        desgastePct: numero(nvme?.['percentage_used'] ?? s['endurance_used']?.current_percent),
        erroresLecturaCorregidos: null,
        erroresLecturaNoCorregidos: numero(nvme?.['media_errors']),
        erroresEscrituraCorregidos: null,
        erroresEscrituraNoCorregidos: null,
        horasEncendido: numero(s['power_on_time']?.hours),
      },
    };
  } catch {
    return null;
  }
}

/** Carpetas donde cada familia guarda las autoridades propias y con qué se actualiza la lista. */
const ALMACENES_CA = [
  { carpeta: '/usr/local/share/ca-certificates', orden: 'update-ca-certificates', args: '' },
  { carpeta: '/etc/pki/ca-trust/source/anchors', orden: 'update-ca-trust', args: 'extract' },
  { carpeta: '/etc/ca-certificates/trust-source/anchors', orden: 'update-ca-trust', args: '' },
  { carpeta: '/etc/pki/trust/anchors', orden: 'update-ca-certificates', args: '' },
] as const;

const LISTAS_CA = [
  '/etc/ssl/certs/ca-certificates.crt',
  '/etc/pki/tls/certs/ca-bundle.crt',
  '/etc/ssl/ca-bundle.pem',
  '/etc/ssl/cert.pem',
];

export class PlataformaLinux extends PlataformaUnix {
  protected readonly sistema = 'linux' as const;

  // ---- Procesos (`/proc`, sin lanzar nada) ----

  private arranqueMs: number | null = null;

  private async arranque(): Promise<number> {
    if (this.arranqueMs === null) {
      const t = await readFile('/proc/stat', 'utf8');
      this.arranqueMs = Number(/^btime (\d+)/m.exec(t)?.[1] ?? 0) * 1000;
    }
    return this.arranqueMs;
  }

  /** `ms:marcas`. El reloj del equipo se puede ajustar en caliente: mandan las marcas. */
  override mismoInicio(a: string, b: string): boolean {
    const [msA, marcasA] = a.split(':');
    const [msB, marcasB] = b.split(':');
    return marcasA === marcasB && Math.abs(Number(msA) - Number(msB)) < 5 * 60_000;
  }

  protected async tabla(pid?: number): Promise<FilaProceso[]> {
    const base = await this.arranque();
    const pids =
      pid === undefined ? (await readdir('/proc')).filter((n) => /^\d+$/.test(n)) : [String(pid)];
    const filas = await Promise.all(
      pids.map(async (n): Promise<FilaProceso | null> => {
        try {
          const [st, estado, ruta] = await Promise.all([
            readFile(`/proc/${n}/stat`, 'utf8'),
            readFile(`/proc/${n}/status`, 'utf8'),
            readlink(`/proc/${n}/exe`).catch(() => null),
          ]);
          const s = interpretarProcStat(st);
          if (!s) return null;
          const limpia = ruta?.replace(/ \(deleted\)$/, '') ?? null;
          // 100 marcas de reloj por segundo en todas las arquitecturas que se distribuyen.
          const inicioMs = base + s.ticks * 10;
          return {
            pid: Number(n),
            ppid: s.ppid,
            uid: Number(/^Uid:\s+(\d+)/m.exec(estado)?.[1] ?? -1),
            inicio: `${inicioMs}:${s.ticks}`,
            inicioMs,
            ruta: limpia,
            nombre: limpia ? path.posix.basename(limpia) : s.nombre,
            memoria: s.paginas * 4096,
            cpuMs: s.cpu * 10,
          };
        } catch {
          return null; // terminó mientras se leía
        }
      }),
    );
    return filas.filter((f): f is FilaProceso => f !== null);
  }

  private async sockets(): Promise<SocketTcp[]> {
    const [a, b] = await Promise.all(
      ['tcp', 'tcp6'].map((n) => readFile(`/proc/net/${n}`, 'utf8').catch(() => '')),
    );
    return [...interpretarProcNetTcp(a!), ...interpretarProcNetTcp(b!)];
  }

  /** De qué proceso es cada inodo pedido (solo se ven los propios, salvo como administrador). */
  private async duenosDeInodos(inodos: ReadonlySet<string>): Promise<Map<string, number>> {
    const res = new Map<string, number>();
    if (inodos.size === 0) return res;
    const pids = (await readdir('/proc')).filter((n) => /^\d+$/.test(n));
    await Promise.all(
      pids.map(async (pid) => {
        for (const fd of await readdir(`/proc/${pid}/fd`).catch(() => [] as string[])) {
          const d = await readlink(`/proc/${pid}/fd/${fd}`).catch(() => '');
          const i = /^socket:\[(\d+)\]$/.exec(d)?.[1];
          if (i === undefined || !inodos.has(i)) continue;
          const previo = res.get(i);
          if (previo === undefined || Number(pid) < previo) res.set(i, Number(pid));
        }
      }),
    );
    return res;
  }

  protected async escuchas(): Promise<EscuchaTcp[]> {
    const hay = (await this.sockets()).filter((s) => s.estado === '0A');
    const duenos = await this.duenosDeInodos(new Set(hay.map((s) => s.inodo)));
    return hay.map((s) => ({ puerto: s.puertoLocal, pid: duenos.get(s.inodo) ?? 0 }));
  }

  async puertosAbiertos(): Promise<FilaNetstat[]> {
    const leer = async (n: string): Promise<SocketTcp[]> =>
      interpretarProcNetTcp(await readFile(`/proc/net/${n}`, 'utf8').catch(() => ''));
    const [tcp, tcp6, udp, udp6] = await Promise.all(['tcp', 'tcp6', 'udp', 'udp6'].map(leer));
    const filas = [
      ...[...tcp!, ...tcp6!].filter((s) => s.estado === '0A').map((s) => ['TCP', s] as const),
      ...[...udp!, ...udp6!].filter((s) => s.puertoRemoto === 0).map((s) => ['UDP', s] as const),
    ];
    const duenos = await this.duenosDeInodos(new Set(filas.map(([, s]) => s.inodo)));
    return filas.map(([protocolo, s]) => ({
      protocolo,
      direccion: direccionDeProc(s.local),
      puerto: s.puertoLocal,
      pid: duenos.get(s.inodo) ?? 0,
    }));
  }

  protected async contadores(): Promise<Omit<MuestraPlataforma, 'procesos'>> {
    const [dev, montadas, stats, cpu] = await Promise.all([
      readFile('/proc/net/dev', 'utf8').catch(() => ''),
      readFile('/proc/self/mounts', 'utf8').catch(() => ''),
      readFile('/proc/diskstats', 'utf8').catch(() => ''),
      readFile('/proc/cpuinfo', 'utf8').catch(() => ''),
    ]);
    let red = null as { rx: number; tx: number } | null;
    for (const m of dev.matchAll(/^\s*([^\s:]+):\s*(.+)$/gm)) {
      // Solo adaptadores físicos: los virtuales repiten el mismo tráfico.
      if (!this.existe(`/sys/class/net/${m[1]}/device`)) continue;
      const c = m[2]!.trim().split(/\s+/).map(Number);
      red = { rx: (red?.rx ?? 0) + (c[0] || 0), tx: (red?.tx ?? 0) + (c[8] || 0) };
    }
    const porDisco = new Map(
      stats.split('\n').map((l) => {
        const c = l.trim().split(/\s+/);
        return [c[2] ?? '', c] as const;
      }),
    );
    const ahora = Date.now();
    const discos: ContadorDisco[] = [];
    const vistos = new Set<string>();
    for (const l of montadas.split('\n')) {
      const [origen, donde] = l.split(' ');
      if (!origen?.startsWith('/dev/') || !donde || MONTAJE_INTERNO.test(donde)) continue;
      const real = path.posix.basename(await realpath(origen).catch(() => origen));
      const c = porDisco.get(real);
      if (!c || vistos.has(real)) continue;
      vistos.add(real);
      discos.push({
        unidad: donde.replace(/\\040/g, ' '),
        leidos: Number(c[5]) * 512,
        escritos: Number(c[9]) * 512,
        inactivo: (ahora - Number(c[12])) * 10_000,
        tiempo: ahora,
        frecuencia: 1000,
      });
    }
    const mhz = [...cpu.matchAll(/^cpu MHz\s*:\s*([\d.]+)/gm)].map((m) => Number(m[1]));
    const hilos = [...cpu.matchAll(/^processor\s*:/gm)].length || null;
    const porZocalo = Number(/^cpu cores\s*:\s*(\d+)/m.exec(cpu)?.[1]) || null;
    const zocalos = new Set([...cpu.matchAll(/^physical id\s*:\s*(\d+)/gm)].map((m) => m[1])).size;
    return {
      red,
      discos: discos.length > 0 ? discos : null,
      procesador: {
        mhz: mhz.length > 0 ? Math.round(Math.max(...mhz)) : null,
        nucleos: porZocalo === null ? null : porZocalo * Math.max(1, zocalos),
        hilos,
      },
    };
  }

  async conexionesActivas(): Promise<ConexionActiva[]> {
    const hay = (await this.sockets()).filter((s) => s.estado === '01');
    const duenos = await this.duenosDeInodos(new Set(hay.map((s) => s.inodo)));
    return hay.map((s) => ({
      puertoLocal: s.puertoLocal,
      puertoRemoto: s.puertoRemoto,
      pid: duenos.get(s.inodo) ?? 0,
    }));
  }

  private minimoLeido: number | null = null;
  protected puertoMinimo(): number {
    if (this.minimoLeido === null) {
      this.minimoLeido = 1024;
      void this.leerMinimo();
    }
    // Con la ventana del permiso disponible, un puerto bajo se habilita al encender Nginx.
    if (userInfo().uid === 0 || this.delSistema('pkexec')) return 1;
    return this.minimoLeido;
  }
  async habilitarPuerto(puerto: number): Promise<boolean> {
    if (userInfo().uid === 0 || puerto >= (await this.leerMinimo())) return true;
    if (!Number.isInteger(puerto) || puerto < 80 || !this.delSistema('pkexec')) return false;
    const r = await this.elevar(
      [
        'set -eu',
        'printf "# WolfCore Dev: abrir los puertos web sin permisos de administrador\\nnet.ipv4.ip_unprivileged_port_start = 80\\n" > /etc/sysctl.d/60-wolfcore-dev.conf',
        'chmod 644 /etc/sysctl.d/60-wolfcore-dev.conf',
        'echo 80 > /proc/sys/net/ipv4/ip_unprivileged_port_start',
      ].join('\n'),
    );
    return r.ok && puerto >= (await this.leerMinimo());
  }
  /** Muchas distribuciones ya dejan abrir desde el 0 o el 80 sin permisos. */
  async leerMinimo(): Promise<number> {
    const t = await readFile('/proc/sys/net/ipv4/ip_unprivileged_port_start', 'utf8').catch(
      () => '1024',
    );
    const n = Number(t.trim());
    this.minimoLeido = Number.isInteger(n) && n >= 0 ? Math.max(1, n) : 1024;
    return this.minimoLeido;
  }

  // ---- Permiso de administrador ----

  protected ordenElevada(script: string, args: string[]): { cmd: string; args: string[] } {
    const pkexec = this.delSistema('pkexec');
    if (!pkexec) {
      throw new Error(
        'Falta pkexec (paquete polkit), que es lo que muestra la ventana del permiso de administrador.',
      );
    }
    return { cmd: pkexec, args: ['/bin/sh', '-c', script, 'sh', ...args] };
  }

  /** 126: cerró la ventana; 127: no se pudo autorizar. */
  protected canceloPermiso(codigo: number, stderr: string): boolean {
    return codigo === 126 || (codigo === 127 && /not authorized|dismissed/i.test(stderr));
  }

  protected programaSha256(): string {
    return 'sha256sum';
  }

  // ---- Certificados ----

  private almacenCa(): (typeof ALMACENES_CA)[number] | null {
    return (
      ALMACENES_CA.find((a) => this.existe(a.carpeta) && this.delSistema(a.orden) !== null) ?? null
    );
  }

  /** Base de certificados de Chrome, Edge y Brave (NSS); se escribe sin permisos si hay `certutil`. */
  private nssdb(): string {
    return `sql:${path.posix.join(this.carpetaInicio(), '.pki', 'nssdb')}`;
  }

  async instalarCertificadoUsuario(rutaCrt: string): Promise<ResultadoEscritura> {
    const huella = this.huellaDeArchivo(rutaCrt);
    const a = this.almacenCa();
    if (!huella) return { ok: false, motivo: 'error', detalle: 'El certificado no se pudo leer' };
    if (!a) {
      return {
        ok: false,
        motivo: 'error',
        detalle: 'No se encontró el almacén de certificados (instale el paquete ca-certificates)',
      };
    }
    const destino = `${a.carpeta}/wolfcore-${huella}.crt`;
    const r = await this.elevar(
      `set -eu; cat -- "$1" > "$2"; chmod 644 -- "$2"; ${this.delSistema(a.orden)} ${a.args}`,
      [rutaCrt, destino],
    );
    if (!r.ok) return r;
    const certutil = this.delSistema('certutil');
    if (certutil) {
      const dir = path.posix.join(this.carpetaInicio(), '.pki', 'nssdb');
      const { mkdir } = await import('node:fs/promises');
      await mkdir(dir, { recursive: true, mode: 0o700 }).catch(() => undefined);
      if (!this.existe(`${dir}/cert9.db`)) {
        await this.ejecutar(certutil, ['-N', '-d', this.nssdb(), '--empty-password'], {
          timeoutMs: 15_000,
        });
      }
      await this.ejecutar(
        certutil,
        ['-A', '-d', this.nssdb(), '-t', 'C,,', '-n', `wolfcore-${huella}`, '-i', rutaCrt],
        { timeoutMs: 15_000 },
      );
    }
    return { ok: true };
  }

  async quitarCertificadoUsuario(h: string): Promise<ResultadoEscritura> {
    const huella = this.validarHuella(h);
    if (!huella) return { ok: false, motivo: 'error', detalle: 'Huella no válida' };
    const certutil = this.delSistema('certutil');
    if (certutil) {
      await this.ejecutar(certutil, ['-D', '-d', this.nssdb(), '-n', `wolfcore-${huella}`], {
        timeoutMs: 15_000,
      });
    }
    const a = this.almacenCa();
    const archivo = a && `${a.carpeta}/wolfcore-${huella}.crt`;
    if (!a || !archivo || !this.existe(archivo)) return { ok: true };
    return this.elevar(`set -eu; rm -f -- "$1"; ${this.delSistema(a.orden)} ${a.args}`, [archivo]);
  }

  async certificadoInstalado(h: string): Promise<boolean> {
    const huella = this.validarHuella(h);
    if (!huella) return false;
    const pem = await this.raicesSistema().catch(() => '');
    return huellasDePem(pem).includes(huella);
  }

  async raicesSistema(): Promise<string> {
    for (const r of LISTAS_CA) {
      const t = await readFile(r, 'utf8').catch(() => null);
      if (t?.includes('BEGIN CERTIFICATE')) return t;
    }
    throw new Error('No se pudieron leer los certificados del sistema.');
  }

  // ---- Carpetas ----

  carpetaConfigApps(): string {
    return this.entorno.XDG_CONFIG_HOME || path.posix.join(this.carpetaInicio(), '.config');
  }

  carpetasPerfil(): string[] {
    const h = this.carpetaInicio();
    return [
      this.carpetaConfigApps(),
      path.posix.join(h, '.local', 'share'),
      path.posix.join(h, '.cache'),
      path.posix.join(h, '.mozilla'),
      path.posix.join(h, '.pki'),
    ];
  }

  carpetasDelSistema(): string[] {
    return [
      '/bin',
      '/boot',
      '/dev',
      '/etc',
      '/lib',
      '/lib64',
      '/proc',
      '/sbin',
      '/sys',
      '/usr',
      '/var',
    ];
  }

  async instalacionesAjenas(): Promise<InstalacionAjena[]> {
    const h = this.carpetaInicio();
    const c: InstalacionAjena[] = [
      { programa: 'xampp', raiz: '/opt/lampp' },
      { programa: 'flyenv', raiz: path.posix.join(h, '.config', 'FlyEnv') },
      { programa: 'herd', raiz: path.posix.join(h, '.config', 'herd') },
    ];
    return c.filter((x) => this.existe(x.raiz));
  }

  async carpetasNube(): Promise<CarpetaNubeDetectada[]> {
    const h = this.carpetaInicio();
    const c: CarpetaNubeDetectada[] = [
      { servicio: 'dropbox', ruta: path.posix.join(h, 'Dropbox') },
      { servicio: 'onedrive', ruta: path.posix.join(h, 'OneDrive') },
    ];
    return c.filter((x) => this.existe(x.ruta));
  }

  protected carpetaFirefox(): string {
    const h = this.carpetaInicio();
    return (
      [
        path.posix.join(h, 'snap/firefox/common/.mozilla/firefox'),
        path.posix.join(h, '.var/app/org.mozilla.firefox/.mozilla/firefox'),
        path.posix.join(h, '.mozilla/firefox'),
      ].find((r) => this.existe(path.posix.join(r, 'profiles.ini'))) ??
      path.posix.join(h, '.mozilla/firefox')
    );
  }

  protected cachesNavegador(): Record<NavegadorLimpieza, string[]> {
    const c = this.entorno.XDG_CACHE_HOME || path.posix.join(this.carpetaInicio(), '.cache');
    return {
      chrome: [`${c}/google-chrome`],
      edge: [`${c}/microsoft-edge`],
      brave: [`${c}/BraveSoftware/Brave-Browser`],
      firefox: [`${c}/mozilla/firefox`],
    };
  }

  protected candidatosEditor(): Record<IdEditor, string[]> {
    const h = this.carpetaInicio();
    const en = (n: string): string[] => [
      `/usr/bin/${n}`,
      `/usr/local/bin/${n}`,
      `/snap/bin/${n}`,
      `/usr/share/${n}/bin/${n}`,
      `${h}/.local/bin/${n}`,
    ];
    const flatpak = (id: string): string[] => [
      `/var/lib/flatpak/exports/bin/${id}`,
      `${h}/.local/share/flatpak/exports/bin/${id}`,
    ];
    return {
      vscode: [...en('code'), ...flatpak('com.visualstudio.code')],
      cursor: en('cursor'),
      windsurf: en('windsurf'),
      phpstorm: [
        `${h}/.local/share/JetBrains/Toolbox/scripts/phpstorm`,
        '/snap/bin/phpstorm',
        '/opt/phpstorm/bin/phpstorm',
        ...en('phpstorm'),
      ],
      sublime: [
        '/opt/sublime_text/sublime_text',
        ...en('subl'),
        ...flatpak('com.sublimetext.three'),
      ],
      zed: [...en('zed'), '/usr/bin/zeditor', ...flatpak('dev.zed.Zed')],
      notepadpp: [],
      antigravity: en('antigravity'),
      vscodium: [...en('codium'), ...flatpak('com.vscodium.codium')],
      kiro: en('kiro'),
      trae: en('trae'),
    };
  }

  async libreOffice(): Promise<string | null> {
    return this.buscarEjecutable('soffice', [
      '/usr/lib/libreoffice/program',
      '/opt/libreoffice/program',
    ]);
  }

  /** En X11 no hay permiso que pedir; en Wayland lo pregunta el escritorio al empezar. */
  async capturaDisponible(): Promise<EstadoCaptura> {
    const hay = Boolean(this.entorno.DISPLAY || this.entorno.WAYLAND_DISPLAY);
    return { disponible: hay, permiso: 'no_aplica' };
  }

  // ---- Servicios del sistema ----

  async serviciosSistema(nombres: string[]): Promise<ServicioSistema[]> {
    const res: ServicioSistema[] = [];
    for (const n of nombres) {
      this.validarServicio(n);
      const t = await this.leer('systemctl', ['show', '-p', 'LoadState,ActiveState', '--', n]);
      const activo = /^ActiveState=(.*)$/m.exec(t ?? '')?.[1];
      const existe = /^LoadState=loaded$/m.test(t ?? '');
      res.push({
        nombre: n,
        estado: !existe
          ? 'no-existe'
          : activo === 'active'
            ? 'corriendo'
            : activo === 'inactive' || activo === 'failed'
              ? 'detenido'
              : 'otro',
      });
    }
    return res;
  }

  async detenerServicioSistema(nombre: string): Promise<ResultadoEscritura> {
    const systemctl = this.delSistema('systemctl');
    if (!systemctl) return { ok: false, motivo: 'error', detalle: 'No se encontró systemctl' };
    return this.elevar(`${systemctl} stop -- "$1"`, [this.validarServicio(nombre)]);
  }

  comandoManual(c: ComandoManual): string {
    switch (c.tipo) {
      case 'quitar-solo-lectura-hosts':
        return 'sudo chmod u+w /etc/hosts';
      case 'detener-servicio':
        return `sudo systemctl stop ${this.validarServicio(c.nombre)}`;
      case 'instalar-build-tools':
        return this.existe('/usr/bin/apt')
          ? 'sudo apt install build-essential'
          : this.existe('/usr/bin/dnf')
            ? 'sudo dnf group install development-tools'
            : 'sudo pacman -S --needed base-devel';
      case 'regla-firewall-lan':
        if (!Number.isInteger(c.puerto) || c.puerto < 1 || c.puerto > 65535) {
          throw new Error(`Puerto no válido: ${c.puerto}`);
        }
        return this.delSistema('firewall-cmd')
          ? `sudo firewall-cmd --add-port=${c.puerto}/tcp`
          : `sudo ufw allow from 192.168.0.0/16 to any port ${c.puerto} proto tcp`;
      case 'exclusion-antivirus':
      case 'liberar-rangos':
      case 'instalar-vcredist':
      case 'quitar-reglas-firewall':
        return '';
    }
  }

  // ---- Equipo, discos y memoria ----

  private async lsblk(): Promise<NodoLsblk[]> {
    const t = await this.leer('lsblk', [
      '--json',
      '--bytes',
      '--output',
      'NAME,PATH,TYPE,SIZE,MODEL,ROTA,TRAN,FSTYPE,LABEL,PTTYPE,MOUNTPOINT,RM',
    ]);
    return t === null ? [] : discosDeLsblk(t);
  }

  async infoEquipo(): Promise<InfoEquipo> {
    const e = this.equipoBase();
    const so = await readFile('/etc/os-release', 'utf8').catch(() => '');
    const campo = (k: string): string | null =>
      new RegExp(`^${k}="?([^"\\n]*)"?$`, 'm').exec(so)?.[1] || null;
    e.so = {
      nombre: campo('NAME') ?? 'Linux',
      version: campo('VERSION') ?? campo('VERSION_ID') ?? campo('BUILD_ID'),
      compilacion: (await this.leer('uname', ['-r']))?.trim() ?? null,
    };
    const cpu = await readFile('/proc/cpuinfo', 'utf8').catch(() => '');
    const nucleos = Number(/^cpu cores\s*:\s*(\d+)/m.exec(cpu)?.[1]);
    const zocalos = new Set([...cpu.matchAll(/^physical id\s*:\s*(\d+)/gm)].map((m) => m[1])).size;
    if (nucleos > 0) e.cpu.nucleos = nucleos * Math.max(1, zocalos);
    const mem = await this.memoriaDelSistema();
    if (mem) e.ram = { totalBytes: mem.total, libreBytes: mem.disponible };
    const dmi = async (n: string): Promise<string | null> =>
      texto(await readFile(`/sys/class/dmi/id/${n}`, 'utf8').catch(() => null));
    e.placa = { fabricante: await dmi('board_vendor'), modelo: await dmi('board_name') };
    e.gpus = await this.gpus();
    for (const d of await this.lsblk()) {
      const tipo =
        d.tran === 'nvme' ? 'nvme' : d.rota === true ? 'hdd' : d.rota === false ? 'ssd' : null;
      for (const m of montajes(d)) {
        const esp = await this.espacio(m);
        e.discos.push({
          unidad: m,
          totalBytes: esp?.total ?? null,
          libreBytes: esp?.libre ?? null,
          tipo,
        } satisfies DiscoEquipo);
      }
    }
    return e;
  }

  private async gpus(): Promise<GpuEquipo[]> {
    const nv = await this.leer('nvidia-smi', [
      '--query-gpu=name,memory.total',
      '--format=csv,noheader,nounits',
    ]).catch(() => null);
    const res: GpuEquipo[] = (nv ?? '')
      .split('\n')
      .map((l) => l.split(',').map((x) => x.trim()))
      .filter((c) => c.length === 2 && c[0] !== '')
      .map(([nombre, mb]) => ({
        nombre: nombre!,
        vramBytes: Number(mb) > 0 ? Number(mb) * 1024 ** 2 : null,
        origenVram: 'nvidia-smi',
      }));
    const pci = await this.leer('lspci', ['-mm']).catch(() => null);
    for (const l of (pci ?? '').split('\n')) {
      const c = [...l.matchAll(/"([^"]*)"/g)].map((m) => m[1]!);
      if (!/VGA|3D|Display/i.test(c[0] ?? '')) continue;
      const nombre = `${c[1]} ${c[2]}`.slice(0, 120);
      if (/nvidia/i.test(nombre) && res.length > 0) continue;
      res.push({
        nombre,
        vramBytes: null,
        origenVram: null,
        ...(/intel/i.test(nombre) && !/arc/i.test(nombre) ? { integrada: true } : {}),
      });
    }
    return res;
  }

  private aDisco(n: NodoLsblk, i: number): DiscoLeido {
    return {
      numero: i,
      modelo: texto(n.model),
      medio: n.rota === true ? 'hdd' : n.rota === false ? 'ssd' : null,
      bus: busDe(n),
      tamanoBytes: numero(n.size),
      salud: null,
      operacional: [],
      contadores: null,
      motivoSinContadores: 'admin',
      prediccionFallo: null,
      unidades: montajes(n),
    };
  }

  async saludDiscos(): Promise<LecturaDiscos | null> {
    const d = await this.lsblk();
    if (d.length === 0) return null;
    return { discos: d.map((x, i) => this.aDisco(x, i)), prediccion: 'sin_acceso' };
  }

  /** `smartctl` (paquete smartmontools) lee la salud; necesita permiso de administrador. */
  async saludDiscosAdmin(): Promise<ResultadoLecturaAdmin> {
    const smartctl = this.delSistema('smartctl');
    if (!smartctl) {
      return {
        ok: false,
        motivo: 'error',
        detalle: 'Falta smartctl: instale el paquete smartmontools',
      };
    }
    const nodos = await this.lsblk();
    const dir = await mkdtemp(path.join(tmpdir(), 'wolfcore-smart-'));
    try {
      const rutas = nodos.map((n) => String(n.path)).filter((r) => /^\/dev\/[A-Za-z0-9]+$/.test(r));
      const r = await this.elevar(
        `d=$1; u=$2; shift 2; i=0; for r in "$@"; do ${smartctl} --json --all "$r" > "$d/$i"; chown "$u" "$d/$i"; i=$((i+1)); done; exit 0`,
        [dir, String(userInfo().uid), ...rutas],
      );
      if (!r.ok) return r;
      const discos = await Promise.all(
        nodos.map(async (n, i): Promise<DiscoLeido> => {
          const base = this.aDisco(n, i);
          const j = rutas.indexOf(String(n.path));
          const s = contadoresDeSmart(
            await readFile(path.join(dir, String(j)), 'utf8').catch(() => ''),
          );
          if (!s) return { ...base, motivoSinContadores: 'no_soportado' };
          return {
            ...base,
            salud: s.salud,
            contadores: s.contadores,
            motivoSinContadores: null,
            prediccionFallo: s.salud === null ? null : s.salud === 'unhealthy',
          };
        }),
      );
      return { ok: true, lectura: { discos, prediccion: 'ok' } };
    } finally {
      await rm(dir, { recursive: true, force: true }).catch(() => undefined);
    }
  }

  async formatoUnidades(): Promise<FormatoUnidad[]> {
    return (await this.lsblk()).flatMap((d, i) =>
      recorrer(d).flatMap((n) =>
        montajes({ ...n, children: [] }).map((unidad): FormatoUnidad => ({
          unidad,
          disco: i,
          estiloParticion: d.pttype === 'gpt' ? 'gpt' : d.pttype === 'dos' ? 'mbr' : null,
          sistemaArchivos: texto(n.fstype),
          etiqueta: texto(n.label),
        })),
      ),
    );
  }

  /** Avisos de disco del núcleo en los últimos 30 días (`journalctl`, sin administrador). */
  async eventosDisco(): Promise<EventoDisco[] | null> {
    const t = await this.leer(
      'journalctl',
      ['-k', '-p', 'warning', '--since', '-30d', '-o', 'json', '--no-pager', '-n', '4000'],
      30_000,
    ).catch(() => null);
    if (t === null) return null;
    const res: EventoDisco[] = [];
    for (const l of t.split('\n')) {
      try {
        const e = JSON.parse(l) as { MESSAGE?: unknown; __REALTIME_TIMESTAMP?: string };
        const m = typeof e.MESSAGE === 'string' ? e.MESSAGE : '';
        const d =
          /(?:I\/O error, dev |critical medium error, dev |Buffer I\/O error on dev )(\w+)/.exec(m);
        if (!d) continue;
        res.push({
          fecha: new Date(Number(e.__REALTIME_TIMESTAMP) / 1000).toISOString(),
          id: 7,
          proveedor: 'kernel',
          codigo: 'disco_7',
          gravedad: 'critico',
          disco: { tipo: 'disco', valor: d[1]! },
          detalle: m.slice(0, 300),
        });
      } catch {
        // línea que no es JSON
      }
    }
    return res.slice(-100);
  }

  async unidadesLocales(): Promise<UnidadDisco[]> {
    const res: UnidadDisco[] = [];
    for (const d of await this.lsblk()) {
      for (const n of recorrer(d)) {
        for (const ruta of montajes({ ...n, children: [] })) {
          const e = await this.espacio(ruta);
          res.push({
            ruta,
            etiqueta: texto(n.label) ?? '',
            tipo: d.rm === true || d.tran === 'usb' ? 'extraible' : 'fijo',
            total: e?.total ?? null,
            libre: e?.libre ?? null,
          });
        }
      }
    }
    if (res.length === 0) {
      const e = await this.espacio('/');
      res.push({
        ruta: '/',
        etiqueta: '',
        tipo: 'fijo',
        total: e?.total ?? null,
        libre: e?.libre ?? null,
      });
    }
    return res;
  }

  async memoriaDelSistema(): Promise<MemoriaSistema | null> {
    return interpretarMeminfo(await readFile('/proc/meminfo', 'utf8').catch(() => ''));
  }

  async purgarListaEspera(): Promise<ResultadoPurga> {
    return this.elevar('sync; echo 3 > /proc/sys/vm/drop_caches');
  }

  // ---- Red ----

  protected async rutaDefecto(): Promise<{ interfaz: string; puerta: string | null } | null> {
    const t = await this.leer('ip', ['-4', 'route', 'show', 'default']);
    const m = /^default(?: via ([\d.]+))? dev (\S+)/m.exec(t ?? '');
    return m ? { interfaz: m[2]!, puerta: m[1] ?? null } : null;
  }

  protected async servidoresDns(): Promise<string[]> {
    const r = await this.leer('resolvectl', ['dns']).catch(() => null);
    const deResolved = [...(r ?? '').matchAll(/(?:^|\s)((?:\d{1,3}\.){3}\d{1,3})(?=\s|$)/g)].map(
      (m) => m[1]!,
    );
    if (deResolved.length > 0) return [...new Set(deResolved)];
    const t = await readFile('/etc/resolv.conf', 'utf8').catch(() => '');
    return [...t.matchAll(/^nameserver\s+(\S+)/gm)].map((m) => m[1]!);
  }

  async vecinosRed(): Promise<VecinoRed[] | null> {
    const t = await this.leer('ip', ['-4', 'neigh', 'show']);
    if (t === null) return null;
    const res: VecinoRed[] = [];
    for (const m of t.matchAll(/^([\d.]+) dev \S+ lladdr (\S+) (\S+)/gm)) {
      const mac = normalizarMac(m[2]!);
      if (mac) res.push({ ip: m[1]!, mac, estado: m[3]!, indice: 0 });
    }
    return res;
  }

  protected argsPing(ip: string, o: OpcionesPing): string[] {
    return [
      '-n',
      '-c',
      String(o.intentos),
      '-i',
      '0.3',
      '-W',
      String(Math.max(1, o.plazoMs / 1000)),
      ip,
    ];
  }

  /** Carpetas que la persona compartió con Samba (`net usershare`). */
  async carpetasCompartidas(): Promise<CarpetaCompartida[] | null> {
    const t = await this.leer('net', ['usershare', 'info', '--long']).catch(() => null);
    if (t === null) return [];
    return t
      .split(/^\[/m)
      .slice(1)
      .map((b) => {
        const nombre = b.slice(0, b.indexOf(']'));
        return {
          nombre,
          ruta: /^path=(.*)$/m.exec(b)?.[1] ?? '',
          descripcion: /^comment=(.*)$/m.exec(b)?.[1] ?? '',
          tipo: 'carpeta',
          administrativa: false,
          oculta: nombre.endsWith('$'),
          usuarios: null,
        } satisfies CarpetaCompartida;
      });
  }

  async dejarDeCompartir(nombre: string, ruta: string): Promise<ResultadoEscritura> {
    const actual = (await this.carpetasCompartidas())?.find((c) => c.nombre === nombre);
    if (!actual || actual.ruta !== ruta) return { ok: false, motivo: 'error', detalle: 'cambio' };
    const r = await this.leer('net', ['usershare', 'delete', nombre]);
    return r === null ? { ok: false, motivo: 'error' } : { ok: true };
  }
}

export { comillasSh };
