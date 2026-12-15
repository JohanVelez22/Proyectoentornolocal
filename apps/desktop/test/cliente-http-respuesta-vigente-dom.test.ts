// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ClienteHttp from '../src/renderer/componentes/herramientas/ClienteHttp.vue';
import { es } from '../src/renderer/i18n/es';

// Cliente HTTP: la respuesta que se ve es la de la petición que está abierta. Si mientras una
// petición lenta sigue en camino se abre otra, su respuesta no puede aparecer bajo la nueva.
const t = es.herramientas.clienteHttp;
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});

const peticion = (id: string, url: string) => ({
  id,
  nombre: id,
  metodo: 'GET',
  url,
  params: [],
  cabeceras: [],
  cuerpo: { tipo: 'ninguno' },
  auth: { tipo: 'ninguna' },
  plazoSeg: 30,
  ignorarCertificado: false,
});

const respuestaDe = (texto: string) => ({
  estado: 200,
  mensajeEstado: 'OK',
  tiempoMs: 5,
  tamano: texto.length,
  cabeceras: [],
  tipoContenido: 'text/plain',
  cuerpo: { tipo: 'texto', texto, json: null },
  truncada: false,
  saltos: [],
  urlFinal: '',
  certificadoIgnorado: false,
  caWolf: false,
});

async function montar() {
  const pendientes: ((r: unknown) => void)[] = [];
  const cancelar = vi.fn(async () => undefined);
  const enviar = vi.fn(() => new Promise((resolver) => pendientes.push(resolver)));
  (window as unknown as { entorno: unknown }).entorno = {
    clienteHttp: {
      estado: async () => ({
        coleccion: [
          peticion('lenta', 'http://127.0.0.1:1/lenta'),
          peticion('otra', 'http://127.0.0.1:1/otra'),
        ],
        historial: [],
        entornos: [],
        entornoActivo: null,
      }),
      enviar,
      cancelar,
    },
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(ClienteHttp))),
      ),
  });
  app.mount(el);
  montados.push({ app, el });
  for (let i = 0; i < 5; i++) await new Promise((r) => setTimeout(r, 0));
  return { el, enviar, cancelar, pendientes };
}

const tic = async (): Promise<void> => {
  for (let i = 0; i < 5; i++) await new Promise((r) => setTimeout(r, 0));
  await nextTick();
};

function abrirGuardada(el: HTMLElement, n: number): void {
  const botones = [...el.querySelectorAll('[data-testid="http-coleccion"] button')].filter(
    (b) => b.textContent?.trim() === t.coleccion.abrir,
  );
  (botones[n] as HTMLButtonElement).click();
}

describe('cliente HTTP: respuesta de una petición que ya no está abierta', () => {
  it('al abrir otra petición se cancela el envío en curso y su respuesta no se muestra', async () => {
    const { el, enviar, cancelar, pendientes } = await montar();
    abrirGuardada(el, 0);
    await tic();
    el.querySelector<HTMLButtonElement>('[data-testid="http-enviar"]')!.click();
    await tic();
    expect(enviar).toHaveBeenCalledTimes(1);

    abrirGuardada(el, 1);
    await tic();
    expect(cancelar).toHaveBeenCalledTimes(1);
    // Ya se puede enviar la que está abierta: no se queda esperando a la anterior.
    expect(el.querySelector('[data-testid="http-enviar"]')).not.toBeNull();

    pendientes[0]!(respuestaDe('cuerpo de la lenta'));
    await tic();
    expect(el.querySelector('[data-testid="http-resumen"]')).toBeNull();
    expect(el.textContent).not.toContain('cuerpo de la lenta');
  });

  it('sin cambiar de petición la respuesta se muestra como siempre', async () => {
    const { el, pendientes } = await montar();
    abrirGuardada(el, 0);
    await tic();
    el.querySelector<HTMLButtonElement>('[data-testid="http-enviar"]')!.click();
    await tic();
    pendientes[0]!(respuestaDe('cuerpo de la lenta'));
    await tic();
    expect(el.querySelector('[data-testid="http-resumen"]')?.textContent).toContain('200');
  });
});
