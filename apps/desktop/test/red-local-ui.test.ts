// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createApp, h, nextTick, ref, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { RedLocal } from '../src/shared/api';
import RedParaTelefono from '../src/renderer/componentes/comun/RedParaTelefono.vue';
import { diccionarios, textos } from '../src/renderer/i18n';
import {
  etiquetaRed,
  hayRecomendada,
  ipElegida,
  opcionesDeRed,
} from '../src/renderer/utilidades/redLocal';
import { registrarIpc, type IpcMainLike, type NucleoIpc } from '../src/main/ipc';

/**
 * La red en la que se comparte algo para el teléfono (Compartir por FTP, un sitio en la red local,
 * su QR y la CA): la real primero, con un texto claro, y elegida por la persona si hay varias.
 */
const t = textos.r11.redes;
const red = (ip: string, extra: Partial<RedLocal> = {}): RedLocal => ({
  ip,
  adaptador: 'Wi-Fi',
  tipo: 'wifi',
  red: null,
  conPuerta: true,
  ...extra,
});

describe('cómo se dice cada red', () => {
  it('la dirección, el tipo con el nombre de la red y si es la recomendada', () => {
    expect(etiquetaRed(red('192.168.1.50', { red: 'MiCasa_5G' }), t, true)).toBe(
      '192.168.1.50 · Wi-Fi (MiCasa_5G) · recomendada',
    );
    // Sin nombre de red, el del adaptador; si no aporta nada (es el mismo que el tipo), no se repite.
    expect(etiquetaRed(red('10.0.0.7', { adaptador: 'Ethernet 2', tipo: 'ethernet' }), t)).toBe(
      '10.0.0.7 · Cable (Ethernet 2)',
    );
    expect(etiquetaRed(red('192.168.1.50'), t)).toBe('192.168.1.50 · Wi-Fi');
    expect(
      etiquetaRed(red('192.168.56.1', { adaptador: 'Otra', tipo: 'otro', conPuerta: false }), t),
    ).toBe('192.168.56.1 · Otra red (Otra) · sin salida a internet');
  });

  it('solo se recomienda la primera si de verdad es la red real', () => {
    const real = red('192.168.1.50');
    const otra = red('10.0.0.7', { tipo: 'ethernet', conPuerta: false });
    expect(hayRecomendada([real, otra])).toBe(true);
    expect(opcionesDeRed([real, otra], t).map((o) => o.label)).toEqual([
      '192.168.1.50 · Wi-Fi · recomendada',
      '10.0.0.7 · Cable (Wi-Fi) · sin salida a internet',
    ]);
    // Una sola: no hay nada que recomendar. Y si el sistema no sabe cuál sale a la red, tampoco.
    expect(hayRecomendada([real])).toBe(false);
    const sinDato = [
      red('192.168.1.50', { conPuerta: null }),
      red('10.0.0.7', { conPuerta: null }),
    ];
    expect(hayRecomendada(sinDato)).toBe(false);
    expect(opcionesDeRed(sinDato, t).every((o) => !o.label.includes(t.recomendada))).toBe(true);
  });

  it('al refrescar se conserva lo elegido si sigue existiendo; si no, la primera', () => {
    const l = [red('192.168.1.50'), red('10.0.0.7')];
    expect(ipElegida(l, '')).toBe('192.168.1.50');
    expect(ipElegida(l, '10.0.0.7')).toBe('10.0.0.7');
    expect(ipElegida(l, '10.8.0.2')).toBe('192.168.1.50');
    expect(ipElegida([], '10.0.0.7')).toBe('');
  });
});

describe('RedParaTelefono', () => {
  const montados: { app: App; el: HTMLElement }[] = [];
  afterEach(() => {
    for (const { app, el } of montados.splice(0)) {
      app.unmount();
      el.remove();
    }
    document.body.replaceChildren();
  });
  function montar(redes: RedLocal[], ip: string) {
    const elegida = ref(ip);
    const el = document.createElement('div');
    document.body.appendChild(el);
    const app = createApp({
      render: () =>
        h(RedParaTelefono, {
          redes,
          ip: elegida.value,
          'onUpdate:ip': (v: string) => (elegida.value = v),
        }),
    });
    app.mount(el);
    montados.push({ app, el });
    return { el, elegida };
  }

  it('con una sola red no hay nada que elegir, pero el consejo de la misma Wi-Fi sigue', async () => {
    const { el } = montar([red('192.168.1.50')], '192.168.1.50');
    await nextTick();
    expect(el.querySelector('[data-testid="red-telefono-elegir"]')).toBeNull();
    expect(el.querySelector('[data-testid="red-telefono-consejo"]')?.textContent).toBe(t.consejo);
  });

  it('con varias se elige, con la red real primero y dicha entera', async () => {
    const { el } = montar(
      [red('192.168.1.50', { red: 'MiCasa' }), red('10.0.0.7', { tipo: 'ethernet' })],
      '192.168.1.50',
    );
    await nextTick();
    const campo = el.querySelector('[data-testid="red-telefono-elegir"]');
    expect(campo?.textContent).toContain(textos.lan.ipEtiqueta);
    expect(campo?.textContent).toContain(t.elegir);
    expect(campo?.textContent).toContain('192.168.1.50 · Wi-Fi (MiCasa) · recomendada');
    expect(el.textContent).toContain(t.consejo);
  });
});

describe('quién usa la red elegida', () => {
  const leer = (r: string): string =>
    readFileSync(path.join(__dirname, '../src/renderer/componentes', r), 'utf8');

  it('compartir un sitio y el FTP de Compartir dejan elegir con el mismo componente', () => {
    const lan = leer('InterruptorLan.vue');
    expect(lan).toMatch(/<RedParaTelefono v-model:ip="ip" :redes="estado\.redes" \/>/);
    // Antes: un desplegable con la IP pelada, en el orden del sistema.
    expect(lan).not.toMatch(/label: x, value: x/);
    const ftp = leer('herramientas/CompartirFtp.vue');
    expect(ftp).toMatch(/<RedParaTelefono v-model:ip="ipRed" :redes="redes" \/>/);
    expect(ftp).toMatch(/api\(\)\.lan\.redes\(\)/);
  });

  it('los textos nuevos están en los 16 idiomas y no son los del español', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      const r = d.r11.redes;
      for (const v of [r.elegir, r.consejo, r.recomendada, r.sinSalida, r.tipos.otro]) {
        expect(v.length, id).toBeGreaterThan(1);
      }
      expect(r.consejo, id).toMatch(/Wi-?Fi|WLAN|wifi/i);
      expect(r.consejo, id).toContain('VPN');
      if (id !== 'es') expect(r.consejo, id).not.toBe(diccionarios.es.r11.redes.consejo);
    }
  });

  it('el canal lan.redes entrega las redes del núcleo', async () => {
    const canales = new Map<string, (e: unknown, ...a: unknown[]) => unknown>();
    const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn as never) };
    const redes = [red('192.168.1.50')];
    const nucleo = {
      eventos: { on: () => () => undefined },
      redesLocales: vi.fn(async () => redes),
    } as unknown as NucleoIpc;
    registrarIpc(
      nucleo,
      ipcMain,
      { isDestroyed: () => false, webContents: { send: () => undefined } },
      {} as never,
    );
    expect(await canales.get('entorno:lan.redes')!({})).toEqual({ ok: true, valor: redes });
  });
});
