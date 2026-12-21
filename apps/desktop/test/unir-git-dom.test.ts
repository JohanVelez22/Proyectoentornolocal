// @vitest-environment happy-dom
import { NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, ref, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import UnirGit from '../src/renderer/componentes/UnirGit.vue';

/** Unir dos historiales: nada se toca sin elegir en cada choque, y lo enviado es lo elegido. */
const montados: App[] = [];
afterEach(() => {
  for (const a of montados.splice(0)) a.unmount();
  document.body.innerHTML = '';
});
const esperar = async (): Promise<void> => {
  for (let i = 0; i < 8; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 0));
  for (let i = 0; i < 4; i++) await nextTick();
};
const hash = 'a'.repeat(40);

async function montar(previa: object) {
  const unir = vi.fn(async () => ({ estado: 'unida', conflictos: [] }));
  const unido = vi.fn();
  (window as unknown as { entorno: unknown }).entorno = {
    on: () => () => undefined,
    git: {
      previaUnir: async () => ({
        destino: hash,
        upstream: 'origin/main',
        adelante: 1,
        atras: 2,
        conflictos: [],
        ...previa,
      }),
      unir,
    },
  };
  const show = ref(true);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () =>
          h(UnirGit, {
            sitio: { id: 's1' } as never,
            show: show.value,
            'onUpdate:show': (v: boolean) => (show.value = v),
            onUnido: unido,
          }),
        ),
      ),
  });
  const el = document.createElement('div');
  document.body.appendChild(el);
  app.mount(el);
  montados.push(app);
  await esperar();
  return { unir, unido };
}
const boton = () => document.querySelector<HTMLElement>('[data-testid="unir-confirmar"]');

describe('UnirGit', () => {
  it('sin choques se une con un clic', async () => {
    const { unir, unido } = await montar({ estado: 'limpia' });
    boton()!.click();
    await esperar();
    expect(unir).toHaveBeenCalledWith('s1', hash, {}, true);
    expect(unido).toHaveBeenCalledOnce();
  });

  it('con choques no deja unir hasta elegir en todos', async () => {
    const { unir } = await montar({ estado: 'conflictos', conflictos: ['a.php', 'b.php'] });
    expect(boton()).toBeNull();
    const radios = [...document.querySelectorAll<HTMLInputElement>('input[type="radio"]')];
    expect(radios).toHaveLength(4);
    radios[0]!.click();
    await esperar();
    expect(boton()).toBeNull();
    radios[3]!.click();
    await esperar();
    boton()!.click();
    await esperar();
    expect(unir).toHaveBeenCalledWith('s1', hash, { 'a.php': 'mio', 'b.php': 'suyo' }, true);
  });

  it('con cambios sin guardar no ofrece unir', async () => {
    await montar({ estado: 'cambios_locales' });
    expect(boton()).toBeNull();
  });
});
