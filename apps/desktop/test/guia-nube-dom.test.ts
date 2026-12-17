// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import GuiaNube from '../src/renderer/componentes/GuiaNube.vue';
import type { EstadoOmniRoute } from '../src/shared/api';

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.innerHTML = '';
  vi.useRealTimers();
});

const base: EstadoOmniRoute = {
  instalado: false,
  version: null,
  escuchando: false,
  puerto: 20128,
  urlBase: 'http://127.0.0.1:20128/v1',
  urlPanel: 'http://127.0.0.1:20128/dashboard',
  urlClaves: 'http://127.0.0.1:20128/dashboard/endpoint',
  gestionado: false,
  proceso: 'apagado',
  registro: [],
  host: '127.0.0.1',
  comando: 'omniroute serve --port 20128 --no-open --no-tray',
};
const instalado: EstadoOmniRoute = { ...base, instalado: true, version: '3.8.54' };

const esperar = async (n = 6): Promise<void> => {
  for (let i = 0; i < n * 3; i++) {
    await Promise.resolve();
    await nextTick();
  }
};

async function montar(
  estados: EstadoOmniRoute | Error | (EstadoOmniRoute | Error)[],
  proveedores: unknown[] = [],
  extra: { iniciar?: EstadoOmniRoute; detener?: EstadoOmniRoute } = {},
) {
  const cola = Array.isArray(estados) ? [...estados] : [estados];
  const ultimo = cola[cola.length - 1]!;
  let lista = [...proveedores];
  const ia = {
    detectarOmniRoute: vi.fn(async () => {
      const e = cola.length > 1 ? cola.shift()! : ultimo;
      if (e instanceof Error) throw e;
      return e;
    }),
    iniciarOmniRoute: vi.fn(async () => extra.iniciar ?? { ...instalado, escuchando: true }),
    detenerOmniRoute: vi.fn(async () => extra.detener ?? instalado),
    terminalOmniRoute: vi.fn(async () => undefined),
    proveedores: vi.fn(async () => lista),
    guardarProveedor: vi.fn(async (c: unknown) => {
      lista = [...lista, { ...(c as object), clave: { configurada: false, final: null } }];
      return lista;
    }),
    guardarClave: vi.fn(async () => ({ configurada: true, final: 'abcd' })),
    usarClaveOmniRoute: vi.fn(async () => ({ configurada: true, final: 'wxyz' })),
    probarConexion: vi.fn(async () => ({ ok: true, latenciaMs: 12, modelos: [{ id: 'auto' }] })),
  };
  const sistema = { abrirUrl: vi.fn(async () => undefined) };
  (window as unknown as { entorno: unknown }).entorno = {
    ia,
    sistema,
    on: () => () => undefined,
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const props = { proveedores: proveedores as never };
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () =>
          h(NDialogProvider, null, () => h(GuiaNube, props as never)),
        ),
      ),
  });
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  return { ia, sistema, el };
}

const q = (id: string): HTMLButtonElement | null =>
  document.body.querySelector<HTMLButtonElement>(`[data-testid="${id}"]`);
const texto = (): string =>
  document.body.querySelector('[data-testid="guia-omniroute"]')!.textContent ?? '';

describe('GuiaNube: OmniRoute en pasos', () => {
  it('explica qué es un proveedor y una API key y presenta las tres opciones', async () => {
    await montar(base);
    const guia = document.body.querySelector('[data-testid="guia-nube"]')!;
    expect(guia.textContent).toContain('API key');
    expect(guia.textContent).toContain('cifrada');
    expect(guia.querySelector('[data-testid="guia-openrouter"]')).not.toBeNull();
    expect(guia.querySelector('[data-testid="guia-nvidia"]')!.textContent).toContain(
      'https://integrate.api.nvidia.com/v1',
    );
    // OmniRoute es una tarjeta más, al lado de Free LLM API; sus pasos se abren con su botón.
    const tarjeta = guia.querySelector('[data-testid="guia-omniroute-tarjeta"]')!;
    expect(tarjeta.textContent).toContain('http://127.0.0.1:20128/v1');
    expect(tarjeta.previousElementSibling!.getAttribute('data-testid')).toBe('guia-free-llm-api');
    const pasos = guia.querySelector<HTMLElement>('[data-testid="guia-omniroute"]')!;
    const abrir = q('omniroute-configurar')!;
    expect(pasos.style.display).toBe('none');
    expect(abrir.getAttribute('aria-expanded')).toBe('false');
    abrir.click();
    await nextTick();
    expect(pasos.style.display).toBe('');
    expect(abrir.getAttribute('aria-expanded')).toBe('true');
  });

  it('sin instalar: solo el paso 1 con el comando de instalación, sin iniciar ni añadir', async () => {
    await montar(base);
    expect(texto()).toContain('npm install -g omniroute');
    expect(texto()).not.toContain('WolfCore Dev no lo arranca');
    expect(q('omniroute-paso-2')).toBeNull();
    expect(q('omniroute-iniciar')).toBeNull();
    expect(q('omniroute-anadir')).toBeNull();
  });

  it('instalado y parado: ofrece iniciar, abrir terminal y copiar el comando', async () => {
    await montar(instalado);
    expect(texto()).toContain('3.8.54');
    expect(q('omniroute-iniciar')).not.toBeNull();
    expect(q('omniroute-terminal')).not.toBeNull();
    expect(texto()).toContain('omniroute serve --port 20128 --no-open --no-tray');
    expect(q('omniroute-detener')).toBeNull();
    expect(q('omniroute-paso-3')).toBeNull();
  });

  it('«Volver a comprobar» siempre deja un resultado visible', async () => {
    const { ia } = await montar(instalado);
    q('omniroute-comprobar')!.click();
    await esperar();
    expect(ia.detectarOmniRoute).toHaveBeenCalledTimes(2);
    expect(q('omniroute-resultado')!.textContent).toContain(
      'sigue sin responder en 127.0.0.1:20128',
    );
  });

  it('«Volver a comprobar» con OmniRoute ya escuchando dice que responde', async () => {
    await montar([instalado, { ...instalado, escuchando: true }]);
    q('omniroute-comprobar')!.click();
    await esperar();
    expect(q('omniroute-resultado')!.textContent).toContain('respondiendo en 127.0.0.1:20128');
  });

  it('«Iniciar» pide el arranque confirmado y, si aún no escucha, vuelve a sondear', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout'] });
    const { ia } = await montar(
      [instalado, { ...instalado, escuchando: true, gestionado: true, proceso: 'encendido' }],
      [],
      { iniciar: { ...instalado, gestionado: true, proceso: 'encendido' } },
    );
    q('omniroute-iniciar')!.click();
    await esperar();
    expect(ia.iniciarOmniRoute).toHaveBeenCalledWith(true);
    expect(texto()).toContain('Arrancando OmniRoute');
    await vi.advanceTimersByTimeAsync(1600);
    await esperar();
    expect(texto()).toContain('lo inició WolfCore Dev en 127.0.0.1:20128');
    expect(q('omniroute-resultado')!.textContent).toContain('respondiendo');
    expect(q('omniroute-detener')).not.toBeNull();
    expect(q('omniroute-paso-3')).not.toBeNull();
  });

  it('si el proceso falla al arrancar, enseña el error y el registro', async () => {
    await montar({
      ...instalado,
      proceso: 'error',
      registro: ['✖ Node.js 20.0.0 is not supported.'],
    });
    expect(q('omniroute-error')).not.toBeNull();
    expect(
      document.body.querySelector('[data-testid="omniroute-registro"]')!.textContent,
    ).toContain('is not supported');
  });

  it('gestionado: «Detener» solo pide parar el propio; ajeno: no hay botón de parar', async () => {
    const { ia } = await montar({
      ...instalado,
      escuchando: true,
      gestionado: true,
      proceso: 'encendido',
    });
    q('omniroute-detener')!.click();
    await esperar();
    expect(ia.detenerOmniRoute).toHaveBeenCalledWith(true);
    montados.splice(0).forEach(({ app, el }) => {
      app.unmount();
      el.remove();
    });
    await montar({ ...instalado, escuchando: true });
    expect(q('omniroute-detener')).toBeNull();
    expect(texto()).toContain('no lo inició WolfCore Dev');
  });

  it('algo ajeno escuchando: aviso visible de que puede no exigir clave', async () => {
    await montar({ ...instalado, escuchando: true, ajeno: true });
    const aviso = q('omniroute-ajeno-aviso');
    expect(aviso).not.toBeNull();
    expect(aviso!.textContent).toContain(
      'Está en marcha sin control de WolfCore; si no exige clave, cualquier programa de su equipo puede usarlo.',
    );
    montados.splice(0).forEach(({ app, el }) => {
      app.unmount();
      el.remove();
    });
    // El que arrancó WolfCore Dev (con su clave) no lleva ese aviso.
    await montar({
      ...instalado,
      escuchando: true,
      gestionado: true,
      claveWolfCore: true,
      proceso: 'encendido',
    });
    expect(q('omniroute-ajeno-aviso')).toBeNull();
    expect(q('omniroute-clave-wolfcore')!.textContent).toContain('clave obligatoria');
  });

  it('ajeno y sin clave: no se puede añadir (la clave es obligatoria)', async () => {
    const { ia } = await montar({ ...instalado, escuchando: true, ajeno: true });
    expect(q('omniroute-anadir')!.disabled).toBe(true);
    q('omniroute-anadir')!.click();
    await esperar(10);
    expect(ia.guardarProveedor).not.toHaveBeenCalled();
    expect(ia.probarConexion).not.toHaveBeenCalled();
    expect(texto()).toContain('Obligatoria');
  });

  it('gestionado: añade el proveedor con la clave que generó WolfCore Dev y prueba', async () => {
    const { ia } = await montar({
      ...instalado,
      escuchando: true,
      gestionado: true,
      claveWolfCore: true,
      proceso: 'encendido',
    });
    expect(q('omniroute-anadir')!.disabled).toBe(false);
    q('omniroute-anadir')!.click();
    await esperar(10);
    expect(ia.guardarProveedor).toHaveBeenCalledTimes(1);
    expect(ia.usarClaveOmniRoute).toHaveBeenCalledWith('omniroute');
    expect(ia.guardarClave).not.toHaveBeenCalled();
    expect(ia.probarConexion).toHaveBeenCalledWith('omniroute');
  });

  it('el panel se abre en la página de claves de 127.0.0.1', async () => {
    const { sistema } = await montar({ ...instalado, escuchando: true });
    q('omniroute-panel')!.click();
    await esperar();
    expect(sistema.abrirUrl).toHaveBeenCalledWith('http://127.0.0.1:20128/dashboard/endpoint');
  });

  it('añadir con clave: crea el proveedor local, guarda la clave cifrada, vacía el campo y prueba', async () => {
    const { ia } = await montar({ ...instalado, escuchando: true });
    const input = document.body.querySelector<HTMLInputElement>('#omniroute-clave')!;
    input.value = 'sk-mi-clave-de-prueba-123';
    input.dispatchEvent(new Event('input'));
    await esperar();
    q('omniroute-anadir')!.click();
    await esperar(10);
    expect(ia.guardarProveedor.mock.calls[0]![0]).toEqual({
      id: 'omniroute',
      tipo: 'compatible',
      nombre: 'OmniRoute',
      urlBase: 'http://127.0.0.1:20128/v1',
      modelo: null,
    });
    expect(ia.guardarClave).toHaveBeenCalledWith('omniroute', 'sk-mi-clave-de-prueba-123');
    expect(ia.probarConexion).toHaveBeenCalledWith('omniroute');
    expect(input.value).toBe('');
    expect(document.body.innerHTML).not.toContain('sk-mi-clave-de-prueba-123');
  });

  it('ya añadido y sin clave nueva: solo prueba la conexión, sin duplicar el proveedor', async () => {
    const { ia } = await montar({ ...instalado, escuchando: true }, [
      {
        id: 'omniroute',
        tipo: 'compatible',
        urlBase: 'http://127.0.0.1:20128/v1',
        clave: { configurada: true, final: 'abcd' },
      },
    ]);
    expect(texto()).toContain('ya está en su lista');
    q('omniroute-anadir')!.click();
    await esperar(10);
    expect(ia.guardarProveedor).not.toHaveBeenCalled();
    expect(ia.guardarClave).not.toHaveBeenCalled();
    expect(ia.probarConexion).toHaveBeenCalledWith('omniroute');
  });

  it('un fallo al detectar no rompe la guía', async () => {
    await montar(new Error('x'));
    expect(document.body.querySelector('[data-testid="guia-nube"]')).not.toBeNull();
    expect(q('omniroute-anadir')).toBeNull();
  });
});
