// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createPinia } from 'pinia';
import { createApp, h, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter, type Router } from 'vue-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PanelXdebugRama from '../src/renderer/componentes/PanelXdebugRama.vue';
import SeccionPhpSitio from '../src/renderer/componentes/SeccionPhpSitio.vue';
import { diccionarios } from '../src/renderer/i18n';
import { registrarIpc, type IpcMainLike, type NucleoIpc } from '../src/main/ipc';
import { RUTAS_IPC, type Sitio } from '../src/shared/api';

/**
 * G3c: Xdebug con un interruptor por versión de PHP (Servicios › PHP › Xdebug) y su acceso desde
 * el proyecto. El interruptor manda el estado y los ajustes; activo muestra el aviso de
 * rendimiento; sin DLL con huella para la compilación lo explica junto al interruptor y no deja
 * encender; launch.json se copia; el proyecto lleva a la pestaña exacta.
 */
const t = diccionarios.es.php.xdebugRama;
const ts = diccionarios.es.phpSitio;

const base = {
  rama: '8.4',
  activo: false,
  gestionado: false,
  dll: false,
  descargable: true,
  versionCatalogo: '3.5.3',
  ajustes: { modo: ['debug', 'develop'], inicio: 'trigger', puerto: 9003 },
  encendida: true,
  expuestos: [] as string[],
};

let php: Record<string, ReturnType<typeof vi.fn>>;
let router: Router;
const montados: { app: App; el: HTMLElement }[] = [];
beforeEach(async () => {
  php = {
    xdebug: vi.fn(async () => base),
    xdebugCambiar: vi.fn(async (_r: string, activo: boolean, ajustes: object) => ({
      ...base,
      activo,
      gestionado: activo,
      dll: true,
      ajustes,
    })),
    xdebugCopiarLaunch: vi.fn(async () => undefined),
  };
  (window as unknown as { entorno: unknown }).entorno = {
    php,
    sitios: {
      phpSitio: vi.fn(async () => ({
        phpIni: {},
        xdebug: null,
        poolPropio: false,
        enMarcha: false,
        xdebugInstalado: false,
        phpStorm: null,
      })),
    },
    on: () => () => undefined,
  };
  router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'proyectos', component: { render: () => null } },
      { path: '/servicios/php', name: 'servicios.php', component: { render: () => null } },
    ],
  });
  await router.push('/');
});
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});

const espera = async () => {
  for (let i = 0; i < 6; i++) {
    await nextTick();
    await Promise.resolve();
  }
};
async function montar(componente: object, props: Record<string, unknown>): Promise<void> {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(componente, props))),
      ),
  });
  app.use(createPinia());
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  await espera();
}
const botonCon = (texto: string) =>
  [...document.querySelectorAll('button')].find((b) => b.textContent?.trim().includes(texto));
const interruptor = () => document.querySelector<HTMLElement>('[role="switch"]')!;

describe('PanelXdebugRama.vue', () => {
  it('apagado: explica la descarga con huella y encender manda estado y ajustes', async () => {
    await montar(PanelXdebugRama, { rama: '8.4', recarga: 0 });
    expect(document.body.textContent).toContain(t.titulo('8.4'));
    expect(document.body.textContent).toContain(t.descarga('3.5.3'));
    expect(document.body.textContent).not.toContain(t.rendimientoTitulo);
    interruptor().click();
    await espera();
    expect(php.xdebugCambiar).toHaveBeenCalledWith('8.4', true, {
      modo: ['debug', 'develop'],
      inicio: 'trigger',
      puerto: 9003,
    });
    await vi.waitFor(() => expect(document.body.textContent).toContain(t.rendimientoTitulo));
    expect(document.body.textContent).toContain(t.rendimiento('8.4'));
  });

  it('B3: avisa si un sitio de la versión tiene túnel o red local (más con «en cada petición»)', async () => {
    php.xdebug!.mockResolvedValue({
      ...base,
      activo: true,
      dll: true,
      expuestos: ['tienda.test'],
      ajustes: { ...base.ajustes, inicio: 'yes' },
    });
    await montar(PanelXdebugRama, { rama: '8.4', recarga: 0 });
    const aviso = document.querySelector('[data-testid="xdebug-expuestos"]')!;
    expect(aviso.textContent).toContain(t.expuestos('tienda.test'));
    expect(aviso.textContent).toContain(t.expuestosYes);
  });

  it('B3: sin sitios expuestos no hay aviso', async () => {
    await montar(PanelXdebugRama, { rama: '8.4', recarga: 0 });
    expect(document.querySelector('[data-testid="xdebug-expuestos"]')).toBeNull();
  });

  it('sin DLL con huella para esta compilación: lo explica y el interruptor no enciende', async () => {
    php.xdebug!.mockResolvedValue({ ...base, descargable: false, versionCatalogo: null });
    await montar(PanelXdebugRama, { rama: '8.4', recarga: 0 });
    expect(document.body.textContent).toContain(t.sinHuella('8.4'));
    expect(interruptor().getAttribute('aria-disabled') ?? interruptor().className).toMatch(
      /true|disabled/,
    );
  });

  it('el error catalogo.sin_huella al encender se muestra junto al interruptor', async () => {
    php.xdebug!.mockResolvedValue({ ...base, descargable: null });
    php.xdebugCambiar!.mockRejectedValue(
      Object.assign(new Error('sin huella'), { codigo: 'catalogo.sin_huella' }),
    );
    await montar(PanelXdebugRama, { rama: '8.4', recarga: 0 });
    expect(document.body.textContent).toContain(t.descargaDesconocida);
    interruptor().click();
    await espera();
    await vi.waitFor(() => expect(document.body.textContent).toContain(t.sinHuellaTitulo));
  });

  it('activo escrito a mano: lo marca; los ajustes cambiados se aplican y launch.json se copia', async () => {
    php.xdebug!.mockResolvedValue({ ...base, activo: true, gestionado: false, dll: true });
    await montar(PanelXdebugRama, { rama: '8.4', recarga: 0 });
    expect(document.body.textContent).toContain(t.aMano);
    const aplicar = botonCon(t.aplicarAjustes)!;
    expect(aplicar.disabled).toBe(true);
    const yes = [...document.querySelectorAll<HTMLInputElement>('input[type="radio"]')].find(
      (r) => r.value === 'yes',
    )!;
    yes.click();
    await espera();
    expect(botonCon(t.aplicarAjustes)!.disabled).toBe(false);
    botonCon(t.aplicarAjustes)!.click();
    await espera();
    expect(php.xdebugCambiar).toHaveBeenCalledWith('8.4', true, {
      modo: ['debug', 'develop'],
      inicio: 'yes',
      puerto: 9003,
    });
    botonCon(t.copiarLaunch)!.click();
    await espera();
    expect(php.xdebugCopiarLaunch).toHaveBeenCalledWith('8.4');
  });
});

describe('SeccionPhpSitio.vue: Xdebug de la versión desde el proyecto', () => {
  it('muestra el estado de la versión y lleva a Servicios › PHP › Xdebug de esa rama', async () => {
    php.xdebug!.mockResolvedValue({ ...base, activo: true, gestionado: true, dll: true });
    const sitio = { id: 's1', dominio: 'tienda.test', php: '8.4', phpIni: {}, xdebug: null };
    await montar(SeccionPhpSitio, { sitio: sitio as unknown as Sitio });
    botonCon(ts.mostrar)!.click();
    await espera();
    await vi.waitFor(() => expect(document.body.textContent).toContain(ts.ramaXdebugActivo('8.4')));
    botonCon(ts.ramaXdebugCopiar)!.click();
    await espera();
    expect(php.xdebugCopiarLaunch).toHaveBeenCalledWith('8.4');
    botonCon(ts.ramaXdebugGestionar)!.click();
    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('servicios.php'));
    expect(router.currentRoute.value.query).toEqual({ rama: '8.4', pestana: 'xdebug' });
  });
});

describe('IPC de Xdebug por versión', () => {
  it('valida rama, estado y ajustes antes de llamar al núcleo', async () => {
    for (const c of ['php.xdebug', 'php.xdebugCambiar', 'php.xdebugCopiarLaunch']) {
      expect(RUTAS_IPC).toContain(c);
    }
    const xdebugRama = {
      estado: vi.fn(async () => base),
      cambiar: vi.fn(async () => base),
    };
    const copiar = vi.fn<(texto: string) => Promise<void>>(async () => undefined);
    const canales = new Map<string, (e: unknown, ...a: unknown[]) => unknown>();
    const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn) };
    registrarIpc(
      { xdebugRama, eventos: { on: () => () => undefined, emit: vi.fn() } } as unknown as NucleoIpc,
      ipcMain,
      { isDestroyed: () => false, webContents: { send: vi.fn() } },
      { copiar } as never,
    );
    const llamar = (c: string, ...a: unknown[]) =>
      canales.get(`entorno:${c}`)!({}, ...a) as Promise<{ ok: boolean }>;
    expect((await llamar('php.xdebug', '../8.4')).ok).toBe(false);
    expect((await llamar('php.xdebugCambiar', '8.4', 'true', base.ajustes)).ok).toBe(false);
    expect((await llamar('php.xdebugCambiar', '8.4', true, ['debug'])).ok).toBe(false);
    expect(xdebugRama.cambiar).not.toHaveBeenCalled();
    expect((await llamar('php.xdebugCambiar', '8.4', true, base.ajustes)).ok).toBe(true);
    expect(xdebugRama.cambiar).toHaveBeenCalledWith('8.4', true, base.ajustes);
    expect((await llamar('php.xdebugCopiarLaunch', '8.4')).ok).toBe(true);
    const texto = copiar.mock.calls[0]![0];
    expect(JSON.parse(texto).configurations[0]).toMatchObject({
      hostname: '127.0.0.1',
      port: 9003,
      type: 'php',
    });
  });
});
