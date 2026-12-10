// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createApp, h, type App } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import BloqueComando from '../src/renderer/componentes/comun/BloqueComando.vue';

/**
 * Bloques de comando (ronda del 11 dic, P2, §2.3): un solo componente para las guías, el prompt
 * nunca se copia y no quedan cajas grises u oscuras propias.
 */
const R = join(__dirname, '..', 'src', 'renderer');
const leer = (...p: string[]): string => readFileSync(join(R, ...p), 'utf8');
const copiar = vi.fn(async () => undefined);
let app: App | null = null;

beforeEach(() => {
  copiar.mockClear();
  vi.stubGlobal(
    'window',
    Object.assign(globalThis.window, {
      entorno: { on: vi.fn(() => () => undefined), sistema: { copiar } },
    }),
  );
});
afterEach(() => {
  app?.unmount();
  app = null;
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

function montar(props: {
  comandos: string | string[];
  shell?: 'powershell' | 'bash' | 'cmd';
  testid?: string;
}): HTMLElement {
  const el = document.createElement('div');
  document.body.appendChild(el);
  app = createApp({ render: () => h(BloqueComando, props) });
  app.mount(el);
  return el;
}

describe('BloqueComando', () => {
  it('el prompt lo pinta CSS: el texto y lo copiado son solo los comandos', async () => {
    const el = montar({
      comandos: ['wsl --install -d Ubuntu', 'wsl --set-default-version 2'],
      shell: 'powershell',
      testid: 'cmd',
    });
    const code = el.querySelector('[data-testid="cmd"]')!;
    expect(code.textContent).not.toContain('PS>');
    expect(el.querySelector('.linea')!.getAttribute('data-prompt')).toBe('PS>');
    expect(el.textContent).toContain('PowerShell');
    (el.querySelector('[data-copiar-comando]') as HTMLButtonElement).click();
    await vi.waitFor(() => expect(copiar).toHaveBeenCalled());
    expect(copiar).toHaveBeenCalledWith('wsl --install -d Ubuntu\nwsl --set-default-version 2');
    await vi.waitFor(() =>
      expect(el.querySelector('[aria-live="polite"]')!.textContent).not.toBe(''),
    );
  });

  it('sin shell no hay prompt ni etiqueta', () => {
    const el = montar({ comandos: 'npm i -g pnpm' });
    expect(el.querySelector('.con-prompt')).toBeNull();
    expect(el.querySelector('.shell')).toBeNull();
  });
});

describe('sin cajas de código propias', () => {
  it('Wsl, PromptWsl, Oh My Posh y la confirmación de piezas usan BloqueComando', () => {
    for (const f of ['Wsl.vue', 'PromptWsl.vue', 'OhMyPosh.vue', 'ComandoPieza.vue']) {
      const s = leer('componentes', 'herramientas', f);
      expect(s, f).toContain('<BloqueComando');
      expect(s, f).not.toContain('class="wsl-comando"');
      expect(s, f).not.toContain('class="omp-comando"');
    }
    expect(leer('componentes', 'herramientas', 'ComandoPieza.vue')).not.toContain('<pre');
  });

  it('el código del manual y de las guías usa el fondo del tema, nunca la caja hundida', () => {
    const css = leer('estilos.css');
    const pre = /\.wc-articulo pre \{([^}]*)\}/.exec(css)![1]!;
    expect(pre).toContain('var(--wc-codigo-fondo)');
    expect(pre).not.toContain('superficie-hundida');
    for (const f of ['GuiaGit.vue', 'GuiaHttp.vue', 'GuiaTuneles.vue', 'GuiaTunelesManuales.vue']) {
      const s = leer('componentes', 'herramientas', f);
      const estilo = s.slice(s.indexOf('<style'));
      expect(estilo, f).toContain('var(--wc-codigo-fondo)');
      expect(estilo, f).not.toContain('12.5px');
      expect(estilo, f).not.toMatch(/opacity: 0\.7\d/);
    }
  });
});
