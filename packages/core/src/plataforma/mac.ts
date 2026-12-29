import { readdir } from 'node:fs/promises';
import { carpetasDe, miUnidadDe } from './carpetasNubeWin';
import path from 'node:path';
import type {
  DiscoLeido,
  EventoDisco,
  FormatoUnidad,
  LecturaDiscos,
  ResultadoLecturaAdmin,
} from '../discos/tipos';
import type { InfoEquipo } from '../equipo/tipos';
import type { FilaNetstat } from './netstat';
import type { CarpetaCompartida, OpcionesPing, VecinoRed } from './redWin';
import { normalizarMac } from './redWin';
import type {
  CarpetaNubeDetectada,
  ComandoManual,
  ConexionActiva,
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
import { comillasSh, PlataformaUnix, type EscuchaTcp, type FilaProceso } from './unix';

/**
 * `ps -axo pid=,ppid=,uid=,rss=,pcpu=,lstart=,comm=` en inglés. `lstart` son cinco palabras
 * («Mon Dec 21 10:04:05 2026») y `comm`, la ruta completa del programa (puede tener espacios).
 *
 * `comm` es lo que el programa dice de sí mismo y algunos lo reescriben («nginx: master process
 * /…/nginx -c …», «/…/redis-server 127.0.0.1:6379»). `nombres` (`ps -axo pid=,ucomm=`) trae el que
 * guarda el sistema, cortado a 16 letras.
 */
export function interpretarPsMac(texto: string, nombres = ''): FilaProceso[] {
  const cortos = new Map(
    [...nombres.matchAll(/^\s*(\d+)\s+(.+?)\s*$/gm)].map((m) => [Number(m[1]), m[2]!]),
  );
  const res: FilaProceso[] = [];
  const forma =
    /^\s*(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+([\d.]+)\s+\w{3}\s+(\w{3}\s+\d{1,2}\s+\d{2}:\d{2}:\d{2}\s+\d{4})\s+(.+?)\s*$/;
  for (const l of texto.split('\n')) {
    const m = forma.exec(l);
    if (!m) continue;
    const inicioMs = Date.parse(m[6]!);
    const corto = cortos.get(Number(m[1]));
    const { ruta, nombre } = programaMac(m[7]!, corto);
    res.push({
      pid: Number(m[1]),
      ppid: Number(m[2]),
      uid: Number(m[3]),
      memoria: Number(m[4]) * 1024,
      cpu: Number(m[5]),
      inicio: `${inicioMs}:${m[1]}`,
      inicioMs,
      ruta,
      nombre,
    });
  }
  return res;
}

/** Ruta y nombre reales de lo que devuelve `comm`, con la ayuda del nombre corto del sistema. */
function programaMac(comm: string, corto?: string): { ruta: string | null; nombre: string } {
  const ruta = comm.startsWith('/') ? comm : null;
  if (!corto || corto.length >= 15) {
    return { ruta, nombre: ruta || !corto ? path.posix.basename(comm) : corto };
  }
  if (!ruta) return { ruta: null, nombre: corto };
  // «/…/redis-server 127.0.0.1:6379»: la ruta acaba donde acaba el nombre.
  const fin = ruta.indexOf(`/${corto} `);
  const limpia = fin < 0 ? ruta : ruta.slice(0, fin + 1 + corto.length);
  return { ruta: limpia, nombre: path.posix.basename(limpia) };
}

/** `lsof -nP -iTCP -Fpn`: `p<pid>` y, por cada socket, `n<local>` o `n<local>-><remoto>`. */
export function interpretarLsof(
  texto: string,
): { pid: number; direccion: string; local: number; remoto: number | null }[] {
  const res: { pid: number; direccion: string; local: number; remoto: number | null }[] = [];
  let pid = 0;
  for (const l of texto.split('\n')) {
    if (l.startsWith('p')) pid = Number(l.slice(1));
    else if (l.startsWith('n')) {
      const m = /^n([^>]*?):(\d+)(?:->.*:(\d+))?$/.exec(l);
      if (!m) continue;
      const direccion = m[1] === '*' ? '0.0.0.0' : m[1]!.replace(/^\[(.*)\]$/, '$1');
      res.push({ pid, direccion, local: Number(m[2]), remoto: m[3] ? Number(m[3]) : null });
    }
  }
  return res;
}

/** Puertos en escucha de `netstat -an -p tcp`, sean de quien sean. */
export function puertosNetstatMac(texto: string): number[] {
  return [...texto.matchAll(/^tcp\S*\s+\d+\s+\d+\s+\S+\.(\d+)\s+\S+\s+LISTEN/gm)].map((m) =>
    Number(m[1]),
  );
}

/** `vm_stat`: páginas por estado. */
export function interpretarVmStat(texto: string, total: number): MemoriaSistema | null {
  const pagina = Number(/page size of (\d+) bytes/.exec(texto)?.[1]);
  const v = (k: string): number =>
    Number(new RegExp(`^${k}:\\s+(\\d+)`, 'm').exec(texto)?.[1] ?? NaN) * pagina;
  const libre = v('Pages free');
  const inactiva = v('Pages inactive');
  const especulativa = v('Pages speculative');
  const purgable = v('Pages purgeable');
  if (![libre, inactiva].every(Number.isFinite)) return null;
  const espera = inactiva + (especulativa || 0) + (purgable || 0);
  return { total, disponible: Math.min(total, libre + espera), libre, listaEspera: espera };
}

const app = (n: string, dentro: string): string => `/Applications/${n}.app/Contents/${dentro}`;

export class PlataformaMac extends PlataformaUnix {
  protected readonly sistema = 'darwin' as const;

  // ---- Procesos y puertos ----

  protected async tabla(pid?: number): Promise<FilaProceso[]> {
    const cuales = pid === undefined ? ['-ax'] : ['-p', String(pid)];
    const [t, nombres] = await Promise.all([
      this.leer('ps', [...cuales, '-o', 'pid=,ppid=,uid=,rss=,pcpu=,lstart=,comm=']),
      this.leer('ps', [...cuales, '-o', 'pid=,ucomm=']),
    ]);
    if (t === null) {
      // Con un solo PID, `ps` también falla cuando ese proceso ya no existe.
      if (pid !== undefined) return [];
      throw new Error('No se pudo leer la tabla de procesos.');
    }
    return interpretarPsMac(t, nombres ?? '');
  }

  /** El que reescribe su nombre (nginx) no dice su ruta: se mira qué archivo está ejecutando. */
  override async rutaProceso(pid: number): Promise<string | null> {
    const ruta = await super.rutaProceso(pid);
    if (ruta !== null || !Number.isSafeInteger(pid) || pid <= 0) return ruta;
    const r = await this.ejecutar('/usr/sbin/lsof', ['-a', '-p', String(pid), '-d', 'txt', '-Fn'], {
      timeoutMs: 15_000,
    });
    return /^n(\/.+)$/m.exec(r.stdout)?.[1] ?? null;
  }

  protected async escuchas(): Promise<EscuchaTcp[]> {
    // lsof sale con 1 cuando no encuentra nada: se lee su salida igual.
    const [l, n] = await Promise.all([
      this.ejecutar('/usr/sbin/lsof', ['-nP', '-iTCP', '-sTCP:LISTEN', '-Fpn'], {
        timeoutMs: 20_000,
      }),
      this.leer('netstat', ['-an', '-p', 'tcp']),
    ]);
    const res: EscuchaTcp[] = interpretarLsof(l.stdout).map((x) => ({
      puerto: x.local,
      pid: x.pid,
    }));
    const vistos = new Set(res.map((x) => x.puerto));
    // Un servicio de otra cuenta (o del sistema) no sale en lsof, pero el puerto está ocupado.
    for (const p of puertosNetstatMac(n ?? '')) if (!vistos.has(p)) res.push({ puerto: p, pid: 0 });
    return res;
  }

  async puertosAbiertos(): Promise<FilaNetstat[]> {
    const lsof = (args: string[]): Promise<{ stdout: string }> =>
      this.ejecutar('/usr/sbin/lsof', ['-nP', ...args, '-Fpn'], { timeoutMs: 20_000 });
    const [tcp, udp, todos] = await Promise.all([
      lsof(['-iTCP', '-sTCP:LISTEN']),
      lsof(['-iUDP']),
      this.leer('netstat', ['-an', '-p', 'tcp']),
    ]);
    const filas = (t: string, protocolo: 'TCP' | 'UDP'): FilaNetstat[] =>
      interpretarLsof(t)
        .filter((x) => x.remoto === null)
        .map((x) => ({ protocolo, direccion: x.direccion, puerto: x.local, pid: x.pid }));
    const res = [...filas(tcp.stdout, 'TCP'), ...filas(udp.stdout, 'UDP')];
    const vistos = new Set(res.filter((f) => f.protocolo === 'TCP').map((f) => f.puerto));
    for (const puerto of puertosNetstatMac(todos ?? '')) {
      if (!vistos.has(puerto)) res.push({ protocolo: 'TCP', direccion: '0.0.0.0', puerto, pid: 0 });
    }
    return res;
  }

  protected async contadores(): Promise<Omit<MuestraPlataforma, 'procesos'>> {
    const [t, nucleos, hilos] = await Promise.all([
      this.leer('netstat', ['-ibn']),
      this.sysctl('hw.physicalcpu'),
      this.sysctl('hw.logicalcpu'),
    ]);
    let red = null as { rx: number; tx: number } | null;
    // `en0 1500 <Link#4> aa:bb:… Ipkts Ierrs Ibytes Opkts Oerrs Obytes Coll`: solo los físicos.
    for (const l of (t ?? '').split('\n')) {
      const c = l.trim().split(/\s+/);
      if (!/^en\d+$/.test(c[0] ?? '') || !c[2]?.startsWith('<Link') || c.length < 11) continue;
      red = { rx: (red?.rx ?? 0) + (Number(c[6]) || 0), tx: (red?.tx ?? 0) + (Number(c[9]) || 0) };
    }
    return {
      red,
      discos: null,
      procesador: { mhz: null, nucleos: Number(nucleos) || null, hilos: Number(hilos) || null },
    };
  }

  async conexionesActivas(): Promise<ConexionActiva[]> {
    const l = await this.ejecutar('/usr/sbin/lsof', ['-nP', '-iTCP', '-sTCP:ESTABLISHED', '-Fpn'], {
      timeoutMs: 20_000,
    });
    if (l.codigo !== 0 && l.stderr.trim() !== '') {
      throw new Error('No se pudieron leer las conexiones.');
    }
    return interpretarLsof(l.stdout)
      .filter((x) => x.remoto !== null)
      .map((x) => ({ pid: x.pid, puertoLocal: x.local, puertoRemoto: x.remoto! }));
  }

  /** Por debajo del 1024, macOS solo deja abrir en todas las direcciones, no en 127.0.0.1. */
  protected puertoMinimo(): number {
    return 1;
  }
  puertosBajosEnTodas(): boolean {
    return true;
  }

  // ---- Permiso de administrador ----

  protected ordenElevada(script: string, args: string[]): { cmd: string; args: string[] } {
    const orden = ['/bin/sh', '-c', script, 'sh', ...args].map(comillasSh).join(' ');
    const literal = orden.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
    return {
      cmd: '/usr/bin/osascript',
      args: [
        '-e',
        `do shell script "${literal}" with prompt "WolfCore Dev" with administrator privileges`,
      ],
    };
  }

  protected canceloPermiso(_codigo: number, stderr: string): boolean {
    return stderr.includes('-128');
  }

  protected programaSha256(): string {
    return '/usr/bin/shasum -a 256';
  }

  // ---- Certificados (llavero de inicio de sesión: no pide administrador, sí la clave) ----

  private llavero(): string {
    return path.posix.join(this.carpetaInicio(), 'Library/Keychains/login.keychain-db');
  }

  async instalarCertificadoUsuario(rutaCrt: string): Promise<ResultadoEscritura> {
    const r = await this.ejecutar(
      '/usr/bin/security',
      ['add-trusted-cert', '-r', 'trustRoot', '-k', this.llavero(), rutaCrt],
      { timeoutMs: 120_000 },
    );
    if (r.codigo === 0) return { ok: true };
    const detalle = r.stderr.trim().slice(0, 300);
    return /cancel|-128|-60006/i.test(detalle)
      ? { ok: false, motivo: 'cancelado', detalle }
      : { ok: false, motivo: 'error', detalle };
  }

  async quitarCertificadoUsuario(h: string): Promise<ResultadoEscritura> {
    const huella = this.validarHuella(h);
    if (!huella) return { ok: false, motivo: 'error', detalle: 'Huella no válida' };
    if (!(await this.certificadoInstalado(huella))) return { ok: true };
    const r = await this.ejecutar(
      '/usr/bin/security',
      ['delete-certificate', '-Z', huella.toUpperCase(), '-t', this.llavero()],
      { timeoutMs: 120_000 },
    );
    return r.codigo === 0
      ? { ok: true }
      : { ok: false, motivo: 'error', detalle: r.stderr.trim().slice(0, 300) };
  }

  async certificadoInstalado(h: string): Promise<boolean> {
    const huella = this.validarHuella(h);
    if (!huella) return false;
    const t = await this.leer('security', ['find-certificate', '-a', '-Z', this.llavero()]);
    return (t ?? '').toLowerCase().includes(`sha-1 hash: ${huella}`);
  }

  async raicesSistema(): Promise<string> {
    const t = await this.leer(
      'security',
      ['find-certificate', '-a', '-p', '/System/Library/Keychains/SystemRootCertificates.keychain'],
      30_000,
    );
    if (!t?.includes('BEGIN CERTIFICATE')) {
      throw new Error('No se pudieron leer los certificados del sistema.');
    }
    const propios = await this.leer('security', ['find-certificate', '-a', '-p', this.llavero()]);
    return `${t}\n${propios ?? ''}`;
  }

  // ---- Carpetas ----

  carpetaConfigApps(): string {
    return path.posix.join(this.carpetaInicio(), 'Library', 'Application Support');
  }

  carpetasPerfil(): string[] {
    const h = this.carpetaInicio();
    return [
      path.posix.join(h, 'Library'),
      path.posix.join(h, '.config'),
      path.posix.join(h, '.local'),
    ];
  }

  carpetasDelSistema(): string[] {
    return [
      '/System',
      '/Library',
      '/bin',
      '/sbin',
      '/usr',
      '/etc',
      '/var',
      '/private',
      '/dev',
      '/Applications',
    ];
  }

  async instalacionesAjenas(): Promise<InstalacionAjena[]> {
    const h = this.carpetaInicio();
    const c: InstalacionAjena[] = [
      { programa: 'xampp', raiz: '/Applications/XAMPP/xamppfiles' },
      { programa: 'herd', raiz: path.posix.join(h, 'Library/Application Support/Herd') },
      { programa: 'servbay', raiz: '/Applications/ServBay' },
      { programa: 'flyenv', raiz: path.posix.join(h, 'Library/Application Support/FlyEnv') },
    ];
    return c.filter((x) => this.existe(x.raiz));
  }

  async carpetasNube(): Promise<CarpetaNubeDetectada[]> {
    const base = path.posix.join(this.carpetaInicio(), 'Library/CloudStorage');
    const res: CarpetaNubeDetectada[] = [];
    for (const n of await readdir(base).catch(() => [] as string[])) {
      const servicio = /^OneDrive/.test(n)
        ? 'onedrive'
        : /^GoogleDrive/.test(n)
          ? 'google-drive'
          : /^Dropbox/.test(n)
            ? 'dropbox'
            : null;
      if (!servicio) continue;
      const ruta = path.posix.join(base, n);
      if (servicio !== 'google-drive') res.push({ servicio, ruta });
      else {
        const unidad = await miUnidadDe(ruta, carpetasDe);
        if (unidad) res.push({ servicio, ruta: path.posix.join(ruta, unidad) });
      }
    }
    return res;
  }

  protected carpetaFirefox(): string {
    return path.posix.join(this.carpetaConfigApps(), 'Firefox');
  }

  protected cachesNavegador(): Record<NavegadorLimpieza, string[]> {
    const c = path.posix.join(this.carpetaInicio(), 'Library/Caches');
    return {
      chrome: [`${c}/Google/Chrome`],
      edge: [`${c}/Microsoft Edge`],
      brave: [`${c}/BraveSoftware/Brave-Browser`],
      firefox: [`${c}/Firefox/Profiles`],
    };
  }

  protected candidatosEditor(): Record<IdEditor, string[]> {
    const vs = (n: string, cli: string): string[] => [app(n, `Resources/app/bin/${cli}`)];
    return {
      vscode: vs('Visual Studio Code', 'code'),
      cursor: vs('Cursor', 'cursor'),
      windsurf: vs('Windsurf', 'windsurf'),
      phpstorm: [app('PhpStorm', 'MacOS/phpstorm')],
      sublime: [app('Sublime Text', 'SharedSupport/bin/subl')],
      zed: [app('Zed', 'MacOS/cli')],
      notepadpp: [],
      antigravity: vs('Antigravity', 'antigravity'),
      vscodium: vs('VSCodium', 'codium'),
      kiro: vs('Kiro', 'kiro'),
      trae: vs('Trae', 'trae'),
    };
  }

  async libreOffice(): Promise<string | null> {
    const r = app('LibreOffice', 'MacOS/soffice');
    return this.existe(r) ? r : null;
  }

  /** macOS pide su permiso de grabar pantalla la primera vez; la app lo consulta con Electron. */
  async capturaDisponible(): Promise<EstadoCaptura> {
    return { disponible: true, permiso: 'pendiente' };
  }

  // ---- Servicios del sistema (launchd) ----

  async serviciosSistema(nombres: string[]): Promise<ServicioSistema[]> {
    for (const n of nombres) this.validarServicio(n);
    const t = (await this.leer('launchctl', ['list'])) ?? '';
    return nombres.map((nombre) => {
      const l = t.split('\n').find((x) => x.split('\t')[2] === nombre);
      return {
        nombre,
        estado: !l ? 'no-existe' : l.startsWith('-') ? 'detenido' : 'corriendo',
      };
    });
  }

  async detenerServicioSistema(nombre: string): Promise<ResultadoEscritura> {
    return this.elevar('/bin/launchctl stop "$1"', [this.validarServicio(nombre)]);
  }

  comandoManual(c: ComandoManual): string {
    switch (c.tipo) {
      case 'quitar-solo-lectura-hosts':
        return 'sudo chmod u+w /etc/hosts';
      case 'detener-servicio':
        return `sudo launchctl stop ${this.validarServicio(c.nombre)}`;
      case 'instalar-build-tools':
        return 'xcode-select --install';
      case 'regla-firewall-lan':
        return c.programa
          ? `sudo /usr/libexec/ApplicationFirewall/socketfilterfw --unblockapp ${comillasSh(c.programa)}`
          : '';
      case 'exclusion-antivirus':
      case 'liberar-rangos':
      case 'instalar-vcredist':
      case 'quitar-reglas-firewall':
        return '';
    }
  }

  // ---- Equipo, discos y memoria ----

  private async sysctl(n: string): Promise<string | null> {
    return (await this.leer('sysctl', ['-n', n]))?.trim() || null;
  }

  private async perfil(tipo: string): Promise<Record<string, unknown>[]> {
    const t = await this.leer('system_profiler', [tipo, '-json'], 30_000).catch(() => null);
    try {
      const d = (JSON.parse(t ?? '{}') as Record<string, unknown>)[tipo];
      return Array.isArray(d) ? (d as Record<string, unknown>[]) : [];
    } catch {
      return [];
    }
  }

  async infoEquipo(): Promise<InfoEquipo> {
    const e = this.equipoBase();
    const [version, compilacion, modelo, nucleos, mem, video, hw] = await Promise.all([
      this.leer('sw_vers', ['-productVersion']),
      this.leer('sw_vers', ['-buildVersion']),
      this.sysctl('machdep.cpu.brand_string'),
      this.sysctl('hw.physicalcpu'),
      this.memoriaDelSistema(),
      this.perfil('SPDisplaysDataType'),
      this.perfil('SPHardwareDataType'),
    ]);
    e.so = {
      nombre: 'macOS',
      version: version?.trim() || null,
      compilacion: compilacion?.trim() || null,
    };
    if (modelo) e.cpu.modelo = modelo;
    e.cpu.nucleos = Number(nucleos) || null;
    if (mem) e.ram = { totalBytes: mem.total, libreBytes: mem.disponible };
    e.gpus = video.map((v) => {
      const vram = /(\d+)\s*(GB|MB)/i.exec(String(v['spdisplays_vram'] ?? ''));
      return {
        nombre: String(v['sppci_model'] ?? v['_name'] ?? 'GPU').slice(0, 120),
        vramBytes: vram
          ? Number(vram[1]) * 1024 ** (vram[2]!.toUpperCase() === 'GB' ? 3 : 2)
          : null,
        origenVram: null,
        ...(vram ? {} : { integrada: true }),
      };
    });
    e.placa = {
      fabricante: 'Apple',
      modelo: String(hw[0]?.['machine_name'] ?? hw[0]?.['machine_model'] ?? '') || null,
    };
    for (const u of await this.unidadesLocales()) {
      e.discos.push({ unidad: u.ruta, totalBytes: u.total, libreBytes: u.libre, tipo: null });
    }
    return e;
  }

  async saludDiscos(): Promise<LecturaDiscos | null> {
    const discos: DiscoLeido[] = [];
    for (const [tipo, bus] of [
      ['SPNVMeDataType', 'nvme'],
      ['SPSerialATADataType', 'sata'],
    ] as const) {
      for (const control of await this.perfil(tipo)) {
        for (const d of (control['_items'] as Record<string, unknown>[] | undefined) ?? []) {
          const smart = String(d['smart_status'] ?? '');
          discos.push({
            numero: discos.length,
            modelo: String(d['device_model'] ?? d['_name'] ?? '').slice(0, 120) || null,
            medio: 'ssd',
            bus,
            tamanoBytes: Number(d['size_in_bytes']) || null,
            salud: smart === 'Verified' ? 'healthy' : smart === 'Failing' ? 'unhealthy' : null,
            operacional: smart ? [smart] : [],
            contadores: null,
            motivoSinContadores: 'no_soportado',
            prediccionFallo: smart === 'Failing' ? true : smart === 'Verified' ? false : null,
            unidades: discos.length === 0 ? ['/'] : [],
          });
        }
      }
    }
    return discos.length === 0 ? null : { discos, prediccion: 'ok' };
  }

  /** macOS ya da la salud SMART sin administrador: es la misma lectura. */
  async saludDiscosAdmin(): Promise<ResultadoLecturaAdmin> {
    const lectura = await this.saludDiscos();
    return lectura
      ? { ok: true, lectura }
      : { ok: false, motivo: 'error', detalle: 'macOS no informó de ningún disco' };
  }

  async formatoUnidades(): Promise<FormatoUnidad[]> {
    return Promise.all(
      (await this.unidadesLocales()).map(async (u) => {
        const t = (await this.leer('diskutil', ['info', u.ruta])) ?? '';
        const campo = (k: string): string | null =>
          new RegExp(`^\\s*${k}:\\s*(.+?)\\s*$`, 'm').exec(t)?.[1] ?? null;
        return {
          unidad: u.ruta,
          disco: null,
          estiloParticion: 'gpt' as const,
          sistemaArchivos: campo('File System Personality')?.slice(0, 40) ?? null,
          etiqueta: campo('Volume Name')?.slice(0, 80) ?? null,
        };
      }),
    );
  }

  async eventosDisco(): Promise<EventoDisco[] | null> {
    return null;
  }

  async unidadesLocales(): Promise<UnidadDisco[]> {
    const raiz = await this.espacio('/');
    const res: UnidadDisco[] = [
      {
        ruta: '/',
        etiqueta: 'Macintosh HD',
        tipo: 'fijo',
        total: raiz?.total ?? null,
        libre: raiz?.libre ?? null,
      },
    ];
    for (const n of await readdir('/Volumes').catch(() => [] as string[])) {
      const ruta = `/Volumes/${n}`;
      const e = await this.espacio(ruta);
      // El disco de arranque también cuelga de /Volumes (es un enlace a `/`).
      if (!e || (e.total === raiz?.total && e.libre === raiz.libre)) continue;
      res.push({ ruta, etiqueta: n, tipo: 'extraible', total: e.total, libre: e.libre });
    }
    return res;
  }

  async memoriaDelSistema(): Promise<MemoriaSistema | null> {
    const [vm, total] = await Promise.all([this.leer('vm_stat', []), this.sysctl('hw.memsize')]);
    return vm && Number(total) > 0 ? interpretarVmStat(vm, Number(total)) : null;
  }

  async purgarListaEspera(): Promise<ResultadoPurga> {
    return this.elevar('/usr/sbin/purge');
  }

  // ---- Red ----

  protected async rutaDefecto(): Promise<{ interfaz: string; puerta: string | null } | null> {
    const t = (await this.leer('route', ['-n', 'get', 'default'])) ?? '';
    const interfaz = /interface:\s*(\S+)/.exec(t)?.[1];
    const puerta = /gateway:\s*([\d.]+)\s*$/m.exec(t)?.[1] ?? null;
    return interfaz ? { interfaz, puerta } : null;
  }

  protected async servidoresDns(): Promise<string[]> {
    const t = (await this.leer('scutil', ['--dns'])) ?? '';
    return [...new Set([...t.matchAll(/nameserver\[\d+\] : (\S+)/g)].map((m) => m[1]!))];
  }

  async vecinosRed(): Promise<VecinoRed[] | null> {
    const t = await this.leer('arp', ['-an']);
    if (t === null) return null;
    const res: VecinoRed[] = [];
    for (const m of t.matchAll(/\(([\d.]+)\) at ([0-9a-f:]+) on/gi)) {
      const mac = normalizarMac(
        m[2]!
          .split(':')
          .map((x) => x.padStart(2, '0'))
          .join(':'),
      );
      if (mac) res.push({ ip: m[1]!, mac, estado: '', indice: 0 });
    }
    return res;
  }

  protected argsPing(ip: string, o: OpcionesPing): string[] {
    return ['-n', '-c', String(o.intentos), '-i', '0.3', '-W', String(Math.round(o.plazoMs)), ip];
  }

  /** «Compartir archivos» de macOS (`sharing -l`). */
  async carpetasCompartidas(): Promise<CarpetaCompartida[] | null> {
    const t = await this.leer('sharing', ['-l']);
    if (t === null) return null;
    return [...t.matchAll(/^name:\s*(.+?)\s*\n\s*path:\s*(.+?)\s*$/gm)].map((m) => ({
      nombre: m[1]!,
      ruta: m[2]!,
      descripcion: '',
      tipo: 'carpeta',
      administrativa: false,
      oculta: false,
      usuarios: null,
    }));
  }

  async dejarDeCompartir(nombre: string, ruta: string): Promise<ResultadoEscritura> {
    const actual = (await this.carpetasCompartidas())?.find((c) => c.nombre === nombre);
    if (!actual || actual.ruta !== ruta) return { ok: false, motivo: 'error', detalle: 'cambio' };
    return this.elevar('/usr/sbin/sharing -r "$1"', [nombre]);
  }
}
