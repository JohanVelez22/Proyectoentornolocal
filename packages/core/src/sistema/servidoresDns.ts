import { ErrorWolf } from '../errores';
import type { AplicacionDns, InterfazDns, PlataformaCompleta } from '../plataforma/tipos';

/**
 * Servidores DNS del sistema (Bloque G, 1.0.2). Cambia los servidores DNS de las interfaces FÍSICAS
 * que elija la persona a uno de unos pocos proveedores conocidos (o de vuelta a «automático/DHCP»).
 * Barreras de seguridad:
 *
 *  1. Lista CERRADA de proveedores con IP fijas: el renderer NUNCA manda una IP libre; solo un id.
 *  2. Solo interfaces físicas, activas y no VPN/túnel; se vuelven a enumerar JUSTO antes de aplicar
 *     y se resuelven por GUID → índice en vivo (un índice viejo o una interfaz que ya no está, se
 *     salta).
 *  3. Antes de tocar nada se guarda el estado previo por GUID (lista por familia o «automático»);
 *     «Deshacer» lo restaura exactamente. El estado se FUSIONA: un GUID ya guardado conserva su
 *     previo ORIGINAL (igual que Optimizar).
 *  4. El cambio eleva (un solo UAC) con un script literal; la confirmación nativa se pide ANTES.
 *     Sin confirmador, o si contesta que no, no se toca nada (fail-closed).
 *  5. En el entorno aislado solo se LISTA.
 */

export interface ProveedorDnsDef {
  id: string;
  /** Nombre de marca; se muestra en el renderer y lo usa el proceso principal en el diálogo. */
  nombre: string;
  ipv4: readonly string[];
  ipv6: readonly string[];
}

/**
 * Proveedores FIJOS verificados. «automatico» restaura el DHCP (sin IP). IPs oficiales:
 *  - Cloudflare: https://developers.cloudflare.com/1.1.1.1/setup/
 *  - Google Public DNS: https://developers.google.com/speed/public-dns/docs/using
 *  - Quad9: https://quad9.net/service/service-addresses-and-features
 */
export const PROVEEDORES_DNS = [
  { id: 'automatico', nombre: 'Automático (DHCP)', ipv4: [], ipv6: [] },
  {
    id: 'cloudflare',
    nombre: 'Cloudflare',
    ipv4: ['1.1.1.1', '1.0.0.1'],
    ipv6: ['2606:4700:4700::1111', '2606:4700:4700::1001'],
  },
  {
    id: 'google',
    nombre: 'Google',
    ipv4: ['8.8.8.8', '8.8.4.4'],
    ipv6: ['2001:4860:4860::8888', '2001:4860:4860::8844'],
  },
  {
    id: 'quad9',
    nombre: 'Quad9',
    ipv4: ['9.9.9.9', '149.112.112.112'],
    ipv6: ['2620:fe::fe', '2620:fe::9'],
  },
] as const satisfies readonly ProveedorDnsDef[];

export type ProveedorDnsId = (typeof PROVEEDORES_DNS)[number]['id'];

/** Tope de interfaces por lote (coincide con el límite del IPC). */
export const MAX_INTERFACES_DNS = 16;

const GUID_RE =
  /^\{?[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}\}?$/;
const IPV4_RE = /^\d{1,3}(\.\d{1,3}){3}$/;
const IPV6_RE = /^[0-9a-fA-F:]{2,45}$/;

/** Una IP válida para restaurar desde el estado guardado (DATO): v4 con octetos ≤255, o v6. */
export function ipValida(p: string): boolean {
  if (typeof p !== 'string') return false;
  if (IPV4_RE.test(p)) return p.split('.').every((o) => Number(o) <= 255);
  return IPV6_RE.test(p) && p.includes(':');
}

/** Solo se ofrecen interfaces físicas, activas (Up) y que no sean VPN/túnel. */
export function interfazUsable(i: InterfazDns): boolean {
  return i.fisica && i.arriba && !i.tunel;
}

function mismasIps(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  const x = [...a].sort();
  const y = [...b].sort();
  return x.every((v, k) => v === y[k]);
}

/** Qué proveedor coincide con el DNS configurado de una interfaz (o null si es personalizado). */
export function proveedorActual(i: InterfazDns): ProveedorDnsId | null {
  if (i.dnsIPv4.length === 0 && i.dnsIPv6.length === 0) return 'automatico';
  for (const p of PROVEEDORES_DNS) {
    if (p.id === 'automatico') continue;
    if (mismasIps(i.dnsIPv4, p.ipv4) && (i.dnsIPv6.length === 0 || mismasIps(i.dnsIPv6, p.ipv6))) {
      return p.id as ProveedorDnsId;
    }
  }
  return null;
}

export interface ProveedorOfrecido {
  id: ProveedorDnsId;
  nombre: string;
}

export interface InterfazOfrecida {
  /** GUID de la interfaz: el id estable con el que el renderer la elige. */
  id: string;
  nombre: string;
  /** Proveedor que coincide con el DNS actual, o null si es personalizado. */
  proveedor: ProveedorDnsId | null;
  ipv4: string[];
  ipv6: string[];
}

export interface ListadoDns {
  proveedores: ProveedorOfrecido[];
  interfaces: InterfazOfrecida[];
}

/** El nombre de la interfaz lo rellena el NÚCLEO desde la enumeración viva, nunca el renderer. */
export interface DatosConfirmarDns {
  proveedor: ProveedorDnsId;
  interfaces: { id: string; nombre: string }[];
}

export type ConfirmadorDns = (datos: DatosConfirmarDns) => Promise<boolean>;

export interface ResultadoDnsSistema {
  aplicadas: number;
  /** `true` si no se hizo nada por estar en el entorno aislado. */
  aislado: boolean;
  /** `true` si no se aplicó por falta de confirmación (sin confirmador o contestó que no). */
  denegado: boolean;
  /** Motivo si la escritura elevada falló o se canceló el UAC. */
  motivo?: 'cancelado' | 'tiempo' | 'error';
}

/** Estado previo de UNA interfaz (DATO; se revalida al restaurar). */
export interface EstadoDnsInterfaz {
  guid: string;
  indice: number;
  nombre: string;
  ipv4: string[];
  ipv6: string[];
}

export interface EstadoDns {
  version: 1;
  fecha: string;
  interfaces: Record<string, EstadoDnsInterfaz>;
}

export interface DepsServidoresDns {
  plataforma: Pick<PlataformaCompleta, 'listarDns' | 'aplicarDns'>;
  guardarEstado: (e: EstadoDns) => Promise<void>;
  cargarEstado: () => Promise<EstadoDns | null>;
  borrarEstado: () => Promise<void>;
  /** `true` en el entorno aislado: solo se lista. */
  aislado?: () => boolean;
  ahora?: () => number;
}

export class ServidoresDns {
  private confirmador: ConfirmadorDns | null = null;

  constructor(private readonly d: DepsServidoresDns) {}

  fijarConfirmador(fn: ConfirmadorDns): void {
    this.confirmador = fn;
  }

  private aislado(): boolean {
    return this.d.aislado?.() ?? false;
  }

  async listar(): Promise<ListadoDns> {
    const interfaces = (await this.d.plataforma.listarDns()).filter(interfazUsable);
    return {
      proveedores: PROVEEDORES_DNS.map((p) => ({ id: p.id, nombre: p.nombre })),
      interfaces: interfaces.map((i) => ({
        id: i.guid,
        nombre: i.nombre,
        proveedor: proveedorActual(i),
        ipv4: [...i.dnsIPv4],
        ipv6: [...i.dnsIPv6],
      })),
    };
  }

  async hayEstado(): Promise<boolean> {
    const e = await this.d.cargarEstado();
    return !!e && Object.keys(e.interfaces).length > 0;
  }

  /**
   * Aplica un proveedor a las interfaces elegidas (por GUID). Vuelve a enumerar en vivo, guarda el
   * estado previo, pide confirmación nativa y eleva (un UAC). `confirmado` debe ser literalmente
   * `true`. En el entorno aislado no cambia nada.
   */
  async aplicar(
    proveedorId: string,
    interfazIds: readonly string[],
    confirmado: true,
  ): Promise<ResultadoDnsSistema> {
    if (confirmado !== true) {
      throw new ErrorWolf('dns.sin_confirmar', 'Falta la confirmación del cambio de DNS.');
    }
    const prov = this.validarProveedor(proveedorId);
    const ids = this.validarIds(interfazIds);
    if (this.aislado()) return { aplicadas: 0, aislado: true, denegado: false };

    const vivas = (await this.d.plataforma.listarDns()).filter(interfazUsable);
    const porGuid = new Map(vivas.map((i) => [i.guid, i]));
    const objetivos = ids
      .map((id) => porGuid.get(id))
      .filter((i): i is InterfazDns => i !== undefined);
    if (objetivos.length === 0) return { aplicadas: 0, aislado: false, denegado: false };

    if (!this.confirmador) return { aplicadas: 0, aislado: false, denegado: true };
    const ok = await this.confirmador({
      proveedor: prov.id as ProveedorDnsId,
      interfaces: objetivos.map((i) => ({ id: i.guid, nombre: i.nombre })),
    });
    if (!ok) return { aplicadas: 0, aislado: false, denegado: true };

    await this.guardarPrevio(objetivos);

    const ips = [...prov.ipv4, ...prov.ipv6];
    const items: AplicacionDns[] = objetivos.map((i) => ({ indice: i.indice, ips }));
    const r = await this.d.plataforma.aplicarDns(items);
    if (!r.ok) {
      return {
        aplicadas: 0,
        aislado: false,
        denegado: false,
        motivo: r.motivo === 'cancelado' || r.motivo === 'tiempo' ? r.motivo : 'error',
      };
    }
    return { aplicadas: objetivos.length, aislado: false, denegado: false };
  }

  /** Restaura el estado previo guardado (lo que había: lista por familia o automático/DHCP). */
  async deshacer(): Promise<ResultadoDnsSistema> {
    if (this.aislado()) return { aplicadas: 0, aislado: true, denegado: false };
    const estado = await this.d.cargarEstado();
    if (!estado || Object.keys(estado.interfaces).length === 0) {
      return { aplicadas: 0, aislado: false, denegado: false };
    }
    const vivas = (await this.d.plataforma.listarDns()).filter(interfazUsable);
    const porGuid = new Map(vivas.map((i) => [i.guid, i]));
    const items: AplicacionDns[] = [];
    for (const g of Object.values(estado.interfaces)) {
      const viva = porGuid.get(g.guid);
      if (!viva) continue; // la interfaz ya no está: no se toca
      const ips = [...(g.ipv4 ?? []), ...(g.ipv6 ?? [])].filter(ipValida);
      items.push({ indice: viva.indice, ips }); // vacío => automático (DHCP)
    }
    if (items.length === 0) {
      await this.d.borrarEstado();
      return { aplicadas: 0, aislado: false, denegado: false };
    }
    const r = await this.d.plataforma.aplicarDns(items);
    if (!r.ok) {
      return {
        aplicadas: 0,
        aislado: false,
        denegado: false,
        motivo: r.motivo === 'cancelado' || r.motivo === 'tiempo' ? r.motivo : 'error',
      };
    }
    await this.d.borrarEstado();
    return { aplicadas: items.length, aislado: false, denegado: false };
  }

  private async guardarPrevio(objetivos: readonly InterfazDns[]): Promise<void> {
    const anterior = await this.d.cargarEstado();
    const estado: EstadoDns = {
      version: 1,
      fecha: new Date(this.d.ahora?.() ?? Date.now()).toISOString(),
      interfaces: {},
    };
    if (anterior) {
      for (const [g, v] of Object.entries(anterior.interfaces)) estado.interfaces[g] = v;
    }
    // Un GUID ya guardado CONSERVA su previo original (no se pisa con el ya modificado).
    for (const i of objetivos) {
      if (!Object.hasOwn(estado.interfaces, i.guid)) {
        estado.interfaces[i.guid] = {
          guid: i.guid,
          indice: i.indice,
          nombre: i.nombre,
          ipv4: [...i.dnsIPv4],
          ipv6: [...i.dnsIPv6],
        };
      }
    }
    await this.d.guardarEstado(estado);
  }

  private validarProveedor(id: string): ProveedorDnsDef {
    const p = PROVEEDORES_DNS.find((x) => x.id === id);
    if (!p) {
      throw new ErrorWolf('dns.proveedor_invalido', `Proveedor DNS desconocido: ${String(id)}.`);
    }
    return p;
  }

  private validarIds(ids: readonly string[]): string[] {
    if (!Array.isArray(ids) || ids.length === 0) {
      throw new ErrorWolf('dns.id_invalido', 'No hay ninguna interfaz elegida.');
    }
    const unicos: string[] = [];
    const vistos = new Set<string>();
    for (const id of ids) {
      if (typeof id !== 'string' || !GUID_RE.test(id)) {
        throw new ErrorWolf('dns.id_invalido', `Interfaz no válida: ${String(id)}.`);
      }
      const clave = id.toLowerCase();
      if (!vistos.has(clave)) {
        vistos.add(clave);
        unicos.push(id);
      }
    }
    if (unicos.length > MAX_INTERFACES_DNS) {
      throw new ErrorWolf('dns.id_invalido', 'Demasiadas interfaces.');
    }
    return unicos;
  }
}
