// @vitest-environment happy-dom
import { createPinia, setActivePinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import PanelCompose from '../src/renderer/componentes/contenedores/PanelCompose.vue';
import { textos } from '../src/renderer/i18n';
import { useContenedores } from '../src/renderer/stores/contenedores';
import type { EstadoCompose, ProyectoCompose } from '../src/shared/api';

// G3a (revisión): el botón Levantar no se puede pulsar hasta que haya un estado cargado, y la
// confirmación devuelve la huella del estado que se vio al abrir el diálogo.
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(async () => {
  await useContenedores().salir();
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.innerHTML = '';
});

const tc = textos.contenedores.compose;
const PROY: ProyectoCompose = {
  id: 'tienda',
  nombre: 'Tienda',
  carpeta: '/sitios/tienda',
  archivo: '/sitios/tienda/compose.yaml',
};
const ESTADO: EstadoCompose = {
  motor: 'docker',
  proyectoId: 'tienda',
  nombre: 'tienda-abc123',
  archivo: PROY.archivo,
  carpeta: PROY.carpeta,
  avisos: ['privilegiado', 'montaje_fuera'],
  huella: 'ab12'.repeat(16),
  proveedor: false,
  composeDisponible: true,
  servicios: [{ nombre: 'web', estado: 'detenido', enMarcha: 0, total: 1 }],
  error: null,
};

async function esperar(): Promise<void> {
  for (let i = 0; i < 8; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 0));
}

async function montar(composeEstado: () => Promise<EstadoCompose>) {
  const pinia = createPinia();
  setActivePinia(pinia);
  const contenedores = {
    motores: vi.fn(async () => [
      {
        motor: 'docker',
        ruta: '/usr/bin/docker',
        origen: 'path',
        responde: true,
        version: '27',
        hostRemotoIgnorado: false,
      },
    ]),
    lista: vi.fn(async () => []),
    imagenes: vi.fn(async () => []),
    volumenes: vi.fn(async () => []),
    uso: vi.fn(async () => []),
    composeProyectos: vi.fn(async () => [PROY]),
    composeEstado: vi.fn(composeEstado),
    composeAccion: vi.fn(async () => undefined),
  };
  (window as unknown as { entorno: unknown }).entorno = { contenedores, on: () => () => undefined };
  const tienda = useContenedores();
  await tienda.entrar({
    visibilityState: 'visible',
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  });
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(PanelCompose))),
      ),
  });
  app.use(pinia);
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  return { contenedores, tienda };
}

const boton = (texto: string): HTMLButtonElement | undefined =>
  [...document.body.querySelectorAll<HTMLButtonElement>('button')].find((b) =>
    b.textContent?.includes(texto),
  );

describe('PanelCompose: levantar con lo que se vio', () => {
  it('mientras no hay estado cargado, Levantar y Bajar no se pueden pulsar', async () => {
    await montar(() => new Promise<EstadoCompose>(() => undefined));
    const levantar = boton(tc.levantar)!;
    expect(levantar).toBeDefined();
    expect(levantar.disabled).toBe(true);
    levantar.click();
    await esperar();
    expect(document.body.textContent).not.toContain(tc.confirmarLevantarTitulo);
  });

  it('con estado, Levantar muestra los avisos y la confirmación lleva la huella vista', async () => {
    const { contenedores, tienda } = await montar(async () => ESTADO);
    const levantar = boton(tc.levantar)!;
    expect(levantar.disabled).toBe(false);
    levantar.click();
    await esperar();
    expect(document.body.textContent).toContain(tc.avisoPrivilegiado);
    expect(document.body.textContent).toContain(tc.avisoMontajeFuera);

    // El archivo cambia mientras el diálogo está abierto: lo que se confirma es lo que se vio.
    contenedores.composeEstado.mockResolvedValue({
      ...ESTADO,
      avisos: [],
      huella: 'ef56'.repeat(16),
    });
    await tienda.cargarEstadoCompose('tienda');
    await esperar();

    // El botón de confirmar del diálogo lleva ahora el verbo de la acción («Levantar»); es el
    // último con ese texto (el primero es el de la fila).
    [...document.body.querySelectorAll<HTMLButtonElement>('button')]
      .filter((b) => b.textContent?.includes(tc.levantar))
      .at(-1)!
      .click();
    await esperar();
    expect(contenedores.composeAccion).toHaveBeenCalledWith(
      'docker',
      'tienda',
      'levantar',
      true,
      ESTADO.huella,
    );
  });

  it('un archivo con proveedor, o que compose no lee, no permite levantar', async () => {
    await montar(async () => ({ ...ESTADO, proveedor: true }));
    expect(boton(tc.levantar)!.disabled).toBe(true);
    expect(document.body.textContent).toContain(tc.bloqueadoProveedor);
  });
});
