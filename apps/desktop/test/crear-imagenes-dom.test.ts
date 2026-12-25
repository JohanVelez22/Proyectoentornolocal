// @vitest-environment happy-dom
import { createPinia, setActivePinia } from 'pinia';
import { NDialogProvider, NMessageProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import CrearImagenes from '../src/renderer/componentes/herramientas/CrearImagenes.vue';
import { cambiarIdioma } from '../src/renderer/i18n';
import { useSitios } from '../src/renderer/stores/sitios';

// «Crear imágenes» con una API simulada: ningún proveedor real, ninguna cuenta, ninguna clave.
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  cambiarIdioma('es');
  vi.restoreAllMocks();
});

async function asentar(): Promise<void> {
  for (let i = 0; i < 8; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 0));
  for (let i = 0; i < 8; i++) await nextTick();
}

function q(testid: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-testid="${testid}"]`);
}
function qa(testid: string): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>(`[data-testid="${testid}"]`)];
}

type Imagen = {
  archivo: string;
  prompt: string;
  proveedor: string;
  modelo: string;
  tamano: string;
  estilo: string;
  editada: boolean;
  fecha: string;
};

async function montar(opts: {
  claves?: { gemini: boolean; openai: boolean };
  crear?: (p: { prompt: string }) => Promise<Imagen>;
  listar?: Imagen[];
}) {
  const crear = vi.fn(
    opts.crear ??
      (async (p: { prompt: string }) => ({
        archivo: 'zorro-20261225-120000.png',
        prompt: p.prompt,
        proveedor: 'gemini',
        modelo: 'gemini-2.5-flash-image',
        tamano: 'cuadrada',
        estilo: 'ninguno',
        editada: false,
        fecha: '2026-12-25T12:00:00Z',
      })),
  );
  const leer = vi.fn(async () => ({ base64: 'QUJD', tipo: 'image/png' }));
  const borrar = vi.fn(async () => undefined);
  const guardarClave = vi.fn(async () => ({ configurada: true, final: 'abcd' }));
  const claves = vi.fn(async () => opts.claves ?? { gemini: true, openai: false });
  const listar = vi.fn(async () => opts.listar ?? []);
  (window as unknown as { entorno: unknown }).entorno = {
    imagenes: { crear, listar, leer, borrar, guardarClave, claves },
  };

  setActivePinia(createPinia());
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () => h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(CrearImagenes))),
  });
  const pinia = createPinia();
  app.use(pinia);
  setActivePinia(pinia);
  const sitios = useSitios();
  (sitios.lista as unknown[]).push({ id: 'demo', nombre: 'Demo', dominio: 'demo.test' });
  app.mount(el);
  montados.push({ app, el });
  await asentar();
  return { crear, leer, borrar, guardarClave, claves, listar };
}

describe('Crear imágenes (herramienta)', () => {
  it('genera una imagen y la muestra en la galería', async () => {
    const { crear, leer } = await montar({ claves: { gemini: true, openai: false } });
    const prompt = q('crear-imagen-prompt')!.querySelector('textarea')!;
    prompt.value = 'un zorro';
    prompt.dispatchEvent(new Event('input'));
    await asentar();
    q('crear-imagen-generar')!.click();
    await asentar();
    expect(crear).toHaveBeenCalledOnce();
    expect(crear.mock.calls[0]![0]).toMatchObject({ sitioId: 'demo', prompt: 'un zorro' });
    expect(leer).toHaveBeenCalled();
    expect(qa('crear-imagen-item')).toHaveLength(1);
  });

  it('sin la clave del proveedor de nube pide la clave y no deja generar', async () => {
    await montar({ claves: { gemini: false, openai: false } });
    expect(q('crear-imagen-clave')).not.toBeNull();
    const generar = q('crear-imagen-generar')!.closest('button') ?? q('crear-imagen-generar');
    expect((generar as HTMLButtonElement).disabled).toBe(true);
  });

  it('muestra un error claro cuando el proveedor falla', async () => {
    const crear = vi.fn(async () => {
      throw new Error('El proveedor no devolvió ninguna imagen.');
    });
    await montar({ claves: { gemini: true, openai: false }, crear });
    const prompt = q('crear-imagen-prompt')!.querySelector('textarea')!;
    prompt.value = 'algo';
    prompt.dispatchEvent(new Event('input'));
    await asentar();
    q('crear-imagen-generar')!.click();
    await asentar();
    expect(q('crear-imagen-error')!.textContent).toContain('no devolvió');
  });
});
