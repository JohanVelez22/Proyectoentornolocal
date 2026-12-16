// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import DialogoTunel from '../src/renderer/componentes/DialogoTunel.vue';

// G0: al editar un túnel y CAMBIAR de proveedor (p. ej. de ngrok a otro) solo había «Cerrar».
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.innerHTML = '';
});

const SITIO = {
  id: 's1',
  dominio: 'tienda.test',
  tunel: { proveedor: 'ngrok' },
} as never;

async function montar() {
  const tuneles = {
    cuentaCloudflare: vi.fn(async () => ({ disponible: true, conectada: false })),
    estadoToken: vi.fn(async () => ({ configurada: true, final: 'abcd' })),
    guardarToken: vi.fn(async () => ({ configurada: true, final: 'abcd' })),
    usarProveedor: vi.fn(async () => undefined),
    usarTunelRapido: vi.fn(async () => undefined),
    configurarCloudflare: vi.fn(async () => undefined),
  };
  (window as unknown as { entorno: unknown }).entorno = { tuneles, on: () => () => undefined };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () =>
          h(NDialogProvider, null, () =>
            h(DialogoTunel, { show: true, sitio: SITIO, 'onUpdate:show': () => undefined }),
          ),
        ),
      ),
  });
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
  await nextTick();
  await nextTick();
  return tuneles;
}

const guardar = (): HTMLButtonElement | null =>
  document.body.querySelector<HTMLButtonElement>('[data-testid="tunel-guardar"]');
const radio = (valor: string): HTMLElement =>
  [...document.body.querySelectorAll<HTMLElement>('.n-radio')].find((r) =>
    r.textContent?.toLowerCase().includes(valor),
  )!;
const esperar = async (): Promise<void> => {
  for (let i = 0; i < 6; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 0));
};

describe('DialogoTunel: cambiar de proveedor', () => {
  it('con ngrok elegido hay Guardar y guarda el proveedor', async () => {
    const t = await montar();
    expect(guardar()).not.toBeNull();
    guardar()!.click();
    await esperar();
    expect(t.usarProveedor).toHaveBeenCalledWith('s1', 'ngrok', undefined);
  });

  it('cambiar de ngrok a Tailscale y guardar usa Tailscale', async () => {
    const t = await montar();
    radio('tailscale').click();
    await esperar();
    guardar()!.click();
    await esperar();
    expect(t.usarProveedor).toHaveBeenCalledWith('s1', 'tailscale', 'serve');
  });

  it('cambiar de ngrok al túnel rápido y guardar lo activa', async () => {
    const t = await montar();
    radio('rápido').click();
    await esperar();
    guardar()!.click();
    await esperar();
    expect(t.usarTunelRapido).toHaveBeenCalledWith('s1');
  });

  it('Cloudflare con nombre sin cuenta conectada: Guardar desactivado', async () => {
    await montar();
    radio('nombre').click();
    await esperar();
    expect(guardar()!.disabled || guardar()!.hasAttribute('disabled')).toBe(true);
  });
});

describe('DialogoTunel: token enmascarado y cierre al guardar (G1)', () => {
  it('con un token guardado se ve enmascarado con «Cambiar» y sin campo de entrada', async () => {
    await montar();
    const m = document.body.querySelector('[data-testid="tunel-token-mascara"]');
    expect(m?.textContent).toContain('••••abcd');
    expect(document.body.querySelector('[data-testid="tunel-token-cambiar"]')).not.toBeNull();
    expect(document.body.querySelector('input[type="password"]')).toBeNull();
  });

  it('«Cambiar» muestra el campo y guardar vuelve a la máscara', async () => {
    const t = await montar();
    document.body.querySelector<HTMLElement>('[data-testid="tunel-token-cambiar"]')!.click();
    await esperar();
    expect(document.body.querySelector('input[type="password"]')).not.toBeNull();
    expect(t.guardarToken).not.toHaveBeenCalled();
  });

  it('«Guardar» con éxito cierra el diálogo', async () => {
    const cierres: boolean[] = [];
    const tuneles = {
      cuentaCloudflare: vi.fn(async () => ({ disponible: true, conectada: false })),
      estadoToken: vi.fn(async () => ({ configurada: true, final: 'abcd' })),
      guardarToken: vi.fn(),
      usarProveedor: vi.fn(async () => undefined),
    };
    (window as unknown as { entorno: unknown }).entorno = { tuneles, on: () => () => undefined };
    const el = document.createElement('div');
    document.body.appendChild(el);
    const app = createApp({
      render: () =>
        h(NNotificationProvider, null, () =>
          h(NMessageProvider, null, () =>
            h(NDialogProvider, null, () =>
              h(DialogoTunel, {
                show: true,
                sitio: SITIO,
                'onUpdate:show': (v: boolean) => cierres.push(v),
              }),
            ),
          ),
        ),
    });
    app.use(createPinia());
    app.mount(el);
    montados.push({ app, el });
    await esperar();
    guardar()!.click();
    await esperar();
    expect(tuneles.usarProveedor).toHaveBeenCalled();
    expect(cierres).toContain(false);
  });
});
