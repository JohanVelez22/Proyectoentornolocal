// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createApp, h, nextTick, ref, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import CapacidadesModelo from '../src/renderer/componentes/CapacidadesModelo.vue';
import SelectorModeloIa from '../src/renderer/componentes/SelectorModeloIa.vue';
import { diccionarios } from '../src/renderer/i18n';
import {
  ayudaCapacidad,
  formatoContexto,
  textoDetalle,
} from '../src/renderer/utilidades/capacidadesModelo';

/**
 * D2b: etiquetas de capacidades de los modelos locales en IA › Local y en los selectores de
 * modelo del Chat y de Zen-Pas: ficha corta, un icono por capacidad con su ayuda, y lo estimado
 * por el nombre distinguido de lo que confirma Ollama.
 */
const t = diccionarios.es.capacidadesModelo;
const fuente = (...r: string[]): string =>
  readFileSync(join(__dirname, '..', 'src', 'renderer', ...r), 'utf8');

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
});

function montar(props: Record<string, unknown>): HTMLElement {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({ render: () => h(CapacidadesModelo, props as never) });
  app.mount(el);
  montados.push({ app, el });
  return el;
}

describe('textos de capacidades', () => {
  it('contexto en corto', () => {
    expect(formatoContexto(8192)).toBe('8K');
    expect(formatoContexto(32768)).toBe('32K');
    expect(formatoContexto(131072)).toBe('128K');
    expect(formatoContexto(1048576)).toBe('1M');
    expect(formatoContexto(512)).toBe('512');
    expect(formatoContexto(0)).toBe('—');
  });

  it('ficha corta: solo lo que hay, separado por puntos', () => {
    expect(
      textoDetalle({
        familia: 'qwen2',
        parametros: '7.6B',
        cuantizacion: 'Q4_K_M',
        contexto: 32768,
      }),
    ).toBe('qwen2 · 7.6B · Q4_K_M · 32K de contexto');
    expect(
      textoDetalle({ familia: null, parametros: '3B', cuantizacion: null, contexto: null }),
    ).toBe('3B');
    expect(textoDetalle(null)).toBe('');
  });

  it('la ayuda dice qué es y de dónde sale', () => {
    expect(ayudaCapacidad('vision', false)).toBe(
      `${t.nombres.vision}: ${t.descripciones.vision}. ${t.segunOllama}`,
    );
    expect(ayudaCapacidad('codigo', true)).toContain(t.estimada);
    expect(ayudaCapacidad('contextoLargo', false, 131072)).toContain('(128K)');
  });

  it('los 16 idiomas tienen nombre y descripción de cada capacidad', () => {
    for (const [idioma, d] of Object.entries(diccionarios)) {
      for (const c of Object.keys(t.nombres) as (keyof typeof t.nombres)[]) {
        expect(d.capacidadesModelo.nombres[c], `${idioma} ${c}`).toBeTruthy();
        expect(d.capacidadesModelo.descripciones[c], `${idioma} ${c}`).toBeTruthy();
      }
    }
  });
});

describe('CapacidadesModelo (DOM)', () => {
  it('ficha corta e iconos con ayuda; lo estimado va marcado', async () => {
    const el = montar({
      capacidades: ['vision', 'herramientas', 'codigo'],
      estimadas: ['codigo'],
      detalle: { familia: 'gemma3', parametros: '4.3B', cuantizacion: 'Q4_K_M', contexto: 131072 },
    });
    await nextTick();
    expect(el.querySelector('[data-testid="capacidades-ficha"]')?.textContent).toBe(
      'gemma3 · 4.3B · Q4_K_M · 128K de contexto',
    );
    const iconos = [...el.querySelectorAll<HTMLElement>('.icono')];
    expect(iconos.map((i) => i.dataset.capacidad)).toEqual(['vision', 'herramientas', 'codigo']);
    expect(iconos.map((i) => i.classList.contains('estimada'))).toEqual([false, false, true]);
    expect(iconos[0]!.getAttribute('aria-label')).toContain(t.segunOllama);
    expect(iconos[2]!.getAttribute('aria-label')).toContain(t.estimada);
    // Fuera de un desplegable, cada icono se alcanza con el teclado (su globo se abre al enfocarlo).
    expect(iconos.every((i) => i.getAttribute('tabindex') === '0')).toBe(true);
  });

  it('dentro de un desplegable: solo iconos, con el globo del sistema y sin foco propio', async () => {
    const el = montar({
      capacidades: ['embeddings'],
      detalle: { familia: 'nomic-bert', parametros: '137M', cuantizacion: 'F16', contexto: 2048 },
      soloIconos: true,
    });
    await nextTick();
    expect(el.querySelector('[data-testid="capacidades-ficha"]')).toBeNull();
    const i = el.querySelector<HTMLElement>('.icono')!;
    expect(i.getAttribute('title')).toContain(t.nombres.embeddings);
    expect(i.hasAttribute('tabindex')).toBe(false);
  });

  it('sin capacidades ni ficha no pinta nada', async () => {
    const el = montar({ capacidades: [] });
    await nextTick();
    expect(el.querySelector('[data-testid="capacidades-modelo"]')).toBeNull();
  });
});

describe('dónde se muestran (D2b)', () => {
  it('IA › Local pinta la ficha y los iconos de cada modelo instalado', () => {
    const src = fuente('vistas/Ia.vue');
    expect(src).toContain('<CapacidadesModelo');
    expect(src).toContain(':estimadas="marcas[m.nombre]!.estimadas"');
    expect(src).toContain(':detalle="marcas[m.nombre]!.detalle"');
  });

  it('el selector de modelo (Chat y Zen-Pas) pinta los iconos en cada opción local', () => {
    const src = fuente('componentes/SelectorModeloIa.vue');
    expect(src).toContain(':render-label="pintarOpcion"');
    expect(src).toContain('soloIconos: true');
    expect(fuente('componentes/PestanaChat.vue')).toContain('SelectorModeloIa');
    expect(fuente('componentes/Lobo.vue')).toContain('SelectorModeloIa');
  });
});

describe('opciones del selector con iconos', () => {
  it('cada modelo local lleva sus capacidades y estimadas; el texto las nombra', async () => {
    const previo = (window as unknown as { entorno?: unknown }).entorno;
    (window as unknown as { entorno: unknown }).entorno = {
      ia: {
        compatibilidad: vi.fn(async () => ({
          sugerencia: { parametrosMaxB: 7, memoria: 'ram', capacidadBytes: 1 },
          modelos: [
            {
              nombre: 'qwen2.5-coder:latest',
              nivel: 'recomendado',
              etiqueta: 'liviano',
              capacidades: ['herramientas', 'codigo'],
              estimadas: ['codigo'],
              origen: 'ollama',
              detalle: null,
            },
          ],
        })),
      },
    };
    try {
      const inst = ref<unknown>(null);
      const el = document.createElement('div');
      document.body.appendChild(el);
      const app = createApp({
        render: () =>
          h(SelectorModeloIa, {
            ref: inst,
            estado: {
              local: { disponible: true, modelo: 'qwen2.5-coder:latest' },
              locales: [
                {
                  motor: 'ollama',
                  puerto: 11434,
                  modelo: 'qwen2.5-coder:latest',
                  embedding: false,
                },
              ],
              ollama: 'encendido',
              lmstudio: 'apagado',
              proveedores: [],
            },
            modelValue: { tipo: 'auto' },
          }),
      });
      app.mount(el);
      montados.push({ app, el });
      await nextTick();
      await new Promise((r) => setTimeout(r, 0));
      await nextTick();
      type Op = { label?: string; type?: string; children?: Op[]; capacidades?: string[] };
      const ops = (inst.value as { opciones: Op[] }).opciones.flatMap((x) =>
        x.type === 'group' ? (x.children ?? []) : [x],
      );
      const qwen = ops.find((o) => (o.label ?? '').includes('qwen2.5-coder'))!;
      expect(qwen.capacidades).toEqual(['herramientas', 'codigo']);
      expect((qwen as { estimadas?: string[] }).estimadas).toEqual(['codigo']);
      expect(qwen.label).toContain('Liviano');
      expect(qwen.label).toContain(t.nombres.herramientas);
    } finally {
      (window as unknown as { entorno?: unknown }).entorno = previo;
    }
  });
});
