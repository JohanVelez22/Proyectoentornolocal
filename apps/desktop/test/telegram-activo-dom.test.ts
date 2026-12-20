// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { NDialogProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EstadoTelegram } from '@pel/core';
import SeccionTelegram from '../src/renderer/componentes/telegram/PestanaConexion.vue';
import { diccionarios } from '../src/renderer/i18n';

// G2i: el texto de debajo de «Telegram activado» sigue al interruptor real y a la conexión del
// servicio (antes decía siempre «Apagado…», incluso con el interruptor encendido y «Conectado»).

function estado(extra: Partial<EstadoTelegram> = {}): EstadoTelegram {
  return {
    activo: true,
    token: { configurada: true, final: '1234' },
    bot: { usuario: 'mi_bot', nombre: 'Mi bot' },
    conexion: 'conectado',
    codigoError: null,
    chat: null,
    pendientes: [],
    avisos: {} as EstadoTelegram['avisos'],
    proveedorIa: null,
    modeloLocal: null,
    ultimaRespuesta: null,
    limiteMinuto: 30,
    nubeAceptada: false,
    ignorados: 0,
    ultimoIgnorado: null,
    webhook: false,
    respuestaVoz: 'voz',
    vozRespuesta: null,
    seguridad: {
      pin: false,
      acciones: {
        encender: false,
        apagar: false,
        reiniciar: false,
        detener_proceso: false,
        git: false,
        captura: false,
        tunel: false,
        agenda: false,
      },
      restantes: 5,
      bloqueadoHasta: null,
      proximoBloqueoMin: 15,
      correo: null,
      codigoPendiente: null,
      solicitudesRestantes: 3,
      codigoRecuperacion: false,
      espera: null,
    },
    ...extra,
  };
}

const montados: { app: App; el: HTMLElement }[] = [];
let actual: EstadoTelegram;

beforeEach(() => {
  const api = {
    telegram: { estado: vi.fn(async () => actual), registro: vi.fn(async () => []) },
    lobo: { estado: vi.fn(async () => ({ proveedores: [] })) },
    on: vi.fn(() => () => undefined),
  };
  vi.stubGlobal('window', Object.assign(globalThis.window, { entorno: api }));
});
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  vi.unstubAllGlobals();
});

async function montar(e: EstadoTelegram): Promise<HTMLElement> {
  actual = e;
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () => h(NDialogProvider, null, () => h(SeccionTelegram))),
  });
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
  await vi.waitFor(() => expect(el.querySelector('[role="switch"]')).not.toBeNull());
  await nextTick();
  return el;
}

/** El texto de ayuda que acompaña al interruptor «Telegram activado». */
function ayudaDelInterruptor(el: HTMLElement): { encendido: boolean; texto: string } {
  const sw = el.querySelector<HTMLElement>('[role="switch"]')!;
  const fila = sw.closest('label')!;
  return {
    encendido: sw.getAttribute('aria-checked') === 'true',
    texto: fila.querySelector('small.ayuda')!.textContent!.trim(),
  };
}

const t = diccionarios.es.ajustes.telegram;

describe('Telegram activado: el texto sigue al interruptor y al servicio', () => {
  it('encendido y «Conectado»: no dice que está apagado y dice que está conectado', async () => {
    const el = await montar(estado({ activo: true, conexion: 'conectado' }));
    const { encendido, texto } = ayudaDelInterruptor(el);
    expect(encendido).toBe(true);
    expect(texto).not.toMatch(/apagado/i);
    expect(texto).toBe(t.activoAyudaConectado);
  });

  it('encendido pero sin conexión todavía: dice que aún no hay conexión', async () => {
    const el = await montar(estado({ activo: true, conexion: 'desconectado' }));
    const { encendido, texto } = ayudaDelInterruptor(el);
    expect(encendido).toBe(true);
    expect(texto).not.toMatch(/apagado/i);
    expect(texto).toBe(t.activoAyudaSinConexion);
  });

  it('encendido con error de conexión: tampoco dice «apagado»', async () => {
    const el = await montar(estado({ activo: true, conexion: 'error', codigoError: 'x.y' }));
    expect(ayudaDelInterruptor(el).texto).toBe(t.activoAyudaSinConexion);
  });

  it('apagado: dice que WolfCore Dev no se conecta a Telegram', async () => {
    const el = await montar(estado({ activo: false, conexion: 'desconectado' }));
    const { encendido, texto } = ayudaDelInterruptor(el);
    expect(encendido).toBe(false);
    expect(texto).toBe(t.activoAyuda);
    expect(texto).toMatch(/no se conecta/i);
  });
});
