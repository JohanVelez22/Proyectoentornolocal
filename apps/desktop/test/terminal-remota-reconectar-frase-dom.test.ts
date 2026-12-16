// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';

// Reconectar una sesión cuya clave privada tiene frase de paso: el núcleo la pide cada vez, y la
// pestaña solo enseñaba el error, sin forma de escribirla (había que rehacer la conexión entera).
vi.mock('@xterm/xterm', () => ({
  Terminal: class {
    cols = 80;
    rows = 24;
    options: Record<string, unknown> = {};
    element: HTMLElement | null = null;
    open(el: HTMLElement): void {
      this.element = document.createElement('div');
      el.appendChild(this.element);
    }
    focus(): void {}
    loadAddon(): void {}
    onData(): void {}
    onResize(): void {}
    attachCustomKeyEventHandler(): void {}
    write(): void {}
    dispose(): void {}
    getSelection(): string {
      return '';
    }
  },
}));
vi.mock('@xterm/addon-fit', () => ({
  FitAddon: class {
    fit(): void {}
  },
}));
vi.mock('@xterm/addon-search', () => ({ SearchAddon: class {} }));
vi.mock('@xterm/addon-web-links', () => ({ WebLinksAddon: class {} }));

import VistaSesion from '../src/renderer/componentes/herramientas/terminalRemota/VistaSesion.vue';
import {
  abrirSesion,
  reiniciarParaPruebas,
} from '../src/renderer/componentes/herramientas/terminalRemota/sesiones';

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  reiniciarParaPruebas();
});
const esperar = async (): Promise<void> => {
  for (let i = 0; i < 8; i++) {
    await Promise.resolve();
    await nextTick();
  }
};

describe('Terminal remota: reconectar con una clave con frase de paso', () => {
  it('pide la frase y reconecta con ella', async () => {
    const oyentes: Record<string, (d: unknown) => void> = {};
    let n = 0;
    const conectar = vi.fn(async (_c: unknown, secretos: { frase?: string | null }) => {
      if (n > 0 && secretos.frase !== 'mi frase') throw { codigo: 'ssh.frase_requerida' };
      return { id: `s${(n += 1)}` };
    });
    (window as unknown as { entorno: unknown }).entorno = {
      terminalRemota: { conectar, cerrar: vi.fn(async () => undefined) },
      herramientas: { fuenteTerminalesEstado: async () => [] },
      on: (nombre: string, fn: (d: unknown) => void) => {
        oyentes[nombre] = fn;
        return () => undefined;
      },
    };
    const s = await abrirSesion(
      {
        protocolo: 'ssh',
        host: 'servidor.test',
        puerto: 22,
        usuario: 'ana',
        auth: 'clave',
      } as never,
      'ana@servidor',
      {},
    );
    oyentes['terminal:estado']!({ id: 's1', fase: 'cerrado', grabando: false });

    const el = document.createElement('div');
    document.body.appendChild(el);
    const app = createApp({
      render: () =>
        h(NNotificationProvider, null, () =>
          h(NMessageProvider, null, () =>
            h(NDialogProvider, null, () => h(VistaSesion, { clave: s.clave })),
          ),
        ),
    });
    app.mount(el);
    montados.push({ app, el });
    await esperar();

    el.querySelector<HTMLButtonElement>('[data-testid="tr-reconectar"]')!.click();
    await esperar();
    const campo = document.querySelector<HTMLInputElement>(
      '[data-testid="tr-frase-reconectar"] input',
    );
    expect(campo).not.toBeNull();
    campo!.value = 'mi frase';
    campo!.dispatchEvent(new Event('input', { bubbles: true }));
    await esperar();
    document
      .querySelector<HTMLButtonElement>('[data-testid="tr-frase-reconectar-enviar"]')!
      .click();
    await esperar();
    expect(conectar).toHaveBeenLastCalledWith(expect.anything(), {
      contrasena: null,
      frase: 'mi frase',
      usarGuardada: false,
    });
    expect(s.id).toBe('s2');
  });
});
