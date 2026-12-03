// @vitest-environment happy-dom
import { createPinia, setActivePinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createApp, h, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import TarjetaConexion from '../src/renderer/componentes/herramientas/TarjetaConexion.vue';
import type { ConexionRed, InterfazConexion } from '../src/shared/api';
import {
  enlaceTexto,
  ipPrincipal,
  mascaraDePrefijo,
  velocidadTexto,
} from '../src/renderer/utilidades/conexionRed';

/** «Su conexión» (Mi red) con la red simulada: nunca se leen datos reales del equipo. */

const WIFI: InterfazConexion = {
  indice: 12,
  nombre: 'Wi-Fi',
  descripcion: 'Adaptador Wi-Fi de prueba',
  tipo: 'wifi',
  velocidadRecepcionBps: 866_700_000,
  velocidadEnvioBps: 433_300_000,
  mac: 'a4:b1:c1:11:22:33',
  ipv4: [{ ip: '192.168.1.20', prefijo: 24 }],
  ipv6: [{ ip: '2001:db8:1::20', prefijo: 64 }],
  ipv6Local: ['fe80::a6b1:c1ff:fe11:2233'],
  puertaIpv4: '192.168.1.1',
  puertaIpv6: null,
  dns: ['192.168.1.1', '1.1.1.1'],
  dhcp: true,
  servidorDhcp: '192.168.1.1',
  concesionObtenida: '2026-12-02T08:00:00.000Z',
  concesionVence: '2026-12-03T08:00:00.000Z',
  perfil: 'privado',
  nombreRed: 'RedDePrueba',
  metrica: 50,
};
const VIRTUAL: InterfazConexion = {
  ...WIFI,
  indice: 30,
  nombre: 'vEthernet (WSL)',
  tipo: 'ethernet',
  ipv4: [{ ip: '172.20.0.1', prefijo: 20 }],
  ipv6: [],
  metrica: null,
  nombreRed: null,
};

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

async function montar(conexion: ConexionRed) {
  setActivePinia(createPinia());
  const api = {
    miRed: {
      conexion: vi.fn(async () => conexion),
      ipPublica: vi.fn(async () => ({ ip: '203.0.113.7', version: 4 })),
    },
    sistema: { copiar: vi.fn(async () => undefined) },
  };
  (window as unknown as { entorno: unknown }).entorno = api;
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(TarjetaConexion))),
      ),
  });
  app.mount(el);
  montados.push({ app, el });
  await vi.waitFor(() => expect(api.miRed.conexion).toHaveBeenCalledTimes(1));
  return { el, api };
}

const boton = (el: HTMLElement, id: string): HTMLButtonElement =>
  el.querySelector<HTMLButtonElement>(`[data-testid="${id}"]`)!;

describe('Su conexión en un DOM real', () => {
  it('se lee sola al abrir y muestra el adaptador, IPv4 con máscara, puerta, DNS y DHCP', async () => {
    const { el, api } = await montar({ enUso: WIFI, otras: [VIRTUAL] });
    await vi.waitFor(() =>
      expect(el.querySelector('[data-testid="mi-red-conexion-datos"]')).not.toBeNull(),
    );
    const texto = el.textContent!;
    expect(texto).toContain('Wi-Fi');
    expect(texto).toContain('RedDePrueba');
    expect(texto).toContain('192.168.1.20/24');
    expect(texto).toContain('255.255.255.0');
    expect(texto).toContain('2001:db8:1::20/64');
    expect(texto).toContain('fe80::a6b1:c1ff:fe11:2233');
    expect(texto).toContain('1.1.1.1');
    // Separador decimal del idioma de la interfaz (español: coma).
    expect(texto).toContain('↓ 866,7 Mbps');
    expect(el.querySelector('[data-testid="mi-red-conexion-asignacion"]')!.textContent).toMatch(
      /DHCP/,
    );
    expect(texto).toContain('Red privada');
    // La IP pública NO se consulta sola: hace falta el botón.
    expect(api.miRed.ipPublica).not.toHaveBeenCalled();
    expect(texto).toContain('api.ipify.org');
  });

  it('«Ver IP pública» consulta solo al pulsar, con la confirmación', async () => {
    const { el, api } = await montar({ enUso: WIFI, otras: [] });
    await vi.waitFor(() => expect(boton(el, 'mi-red-ver-ip-publica')).not.toBeNull());
    boton(el, 'mi-red-ver-ip-publica').click();
    await vi.waitFor(() =>
      expect(el.querySelector('[data-testid="mi-red-ip-publica"]')?.textContent).toBe(
        '203.0.113.7',
      ),
    );
    expect(api.miRed.ipPublica).toHaveBeenCalledWith(true);
  });

  it('«Copiar IP» copia la IPv4 en uso y «Actualizar» vuelve a leer', async () => {
    const { el, api } = await montar({ enUso: WIFI, otras: [] });
    await vi.waitFor(() => expect(boton(el, 'mi-red-conexion-copiar').disabled).toBe(false));
    boton(el, 'mi-red-conexion-copiar').click();
    await vi.waitFor(() => expect(api.sistema.copiar).toHaveBeenCalledWith('192.168.1.20'));
    boton(el, 'mi-red-conexion-actualizar').click();
    await vi.waitFor(() => expect(api.miRed.conexion).toHaveBeenCalledTimes(2));
  });

  it('sin red: lo dice, «Copiar IP» desactivado y las otras conexiones a la vista', async () => {
    const { el } = await montar({ enUso: null, otras: [VIRTUAL] });
    await vi.waitFor(() =>
      expect(el.querySelector('[data-testid="mi-red-conexion-sin"]')).not.toBeNull(),
    );
    expect(boton(el, 'mi-red-conexion-copiar').disabled).toBe(true);
    expect(el.textContent).toContain('(1)');
  });

  it('IP fija: «Fija (manual)» y sin concesión; campo ausente = no se muestra', async () => {
    const fija: InterfazConexion = {
      ...WIFI,
      tipo: 'ethernet',
      dhcp: false,
      concesionVence: null,
      concesionObtenida: null,
      servidorDhcp: null,
      ipv6: [],
      ipv6Local: [],
      dns: [],
      nombreRed: null,
      perfil: null,
    };
    const { el } = await montar({ enUso: fija, otras: [] });
    await vi.waitFor(() =>
      expect(el.querySelector('[data-testid="mi-red-conexion-asignacion"]')).not.toBeNull(),
    );
    expect(el.querySelector('[data-testid="mi-red-conexion-asignacion"]')!.textContent).toContain(
      'Fija',
    );
    const dts = [...el.querySelectorAll('[data-testid="mi-red-conexion-datos"] dt')].map(
      (d) => d.textContent,
    );
    expect(dts).not.toContain('IPv6');
    expect(dts).not.toContain('Servidores DNS');
    expect(dts).not.toContain('Perfil de red');
  });
});

describe('Su conexión: cálculos y reglas', () => {
  it('máscara, IP principal y velocidad de enlace', () => {
    expect(mascaraDePrefijo(24)).toBe('255.255.255.0');
    expect(mascaraDePrefijo(20)).toBe('255.255.240.0');
    expect(mascaraDePrefijo(32)).toBe('255.255.255.255');
    expect(mascaraDePrefijo(0)).toBe('0.0.0.0');
    expect(ipPrincipal(WIFI)).toBe('192.168.1.20');
    expect(ipPrincipal({ ...WIFI, ipv4: [] })).toBe('2001:db8:1::20');
    expect(velocidadTexto(1_000_000_000, 'en-US')).toBe('1 Gbps');
    expect(velocidadTexto(866_700_000, 'en-US')).toBe('866.7 Mbps');
    expect(velocidadTexto(1_200_000_000, 'es-AR')).toBe('1,2 Gbps');
    expect(velocidadTexto(866_700_000, 'de-DE')).toBe('866,7 Mbps');
    expect(enlaceTexto({ ...WIFI, velocidadEnvioBps: 866_700_000 }, 'en-US')).toBe('866.7 Mbps');
    expect(enlaceTexto(WIFI, 'en-US')).toBe('↓ 866.7 Mbps · ↑ 433.3 Mbps');
    expect(enlaceTexto(WIFI, 'es-AR')).toBe('↓ 866,7 Mbps · ↑ 433,3 Mbps');
    expect(
      enlaceTexto({ ...WIFI, velocidadRecepcionBps: null, velocidadEnvioBps: null }),
    ).toBeNull();
  });

  it('la tarjeta no interpreta HTML, no importa Node ni lleva direcciones web', () => {
    const vue = readFileSync(
      join(
        __dirname,
        '..',
        'src',
        'renderer',
        'componentes',
        'herramientas',
        'TarjetaConexion.vue',
      ),
      'utf8',
    );
    expect(vue).not.toMatch(/v-html|innerHTML|from 'node:|https?:\/\//);
    expect(vue).toMatch(/api\(\)\.miRed\.ipPublica\(true\)/);
  });

  it('el canal de la IP pública exige la confirmación y no hay otro camino a la red', () => {
    const ipc = readFileSync(join(__dirname, '..', 'src', 'main', 'ipc.ts'), 'utf8');
    expect(ipc).toMatch(
      /'miRed\.ipPublica': \(n, _s, confirmacion\) =>\s*n\.miRed\.ipPublica\(confirmado\(confirmacion\)\)/,
    );
    expect(ipc).toMatch(/'miRed\.conexion': \(n\) => n\.miRed\.conexion\(\)/);
  });
});
