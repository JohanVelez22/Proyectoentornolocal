// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp, defineComponent, h, nextTick, ref, type App } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import BotonIrAlFinal from '../src/renderer/componentes/BotonIrAlFinal.vue';
import {
  UMBRAL_PEGADO_PX,
  useDesplazamientoPegado,
} from '../src/renderer/composables/useDesplazamientoPegado';
import { textos } from '../src/renderer/i18n';

/**
 * P1 (11-dic): mientras el asistente escribe, la persona sube a leer y la vista la devolvía al
 * final. El desplazamiento «pegajoso» solo sigue al final si ya estaba abajo (48 px); si subió, no
 * la mueve y aparece «Ir al final ↓» con la cuenta de mensajes nuevos. Es común a todos los chats.
 */

/** Medidas de desplazamiento falsas (happy-dom no hace maquetación). */
function medidas(el: HTMLElement, m: { alto: number; visible: number; arriba: number }) {
  Object.defineProperty(el, 'scrollHeight', { configurable: true, get: () => m.alto });
  Object.defineProperty(el, 'clientHeight', { configurable: true, get: () => m.visible });
  Object.defineProperty(el, 'scrollTop', {
    configurable: true,
    get: () => m.arriba,
    set: (v: number) => {
      m.arriba = Math.max(0, Math.min(v, m.alto - m.visible));
    },
  });
  return m;
}

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
});

function montar() {
  const lineas = ref<string[]>(['hola']);
  const zona = ref<HTMLElement | null>(null);
  let api!: ReturnType<typeof useDesplazamientoPegado>;
  const Arnes = defineComponent({
    setup() {
      api = useDesplazamientoPegado(zona);
      return () =>
        h('div', { class: 'zona-pegada' }, [
          h(
            'div',
            {
              ref: zona,
              class: 'mensajes',
              onScroll: api.alDesplazar,
              onWheel: api.alRueda,
            },
            lineas.value.map((l) => h('p', l)),
          ),
          h(BotonIrAlFinal, {
            visible: api.mostrarBoton.value,
            nuevos: api.nuevos.value,
            onIr: api.irAlFinal,
          }),
        ]);
    },
  });
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp(Arnes);
  app.mount(el);
  montados.push({ app, el });
  const z = el.querySelector<HTMLElement>('.mensajes')!;
  const m = medidas(z, { alto: 1000, visible: 300, arriba: 700 });
  return { el, z, m, api, lineas };
}

/** Lo que tarda la transición de salida del botón (un par de fotogramas). */
const salida = async (): Promise<void> => {
  await nextTick();
  await new Promise((r) => setTimeout(r, 60));
};

const boton = (el: HTMLElement): HTMLButtonElement | null =>
  el.querySelector<HTMLButtonElement>('[data-testid="ir-al-final"]');

describe('chats: desplazamiento pegajoso', () => {
  it('abajo: sigue al final mientras la respuesta crece', async () => {
    const { el, m, api } = montar();
    m.alto = 1200;
    await api.seguir();
    expect(m.arriba).toBe(900);
    expect(boton(el)).toBeNull();
  });

  it(`a menos de ${UMBRAL_PEGADO_PX} px del final cuenta como abajo`, async () => {
    const { z, m, api } = montar();
    m.arriba = 700 - (UMBRAL_PEGADO_PX - 1);
    z.dispatchEvent(new Event('scroll'));
    m.alto = 1100;
    await api.seguir();
    expect(m.arriba).toBe(800);
  });

  it('si subió a leer no la mueve, muestra «Ir al final» y cuenta lo nuevo', async () => {
    const { el, z, m, api } = montar();
    m.arriba = 200;
    z.dispatchEvent(new Event('scroll'));
    await nextTick();
    // Llegan más trozos y un mensaje nuevo: la vista no se mueve.
    m.alto = 1400;
    await api.seguir();
    await api.seguir({ nuevos: 1 });
    await nextTick();
    expect(m.arriba).toBe(200);
    const b = boton(el)!;
    expect(b).not.toBeNull();
    expect(b.textContent).toContain(textos.r11.chat.irAlFinal);
    expect(el.querySelector('[data-testid="ir-al-final-nuevos"]')!.textContent).toBe('1');
    expect(b.getAttribute('aria-label')).toBe(textos.r11.chat.irAlFinalNuevos(1));
    // «Ir al final» la baja, quita la cuenta y el botón.
    b.click();
    await salida();
    expect(m.arriba).toBe(1100);
    expect(boton(el)).toBeNull();
    expect(api.nuevos.value).toBe(0);
  });

  it('subir con la rueda suelta al instante, aunque el trozo siguiente llegue antes del scroll', async () => {
    const { z, m, api } = montar();
    z.dispatchEvent(new WheelEvent('wheel', { deltaY: -120 }));
    m.alto = 1300;
    await api.seguir();
    expect(m.arriba).toBe(700);
  });

  it('lo que envía la persona baja siempre (forzar)', async () => {
    const { z, m, api } = montar();
    m.arriba = 0;
    z.dispatchEvent(new Event('scroll'));
    m.alto = 1100;
    await api.seguir({ forzar: true });
    expect(m.arriba).toBe(800);
    expect(api.pegado.value).toBe(true);
  });

  it('volver abajo a mano (scroll) quita el botón y la cuenta', async () => {
    const { el, z, m, api } = montar();
    m.arriba = 100;
    z.dispatchEvent(new Event('scroll'));
    await api.seguir({ nuevos: 2 });
    await nextTick();
    expect(boton(el)).not.toBeNull();
    m.arriba = 700;
    z.dispatchEvent(new Event('scroll'));
    await salida();
    expect(boton(el)).toBeNull();
    expect(api.nuevos.value).toBe(0);
  });

  it('Zen-Pas, IA › Chat y Telegram usan el mismo composable y el mismo botón', () => {
    const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/renderer');
    for (const f of [
      'componentes/Lobo.vue',
      'componentes/PestanaChat.vue',
      'componentes/telegram/PestanaConversacion.vue',
    ]) {
      const src = readFileSync(path.join(raiz, f), 'utf8');
      expect(src, f).toContain('useDesplazamientoPegado(');
      expect(src, f).toContain('<BotonIrAlFinal');
      expect(src, f).toContain('desplazamiento.alDesplazar');
      // Ya no se fuerza el final con cada cambio.
      expect(src, f).not.toMatch(/scrollTop = [a-zA-Z.]+\.scrollHeight/);
    }
  });
});
