// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createPinia } from 'pinia';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import PanelWhatsApp from '../src/renderer/componentes/remoto/PanelWhatsApp.vue';
import { diccionarios } from '../src/renderer/i18n';
import { GRUPOS_NAV } from '../src/renderer/navegacion';
import { CANAL_WHATSAPP, PANTALLAS, PESTANAS_TELEGRAM } from '../src/renderer/rutas';
import { puntuar } from '../src/renderer/utilidades/paleta';

/**
 * P11: «Control remoto» (Telegram y WhatsApp) y el asistente de WhatsApp. Sin red y sin mensajes
 * reales: la API de la ventana es un doble.
 */

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});
const esperar = async (): Promise<void> => {
  for (let i = 0; i < 6; i++) {
    await nextTick();
    await new Promise((r) => setTimeout(r, 0));
  }
};
const fuente = (...p: string[]): string =>
  readFileSync(path.join(__dirname, '..', 'src', 'renderer', ...p), 'utf8');

const estado = (c: Record<string, unknown> = {}, token = false) => ({
  config: {
    activo: false,
    idNumero: null,
    idCuenta: null,
    destino: null,
    version: 'v25.0',
    plantilla: { nombre: 'wolfcore_aviso', idioma: 'es' },
    avisos: { 'servicio-caido': true, github: false },
    numero: null,
    plantillaEstado: null,
    probado: false,
    ...c,
  },
  token: { configurada: token, final: token ? 'zzzz' : null },
  ultimoEnvio: null,
  omitidos: 0,
});
const LISTO = {
  idNumero: '106540352242922',
  idCuenta: '102290129340398',
  destino: '573001234567',
  numero: { telefono: '+1 555 010 0000', nombre: 'Empresa' },
};

async function montar(inicial: unknown) {
  const whatsapp = {
    estado: vi.fn(async () => inicial),
    // «Conversar» tiene sus pruebas aparte (ronda-20-dic-dom).
    conversacion: vi.fn(() => new Promise(() => undefined)),
    configurar: vi.fn(async () => inicial),
    guardarToken: vi.fn(async () => inicial),
    borrarToken: vi.fn(async () => inicial),
    comprobar: vi.fn(async () => inicial),
    probarEnvio: vi.fn(async () => inicial),
    desvincular: vi.fn(async () => inicial),
  };
  const api = {
    whatsapp,
    on: () => () => undefined,
    sistema: { abrirUrl: vi.fn(async () => undefined) },
  };
  (window as unknown as { entorno: unknown }).entorno = api;
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(PanelWhatsApp))),
      ),
  });
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  return { el, api };
}
const q = (el: ParentNode, id: string): HTMLElement | null =>
  el.querySelector(`[data-testid="${id}"]`);
const paso = (el: HTMLElement, id: string): string | null =>
  el.querySelector(`[data-paso="${id}"]`)?.getAttribute('data-estado') ?? null;

describe('Control remoto (P11)', () => {
  it('conserva la ruta, el nombre y el sitio en la navegación; WhatsApp vive en /telegram/whatsapp', () => {
    const p = PANTALLAS.find((x) => x.name === 'telegram')!;
    expect(p.seccion).toBe('telegram');
    expect(p.path.startsWith('/telegram/:pestana(')).toBe(true);
    for (const x of [...PESTANAS_TELEGRAM, CANAL_WHATSAPP]) expect(p.path).toContain(x);
    expect(GRUPOS_NAV.flatMap((g) => g.secciones)).toContain('telegram');
    expect(diccionarios['es'].nav.telegram).toBe('Control remoto');
    expect(diccionarios['en'].nav.telegram).toBe('Remote control');
  });

  it('la paleta lo encuentra por «telegram» y por «whatsapp» en cualquier idioma', () => {
    const m = fuente('componentes', 'PaletaComandos.vue').match(
      /claves: k === 'telegram' \? '([^']+)' : k/,
    );
    expect(m).not.toBeNull();
    for (const id of Object.keys(diccionarios)) {
      const titulo = (diccionarios as unknown as Record<string, { nav: { telegram: string } }>)[id]!
        .nav.telegram;
      const c = { titulo, claves: m![1]! };
      expect(puntuar(c, 'telegram'), id).not.toBeNull();
      expect(puntuar(c, 'whatsapp'), id).not.toBeNull();
    }
  });

  it('la pantalla ofrece los dos canales y pinta WhatsApp con el asistente común', () => {
    const v = fuente('vistas', 'Telegram.vue');
    expect(v).toMatch(/data-canal="telegram"/);
    expect(v).toMatch(/data-canal="whatsapp"/);
    expect(v).toMatch(/<PanelWhatsApp \/>/);
    const panel = fuente('componentes', 'remoto', 'PanelWhatsApp.vue');
    expect(panel).toMatch(/<AsistentePasos/);
    // La ventana no habla con WhatsApp: ninguna biblioteca que automatice WhatsApp Web.
    expect(panel).not.toMatch(/whatsapp-web|baileys|wppconnect|venom/i);
  });
});

describe('Asistente de WhatsApp (P11)', () => {
  it('sin configurar: explica qué cuesta y qué necesita, y el primer paso es el que toca', async () => {
    const { el } = await montar(estado());
    expect(q(el, 'whatsapp-costes')?.textContent).toContain('Meta cobra');
    expect(q(el, 'whatsapp-conversar')).not.toBeNull();
    expect(paso(el, 'cuenta')).toBe('pendiente');
    expect(el.querySelector('[data-paso="cuenta"]')?.getAttribute('aria-current')).toBe('step');
    expect(q(el, 'whatsapp-id-numero')).not.toBeNull();
    // Nada guardado todavía: no hay nada que quitar.
    expect(q(el, 'whatsapp-desvincular')).toBeNull();
    expect((q(el, 'whatsapp-guardar-cuenta') as HTMLButtonElement).disabled).toBe(true);
  });

  it('los pasos salen del estado guardado; el token nunca se pinta', async () => {
    const { el } = await montar(estado({ ...LISTO }, true));
    expect(paso(el, 'cuenta')).toBe('hecho');
    expect(paso(el, 'token')).toBe('hecho');
    expect(paso(el, 'destino')).toBe('hecho');
    expect(paso(el, 'prueba')).toBe('pendiente');
    expect(q(el, 'whatsapp-probar')).not.toBeNull();
    expect(el.textContent).toContain('+1 555 010 0000');
    expect(el.querySelector('input[type="password"]')).toBeNull();
  });

  it('la prueba es un mensaje real: pide confirmación y solo entonces llama con confirmado = true', async () => {
    const { el, api } = await montar(estado({ ...LISTO }, true));
    q(el, 'whatsapp-probar')!.click();
    await esperar();
    expect(api.whatsapp.probarEnvio).not.toHaveBeenCalled();
    const dialogo = document.querySelector('.n-dialog')!;
    expect(dialogo.textContent).toContain('+573001234567');
    (dialogo.querySelector('.n-dialog__action .n-button--warning-type') as HTMLElement).click();
    await esperar();
    expect(api.whatsapp.probarEnvio).toHaveBeenCalledTimes(1);
    const [cual, ejemplo, confirmado] = api.whatsapp.probarEnvio.mock.calls[0] as unknown as [
      string,
      { titulo: string },
      boolean,
    ];
    expect(cual).toBe('meta');
    expect(ejemplo.titulo).not.toBe('');
    expect(confirmado).toBe(true);
  });

  it('la plantilla va lista para copiar y un rechazo dice qué hacer', async () => {
    const { el } = await montar(
      estado({ ...LISTO, probado: true, plantillaEstado: 'NO_EXISTE' }, true),
    );
    expect(paso(el, 'plantilla')).toBe('error');
    const cuerpo = q(el, 'whatsapp-plantilla-cuerpo')!.textContent!;
    expect(cuerpo).toContain('{{1}}');
    expect(cuerpo).toContain('{{2}}');
    // Meta rechaza las plantillas que empiezan o terminan por una variable.
    expect(cuerpo.trim()).not.toMatch(/^\{\{|\}\}$/);
    expect(el.querySelector('[data-paso-error]')?.textContent).toContain('nombre exacto');
    // Sin aprobar no se ofrece probar con ella.
    expect(q(el, 'whatsapp-probar-plantilla')).toBeNull();
  });

  it('con todo hecho: encendido, tipos de aviso y «Quitar WhatsApp»', async () => {
    const { el, api } = await montar({
      ...estado({ ...LISTO, probado: true, plantillaEstado: 'APPROVED', activo: true }, true),
      ultimoEnvio: { fecha: '2026-12-14T10:00:00.000Z', ok: false, codigo: 'whatsapp.limite' },
      omitidos: 3,
    });
    for (const id of ['cuenta', 'token', 'destino', 'prueba', 'plantilla', 'activar']) {
      expect(paso(el, id), id).toBe('hecho');
    }
    expect(q(el, 'whatsapp-tipos')!.querySelectorAll('[data-tipo]')).toHaveLength(2);
    expect(q(el, 'whatsapp-ultimo')!.textContent).toContain('Meta limitó');
    expect(q(el, 'whatsapp-omitidos')!.textContent).toContain('3');
    q(el, 'whatsapp-desvincular')!.click();
    await esperar();
    expect(api.whatsapp.desvincular).not.toHaveBeenCalled();
  });

  it('las plantillas de los 16 idiomas conservan las dos variables y no empiezan ni acaban con una', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      const c = (d as unknown as { p11d: { remoto: { plantillaCuerpo: string } } }).p11d.remoto
        .plantillaCuerpo;
      expect(c, id).toContain('{{1}}');
      expect(c, id).toContain('{{2}}');
      expect(c.trim(), id).not.toMatch(/^\{\{|\}\}$/);
      expect(c.length, id).toBeLessThanOrEqual(1024);
    }
  });
});
