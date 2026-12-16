// @vitest-environment happy-dom
import { createPinia, setActivePinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, ref, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import DialogoProveedorIa from '../src/renderer/componentes/DialogoProveedorIa.vue';
import { urlBaseValida } from '../src/renderer/utilidades/ia';

// F43/F48: el error del formulario de proveedor era solo un borde rojo o una tostada genérica
// («La configuración del proveedor no es válida») sin decir qué campo; una clave de 5000 se aceptaba.
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});

describe('urlBaseValida', () => {
  it('https vale; http solo hacia el propio equipo; nada con usuario, espacios o consulta', () => {
    expect(urlBaseValida('https://api.openai.com/v1')).toBe(true);
    expect(urlBaseValida('http://127.0.0.1:11434/v1')).toBe(true);
    for (const mala of [
      'no es una url',
      'ftp://x.com',
      'http://api.openai.com/v1',
      'https://u:p@x.com',
      'https://x.com/a b',
      'https://x.com/?k=1',
    ]) {
      expect(urlBaseValida(mala), mala).toBe(false);
    }
  });
});

async function montar() {
  const pinia = createPinia();
  setActivePinia(pinia);
  const guardarProveedor = vi.fn(async () => []);
  const guardarClave = vi.fn(async () => ({ configurada: true, final: 'abcd' }));
  (window as unknown as { entorno: unknown }).entorno = {
    ia: { guardarProveedor, guardarClave },
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const mostrar = ref(false);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () =>
          h(NDialogProvider, null, () =>
            h(DialogoProveedorIa, {
              show: mostrar.value,
              'onUpdate:show': (v: boolean) => (mostrar.value = v),
              proveedor: null,
            }),
          ),
        ),
      ),
  });
  app.use(pinia);
  app.mount(el);
  montados.push({ app, el });
  mostrar.value = true;
  await vi.waitFor(() => expect(document.querySelector('.n-card')).not.toBeNull());
  return { guardarProveedor, guardarClave };
}

async function escribir(sel: string, v: string): Promise<void> {
  const input = document.querySelector(sel) as HTMLInputElement;
  input.value = v;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await nextTick();
  await nextTick();
}

const guardar = (): HTMLButtonElement =>
  [...document.querySelectorAll('.n-card button')].find(
    (b) => b.textContent?.trim() === 'Guardar',
  ) as HTMLButtonElement;

const campoDe = (etiqueta: string): HTMLElement =>
  [...document.querySelectorAll('.n-form-item')].find((f) =>
    f.querySelector('.n-form-item-label')?.textContent?.includes(etiqueta),
  ) as HTMLElement;

describe('Formulario de proveedor de IA', () => {
  it('con el nombre vacío dice qué falta en el propio campo (no solo un borde rojo)', async () => {
    const { guardarProveedor } = await montar();
    await escribir('.n-card input[maxlength="60"]', '');
    guardar().click();
    await nextTick();
    await nextTick();
    expect(campoDe('Nombre').textContent).toContain('Escriba un nombre para el proveedor');
    expect(guardarProveedor).not.toHaveBeenCalled();
  });

  it('una clave de 5000 caracteres se rechaza en el campo, sin llamar al proceso principal', async () => {
    const { guardarProveedor, guardarClave } = await montar();
    await escribir('.n-card input[type="password"]', 'a'.repeat(5000));
    guardar().click();
    await nextTick();
    await nextTick();
    expect(guardarClave).not.toHaveBeenCalled();
    expect(guardarProveedor).not.toHaveBeenCalled();
    await vi.waitFor(() => expect(campoDe('Clave de API').textContent).toMatch(/demasiado larga/));
  });

  it('una clave con espacios dice cuál es el problema en su campo', async () => {
    await montar();
    await escribir('.n-card input[type="password"]', 'sk-abc def');
    await vi.waitFor(() =>
      expect(campoDe('Clave de API').textContent).toContain('no puede llevar espacios'),
    );
  });

  it('con datos válidos guarda el proveedor y la clave', async () => {
    const { guardarProveedor, guardarClave } = await montar();
    await escribir('.n-card input[type="password"]', 'sk-abc123');
    guardar().click();
    await vi.waitFor(() => expect(guardarProveedor).toHaveBeenCalled());
    await vi.waitFor(() => expect(guardarClave).toHaveBeenCalled());
  });
});
