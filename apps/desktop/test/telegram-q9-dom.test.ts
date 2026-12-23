// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App, type Component } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EntradaRegistroTelegram, EstadoTelegram, EventoTelegram } from '@pel/core';
import PestanaConexion from '../src/renderer/componentes/telegram/PestanaConexion.vue';
import PestanaConversacion from '../src/renderer/componentes/telegram/PestanaConversacion.vue';
import PestanaEventos from '../src/renderer/componentes/telegram/PestanaEventos.vue';
import PestanaModelo from '../src/renderer/componentes/telegram/PestanaModelo.vue';
import { diccionarios } from '../src/renderer/i18n';

/**
 * Q9 (DOM): pasos de la conexión con su estado real, aviso de mensajes que no son /start,
 * webhook, mensaje de prueba, vista de chat, tabla de eventos y respuesta con voz. El puente
 * (`window.entorno`) es un doble: nada sale a la red ni a Telegram.
 */
const tq = diccionarios.es.telegramPantalla.q9;
const t = diccionarios.es.ajustes.telegram;
const te = diccionarios.es.telegramPantalla.eventos;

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

const CHAT = { id: 55, nombre: 'Ana', usuario: 'ana', fecha: '2026-12-01T10:00:00.000Z' };

const montados: { app: App; el: HTMLElement }[] = [];
let actual: EstadoTelegram;
let registro: EntradaRegistroTelegram[] = [];
let eventos: EventoTelegram[] = [];
let api: ReturnType<typeof crearApi>;

function crearApi() {
  return {
    telegram: {
      estado: vi.fn(async () => actual),
      registro: vi.fn(async () => registro),
      eventos: vi.fn(async () => eventos),
      probarEnvio: vi.fn(async () => undefined),
      quitarWebhook: vi.fn(async () => undefined),
      configurar: vi.fn(async () => undefined),
      probar: vi.fn(async () => ({ usuario: 'mi_bot', nombre: 'Mi bot' })),
    },
    sistema: { abrirUrl: vi.fn(async () => undefined) },
    lobo: {
      estado: vi.fn(async () => ({
        local: { disponible: false, modelo: null },
        locales: [],
        ollama: 'apagado',
        lmstudio: 'desconocido',
        proveedores: [{ id: 'openrouter', nombre: 'OpenRouter', modelo: 'x', sale: true }],
      })),
    },
    on: vi.fn(() => () => undefined),
  };
}

beforeEach(() => {
  api = crearApi();
  registro = [];
  eventos = [];
  localStorage.clear();
  vi.stubGlobal('window', Object.assign(globalThis.window, { entorno: api }));
});
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.innerHTML = '';
  vi.unstubAllGlobals();
});

async function montar(c: Component, e: EstadoTelegram): Promise<HTMLElement> {
  actual = e;
  const el = document.createElement('div');
  document.body.appendChild(el);
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'inicio', component: { render: () => null } },
      { path: '/telegram/:pestana?', name: 'telegram', component: { render: () => null } },
      { path: '/ia/:pestana?/:motor?', name: 'ia', component: { render: () => null } },
      { path: '/registros', name: 'registros', component: { render: () => null } },
    ],
  });
  const app = createApp({
    render: () =>
      h(NMessageProvider, null, () =>
        h(NNotificationProvider, null, () => h(NDialogProvider, null, () => h(c))),
      ),
  });
  app.use(createPinia());
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  await vi.waitFor(() =>
    expect(
      api.telegram.estado.mock.calls.length + api.telegram.eventos.mock.calls.length,
    ).toBeGreaterThan(0),
  );
  await nextTick();
  await nextTick();
  return el;
}

const boton = (raiz: ParentNode, texto: string): HTMLButtonElement | undefined =>
  [...raiz.querySelectorAll<HTMLButtonElement>('button')].find(
    (b) => b.textContent?.trim() === texto,
  );
const pasos = (el: HTMLElement) =>
  [...el.querySelectorAll<HTMLElement>('[data-paso]')].map((p) => ({
    id: p.dataset['paso'],
    hecho: p.dataset['hecho'] === 'true',
    actual: p.classList.contains('actual'),
  }));

describe('Conexión: los pasos dicen dónde está y qué falta', () => {
  it('sin token: el primer paso es el actual y explica qué hacer', async () => {
    const el = await montar(
      PestanaConexion,
      estado({ token: { configurada: false, final: null }, activo: false, bot: null }),
    );
    await vi.waitFor(() => expect(pasos(el)).toHaveLength(4));
    expect(pasos(el)[0]).toEqual({ id: 'token', hecho: false, actual: true });
    expect(el.querySelector('[data-paso="token"]')!.textContent).toContain(tq.pasos.tokenSiguiente);
  });

  it('encendido y conectado sin /start: el paso 3 abre t.me/<bot> y copia /start', async () => {
    const el = await montar(PestanaConexion, estado());
    await vi.waitFor(() => expect(pasos(el)).toHaveLength(4));
    expect(pasos(el).map((p) => p.hecho)).toEqual([true, true, false, false]);
    expect(pasos(el)[2]!.actual).toBe(true);
    expect(el.querySelector('[data-paso="start"]')!.textContent).toContain('@mi_bot');
    boton(el, tq.pasos.abrirTelegram)!.click();
    expect(api.sistema.abrirUrl).toHaveBeenCalledWith('https://t.me/mi_bot');
    expect(boton(el, tq.pasos.copiarStart)).toBeDefined();
  });

  it('un nombre de bot raro no se enlaza', async () => {
    const el = await montar(PestanaConexion, estado({ bot: { usuario: 'x/../y', nombre: 'x' } }));
    await vi.waitFor(() => expect(pasos(el)).toHaveLength(4));
    expect(el.querySelector('[data-testid="telegram-abrir-bot"]')).toBeNull();
  });

  it('encendido pero sin conexión: el paso 2 es el actual', async () => {
    const el = await montar(PestanaConexion, estado({ conexion: 'desconectado' }));
    await vi.waitFor(() => expect(pasos(el)).toHaveLength(4));
    expect(pasos(el)[1]).toEqual({ id: 'encender', hecho: false, actual: true });
  });

  it('con una solicitud pendiente: falta confirmar en la app; con chat, todo listo', async () => {
    const el = await montar(
      PestanaConexion,
      estado({ pendientes: [{ id: 70, nombre: 'Ana', usuario: 'ana', fecha: CHAT.fecha }] }),
    );
    await vi.waitFor(() => expect(pasos(el)).toHaveLength(4));
    expect(pasos(el)[3]).toEqual({ id: 'confirmar', hecho: false, actual: true });
    expect(el.querySelector('[data-paso="confirmar"]')!.textContent).toContain(t.aprobar);
    const listo = await montar(PestanaConexion, estado({ chat: CHAT }));
    await vi.waitFor(() => expect(pasos(listo).every((p) => p.hecho)).toBe(true));
    expect(listo.textContent).toContain(tq.pasos.listo);
  });

  it('avisa de un mensaje que no era /start (quién, sin el texto)', async () => {
    const el = await montar(
      PestanaConexion,
      estado({ ultimoIgnorado: { usuario: 'pepe', fecha: CHAT.fecha } }),
    );
    await vi.waitFor(() =>
      expect(el.querySelector('[data-testid="telegram-ignorado"]')).not.toBeNull(),
    );
    expect(el.querySelector('[data-testid="telegram-ignorado"]')!.textContent!.trim()).toBe(
      tq.ignorado.replace('{usuario}', '@pepe'),
    );
  });

  it('«Comprobar token» y «Enviar mensaje de prueba» (solo con chat vinculado)', async () => {
    const sin = await montar(PestanaConexion, estado());
    await vi.waitFor(() => expect(boton(sin, tq.comprobarToken)).toBeDefined());
    expect(boton(sin, t.probar)).toBeUndefined();
    expect(
      sin.querySelector<HTMLButtonElement>('[data-testid="telegram-enviar-prueba"]')!.disabled,
    ).toBe(true);
    const con = await montar(PestanaConexion, estado({ chat: CHAT }));
    await vi.waitFor(() =>
      expect(
        con.querySelector<HTMLButtonElement>('[data-testid="telegram-enviar-prueba"]')!.disabled,
      ).toBe(false),
    );
    con.querySelector<HTMLButtonElement>('[data-testid="telegram-enviar-prueba"]')!.click();
    await vi.waitFor(() => expect(api.telegram.probarEnvio).toHaveBeenCalledTimes(1));
  });

  it('webhook: aviso propio y quitarlo solo tras el diálogo', async () => {
    const el = await montar(
      PestanaConexion,
      estado({ conexion: 'error', codigoError: 'telegram.conflicto', webhook: true }),
    );
    await vi.waitFor(() =>
      expect(el.querySelector('[data-testid="telegram-webhook"]')).not.toBeNull(),
    );
    // El error genérico del 409 no se repite: lo explica el aviso del webhook.
    expect(el.querySelector('p.error')).toBeNull();
    boton(el.querySelector('[data-testid="telegram-webhook"]')!, tq.webhook.quitar)!.click();
    await vi.waitFor(() => expect(document.querySelector('.n-dialog')).not.toBeNull());
    expect(api.telegram.quitarWebhook).not.toHaveBeenCalled();
    boton(document.querySelector('.n-dialog')!, tq.webhook.quitar)!.click();
    await vi.waitFor(() => expect(api.telegram.quitarWebhook).toHaveBeenCalledWith(true));
  });
});

describe('Conversación: vista de chat', () => {
  it('lo propio a la derecha con doble check, el bot con el lobo, separador del día y notas de voz', async () => {
    const ahora = new Date().toISOString();
    registro = [
      { fecha: ahora, sentido: 'enviado', tipo: 'respuesta', texto: 'Son las 10.', voz: 2 },
      { fecha: ahora, sentido: 'recibido', tipo: 'pregunta', texto: '¿qué hora es?', voz: 3 },
      { fecha: ahora, sentido: 'recibido', tipo: 'texto', texto: 'hola' },
    ] as EntradaRegistroTelegram[];
    const el = await montar(PestanaConversacion, estado({ chat: CHAT }));
    await vi.waitFor(() => expect(el.textContent).toContain('hola'));
    // Se abre ya como chat (17-dic), con el bot en la cabecera.
    expect(el.querySelector('.barra-chat')!.textContent).toContain('@mi_bot');
    await vi.waitFor(() =>
      expect(el.querySelector('[data-testid="telegram-chat"]')).not.toBeNull(),
    );
    const chat = el.querySelector('[data-testid="telegram-chat"]')!;
    expect(chat.querySelector('.separador')!.textContent!.trim()).toBe(tq.chat.hoy);
    const filas = [...chat.querySelectorAll<HTMLElement>('.fila-chat')];
    expect(filas.map((f) => f.dataset['sentido'])).toEqual(['recibido', 'recibido', 'enviado']);
    expect(filas[0]!.querySelector('[aria-label="' + tq.chat.entregado + '"]')).not.toBeNull();
    expect(filas[2]!.querySelector('.avatar svg')).not.toBeNull();
    // Notas: forma, duración y transcripción plegable; nunca un reproductor (no se guarda audio).
    const notas = chat.querySelectorAll('[data-testid="telegram-nota-voz"]');
    expect(notas).toHaveLength(2);
    expect(notas[0]!.textContent).toContain('0:03');
    expect(chat.querySelectorAll('details.transcripcion')).toHaveLength(2);
    expect(chat.querySelector('audio')).toBeNull();
  });
});

describe('Eventos: una etiqueta de resultado e id copiable', () => {
  it('con PIN se ve solo «PIN correcto»; el id tiene botón de copiar', async () => {
    eventos = [
      {
        id: 'ev-0123456789abcdef',
        fecha: CHAT.fecha,
        tipo: 'pin',
        chat: 55,
        usuario: 'ana',
        resumen: 'reiniciar nginx',
        resultado: 'ok',
        duracionMs: 1200,
        modelo: null,
        repeticiones: 1,
        pin: 'correcto',
      },
      {
        id: 'ev-2',
        fecha: CHAT.fecha,
        tipo: 'mensaje',
        chat: 55,
        usuario: 'ana',
        resumen: 'hola',
        resultado: 'error',
        duracionMs: null,
        modelo: null,
        repeticiones: 1,
      },
    ] as unknown as EventoTelegram[];
    const escribir = vi.fn(async () => undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: escribir },
      configurable: true,
    });
    const el = await montar(PestanaEventos, estado());
    await vi.waitFor(() => expect(el.querySelectorAll('tbody tr')).toHaveLength(2));
    const filas = [...el.querySelectorAll('tbody tr')];
    expect([...filas[0]!.querySelectorAll('.etiqueta')].map((x) => x.textContent!.trim())).toEqual([
      te.pin.correcto,
    ]);
    expect(filas[1]!.querySelector('.etiqueta')!.textContent!.trim()).toBe(te.resultados.error);
    filas[0]!.querySelector<HTMLButtonElement>('button.copiar')!.click();
    await vi.waitFor(() => expect(escribir).toHaveBeenCalledWith('ev-0123456789abcdef'));
    // Cabecera fija, columnas proporcionales y colores de botón por convención.
    expect(el.querySelectorAll('col')).toHaveLength(7);
    expect(boton(el, te.exportar)!.className).toMatch(/success/);
    expect(boton(el, te.borrar)!.className).toMatch(/error/);
  });
});

describe('Modelo: respuesta con voz y permiso de la nube solo en la app', () => {
  it('el modo se guarda y la voz natural de IA › Voz se pasa al proceso principal', async () => {
    localStorage.setItem('wolfcore.lectura.voz', 'neuronal:es_ES-davefx-medium');
    const el = await montar(PestanaModelo, estado());
    await vi.waitFor(() =>
      expect(api.telegram.configurar).toHaveBeenCalledWith({ vozRespuesta: 'es_ES-davefx-medium' }),
    );
    await vi.waitFor(() =>
      expect(el.querySelector('[data-testid="telegram-respuesta-voz"]')).not.toBeNull(),
    );
    const siempre = [...el.querySelectorAll<HTMLInputElement>('input[type="radio"]')].find(
      (i) => i.value === 'siempre',
    )!;
    siempre.click();
    await vi.waitFor(() =>
      expect(api.telegram.configurar).toHaveBeenCalledWith({ respuestaVoz: 'siempre' }),
    );
  });

  it('sin voz natural elegida avisa que solo responde con texto', async () => {
    const el = await montar(PestanaModelo, estado());
    await vi.waitFor(() =>
      expect(el.querySelector('[data-testid="telegram-voz-sin-natural"]')).not.toBeNull(),
    );
    expect(api.telegram.configurar).not.toHaveBeenCalledWith(
      expect.objectContaining({ vozRespuesta: expect.any(String) }),
    );
  });

  it('B6: con un proveedor en la nube, el permiso se da aquí y solo tras el diálogo', async () => {
    const el = await montar(PestanaModelo, estado({ proveedorIa: 'openrouter' }));
    await vi.waitFor(() =>
      expect(el.querySelector('[data-testid="telegram-nube-permitir"]')).not.toBeNull(),
    );
    el.querySelector<HTMLButtonElement>('[data-testid="telegram-nube-permitir"]')!.click();
    await vi.waitFor(() => expect(document.querySelector('.n-dialog')).not.toBeNull());
    expect(api.telegram.configurar).not.toHaveBeenCalledWith({ nubeAceptada: true });
    boton(document.querySelector('.n-dialog')!, tq.nube.permitir)!.click();
    await vi.waitFor(() =>
      expect(api.telegram.configurar).toHaveBeenCalledWith({ nubeAceptada: true }),
    );
  });
});
