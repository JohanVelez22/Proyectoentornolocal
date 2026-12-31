import { mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { ErrorWolf } from '../errores';
import path from 'node:path';
import type { Almacen } from '../almacen';
import type { Instalador } from '../catalogo/instalador';
import { compararVersiones } from '../servicios/nginx';
import type { Eventos, EventosNucleo } from '../eventos';
import { ErrorDetenidoAlIniciar, type Supervisor } from '../procesos/supervisor';
import type { Rutas } from '../rutas';
import { sitioPublicable } from '../sitios/confianza';
import { puedeExponerse } from '../sitios/exposicion';
import type { GestorSitios } from '../sitios/sitios';
import type { UrlBase } from '../sitios/urlbase';
import { SitioSchema, type Config, type EstadoTunel, type Sitio } from '../tipos';
import { nombreEjecutable, rutaDentroDe } from '../plataforma/sistema';
import type { Ejecutor, Lanzador, PlataformaCompleta } from '../plataforma/tipos';
import { enmascararSecretos } from '../patronesSecretos';
import { CloudflareNombre, detalleSeguro } from './cloudflareNombre';
import { CloudflareRapido } from './cloudflareRapido';
import { Expose } from './expose';
import { Ngrok } from './ngrok';
import { Tailscale } from './tailscale';
import { puertoLibreLocal, type VhostsAuxiliares } from '../nginx/auxiliares';
import {
  abreAlIniciar,
  alcanceDe,
  modoTailscaleDe,
  proveedorDeSitio,
  type IdProveedorTunel,
  type ProveedorTunel,
  type SecretosTunel,
  type TunelSitio,
} from './proveedor';

export interface DepsTuneles {
  supervisor: Pick<Supervisor, 'iniciar' | 'detener' | 'estado' | 'pid' | 'alSalir' | 'ids'> &
    Partial<Pick<Supervisor, 'sinAtar'>>;
  sitios: Pick<GestorSitios, 'listar'>;
  almacen: Pick<Almacen, 'leer'>;
  instalador: Pick<Instalador, 'instalados'> & Partial<Pick<Instalador, 'integridadEjecutable'>>;
  rutas: Rutas;
  urlBase: Pick<UrlBase, 'aplicar' | 'restaurar' | 'restaurarPorId'>;
  eventos: Eventos<EventosNucleo>;
  opts?: {
    esperaMs?: number;
    intervaloMs?: number;
    /** Esperas (ms) entre reintentos rápidos de «Abrir al iniciar» si el túnel se cae; su largo es el tope. */
    reintentosMs?: number[];
    /** Espera (ms) del reintento LENTO fijo tras agotar los rápidos; no se rinde hasta cerrar o apagar. */
    reintentoLentoMs?: number;
  };
  /** Para el túnel con nombre (cuenta y credenciales); sin ellos solo hay Cloudflare rápido. */
  plataforma?: Pick<PlataformaCompleta, 'restringirAlUsuario'> &
    Partial<
      Pick<
        PlataformaCompleta,
        | 'buscarEjecutable'
        | 'tailscale'
        | 'procesosDelUsuario'
        | 'inicioDeProceso'
        | 'inicioAnteriorA'
        | 'matarArbol'
      >
    >;
  ejecutor?: Ejecutor;
  /** El `php` CLI de la app (para ejecutar `expose.phar`); null si no hay PHP instalado. */
  phpCli?: () => Promise<string | null>;
  /** Vhosts propios de Nginx (sin ellos, Tailscale no está disponible). */
  vhostsAux?: VhostsAuxiliares;
  /** Un puerto libre de 127.0.0.1 (por defecto, el del sistema). */
  puertoLibre?: () => Promise<number>;
  /** Para `tunnel login` en streaming (URL de autorización en vivo y cancelar). */
  lanzar?: Lanzador;
  /** El almacén de secretos del proceso principal (puede fijarse después del arranque). */
  secretos?: () => SecretosTunel | null;
  /**
   * Al arrancar, busca y cierra los `cloudflared` huérfanos de una sesión anterior. Por defecto
   * `true` (la app); las pruebas lo apagan para no consultar los procesos reales del equipo.
   */
  barrerHuerfanos?: boolean;
  /** Reloj en milisegundos (para las pruebas); la hora de arranque de este núcleo sale de aquí. */
  ahora?: () => number;
  /** Guarda el proveedor elegido de un sitio (sin tocar nada más del sitio). */
  guardarTunel?: (sitioId: string, tunel: TunelSitio | null) => Promise<void>;
}

interface RegistroTunel {
  sitioId: string;
  url: string;
  pid: number;
}

const PREFIJO = 'tunel-';

/** Cómo se pidió abrir: `confirmado` solo si el usuario confirmó publicar (interfaz o MCP). */
export interface OpcionesAbrirTunel {
  confirmado?: boolean;
  /** Lo que se mostró al confirmar (MCP): proveedor y, con nombre, túnel y dominio público. */
  tunelConfirmado?: { proveedor: string; nombre?: string; dominio?: string; modo?: string };
}
const MSG_CERRADO = 'El túnel se cerró. Use Renovar.';
/**
 * Id del «sitio» de un túnel hacia un puerto cualquiera (Compartir, D52). Lleva un guion bajo, que
 * un dominio no tiene: no choca con ningún sitio. Con el prefijo `tunel-`, `restaurar()` detiene
 * como huérfano el proceso que una caída de la app deje vivo.
 */
const ID_EFIMERO = {
  compartir: 'compartir_efimero',
  /** El webhook de WhatsApp (API de Meta): puede estar abierto a la vez que Compartir. */
  whatsapp: 'whatsapp_webhook',
} as const;
export type UsoTunelPuerto = keyof typeof ID_EFIMERO;

/** Un túnel abierto con `abrirPuerto`. */
export interface TunelPuerto {
  url: string;
  cerrar(): Promise<void>;
}

const dormir = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function leerTexto(archivo: string): string {
  try {
    return readFileSync(archivo, 'utf8');
  } catch {
    return '';
  }
}

export class Tuneles {
  private readonly mapa = new Map<string, EstadoTunel>();
  private readonly cerrando = new Set<string>();
  private readonly abriendo = new Map<string, Promise<EstadoTunel>>();
  /** Se incrementa en cada cerrar() para invalidar aperturas en curso. */
  private readonly generacion = new Map<string, number>();
  /** Cierres en curso: un abrir() del mismo sitio espera a que terminen. */
  private readonly cierres = new Map<string, Promise<void>>();
  /** Se incrementa en cada lanzamiento para no matar el proceso de una apertura más nueva. */
  private readonly lanzamientos = new Map<string, number>();
  private readonly esperaMs: number;
  private readonly intervaloMs: number;
  /** Esperas del backoff de «Abrir al iniciar»; su número de elementos es el tope de reintentos. */
  private readonly reintentosMs: number[];
  private readonly reintentoLentoMs: number;
  /** Reintentos en curso de «Abrir al iniciar» por sitio (temporizador, cuántos van y si ya es lento). */
  private readonly reintentos = new Map<
    string,
    { intentos: number; timer: ReturnType<typeof setTimeout>; lento: boolean }
  >();
  /** La reapertura al iniciar en segundo plano (para esperarla en las pruebas). */
  private reapertura: Promise<void> | null = null;
  private readonly proveedores = new Map<IdProveedorTunel, ProveedorTunel>();
  /** Valores secretos de cada túnel abierto (solo en memoria): se tapan en logs y errores. */
  private readonly secretosVivos = new Map<string, string[]>();
  /** Cuenta y túneles de Cloudflare con nombre (solo si hay plataforma y ejecutor). */
  readonly cloudflareNombre: CloudflareNombre | null;

  /** Los túneles hacia un puerto (uno por uso a la vez). */
  private readonly efimeros = new Map<string, { cerrando: boolean; alCaer: () => void }>();

  private secretos: (() => SecretosTunel | null) | undefined;
  private phpCli: (() => Promise<string | null>) | undefined;
  private readonly expose: Expose | null = null;
  private readonly tailscale: Tailscale | null = null;

  /** Instante en que arrancó este núcleo: lo que ya corría antes es de otra sesión. */
  private readonly arranque: number;

  constructor(private readonly d: DepsTuneles) {
    this.arranque = (d.ahora ?? Date.now)();
    this.secretos = d.secretos;
    this.phpCli = d.phpCli;
    this.esperaMs = d.opts?.esperaMs ?? 30_000;
    this.intervaloMs = d.opts?.intervaloMs ?? 500;
    this.reintentosMs = d.opts?.reintentosMs ?? [2_000, 5_000, 15_000, 30_000, 60_000];
    this.reintentoLentoMs = d.opts?.reintentoLentoMs ?? 300_000;
    this.proveedores.set('cloudflare-rapido', new CloudflareRapido());
    this.cloudflareNombre =
      d.plataforma && d.ejecutor
        ? new CloudflareNombre({
            rutas: d.rutas,
            plataforma: d.plataforma,
            ejecutor: d.ejecutor,
            ...(d.lanzar ? { lanzar: d.lanzar } : {}),
            alAutorizacion: (url) => d.eventos.emit('tunel:autorizacion', { url }),
            ejecutable: () => this.rutaCloudflared(),
            antesDeLanzar: () => this.trasBarrido(),
            secretos: () => this.secretos?.() ?? null,
          })
        : null;
    if (this.cloudflareNombre) this.proveedores.set('cloudflare-nombre', this.cloudflareNombre);
    const plat = d.plataforma;
    if (plat?.buscarEjecutable) {
      const comun = {
        rutas: d.rutas,
        plataforma: {
          restringirAlUsuario: plat.restringirAlUsuario,
          buscarEjecutable: plat.buscarEjecutable.bind(plat),
        },
        secretos: () => this.secretos?.() ?? null,
      };
      this.proveedores.set(
        'ngrok',
        new Ngrok({ ...comun, instalado: () => this.rutaNgrokInstalado() }),
      );
      this.expose = new Expose({ ...comun, phpCli: async () => (await this.phpCli?.()) ?? null });
      this.proveedores.set('expose', this.expose);
    }
    if (plat?.tailscale && d.ejecutor && d.vhostsAux) {
      this.tailscale = new Tailscale({
        plataforma: { tailscale: plat.tailscale.bind(plat) },
        ejecutor: d.ejecutor,
        vhosts: d.vhostsAux,
        puertoLibre: d.puertoLibre ?? puertoLibreLocal,
      });
      this.proveedores.set('tailscale', this.tailscale);
    }
    d.supervisor.alSalir((id) => {
      const clave = Object.values(ID_EFIMERO).find((x) => id === PREFIJO + x);
      if (clave) {
        const e = this.efimeros.get(clave);
        if (e && !e.cerrando) {
          this.efimeros.delete(clave);
          void this.limpiarProveedores(clave);
          e.alCaer();
        }
        return;
      }
      void this.alSalirProceso(id);
    });
  }

  /** El proceso principal entrega su almacén de secretos cuando lo tiene (nunca va al renderer). */
  fijarSecretos(fn: () => SecretosTunel | null): void {
    this.secretos = fn;
  }

  /** El proceso principal entrega cómo ejecutar el PHP de la app (para `expose.phar`). */
  fijarPhp(fn: () => Promise<string | null>): void {
    this.phpCli = fn;
  }

  estados(): EstadoTunel[] {
    return [...this.mapa.values()].map((e) => ({ ...e }));
  }

  /**
   * Abre el túnel de un sitio. Solo se publica con `confirmado` (el usuario lo confirmó en la
   * ventana): si no, `tuneles.confirmacion_requerida`.
   */
  abrir(sitioId: string, o: OpcionesAbrirTunel = {}): Promise<EstadoTunel> {
    const cierre = this.cierres.get(sitioId);
    if (cierre) return cierre.then(() => this.abrir(sitioId, o));
    const actual = this.mapa.get(sitioId);
    if (actual && actual.estado === 'activo') {
      // Un túnel ya vivo no exime del bloqueo: si el sitio pasó a tener datos de clientes, se
      // rechaza aquí también (no se puede «reusar» un túnel activo para colarlo).
      return this.buscar(sitioId).then((s) => {
        if (s && !puedeExponerse(s)) {
          throw new ErrorWolf(
            'tuneles.datos_reales',
            `${s.dominio}: tiene datos de clientes; desactive «datos reales» en su tarjeta para poder exponerlo.`,
            { dominio: s.dominio },
          );
        }
        return { ...actual };
      });
    }
    const enCurso = this.abriendo.get(sitioId);
    if (enCurso) return enCurso;
    const p: Promise<EstadoTunel> = this.abrirInterno(sitioId, o).finally(() => {
      if (this.abriendo.get(sitioId) === p) this.abriendo.delete(sitioId);
    });
    this.abriendo.set(sitioId, p);
    return p;
  }

  /**
   * Abre un túnel hacia `127.0.0.1:puerto` que no es de ningún sitio (Compartir, D52), con
   * Cloudflare rápido o ngrok. No toca sitios, `.env` ni el estado de los túneles de sitios. La
   * confirmación de exposición la exige `Compartir` antes de llamar aquí. `alCaer` se llama si el
   * proceso muere por su cuenta; `cerrar()` lo detiene y borra lo temporal (idempotente).
   */
  async abrirPuerto(
    puerto: number,
    idProveedor: 'cloudflare-rapido' | 'ngrok',
    alCaer: () => void,
    senal?: AbortSignal,
    uso: UsoTunelPuerto = 'compartir',
  ): Promise<TunelPuerto> {
    const clave = ID_EFIMERO[uso];
    if (senal?.aborted) throw new ErrorWolf('compartir.tunel_cerrado', 'El túnel se cerró.');
    if (!Number.isInteger(puerto) || puerto < 1 || puerto > 65535) {
      throw new ErrorWolf('compartir.fallo', 'Puerto no válido.');
    }
    if (this.efimeros.has(clave))
      throw new ErrorWolf('compartir.ocupado', 'Ya hay algo compartido.');
    await this.trasBarrido();
    if (senal?.aborted) throw new ErrorWolf('compartir.tunel_cerrado', 'El túnel se cerró.');
    if (this.efimeros.has(clave))
      throw new ErrorWolf('compartir.ocupado', 'Ya hay algo compartido.');
    const proveedor = this.proveedores.get(idProveedor);
    if (!proveedor) {
      throw new ErrorWolf(
        'tuneles.proveedor_no_disponible',
        `El proveedor de túnel ${idProveedor} no está disponible.`,
        { proveedor: idProveedor },
      );
    }
    const sitio = SitioSchema.parse({
      id: clave,
      nombre: 'Compartir',
      dominio: '127.0.0.1',
      carpeta: '.',
      tipo: 'estatico',
    });
    const disp = await proveedor.disponible(sitio);
    if (!disp.ok) {
      throw new ErrorWolf(
        (disp.codigo ?? 'tuneles.proveedor_no_disponible') as 'tuneles.proveedor_no_disponible',
        `El túnel (${idProveedor}) no está disponible: ${disp.codigo ?? 'sin motivo'}.`,
        { proveedor: idProveedor, ...disp.datos },
      );
    }
    const cloudflared = proveedor.sinCloudflared ? '' : await this.rutaCloudflared();
    const id = PREFIJO + clave;
    const logCloudflared = this.d.rutas.logs('tuneles', `${id}.log`);
    const logSalida = this.d.rutas.logs('tuneles', `${id}.salida.log`);
    mkdirSync(path.dirname(logCloudflared), { recursive: true });
    rmSync(logCloudflared, { force: true });
    rmSync(logSalida, { force: true });
    if (this.efimeros.has(clave))
      throw new ErrorWolf('compartir.ocupado', 'Ya hay algo compartido.');
    const estado = { cerrando: false, alCaer };
    this.efimeros.set(clave, estado);
    const detener = async (): Promise<void> => {
      estado.cerrando = true;
      try {
        await this.d.supervisor.detener(id);
      } finally {
        if (this.efimeros.get(clave) === estado) this.efimeros.delete(clave);
        await this.limpiarProveedores(clave);
      }
    };
    // Cancelar mientras se abre: detiene el proceso por su id y corta la espera de la URL.
    senal?.addEventListener('abort', () => void detener().catch(() => undefined), { once: true });
    try {
      const l = await proveedor.abrir(sitio, { cloudflared, puertoNginx: puerto, logCloudflared });
      if (l.secretos?.length) this.secretosVivos.set(clave, l.secretos);
      await this.d.supervisor.iniciar({
        id,
        comando: l.comando,
        args: l.args,
        ...(l.env ? { env: l.env } : {}),
        ...(l.envSecreto ? { envSecreto: l.envSecreto } : {}),
        quitarEntorno: l.quitarEntorno ?? ['TUNNEL_'],
        moriConApp: true,
        ...(l.cwd ? { cwd: l.cwd } : {}),
        log: logSalida,
        reiniciar: false,
      });
      const limite = Date.now() + this.esperaMs;
      for (;;) {
        // Se cerró (o cayó) mientras esperaba la URL.
        if (this.efimeros.get(clave) !== estado || senal?.aborted) {
          throw new ErrorWolf('compartir.tunel_cerrado', 'El túnel se cerró.');
        }
        const texto = [leerTexto(logCloudflared), leerTexto(logSalida)].join('\n');
        const url = proveedor.url(sitio, texto);
        if (url) {
          await proveedor.listo?.(sitio).catch(() => undefined);
          return { url, cerrar: detener };
        }
        const problema = proveedor.problema?.(sitio, texto);
        if (problema) {
          throw new ErrorWolf(
            problema.codigo as 'tuneles.ngrok_desactualizado',
            'El túnel no se pudo abrir.',
            {
              ...problema.datos,
            },
          );
        }
        if (Date.now() >= limite) {
          const segundos = Math.round(this.esperaMs / 1000);
          throw new ErrorWolf(
            'compartir.tunel_sin_url',
            `No apareció la URL del túnel en ${segundos} s.`,
            {
              segundos,
            },
          );
        }
        await dormir(this.intervaloMs);
      }
    } catch (e) {
      const mensaje = this.sinSecretos(clave, e instanceof Error ? e.message : String(e));
      await detener().catch((x: unknown) => {
        console.error('No se pudo cerrar el túnel de Compartir:', x);
      });
      // El error que sube (IPC) tampoco lleva secretos del túnel.
      throw e instanceof ErrorWolf ? e : new Error(mensaje);
    }
  }

  cerrar(sitioId: string): Promise<void> {
    // Cerrar a propósito cancela cualquier reintento de «Abrir al iniciar» pendiente.
    this.cancelarReintento(sitioId);
    this.generacion.set(sitioId, this.gen(sitioId) + 1);
    this.abriendo.delete(sitioId);
    const previo = this.cierres.get(sitioId) ?? Promise.resolve();
    const p: Promise<void> = previo
      .catch(() => undefined)
      .then(() => this.cerrarInterno(sitioId))
      .finally(() => {
        if (this.cierres.get(sitioId) === p) this.cierres.delete(sitioId);
      });
    this.cierres.set(sitioId, p);
    return p;
  }

  private gen(sitioId: string): number {
    return this.generacion.get(sitioId) ?? 0;
  }

  private async cerrarInterno(sitioId: string): Promise<void> {
    const id = PREFIJO + sitioId;
    this.cerrando.add(sitioId);
    try {
      await this.d.supervisor.detener(id);
      const sitio = await this.buscar(sitioId);
      if (sitio) await this.restaurarUrlBase(sitio);
      await this.limpiarProveedores(sitioId);
      this.mapa.delete(sitioId);
      this.quitarRegistro(sitioId);
      this.d.eventos.emit('tunel:estado', { sitioId, estado: 'apagado', url: null });
    } finally {
      this.cerrando.delete(sitioId);
    }
  }

  async renovar(sitioId: string, o: OpcionesAbrirTunel = {}): Promise<EstadoTunel> {
    // Se comprueba antes de cerrar: sin confirmación no se toca el túnel que hay.
    const sitio = await this.buscar(sitioId);
    if (sitio) this.exigirConfirmacion(sitio, o);
    await this.cerrar(sitioId);
    return this.abrir(sitioId, o);
  }

  /** Recupera los túneles que siguen vivos tras reiniciar la app (llamar tras supervisor.readoptar). */
  async restaurar(): Promise<void> {
    // Lo que una caída dejó a medias (inicio temporal del login, `crear-*.json`).
    await this.cloudflareNombre?.barrerTemporales();
    const registros = this.leerRegistros();
    // Archivos de Expose con token de un sitio sin túnel vivo: se borran.
    await this.expose?.barrerTemporales(new Set(registros.map((r) => r.sitioId)));
    // Servers de Nginx de túneles que no siguen vivos (los de otras funciones no se tocan).
    await this.tailscale?.barrerTemporales(new Set(registros.map((r) => r.sitioId)));
    const vivos: RegistroTunel[] = [];
    const muertos: RegistroTunel[] = [];
    for (const r of registros) {
      const id = PREFIJO + r.sitioId;
      if (this.d.supervisor.estado(id) !== 'apagado' && this.d.supervisor.pid(id) === r.pid) {
        // Un sitio que dejó de ser publicable (se quitó «Confío» con la app cerrada) no se readopta.
        const sitio = await this.buscar(r.sitioId);
        if (sitio && !sitioPublicable(sitio)) {
          this.cerrando.add(r.sitioId);
          try {
            await this.d.supervisor.detener(id);
          } catch (e) {
            console.error('No se pudo detener el túnel de un sitio no publicable:', e);
          } finally {
            this.cerrando.delete(r.sitioId);
          }
          muertos.push(r);
          continue;
        }
        vivos.push(r);
        this.fijar({ sitioId: r.sitioId, estado: 'activo', url: r.url });
      } else {
        muertos.push(r);
      }
    }
    // cloudflared readoptado sin registro vigente: nadie lo controla, se detiene.
    const vigentes = new Set(vivos.map((v) => PREFIJO + v.sitioId));
    for (const id of this.d.supervisor.ids()) {
      if (!id.startsWith(PREFIJO) || vigentes.has(id)) continue;
      const sitioId = id.slice(PREFIJO.length);
      this.cerrando.add(sitioId);
      try {
        await this.d.supervisor.detener(id);
      } catch (e) {
        console.error('No se pudo detener el túnel huérfano:', e);
      } finally {
        this.cerrando.delete(sitioId);
      }
    }
    for (const r of muertos) {
      const sitio = await this.buscar(r.sitioId);
      if (sitio) await this.restaurarUrlBase(sitio);
      await this.limpiarProveedores(r.sitioId);
    }
    this.escribirRegistros(vivos);
    await this.barrerHuerfanos(new Set(vivos.map((v) => v.sitioId)));
    // Reabre al iniciar los túneles de dominio propio marcados que no quedaron vivos. En segundo
    // plano: el arranque no espera a que aparezca cada URL (cada abrir() respeta el barrido).
    this.reapertura = this.reabrirLosDeIniciar(new Set(vivos.map((v) => v.sitioId)));
    // Diferido y sin esperar: listar los procesos del equipo no debe retrasar el arranque.
    if (this.d.barrerHuerfanos !== false) this.barrido = this.cerrarCloudflaredHuerfanos();
  }

  /** Espera a que termine la reapertura de «Abrir al iniciar» lanzada por `restaurar` (pruebas). */
  async esperarReapertura(): Promise<void> {
    await this.reapertura;
  }

  /**
   * Reabre los túneles de dominio propio con «Abrir al iniciar» que no quedaron vivos. Reaplica
   * SIEMPRE los guardas duros (datos reales / sitio no publicable): Diamantes y Dollar nunca salen,
   * y un sitio que dejó de ser publicable no se reabre. Un fallo de uno no detiene a los demás.
   */
  private async reabrirLosDeIniciar(vivos: Set<string>): Promise<void> {
    let sitios: Sitio[];
    try {
      sitios = await this.d.sitios.listar();
    } catch {
      return;
    }
    for (const s of sitios) {
      if (!abreAlIniciar(s) || vivos.has(s.id)) continue;
      if (!sitioPublicable(s) || !puedeExponerse(s)) continue;
      try {
        await this.abrir(s.id, this.confirmacionDe(s));
        this.registrarReapertura(s);
      } catch (e) {
        console.error(
          `No se pudo abrir al iniciar el túnel de ${s.id}:`,
          this.sinSecretos(s.id, e instanceof Error ? e.message : String(e)),
        );
      }
    }
  }

  /**
   * Deja constancia de una reapertura automática de «Abrir al iniciar»: fecha y dominio público,
   * NUNCA la credencial ni ningún secreto (el dominio del túnel es público por definición).
   */
  private registrarReapertura(s: Sitio): void {
    console.info(
      `[abrir-al-iniciar] ${new Date().toISOString()} túnel reabierto: ${s.dominio} → ${s.tunel?.dominio ?? ''}`,
    );
  }

  /** El consentimiento ya dado (el interruptor «Abrir al iniciar») traducido a opciones de abrir. */
  private confirmacionDe(s: Sitio): OpcionesAbrirTunel {
    return {
      confirmado: true,
      tunelConfirmado: {
        proveedor: 'cloudflare-nombre',
        nombre: s.tunel?.nombre,
        dominio: s.tunel?.dominio,
      },
    };
  }

  private barrido: Promise<void> | null = null;

  /** Espera al barrido de huérfanos lanzado por `restaurar` (para las pruebas). */
  async esperarBarrido(): Promise<void> {
    await this.barrido;
  }

  /**
   * Antes de abrir un túnel (o el `login`) se deja terminar el barrido en curso, con un límite por
   * si el listado de procesos no responde; un fallo del barrido no impide abrir.
   */
  private async trasBarrido(): Promise<void> {
    const b = this.barrido;
    if (!b) return;
    let temporizador: NodeJS.Timeout | undefined;
    try {
      await Promise.race([
        b.catch(() => undefined),
        new Promise<void>((r) => {
          temporizador = setTimeout(r, 15_000);
          temporizador.unref?.();
        }),
      ]);
    } finally {
      if (temporizador) clearTimeout(temporizador);
    }
  }

  /**
   * Si la app murió de golpe, sus `cloudflared` (Compartir y túneles de sitio) siguen vivos con el
   * túnel público abierto. Al arrancar se cierran, por PID, los que ya no controla el supervisor.
   * Solo si la ruta completa del ejecutable es `bin/cloudflared/**` de ESTA carpeta de datos, el
   * proceso empezó ANTES de arrancar este núcleo (uno posterior es de esta sesión, p. ej. un túnel
   * o un `login` recién lanzado) y la hora de creación sigue siendo la que se listó (un PID
   * reutilizado no coincide). Los PIDs del supervisor se vuelven a leer justo antes de cerrar. Sin
   * poder comprobar la hora de inicio no se cierra nada. Nunca por nombre de imagen ni fuera de la
   * carpeta de datos.
   */
  private async cerrarCloudflaredHuerfanos(): Promise<void> {
    const p = this.d.plataforma;
    if (!p?.procesosDelUsuario || !p.matarArbol || !p.inicioDeProceso || !p.inicioAnteriorA) return;
    const propios = (): Set<number> => {
      const s = new Set<number>();
      for (const id of this.d.supervisor.ids()) {
        const pid = this.d.supervisor.pid(id);
        if (pid !== null) s.add(pid);
      }
      return s;
    };
    try {
      const raiz = path.join(this.d.rutas.base, 'bin', 'cloudflared');
      const nombre = nombreEjecutable('cloudflared').toLowerCase();
      for (const proc of await p.procesosDelUsuario()) {
        if (proc.ruta === null || proc.inicio === null) continue;
        if (proc.servicio === true || proc.elevado === true) continue;
        if (path.basename(proc.ruta).toLowerCase() !== nombre) continue;
        if (!rutaDentroDe(raiz, proc.ruta)) continue;
        if (!p.inicioAnteriorA(proc.inicio, this.arranque)) continue;
        try {
          // Se vuelve a mirar la hora de creación y el supervisor justo antes de cerrar.
          if ((await p.inicioDeProceso(proc.pid)) !== proc.inicio) continue;
          if (propios().has(proc.pid)) continue;
          await p.matarArbol(proc.pid);
          console.warn(
            `Se cerró un cloudflared huérfano (PID ${proc.pid}, ${proc.ruta}): lo dejó una sesión que terminó sin cierre ordenado.`,
          );
        } catch (e) {
          console.error(`No se pudo cerrar el cloudflared huérfano (PID ${proc.pid}):`, e);
        }
      }
    } catch (e) {
      console.error('No se pudieron buscar cloudflared huérfanos:', e);
    }
  }

  /**
   * Cierra todos los túneles (al apagar o con "Detener todo"): primero devuelve los .env
   * —lo más importante si el cierre se corta— y luego cierra los procesos en paralelo.
   * Devuelve los errores (no lanza).
   */
  async cerrarTodos(): Promise<unknown[]> {
    const ids = [...new Set([...this.estados().map((t) => t.sitioId), ...this.abriendo.keys()])];
    await Promise.allSettled(
      ids.map(async (id) => {
        const sitio = await this.buscar(id);
        if (sitio) await this.restaurarUrlBase(sitio);
        else await this.d.urlBase.restaurarPorId(id);
      }),
    );
    const r = await Promise.allSettled(ids.map((id) => this.cerrar(id)));
    return r.filter((x) => x.status === 'rejected').map((x) => x.reason);
  }

  /** Restaura todo run/urlbase-<id>.json cuyo sitio no tiene un túnel vivo. */
  private async barrerHuerfanos(vivos: Set<string>): Promise<void> {
    let archivos: string[] = [];
    try {
      archivos = readdirSync(path.join(this.d.rutas.base, 'run'));
    } catch {
      return;
    }
    for (const f of archivos) {
      const m = /^urlbase-(.+)\.json$/.exec(f);
      if (!m || vivos.has(m[1]!)) continue;
      const sitio = await this.buscar(m[1]!);
      if (sitio) {
        await this.restaurarUrlBase(sitio);
      } else {
        try {
          await this.d.urlBase.restaurarPorId(m[1]!);
        } catch (e) {
          console.error('No se pudo restaurar la URL base huérfana:', e);
        }
      }
    }
  }

  /**
   * Toda apertura de túnel expone el sitio en internet: exige `confirmado === true` (el usuario lo
   * confirmó en la ventana, por la interfaz o por el MCP), con datos reales o sin ellos. Si la
   * confirmación fue sobre un proveedor concreto (`tunelConfirmado`) y el sitio ya no lo usa, no
   * se abre (lo confirmado no es lo que se publicaría).
   */
  private exigirConfirmacion(sitio: Sitio, o: OpcionesAbrirTunel): void {
    // Bloqueo DURO antes de todo: un sitio con datos de clientes nunca sale a internet, ni con
    // confirmación. La única salida es que la persona desactive «datos reales» ella misma.
    if (!puedeExponerse(sitio)) {
      throw new ErrorWolf(
        'tuneles.datos_reales',
        `${sitio.dominio}: tiene datos de clientes; desactive «datos reales» en su tarjeta para poder exponerlo.`,
        { dominio: sitio.dominio },
      );
    }
    // Antes que la confirmación: lo que no es de confianza no se publica ni con permiso.
    if (!sitioPublicable(sitio)) {
      throw new ErrorWolf(
        'tuneles.sitio_no_confiable',
        `${sitio.dominio}: no es de confianza (use «Confiar en este proyecto» en su tarjeta) y no se publica.`,
        { dominio: sitio.dominio },
      );
    }
    if (o.confirmado !== true) {
      // Tailscale Serve no publica en internet: su aviso no lo dice.
      if (alcanceDe(sitio.tunel) === 'tailnet') {
        throw new ErrorWolf(
          'tuneles.confirmacion_requerida_tailnet',
          `${sitio.dominio}: compartirlo con su tailnet exige confirmarlo en la ventana de WolfCore Dev.`,
          { dominio: sitio.dominio },
        );
      }
      throw new ErrorWolf(
        'tuneles.confirmacion_requerida',
        `${sitio.dominio}: publicarlo en internet exige confirmarlo en la ventana de WolfCore Dev.`,
        { dominio: sitio.dominio },
      );
    }
    const c = o.tunelConfirmado;
    if (
      c &&
      (c.proveedor !== proveedorDeSitio(sitio) ||
        (c.nombre ?? null) !== (sitio.tunel?.nombre ?? null) ||
        (c.dominio ?? null) !== (sitio.tunel?.dominio ?? null) ||
        // Tailscale: Serve (solo la tailnet) y Funnel (internet) no son lo mismo.
        (c.proveedor === 'tailscale' && (c.modo ?? 'serve') !== modoTailscaleDe(sitio.tunel)))
    ) {
      throw new ErrorWolf(
        'tuneles.confirmacion_obsoleta',
        `El túnel de ${sitio.dominio} cambió desde que se confirmó: confirme de nuevo.`,
        { dominio: sitio.dominio },
      );
    }
  }

  private async abrirInterno(sitioId: string, o: OpcionesAbrirTunel): Promise<EstadoTunel> {
    await this.trasBarrido();
    const gen = this.generacion.get(sitioId) ?? 0;
    const sitio = await this.buscar(sitioId);
    if (!sitio) throw new ErrorWolf('tuneles.sitio_no_encontrado', 'Sitio no encontrado');
    // Primero la confirmación (con cualquier proveedor): sin ella no se toca nada.
    this.exigirConfirmacion(sitio, o);
    const idProveedor = proveedorDeSitio(sitio);
    const proveedor = this.proveedores.get(idProveedor);
    if (!proveedor) {
      throw new ErrorWolf(
        'tuneles.proveedor_no_disponible',
        `El proveedor de túnel ${idProveedor} no está disponible.`,
        { proveedor: idProveedor },
      );
    }
    const disp = await proveedor.disponible(sitio);
    if (!disp.ok) {
      throw new ErrorWolf(
        (disp.codigo ?? 'tuneles.proveedor_no_disponible') as 'tuneles.proveedor_no_disponible',
        `El túnel (${idProveedor}) no está disponible: ${disp.codigo ?? 'sin motivo'}.`,
        { proveedor: idProveedor, ...disp.datos },
      );
    }
    // Solo los proveedores de Cloudflare necesitan cloudflared instalado.
    const cloudflared = proveedor.sinCloudflared ? '' : await this.rutaCloudflared();
    const puerto = (await this.d.almacen.leer()).servicios.nginx.puerto;

    const id = PREFIJO + sitioId;
    const logCloudflared = this.d.rutas.logs('tuneles', `${id}.log`);
    const logSalida = this.d.rutas.logs('tuneles', `${id}.salida.log`);
    if (this.gen(sitioId) !== gen) return this.apagado(sitioId);
    this.fijar({ sitioId, estado: 'iniciando', url: null });
    try {
      // Evita leer una URL de una ejecución anterior.
      mkdirSync(path.dirname(logCloudflared), { recursive: true });
      rmSync(logCloudflared, { force: true });
      rmSync(logSalida, { force: true });
    } catch (e) {
      return this.fijar({
        sitioId,
        estado: 'error',
        url: null,
        mensaje: `No se pudo limpiar el log anterior del túnel: ${e instanceof Error ? e.message : String(e)}`,
      });
    }
    const token = (this.lanzamientos.get(sitioId) ?? 0) + 1;
    this.lanzamientos.set(sitioId, token);
    try {
      const l = await proveedor.abrir(sitio, { cloudflared, puertoNginx: puerto, logCloudflared });
      if (l.secretos?.length) this.secretosVivos.set(sitioId, l.secretos);
      await this.d.supervisor.iniciar({
        id,
        comando: l.comando,
        args: l.args,
        ...(l.env ? { env: l.env } : {}),
        ...(l.envSecreto ? { envSecreto: l.envSecreto } : {}),
        // Un TUNNEL_TOKEN, NGROK_AUTHTOKEN, TS_AUTHKEY… del usuario no debe pisar lo nuestro.
        quitarEntorno: l.quitarEntorno ?? ['TUNNEL_'],
        moriConApp: true,
        ...(l.cwd ? { cwd: l.cwd } : {}),
        log: logSalida,
        reiniciar: false,
      });
    } catch (e) {
      const mensaje = this.sinSecretos(sitioId, e instanceof Error ? e.message : String(e));
      await this.limpiarProveedores(sitioId);
      // Cerrado a propósito mientras arrancaba: no es un error.
      if (e instanceof ErrorDetenidoAlIniciar || this.gen(sitioId) !== gen) {
        return this.apagado(sitioId);
      }
      this.fijar({ sitioId, estado: 'error', url: null, mensaje });
      // El error que sube (IPC, MCP) tampoco lleva secretos del túnel.
      throw e instanceof ErrorWolf ? e : new Error(mensaje);
    }

    if (this.gen(sitioId) !== gen) {
      // Se cerró mientras se lanzaba: este proceso quedaría huérfano. Solo se detiene si
      // ninguna apertura más nueva lanzó otro proceso para el mismo túnel.
      if (this.lanzamientos.get(sitioId) === token) {
        this.cerrando.add(sitioId);
        try {
          await this.d.supervisor.detener(id);
        } catch (e) {
          console.error('No se pudo detener el túnel abandonado:', e);
        } finally {
          this.cerrando.delete(sitioId);
        }
      }
      return this.apagado(sitioId);
    }
    const limite = Date.now() + this.esperaMs;
    for (;;) {
      if (this.gen(sitioId) !== gen) return this.apagado(sitioId);
      const url = proveedor.url(sitio, leerTexto(logCloudflared) + '\n' + leerTexto(logSalida));
      if (url) return this.alEncontrarUrl(sitio, url, gen, proveedor);
      // El programa ya explicó qué falla (Funnel sin habilitar, ngrok viejo): no se espera el plazo.
      const problema = proveedor.problema?.(
        sitio,
        leerTexto(logCloudflared) + ' ' + leerTexto(logSalida),
      );
      if (problema) {
        this.cerrando.add(sitioId);
        try {
          await this.d.supervisor.detener(id);
        } catch (e) {
          console.error('No se pudo cerrar el túnel con problema:', e);
        } finally {
          this.cerrando.delete(sitioId);
        }
        await this.limpiarProveedores(sitioId);
        if (sitio.urlBaseVar) await this.restaurarUrlBase(sitio);
        const mensaje = `El túnel (${idProveedor}) no se pudo abrir: ${problema.codigo}.`;
        this.fijar({ sitioId, estado: 'error', url: null, mensaje });
        throw new ErrorWolf(problema.codigo as 'tuneles.ngrok_desactualizado', mensaje, {
          ...problema.datos,
        });
      }
      if (this.gen(sitioId) !== gen) return this.apagado(sitioId);
      const actual = this.mapa.get(sitioId);
      if (!actual || actual.estado !== 'iniciando')
        return actual ? { ...actual } : this.apagado(sitioId);
      if (Date.now() >= limite) break;
      await dormir(this.intervaloMs);
    }

    this.cerrando.add(sitioId);
    try {
      await this.d.supervisor.detener(id);
    } catch (e) {
      console.error('No se pudo cerrar el túnel sin URL:', e);
    } finally {
      this.cerrando.delete(sitioId);
    }
    await this.limpiarProveedores(sitioId);
    const seg = Math.round(this.esperaMs / 1000);
    return this.fijar({
      sitioId,
      estado: 'error',
      url: null,
      mensaje: `No apareció la URL del túnel en ${seg} s. Revise el log del túnel y que Nginx esté encendido.`,
    });
  }

  private async alEncontrarUrl(
    sitio: Sitio,
    url: string,
    gen: number,
    proveedor: ProveedorTunel,
  ): Promise<EstadoTunel> {
    if (this.gen(sitio.id) !== gen) return this.apagado(sitio.id);
    // Lo que solo hacía falta para arrancar (el archivo con el token de Expose) se borra ya.
    await proveedor.listo?.(sitio).catch((e: unknown) => {
      console.error('No se pudo limpiar lo temporal del túnel:', e);
    });
    const sitioId = sitio.id;
    const pid = this.d.supervisor.pid(PREFIJO + sitioId);
    if (pid !== null) this.agregarRegistro({ sitioId, url, pid });
    let mensaje: string | undefined;
    if (this.mapa.get(sitioId)?.estado !== 'iniciando') return this.estadoActual(sitioId);
    if (sitio.urlBaseVar) {
      try {
        mensaje = (await this.d.urlBase.aplicar(sitio, `${url}/`)) ?? undefined;
      } catch (e) {
        mensaje = `No se pudo cambiar la URL base: ${e instanceof Error ? e.message : String(e)}`;
      }
    }
    // Si el proceso murió o se cerró durante la aplicación, no se pisa ese estado.
    const vigente = this.gen(sitioId) === gen;
    if (!vigente || this.mapa.get(sitioId)?.estado !== 'iniciando') {
      // Se cerró o murió mientras se aplicaba: se garantiza que el .env vuelva,
      // salvo que una apertura más nueva ya sea la dueña del túnel.
      const e = this.mapa.get(sitioId)?.estado;
      const hayNueva = !vigente && (e === 'iniciando' || e === 'activo');
      if (sitio.urlBaseVar && !hayNueva) await this.restaurarUrlBase(sitio);
      return this.estadoActual(sitioId);
    }
    return this.fijar({ sitioId, estado: 'activo', url, ...(mensaje ? { mensaje } : {}) });
  }

  private async alSalirProceso(id: string): Promise<void> {
    if (!id.startsWith(PREFIJO)) return;
    const sitioId = id.slice(PREFIJO.length);
    if (this.cerrando.has(sitioId)) return;
    const actual = this.mapa.get(sitioId);
    if (!actual || actual.estado === 'apagado' || actual.estado === 'error') return;
    this.fijar({ sitioId, estado: 'error', url: actual.url, mensaje: MSG_CERRADO });
    const sitio = await this.buscar(sitioId);
    if (sitio) await this.restaurarUrlBase(sitio);
    await this.limpiarProveedores(sitioId);
    this.quitarRegistro(sitioId);
    // «Abrir al iniciar»: un túnel de dominio propio que se cae solo se reintenta con tope y backoff.
    if (sitio && abreAlIniciar(sitio) && sitioPublicable(sitio) && puedeExponerse(sitio)) {
      this.programarReintento(sitioId);
    }
  }

  /** Cancela el reintento de «Abrir al iniciar» pendiente de un sitio (al cerrar o al apagar el ajuste). */
  private cancelarReintento(sitioId: string): void {
    const r = this.reintentos.get(sitioId);
    if (r) {
      clearTimeout(r.timer);
      this.reintentos.delete(sitioId);
    }
    // Quita el aviso de «reintentando» si lo había (el túnel ya no se va a reabrir solo).
    const a = this.mapa.get(sitioId);
    if (a?.reintentando) this.fijar({ ...a, reintentando: undefined });
  }

  /**
   * Programa el siguiente reintento. Primero con backoff rápido (`reintentosMs`); agotados esos, pasa
   * a un reintento LENTO fijo (`reintentoLentoMs`) que NO se rinde mientras «Abrir al iniciar» siga
   * activo: nada se queda caído para siempre. Se corta al cerrar o al apagar el ajuste.
   */
  private programarReintento(sitioId: string): void {
    const previo = this.reintentos.get(sitioId);
    const intentos = previo?.intentos ?? 0;
    if (previo) clearTimeout(previo.timer);
    const lento = intentos >= this.reintentosMs.length;
    const espera = lento ? this.reintentoLentoMs : this.reintentosMs[intentos]!;
    const timer = setTimeout(() => {
      void this.reintentarAbrir(sitioId);
    }, espera);
    // No debe mantener vivo el proceso de Node por sí mismo.
    if (typeof (timer as { unref?: () => void }).unref === 'function') {
      (timer as { unref: () => void }).unref();
    }
    // En modo lento el contador deja de crecer: se queda en lento indefinidamente.
    this.reintentos.set(sitioId, { intentos: lento ? intentos : intentos + 1, timer, lento });
    this.marcarReintentando(sitioId, lento ? 'lento' : 'rapido');
  }

  /** Pone en el estado la señal de que se está reintentando (solo si sigue en error; la UI la traduce). */
  private marcarReintentando(sitioId: string, modo: 'rapido' | 'lento'): void {
    const a = this.mapa.get(sitioId);
    if (!a || a.estado !== 'error') return;
    this.fijar({ ...a, reintentando: modo });
  }

  /**
   * «Reintentar ahora» (botón de la fila del túnel / Dominios): reinicia el backoff e intenta reabrir
   * de inmediato. Reaplica los guardas duros como cualquier reapertura automática.
   */
  async reintentarAhora(sitioId: string): Promise<EstadoTunel> {
    this.cancelarReintento(sitioId);
    await this.reintentarAbrir(sitioId);
    return this.estadoActual(sitioId);
  }

  /** Reintenta abrir un túnel de «Abrir al iniciar»; al lograrlo reinicia el contador del backoff. */
  private async reintentarAbrir(sitioId: string): Promise<void> {
    const sitio = await this.buscar(sitioId);
    if (!sitio || !abreAlIniciar(sitio) || !sitioPublicable(sitio) || !puedeExponerse(sitio)) {
      this.reintentos.delete(sitioId);
      return;
    }
    if (this.mapa.get(sitioId)?.estado === 'activo') {
      this.reintentos.delete(sitioId);
      return;
    }
    try {
      const estado = await this.abrir(sitioId, this.confirmacionDe(sitio));
      if (estado.estado === 'activo') {
        this.reintentos.delete(sitioId);
        this.registrarReapertura(sitio);
      } else this.programarReintento(sitioId);
    } catch (e) {
      console.error(
        `Reintento de «Abrir al iniciar» de ${sitioId} falló:`,
        this.sinSecretos(sitioId, e instanceof Error ? e.message : String(e)),
      );
      this.programarReintento(sitioId);
    }
  }

  /** La versión predeterminada o, sin ella (o con una configuración parcial), la más nueva instalada. */
  private async versionDeTunel(servicio: 'cloudflared' | 'ngrok'): Promise<string | null> {
    const versiones = await this.d.instalador.instalados(servicio);
    const cfg: Partial<Config> = await this.d.almacen.leer();
    const elegida = cfg.catalogo?.predeterminadas?.[servicio];
    if (elegida && versiones.includes(elegida)) return elegida;
    return [...versiones].sort(compararVersiones).at(-1) ?? null;
  }

  /** Carpetas `bin/<servicio>` ya restringidas al usuario en esta sesión. */
  private readonly restringidas = new Set<string>();

  /**
   * Ruta del ejecutable instalado listo para lanzar, o null si no hay (o falta su .exe). Lo deja
   * accesible solo al usuario (`bin/<servicio>`) y comprueba que sigue siendo el que se verificó
   * al instalarlo: si no, no se usa y se avisa (`tuneles.binario_alterado`; se reinstala desde Servicios).
   */
  private async ejecutableDeTunel(servicio: 'cloudflared' | 'ngrok'): Promise<string | null> {
    const version = await this.versionDeTunel(servicio);
    if (!version) return null;
    const integridad = (await this.d.instalador.integridadEjecutable?.(servicio, version)) ?? 'ok';
    if (integridad === 'ausente') return null;
    if (integridad === 'alterado') {
      throw new ErrorWolf(
        'tuneles.binario_alterado',
        `El ${servicio} instalado no coincide con el que se verificó al instalarlo y no se usará: vuelva a instalarlo desde Servicios.`,
        { nombre: servicio },
      );
    }
    const carpeta = path.dirname(this.d.rutas.bin(servicio, '_'));
    if (!this.restringidas.has(carpeta)) {
      this.restringidas.add(carpeta);
      await this.d.plataforma?.restringirAlUsuario(carpeta, { carpeta: true }).catch(() => false);
    }
    return path.join(this.d.rutas.bin(servicio, version), nombreEjecutable(servicio));
  }

  /** Ruta de cloudflared: la versión predeterminada o, sin ella, la más nueva instalada. */
  private async rutaCloudflared(): Promise<string> {
    const ruta = await this.ejecutableDeTunel('cloudflared');
    if (!ruta) {
      throw new ErrorWolf(
        'tuneles.cloudflared_no_instalado',
        'cloudflared no está instalado. Instálelo desde Servicios.',
      );
    }
    return ruta;
  }

  /** ngrok instalado desde Versiones (predeterminado o el más nuevo), o null: entonces se usa el del PATH. */
  private rutaNgrokInstalado(): Promise<string | null> {
    return this.ejecutableDeTunel('ngrok');
  }

  /** Borra lo temporal de todos los proveedores (credenciales) y tapa los secretos de los logs. */
  private async limpiarProveedores(sitioId: string): Promise<void> {
    for (const p of this.proveedores.values()) {
      try {
        await p.cerrar(sitioId);
      } catch (e) {
        console.error('No se pudo limpiar lo temporal del túnel:', e);
      }
    }
    this.enmascararLogs(sitioId);
    this.secretosVivos.delete(sitioId);
  }

  private sinSecretos(sitioId: string, texto: string): string {
    return detalleSeguro(texto, this.secretosVivos.get(sitioId) ?? []);
  }

  /** Texto de un log del túnel sin secretos (patrones conocidos y los valores del propio túnel). */
  private limpiarTexto(sitioId: string, texto: string): string {
    let t = texto;
    for (const v of this.secretosVivos.get(sitioId) ?? []) {
      if (v.length >= 4) t = t.split(v).join('***');
    }
    return enmascararSecretos(t);
  }

  /** Reescribe los logs del túnel ya sin secretos (al cerrar o caer). */
  private enmascararLogs(sitioId: string): void {
    const id = PREFIJO + sitioId;
    for (const f of [
      this.d.rutas.logs('tuneles', `${id}.log`),
      this.d.rutas.logs('tuneles', `${id}.salida.log`),
    ]) {
      try {
        const t = readFileSync(f, 'utf8');
        const limpio = this.limpiarTexto(sitioId, t);
        if (limpio !== t) writeFileSync(f, limpio);
      } catch {
        // sin log
      }
    }
  }

  /** El log del túnel (cloudflared y su salida) sin secretos, para mostrarlo. */
  log(sitioId: string): string {
    const id = PREFIJO + sitioId;
    const t =
      leerTexto(this.d.rutas.logs('tuneles', `${id}.log`)) +
      leerTexto(this.d.rutas.logs('tuneles', `${id}.salida.log`));
    return this.limpiarTexto(sitioId, t);
  }

  /** Elige el proveedor de un sitio. Cierra el túnel abierto: cambia la URL y el `.env`. */
  async elegirProveedor(sitioId: string, tunel: TunelSitio | null): Promise<void> {
    if (!this.d.guardarTunel) throw new Error('No se puede guardar el proveedor de túnel.');
    if (!(await this.buscar(sitioId)))
      throw new ErrorWolf('tuneles.sitio_no_encontrado', 'Sitio no encontrado');
    if (tunel && !this.proveedores.has(tunel.proveedor)) {
      throw new ErrorWolf(
        'tuneles.proveedor_no_disponible',
        `El proveedor de túnel ${tunel.proveedor} no está disponible.`,
        { proveedor: tunel.proveedor },
      );
    }
    await this.cerrar(sitioId);
    await this.d.guardarTunel(sitioId, tunel);
  }

  /**
   * Cloudflare con nombre para un sitio: crea el túnel (si hace falta), enruta el dominio y lo
   * deja elegido. No lo abre: abrirlo sigue exigiendo la confirmación.
   */
  async configurarCloudflareNombre(
    sitioId: string,
    nombre: string,
    dominio: string,
  ): Promise<void> {
    const cf = this.cloudflareNombre;
    if (!cf) {
      throw new ErrorWolf(
        'tuneles.proveedor_no_disponible',
        'Cloudflare con nombre no está disponible.',
        { proveedor: 'cloudflare-nombre' },
      );
    }
    if (!(await this.buscar(sitioId)))
      throw new ErrorWolf('tuneles.sitio_no_encontrado', 'Sitio no encontrado');
    // Un túnel con nombre pertenece a un solo sitio: dos conectores con ingress distintos se
    // repartirían el tráfico (y uno recibiría el del otro).
    for (const otro of await this.d.sitios.listar()) {
      if (otro.id === sitioId || otro.tunel?.proveedor !== 'cloudflare-nombre') continue;
      if (otro.tunel.nombre === nombre) {
        throw new ErrorWolf('tuneles.nombre_en_uso', `El túnel ${nombre} ya lo usa otro sitio.`, {
          nombre,
        });
      }
      if (otro.tunel.dominio?.toLowerCase() === dominio.toLowerCase()) {
        throw new ErrorWolf(
          'tuneles.dominio_en_uso',
          `El dominio ${dominio} ya lo usa otro sitio.`,
          { dominio },
        );
      }
    }
    await cf.crearTunel(nombre);
    await cf.enrutar(nombre, dominio);
    await this.elegirProveedor(sitioId, { proveedor: 'cloudflare-nombre', nombre, dominio });
  }

  /**
   * Enciende o apaga «Abrir al iniciar» de un sitio con túnel de Cloudflare con nombre. Encenderlo
   * EXIGE `confirmado === true`: esa confirmación es el consentimiento de publicación que se guarda
   * (al iniciar se reabre sin volver a preguntar). Apagarlo no pide nada y cancela reintentos.
   */
  async fijarAbrirAlIniciar(sitioId: string, activo: boolean, confirmado?: boolean): Promise<void> {
    if (!this.d.guardarTunel) throw new Error('No se puede guardar el ajuste del túnel.');
    const sitio = await this.buscar(sitioId);
    if (!sitio) throw new ErrorWolf('tuneles.sitio_no_encontrado', 'Sitio no encontrado');
    const tunel = sitio.tunel;
    if (!tunel || tunel.proveedor !== 'cloudflare-nombre') {
      throw new ErrorWolf(
        'tuneles.abrir_al_iniciar_no_aplica',
        'Solo los túneles de Cloudflare con nombre (dominio propio) pueden abrirse al iniciar.',
      );
    }
    if (activo) {
      if (confirmado !== true) {
        throw new ErrorWolf(
          'tuneles.confirmacion_requerida',
          `${sitio.dominio}: activar «Abrir al iniciar» publica el sitio en cada arranque; confírmelo en la ventana de WolfCore Dev.`,
          { dominio: sitio.dominio },
        );
      }
      // Revalida ya los guardas duros: no se guarda consentimiento para algo que no puede exponerse.
      this.exigirConfirmacion(sitio, { confirmado: true });
    } else {
      this.cancelarReintento(sitioId);
    }
    await this.d.guardarTunel(sitioId, {
      ...tunel,
      abrirAlIniciar: activo ? true : undefined,
    });
  }

  private async restaurarUrlBase(sitio: Sitio): Promise<void> {
    try {
      await this.d.urlBase.restaurar(sitio);
    } catch (e) {
      console.error('No se pudo restaurar la URL base:', e);
    }
  }

  private async buscar(sitioId: string): Promise<Sitio | undefined> {
    return (await this.d.sitios.listar()).find((s) => s.id === sitioId);
  }

  private estadoActual(sitioId: string): EstadoTunel {
    const a = this.mapa.get(sitioId);
    return a ? { ...a } : this.apagado(sitioId);
  }

  private apagado(sitioId: string): EstadoTunel {
    return { sitioId, estado: 'apagado', url: null };
  }

  private fijar(e: EstadoTunel): EstadoTunel {
    // Un túnel que no se pudo atar al ciclo de vida de la app se avisa (la interfaz lo traduce).
    if (e.estado !== 'apagado' && this.d.supervisor.sinAtar?.(PREFIJO + e.sitioId))
      e.sinAtar = true;
    this.mapa.set(e.sitioId, e);
    this.d.eventos.emit('tunel:estado', { ...e });
    return { ...e };
  }

  private archivoRegistros(): string {
    return path.join(this.d.rutas.base, 'run', 'tuneles.json');
  }

  private leerRegistros(): RegistroTunel[] {
    try {
      const datos: unknown = JSON.parse(readFileSync(this.archivoRegistros(), 'utf8'));
      if (!Array.isArray(datos)) return [];
      return datos.filter(
        (r): r is RegistroTunel =>
          !!r &&
          typeof r.sitioId === 'string' &&
          typeof r.url === 'string' &&
          typeof r.pid === 'number',
      );
    } catch {
      return [];
    }
  }

  private escribirRegistros(registros: RegistroTunel[]): void {
    const destino = this.archivoRegistros();
    const tmp = `${destino}.tmp`;
    try {
      mkdirSync(path.dirname(destino), { recursive: true });
      writeFileSync(tmp, JSON.stringify(registros, null, 2));
      renameSync(tmp, destino);
    } catch (e) {
      console.error('No se pudo guardar tuneles.json:', e);
    }
  }

  private agregarRegistro(r: RegistroTunel): void {
    this.escribirRegistros([...this.leerRegistros().filter((x) => x.sitioId !== r.sitioId), r]);
  }

  private quitarRegistro(sitioId: string): void {
    this.escribirRegistros(this.leerRegistros().filter((x) => x.sitioId !== sitioId));
  }

  /** Sitios que usan un túnel con nombre. */
  private async sitiosDelTunel(nombre: string): Promise<Sitio[]> {
    return (await this.d.sitios.listar()).filter(
      (s) => s.tunel?.proveedor === 'cloudflare-nombre' && s.tunel.nombre === nombre,
    );
  }

  private exigirConfirmacionOlvidar(nombre: string, confirmado: boolean | undefined): void {
    if (confirmado !== true) {
      throw new ErrorWolf(
        'tuneles.confirmacion_olvidar',
        `Olvidar o recrear el túnel ${nombre} exige confirmarlo.`,
        { nombre },
      );
    }
  }

  /**
   * Olvida un túnel con nombre: cierra los túneles abiertos de los sitios que lo usan, borra su
   * credencial guardada (y, con `borrarEnCloudflare`, el túnel en Cloudflare) y devuelve esos
   * sitios al túnel rápido. Exige `confirmado`.
   */
  async olvidarTunelNombre(
    nombre: string,
    o: { confirmado?: boolean; borrarEnCloudflare?: boolean },
  ): Promise<void> {
    this.exigirConfirmacionOlvidar(nombre, o.confirmado);
    const cf = this.cloudflareNombre;
    if (!cf)
      throw new ErrorWolf(
        'tuneles.proveedor_no_disponible',
        'Cloudflare con nombre no está disponible.',
        { proveedor: 'cloudflare-nombre' },
      );
    const usan = await this.sitiosDelTunel(nombre);
    for (const s of usan) await this.cerrar(s.id);
    await cf.olvidarTunel(nombre, o.borrarEnCloudflare === true);
    for (const s of usan) await this.d.guardarTunel?.(s.id, null);
  }

  /** Recrea el túnel (nuevo en Cloudflare y nueva credencial). Cierra los túneles que lo usan. */
  async recrearTunelNombre(nombre: string, o: { confirmado?: boolean }): Promise<void> {
    this.exigirConfirmacionOlvidar(nombre, o.confirmado);
    const cf = this.cloudflareNombre;
    if (!cf)
      throw new ErrorWolf(
        'tuneles.proveedor_no_disponible',
        'Cloudflare con nombre no está disponible.',
        { proveedor: 'cloudflare-nombre' },
      );
    const usan = await this.sitiosDelTunel(nombre);
    for (const s of usan) await this.cerrar(s.id);
    const dominios = usan.flatMap((s) => (s.tunel?.dominio ? [s.tunel.dominio] : []));
    await cf.recrearTunel(nombre, dominios);
  }
}
