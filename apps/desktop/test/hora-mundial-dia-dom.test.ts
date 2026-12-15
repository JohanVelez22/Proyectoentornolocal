// @vitest-environment happy-dom
import { NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createPinia, setActivePinia } from 'pinia';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { es } from '../src/renderer/i18n/es';

// Hora mundial: «hoy», «mañana» o «ayer» de cada zona respecto de este equipo. Con el equipo en
// Bogotá a las 15:00, en Tokio ya es mañana (antes decía «ayer»).
const t = es.reloj.zonas;
const zonaAntes = process.env['TZ'];
const montados: { app: App; el: HTMLElement }[] = [];
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
});
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  vi.useRealTimers();
  if (zonaAntes === undefined) delete process.env['TZ'];
  else process.env['TZ'] = zonaAntes;
});

async function tarjetas(local: string, ahora: string, zonas: string[]): Promise<string[]> {
  process.env['TZ'] = local;
  vi.setSystemTime(new Date(ahora));
  (window as unknown as { entorno: unknown }).entorno = { reloj: {} };
  // Se importa después de fijar la zona: el componente lee la del equipo al cargarse.
  vi.resetModules();
  const { default: HoraMundial } =
    await import('../src/renderer/componentes/herramientas/reloj/HoraMundial.vue');
  const { useReloj } = await import('../src/renderer/stores/agenda');
  const pinia = createPinia();
  setActivePinia(pinia);
  useReloj().estado = { alarmas: [], zonas, temporizadores: [], ahora: Date.now() };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () => h(NMessageProvider, null, () => h(HoraMundial))),
  });
  app.use(pinia);
  app.mount(el);
  montados.push({ app, el });
  await nextTick();
  return [...el.querySelectorAll('article')].map((a) => a.textContent ?? '');
}

// La primera carga del componente tarda en un equipo ocupado.
describe('Hora mundial: día de cada zona respecto del equipo', { timeout: 30_000 }, () => {
  it('con el equipo en Bogotá por la tarde, Tokio va en «mañana» y Madrid en «hoy»', async () => {
    const [tokio, madrid] = await tarjetas('America/Bogota', '2026-01-10T20:00:00Z', [
      'Asia/Tokyo',
      'Europe/Madrid',
    ]);
    expect(tokio).toContain(t.manana);
    expect(tokio).not.toContain(t.ayer);
    expect(madrid).toContain(t.hoy);
  });

  it('con el equipo en Tokio por la mañana, Bogotá va en «ayer»', async () => {
    const [bogota] = await tarjetas('Asia/Tokyo', '2026-01-10T20:00:00Z', ['America/Bogota']);
    expect(bogota).toContain(t.ayer);
  });

  it('también al cambiar de año', async () => {
    const [tokio] = await tarjetas('America/Bogota', '2026-12-31T20:00:00Z', ['Asia/Tokyo']);
    expect(tokio).toContain(t.manana);
  });
});
