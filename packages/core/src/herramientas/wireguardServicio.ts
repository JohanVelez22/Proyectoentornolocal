/**
 * Servicio de «WireGuard asistido» en el núcleo: guarda cada túnel como `<nombre>.conf` en una
 * carpeta restringida por ACL (la clave privada vive ahí, nunca sale del equipo), genera claves,
 * valida configuraciones con el parser CERRADO y lista los túneles SIN exponer la clave privada al
 * renderer. La activación real (servicio de Windows, con administrador) la hace la capa de escritorio
 * leyendo el `.conf` directamente; este servicio nunca envía la clave privada hacia la interfaz.
 */
import { access, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { ErrorWolf } from '../errores';
import { protegerCarpetaPrivada } from '../plataforma/protegerCarpeta';
import type { ResultadoEscritura } from '../plataforma/tipos';
import type { Rutas } from '../rutas';
import {
  type ConfWireGuard,
  type ParWireGuard,
  type ResultadoParseoConf,
  enmascararClaveWg,
  generarParDeClaves,
  nombreTunelWgValido,
  parsearConf,
  publicaDesdePrivada,
  textoConfSeguro,
} from './wireguard';

/** Resumen de un túnel para listarlo; NUNCA incluye la clave privada. */
export interface ResumenTunel {
  nombre: string;
  direcciones: string[];
  endpoint?: string;
  tienePrivada: boolean;
}

/** Un par importado del `.conf`, para enseñarlo en la UI (sin clave privada). */
export interface ParImportado {
  publicKey: string;
  endpoint?: string;
  allowedIPs: string[];
}

/**
 * Revisión de un `.conf` importado, SEGURA para el renderer: nunca lleva la clave privada. Incluye
 * las directivas de comando encontradas (PostUp/…) como texto, para avisar de que NO se aplicarán.
 */
export interface RevisionImportado {
  ok: boolean;
  errores: string[];
  /** Directivas de comando halladas (clave y valor), solo para mostrarlas; nunca se guardan. */
  comandos: { clave: string; valor: string }[];
  /** Resumen de lo que se importaría (sin la privada); solo si `ok`. */
  resumen?: {
    direcciones: string[];
    dns: string[];
    listenPort?: number;
    tienePrivada: boolean;
    pares: ParImportado[];
  };
}

/** Datos para crear un túnel nuevo: la clave privada se genera en MAIN, nunca llega del renderer. */
export interface DatosCrearTunel {
  nombre: string;
  address: string[];
  dns?: string[];
  listenPort?: number;
  peer: { publicKey: string; endpoint?: string; allowedIPs: string[]; presharedKey?: string };
}

/** Detalle de un túnel para la UI: la privada va ENMASCARADA; la pública se deriva y sí se muestra. */
export interface DetalleTunel {
  nombre: string;
  privadaEnmascarada?: string;
  publica?: string;
  direcciones: string[];
  dns: string[];
  listenPort?: number;
  pares: { publicKey: string; endpoint?: string; allowedIPs: string[] }[];
}

/**
 * Datos que MAIN lee del `.conf` EN DISCO (nunca del renderer) para que el diálogo nativo de
 * activación nombre el túnel y su destino antes del permiso de administrador.
 */
export interface DatosConfirmarActivar {
  nombre: string;
  endpoint?: string;
  allowedIPs: string[];
}

/** Datos del diálogo nativo de borrado: avisa si el túnel está activo (borrar destruye la privada). */
export interface DatosConfirmarBorrar {
  nombre: string;
  activo: boolean;
}

export interface DepsServicioWireguard {
  rutas: Rutas;
  /** Restringe la carpeta por ACL (Windows); en pruebas se inyecta un doble que no toca el sistema. */
  proteger?: (dir: string) => Promise<void>;
  /** Activación real (servicio de Windows elevado); la pone el núcleo desde la capa Plataforma. */
  activarPlataforma?: (conf: string) => Promise<ResultadoEscritura>;
  desactivarPlataforma?: (nombre: string) => Promise<ResultadoEscritura>;
  estadoPlataforma?: (nombre: string) => Promise<'activo' | 'inactivo' | 'ausente'>;
  /** Envía el `.conf` a la papelera (borrar destruye la privada: nunca borrado duro si se puede). */
  aPapelera?: (ruta: string) => Promise<boolean>;
}

export class ServicioWireguard {
  private readonly rutas: Rutas;
  private readonly proteger: (dir: string) => Promise<void>;
  private readonly activarPlataforma?: (conf: string) => Promise<ResultadoEscritura>;
  private readonly desactivarPlataforma?: (nombre: string) => Promise<ResultadoEscritura>;
  private readonly estadoPlataforma?: (
    nombre: string,
  ) => Promise<'activo' | 'inactivo' | 'ausente'>;
  private readonly aPapelera?: (ruta: string) => Promise<boolean>;

  /**
   * Confirmaciones NATIVAS (proceso principal), al margen del renderer: defensa en profundidad para
   * que un renderer comprometido no active ni borre túneles llamando al IPC directamente. Sin ellas,
   * activar y borrar FALLAN CERRADO.
   */
  private confirmarActivarFn?: (d: DatosConfirmarActivar) => Promise<boolean>;
  private confirmarBorrarFn?: (d: DatosConfirmarBorrar) => Promise<boolean>;

  constructor(d: DepsServicioWireguard) {
    this.rutas = d.rutas;
    this.proteger = d.proteger ?? protegerCarpetaPrivada;
    this.activarPlataforma = d.activarPlataforma;
    this.desactivarPlataforma = d.desactivarPlataforma;
    this.estadoPlataforma = d.estadoPlataforma;
    this.aPapelera = d.aPapelera;
  }

  /** La capa de escritorio pone aquí el diálogo nativo que confirma la activación antes del UAC. */
  fijarConfirmadorActivar(fn: (d: DatosConfirmarActivar) => Promise<boolean>): void {
    this.confirmarActivarFn = fn;
  }

  /** La capa de escritorio pone aquí el diálogo nativo que confirma el borrado de un túnel. */
  fijarConfirmadorBorrar(fn: (d: DatosConfirmarBorrar) => Promise<boolean>): void {
    this.confirmarBorrarFn = fn;
  }

  /** `true` si ya hay un `.conf` guardado con ese nombre. */
  private async existe(nombre: string): Promise<boolean> {
    try {
      await access(this.rutas.wireguardConf(nombre));
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Crea un túnel nuevo: genera el par de claves EN MAIN (la privada se escribe en el `.conf`
   * protegido y nunca vuelve al renderer) y guarda la configuración. Devuelve el detalle (pública
   * derivada + privada enmascarada).
   */
  async crear(d: DatosCrearTunel): Promise<DetalleTunel | null> {
    if (!nombreTunelWgValido(d.nombre)) throw new Error('Nombre de túnel no válido');
    if (await this.existe(d.nombre))
      throw new ErrorWolf('wireguard.ya_existe', 'Ya hay un túnel con ese nombre.', {
        nombre: d.nombre,
      });
    const par = generarParDeClaves();
    const conf: ConfWireGuard = {
      interfaz: {
        privateKey: par.privada,
        address: d.address,
        dns: d.dns ?? [],
        listenPort: d.listenPort,
      },
      pares: [
        {
          publicKey: d.peer.publicKey,
          endpoint: d.peer.endpoint,
          allowedIPs: d.peer.allowedIPs,
          presharedKey: d.peer.presharedKey,
        },
      ],
    };
    await this.guardar(d.nombre, conf);
    return this.detalle(d.nombre);
  }

  /**
   * Revisa un `.conf` importado SIN exponer la clave privada: valida con el parser cerrado y devuelve
   * los errores, las directivas de comando halladas (para avisar de que no se aplican) y un resumen.
   */
  revisarImportado(texto: string): RevisionImportado {
    const r = parsearConf(texto);
    const comandos = r.comandos.map((c) => ({ clave: c.clave, valor: c.valor }));
    if (!r.ok || !r.conf) return { ok: false, errores: r.errores, comandos };
    return {
      ok: true,
      errores: [],
      comandos,
      resumen: {
        direcciones: r.conf.interfaz.address,
        dns: r.conf.interfaz.dns,
        listenPort: r.conf.interfaz.listenPort,
        tienePrivada: Boolean(r.conf.interfaz.privateKey),
        pares: r.conf.pares.map((p) => ({
          publicKey: p.publicKey,
          endpoint: p.endpoint,
          allowedIPs: p.allowedIPs,
        })),
      },
    };
  }

  /**
   * Importa un `.conf`: lo valida y lo guarda (regenerado limpio, sin directivas de comando). Lanza si
   * no es válido. Devuelve el detalle del túnel guardado (privada enmascarada).
   */
  async importar(nombre: string, texto: string): Promise<DetalleTunel | null> {
    if (!nombreTunelWgValido(nombre)) throw new Error('Nombre de túnel no válido');
    if (await this.existe(nombre))
      throw new ErrorWolf('wireguard.ya_existe', 'Ya hay un túnel con ese nombre.', { nombre });
    const r = parsearConf(texto);
    if (!r.ok || !r.conf) throw new Error(r.errores[0] ?? 'La configuración no es válida');
    await this.guardar(nombre, r.conf);
    return this.detalle(nombre);
  }

  /**
   * Activa el túnel (servicio de Windows, con administrador). Antes del UAC exige una confirmación
   * NATIVA en el proceso principal que nombra el túnel y su destino, leídos del `.conf` EN DISCO (no
   * del renderer). Sin confirmador, o si se rechaza, no se toca nada: defensa en profundidad para
   * que un renderer comprometido no active túneles llamando al IPC directamente.
   */
  async activar(nombre: string): Promise<ResultadoEscritura> {
    if (!nombreTunelWgValido(nombre)) throw new Error('Nombre de túnel no válido');
    if (!this.activarPlataforma) {
      return {
        ok: false,
        motivo: 'error',
        detalle: 'La activación de WireGuard solo está disponible en Windows.',
      };
    }
    // El destino sale del `.conf` en disco, nunca de la ventana.
    const det = await this.detalle(nombre);
    if (!det) return { ok: false, motivo: 'error', detalle: 'El túnel ya no está.' };
    // Falla cerrado: sin diálogo nativo no se activa.
    if (!this.confirmarActivarFn)
      return { ok: false, motivo: 'denegado', detalle: 'Falta la confirmación de activación.' };
    const permitido = await this.confirmarActivarFn({
      nombre,
      endpoint: det.pares[0]?.endpoint,
      allowedIPs: det.pares.flatMap((p) => p.allowedIPs),
    });
    if (!permitido) return { ok: false, motivo: 'cancelado' };
    return this.activarPlataforma(this.rutaConf(nombre));
  }

  /** Desactiva (quita) el túnel por su nombre. */
  async desactivar(nombre: string): Promise<ResultadoEscritura> {
    if (!nombreTunelWgValido(nombre)) throw new Error('Nombre de túnel no válido');
    if (!this.desactivarPlataforma) {
      return {
        ok: false,
        motivo: 'error',
        detalle: 'La activación de WireGuard solo está disponible en Windows.',
      };
    }
    return this.desactivarPlataforma(nombre);
  }

  /** Estado del servicio del túnel. */
  async estado(nombre: string): Promise<'activo' | 'inactivo' | 'ausente'> {
    if (!nombreTunelWgValido(nombre) || !this.estadoPlataforma) return 'ausente';
    return this.estadoPlataforma(nombre);
  }

  /** Genera un par de claves nuevo (la privada se devuelve una sola vez, para armar la config). */
  generarClaves(): ParWireGuard {
    return generarParDeClaves();
  }

  /** Valida el texto de un `.conf` con el parser cerrado (no guarda nada). */
  validar(texto: string): ResultadoParseoConf {
    return parsearConf(texto);
  }

  private async asegurarDir(): Promise<void> {
    await mkdir(this.rutas.wireguardDir(), { recursive: true });
    await this.proteger(this.rutas.wireguardDir());
  }

  /**
   * Guarda (o reemplaza) un túnel a partir de una configuración YA validada y estructurada. Se
   * regenera el texto limpio: así nunca se persisten directivas de comando (PostUp/…), aunque el
   * `.conf` importado las trajera. El archivo se escribe con permisos restringidos.
   */
  async guardar(nombre: string, conf: ConfWireGuard): Promise<void> {
    if (!nombreTunelWgValido(nombre)) throw new Error('Nombre de túnel no válido');
    // Última barrera anti-inyección antes de tocar el disco (ídem para el camino «crear» del renderer).
    const texto = textoConfSeguro(conf);
    await this.asegurarDir();
    await writeFile(this.rutas.wireguardConf(nombre), texto, { mode: 0o600 });
  }

  /** Lista los túneles guardados (sin clave privada). */
  async listar(): Promise<ResumenTunel[]> {
    let archivos: string[];
    try {
      archivos = await readdir(this.rutas.wireguardDir());
    } catch {
      return [];
    }
    const res: ResumenTunel[] = [];
    for (const a of archivos) {
      if (!a.endsWith('.conf')) continue;
      const nombre = a.slice(0, -'.conf'.length);
      if (!nombreTunelWgValido(nombre)) continue;
      const r = parsearConf(await readFile(this.rutas.wireguardConf(nombre), 'utf8'));
      if (!r.ok || !r.conf) continue;
      res.push({
        nombre,
        direcciones: r.conf.interfaz.address,
        endpoint: r.conf.pares[0]?.endpoint,
        tienePrivada: Boolean(r.conf.interfaz.privateKey),
      });
    }
    return res.sort((a, b) => a.nombre.localeCompare(b.nombre));
  }

  /** Detalle de un túnel para la UI, con la clave privada ENMASCARADA (nunca en claro). */
  async detalle(nombre: string): Promise<DetalleTunel | null> {
    if (!nombreTunelWgValido(nombre)) return null;
    let texto: string;
    try {
      texto = await readFile(this.rutas.wireguardConf(nombre), 'utf8');
    } catch {
      return null;
    }
    const r = parsearConf(texto);
    if (!r.ok || !r.conf) return null;
    const priv = r.conf.interfaz.privateKey;
    return {
      nombre,
      privadaEnmascarada: priv ? enmascararClaveWg(priv) : undefined,
      publica: priv ? publicaDesdePrivada(priv) : undefined,
      direcciones: r.conf.interfaz.address,
      dns: r.conf.interfaz.dns,
      listenPort: r.conf.interfaz.listenPort,
      pares: r.conf.pares.map((p) => ({
        publicKey: p.publicKey,
        endpoint: p.endpoint,
        allowedIPs: p.allowedIPs,
      })),
    };
  }

  /**
   * Borra un túnel guardado. Borrar el `.conf` DESTRUYE la clave privada y no se puede recuperar, así
   * que exige una confirmación NATIVA (que avisa si el túnel está activo) y envía el archivo a la
   * PAPELERA en vez de borrarlo de golpe. Sin confirmador falla cerrado; si se rechaza, no borra.
   */
  async borrar(nombre: string): Promise<void> {
    if (!nombreTunelWgValido(nombre)) throw new Error('Nombre de túnel no válido');
    const ruta = this.rutas.wireguardConf(nombre);
    if (!(await this.existe(nombre))) return;
    const activo = this.estadoPlataforma
      ? (await this.estadoPlataforma(nombre)) === 'activo'
      : false;
    if (!this.confirmarBorrarFn)
      throw new ErrorWolf('wireguard.sin_confirmacion', 'Falta la confirmación para borrar.');
    const permitido = await this.confirmarBorrarFn({ nombre, activo });
    if (!permitido) return;
    // A la papelera (recuperable) si la plataforma la ofrece; si no, borrado directo.
    if (this.aPapelera) {
      const movido = await this.aPapelera(ruta);
      if (!movido)
        throw new ErrorWolf('wireguard.no_borrado', 'No se pudo enviar el túnel a la papelera.');
    } else {
      await rm(ruta, { force: true });
    }
  }

  /** Ruta del `.conf` en disco; solo para la capa de escritorio (activación con administrador). */
  rutaConf(nombre: string): string {
    if (!nombreTunelWgValido(nombre)) throw new Error('Nombre de túnel no válido');
    return this.rutas.wireguardConf(nombre);
  }
}
