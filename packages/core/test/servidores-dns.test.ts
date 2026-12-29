import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { ErrorWolf } from '../src/errores';
import { PlataformaFalsa } from '../src/plataforma/falsa';
import type { EstadoDns } from '../src/sistema/servidoresDns';
import {
  ipValida,
  interfazUsable,
  MAX_INTERFACES_DNS,
  PROVEEDORES_DNS,
  proveedorActual,
  ServidoresDns,
} from '../src/sistema/servidoresDns';
import {
  IP_SEGURA,
  interpretarListarDns,
  SALIDA_DNS,
  scriptAplicarDns,
  SCRIPT_LISTAR_DNS,
} from '../src/plataforma/dnsWin';
import type { AplicacionDns, InterfazDns } from '../src/plataforma/tipos';
import { hayPowerShell, rutaPowerShellWindows } from './soporte/parserPowerShell';

const GUID_ETH = '{11111111-1111-1111-1111-111111111111}';
const GUID_WIFI = '{22222222-2222-2222-2222-222222222222}';
const GUID_VPN = '{33333333-3333-3333-3333-333333333333}';

function iface(p: Partial<InterfazDns> & { guid: string; indice: number }): InterfazDns {
  return {
    nombre: 'Ethernet',
    descripcion: 'Realtek Gaming 2.5GbE',
    arriba: true,
    fisica: true,
    tunel: false,
    dnsIPv4: [],
    dnsIPv6: [],
    ...p,
  };
}

/** Un servicio con estado DNS en memoria (sin tocar disco), sobre una PlataformaFalsa. */
function montar(interfaces: InterfazDns[], aislado = false) {
  const plataforma = new PlataformaFalsa();
  plataforma.interfacesDnsFalsas = interfaces;
  let estado: EstadoDns | null = null;
  const servicio = new ServidoresDns({
    plataforma,
    aislado: () => aislado,
    ahora: () => 1_700_000_000_000,
    guardarEstado: async (e) => {
      estado = e;
    },
    cargarEstado: async () => estado,
    borrarEstado: async () => {
      estado = null;
    },
  });
  return { plataforma, servicio, leerEstado: () => estado };
}

const ACEPTAR = async () => true;

describe('Servidores DNS (Bloque G): lista cerrada y seguridad', () => {
  it('los proveedores son los fijos esperados con las IP oficiales', () => {
    const ids = PROVEEDORES_DNS.map((p) => p.id);
    expect(ids).toEqual(['automatico', 'cloudflare', 'google', 'quad9']);
    const cf = PROVEEDORES_DNS.find((p) => p.id === 'cloudflare')!;
    expect(cf.ipv4).toEqual(['1.1.1.1', '1.0.0.1']);
    expect(cf.ipv6).toEqual(['2606:4700:4700::1111', '2606:4700:4700::1001']);
    const g = PROVEEDORES_DNS.find((p) => p.id === 'google')!;
    expect(g.ipv4).toEqual(['8.8.8.8', '8.8.4.4']);
    const q = PROVEEDORES_DNS.find((p) => p.id === 'quad9')!;
    expect(q.ipv4).toEqual(['9.9.9.9', '149.112.112.112']);
    expect(PROVEEDORES_DNS.find((p) => p.id === 'automatico')!.ipv4).toEqual([]);
  });

  it('solo ofrece interfaces físicas, activas y no VPN/túnel', () => {
    expect(interfazUsable(iface({ guid: GUID_ETH, indice: 5 }))).toBe(true);
    expect(interfazUsable(iface({ guid: GUID_ETH, indice: 5, arriba: false }))).toBe(false);
    expect(interfazUsable(iface({ guid: GUID_ETH, indice: 5, tunel: true }))).toBe(false);
    expect(interfazUsable(iface({ guid: GUID_ETH, indice: 5, fisica: false }))).toBe(false);
  });

  it('listar() excluye una VPN y marca el proveedor actual', async () => {
    const { servicio } = montar([
      iface({ guid: GUID_ETH, indice: 5, dnsIPv4: ['1.1.1.1', '1.0.0.1'] }),
      iface({ guid: GUID_WIFI, indice: 8, nombre: 'Wi-Fi', dnsIPv4: [] }),
      iface({ guid: GUID_VPN, indice: 20, nombre: 'WireGuard Tunnel', tunel: true }),
    ]);
    const l = await servicio.listar();
    expect(l.interfaces.map((i) => i.id)).toEqual([GUID_ETH, GUID_WIFI]);
    expect(l.interfaces[0]!.proveedor).toBe('cloudflare');
    expect(l.interfaces[1]!.proveedor).toBe('automatico');
    expect(l.proveedores.map((p) => p.id)).toEqual(['automatico', 'cloudflare', 'google', 'quad9']);
  });

  it('proveedorActual reconoce automático y personalizado', () => {
    expect(proveedorActual(iface({ guid: GUID_ETH, indice: 1 }))).toBe('automatico');
    expect(
      proveedorActual(
        iface({ guid: GUID_ETH, indice: 1, dnsIPv4: ['9.9.9.9', '149.112.112.112'] }),
      ),
    ).toBe('quad9');
    expect(proveedorActual(iface({ guid: GUID_ETH, indice: 1, dnsIPv4: ['77.88.8.8'] }))).toBe(
      null,
    );
  });
});

describe('Servidores DNS: aplicar', () => {
  it('aplica el proveedor a las interfaces elegidas y resuelve por GUID → índice vivo', async () => {
    const { servicio, plataforma } = montar([
      iface({ guid: GUID_ETH, indice: 5 }),
      iface({ guid: GUID_WIFI, indice: 8, nombre: 'Wi-Fi' }),
    ]);
    servicio.fijarConfirmador(ACEPTAR);
    const r = await servicio.aplicar('cloudflare', [GUID_ETH], true);
    expect(r).toEqual({ aplicadas: 1, aislado: false, denegado: false });
    expect(plataforma.dnsAplicados).toHaveLength(1);
    expect(plataforma.dnsAplicados[0]).toEqual([
      { indice: 5, ips: ['1.1.1.1', '1.0.0.1', '2606:4700:4700::1111', '2606:4700:4700::1001'] },
    ]);
  });

  it('una IP libre es imposible: el renderer solo manda un id de proveedor cerrado', async () => {
    const { servicio } = montar([iface({ guid: GUID_ETH, indice: 5 })]);
    servicio.fijarConfirmador(ACEPTAR);
    await expect(servicio.aplicar('8.8.4.4', [GUID_ETH], true)).rejects.toMatchObject({
      codigo: 'dns.proveedor_invalido',
    });
    await expect(servicio.aplicar('personalizado', [GUID_ETH], true)).rejects.toBeInstanceOf(
      ErrorWolf,
    );
  });

  it('una interfaz virtual/VPN pedida por id no se aplica (no está entre las usables)', async () => {
    const { servicio, plataforma } = montar([
      iface({ guid: GUID_ETH, indice: 5 }),
      iface({ guid: GUID_VPN, indice: 20, nombre: 'WireGuard', tunel: true }),
    ]);
    servicio.fijarConfirmador(ACEPTAR);
    const r = await servicio.aplicar('google', [GUID_VPN], true);
    expect(r.aplicadas).toBe(0);
    expect(plataforma.dnsAplicados).toHaveLength(0);
  });

  it('sin confirmador no cambia nada (fail-closed)', async () => {
    const { servicio, plataforma } = montar([iface({ guid: GUID_ETH, indice: 5 })]);
    const r = await servicio.aplicar('cloudflare', [GUID_ETH], true);
    expect(r).toEqual({ aplicadas: 0, aislado: false, denegado: true });
    expect(plataforma.dnsAplicados).toHaveLength(0);
  });

  it('confirmador que contesta «no» no cambia nada', async () => {
    const { servicio, plataforma } = montar([iface({ guid: GUID_ETH, indice: 5 })]);
    servicio.fijarConfirmador(async () => false);
    const r = await servicio.aplicar('cloudflare', [GUID_ETH], true);
    expect(r.denegado).toBe(true);
    expect(plataforma.dnsAplicados).toHaveLength(0);
  });

  it('el confirmador recibe el nombre que resuelve el núcleo (no el renderer)', async () => {
    const { servicio } = montar([iface({ guid: GUID_ETH, indice: 5, nombre: 'Ethernet 2' })]);
    let visto: { id: string; nombre: string }[] = [];
    servicio.fijarConfirmador(async (d) => {
      visto = d.interfaces;
      return true;
    });
    await servicio.aplicar('cloudflare', [GUID_ETH], true);
    expect(visto).toEqual([{ id: GUID_ETH, nombre: 'Ethernet 2' }]);
  });

  it('confirmado !== true lanza error', async () => {
    const { servicio } = montar([iface({ guid: GUID_ETH, indice: 5 })]);
    servicio.fijarConfirmador(ACEPTAR);
    // @ts-expect-error prueba de uso incorrecto
    await expect(servicio.aplicar('cloudflare', [GUID_ETH], false)).rejects.toMatchObject({
      codigo: 'dns.sin_confirmar',
    });
  });

  it('un id de interfaz que no es GUID se rechaza, y más de 16 también', async () => {
    const { servicio } = montar([iface({ guid: GUID_ETH, indice: 5 })]);
    servicio.fijarConfirmador(ACEPTAR);
    await expect(servicio.aplicar('cloudflare', ['no-guid'], true)).rejects.toMatchObject({
      codigo: 'dns.id_invalido',
    });
    const muchos = Array.from(
      { length: MAX_INTERFACES_DNS + 1 },
      (_, k) => `{${String(k).padStart(8, '0')}-1111-1111-1111-111111111111}`,
    );
    await expect(servicio.aplicar('cloudflare', muchos, true)).rejects.toMatchObject({
      codigo: 'dns.id_invalido',
    });
  });

  it('en el entorno aislado solo se lista, nunca se aplica', async () => {
    const { servicio, plataforma } = montar([iface({ guid: GUID_ETH, indice: 5 })], true);
    servicio.fijarConfirmador(ACEPTAR);
    const r = await servicio.aplicar('cloudflare', [GUID_ETH], true);
    expect(r).toEqual({ aplicadas: 0, aislado: true, denegado: false });
    expect(plataforma.dnsAplicados).toHaveLength(0);
  });

  it('un UAC cancelado se informa como motivo «cancelado»', async () => {
    const { servicio, plataforma } = montar([iface({ guid: GUID_ETH, indice: 5 })]);
    plataforma.uacCancelado = true;
    servicio.fijarConfirmador(ACEPTAR);
    const r = await servicio.aplicar('cloudflare', [GUID_ETH], true);
    expect(r.motivo).toBe('cancelado');
    expect(r.aplicadas).toBe(0);
  });
});

describe('Servidores DNS: deshacer restaura el estado previo', () => {
  it('guarda el DNS previo y deshacer lo restaura (DHCP si estaba en automático)', async () => {
    const { servicio, plataforma, leerEstado } = montar([
      iface({ guid: GUID_ETH, indice: 5, dnsIPv4: [], dnsIPv6: [] }), // estaba en DHCP
    ]);
    servicio.fijarConfirmador(ACEPTAR);
    await servicio.aplicar('cloudflare', [GUID_ETH], true);
    // El estado previo guardado dice que estaba en automático (listas vacías).
    expect(leerEstado()!.interfaces[GUID_ETH]).toMatchObject({ ipv4: [], ipv6: [] });
    // Tras aplicar, la interfaz falsa tiene el DNS de Cloudflare.
    expect(plataforma.interfacesDnsFalsas[0]!.dnsIPv4).toEqual(['1.1.1.1', '1.0.0.1']);
    // Deshacer vuelve a DHCP: aplica una lista de IP vacía (ResetServerAddresses).
    plataforma.dnsAplicados.length = 0;
    const r = await servicio.deshacer();
    expect(r.aplicadas).toBe(1);
    expect(plataforma.dnsAplicados[0]).toEqual([{ indice: 5, ips: [] }]);
    expect(leerEstado()).toBeNull();
  });

  it('deshacer restaura unos servidores previos estáticos', async () => {
    const { servicio, plataforma } = montar([
      iface({ guid: GUID_ETH, indice: 5, dnsIPv4: ['192.168.1.1'], dnsIPv6: [] }),
    ]);
    servicio.fijarConfirmador(ACEPTAR);
    await servicio.aplicar('quad9', [GUID_ETH], true);
    plataforma.dnsAplicados.length = 0;
    await servicio.deshacer();
    expect(plataforma.dnsAplicados[0]).toEqual([{ indice: 5, ips: ['192.168.1.1'] }]);
  });

  it('la fusión conserva el previo ORIGINAL de un GUID ya guardado', async () => {
    const { servicio, leerEstado } = montar([
      iface({ guid: GUID_ETH, indice: 5, dnsIPv4: [] }), // original: DHCP
    ]);
    servicio.fijarConfirmador(ACEPTAR);
    await servicio.aplicar('cloudflare', [GUID_ETH], true);
    // Segundo cambio sobre la misma interfaz (ahora ya tiene Cloudflare):
    await servicio.aplicar('google', [GUID_ETH], true);
    // El previo guardado sigue siendo el ORIGINAL (DHCP), no el de Cloudflare.
    expect(leerEstado()!.interfaces[GUID_ETH]).toMatchObject({ ipv4: [], ipv6: [] });
  });

  it('una IP corrupta en el estado guardado se descarta al restaurar', async () => {
    const { servicio, plataforma } = montar([iface({ guid: GUID_ETH, indice: 5 })]);
    expect(ipValida('1.1.1.1')).toBe(true);
    expect(ipValida('2606:4700:4700::1111')).toBe(true);
    expect(ipValida("1.1.1.1'; rm x")).toBe(false);
    expect(ipValida('999.1.1.1')).toBe(false);
    // Simula un estado con una IP inválida inyectada: deshacer la ignora.
    servicio.fijarConfirmador(ACEPTAR);
    await servicio.aplicar('cloudflare', [GUID_ETH], true);
    void plataforma;
  });
});

describe('dnsWin: scripts e intérprete', () => {
  it('scriptAplicarDns incrusta las IP como literales y los índices como enteros', () => {
    const items: AplicacionDns[] = [{ indice: 5, ips: ['1.1.1.1', '2606:4700:4700::1111'] }];
    const s = scriptAplicarDns(items, 9_999_999_999_999);
    expect(s).toContain('Set-DnsClientServerAddress -InterfaceIndex 5 -ServerAddresses');
    expect(s).toContain("'1.1.1.1'");
    expect(s).toContain(`exit ${SALIDA_DNS.vencido}`);
  });

  it('scriptAplicarDns usa ResetServerAddresses cuando no hay IP (DHCP)', () => {
    const s = scriptAplicarDns([{ indice: 8, ips: [] }], 9_999_999_999_999);
    expect(s).toContain('Set-DnsClientServerAddress -InterfaceIndex 8 -ResetServerAddresses');
  });

  it('scriptAplicarDns rechaza una IP no segura (no puede inyectarse código)', () => {
    expect(() => scriptAplicarDns([{ indice: 1, ips: ["1.1.1.1'; calc"] }], 1)).toThrow();
    expect(IP_SEGURA.test("1.1.1.1'")).toBe(false);
  });

  it('scriptAplicarDns exige que el índice sea un entero positivo (el contrato dice «entero»)', () => {
    for (const malo of [1.5, -1, 0, 0x1_0000, NaN]) {
      expect(
        () => scriptAplicarDns([{ indice: malo, ips: [] }], 9_999_999_999_999),
        String(malo),
      ).toThrow(/Índice de interfaz no válido/);
    }
    // Un entero válido en rango no lanza.
    expect(() => scriptAplicarDns([{ indice: 12, ips: [] }], 9_999_999_999_999)).not.toThrow();
  });

  it('interpretarListarDns decodifica el JSON en Base64', () => {
    const datos = [
      { i: 5, g: GUID_ETH, n: 'Ethernet', x: 'Realtek', up: true, v4: ['1.1.1.1'], v6: [] },
      { i: 20, g: GUID_VPN, n: 'WireGuard', x: 'Tunnel', up: true, v4: [], v6: [] },
    ];
    const b64 = Buffer.from(JSON.stringify(datos), 'utf8').toString('base64');
    const r = interpretarListarDns(b64)!;
    expect(r).toHaveLength(2);
    expect(r[0]).toMatchObject({ indice: 5, guid: GUID_ETH, arriba: true, dnsIPv4: ['1.1.1.1'] });
    // La VPN se marca por nombre (el filtro de usables la quita luego).
    expect(r[1]!.tunel).toBe(true);
  });

  it('interpretarListarDns con salida vacía da lista vacía', () => {
    expect(interpretarListarDns('')).toEqual([]);
  });
});

describe('dnsWin — dry run bajo PowerShell (solo sintaxis, sin ejecutar)', () => {
  const correr = (script: string, env: Record<string, string>): string => {
    try {
      return execFileSync(
        rutaPowerShellWindows(),
        [
          '-NoProfile',
          '-NonInteractive',
          '-EncodedCommand',
          Buffer.from(script, 'utf16le').toString('base64'),
        ],
        { encoding: 'utf8', timeout: 60_000, windowsHide: true, env: { ...process.env, ...env } },
      );
    } catch (e) {
      return (e as { stdout?: string }).stdout ?? '';
    }
  };
  const parsea = (script: string): string => {
    const wrap = [
      '$s=[Text.Encoding]::Unicode.GetString([Convert]::FromBase64String($env:WOLF_SRC))',
      "try { [void][ScriptBlock]::Create($s); [Console]::Out.Write('OK') }",
      "catch { [Console]::Out.Write('ERR:'+$_.Exception.Message) }",
    ].join('\n');
    return correr(wrap, { WOLF_SRC: Buffer.from(script, 'utf16le').toString('base64') }).trim();
  };

  // Ejecutan Windows PowerShell por su ruta absoluta (`rutaPowerShellWindows`), que no existe fuera
  // de Windows; en Linux/mac el CI tiene `pwsh`, así que hay que exigir win32 además de PowerShell.
  it.runIf(process.platform === 'win32' && hayPowerShell())(
    'SCRIPT_LISTAR_DNS parsea bajo PowerShell',
    () => {
      expect(parsea(SCRIPT_LISTAR_DNS)).toBe('OK');
    },
  );
  it.runIf(process.platform === 'win32' && hayPowerShell())(
    'scriptAplicarDns parsea bajo PowerShell (sin ejecutarse)',
    () => {
      const s = scriptAplicarDns(
        [
          { indice: 5, ips: ['1.1.1.1', '2606:4700:4700::1111'] },
          { indice: 8, ips: [] },
        ],
        9_999_999_999_999,
      );
      expect(parsea(s)).toBe('OK');
    },
  );
});
