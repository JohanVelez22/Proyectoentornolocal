// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createPinia } from 'pinia';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Github from '../src/renderer/componentes/herramientas/Github.vue';

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});
const esperar = async (): Promise<void> => {
  for (let i = 0; i < 8; i++) {
    await nextTick();
    await new Promise((r) => setTimeout(r, 0));
  }
};

const base = {
  propio: true,
  privado: false,
  descripcion: 'Demo',
  lenguaje: 'TypeScript',
  estrellas: 3,
  bifurcaciones: 1,
  problemas: 1,
  propuestas: 1,
  actualizado: '2026-12-01T00:00:00Z',
};
const repoA = { ...base, repo: 'yo/app', url: 'https://github.com/yo/app' };
const detalle = {
  ...repoA,
  observadores: 2,
  ramaPrincipal: 'main',
  totalRamas: 1,
  ramas: [],
  cambios: [],
  conversaciones: [
    {
      tipo: 'problema',
      numero: 1,
      titulo: 'Falla al abrir',
      estado: 'abierto',
      autor: 'a',
      fecha: '2026-12-01T00:00:00Z',
      comentarios: 0,
      url: 'u1',
    },
    {
      tipo: 'propuesta',
      numero: 2,
      titulo: 'Arregla el menú',
      estado: 'abierto',
      autor: 'b',
      fecha: '2026-12-01T00:00:00Z',
      comentarios: 0,
      url: 'u2',
    },
  ],
  versiones: [
    {
      nombre: 'v1',
      etiqueta: 'v1',
      fecha: '2026-12-01T00:00:00Z',
      previa: false,
      principal: true,
      descargas: 40,
      archivos: [],
    },
  ],
  estrellasRecientes: [],
  trafico: { visitas: 5, visitantes: 2, clones: 0, clonadores: 0 },
  consultado: Date.now(),
};

async function montar() {
  const api = {
    github: {
      tablero: vi.fn(async () => ({ usuario: 'yo', repos: [repoA], perdidos: [] })),
      sugerencias: vi.fn(async (x: string) => ({
        motivo: 'repo',
        termino: x,
        repos: [
          { ...base, propio: false, repo: 'vuejs/pinia', url: 'https://github.com/vuejs/pinia' },
        ],
      })),
      seguir: vi.fn(async () => 'vuejs/pinia'),
      detalle: vi.fn(async () => detalle),
      dejarDeSeguir: vi.fn(),
    },
    sistema: { abrirUrl: vi.fn(async () => undefined), copiar: vi.fn() },
    git: { disponible: vi.fn(async () => ({ git: 'git', gh: 'gh', ghSesion: true })) },
    on: vi.fn(() => () => undefined),
  };
  (window as unknown as { entorno: unknown }).entorno = api;
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(Github))),
      ),
  });
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  return { el, api };
}

describe('GitHub: buscar antes de seguir y cifras que llevan a su detalle', () => {
  it('escribir y pulsar «Buscar» no sigue nada: enseña el repositorio y se sigue desde ahí', async () => {
    const { el, api } = await montar();
    const input = el.querySelector<HTMLInputElement>('#github-seguir')!;
    input.value = 'vuejs/pinia';
    input.dispatchEvent(new Event('input'));
    await esperar();
    el.querySelector<HTMLButtonElement>('[data-github-buscar]')!.click();
    await esperar();
    expect(api.github.sugerencias).toHaveBeenCalledWith('vuejs/pinia');
    expect(api.github.seguir).not.toHaveBeenCalled();
    expect(el.querySelector('[data-sugerido="vuejs/pinia"]')).not.toBeNull();
    el.querySelector<HTMLButtonElement>('[data-github-seguir]')!.click();
    await esperar();
    expect(api.github.seguir).toHaveBeenCalledWith('vuejs/pinia');
  });

  it('cada cifra tiene su color; problemas filtra la lista y las de GitHub abren su página', async () => {
    const { el, api } = await montar();
    el.querySelector<HTMLButtonElement>('[data-repo="yo/app"]')!.click();
    await esperar();
    const cifra = (id: string) => el.querySelector<HTMLButtonElement>(`[data-cifra="${id}"]`)!;
    expect(cifra('estrellas').className).toMatch(/tono-aviso/);
    expect(cifra('problemas').className).toMatch(/tono-error/);
    cifra('problemas').click();
    await esperar();
    expect(el.textContent).toContain('Falla al abrir');
    expect(el.textContent).not.toContain('Arregla el menú');
    cifra('copias').click();
    await esperar();
    expect(api.sistema.abrirUrl).toHaveBeenCalledWith('https://github.com/yo/app/forks');
    cifra('visitas').click();
    await esperar();
    expect(api.sistema.abrirUrl).toHaveBeenCalledWith('https://github.com/yo/app/graphs/traffic');
  });
});
