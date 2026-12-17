// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { createApp, h, nextTick, ref, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { EstadoLobo } from '../src/shared/api';
import SelectorModeloIa from '../src/renderer/componentes/SelectorModeloIa.vue';
import { useLobo } from '../src/renderer/stores/lobo';
import {
  cargarSeleccion,
  guardarSeleccion,
  leerOpcion,
  SELECCION_AUTO,
  seleccionVigente,
  usoDelModelo,
  valorOpcion,
  type SeleccionModeloIa,
} from '../src/renderer/utilidades/selectorModelo';

// G1c: selector de modelo de IA reutilizable (Lobo y, luego, el Chat).
const ESTADO: EstadoLobo = {
  local: { disponible: true, modelo: 'llama3.2:latest' },
  locales: [
    { motor: 'ollama', puerto: 11434, modelo: 'llama3.2:latest', embedding: false },
    { motor: 'lmstudio', puerto: 1234, modelo: 'qwen2.5-7b-instruct', embedding: false },
  ],
  ollama: 'encendido',
  lmstudio: 'encendido',
  proveedores: [
    { id: 'nube', nombre: 'OpenAI', modelo: 'gpt-x', sale: true },
    { id: 'mio', nombre: 'Mi Ollama', modelo: 'llama3.2', sale: false },
  ],
};
const SIN_OLLAMA: EstadoLobo = {
  ...ESTADO,
  local: { disponible: false, modelo: null },
  locales: [],
  ollama: 'apagado',
};
const SIN_MODELOS: EstadoLobo = { ...SIN_OLLAMA, ollama: 'encendido' };

describe('opciones y estado de uso (puras)', () => {
  it('el valor de cada opción vuelve a leerse igual, también con «:» en el nombre', () => {
    const casos: SeleccionModeloIa[] = [
      SELECCION_AUTO,
      { tipo: 'local', motor: 'ollama', modelo: 'llama3.2:latest' },
      { tipo: 'local', motor: 'lmstudio', modelo: 'qwen2.5-7b-instruct' },
      { tipo: 'proveedor', id: 'nube' },
    ];
    for (const c of casos) expect(leerOpcion(valorOpcion(c))).toEqual(c);
    expect(leerOpcion('basura')).toEqual(SELECCION_AUTO);
  });

  it('automático usa el primer modelo local y lo dice (local)', () => {
    expect(usoDelModelo(SELECCION_AUTO, ESTADO)).toEqual({
      usando: { nombre: 'Ollama', modelo: 'llama3.2:latest', local: true },
      problema: null,
    });
  });

  it('un modelo local elegido y un proveedor de la nube se distinguen', () => {
    expect(
      usoDelModelo({ tipo: 'local', motor: 'lmstudio', modelo: 'qwen2.5-7b-instruct' }, ESTADO)
        .usando,
    ).toMatchObject({ nombre: 'LM Studio', local: true });
    expect(usoDelModelo({ tipo: 'proveedor', id: 'nube' }, ESTADO).usando).toMatchObject({
      nombre: 'OpenAI',
      local: false,
    });
    expect(usoDelModelo({ tipo: 'proveedor', id: 'mio' }, ESTADO).usando?.local).toBe(true);
  });

  it('sin modelos explica qué falta: Ollama apagado o sin modelos instalados', () => {
    expect(usoDelModelo(SELECCION_AUTO, SIN_OLLAMA)).toEqual({
      usando: null,
      problema: 'ollamaApagado',
    });
    expect(usoDelModelo(SELECCION_AUTO, SIN_MODELOS)).toEqual({
      usando: null,
      problema: 'sinModelos',
    });
  });

  it('lo recordado que ya no existe vuelve a Automático', () => {
    expect(
      seleccionVigente({ tipo: 'local', motor: 'ollama', modelo: 'borrado:1b' }, ESTADO),
    ).toEqual(SELECCION_AUTO);
    expect(seleccionVigente({ tipo: 'proveedor', id: 'quitado' }, ESTADO)).toEqual(SELECCION_AUTO);
    const ok: SeleccionModeloIa = { tipo: 'local', motor: 'ollama', modelo: 'llama3.2:latest' };
    expect(seleccionVigente(ok, ESTADO)).toEqual(ok);
  });

  it('la elección se recuerda y un almacén roto o con basura no rompe nada', () => {
    const datos = new Map<string, string>();
    const almacen = {
      getItem: (k: string) => datos.get(k) ?? null,
      setItem: (k: string, v: string) => void datos.set(k, v),
    };
    const s: SeleccionModeloIa = { tipo: 'local', motor: 'ollama', modelo: 'llama3.2:latest' };
    guardarSeleccion(almacen, s);
    expect(cargarSeleccion(almacen)).toEqual(s);
    almacen.setItem('wolfcore.modeloIa.lobo', '{no es json');
    expect(cargarSeleccion(almacen)).toEqual(SELECCION_AUTO);
    almacen.setItem(
      'wolfcore.modeloIa.lobo',
      JSON.stringify({ tipo: 'local', motor: 'otro', modelo: 'x' }),
    );
    expect(cargarSeleccion(almacen)).toEqual(SELECCION_AUTO);
    expect(cargarSeleccion(null)).toEqual(SELECCION_AUTO);
    expect(() =>
      guardarSeleccion(
        {
          setItem: () => {
            throw new Error('lleno');
          },
        },
        s,
      ),
    ).not.toThrow();
  });
});

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
});

function montar(estado: EstadoLobo | null, inicial: SeleccionModeloIa = SELECCION_AUTO) {
  const sel = ref<SeleccionModeloIa>(inicial);
  const inst = ref<unknown>(null);
  const eventos = { buscar: vi.fn(), irALocal: vi.fn() };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(SelectorModeloIa, {
        ref: inst,
        estado,
        modelValue: sel.value,
        'onUpdate:modelValue': (v: SeleccionModeloIa) => (sel.value = v),
        onBuscar: eventos.buscar,
        onIrALocal: eventos.irALocal,
      }),
  });
  app.mount(el);
  montados.push({ app, el });
  return {
    el,
    sel,
    eventos,
    opciones: () => (inst.value as unknown as { opciones: OpcionSel[] }).opciones,
    elegir: (v: string) => (inst.value as unknown as { elegir(v: string): void }).elegir(v),
  };
}

type OpcionSel = { label?: string; value?: string; type?: string; children?: OpcionSel[] };
const gruposDe = (o: OpcionSel[]): string[] =>
  o.filter((x) => x.type === 'group').map((x) => x.label ?? '');
const planasDe = (o: OpcionSel[]): OpcionSel[] =>
  o.flatMap((x) => (x.type === 'group' ? (x.children ?? []) : [x]));

describe('componente SelectorModeloIa', () => {
  it('lista Automático, los modelos locales y los proveedores con «Nube» marcada', async () => {
    const { el, opciones } = montar(ESTADO);
    // G2i: el desplegable de Naive UI (con grupos), no un <select> nativo del sistema.
    expect(el.querySelector('select')).toBeNull();
    expect(el.querySelector('.n-select')).not.toBeNull();
    // En este equipo, en la nube y «Usar una clave gratis…».
    expect(gruposDe(opciones())).toHaveLength(3);
    expect(planasDe(opciones()).at(-1)?.value).toBe('gratis');
    const textos = planasDe(opciones()).map((o) => o.label?.trim());
    expect(textos.some((t) => t?.includes('llama3.2:latest') && t.includes('Ollama'))).toBe(true);
    expect(textos.some((t) => t?.includes('qwen2.5-7b-instruct') && t.includes('LM Studio'))).toBe(
      true,
    );
    const nube = textos.find((t) => t?.includes('OpenAI'));
    expect(nube).toMatch(/Nube|Cloud/);
    expect(el.querySelector('[data-testid="selector-modelo-uso"]')?.textContent).toContain(
      'llama3.2:latest',
    );
  });

  it('elegir una opción emite la selección; recuerda la elegida', async () => {
    const { sel, elegir } = montar(ESTADO);
    elegir('local:lmstudio:qwen2.5-7b-instruct');
    await nextTick();
    expect(sel.value).toEqual({ tipo: 'local', motor: 'lmstudio', modelo: 'qwen2.5-7b-instruct' });
  });

  it('sin Ollama: «Ollama no está encendido» con botón a IA › Local y otro para buscar de nuevo', async () => {
    const { el, eventos } = montar(SIN_OLLAMA);
    expect(el.querySelector('[data-testid="selector-modelo-problema"]')?.textContent).toMatch(
      /Ollama/,
    );
    el.querySelector<HTMLButtonElement>('[data-testid="selector-modelo-ir"]')!.click();
    el.querySelector<HTMLButtonElement>('[data-testid="selector-modelo-buscar"]')!.click();
    expect(eventos.irALocal).toHaveBeenCalledTimes(1);
    expect(eventos.buscar).toHaveBeenCalledTimes(1);
  });

  it('con Ollama encendido pero sin modelos: «No hay modelos»', () => {
    const { el } = montar(SIN_MODELOS);
    expect(el.querySelector('[data-testid="selector-modelo-problema"]')?.textContent).toMatch(
      /modelos|models/i,
    );
  });
});

describe('tienda de Lobo con el selector', () => {
  it('un modelo local elegido viaja como modeloLocal y sin proveedor; la nube sigue pidiendo el aviso', async () => {
    const pinia = createPinia();
    const preguntar = vi.fn(async () => ({
      estado: 'ok' as const,
      texto: 'ok',
      rutas: [],
      fuentes: [],
      proveedor: { id: 'ollama-local', nombre: 'Ollama', local: true },
      modelo: 'llama3.2:latest',
      latenciaMs: 1,
      enmascarado: false,
    }));
    (window as unknown as { entorno: unknown }).entorno = {
      lobo: { estado: async () => ESTADO, preguntar, cancelar: async () => undefined },
    };
    const app = createApp({ render: () => h('div') });
    app.use(pinia);
    const lobo = useLobo(pinia);
    await lobo.cargarEstado();
    lobo.elegirSeleccion({ tipo: 'local', motor: 'ollama', modelo: 'llama3.2:latest' });
    await lobo.preguntar('¿cómo creo una base?', 'es');
    expect(preguntar).toHaveBeenCalledWith(
      expect.objectContaining({
        proveedorId: null,
        modeloLocal: { motor: 'ollama', modelo: 'llama3.2:latest' },
      }),
    );
    lobo.elegirSeleccion({ tipo: 'proveedor', id: 'nube' });
    expect(lobo.saleDelEquipo).toBe(true);
    expect(lobo.puedeEnviar).toBe(false);
    lobo.aceptoNube = true;
    expect(lobo.puedeEnviar).toBe(true);
    // Cambiar de modelo pide aceptar otra vez.
    lobo.elegirSeleccion({ tipo: 'proveedor', id: 'mio' });
    expect(lobo.aceptoNube).toBe(false);
  });
});

describe('SelectorModeloIa con etiquetas del equipo (G2l)', () => {
  it('muestra Recomendado y las capacidades junto a cada modelo local', async () => {
    const previo = (window as unknown as { entorno?: unknown }).entorno;
    (window as unknown as { entorno: unknown }).entorno = {
      ia: {
        compatibilidad: vi.fn(async () => ({
          sugerencia: { parametrosMaxB: 7, memoria: 'ram', capacidadBytes: 1 },
          modelos: [
            {
              nombre: 'llama3.2:latest',
              nivel: 'recomendado',
              etiqueta: 'liviano',
              capacidades: ['herramientas', 'contextoLargo'],
            },
          ],
        })),
      },
    };
    try {
      const { opciones } = montar(ESTADO);
      await nextTick();
      await new Promise((r) => setTimeout(r, 0));
      await nextTick();
      const opcion = planasDe(opciones())
        .map((o) => o.label ?? '')
        .find((t) => t.includes('llama3.2:latest'));
      expect(opcion).toContain('Liviano');
      expect(opcion).toContain('Herramientas');
      expect(opcion).toContain('Contexto largo');
      // El modelo sin datos queda sin etiqueta.
      const otra = planasDe(opciones())
        .map((o) => o.label ?? '')
        .find((t) => t.includes('qwen2.5-7b-instruct'));
      expect(otra).not.toContain('Liviano');
    } finally {
      (window as unknown as { entorno?: unknown }).entorno = previo;
    }
  });
});
