import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { constants, createReadStream } from 'node:fs';
import {
  access,
  copyFile,
  mkdir,
  open,
  readFile,
  readdir,
  rename,
  rm,
  stat,
  statfs,
  writeFile,
} from 'node:fs/promises';
import { cpus, homedir, totalmem } from 'node:os';
import path from 'node:path';
import { espejoSeguro } from '../catalogo/espejo';
import { pedirConSaltos } from '../catalogo/red';
import { ErrorWolf } from '../errores';
import { arquitecturaActual, sistemaActual } from '../plataforma/sistema';
import {
  IDS_DESECHABLES,
  buscarImagen,
  hayImagen,
  type ArquitecturaDesechable,
  type IdDesechable,
  type ImagenDesechable,
} from './imagenesDesechables';
import { FIRMWARE_ARM, argumentosQemu, ordenInstalarQemu } from './qemu';

/**
 * Máquinas desechables en Linux y macOS: lo que en Windows hace Windows Sandbox. QEMU arranca la
 * imagen oficial que la persona eligió, con la aceleración del sistema (KVM o HVF) y `-snapshot`:
 * lo que pase dentro se pierde al cerrar la ventana.
 *
 * - Antes de abrir se comprueba todo (procesador, permiso, QEMU, memoria e imagen) y se dice qué
 *   falta y cómo arreglarlo. QEMU no lo instala WolfCore Dev: se da la orden para copiar.
 * - La imagen se descarga una vez, solo si la persona lo pide, y se comprueba con la huella oficial.
 * - Dentro solo se ve, si se pide, una COPIA de la carpeta elegida, en solo lectura, sin enlaces,
 *   `node_modules`, `vendor` ni `.git`. La red está apagada salvo que se active.
 */
export type EstadoRequisito = 'ok' | 'falta';
export type MotivoVirtual = 'apagada' | 'sin-kvm' | 'sin-permiso';

export interface MaquinaDesechable {
  id: IdDesechable;
  /** false: esa distribución no publica una imagen para este procesador. */
  disponible: boolean;
  descargada: { version: string; bytes: number } | null;
  /** Bytes ya bajados de una descarga a medias (se reanuda). */
  aMedias: number;
  abierta: boolean;
}

export interface EstadoDesechables {
  sistema: 'linux' | 'mac' | 'otro';
  virtualizacion: { estado: EstadoRequisito; motivo: MotivoVirtual | null; orden: string | null };
  programa: { estado: EstadoRequisito; orden: string | null; utm: boolean };
  memoria: { estado: EstadoRequisito; gb: number };
  maquinas: MaquinaDesechable[];
}

export interface ProgresoDesechable {
  id: IdDesechable;
  fase: 'descargando' | 'verificando' | 'abriendo';
  recibidos: number;
  total: number | null;
}

/** Lo que se guarda junto a la imagen comprobada. */
interface Ficha {
  version: string;
  archivo: string;
  sha256: string;
  bytes: number;
  /** Fecha de la imagen al comprobarla: si cambia, se vuelve a comprobar antes de abrir. */
  mtimeMs: number;
}

export interface ProcesoMaquina {
  /** Termina cuando se cierra la máquina. */
  fin: Promise<number | null>;
}

export interface DepsDesechables {
  /** Carpeta de las imágenes (dentro de los datos de WolfCore Dev). */
  carpeta: string;
  /** Carpeta temporal para la copia del proyecto. */
  temporal: string;
  emitir: (p: ProgresoDesechable) => void;
  sistema?: NodeJS.Platform;
  arquitectura?: ArquitecturaDesechable;
  f?: typeof fetch;
  espejo?: (url: string) => Promise<boolean>;
  memoriaBytes?: number;
  nucleos?: number;
  leerTexto?: (ruta: string) => Promise<string>;
  /** ¿Existe (y se puede leer y escribir, si se pide)? */
  accesible?: (ruta: string, escribir?: boolean) => Promise<boolean>;
  ejecutar?: (cmd: string, args: string[]) => Promise<string>;
  libreBytes?: (carpeta: string) => Promise<number>;
  lanzar?: (cmd: string, args: string[], registro: string) => Promise<ProcesoMaquina>;
  /** Si QEMU sigue vivo pasado este tiempo, la ventana abrió. */
  esperaAperturaMs?: number;
  esperaReintentoMs?: number;
}

const GB = 1024 ** 3;
/** Con menos memoria, el escritorio de la imagen no arranca con soltura. */
const MEMORIA_MINIMA = 6 * GB;
/** QEMU presenta la carpeta como un disco FAT16: no caben más de 516 MB. */
const CARPETA_MAXIMA = 450 * 1024 ** 2;
const OMITIDAS = new Set(['node_modules', 'vendor', '.git']);
const TOPE_IMAGEN = 12 * GB;
const SIN_DATOS_MS = 60_000;

const accesiblePorDefecto = async (ruta: string, escribir = false): Promise<boolean> => {
  try {
    await access(ruta, escribir ? constants.R_OK | constants.W_OK : constants.F_OK);
    return true;
  } catch {
    return false;
  }
};

const tamano = async (ruta: string): Promise<number> =>
  (await stat(ruta).catch(() => null))?.size ?? 0;

export class Desechables {
  private readonly sistema: EstadoDesechables['sistema'];
  private readonly arq: ArquitecturaDesechable;
  private readonly accesible: (ruta: string, escribir?: boolean) => Promise<boolean>;
  private readonly descargas = new Map<IdDesechable, AbortController>();
  private readonly abiertas = new Set<IdDesechable>();

  constructor(private readonly d: DepsDesechables) {
    const s = d.sistema ?? sistemaActual();
    this.sistema = s === 'linux' ? 'linux' : s === 'darwin' ? 'mac' : 'otro';
    this.arq = d.arquitectura ?? (arquitecturaActual() === 'arm64' ? 'arm64' : 'x64');
    this.accesible = d.accesible ?? accesiblePorDefecto;
  }

  async estado(): Promise<EstadoDesechables> {
    const [virtualizacion, programa, maquinas] = await Promise.all([
      this.virtualizacion(),
      this.programa(),
      Promise.all(IDS_DESECHABLES.map((id) => this.maquina(id))),
    ]);
    const total = this.d.memoriaBytes ?? totalmem();
    // Un equipo de «6 GB» informa algo menos: se deja un margen.
    const memoria = {
      estado: total >= MEMORIA_MINIMA * 0.9 ? 'ok' : 'falta',
      gb: Math.round(total / GB),
    } as const;
    return { sistema: this.sistema, virtualizacion, programa, memoria, maquinas };
  }

  // ---- Requisitos ----

  private async virtualizacion(): Promise<EstadoDesechables['virtualizacion']> {
    const falta = (motivo: MotivoVirtual, orden: string | null = null) =>
      ({ estado: 'falta', motivo, orden }) as const;
    const ok = { estado: 'ok', motivo: null, orden: null } as const;
    if (this.sistema === 'mac') {
      const r = await this.ejecutar('/usr/sbin/sysctl', ['-n', 'kern.hv_support']);
      return r.trim() === '1' ? ok : falta('apagada');
    }
    if (this.sistema !== 'linux') return falta('apagada');
    if (this.arq === 'x64') {
      const cpu = await this.leerTexto('/proc/cpuinfo');
      if (!/^flags\s*:.*\b(vmx|svm)\b/m.test(cpu)) return falta('apagada');
    }
    if (!(await this.accesible('/dev/kvm'))) return falta('sin-kvm');
    return (await this.accesible('/dev/kvm', true))
      ? ok
      : falta('sin-permiso', 'sudo usermod -aG kvm "$USER"');
  }

  private async rutaQemu(): Promise<string | null> {
    const nombre = this.arq === 'arm64' ? 'qemu-system-aarch64' : 'qemu-system-x86_64';
    const primera = this.sistema === 'mac' ? '/opt/homebrew/bin' : '/usr/bin';
    for (const c of [primera, '/usr/local/bin']) {
      const r = path.posix.join(c, nombre);
      if (await this.accesible(r)) return r;
    }
    return null;
  }

  private async programa(): Promise<EstadoDesechables['programa']> {
    const hay = (await this.rutaQemu()) !== null;
    if (this.sistema === 'mac') {
      const utm =
        (await this.accesible('/Applications/UTM.app')) ||
        (await this.accesible(path.posix.join(homedir(), 'Applications/UTM.app')));
      return { estado: hay ? 'ok' : 'falta', orden: hay ? null : 'brew install qemu', utm };
    }
    const orden = hay ? null : ordenInstalarQemu(await this.leerTexto('/etc/os-release'), this.arq);
    return { estado: hay ? 'ok' : 'falta', orden, utm: false };
  }

  private async leerTexto(ruta: string): Promise<string> {
    try {
      return await (this.d.leerTexto ?? ((r: string) => readFile(r, 'utf8')))(ruta);
    } catch {
      return '';
    }
  }

  private async ejecutar(cmd: string, args: string[]): Promise<string> {
    if (this.d.ejecutar) return this.d.ejecutar(cmd, args);
    return new Promise((resolve) => {
      const p = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'ignore'], timeout: 5000 });
      let salida = '';
      p.stdout.on('data', (x: Buffer) => (salida += x.toString('utf8')));
      p.once('error', () => resolve(''));
      p.once('close', () => resolve(salida));
    });
  }

  // ---- Imágenes ----

  private dir(id: IdDesechable): string {
    return path.join(this.d.carpeta, id);
  }

  private async ficha(id: IdDesechable): Promise<Ficha | null> {
    try {
      const f = JSON.parse(await readFile(path.join(this.dir(id), 'imagen.json'), 'utf8')) as Ficha;
      if (!/^[\w.+-]+\.iso$/.test(f.archivo) || !/^[0-9a-f]{64}$/.test(f.sha256)) return null;
      return (await tamano(path.join(this.dir(id), f.archivo))) === f.bytes ? f : null;
    } catch {
      return null;
    }
  }

  private async maquina(id: IdDesechable): Promise<MaquinaDesechable> {
    const f = await this.ficha(id);
    return {
      id,
      disponible: hayImagen(id, this.arq),
      descargada: f ? { version: f.version, bytes: f.bytes } : null,
      aMedias: await tamano(path.join(this.dir(id), 'descarga.parcial')),
      abierta: this.abiertas.has(id),
    };
  }

  /** Versión vigente y tamaño, para decirlos antes de descargar. */
  async buscar(id: IdDesechable): Promise<{ version: string; bytes: number | null }> {
    const { version, bytes } = await this.vigente(id);
    return { version, bytes };
  }

  private permitido = async (url: string): Promise<boolean> => (this.d.espejo ?? espejoSeguro)(url);

  private async vigente(id: IdDesechable): Promise<ImagenDesechable> {
    const i = await buscarImagen(id, this.arq, this.d.f);
    if (i.bytes !== null) return i;
    const init = { method: 'HEAD', signal: AbortSignal.timeout(20_000) };
    const res = await pedirConSaltos(this.d.f ?? fetch, i.url, init, this.permitido);
    const n = Number(res.headers.get('content-length') ?? 0);
    return { ...i, bytes: res.ok && n > 0 ? n : null };
  }

  /**
   * Descarga la imagen vigente y la comprueba. Cancelar o perder la conexión deja lo bajado: al
   * repetir se sigue desde ahí. Solo sustituye a la anterior cuando la nueva está comprobada.
   */
  async descargar(id: IdDesechable): Promise<'lista' | 'cancelada'> {
    if (this.descargas.has(id)) throw ocupada();
    const ctl = new AbortController();
    this.descargas.set(id, ctl);
    try {
      const imagen = await this.vigente(id);
      const dir = this.dir(id);
      const parcial = path.join(dir, 'descarga.parcial');
      const notas = path.join(dir, 'descarga.json');
      await mkdir(dir, { recursive: true });
      // Lo que quedó a medias solo vale si es de la misma imagen.
      const anterior = await readFile(notas, 'utf8')
        .then((x) => (JSON.parse(x) as { sha256?: string }).sha256)
        .catch(() => undefined);
      if (anterior !== imagen.sha256) await rm(parcial, { force: true });
      await writeFile(notas, JSON.stringify({ sha256: imagen.sha256 }), 'utf8');
      await this.exigirEspacio((imagen.bytes ?? 6 * GB) - (await tamano(parcial)));

      if (!(await this.bajar(imagen, parcial, ctl.signal))) return 'cancelada';

      const bytes = await tamano(parcial);
      this.d.emitir({ id, fase: 'verificando', recibidos: bytes, total: bytes });
      if ((await huellaDe(parcial)) !== imagen.sha256) {
        await rm(parcial, { force: true });
        throw new ErrorWolf('catalogo.huella_no_coincide', 'La imagen no es la oficial.');
      }
      const previa = await this.ficha(id);
      const final = path.join(dir, imagen.archivo);
      await rename(parcial, final);
      const ficha: Ficha = {
        version: imagen.version,
        archivo: imagen.archivo,
        sha256: imagen.sha256,
        bytes,
        mtimeMs: (await stat(final)).mtimeMs,
      };
      await writeFile(path.join(dir, 'imagen.json'), JSON.stringify(ficha), 'utf8');
      await rm(notas, { force: true });
      if (previa && previa.archivo !== imagen.archivo && !this.abiertas.has(id)) {
        await rm(path.join(dir, previa.archivo), { force: true });
      }
      return 'lista';
    } finally {
      this.descargas.delete(id);
    }
  }

  cancelar(id: IdDesechable): void {
    this.descargas.get(id)?.abort();
  }

  /** Borra la imagen (y lo que quedara a medias) para recuperar el espacio. */
  async borrar(id: IdDesechable, confirmado: boolean): Promise<void> {
    if (confirmado !== true) {
      throw new ErrorWolf('sandbox.sin_confirmar', 'Borrar la imagen exige confirmarlo.');
    }
    if (this.descargas.has(id) || this.abiertas.has(id)) throw ocupada();
    await rm(this.dir(id), { recursive: true, force: true });
  }

  /** Carpeta de la imagen comprobada (para usarla en UTM). */
  async carpetaImagen(id: IdDesechable): Promise<string> {
    if (!(await this.ficha(id))) throw noCumple();
    return this.dir(id);
  }

  private async exigirEspacio(bytes: number): Promise<void> {
    const libre = await (this.d.libreBytes ?? libreEn)(this.d.carpeta);
    const necesario = bytes + 2 * GB;
    if (libre < necesario) {
      throw new ErrorWolf('desechable.sin_espacio', 'No hay espacio para la imagen.', {
        necesarios: Math.ceil(necesario / GB),
        libres: Math.floor(libre / GB),
      });
    }
  }

  /** false si la persona canceló. Los cortes de red se reintentan siguiendo donde iba. */
  private async bajar(i: ImagenDesechable, archivo: string, senal: AbortSignal): Promise<boolean> {
    let sinAvanzar = 0;
    for (;;) {
      if (senal.aborted) return false;
      const antes = await tamano(archivo);
      try {
        await this.bajarTramo(i, archivo, senal);
        return true;
      } catch (e) {
        if (senal.aborted) return false;
        if (e instanceof ErrorWolf) throw e;
        // Tres intentos seguidos sin avanzar y se deja para después (lo bajado no se pierde).
        sinAvanzar = (await tamano(archivo)) > antes ? 0 : sinAvanzar + 1;
        if (sinAvanzar >= 3) throw e;
        await new Promise((r) => setTimeout(r, this.d.esperaReintentoMs ?? 2000));
      }
    }
  }

  private async bajarTramo(
    i: ImagenDesechable,
    archivo: string,
    senal: AbortSignal,
  ): Promise<void> {
    const desde = await tamano(archivo);
    if (i.bytes !== null && desde === i.bytes) return;
    const parado = new AbortController();
    let reloj = setTimeout(() => parado.abort(), SIN_DATOS_MS);
    try {
      const res = await pedirConSaltos(
        this.d.f ?? fetch,
        i.url,
        {
          signal: AbortSignal.any([senal, parado.signal]),
          ...(desde > 0 ? { headers: { Range: `bytes=${desde}-` } } : {}),
        },
        this.permitido,
      );
      if (!res.ok || !res.body) {
        await res.body?.cancel().catch(() => undefined);
        throw new Error(`No se pudo descargar la imagen (HTTP ${res.status})`);
      }
      const inicio = /^bytes\s+(\d+)-/i.exec(res.headers.get('content-range') ?? '')?.[1];
      const sigue = desde > 0 && res.status === 206 && Number(inicio) === desde;
      let recibidos = sigue ? desde : 0;
      const largo = Number(res.headers.get('content-length') ?? 0);
      const total = i.bytes ?? (largo > 0 ? recibidos + largo : null);
      const tope = i.bytes ?? TOPE_IMAGEN;
      const fh = await open(archivo, sigue ? 'a' : 'w');
      const lector = res.body.getReader();
      let aviso = 0;
      try {
        for (;;) {
          const { done, value } = await lector.read();
          if (done) break;
          clearTimeout(reloj);
          reloj = setTimeout(() => parado.abort(), SIN_DATOS_MS);
          recibidos += value.length;
          if (recibidos > tope) {
            throw new ErrorWolf('catalogo.respuesta_grande', 'La imagen pasa de su tamaño.', {
              maximo: tope,
            });
          }
          await fh.writeFile(value);
          if (Date.now() - aviso > 500) {
            aviso = Date.now();
            this.d.emitir({ id: i.id, fase: 'descargando', recibidos, total });
          }
        }
      } finally {
        await lector.cancel().catch(() => undefined);
        await fh.close();
      }
      if (total !== null && recibidos < total) throw new Error('La descarga llegó incompleta');
    } finally {
      clearTimeout(reloj);
    }
  }

  // ---- Abrir ----

  /** `carpeta` llega ya validada por el núcleo; null: la máquina no ve ninguna. */
  async abrir(id: IdDesechable, o: { red: boolean; carpeta: string | null }): Promise<void> {
    if (this.abiertas.has(id) || this.descargas.has(id)) throw ocupada();
    this.abiertas.add(id);
    const copia = o.carpeta === null ? null : path.join(this.d.temporal, id);
    const limpiar = async (): Promise<void> => {
      if (copia) await rm(copia, { recursive: true, force: true }).catch(() => undefined);
      this.abiertas.delete(id);
    };
    try {
      const plan = await this.prepararPlan(id);
      this.d.emitir({ id, fase: 'abriendo', recibidos: 0, total: null });
      await mkdir(this.d.temporal, { recursive: true });
      if (o.carpeta !== null && copia) {
        // QEMU separa la ruta por el último «:»: con uno dentro abriría otra carpeta.
        if (path.posix.isAbsolute(copia) && copia.includes(':')) {
          throw new ErrorWolf('sandbox.carpeta_protegida', 'La ruta de datos lleva dos puntos.');
        }
        await rm(copia, { recursive: true, force: true });
        await copiarCarpeta(o.carpeta, copia);
      }
      const args = argumentosQemu({ ...plan.maquina, red: o.red === true, carpeta: copia });
      const registro = path.join(this.d.temporal, `${id}.log`);
      const p = await (this.d.lanzar ?? lanzarMaquina)(plan.qemu, args, registro);
      const pronto = await Promise.race([
        p.fin.then((codigo) => ({ codigo })),
        new Promise<null>((r) => setTimeout(() => r(null), this.d.esperaAperturaMs ?? 2500)),
      ]);
      if (pronto && pronto.codigo !== 0) {
        const texto = await readFile(registro, 'utf8').catch(() => '');
        const detalle = texto.trim().split('\n').pop()?.slice(0, 300) ?? '';
        throw new ErrorWolf('desechable.no_abrio', `QEMU no abrió: ${detalle}`, { detalle });
      }
      void p.fin.then(limpiar);
    } catch (e) {
      await limpiar();
      throw e;
    }
  }

  /** Vuelve a comprobar todos los pasos: la ventana pudo quedarse con un estado viejo. */
  private async prepararPlan(id: IdDesechable) {
    const [e, qemu, f] = await Promise.all([this.estado(), this.rutaQemu(), this.ficha(id)]);
    if (e.sistema === 'otro' || e.virtualizacion.estado !== 'ok' || e.memoria.estado !== 'ok') {
      throw noCumple();
    }
    if (!qemu || !f) throw noCumple();
    const imagen = path.join(this.dir(id), f.archivo);
    if ((await stat(imagen)).mtimeMs !== f.mtimeMs) {
      this.d.emitir({ id, fase: 'verificando', recibidos: f.bytes, total: f.bytes });
      if ((await huellaDe(imagen)) !== f.sha256) {
        await rm(path.join(this.dir(id), 'imagen.json'), { force: true });
        throw new ErrorWolf('catalogo.huella_no_coincide', 'La imagen cambió desde que se bajó.');
      }
    }
    let firmware: string | null = null;
    if (this.arq === 'arm64') {
      for (const r of FIRMWARE_ARM) {
        if (firmware === null && (await this.accesible(r))) firmware = r;
      }
      if (firmware === null) throw noCumple();
    }
    const total = this.d.memoriaBytes ?? totalmem();
    const nucleos = Math.floor((this.d.nucleos ?? cpus().length) / 2);
    return {
      qemu,
      maquina: {
        sistema: e.sistema,
        arquitectura: this.arq,
        imagen,
        nombre: `WolfCore Dev - ${id}`,
        memoriaMb: Math.min(4096, Math.floor(total / 2 / 1024 ** 2)),
        nucleos: Math.min(4, Math.max(1, nucleos)),
        firmware,
      },
    };
  }
}

const ocupada = (): ErrorWolf =>
  new ErrorWolf('desechable.ocupada', 'Esa máquina está abierta o descargándose.');
const noCumple = (): ErrorWolf =>
  new ErrorWolf('desechable.no_cumple', 'Falta algún paso antes de abrir la máquina.');

async function libreEn(carpeta: string): Promise<number> {
  await mkdir(carpeta, { recursive: true });
  const s = await statfs(carpeta);
  return s.bavail * s.bsize;
}

async function huellaDe(archivo: string): Promise<string> {
  const h = createHash('sha256');
  for await (const trozo of createReadStream(archivo, { highWaterMark: 1024 * 1024 })) {
    h.update(trozo as Buffer);
  }
  return h.digest('hex');
}

/** Copia solo archivos y carpetas de verdad (ningún enlace), con el tope del disco de QEMU. */
export async function copiarCarpeta(
  origen: string,
  destino: string,
  maximo = CARPETA_MAXIMA,
): Promise<void> {
  let total = 0;
  const recorrer = async (de: string, a: string): Promise<void> => {
    await mkdir(a, { recursive: true });
    for (const x of await readdir(de, { withFileTypes: true })) {
      const o = path.join(de, x.name);
      const d = path.join(a, x.name);
      if (x.isDirectory() && !OMITIDAS.has(x.name)) await recorrer(o, d);
      if (!x.isFile()) continue;
      total += await tamano(o);
      if (total > maximo) {
        throw new ErrorWolf('desechable.carpeta_grande', 'La carpeta no cabe en la máquina.', {
          maximo: Math.round(maximo / 1024 ** 2),
        });
      }
      await copyFile(o, d);
    }
  };
  await recorrer(origen, destino);
}

/** Suelta de WolfCore Dev: la máquina sigue abierta aunque se cierre la aplicación. */
export async function lanzarMaquina(
  cmd: string,
  args: string[],
  registro: string,
): Promise<ProcesoMaquina> {
  const fh = await open(registro, 'w');
  try {
    const p = spawn(cmd, args, {
      detached: true,
      stdio: ['ignore', fh.fd, fh.fd],
      cwd: homedir(),
    });
    const fin = new Promise<number | null>((r) => p.once('exit', (codigo) => r(codigo)));
    await new Promise<void>((resolve, reject) => {
      p.once('error', reject);
      p.once('spawn', resolve);
    });
    p.unref();
    return { fin };
  } finally {
    await fh.close();
  }
}
