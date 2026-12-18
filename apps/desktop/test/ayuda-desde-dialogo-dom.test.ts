// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { createPinia } from 'pinia';
import { createApp, h, nextTick } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import ErrorConAyuda from '../src/renderer/componentes/comun/ErrorConAyuda.vue';
import { useLobo } from '../src/renderer/stores/lobo';
import { hayDialogo, irADoctor, ofrecerDoctor } from '../src/renderer/utilidades/irADoctor';

// Quien se atasca tiene dos salidas: el bot (por delante del diálogo abierto) y el Doctor.

const limpiar: (() => void)[] = [];
afterEach(() => {
  limpiar.splice(0).forEach((f) => f());
  document.body.innerHTML = '';
  window.location.hash = '';
});

function abrirDialogo(): void {
  const m = document.createElement('div');
  m.className = 'n-modal-mask';
  m.getClientRects = (() => [{}]) as unknown as typeof m.getClientRects;
  document.body.append(m);
}
async function montar() {
  const pinia = createPinia();
  const el = document.createElement('div');
  document.body.append(el);
  const app = createApp({
    render: () => h(ErrorConAyuda, { mensaje: 'No hay conexión', herramienta: 'Nuevo proyecto' }),
  });
  app.use(pinia).mount(el);
  limpiar.push(() => app.unmount());
  await nextTick();
  return { el, lobo: useLobo(pinia) };
}

describe('salidas de un error', () => {
  it('fuera de un diálogo ofrece el bot y el Doctor, y el Doctor llega revisando', async () => {
    const { el, lobo } = await montar();
    el.querySelector<HTMLElement>('[data-testid="pedir-ayuda-zenpas"]')!.click();
    expect(lobo.borrador).toContain('No hay conexión');
    el.querySelector<HTMLElement>('[data-testid="ir-a-doctor"]')!.click();
    expect(window.location.hash).toBe('#/doctor?revisar=1');
  });

  it('dentro de un diálogo solo el bot: ir al Doctor perdería lo escrito', async () => {
    abrirDialogo();
    expect(hayDialogo()).toBe(true);
    const { el } = await montar();
    expect(el.querySelector('[data-testid="pedir-ayuda-zenpas"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="ir-a-doctor"]')).toBeNull();
  });

  it('en el propio Doctor no se ofrece el Doctor', () => {
    irADoctor();
    expect(ofrecerDoctor()).toBe(false);
  });

  it('el panel del bot se pone por delante de los diálogos (2000) y por detrás de los avisos (6000)', () => {
    const lobo = readFileSync('src/renderer/componentes/Lobo.vue', 'utf8');
    const z = Number(/\.lobo\.delante \{\s*z-index: (\d+)/.exec(lobo)?.[1]);
    expect(z).toBeGreaterThan(4000);
    expect(z).toBeLessThan(6000);
  });
});
