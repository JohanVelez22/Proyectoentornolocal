// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App, type Component } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  MB_IMAGEN_WAHA,
  type ConfigConversacion,
  type EstadoConversacion,
  type EstadoSeguridadTelegram,
} from '@pel/core';
import DialogoSalida from '../src/renderer/componentes/DialogoSalida.vue';
import ConversarWhatsApp, {
  MB_WAHA,
} from '../src/renderer/componentes/remoto/ConversarWhatsApp.vue';
import SeccionAisladoSitio from '../src/renderer/componentes/SeccionAisladoSitio.vue';
import PestanaSeguridad from '../src/renderer/componentes/telegram/PestanaSeguridad.vue';
import { diccionarios } from '../src/renderer/i18n';
import { ordenAislada } from '../src/renderer/utilidades/entornoAislado';

/**
 * Ronda del 20 de diciembre (DOM): conversar por WhatsApp, recuperar el PIN, la pregunta de «Salir»
 * y el entorno aislado de Linux y macOS. El puente es un doble: nada sale a la red.
 */
const t = diccionarios.es.r20;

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
const q = (id: string): HTMLElement | null => document.querySelector(`[data-testid="${id}"]`);
const pulsar = async (e: Element | null | undefined): Promise<void> => {
  (e as HTMLElement).click();
  await esperar();
};
const escribir = async (campo: HTMLInputElement, v: string): Promise<void> => {
  campo.value = v;
  campo.dispatchEvent(new Event('input'));
  await esperar();
};
const aceptar = (): Promise<void> =>
  pulsar([...document.querySelectorAll('.n-dialog__action .n-button')].at(-1));

async function montar(c: Component, api: Record<string, unknown>) {
  const oyentes = new Map<string, (x: unknown) => void>();
  (window as unknown as { entorno: unknown }).entorno = {
    on: (nombre: string, fn: (x: unknown) => void) => {
      oyentes.set(nombre, fn);
      return () => oyentes.delete(nombre);
    },
    ...api,
  };
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { render: () => null } },
      { path: '/telegram/:pestana', name: 'telegram', component: { render: () => null } },
    ],
  });
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(c))),
      ),
  });
  app.use(createPinia());
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  return { el, emitir: (nombre: string, x: unknown) => oyentes.get(nombre)!(x) };
}

/* ───────────── Conversar por WhatsApp ───────────── */

const conversacion = (
  x: Partial<EstadoConversacion> = {},
  c: Partial<ConfigConversacion> = {},
): EstadoConversacion => ({
  config: {
    via: 'waha',
    activa: false,
    telefono: null,
    motor: 'docker',
    puerto: 3977,
    tunel: 'cloudflare-rapido',
    avisos: false,
    ...c,
  },
  fase: 'apagado',
  qr: null,
  vinculado: null,
  error: null,
  secreto: false,
  webhook: null,
  entregas: 0,
  imagen: null,
  ...x,
});

async function montarWhatsApp(
  inicial: EstadoConversacion,
  motores: unknown[] = [{ motor: 'docker', ruta: '/d', responde: true }],
) {
  let e = inicial;
  const whatsapp = {
    conversacion: vi.fn(async () => e),
    configurarConversacion: vi.fn(async (c: Partial<ConfigConversacion>) => {
      const telefono = c.telefono?.replace(/\D/g, '') ?? e.config.telefono;
      e = { ...e, config: { ...e.config, ...c, telefono } };
      return e;
    }),
    guardarSecreto: vi.fn(async () => (e = { ...e, secreto: true })),
    encender: vi.fn(async () => e),
    apagar: vi.fn(async () => e),
    otroQr: vi.fn(async () => e),
    desvincularConversacion: vi.fn(async () => e),
  };
  const m = await montar(ConversarWhatsApp, {
    whatsapp,
    contenedores: { motores: async () => motores },
  });
  return { ...m, whatsapp };
}
const campo = (id: string): HTMLInputElement => q(id)!.querySelector('input')!;

describe('Conversar por WhatsApp', () => {
  it('avisa del riesgo de WAHA y no deja encender sin un número', async () => {
    const { whatsapp } = await montarWhatsApp(conversacion());
    expect(q('whatsapp-riesgo')!.textContent).toContain('segundo número');
    expect((q('whatsapp-encender') as HTMLButtonElement).disabled).toBe(true);
    expect(q('whatsapp-encender')!.closest('.boton-con-motivo')!.textContent).toContain(
      t.wa.telefonoAyuda,
    );
    expect(whatsapp.encender).not.toHaveBeenCalled();
    // El número que se enseña es el que pesa la imagen de verdad.
    expect(MB_WAHA).toBe(MB_IMAGEN_WAHA);
  });

  it('propone el motor que hay en el equipo, y si no hay ninguno lo dice', async () => {
    const podman = [
      { motor: 'docker', ruta: null, responde: false },
      { motor: 'podman', ruta: '/p', responde: false },
    ];
    const { whatsapp } = await montarWhatsApp(conversacion(), podman);
    expect(whatsapp.configurarConversacion).toHaveBeenCalledWith({ motor: 'podman' });
    montados.splice(0).forEach(({ app, el }) => (app.unmount(), el.remove()));
    const sin = await montarWhatsApp(conversacion(), []);
    expect(sin.whatsapp.configurarConversacion).not.toHaveBeenCalled();
    expect(sin.el.textContent).toContain(diccionarios.es.r20.aislado.requiere);
  });

  it('encender guarda el número, dice cuánto descarga y espera la confirmación', async () => {
    const { whatsapp } = await montarWhatsApp(conversacion({ imagen: false }));
    await escribir(campo('whatsapp-telefono'), '+57 300 123 4567');
    await pulsar(q('whatsapp-encender'));
    expect(whatsapp.configurarConversacion).toHaveBeenCalledWith({ telefono: '+57 300 123 4567' });
    expect(whatsapp.encender).not.toHaveBeenCalled();
    expect(document.querySelector('.n-dialog')!.textContent).toContain('760 MB');
    await aceptar();
    expect(whatsapp.encender).toHaveBeenCalledWith(true);
  });

  it('el QR llega por el evento y desaparece al conectar, con la orden que hay que escribir', async () => {
    const { emitir } = await montarWhatsApp(
      conversacion({ fase: 'arrancando' }, { telefono: '573001234567', activa: true }),
    );
    emitir(
      'whatsapp:conversacion',
      conversacion({ fase: 'qr', qr: 'QUJD' }, { telefono: '573001234567', activa: true }),
    );
    await esperar();
    expect(q('whatsapp-qr')!.querySelector('img')!.getAttribute('src')).toBe(
      'data:image/png;base64,QUJD',
    );
    expect(q('whatsapp-otro-qr')).not.toBeNull();
    emitir(
      'whatsapp:conversacion',
      conversacion(
        { fase: 'conectado', vinculado: '573009998877' },
        { telefono: '573001234567', activa: true },
      ),
    );
    await esperar();
    expect(q('whatsapp-qr')).toBeNull();
    expect(q('whatsapp-listo')!.textContent).toContain('+573009998877');
    expect(q('whatsapp-encender')).toBeNull();
    expect(q('whatsapp-apagar')).not.toBeNull();
  });

  it('con Meta pide el App Secret, no lo vuelve a pintar y enseña los datos del webhook', async () => {
    const { el, whatsapp, emitir } = await montarWhatsApp(
      conversacion({}, { via: 'meta', telefono: '573001234567' }),
    );
    expect(q('whatsapp-riesgo')).toBeNull();
    expect((q('whatsapp-encender') as HTMLButtonElement).disabled).toBe(true);
    const secreto = 'abcdef0123456789abcdef0123456789';
    await escribir(campo('whatsapp-secreto'), secreto);
    await pulsar(q('whatsapp-guardar-secreto'));
    expect(whatsapp.guardarSecreto).toHaveBeenCalledWith(secreto);
    expect(campo('whatsapp-secreto').value).toBe('');
    expect(q('whatsapp-secreto-hay')).not.toBeNull();
    expect((q('whatsapp-encender') as HTMLButtonElement).disabled).toBe(false);
    const conectado = conversacion(
      {
        fase: 'conectado',
        secreto: true,
        webhook: { url: 'https://x.example/webhook', verificacion: 'abc' },
      },
      { via: 'meta', telefono: '573001234567', activa: true },
    );
    emitir('whatsapp:conversacion', conectado);
    await esperar();
    expect(q('whatsapp-webhook')!.textContent).toContain('https://x.example/webhook');
    emitir('whatsapp:conversacion', { ...conectado, entregas: 1 });
    await esperar();
    expect(q('whatsapp-webhook')).toBeNull();
    expect(el.textContent).toContain(t.wa.webhookBien);
  });
});

/* ───────────── PIN ───────────── */

const seguridad = (x: Partial<EstadoSeguridadTelegram> = {}): EstadoSeguridadTelegram => ({
  pin: true,
  acciones: {} as EstadoSeguridadTelegram['acciones'],
  restantes: 5,
  bloqueadoHasta: null,
  proximoBloqueoMin: 15,
  correo: null,
  codigoPendiente: null,
  solicitudesRestantes: 3,
  codigoRecuperacion: false,
  espera: null,
  ...x,
});
const CODIGO = 'ABCD-EFGH-JKLM-NPQR';

async function montarSeguridad(s: EstadoSeguridadTelegram) {
  const telegram = {
    estado: vi.fn(async () => ({ seguridad: s })),
    registro: vi.fn(async () => []),
    eventos: vi.fn(async () => []),
    crearPin: vi.fn(async () => CODIGO),
    crearCodigoRecuperacion: vi.fn(async () => CODIGO),
    restablecerPin: vi.fn(async () => CODIGO),
    pedirEsperaPin: vi.fn(async () => undefined),
    cancelarEsperaPin: vi.fn(async () => undefined),
  };
  const m = await montar(PestanaSeguridad, {
    telegram,
    correo: { proveedores: vi.fn(async () => []) },
    sistema: { copiar: vi.fn(async () => undefined) },
  });
  return { ...m, telegram };
}

describe('PIN: crear y recuperar', () => {
  it('al crear el PIN se enseña el código de recuperación hasta que la persona lo guarda', async () => {
    const { el, telegram } = await montarSeguridad(seguridad({ pin: false }));
    const campos = el.querySelectorAll<HTMLInputElement>('input[type="password"]');
    await escribir(campos[0]!, '48151623');
    await escribir(campos[1]!, '48151623');
    await pulsar(el.querySelector('form button[type="submit"]'));
    expect(telegram.crearPin).toHaveBeenCalledWith('48151623');
    expect(q('telegram-codigo-nuevo')!.textContent).toContain(CODIGO);
    await pulsar([...q('telegram-codigo-nuevo')!.querySelectorAll('button')].at(-1));
    expect(q('telegram-codigo-nuevo')).toBeNull();
    expect(document.body.textContent).not.toContain(CODIGO);
  });

  it('sin código ni correo solo queda esperar 24 horas, y antes no hay dónde escribir otro PIN', async () => {
    const { telegram } = await montarSeguridad(seguridad());
    expect(q('telegram-restablecer')).toBeNull();
    await pulsar(q('telegram-pedir-espera'));
    expect(telegram.pedirEsperaPin).not.toHaveBeenCalled();
    await aceptar();
    expect(telegram.pedirEsperaPin).toHaveBeenCalledWith(true);
  });

  it('a mitad de la espera se ve hasta cuándo; cumplida, se puede crear el PIN nuevo', async () => {
    await montarSeguridad(
      seguridad({ espera: { hasta: '2026-12-21T10:00:00.000Z', cumplida: false } }),
    );
    expect(q('telegram-espera')!.textContent).toContain('2026');
    expect(q('telegram-restablecer')).toBeNull();
    montados.splice(0).forEach(({ app, el }) => (app.unmount(), el.remove()));
    await montarSeguridad(
      seguridad({ espera: { hasta: '2026-12-19T10:00:00.000Z', cumplida: true } }),
    );
    expect(q('telegram-restablecer')).not.toBeNull();
  });

  it('con código de recuperación: manda solo esa prueba', async () => {
    const { telegram } = await montarSeguridad(seguridad({ codigoRecuperacion: true }));
    const f = q('telegram-restablecer')!;
    const [rec, nuevo, repetir] = [...f.querySelectorAll('input')];
    await escribir(nuevo!, '48151623');
    await escribir(repetir!, '48151623');
    const boton = f.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    expect(boton.disabled).toBe(true);
    await escribir(rec!, CODIGO);
    expect(boton.disabled).toBe(false);
    await pulsar(boton);
    await aceptar();
    expect(telegram.restablecerPin).toHaveBeenCalledWith(
      { nuevo: '48151623', recuperacion: CODIGO },
      true,
    );
  });
});

/* ───────────── Salir ───────────── */

describe('Pregunta de «Salir» en la ventana', () => {
  const PREGUNTA = {
    id: 7,
    tipo: 'apagar',
    titulo: '¿Apagar los servicios?',
    texto: null,
    botones: ['Sí, apagar', 'No, dejarlos encendidos', 'Cancelar'],
  };
  it('avisa de que la enseña, y cada botón responde su número', async () => {
    const responderSalida = vi.fn(async () => undefined);
    const { emitir } = await montar(DialogoSalida, { sistema: { responderSalida } });
    emitir('salida:preguntar', PREGUNTA);
    await esperar();
    expect(responderSalida).toHaveBeenCalledWith(7, 'visto');
    expect(q('dialogo-salida')!.textContent).toContain(t.salir.detalle);
    await pulsar(q('salida-1'));
    expect(responderSalida).toHaveBeenLastCalledWith(7, 1);
    expect(responderSalida).toHaveBeenCalledTimes(2);
  });

  it('la ✕ cancela: nunca apaga', async () => {
    const responderSalida = vi.fn(async () => undefined);
    const { emitir } = await montar(DialogoSalida, { sistema: { responderSalida } });
    emitir('salida:preguntar', PREGUNTA);
    await esperar();
    await pulsar(document.querySelector('.n-base-close'));
    expect(responderSalida).toHaveBeenLastCalledWith(7, 2);
  });
});

/* ───────────── Entorno aislado ───────────── */

describe('Entorno aislado (Linux y macOS)', () => {
  it('si solo está Podman, lo marca y la orden es la suya; al cambiar, cambia también', async () => {
    const motores = [
      { motor: 'docker', ruta: null, responde: false },
      { motor: 'podman', ruta: '/usr/bin/podman', responde: true },
    ];
    await montar(
      { render: () => h(SeccionAisladoSitio, { sitio: { carpeta: '/p', tipo: 'node' } as never }) },
      { contenedores: { motores: vi.fn(async () => motores) } },
    );
    const s = q('entorno-aislado')!;
    await pulsar(s.querySelector('.desplegar'));
    const elegida = (): string | undefined =>
      s.querySelector('.n-radio--checked')?.textContent?.trim();
    expect(elegida()).toBe('Podman');
    expect(q('aislado-orden')!.textContent).toContain('podman run');
    const docker = s.querySelector<HTMLInputElement>('input[value="docker"]')!;
    docker.checked = true;
    docker.dispatchEvent(new Event('change'));
    await esperar();
    expect(elegida()).toBe('Docker');
    expect(q('aislado-orden')!.textContent).toContain('docker run');
  });

  it('sin red, sin permisos, solo lectura y desechable, con los dos motores', () => {
    for (const motor of ['docker', 'podman'] as const) {
      const o = ordenAislada(motor, '/home/ana/tienda', 'laravel');
      expect(o.startsWith(`${motor} run --rm -it --network none --cap-drop ALL`)).toBe(true);
      expect(o).toContain("'type=bind,src=/home/ana/tienda,dst=/proyecto,readonly'");
      expect(o).toContain('library/php:');
      expect(o).not.toContain('--privileged');
    }
    expect(ordenAislada('docker', '/x', 'node')).toContain('library/node:');
    expect(ordenAislada('docker', '/x', 'estatico')).toContain('library/alpine:');
  });

  it('el nombre de la carpeta no puede colar otra orden ni otro montaje', () => {
    expect(ordenAislada('docker', "/a'; rm -rf ~; '", 'node')).toContain(
      "src=/a'\\''; rm -rf ~; '\\'',dst",
    );
    const coma = ordenAislada('docker', '/a,dst=/etc', 'node');
    expect(coma).not.toContain('--mount');
    expect(coma).toContain("-v '/a,dst=/etc:/proyecto:ro'");
  });
});
