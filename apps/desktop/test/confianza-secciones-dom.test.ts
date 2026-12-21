// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, reactive, type App, type Component } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import SeccionPruebasSitio from '../src/renderer/componentes/SeccionPruebasSitio.vue';
import SeccionTareasSitio from '../src/renderer/componentes/SeccionTareasSitio.vue';

/**
 * Pruebas y Tareas ofrecen «Confiar en este proyecto» ahí mismo. Como el botón está ahora en varias
 * secciones de la misma tarjeta, confiar desde una no puede dejar a la otra diciendo todavía que el
 * proyecto no es de confianza: cuando el sitio pasa a confiado, la sección abierta se vuelve a leer.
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

function sitioDePrueba() {
  return reactive({
    id: 'tienda',
    nombre: 'Tienda',
    dominio: 'tienda.test',
    carpeta: 'C:\\proyectos\\tienda',
    confiado: false,
    pendiente: false,
    tareas: [],
  });
}

async function montar(componente: Component, sitio: object, entorno: object) {
  (window as unknown as { entorno: unknown }).entorno = { on: () => () => undefined, ...entorno };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(componente, { sitio }))),
      ),
  });
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  (el.querySelector('.desplegar') as HTMLElement).click();
  await esperar();
  return el;
}

const aviso = (el: HTMLElement) => el.querySelector('[data-testid="proyecto-no-confiado"]');

describe('confiar desde otra sección de la tarjeta', () => {
  it('Pruebas deja de decir que el proyecto no es de confianza', async () => {
    const sitio = sitioDePrueba();
    const estado = vi.fn(async () => ({
      ejecutores: [{ id: 'npm', comando: ['npm', 'test'], huella: 'a'.repeat(64), scripts: null }],
      archivos: { total: 1, muestra: ['a.test.js'] },
      falta: null,
      base: 'propia',
      ejemplo: null,
      ultimo: null,
      confiado: sitio.confiado,
      enCurso: null,
    }));
    const el = await montar(SeccionPruebasSitio, sitio, { pruebas: { estado } });
    expect(aviso(el)).not.toBeNull();
    sitio.confiado = true;
    await esperar();
    expect(aviso(el)).toBeNull();
  });

  it('Tareas deja de decir que el proyecto no es de confianza', async () => {
    const sitio = sitioDePrueba();
    const lista = vi.fn(async () => [
      {
        tarea: {
          id: 't1',
          nombre: 'Limpieza',
          cron: '0 3 * * *',
          comando: ['npm', 'run', 'limpiar'],
          activa: true,
          origen: 'app',
          confirmada: null,
        },
        huella: 'b'.repeat(64),
        proxima: null,
        bloqueo: sitio.confiado ? null : 'no_confiado',
        enCurso: false,
        ultima: null,
      },
    ]);
    const el = await montar(SeccionTareasSitio, sitio, {
      tareas: {
        lista,
        propuestas: async () => [],
        estado: async () => ({ corriendo: true, aislado: false, permitido: false }),
      },
    });
    expect(aviso(el)).not.toBeNull();
    sitio.confiado = true;
    await esperar();
    expect(aviso(el)).toBeNull();
  });
});
