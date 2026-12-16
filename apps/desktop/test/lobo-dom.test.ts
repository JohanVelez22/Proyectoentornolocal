// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createPinia } from 'pinia';
import { createApp, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EstadoLobo, ResultadoLobo } from '../src/shared/api';
import Lobo from '../src/renderer/componentes/Lobo.vue';

// Patrón de prueba DOM del proyecto: `createApp` sobre un div, sin `@vue/test-utils`.

const ESTADO: EstadoLobo = {
  local: { disponible: true, modelo: 'llama3.2' },
  locales: [{ motor: 'ollama', puerto: 11434, modelo: 'llama3.2', embedding: false }],
  ollama: 'encendido',
  lmstudio: 'apagado',
  proveedores: [{ id: 'nube', nombre: 'Nube', modelo: 'gpt-x', sale: true }],
};
const OK: ResultadoLobo = {
  estado: 'ok',
  texto:
    'Pulse **Nueva base**. [pulse aquí](https://evil.test) <script>alert(1)</script> <img src=x onerror=alert(1)>',
  rutas: ['basesDeDatos'],
  fuentes: [{ id: '05#a', capitulo: '05 · Bases de datos', titulo: 'Crear una base' }],
  proveedor: { id: 'ollama-local', nombre: 'Ollama', local: true },
  modelo: 'llama3.2',
  latenciaMs: 10,
  enmascarado: false,
};

const montados: { app: App; el: HTMLElement }[] = [];
beforeEach(() => globalThis.localStorage?.clear());
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
});

async function montar(respuesta: ResultadoLobo = OK) {
  const lobo = {
    estado: vi.fn(async () => ESTADO),
    preguntar: vi.fn(async () => respuesta),
    cancelar: vi.fn(async () => undefined),
  };
  (window as unknown as { entorno: unknown }).entorno = { lobo };
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'inicio', component: { render: () => null } },
      { path: '/bases-de-datos', name: 'basesDeDatos', component: { render: () => null } },
    ],
  });
  await router.push('/');
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp(Lobo);
  app.use(createPinia());
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  await nextTick();
  await nextTick();
  return { el, lobo, router };
}

const boton = (el: HTMLElement): HTMLButtonElement => el.querySelector('button.lobito')!;
const tecla = (e: Element, key: string, extra: KeyboardEventInit = {}): void => {
  e.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...extra }));
};
const raiz = (el: HTMLElement): HTMLElement => el.querySelector('.lobo')!;

beforeEach(() => {
  window.innerWidth = 1280;
  window.innerHeight = 800;
});

describe('Lobo en un DOM real (F10)', () => {
  it('nace cerrado, con botón accesible y sin panel', async () => {
    const { el } = await montar();
    expect(boton(el).getAttribute('aria-label')).toBeTruthy();
    expect(boton(el).getAttribute('aria-expanded')).toBe('false');
    expect(el.querySelector('[role="dialog"]')).toBeNull();
  });

  it('Intro/clic abre el panel (no modal) y Esc lo cierra devolviendo el foco', async () => {
    const { el } = await montar();
    boton(el).click();
    await nextTick();
    const panel = el.querySelector('[role="dialog"]')!;
    expect(panel).not.toBeNull();
    expect(panel.getAttribute('aria-modal')).toBe('false');
    expect(boton(el).getAttribute('aria-expanded')).toBe('true');
    tecla(el.querySelector('textarea')!, 'Escape');
    await nextTick();
    await nextTick();
    // El panel se va con una transición corta (Q12): se espera a que termine.
    await vi.waitFor(() => expect(el.querySelector('[role="dialog"]')).toBeNull());
    expect(document.activeElement).toBe(boton(el));
  });

  it('las flechas lo mueven (Mayús, más) y nunca lo sacan de la ventana', async () => {
    const { el } = await montar();
    const antes = parseInt(raiz(el).style.right, 10);
    tecla(boton(el), 'ArrowLeft');
    await nextTick();
    expect(parseInt(raiz(el).style.right, 10)).toBe(antes + 16);
    tecla(boton(el), 'ArrowLeft', { shiftKey: true });
    await nextTick();
    expect(parseInt(raiz(el).style.right, 10)).toBe(antes + 16 + 64);
    for (let i = 0; i < 100; i++) tecla(boton(el), 'ArrowUp', { shiftKey: true });
    await nextTick();
    const b = parseInt(raiz(el).style.bottom, 10);
    expect(b).toBeLessThanOrEqual(800 - 56);
    expect(b).toBeGreaterThan(0);
    for (let i = 0; i < 100; i++) tecla(boton(el), 'ArrowRight', { shiftKey: true });
    expect(parseInt(raiz(el).style.right, 10)).toBeGreaterThanOrEqual(8);
  });

  it('pregunta y muestra la respuesta como texto: sin HTML, sin enlaces ni imágenes', async () => {
    const { el, lobo } = await montar();
    boton(el).click();
    await nextTick();
    const area = el.querySelector('textarea')!;
    area.value = '¿Cómo creo una base?';
    area.dispatchEvent(new Event('input', { bubbles: true }));
    tecla(area, 'Enter');
    await vi.waitFor(() => expect(el.querySelector('.respuesta')).not.toBeNull());
    expect(lobo.preguntar).toHaveBeenCalledTimes(1);
    const r = el.querySelector('.respuesta')!;
    expect(r.innerHTML).toContain('<strong>Nueva base</strong>');
    expect(r.querySelector('a, img, script, iframe')).toBeNull();
    expect(r.textContent).toContain('<script>');
  });

  it('el botón «Ir a…» solo navega al pulsarlo', async () => {
    const { el, router } = await montar();
    boton(el).click();
    await nextTick();
    const area = el.querySelector('textarea')!;
    area.value = '¿Cómo creo una base?';
    area.dispatchEvent(new Event('input', { bubbles: true }));
    tecla(area, 'Enter');
    await vi.waitFor(() => expect(el.querySelector('.ir')).not.toBeNull());
    await nextTick();
    expect(router.currentRoute.value.name).toBe('inicio');
    (el.querySelector('.ir') as HTMLButtonElement).click();
    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('basesDeDatos'));
  });

  it('con un proveedor de la nube muestra el aviso y no deja enviar hasta aceptarlo', async () => {
    const { el, lobo } = await montar();
    boton(el).click();
    await nextTick();
    expect(el.querySelector('.aviso.nube')).toBeNull();
    // El desplegable de Naive UI (no un <select> nativo): se abre y se pulsa la opción de la nube.
    (el.querySelector('.n-base-selection') as HTMLElement).click();
    await vi.waitFor(() => expect(document.querySelector('.n-base-select-menu')).not.toBeNull());
    const opcion = [...document.querySelectorAll('.n-base-select-option')].find((o) =>
      o.textContent?.includes('Nube'),
    ) as HTMLElement;
    opcion.click();
    await nextTick();
    expect(el.querySelector('.aviso.nube')).not.toBeNull();
    const area = el.querySelector('textarea')!;
    area.value = 'hola';
    area.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();
    expect((el.querySelector('button.primario') as HTMLButtonElement).disabled).toBe(true);
    tecla(area, 'Enter');
    await nextTick();
    expect(lobo.preguntar).not.toHaveBeenCalled();
    const casilla = el.querySelector('.aviso.nube input[type="checkbox"]') as HTMLInputElement;
    casilla.checked = true;
    casilla.dispatchEvent(new Event('change', { bubbles: true }));
    await nextTick();
    expect((el.querySelector('button.primario') as HTMLButtonElement).disabled).toBe(false);
  });

  it('un rechazo sale con el texto de la interfaz', async () => {
    const { el } = await montar({ ...OK, estado: 'rechazada', texto: 'lo que diga el modelo' });
    boton(el).click();
    await nextTick();
    const area = el.querySelector('textarea')!;
    area.value = 'receta de lasaña';
    area.dispatchEvent(new Event('input', { bubbles: true }));
    tecla(area, 'Enter');
    await vi.waitFor(() => expect(el.querySelector('.texto-rechazo')).not.toBeNull());
    expect(el.textContent).not.toContain('lo que diga el modelo');
  });
});

describe('Lobo: código del componente (F10)', () => {
  const fuente = readFileSync(
    path.join(__dirname, '..', 'src', 'renderer', 'componentes', 'Lobo.vue'),
    'utf8',
  );

  it('solo usa v-html con el renderizador sin HTML ni enlaces', () => {
    expect(fuente.match(/v-html/g)).toHaveLength(2); // el comentario del linter y el uso
    expect(fuente).toContain('renderizarRespuestaLobo');
    expect(fuente).not.toMatch(/innerHTML|window\.open|location\./);
  });

  it('respeta «reducir movimiento» y queda por debajo de los diálogos', () => {
    expect(fuente).toContain('prefers-reduced-motion: reduce');
    const z = /z-index:\s*(\d+)/.exec(fuente)![1]!;
    expect(Number(z)).toBeLessThan(2000);
  });
});
