// @vitest-environment happy-dom
import { createPinia, setActivePinia } from 'pinia';
import { NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import DialogoCommitIa from '../src/renderer/componentes/DialogoCommitIa.vue';
import { textos } from '../src/renderer/i18n';

/** «Sugerir commit»: el selector agrupado ofrece solo lo que hay en este equipo. */
const t = textos.proyectos.git.commitIa;
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});

interface Hay {
  proveedores?: boolean;
  locales?: { motor: 'ollama' | 'lmstudio'; modelo: string }[];
  asistentes?: boolean;
}

async function abrir(o: Hay) {
  const sugerir = vi.fn(async () => 'feat: algo');
  (window as unknown as { entorno: unknown }).entorno = {
    on: vi.fn(() => () => undefined),
    ia: {
      proveedores: vi.fn(async () =>
        o.proveedores
          ? [
              {
                id: 'openai',
                nombre: 'OpenAI',
                tipo: 'openai',
                modelo: 'gpt-a',
                urlBase: null,
                clave: { configurada: true },
              },
            ]
          : [],
      ),
    },
    chat: { estado: vi.fn(async () => ({ locales: o.locales ?? [] })) },
    agente: {
      asistentes: vi.fn(async () => [
        { id: 'claude-code', nombre: 'Claude Code', instalado: o.asistentes === true },
        { id: 'codex', nombre: 'Codex', instalado: false },
      ]),
    },
    git: { sugerirCommit: sugerir },
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () =>
          h(DialogoCommitIa, { sitio: { id: 'tienda' } as never, show: true }),
        ),
      ),
  });
  app.use(createPinia());
  setActivePinia(createPinia());
  app.mount(el);
  montados.push({ app, el });
  for (let i = 0; i < 10; i++) {
    await new Promise((r) => setTimeout(r, 0));
    await nextTick();
  }
  return { sugerir };
}

const texto = (): string => document.body.textContent ?? '';
const boton = (): HTMLButtonElement =>
  [...document.querySelectorAll('button')].find((b) => b.textContent?.includes(t.sugerir))!;
async function desplegar(): Promise<string> {
  (document.querySelector('.n-base-selection') as HTMLElement).click();
  await nextTick();
  return document.querySelector('.n-base-select-menu')?.textContent ?? '';
}

describe('DialogoCommitIa: con qué se escribe', () => {
  it('agrupa proveedores, modelos locales y asistentes instalados', async () => {
    await abrir({
      proveedores: true,
      locales: [{ motor: 'ollama', modelo: 'llama3.2:3b' }],
      asistentes: true,
    });
    const menu = await desplegar();
    for (const x of [t.grupoProveedores, t.grupoLocales, t.grupoAsistentes]) {
      expect(menu).toContain(x);
    }
    expect(menu).toContain('llama3.2:3b · Ollama');
    expect(menu).toContain('Claude Code');
    expect(menu).not.toContain('Codex');
    // Con un proveedor elegido hay campo de modelo y se avisa de lo que se envía.
    expect(texto()).toContain(t.modelo);
    expect(texto()).toContain(t.privacidad);
  });

  it('solo con un modelo local: sin campo de modelo, y se dice que no sale del equipo', async () => {
    const { sugerir } = await abrir({
      locales: [
        { motor: 'ollama', modelo: 'gpt-oss:120b-cloud' },
        { motor: 'lmstudio', modelo: 'qwen2.5-7b' },
      ],
    });
    expect(texto()).toContain(t.privacidadLocal);
    const menu = await desplegar();
    expect(menu).not.toContain(t.grupoProveedores);
    expect(menu).not.toContain('cloud');
    boton().click();
    await nextTick();
    expect(sugerir).toHaveBeenCalledWith('tienda', {
      origen: 'local',
      motor: 'lmstudio',
      modelo: 'qwen2.5-7b',
    });
  });

  it('solo con un asistente instalado', async () => {
    const { sugerir } = await abrir({ asistentes: true });
    expect(texto()).toContain(t.privacidadAsistente);
    boton().click();
    await nextTick();
    expect(sugerir).toHaveBeenCalledWith('tienda', { origen: 'asistente', id: 'claude-code' });
  });

  it('sin nada de nada, explica las tres vías', async () => {
    await abrir({});
    expect(texto()).toContain(t.sinProveedores);
    expect(boton()).toBeUndefined();
  });
});
