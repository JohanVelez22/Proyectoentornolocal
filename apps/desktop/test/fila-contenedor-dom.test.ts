// @vitest-environment happy-dom
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import type { Contenedor } from '../src/shared/api';
import FilaContenedor from '../src/renderer/componentes/FilaContenedor.vue';

// F53 (cierre): «Iniciar» salía en un contenedor en pausa o reiniciándose, donde `docker start`
// falla. Solo se ofrece con el contenedor detenido; en pausa, Detener y Reiniciar.
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
});

const base: Contenedor = {
  id: 'aaaaaaaaaaaa',
  nombre: 'web',
  imagen: 'nginx:alpine',
  estado: 'corriendo',
  detalle: '',
  puertos: [],
  proyectoCompose: null,
  servicioCompose: null,
  carpetaCompose: null,
  enlaces: [],
  codigoSalida: null,
};

async function botones(estado: Contenedor['estado']): Promise<string[]> {
  const el = document.createElement('tbody');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(FilaContenedor, { contenedor: { ...base, estado }, ocupado: false, conRegistro: false }),
  });
  app.mount(el);
  montados.push({ app, el });
  await nextTick();
  return [...el.querySelectorAll('button[aria-label]')].map((b) => b.getAttribute('aria-label')!);
}

describe('FilaContenedor: acciones según el estado', () => {
  it('detenido: Iniciar (y Borrar)', async () => {
    const b = await botones('detenido');
    expect(b).toContain('Iniciar');
    expect(b).not.toContain('Detener');
    expect(b).toContain('Borrar');
  });

  it('en marcha: Detener y Reiniciar, sin Iniciar', async () => {
    const b = await botones('corriendo');
    expect(b).toEqual(expect.arrayContaining(['Detener', 'Reiniciar']));
    expect(b).not.toContain('Iniciar');
  });

  it('en pausa: Detener y Reiniciar, nunca Iniciar (docker start falla en pausa)', async () => {
    const b = await botones('pausado');
    expect(b).toEqual(expect.arrayContaining(['Detener', 'Reiniciar']));
    expect(b).not.toContain('Iniciar');
  });

  it('en un estado transitorio (reiniciándose): ninguna acción de arranque o parada', async () => {
    const b = await botones('otro');
    expect(b).not.toContain('Iniciar');
    expect(b).not.toContain('Detener');
    expect(b).not.toContain('Reiniciar');
    expect(b).toContain('Registros');
  });
});
