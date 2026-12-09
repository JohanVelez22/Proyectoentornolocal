// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiEntorno } from '../src/shared/api';
import ProgresoInstalacion from '../src/renderer/componentes/ProgresoInstalacion.vue';
import { diccionarios } from '../src/renderer/i18n';

/**
 * Q10: las desinstalaciones y borrados largos reutilizan ProgresoInstalacion con `tipo="desinstalar"`:
 * barra en rojo (error), fases «Deteniendo / Quitando archivos / Limpiando» y, sin avance real del
 * núcleo, barra indeterminada (nunca un porcentaje inventado).
 */
const fuente = (...r: string[]): string =>
  readFileSync(join(__dirname, '..', 'src', 'renderer', ...r), 'utf8');

let montada: { app: App; el: HTMLElement } | null = null;

beforeEach(() => {
  vi.stubGlobal('entorno', { on: vi.fn(() => () => undefined) } as unknown as ApiEntorno);
});
afterEach(() => {
  montada?.app.unmount();
  montada?.el.remove();
  montada = null;
  vi.unstubAllGlobals();
});

async function montar(props: Record<string, unknown>): Promise<HTMLElement> {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({ render: () => h(ProgresoInstalacion, props) });
  app.mount(el);
  montada = { app, el };
  await nextTick();
  return el;
}

describe('ProgresoInstalacion tipo="desinstalar"', () => {
  it('muestra la fase de desinstalar, su etiqueta y una barra indeterminada (sin porcentaje)', async () => {
    const el = await montar({ tipo: 'desinstalar', fase: 'quitando', segundos: 3 });
    const t = diccionarios.es.instalaciones.progreso.desinstalar;
    const raiz = el.querySelector('.progreso-instalacion') as HTMLElement;
    expect(raiz.getAttribute('data-tipo')).toBe('desinstalar');
    expect(raiz.getAttribute('data-fase')).toBe('quitando');
    expect(el.querySelector('.fase')?.textContent).toBe(t.fases.quitando);
    expect(el.querySelector('[data-testid="progreso-indeterminada"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="progreso-barra"]')).toBeNull();
    expect(
      el.querySelector('[data-testid="progreso-indeterminada"]')?.getAttribute('aria-label'),
    ).toBe(t.etiqueta);
    expect(el.textContent).toContain(t.aviso);
    expect(el.textContent).not.toContain('%');
  });

  it('anuncia «Deteniendo» y «Limpiando» según la fase que fija quien llama', async () => {
    for (const fase of ['deteniendo', 'limpiando'] as const) {
      const el = await montar({ tipo: 'desinstalar', fase });
      expect(el.querySelector('.fase')?.textContent).toBe(
        diccionarios.es.instalaciones.progreso.desinstalar.fases[fase],
      );
      montada?.app.unmount();
      montada?.el.remove();
      montada = null;
    }
  });

  it('sin tipo sigue siendo la instalación de siempre', async () => {
    const el = await montar({ fase: 'descargando' });
    expect(el.querySelector('.progreso-instalacion')?.getAttribute('data-tipo')).toBe('instalar');
    expect(el.querySelector('.fase')?.textContent).toBe(
      diccionarios.es.instalaciones.progreso.fases.descargando,
    );
  });

  it('la barra y el carril usan el rojo del tema (variable), nunca un color fijo', () => {
    const s = fuente('componentes', 'ProgresoInstalacion.vue');
    expect(s).toMatch(
      /\[data-tipo='desinstalar'\] \.tramo\s*\{\s*background: var\(--wc-etiqueta-error\)/,
    );
    expect(s).toContain(":status=\"desinstalando ? 'error' : 'default'\"");
  });

  it('todos los idiomas traducen las tres fases, la etiqueta y el aviso', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      const t = d.instalaciones.progreso.desinstalar;
      expect(t.fases.deteniendo.length, id).toBeGreaterThan(2);
      expect(t.fases.quitando.length, id).toBeGreaterThan(2);
      expect(t.fases.limpiando.length, id).toBeGreaterThan(2);
      expect(t.etiqueta.length, id).toBeGreaterThan(2);
      expect(t.aviso.length, id).toBeGreaterThan(2);
    }
  });
});

describe('dónde se usa la variante de desinstalar', () => {
  it.each([
    ['componentes/DialogoDesinstalar.vue', 'desinstalar-progreso'],
    ['componentes/TarjetaServicio.vue', 'borrar-datos-progreso'],
    ['vistas/Ia.vue', 'borrar-modelo-progreso'],
  ])('%s la usa con su barra roja', (archivo, testid) => {
    const s = fuente(...archivo.split('/'));
    expect(s).toContain('tipo="desinstalar"');
    expect(s).toContain(`testid="${testid}"`);
  });
});
