/**
 * Servicio de «WireGuard asistido» en el núcleo: guarda cada túnel como `<nombre>.conf` en una
 * carpeta restringida por ACL (la clave privada vive ahí, nunca sale del equipo), genera claves,
 * valida configuraciones con el parser CERRADO y lista los túneles SIN exponer la clave privada al
 * renderer. La activación real (servicio de Windows, con administrador) la hace la capa de escritorio
 * leyendo el `.conf` directamente; este servicio nunca envía la clave privada hacia la interfaz.
 */
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { protegerCarpetaPrivada } from '../plataforma/protegerCarpeta';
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

export interface DepsServicioWireguard {
  rutas: Rutas;
  /** Restringe la carpeta por ACL (Windows); en pruebas se inyecta un doble que no toca el sistema. */
  proteger?: (dir: string) => Promise<void>;
}

export class ServicioWireguard {
  private readonly rutas: Rutas;
  private readonly proteger: (dir: string) => Promise<void>;

  constructor(d: DepsServicioWireguard) {
    this.rutas = d.rutas;
    this.proteger = d.proteger ?? protegerCarpetaPrivada;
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

  /** Borra un túnel guardado. */
  async borrar(nombre: string): Promise<void> {
    if (!nombreTunelWgValido(nombre)) throw new Error('Nombre de túnel no válido');
    await rm(this.rutas.wireguardConf(nombre), { force: true });
  }

  /** Ruta del `.conf` en disco; solo para la capa de escritorio (activación con administrador). */
  rutaConf(nombre: string): string {
    if (!nombreTunelWgValido(nombre)) throw new Error('Nombre de túnel no válido');
    return this.rutas.wireguardConf(nombre);
  }
}
