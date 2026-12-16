// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import PromptWsl from '../src/renderer/componentes/herramientas/PromptWsl.vue';
import { textos } from '../src/renderer/i18n';

/**
 * «Volver al aspecto anterior» del tema en WSL. Antes había un «Deshacer» siempre a la vista, que
 * no decía qué deshacía y avisaba (mal) de que volvía TODO el archivo. Ahora el botón solo sale si
 * el núcleo dice que hay a qué volver, explica a qué se vuelve y que lo escrito a mano se conserva,
 * y escribe exactamente lo mostrado (dos huellas y `true`). Todo con un `window.entorno` simulado:
 * aquí no hay WSL ni se ejecuta nada.
 */
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
});
const esperar = async (): Promise<void> => {
  for (let i = 0; i < 8; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 0));
  for (let i = 0; i < 4; i++) await nextTick();
};
const HB = 'b'.repeat(64);
const H = 'c'.repeat(64);
const tv = textos.p12.wsl;

type Anterior = { tema: string | null } | null;

async function montar(inicial: { tema: string | null; anterior: Anterior }) {
  const rc = { existe: true, ...inicial };
  const vista = {
    distro: 'Ubuntu',
    usuario: 'ana',
    programa: 'ohmyzsh',
    ruta: '\\\\wsl.localhost\\Ubuntu\\home\\ana\\.zshrc',
    existe: true,
    antes: 'a',
    despues: 'b',
    huellaBase: HB,
    huella: H,
    cambia: true,
    diff: [
      { tipo: 'quita', texto: 'ZSH_THEME="agnoster"' },
      { tipo: 'agrega', texto: 'ZSH_THEME="ys"' },
    ],
  };
  const herramientas = {
    promptWslEstado: vi.fn(async () => ({
      estado: 'listo',
      distros: [{ nombre: 'Ubuntu', porDefecto: true, version: 2 }],
    })),
    promptWslDetalle: vi.fn(async () => ({
      distro: 'Ubuntu',
      predeterminado: 'ana',
      herramientas: { zsh: true, bash: true, git: true },
      usuarios: [
        {
          nombre: 'ana',
          shell: 'zsh',
          ohMyZsh: true,
          ohMyBash: false,
          zshrc: { ...rc },
          bashrc: { existe: true, tema: null, anterior: null },
        },
      ],
    })),
    promptWslComando: vi.fn(async () => ({
      ejecutable: 'wsl.exe',
      args: [],
      comando: 'wsl.exe …',
    })),
    promptWslTemas: vi.fn(async () => ['agnoster', 'ys']),
    promptWslVistaTema: vi.fn(async () => vista),
    promptWslAplicarTema: vi.fn(async () => {
      rc.anterior = { tema: rc.tema };
      rc.tema = 'ys';
      return { respaldo: '.zshrc.wolfcore-1.bak', cambiado: true, modo: 'restaurado' };
    }),
    promptWslDeshacerVista: vi.fn(async () => ({
      ...vista,
      copia: '.zshrc.wolfcore-1.bak',
      temaAnterior: rc.anterior?.tema ?? null,
    })),
    promptWslDeshacer: vi.fn(async () => {
      const previo = rc.anterior?.tema ?? null;
      rc.anterior = { tema: rc.tema };
      rc.tema = previo;
      return { respaldo: '.zshrc.wolfcore-2.bak', cambiado: true, modo: 'restaurado' };
    }),
    wslAbrir: vi.fn(async () => undefined),
  };
  (window as unknown as { entorno: unknown }).entorno = { herramientas, on: () => () => undefined };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(PromptWsl))),
      ),
  });
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  return { el, herramientas };
}
const q = (el: ParentNode, id: string): HTMLElement | null =>
  el.querySelector(`[data-testid="${id}"]`);
const clic = async (b: HTMLElement | null): Promise<void> => {
  expect(b).toBeTruthy();
  b!.click();
  await esperar();
};

describe('PromptWsl: «Volver al aspecto anterior»', () => {
  it('sin nada a qué volver no hay botón (ni el antiguo «Deshacer»)', async () => {
    const { el } = await montar({ tema: null, anterior: null });
    expect(q(el, 'prompt-wsl')).toBeTruthy();
    expect(q(el, 'wsl-tema')).toBeTruthy();
    expect(q(el, 'wsl-volver')).toBeNull();
    expect(q(el, 'wsl-deshacer')).toBeNull();
    expect(el.textContent).not.toContain(textos.herramientas.archivoAjeno.deshacer);
  });

  it('con un tema anterior: dice a cuál vuelve y que lo escrito a mano se conserva', async () => {
    const { el, herramientas } = await montar({ tema: 'agnoster', anterior: { tema: 'ys' } });
    const boton = q(el, 'wsl-volver');
    expect(boton?.textContent?.trim()).toBe(tv.volver);
    await clic(boton);
    expect(herramientas.promptWslDeshacerVista).toHaveBeenCalledWith('Ubuntu', 'ana', 'ohmyzsh');
    const aviso = q(el, 'wsl-volver-aviso')!.textContent!;
    expect(aviso).toContain(tv.volverTema.replace('{tema}', 'ys'));
    expect(aviso).toContain(tv.volverConserva);
    // Ya no promete (mal) que vuelve todo el archivo.
    expect(aviso).not.toContain('TODO');
    expect(q(el, 'vista-diff')).toBeTruthy();
    expect(herramientas.promptWslDeshacer).not.toHaveBeenCalled();
    const escribir = q(el, 'wsl-escribir');
    expect(escribir?.textContent?.trim()).toBe(tv.volver);
    await clic(escribir);
    expect(herramientas.promptWslDeshacer).toHaveBeenCalledWith(
      'Ubuntu',
      'ana',
      'ohmyzsh',
      HB,
      H,
      true,
    );
    expect(q(el, 'wsl-resultado')?.textContent).toBe(tv.volverHecho);
    expect(q(el, 'wsl-volver-pista')).toBeNull();
  });

  it('sin tema anterior: avisa de que se quita el tema de WolfCore Dev', async () => {
    const { el } = await montar({ tema: 'agnoster', anterior: { tema: null } });
    await clic(q(el, 'wsl-volver'));
    const aviso = q(el, 'wsl-volver-aviso')!.textContent!;
    expect(aviso).toContain(tv.volverSinTema);
    expect(aviso).toContain(tv.volverConserva);
  });

  it('tras aplicar un tema aparece el botón y una pista de cómo volver', async () => {
    const { el, herramientas } = await montar({ tema: null, anterior: null });
    expect(q(el, 'wsl-volver')).toBeNull();
    // El selector pide la vista previa con `verTema`; aquí se llama igual, sin abrir el desplegable.
    const instancia = (
      el.querySelector('[data-testid="prompt-wsl"]') as unknown as {
        __vueParentComponent: { setupState: { verTema: (t: string) => Promise<void> } };
      }
    ).__vueParentComponent.setupState;
    await instancia.verTema('ys');
    await esperar();
    await clic(q(el, 'wsl-escribir'));
    expect(herramientas.promptWslAplicarTema).toHaveBeenCalledWith(
      'Ubuntu',
      'ana',
      'ohmyzsh',
      'ys',
      HB,
      H,
      true,
    );
    expect(q(el, 'wsl-volver')).toBeTruthy();
    expect(q(el, 'wsl-volver-pista')?.textContent?.trim()).toBe(tv.volverPista);
  });

  it('los 16 idiomas nombran el botón igual en la introducción y en la pista', async () => {
    const { diccionarios } = await import('../src/renderer/i18n');
    for (const i of [
      ...['es', 'en', 'fr', 'pt', 'de', 'hi', 'id', 'it'],
      ...['ja', 'ko', 'nl', 'pl', 'ru', 'tr', 'uk', 'zh'],
    ] as const) {
      const w = diccionarios[i].p12.wsl;
      expect(diccionarios[i].herramientas.promptWsl.intro, i).toContain(w.volver);
      expect(w.volverPista, i).toContain(w.volver);
      expect(w.volverTema, i).toContain('{tema}');
      if (i !== 'en') expect(w.volver, i).not.toBe(diccionarios.en.p12.wsl.volver);
    }
  });
});
