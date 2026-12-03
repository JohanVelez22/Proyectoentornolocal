// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import LimpiezaDisco from '../src/renderer/componentes/herramientas/LimpiezaDisco.vue';
import { diccionarios } from '../src/renderer/i18n';

// F38: el análisis tardaba ~30 s sin ninguna señal de avance y ofrecía «Limpiar lo marcado» con 0 B.
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});

const categoria = (bytes: number) => ({
  categoria: 'temp',
  archivos: bytes > 0 ? 3 : 0,
  bytes,
  bloqueada: null,
  marcada: true,
  borrado: 'definitivo',
  carpetas: [],
  truncado: false,
});

async function montar(analizar: () => Promise<unknown>) {
  (window as unknown as { entorno: unknown }).entorno = {
    limpiezaDisco: { analizar: vi.fn(analizar), limpiar: vi.fn(), cancelar: vi.fn() },
    on: () => () => undefined,
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(LimpiezaDisco))),
      ),
  });
  app.mount(el);
  montados.push({ app, el });
  await nextTick();
  return el;
}

const analizarBtn = (el: HTMLElement): HTMLButtonElement =>
  el.querySelector('.acciones button') as HTMLButtonElement;

describe('Limpieza de disco', () => {
  it('mientras analiza se ve una barra en movimiento y el aviso de que puede tardar', async () => {
    let terminar: (v: unknown) => void = () => undefined;
    const el = await montar(() => new Promise((r) => (terminar = r)));
    analizarBtn(el).click();
    await vi.waitFor(() => expect(el.querySelector('[data-analizando]')).not.toBeNull());
    expect(el.querySelector('[data-analizando] .n-progress')).not.toBeNull();
    expect(el.querySelector('[data-analizando]')!.textContent).toContain('medio minuto');
    terminar([categoria(1024)]);
    await vi.waitFor(() => expect(el.querySelector('[data-analizando]')).toBeNull());
  });

  it('con 0 B marcados no se ofrece limpiar y se dice por qué', async () => {
    const el = await montar(async () => [categoria(0)]);
    analizarBtn(el).click();
    await vi.waitFor(() => expect(el.querySelector('[data-nada-que-liberar]')).not.toBeNull());
    const limpiar = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Limpiar lo marcado'),
    ) as HTMLButtonElement;
    expect(limpiar.disabled).toBe(true);
    expect(el.textContent).not.toContain('Se liberarían unos 0 B');
  });

  it('con bytes por liberar el botón está activo y se ve el total', async () => {
    const el = await montar(async () => [categoria(2048)]);
    analizarBtn(el).click();
    await vi.waitFor(() => expect(el.textContent).toContain('Se liberarían unos'));
    const limpiar = [...el.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Limpiar lo marcado'),
    ) as HTMLButtonElement;
    expect(limpiar.disabled).toBe(false);
    expect(el.querySelector('[data-nada-que-liberar]')).toBeNull();
  });

  it('los textos en español tratan de usted', () => {
    const es = diccionarios.es.limpiezaDisco;
    expect(es.bloqueos['navegador-abierto']).not.toMatch(/ciérralo|desactiva\b/);
    const fuente = readFileSync(join(__dirname, '..', 'src', 'renderer', 'i18n', 'es.ts'), 'utf8');
    expect(fuente).not.toContain('Escribe las reglas');
    expect(fuente).not.toMatch(/ciérralo del todo|desactiva también/);
  });
});
