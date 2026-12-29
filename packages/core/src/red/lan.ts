import net from 'node:net';
import os from 'node:os';
import { ErrorWolf } from '../errores';
import { generarVhostProxy, type VhostsAuxiliares } from '../nginx/auxiliares';
import { NOMBRE_VPN, type InterfazConexion } from '../plataforma/conexionRed';
import type { PerfilRed } from '../plataforma/firewallWin';
import { Recordado } from '../sistema/recordado';
import { puedeExponerse } from '../sitios/exposicion';
import type { Sitio } from '../tipos';

type Interfaces = NodeJS.Dict<os.NetworkInterfaceInfo[]>;

/** Prefijo de los vhosts de la red local (`lan-<sitio>`): los de los túneles empiezan por `tunel-`. */
export const PREFIJO_VHOST_LAN = 'lan-';
export const idVhostLan = (sitioId: string): string => `${PREFIJO_VHOST_LAN}${sitioId}`;
/**
 * Id del certificado de un sitio en la red local. Empieza por `_`, que el slug de un dominio nunca
 * produce: ningún sitio puede llamarse así y pisar el certificado de otro.
 */
export const idCertLan = (sitioId: string): string => `_lan-${sitioId}`;

/** Primer puerto de la red local y último que se prueba (cien sitios compartidos de sobra). */
export const PRIMER_PUERTO_LAN = 8100;
export const ULTIMO_PUERTO_LAN = 8199;

/**
 * Adaptadores de máquinas virtuales, WSL y contenedores: no son la red del usuario. Un conmutador
 * EXTERNO de Hyper-V sí lo es (la tarjeta real queda puenteada y la IP vive en «vEthernet (…)»):
 * por eso, si la plataforma dice que tiene puerta de enlace, no se oculta (ver `redesLocales`).
 */
const ADAPTADOR_MAQUINA =
  /vethernet|vmware|vmnet|virtualbox|vbox|docker|wsl|hyper-v|parallels|loopback|bluetooth|npcap|^(br-|veth|virbr|lxc|lxd)/i;

function esPrivada(ip: string): boolean {
  const p = ip.split('.').map(Number);
  if (p.length !== 4 || p.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return false;
  const [a, b] = p as [number, number, number, number];
  return a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
}

const esV4 = (i: os.NetworkInterfaceInfo): boolean =>
  i.family === 'IPv4' || (i.family as unknown) === 4;

/** Una dirección de este equipo en la que el teléfono (u otro equipo de la red) puede entrar. */
export interface RedLocal {
  ip: string;
  /** Alias del adaptador («Wi-Fi», «Ethernet 2»). */
  adaptador: string;
  tipo: 'wifi' | 'ethernet' | 'otro';
  /** Nombre de la red (en una Wi-Fi, el suyo), si el sistema lo da. */
  red: string | null;
  /** ¿Sale a la red por aquí (tiene puerta de enlace)? `null`: el sistema no lo dice. */
  conPuerta: boolean | null;
}

/**
 * Las redes locales de este equipo, con la REAL primero: Wi-Fi o Ethernet con puerta de enlace (la
 * de menor métrica antes), luego las demás. Nunca loopback, 169.254/16 (sin DHCP), direcciones
 * públicas, el rango de Tailscale (100.64/10), VPN ni adaptadores de máquinas virtuales.
 *
 * `conexion` es lo que lee la plataforma (`conexionRed`): tipo real del adaptador, descripción y
 * puerta de enlace. Con ella se reconoce una VPN por su descripción aunque el alias sea «Ethernet
 * 2», no se toma por VPN una tarjeta física, y no se oculta un conmutador externo de Hyper-V. Sin
 * ella (`null`) solo queda el nombre del adaptador, en el orden del sistema.
 */
export function redesLocales(
  interfaces: Interfaces = os.networkInterfaces(),
  conexion: readonly InterfazConexion[] | null = null,
): RedLocal[] {
  // Si ningún adaptador trae puerta de enlace, es que la plataforma no la sabe leer (no que falte).
  const sabePuertas = conexion?.some((c) => c.puertaIpv4 !== null) === true;
  const res: Array<RedLocal & { orden: number; metrica: number }> = [];
  for (const [nombre, lista] of Object.entries(interfaces)) {
    const ips = (lista ?? [])
      .filter((i) => esV4(i) && !i.internal && esPrivada(i.address))
      .map((i) => i.address)
      .filter((ip) => !ip.startsWith('169.254.'));
    if (ips.length === 0) continue;
    const c =
      conexion?.find((x) => x.nombre === nombre) ??
      conexion?.find((x) => x.ipv4.some((d) => ips.includes(d.ip))) ??
      null;
    const texto = `${nombre} ${c?.descripcion ?? ''}`;
    const fisico = c?.fisico === true;
    if (!fisico && (c?.tipo === 'vpn' || NOMBRE_VPN.test(texto))) continue;
    const conPuerta = c && sabePuertas ? c.puertaIpv4 !== null : null;
    if (!fisico && ADAPTADOR_MAQUINA.test(texto) && conPuerta !== true) continue;
    const tipo: RedLocal['tipo'] =
      c?.tipo === 'wifi' || c?.tipo === 'ethernet'
        ? c.tipo
        : /wi-?fi|wlan|wireless|inal[aá]mbric/i.test(nombre)
          ? 'wifi'
          : /ethernet|^(eth|en[opsx]?)\d/i.test(nombre)
            ? 'ethernet'
            : 'otro';
    const orden = conPuerta === true ? (tipo === 'otro' ? 1 : 0) : conPuerta === null ? 2 : 3;
    for (const ip of ips) {
      if (res.some((r) => r.ip === ip)) continue;
      res.push({
        ip,
        adaptador: nombre,
        tipo,
        red: c?.nombreRed ?? null,
        conPuerta,
        orden,
        metrica: c?.metrica ?? Number.MAX_SAFE_INTEGER,
      });
    }
  }
  return res
    .map((r, i) => ({ r, i }))
    .sort((a, b) => a.r.orden - b.r.orden || a.r.metrica - b.r.metrica || a.i - b.i)
    .map(({ r }) => ({
      ip: r.ip,
      adaptador: r.adaptador,
      tipo: r.tipo,
      red: r.red,
      conPuerta: r.conPuerta,
    }));
}

/**
 * Las IPv4 privadas de la red del usuario solo con lo que da Node (el nombre del adaptador), en el
 * orden del sistema. Quien muestra una dirección o deja elegirla usa `LectorRedes`, que además
 * pregunta a la plataforma.
 */
export function ipsLocales(interfaces: Interfaces = os.networkInterfaces()): string[] {
  return redesLocales(interfaces, null).map((r) => r.ip);
}

/** La IP que se anuncia por defecto (la primera de `ipsLocales`), o null si no hay red. */
export function ipLocal(interfaces?: Interfaces): string | null {
  return ipsLocales(interfaces)[0] ?? null;
}

/** ¿Sigue teniendo este equipo esa dirección? (en cualquier adaptador; no decide si se muestra). */
export function ipPresente(ip: string, interfaces: Interfaces = os.networkInterfaces()): boolean {
  return Object.values(interfaces).some((l) => (l ?? []).some((i) => i.address === ip));
}

export interface DepsLectorRedes {
  interfaces?: () => Interfaces;
  /** `Plataforma.conexionRed`: adaptadores con su tipo, descripción y puerta de enlace. */
  conexion: () => Promise<readonly InterfazConexion[] | null>;
  /** Cuánto se espera a la plataforma antes de responder solo con los nombres. */
  plazoMs?: number;
}

/**
 * Lee las redes locales preguntando a la plataforma, sin repetir la lectura (en Windows es un
 * PowerShell oculto, sin consola) mientras los adaptadores y sus direcciones no cambien. Si la
 * plataforma tarda o falla, responde con lo que da Node y se queda con su respuesta para después.
 */
export class LectorRedes {
  private firma: string | null = null;
  private conexion: readonly InterfazConexion[] | null = null;
  private leyendo: Promise<void> | null = null;

  constructor(private readonly d: DepsLectorRedes) {}

  private interfaces(): Interfaces {
    return this.d.interfaces?.() ?? os.networkInterfaces();
  }

  private static firmaDe(f: Interfaces): string {
    return Object.entries(f)
      .map(([n, l]) => `${n}=${(l ?? []).map((i) => i.address).join(',')}`)
      .sort()
      .join('|');
  }

  /** Las redes, con la real primero. */
  async listar(): Promise<RedLocal[]> {
    const f = this.interfaces();
    const firma = LectorRedes.firmaDe(f);
    if (firma !== this.firma) {
      this.leyendo ??= this.d
        .conexion()
        .then(
          (c) => {
            this.conexion = c;
            // Si la plataforma no pudo leer, se vuelve a intentar la próxima vez.
            this.firma = c === null ? null : firma;
          },
          () => undefined,
        )
        .finally(() => {
          this.leyendo = null;
        });
      let reloj: ReturnType<typeof setTimeout> | undefined;
      await Promise.race([
        this.leyendo,
        new Promise<void>((r) => {
          reloj = setTimeout(r, this.d.plazoMs ?? 6000);
        }),
      ]);
      clearTimeout(reloj);
    }
    return redesLocales(this.interfaces(), this.conexion);
  }

  /** Lo mismo sin esperar a nadie: con lo último que dijo la plataforma (o solo los nombres). */
  ahora(): RedLocal[] {
    return redesLocales(this.interfaces(), this.conexion);
  }
}

/** ¿Se puede escuchar en `ip:puerto` ahora? (en la IP real: un puerto de 127.0.0.1 no basta). */
export function puertoLibreEn(ip: string, puerto: number): Promise<boolean> {
  return new Promise((resolve) => {
    const s = net.createServer();
    s.once('error', () => resolve(false));
    s.listen({ host: ip, port: puerto, exclusive: true }, () => s.close(() => resolve(true)));
  });
}

/**
 * Puerto de la red local de un sitio: `preferido` si sigue sirviendo; si no, el primero de
 * 8100–8199 que no esté en `ocupados` (instancias, puertos fijos, rangos reservados, otros
 * sitios compartidos) y se pueda abrir.
 */
export async function puertoLan(o: {
  ocupados: Iterable<number>;
  preferido?: number | null;
  probar: (puerto: number) => Promise<boolean>;
}): Promise<number> {
  const ocupados = new Set(o.ocupados);
  const pref = o.preferido;
  if (pref && !ocupados.has(pref) && (await o.probar(pref))) return pref;
  for (let p = PRIMER_PUERTO_LAN; p <= ULTIMO_PUERTO_LAN; p++) {
    if (ocupados.has(p)) continue;
    if (await o.probar(p)) return p;
  }
  throw new ErrorWolf(
    'lan.sin_puertos',
    `No hay puertos libres entre ${PRIMER_PUERTO_LAN} y ${ULTIMO_PUERTO_LAN} para la red local.`,
  );
}

export interface SitioCompartido {
  sitioId: string;
  url: string;
  ip: string;
  puerto: number;
  https: boolean;
}

export interface OpcionesActivarLan {
  /** El usuario confirmó (en la ventana) exponer el sitio a la red local; sin `true`, nada se abre. */
  confirmado: boolean;
  /** La IP que se le mostró: si ya no es una de la red local, no se abre (lo confirmado manda). */
  ip: string;
  https: boolean;
}

export interface DepsGestorLan {
  sitios: {
    listar(): Promise<Sitio[]>;
    editar(id: string, cambios: Partial<Sitio>): Promise<Sitio>;
  };
  vhosts: Pick<VhostsAuxiliares, 'agregar' | 'quitar' | 'quitarSinRecargar' | 'ids' | 'barrer'>;
  /** Certificado del sitio para la IP (emitido por la CA propia; la crea si falta). */
  certificado: (s: {
    id: string;
    dominio: string;
    alias: string[];
  }) => Promise<{ crt: string; key: string }>;
  /** Borra el `.crt` y el `.key` del certificado de un sitio (idempotente). */
  quitarCertificado: (id: string) => Promise<void>;
  /** Perfil de la red de esa IP (Windows: pública, privada, dominio); solo lectura. */
  perfilRedDe?: (ip: string) => Promise<PerfilRed | null>;
  /** Se llama con los dominios que se dejaron de compartir porque la IP ya no es de este equipo. */
  avisarRedCambio?: (dominios: string[]) => void;
  /** Puerto de Nginx al que se reenvía (donde viven los sitios por `server_name`). */
  puertoNginx: () => Promise<number>;
  interfaces?: () => Interfaces;
  /**
   * Las redes locales con la real primero (`LectorRedes.listar`). Sin esto, solo lo que da Node:
   * los adaptadores por su nombre, en el orden del sistema.
   */
  redes?: () => Promise<RedLocal[]>;
  /** Puertos que no se pueden usar: servicios, instancias, rangos reservados del sistema… */
  reservados: () => Promise<number[]>;
  probar?: (ip: string, puerto: number) => Promise<boolean>;
}

export function urlLan(https: boolean, ip: string, puerto: number): string {
  return `${https ? 'https' : 'http'}://${ip}:${puerto}`;
}

/**
 * Compartir un sitio en la red local. Cada sitio compartido tiene su `server` de Nginx
 * (`lan-<sitio>`, vhost auxiliar) que escucha SOLO en la IP elegida y en su propio puerto, y
 * reenvía a Nginx con el `Host` del sitio. Se quita al dejar de compartir, al cerrar la app y al
 * arrancar (`restaurar`): nada queda expuesto entre sesiones.
 */
export class GestorLan {
  private cola: Promise<unknown> = Promise.resolve();
  /** IP con la que está compartido cada sitio (en memoria: tras reiniciar no hay ninguno). */
  private readonly activos = new Map<string, string>();
  /** Marcas "ya no compartido" pendientes (se escriben fuera de la cola de los sitios). */
  private marcas: Promise<void> = Promise.resolve();

  constructor(private readonly d: DepsGestorLan) {}

  private serializar<T>(fn: () => Promise<T>): Promise<T> {
    const p = this.cola.then(fn, fn);
    this.cola = p.catch(() => undefined);
    return p;
  }

  private async redes(): Promise<RedLocal[]> {
    return (await this.d.redes?.()) ?? redesLocales(this.d.interfaces?.(), null);
  }

  private async ips(): Promise<string[]> {
    return (await this.redes()).map((r) => r.ip);
  }

  /**
   * Deja de compartir lo que está en una IP que ya no es de este equipo (cambió la red: el
   * `listen` no se podría abrir y Nginx no arrancaría). Quita el vhost sin recargar —quien llama
   * ya está a punto de generar o recargar la configuración—, marca el sitio y avisa. Devuelve los
   * dominios que se dejaron de compartir.
   */
  async podarRed(): Promise<string[]> {
    // Solo cuenta si este equipo sigue teniendo esa dirección (no si la lista cambió de orden o
    // se conectó una VPN): se mira en los adaptadores, sin esperar a la plataforma.
    const f = this.d.interfaces?.();
    const caidos = [...this.activos].filter(([, ip]) => !ipPresente(ip, f)).map(([id]) => id);
    if (caidos.length === 0) return [];
    const lista = await this.d.sitios.listar().catch(() => [] as Sitio[]);
    const dominios: string[] = [];
    for (const id of caidos) {
      this.activos.delete(id);
      await this.d.vhosts.quitarSinRecargar(idVhostLan(id));
      await this.d.quitarCertificado(idCertLan(id)).catch(() => undefined);
      dominios.push(lista.find((s) => s.id === id)?.dominio ?? id);
    }
    // Quien llama puede estar dentro de `Sitios.aplicar` (que tiene la cola de los sitios tomada):
    // editar el sitio aquí esperaría esa cola y se bloquearía. Se marca después, sin esperar.
    this.diferirMarca(caidos);
    this.d.avisarRedCambio?.(dominios);
    return dominios;
  }

  private diferirMarca(ids: string[]): void {
    this.marcas = this.marcas
      .then(() => new Promise<void>((r) => setImmediate(r)))
      // Si mientras tanto se volvió a compartir, no se desmarca.
      .then(() => this.marcarInactivo(ids.filter((id) => !this.activos.has(id))))
      .catch(() => undefined);
  }

  /** Espera las marcas diferidas de `podarRed` (para quien no está dentro de la cola de sitios). */
  esperarMarcas(): Promise<void> {
    return this.marcas;
  }

  private readonly perfilesVistos = new Map<string, Recordado<PerfilRed | null>>();
  /** El perfil de una red para enseñarlo: al momento, y se renueva por detrás (PowerShell). */
  private perfilVisto(ip: string): Promise<PerfilRed | null> {
    let r = this.perfilesVistos.get(ip);
    if (!r) {
      r = new Recordado(async () => (await this.d.perfilRedDe?.(ip)) ?? null, {
        frescoMs: 10_000,
        viejoMs: 5 * 60_000,
      });
      this.perfilesVistos.set(ip, r);
    }
    return r.obtener().catch(() => null);
  }

  async estado(): Promise<{
    ips: string[];
    /** Lo mismo que `ips`, con el adaptador de cada una: la primera es la que se propone. */
    redes: RedLocal[];
    sitios: SitioCompartido[];
    /** Perfil de cada red (`null`: no se pudo leer). Una red pública merece un aviso. */
    perfiles: Record<string, PerfilRed | null>;
    /** Dominios que se dejaron de compartir en esta consulta porque la red cambió. */
    redCambio: string[];
  }> {
    const redCambio = await this.podarRed();
    await this.esperarMarcas();
    const lista = await this.d.sitios.listar();
    const sitios: SitioCompartido[] = [];
    for (const s of lista) {
      const ip = this.activos.get(s.id);
      if (!ip || !s.lan?.activo) continue;
      sitios.push({
        sitioId: s.id,
        url: urlLan(s.lan.https, ip, s.lan.puerto),
        ip,
        puerto: s.lan.puerto,
        https: s.lan.https,
      });
    }
    const redes = await this.redes();
    const ips = redes.map((r) => r.ip);
    const perfiles: Record<string, PerfilRed | null> = {};
    await Promise.all(
      ips.map(async (ip) => {
        perfiles[ip] = await this.perfilVisto(ip);
      }),
    );
    return { ips, redes, sitios, perfiles, redCambio };
  }

  activar(
    sitioId: string,
    o: OpcionesActivarLan,
  ): Promise<{ url: string; ip: string; puerto: number }> {
    return this.serializar(() => this.activarInterno(sitioId, o));
  }

  private async activarInterno(
    sitioId: string,
    o: OpcionesActivarLan,
  ): Promise<{ url: string; ip: string; puerto: number }> {
    const lista = await this.d.sitios.listar();
    const sitio = lista.find((s) => s.id === sitioId);
    if (!sitio) throw new ErrorWolf('lan.sitio_no_encontrado', 'Sitio no encontrado');
    // Con datos reales no se comparte en la red, ni con confirmación (como Expose): cualquiera en
    // esa red los vería sin contraseña.
    if (!puedeExponerse(sitio)) {
      throw new ErrorWolf(
        'lan.datos_reales',
        `${sitio.dominio} tiene datos reales: no se comparte en la red local.`,
        { dominio: sitio.dominio },
      );
    }
    // Sin confirmación no se toca nada.
    if ((o as { confirmado?: unknown }).confirmado !== true) {
      throw new ErrorWolf(
        'lan.confirmacion_requerida',
        `${sitio.dominio}: compartirlo en la red local exige confirmarlo en la ventana de WolfCore Dev.`,
        { dominio: sitio.dominio },
      );
    }
    // El sitio redirige a HTTPS: sin TLS propio, el móvil iría a un dominio que no resuelve.
    if (sitio.redirigirHttps && !o.https) {
      throw new ErrorWolf(
        'lan.requiere_https',
        `${sitio.dominio} redirige a HTTPS: compártalo con HTTPS.`,
        { dominio: sitio.dominio },
      );
    }
    const ips = await this.ips();
    if (ips.length === 0) {
      throw new ErrorWolf('lan.sin_red', 'No hay una red local conectada.');
    }
    // Solo una IP de la red local (nunca 0.0.0.0 ni una que ya no esté): lo confirmado manda.
    if (typeof o.ip !== 'string' || !ips.includes(o.ip)) {
      throw new ErrorWolf(
        'lan.ip_no_valida',
        'La IP de la red local cambió desde que se confirmó: confirme de nuevo.',
        { ip: typeof o.ip === 'string' ? o.ip.slice(0, 45) : '' },
      );
    }

    const ya = sitio.lan?.activo === true && this.activos.has(sitioId);
    const probar = this.d.probar ?? puertoLibreEn;
    const propios = lista
      .filter((s) => s.id !== sitioId && s.lan?.activo)
      .map((s) => s.lan!.puerto);
    const ajenos = lista
      .filter((s) => s.id !== sitioId)
      .flatMap((s) => [
        ...(s.puertoProxy ? [s.puertoProxy] : []),
        ...s.procesos.flatMap((p) => (p.puerto === null ? [] : [p.puerto])),
      ]);
    const puerto = await puertoLan({
      ocupados: [...(await this.d.reservados()), ...propios, ...ajenos],
      preferido: sitio.lan?.puerto ?? null,
      // Su propio puerto, si ya está compartido, lo ocupa él mismo.
      probar: async (p) => (ya && p === sitio.lan?.puerto) || probar(o.ip, p),
    });

    const ssl = o.https
      ? await this.d.certificado({ id: idCertLan(sitioId), dominio: o.ip, alias: [] })
      : undefined;
    await this.d.vhosts.agregar(
      idVhostLan(sitioId),
      generarVhostProxy({
        escucha: o.ip,
        puerto,
        destino: await this.d.puertoNginx(),
        host: sitio.dominio,
        ...(ssl ? { ssl } : {}),
      }),
    );
    try {
      await this.d.sitios.editar(sitioId, { lan: { activo: true, puerto, https: o.https } });
    } catch (e) {
      await this.d.vhosts.quitar(idVhostLan(sitioId)).catch(() => undefined);
      throw e;
    }
    this.activos.set(sitioId, o.ip);
    return { url: urlLan(o.https, o.ip, puerto), ip: o.ip, puerto };
  }

  /** Un puerto libre del rango de la red local en esa IP, para el servidor de la CA del móvil. */
  async puertoParaCa(ip: string): Promise<number> {
    const lista = await this.d.sitios.listar();
    const probar = this.d.probar ?? puertoLibreEn;
    return puertoLan({
      ocupados: [
        ...(await this.d.reservados()),
        ...lista.filter((s) => s.lan?.activo).map((s) => s.lan!.puerto),
      ],
      probar: (p) => probar(ip, p),
    });
  }

  desactivar(sitioId: string): Promise<void> {
    return this.serializar(async () => {
      await this.d.vhosts.quitar(idVhostLan(sitioId));
      await this.d.quitarCertificado(idCertLan(sitioId)).catch(() => undefined);
      this.activos.delete(sitioId);
      await this.marcarInactivo([sitioId]);
    });
  }

  /** Al cerrar la app: quita todos los `server` de la red local y los marca apagados. */
  apagarTodo(): Promise<void> {
    return this.serializar(async () => {
      await this.esperarMarcas();
      const ids = await this.d.vhosts.ids(PREFIJO_VHOST_LAN);
      for (const id of ids) {
        await this.d.vhosts.quitar(id);
        await this.d
          .quitarCertificado(idCertLan(id.slice(PREFIJO_VHOST_LAN.length)))
          .catch(() => undefined);
      }
      this.activos.clear();
      const lista = await this.d.sitios.listar().catch(() => [] as Sitio[]);
      await this.marcarInactivo(lista.filter((s) => s.lan?.activo).map((s) => s.id));
    });
  }

  /** Al arrancar: lo que una caída dejó (vhost o marca de "compartido") se limpia. */
  restaurar(): Promise<void> {
    return this.apagarTodo();
  }

  private async marcarInactivo(ids: string[]): Promise<void> {
    if (ids.length === 0) return;
    const lista = await this.d.sitios.listar().catch(() => [] as Sitio[]);
    for (const id of ids) {
      const s = lista.find((x) => x.id === id);
      if (!s?.lan?.activo) continue;
      // Un sitio que ya no se puede editar (carpeta borrada…) no impide apagar los demás.
      await this.d.sitios
        .editar(id, { lan: { ...s.lan, activo: false } })
        .catch((e: unknown) => console.error('No se pudo marcar el sitio como no compartido:', e));
    }
  }
}
