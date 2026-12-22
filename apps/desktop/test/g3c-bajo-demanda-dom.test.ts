// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import SeccionBajoDemandaSitio from '../src/renderer/componentes/SeccionBajoDemandaSitio.vue';
import { diccionarios } from '../src/renderer/i18n';
import { registrarIpc, type IpcMainLike, type NucleoIpc } from '../src/main/ipc';
import { RUTAS_IPC, type Sitio } from '../src/shared/api';

/**
 * G3c: arranque bajo demanda en la tarjeta del proyecto. «Encender al abrir» y «Apagar tras N
 * minutos sin uso» se guardan juntos; los minutos solo cuentan con la casilla marcada. Abrir el
 * proyecto (Abrir, editor, terminal) avisa al núcleo; el navegador espera a lo que se enciende.
 */
const t = diccionarios.es.bajoDemanda;

let sitios: Record<string, ReturnType<typeof vi.fn>>;
const montados: { app: App; el: HTMLElement }[] = [];
beforeEach(() => {
  sitios = { bajoDemanda: vi.fn(async (_id: string, d: object) => ({ bajoDemanda: d })) };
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
const base = { id: 'tienda', dominio: 'tienda.test', tipo: 'laravel', php: '8.4' };
async function montar(extra: object = {}): Promise<void> {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () =>
          h(NDialogProvider, null, () =>
            h(SeccionBajoDemandaSitio, { sitio: { ...base, ...extra } as unknown as Sitio }),
          ),
        ),
      ),
  });
  app.mount(el);
  montados.push({ app, el });
  await espera();
}
const botonCon = (texto: string) =>
  [...document.querySelectorAll('button')].find((b) => b.textContent?.trim().includes(texto));
const guardar = () =>
  document.querySelector<HTMLButtonElement>('[data-testid="bajo-demanda-guardar"]')!;

describe('SeccionBajoDemandaSitio.vue', () => {
  it('resume «A mano» y explica qué se enciende (con la rama de PHP)', async () => {
    await montar();
    expect(document.body.textContent).toContain(t.aMano);
    botonCon(t.mostrar)!.click();
    await espera();
    expect(document.body.textContent).toContain(t.queConPhp('8.4'));
    expect(document.body.textContent).toContain(t.ayudaApagar);
    expect(guardar().disabled).toBe(true);
  });

  it('encender al abrir y apagar tras 30 minutos se guardan juntos', async () => {
    await montar();
    botonCon(t.mostrar)!.click();
    await espera();
    document.querySelector<HTMLElement>('[role="switch"]')!.click();
    await espera();
    expect(document.querySelector('[role="checkbox"]')!.getAttribute('aria-disabled')).not.toBe(
      'true',
    );
    // Solo el interruptor: no se apaga solo.
    guardar().click();
    await espera();
    expect(sitios.bajoDemanda).toHaveBeenLastCalledWith('tienda', {
      alAbrir: true,
      apagarTrasMin: null,
    });
    document.querySelector<HTMLElement>('.n-checkbox')!.click();
    await espera();
    guardar().click();
    await espera();
    expect(sitios.bajoDemanda).toHaveBeenLastCalledWith('tienda', {
      alAbrir: true,
      apagarTrasMin: 30,
    });
  });

  it('M3: avisa de las bases con conexiones y de un vhost sin registro de acceso propio', async () => {
    await montar({ reglasExtra: 'access_log off;' });
    botonCon(t.mostrar)!.click();
    await espera();
    expect(document.body.textContent).toContain(t.notaBases);
    expect(
      document.querySelector('[data-testid="bajo-demanda-sin-registro"]')?.textContent,
    ).toContain(t.sinRegistro);
  });

  it('M3: con el vhost generado y su registro no hay aviso', async () => {
    await montar({ reglasExtra: '' });
    botonCon(t.mostrar)!.click();
    await espera();
    expect(document.querySelector('[data-testid="bajo-demanda-sin-registro"]')).toBeNull();
  });

  it('con la opción guardada resume los minutos', async () => {
    await montar({ bajoDemanda: { alAbrir: true, apagarTrasMin: 45 } });
    expect(document.body.textContent).toContain(t.conApagado(45));
  });
});

describe('abrir el proyecto avisa al arranque bajo demanda', () => {
  const tarjeta = readFileSync(
    path.join(__dirname, '..', 'src', 'renderer', 'componentes', 'TarjetaProyecto.vue'),
    'utf8',
  );
  it('Abrir (http y https) espera al encendido; editor y terminal no esperan', () => {
    const cuerpo = (nombre: string) => {
      const i = tarjeta.indexOf(`function ${nombre}(`);
      return tarjeta.slice(i, tarjeta.indexOf('\n}\n', i));
    };
    // Abrir el sitio enciende lo que falte aunque no tenga «Encender al abrir» (evita el 502).
    expect(cuerpo('abrirSitio')).toMatch(/await alAbrir\(true\)[\s\S]*abrirUrl/);
    expect(cuerpo('abrirSitioHttps')).toMatch(/await alAbrir\(true\)[\s\S]*abrirUrl/);
    expect(cuerpo('abrirEditor')).toContain('void alAbrir()');
    expect(cuerpo('abrirTerminal')).toContain('void alAbrir()');
  });
});

describe('IPC del arranque bajo demanda', () => {
  it('valida id y datos antes de llamar al núcleo', async () => {
    for (const c of ['sitios.alAbrir', 'sitios.bajoDemanda']) expect(RUTAS_IPC).toContain(c);
    const nucleo = {
      alAbrirProyecto: vi.fn(async () => ({ encendidos: [], fallos: [] })),
      bajoDemandaSitio: vi.fn(async () => ({})),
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
    expect((await llamar('sitios.alAbrir', 'C:\\x')).ok).toBe(false);
    expect((await llamar('sitios.bajoDemanda', 'tienda', 'si')).error?.codigo).toBe(
      'sitios.bajo_demanda_invalido',
    );
    expect(nucleo.bajoDemandaSitio).not.toHaveBeenCalled();
    expect((await llamar('sitios.alAbrir', 'tienda')).ok).toBe(true);
    expect(nucleo.alAbrirProyecto).toHaveBeenCalledWith('tienda', { encender: false });
    expect((await llamar('sitios.alAbrir', 'tienda', 'si')).ok).toBe(false);
    expect((await llamar('sitios.alAbrir', 'tienda', true)).ok).toBe(true);
    expect(nucleo.alAbrirProyecto).toHaveBeenLastCalledWith('tienda', { encender: true });
    await llamar('sitios.bajoDemanda', 'tienda', { alAbrir: true, apagarTrasMin: 30 });
    expect(nucleo.bajoDemandaSitio).toHaveBeenCalledWith('tienda', {
      alAbrir: true,
      apagarTrasMin: 30,
    });
  });
});
