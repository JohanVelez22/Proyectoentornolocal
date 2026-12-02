// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider } from 'naive-ui';
import { createApp, h, nextTick, ref, type App } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import PanelAvisos from '../src/renderer/componentes/PanelAvisos.vue';
import { solicitudes } from '../src/renderer/composables/solicitudes';

// F13: «Problemas detectados» de la campana no tenía ninguna acción; Inicio sí ofrece «Ver puertos».
vi.mock('../src/renderer/stores/problemas', () => ({
  useProblemas: () => ({
    total: 2,
    lista: [
      {
        clave: 'puerto-80',
        texto: 'El puerto 80 lo usa otro programa.',
        tipo: 'error',
        alerta: { clave: 'puerto-80', tipo: 'puerto', texto: 'El puerto 80 lo usa otro programa.' },
      },
      { clave: 'muestreo', texto: 'No se pudo leer el equipo.', tipo: 'info' },
    ],
  }),
}));
vi.mock('../src/renderer/stores/avisos', () => ({
  useAvisos: () => ({
    lista: [
      {
        id: 'a1',
        nivel: 'aviso',
        tipo: 'salud-disco',
        codigo: 'avisos.disco_salud',
        datos: { estado: 'atencion', modelo: 'Disco X' },
        fecha: '2026-12-01T10:00:00.000Z',
        leido: false,
        accion: { ruta: 'herramientas', foco: 'saludDiscos' },
      },
    ],
    noLeidos: 1,
    marcarLeidos: async () => undefined,
    limpiar: async () => undefined,
  }),
}));

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  solicitudes.herramienta = null;
});

async function montar() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'inicio', component: { render: () => h('div') } },
      { path: '/herramientas', name: 'herramientas', component: { render: () => h('div') } },
    ],
  });
  await router.push('/');
  const visible = ref(true);
  const abrir = vi.fn();
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NMessageProvider, null, () =>
        h(NDialogProvider, null, () =>
          h(PanelAvisos, {
            visible: visible.value,
            'onUpdate:visible': (v: boolean) => (visible.value = v),
            onAbrir: abrir,
          }),
        ),
      ),
  });
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  await nextTick();
  await nextTick();
  return { router, visible, abrir };
}

describe('Centro de avisos', () => {
  it('cada problema con puerto ofrece «Ver puertos» y abre esa herramienta; el que no tiene acción no lleva botón', async () => {
    const { router, visible } = await montar();
    const botones = document.querySelectorAll('[data-ver-puertos]');
    expect(botones).toHaveLength(1);
    expect(botones[0]!.textContent).toContain('Ver puertos');
    (botones[0] as HTMLElement).click();
    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('herramientas'));
    expect(solicitudes.herramienta).toBe('puertos');
    expect(visible.value).toBe(false);
  });

  it('el aviso del disco ofrece «Ver salud de discos» (no «Hacer respaldo ahora»)', async () => {
    const { abrir } = await montar();
    const texto = document.body.textContent ?? '';
    expect(texto).toContain('Ver salud de discos');
    expect(texto).not.toContain('Hacer respaldo ahora');
    expect(texto).not.toContain('Abra WolfCore Dev');
    const boton = [...document.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Ver salud de discos'),
    ) as HTMLElement;
    boton.click();
    expect(abrir).toHaveBeenCalledOnce();
  });
});
