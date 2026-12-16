// @vitest-environment happy-dom
import { createApp, h, nextTick, ref, type App } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import type { EstadoChat } from '../src/shared/api';
import SelectorModeloIa from '../src/renderer/componentes/SelectorModeloIa.vue';
import {
  CLAVE_ALMACEN_CHAT,
  CLAVE_ALMACEN_LOBO,
  cargarSeleccion,
  guardarSeleccion,
  leerOpcion,
  SELECCION_AUTO,
  seleccionVigente,
  usoDelModelo,
  valorOpcion,
  type SeleccionModeloIa,
} from '../src/renderer/utilidades/selectorModelo';

// G3c: el selector del Chat suma los combos y marca los modelos con visión.
const ESTADO: EstadoChat = {
  local: { disponible: true, modelo: 'llama3.2' },
  locales: [
    { motor: 'ollama', puerto: 11434, modelo: 'llama3.2', embedding: false, vision: false },
    { motor: 'ollama', puerto: 11434, modelo: 'llava:7b', embedding: false, vision: true },
  ],
  ollama: 'encendido',
  lmstudio: 'apagado',
  proveedores: [
    {
      id: 'openai',
      nombre: 'OpenAI',
      modelo: 'gpt-4o',
      sale: true,
      vision: true,
      nubeAceptada: false,
    },
    {
      id: 'groq',
      nombre: 'Groq',
      modelo: 'llama-3.1-8b',
      sale: true,
      vision: false,
      nubeAceptada: true,
    },
  ],
  combos: [
    {
      id: 'rapido',
      nombre: 'Mi combo rápido',
      sale: true,
      vision: false,
      proveedores: ['OpenAI', 'Groq'],
      proveedorIds: ['openai', 'groq'],
      nubeAceptada: false,
    },
    {
      id: 'casa',
      nombre: 'Combo de casa',
      sale: false,
      vision: true,
      proveedores: ['Ollama'],
      proveedorIds: ['ollama'],
      nubeAceptada: false,
    },
  ],
};

describe('selección de un combo (puras)', () => {
  it('el valor de la opción vuelve a leerse igual', () => {
    const c: SeleccionModeloIa = { tipo: 'combo', id: 'rapido' };
    expect(valorOpcion(c)).toBe('combo:rapido');
    expect(leerOpcion('combo:rapido')).toEqual(c);
  });

  it('dice qué combo se usa y si sale del equipo', () => {
    expect(usoDelModelo({ tipo: 'combo', id: 'rapido' }, ESTADO)).toEqual({
      usando: { nombre: 'Mi combo rápido', modelo: null, local: false },
      problema: null,
    });
    expect(usoDelModelo({ tipo: 'combo', id: 'casa' }, ESTADO).usando?.local).toBe(true);
    expect(usoDelModelo({ tipo: 'combo', id: 'borrado' }, ESTADO)).toEqual({
      usando: null,
      problema: null,
    });
  });

  it('un combo que ya no existe vuelve a Automático', () => {
    expect(seleccionVigente({ tipo: 'combo', id: 'borrado' }, ESTADO)).toEqual(SELECCION_AUTO);
    const ok: SeleccionModeloIa = { tipo: 'combo', id: 'casa' };
    expect(seleccionVigente(ok, ESTADO)).toEqual(ok);
    // En el estado de Zen-Pas no hay combos.
    expect(seleccionVigente(ok, { ...ESTADO, combos: undefined } as never)).toEqual(SELECCION_AUTO);
  });

  it('cada pantalla recuerda lo suyo y solo el Chat admite combos', () => {
    const datos = new Map<string, string>();
    const almacen = {
      getItem: (k: string) => datos.get(k) ?? null,
      setItem: (k: string, v: string) => void datos.set(k, v),
    };
    const combo: SeleccionModeloIa = { tipo: 'combo', id: 'rapido' };
    guardarSeleccion(almacen, combo, CLAVE_ALMACEN_CHAT);
    guardarSeleccion(almacen, { tipo: 'proveedor', id: 'openai' }, CLAVE_ALMACEN_LOBO);
    expect(CLAVE_ALMACEN_CHAT).not.toBe(CLAVE_ALMACEN_LOBO);
    expect(cargarSeleccion(almacen, CLAVE_ALMACEN_CHAT, true)).toEqual(combo);
    expect(cargarSeleccion(almacen)).toEqual({ tipo: 'proveedor', id: 'openai' });
    // Zen-Pas no sabe de combos: lo que hubiera guardado de más se ignora.
    almacen.setItem(CLAVE_ALMACEN_LOBO, JSON.stringify(combo));
    expect(cargarSeleccion(almacen)).toEqual(SELECCION_AUTO);
  });
});

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
});

function montar(estado: EstadoChat | null, inicial: SeleccionModeloIa = SELECCION_AUTO) {
  const sel = ref<SeleccionModeloIa>(inicial);
  const inst = ref<unknown>(null);
  const el = document.createElement('div');
  document.body.appendChild(el);
  (window as unknown as { entorno: unknown }).entorno = {
    ia: { compatibilidad: async () => ({ sugerencia: null, modelos: [] }) },
  };
  const app = createApp({
    render: () =>
      h(SelectorModeloIa, {
        ref: inst,
        estado,
        modelValue: sel.value,
        'onUpdate:modelValue': (v: SeleccionModeloIa) => (sel.value = v),
      }),
  });
  app.mount(el);
  montados.push({ app, el });
  return {
    el,
    sel,
    opciones: () => (inst.value as unknown as { opciones: OpcionSel[] }).opciones,
    elegir: (v: string) => (inst.value as unknown as { elegir(v: string): void }).elegir(v),
  };
}

type OpcionSel = { label?: string; value?: string; type?: string; children?: OpcionSel[] };
const gruposDe = (o: OpcionSel[]): string[] =>
  o.filter((x) => x.type === 'group').map((x) => x.label ?? '');
const planasDe = (o: OpcionSel[]): OpcionSel[] =>
  o.flatMap((x) => (x.type === 'group' ? (x.children ?? []) : [x]));

describe('SelectorModeloIa con el estado del Chat', () => {
  it('añade el grupo de combos y marca nube y visión donde corresponde', async () => {
    const { opciones: ops } = montar(ESTADO);
    expect(gruposDe(ops())).toHaveLength(3);
    const opciones = planasDe(ops()).map((o) => o.label?.replace(/\s+/g, ' ').trim());
    const openai = opciones.find((t) => t?.startsWith('OpenAI'))!;
    expect(openai).toMatch(/Nube|Cloud/);
    expect(openai).toMatch(/visión|vision/i);
    const groq = opciones.find((t) => t?.startsWith('Groq'))!;
    expect(groq).not.toMatch(/visión|vision/i);
    const rapido = opciones.find((t) => t?.startsWith('Mi combo rápido'))!;
    expect(rapido).toMatch(/Combo/);
    expect(rapido).toMatch(/Nube|Cloud/);
    const casa = opciones.find((t) => t?.startsWith('Combo de casa'))!;
    expect(casa).not.toMatch(/Nube|Cloud/);
    expect(casa).toMatch(/visión|vision/i);
  });

  it('elegir un combo emite la selección y el texto de uso dice que es nube', async () => {
    const { el, sel, elegir } = montar(ESTADO);
    elegir('combo:rapido');
    await nextTick();
    expect(sel.value).toEqual({ tipo: 'combo', id: 'rapido' });
    expect(el.querySelector('[data-testid="selector-modelo-uso"]')?.textContent).toMatch(
      /Mi combo rápido.*(nube|cloud)/i,
    );
  });

  it('sin combos (el estado de Zen-Pas) no aparece el grupo', () => {
    const { opciones } = montar({ ...ESTADO, combos: [] });
    expect(gruposDe(opciones())).toHaveLength(2);
  });
});
