// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import PromptTerminal from '../src/renderer/componentes/herramientas/PromptTerminal.vue';

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.innerHTML = '';
});

const esperar = async (): Promise<void> => {
  for (let i = 0; i < 5; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 0));
};

async function montar(plataforma: string) {
  Object.defineProperty(navigator, 'platform', { value: plataforma, configurable: true });
  const sistema = {
    abrirUrl: vi.fn(async () => undefined),
    copiar: vi.fn(async () => undefined),
  };
  const herramientas = {
    ohMyPoshEstado: vi.fn(async () => ({
      instalado: false,
      integridad: 'ausente',
      version: null,
      versionOficial: '1.0.0',
      perfiles: [],
      fuenteNerd: 'no-detectada',
      politica: null,
    })),
    ohMyPoshInstalar: vi.fn(async () => undefined),
    ohMyPoshAplicar: vi.fn(async () => undefined),
    ohMyPoshInstalarFuente: vi.fn(async () => undefined),
    ohMyPoshAbrirTerminal: vi.fn(async () => undefined),
  };
  (window as unknown as { entorno: unknown }).entorno = {
    sistema,
    herramientas,
    on: () => () => undefined,
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(PromptTerminal))),
      ),
  });
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  return { el, sistema, herramientas };
}

const clic = async (el: HTMLElement, texto: string): Promise<void> => {
  const objetivo = [...el.querySelectorAll('label, button')].find((n) =>
    (n.textContent ?? '').trim().startsWith(texto),
  ) as HTMLElement | undefined;
  expect(objetivo, texto).toBeTruthy();
  objetivo!.click();
  await esperar();
};

/** Los pasos con comandos van plegados cuando el panel guiado sirve en este equipo. */
const abrirPasos = async (el: HTMLElement): Promise<void> => {
  (el.querySelector('.n-collapse-item__header-main') as HTMLElement).click();
  await esperar();
};

describe('Prompt de terminal: guía por sistema (G3s)', () => {
  it('en Windows muestra el panel de Oh My Posh y los comandos de winget', async () => {
    const { el } = await montar('Win32');
    expect(el.querySelector('[data-testid="omp-instalar"]')).toBeTruthy();
    // Los pasos con comandos van plegados: se abren al pulsar «Paso a paso con comandos».
    expect(el.textContent).not.toContain('winget install');
    const cab = el.querySelector('.n-collapse-item__header-main') as HTMLElement;
    cab.click();
    await esperar();
    expect(el.textContent).toContain('winget install JanDeDobbeleer.OhMyPosh -s winget');
    expect(el.textContent).toContain('oh-my-posh init pwsh');
    expect(el.textContent).not.toContain('uninstall_oh_my_zsh');
  });

  it('en un Mac, el panel de Oh My Posh y la guía de Oh My Zsh', async () => {
    const { el } = await montar('MacIntel');
    expect(el.querySelector('[data-testid="omp-instalar"]')).toBeTruthy();
    // Sin lo que solo existe en Windows: la política de PowerShell y PowerShell 7.
    expect(el.querySelector('[data-paso="politica"]')).toBeNull();
    expect(el.querySelector('[data-testid^="pwsh7"]')).toBeNull();
    await abrirPasos(el);
    expect(el.querySelector('[data-testid="prompt-programa"]')).toBeNull();
    expect(el.textContent).toContain('brew install --cask font-meslo-lg-nerd-font');
    expect(el.textContent).toContain('uninstall_oh_my_zsh');
    expect(el.textContent).not.toContain('winget install');
  });

  it('en Linux deja elegir entre Zsh y Bash y cambia los comandos', async () => {
    const { el } = await montar('Linux x86_64');
    await abrirPasos(el);
    expect(el.querySelector('[data-testid="prompt-programa"]')).toBeTruthy();
    expect(el.textContent).toContain('ohmyzsh/ohmyzsh/master/tools/install.sh');
    expect(el.textContent).toContain('chsh -s');
    await clic(el, 'Bash');
    expect(el.textContent).toContain('ohmybash/oh-my-bash/master/tools/install.sh');
    expect(el.textContent).toContain('uninstall_oh_my_bash');
    expect(el.textContent).not.toContain('ohmyzsh/ohmyzsh/master/tools/install.sh');
  });

  it('el selector de sistema cambia la guía', async () => {
    const { el } = await montar('Linux x86_64');
    await clic(el, 'macOS');
    expect(el.querySelector('[data-testid="prompt-programa"]')).toBeNull();
    expect(el.textContent).toContain('brew install');
    await clic(el, 'Windows');
    // Solo lo de Windows: la guía de winget. Desde Linux no se ofrece instalar en Windows.
    expect(el.textContent).toContain('winget install JanDeDobbeleer.OhMyPosh');
    expect(el.querySelector('[data-testid="omp-instalar"]')).toBeNull();
    expect(el.textContent).not.toContain('brew install');
  });

  it('copiar manda el comando al portapapeles y no ejecuta nada', async () => {
    const { el, sistema, herramientas } = await montar('MacIntel');
    await abrirPasos(el);
    const boton = el.querySelector('[data-paso="instalar"] button') as HTMLElement;
    boton.click();
    await esperar();
    expect(sistema.copiar).toHaveBeenCalledOnce();
    expect((sistema.copiar.mock.calls[0] as unknown[])[0]).toContain('ohmyzsh/ohmyzsh');
    expect(herramientas.ohMyPoshInstalar).not.toHaveBeenCalled();
    expect(herramientas.ohMyPoshAplicar).not.toHaveBeenCalled();
  });

  it('las páginas oficiales se abren por https', async () => {
    const { el, sistema } = await montar('MacIntel');
    await clic(el, 'ohmyz.sh');
    await clic(el, 'nerdfonts.com');
    const urls = sistema.abrirUrl.mock.calls.map((c) => (c as unknown[])[0] as string);
    expect(urls).toEqual(['https://ohmyz.sh/', 'https://www.nerdfonts.com/font-downloads']);
  });
});
