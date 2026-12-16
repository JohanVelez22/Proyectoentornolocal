// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import SeccionSubdominiosSitio from '../src/renderer/componentes/SeccionSubdominiosSitio.vue';
import { diccionarios } from '../src/renderer/i18n';
import { registrarIpc, type IpcMainLike, type NucleoIpc } from '../src/main/ipc';
import { RUTAS_IPC, type Sitio } from '../src/shared/api';

/**
 * G3c: subdominios `*.proyecto.test` en la tarjeta del proyecto. Solo el comodín (sin nombres
 * concretos) guarda sin pedir nada; con nombres concretos se muestran las líneas exactas del
 * archivo hosts y solo se guarda tras confirmar (true exacto). Las etiquetas inválidas se avisan
 * junto al campo y no se añaden.
 */
const t = diccionarios.es.subdominiosSitio;
const aplicar = { nginx: { ok: true }, hosts: { ok: true }, httpsPendiente: [] };

let sitios: Record<string, ReturnType<typeof vi.fn>>;
const montados: { app: App; el: HTMLElement }[] = [];
beforeEach(() => {
  sitios = {
    subdominiosPrevia: vi.fn(async (_id: string, d: { comodin: boolean; lista: string[] }) => ({
      hostsAgregar: d.comodin
        ? d.lista.flatMap((l) => [`127.0.0.1  ${l}.tienda.test`, `::1  ${l}.tienda.test`])
        : [],
      hostsQuitar: [],
      serverName: `server_name tienda.test${d.comodin ? ' *.tienda.test' : ''};`,
      certificado: [],
      tocaHosts: d.comodin && d.lista.length > 0,
      huella: 'a'.repeat(64),
    })),
    subdominios: vi.fn(async (_id: string, d: object) => ({ sitio: { subdominios: d }, aplicar })),
  };
  (window as unknown as { entorno: unknown }).entorno = { sitios, on: () => () => undefined };
});
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});

const espera = async () => {
  for (let i = 0; i < 6; i++) {
    await nextTick();
    await Promise.resolve();
  }
};
const sitio = { id: 'tienda', dominio: 'tienda.test', alias: [] } as unknown as Sitio;
const aplicados: unknown[] = [];
async function montar(s: Sitio = sitio): Promise<void> {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () =>
          h(NDialogProvider, null, () =>
            h(SeccionSubdominiosSitio, { sitio: s, onAplicado: (r: unknown) => aplicados.push(r) }),
          ),
        ),
      ),
  });
  app.mount(el);
  montados.push({ app, el });
  await espera();
  botonCon(t.mostrar)!.click();
  await espera();
}
const botonCon = (texto: string) =>
  [...document.querySelectorAll('button')].find((b) => b.textContent?.trim().includes(texto));
const campo = () =>
  document.querySelector<HTMLInputElement>(`input[placeholder="${t.placeholder}"]`)!;
async function escribir(v: string): Promise<void> {
  campo().value = v;
  campo().dispatchEvent(new Event('input'));
  await espera();
}

describe('SeccionSubdominiosSitio.vue', () => {
  it('cerrado resume «Sin subdominios»; el campo espera al comodín', async () => {
    await montar();
    expect(document.body.textContent).toContain(t.desactivados);
    expect(campo().disabled).toBe(true);
    expect(document.body.textContent).toContain(t.sinComodin);
  });

  it('solo el comodín guarda sin pedir confirmación (no toca hosts)', async () => {
    await montar();
    document.querySelector<HTMLElement>('[role="switch"]')!.click();
    await espera();
    document.querySelector<HTMLButtonElement>('[data-testid="subdominios-guardar"]')!.click();
    await espera();
    expect(sitios.subdominiosPrevia).toHaveBeenCalledWith('tienda', { comodin: true, lista: [] });
    expect(sitios.subdominios).toHaveBeenCalledWith(
      'tienda',
      { comodin: true, lista: [] },
      false,
      'a'.repeat(64),
    );
    expect(document.querySelector('[data-testid="subdominios-confirmar"]')).toBeNull();
    expect(aplicados).toContainEqual(aplicar);
  });

  it('con nombres concretos muestra las líneas exactas de hosts y solo guarda al confirmar', async () => {
    await montar({ ...sitio, subdominios: { comodin: true, lista: [] } } as Sitio);
    await escribir('API.tienda.test');
    botonCon(t.agregar)!.click();
    await espera();
    expect(document.body.textContent).toContain('api.tienda.test');
    document.querySelector<HTMLButtonElement>('[data-testid="subdominios-guardar"]')!.click();
    await espera();
    await vi.waitFor(() =>
      expect(document.querySelector('[data-testid="subdominios-agregar"]')?.textContent).toBe(
        '127.0.0.1  api.tienda.test\n::1  api.tienda.test',
      ),
    );
    expect(sitios.subdominios).not.toHaveBeenCalled();
    // B1: lo que se escriba con el diálogo abierto no cambia lo que se envía (lo de la vista previa).
    await escribir('pagos');
    botonCon(t.agregar)!.click();
    await espera();
    document.querySelector<HTMLButtonElement>('[data-testid="subdominios-confirmar"]')!.click();
    await espera();
    expect(sitios.subdominios).toHaveBeenCalledWith(
      'tienda',
      { comodin: true, lista: ['api'] },
      true,
      'a'.repeat(64),
    );
  });

  it('una etiqueta con puntos o repetida se avisa junto al campo y no se añade', async () => {
    await montar({ ...sitio, subdominios: { comodin: true, lista: ['api'] } } as Sitio);
    await escribir('a.b');
    botonCon(t.agregar)!.click();
    await espera();
    expect(document.querySelector('[role="alert"]')?.textContent).toBe(t.etiquetaInvalida('a.b'));
    await escribir('api');
    botonCon(t.agregar)!.click();
    await espera();
    expect(document.querySelector('[role="alert"]')?.textContent).toBe(
      t.repetido('api.tienda.test'),
    );
    expect(
      document.querySelector<HTMLButtonElement>('[data-testid="subdominios-guardar"]')!.disabled,
    ).toBe(true);
  });
});

describe('IPC de subdominios', () => {
  it('valida id y datos y pasa la confirmación solo si es true exacto', async () => {
    for (const c of ['sitios.subdominiosPrevia', 'sitios.subdominios'])
      expect(RUTAS_IPC).toContain(c);
    const nucleo = {
      previaSubdominiosSitio: vi.fn(async () => ({})),
      subdominiosSitio: vi.fn(async () => ({})),
      eventos: { on: () => () => undefined, emit: vi.fn() },
    };
    const canales = new Map<string, (e: unknown, ...a: unknown[]) => unknown>();
    const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn) };
    registrarIpc(
      nucleo as unknown as NucleoIpc,
      ipcMain,
      { isDestroyed: () => false, webContents: { send: vi.fn() } },
      {} as never,
    );
    const llamar = (c: string, ...a: unknown[]) =>
      canales.get(`entorno:${c}`)!({}, ...a) as Promise<{
        ok: boolean;
        error?: { codigo: string };
      }>;
    const r = await llamar('sitios.subdominios', '../x', { comodin: true, lista: [] }, true);
    expect(r.error?.codigo).toBe('sitios.subdominio_invalido');
    expect((await llamar('sitios.subdominiosPrevia', 'tienda', ['api'])).ok).toBe(false);
    expect(nucleo.subdominiosSitio).not.toHaveBeenCalled();
    await llamar('sitios.subdominios', 'tienda', { comodin: true, lista: ['api'] }, 'true', 'x');
    expect(nucleo.subdominiosSitio).toHaveBeenLastCalledWith(
      'tienda',
      { comodin: true, lista: ['api'] },
      false,
      '',
    );
    await llamar(
      'sitios.subdominios',
      'tienda',
      { comodin: true, lista: ['api'] },
      true,
      'b'.repeat(64),
    );
    expect(nucleo.subdominiosSitio).toHaveBeenLastCalledWith(
      'tienda',
      { comodin: true, lista: ['api'] },
      true,
      'b'.repeat(64),
    );
  });
});
