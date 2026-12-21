// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createPinia } from 'pinia';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Portapapeles from '../src/renderer/componentes/herramientas/Portapapeles.vue';
import { textos } from '../src/renderer/i18n';
import type { EstadoPortapapeles } from '../src/shared/portapapeles';

/** Herramienta Portapapeles, con dobles: nunca se lee ni se toca el portapapeles real. */
let montado: { app: App; el: HTMLElement } | null = null;
afterEach(() => {
  montado?.app.unmount();
  montado = null;
  document.body.innerHTML = '';
});
const esperar = async (): Promise<void> => {
  for (let v = 0; v < 3; v++) {
    for (let i = 0; i < 5; i++) await nextTick();
    await new Promise((r) => setTimeout(r, 0));
  }
};
const q = (id: string): HTMLElement | null => document.querySelector(`[data-testid="${id}"]`);
const estado = (extra: Partial<EstadoPortapapeles> = {}): EstadoPortapapeles => ({
  activo: true,
  atajo: 'Ctrl+Mayús+V',
  atajoLibre: true,
  persistente: true,
  elementos: [
    { id: 'a1', tipo: 'texto', texto: 'composer install', tamano: 16, fecha: 1_700_000_000_000 },
  ] as EstadoPortapapeles['elementos'],
  ...extra,
});

async function montar(inicial: EstadoPortapapeles) {
  const portapapeles = {
    estado: vi.fn(async () => inicial),
    activar: vi.fn(async () => estado()),
    usar: vi.fn(async () => null),
    borrar: vi.fn(async () => undefined),
    vaciar: vi.fn(async () => undefined),
    abrirVentana: vi.fn(async () => undefined),
  };
  (window as unknown as { entorno: unknown }).entorno = { on: () => () => undefined, portapapeles };
  const el = document.createElement('div');
  document.body.append(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(Portapapeles))),
      ),
  });
  app.use(createPinia()).mount(el);
  montado = { app, el };
  await esperar();
  return portapapeles;
}

describe('Portapapeles', () => {
  it('viene apagado: solo se guarda cuando la persona lo enciende', async () => {
    const api = await montar(estado({ activo: false, elementos: [] }));
    expect(q('portapapeles-abrir')).toBeNull();
    expect(api.activar).not.toHaveBeenCalled();
    q('portapapeles-activar')!.click();
    await esperar();
    expect(api.activar).toHaveBeenCalledWith(true);
    expect(q('portapapeles-lista')!.textContent).toContain('composer install');
  });

  it('copia y borra el elegido, y vacía solo tras confirmar', async () => {
    const api = await montar(estado());
    q('portapapeles-copiar-a1')!.click();
    await esperar();
    expect(api.usar).toHaveBeenCalledWith('a1');
    q('portapapeles-borrar-a1')!.click();
    await esperar();
    expect(api.borrar).toHaveBeenCalledWith('a1');
    q('portapapeles-vaciar')!.click();
    await esperar();
    expect(api.vaciar).not.toHaveBeenCalled();
    expect(document.body.textContent).toContain(textos.r21.portapapeles.vaciarTitulo);
  });

  it('avisa si otro programa usa el atajo o si no se puede cifrar', async () => {
    await montar(estado({ atajoLibre: false, persistente: false }));
    expect(q('portapapeles-atajo-ocupado')).not.toBeNull();
    expect(q('portapapeles-no-persistente')).not.toBeNull();
  });
});
