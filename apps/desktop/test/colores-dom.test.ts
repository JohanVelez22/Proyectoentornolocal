// @vitest-environment happy-dom
import { NMessageProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Colores from '../src/renderer/componentes/herramientas/Colores.vue';
import { cambiarIdioma } from '../src/renderer/i18n';

// P8: la pantalla de Colores con una API simulada (solo copiar).
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  delete (window as unknown as { EyeDropper?: unknown }).EyeDropper;
  cambiarIdioma('es');
  vi.restoreAllMocks();
});

/** El componente decide al montarse si hay cuentagotas: `window` se prepara antes. */
async function montar() {
  const copiar = vi.fn(async () => undefined);
  (window as unknown as { entorno: unknown }).entorno = { sistema: { copiar } };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({ render: () => h(NMessageProvider, null, () => h(Colores)) });
  app.mount(el);
  montados.push({ app, el });
  await nextTick();
  return { el, copiar };
}

async function escribir(el: HTMLElement, campo: 'texto' | 'fondo', valor: string): Promise<void> {
  const entrada = el.querySelector<HTMLInputElement>(`#color-${campo}`)!;
  entrada.value = valor;
  entrada.dispatchEvent(new Event('input', { bubbles: true }));
  await nextTick();
  await nextTick();
}

const porId = (el: HTMLElement, id: string): HTMLElement | null =>
  el.querySelector(`[data-testid="${id}"]`);
const nivel = (el: HTMLElement, id: string): string =>
  el.querySelector(`[data-nivel="${id}"] strong`)?.textContent ?? '';

describe('Colores (DOM)', () => {
  it('abre con un ejemplo: formatos, contraste con sus cuatro niveles, muestra real y paleta', async () => {
    const { el } = await montar();
    expect(porId(el, 'color-texto-hex')!.textContent).toBe('#2563EB');
    expect(porId(el, 'color-texto-rgb')!.textContent).toBe('rgb(37, 99, 235)');
    expect(porId(el, 'color-texto-hsl')!.textContent).toBe('hsl(221, 83%, 53%)');
    expect(porId(el, 'color-texto-oklch')!.textContent).toBe('oklch(54.6% 0.215 262.9)');
    expect(porId(el, 'color-fondo-hex')!.textContent).toBe('#FFFFFF');
    expect(porId(el, 'color-razon')!.textContent?.trim()).toBe('5,16:1');
    expect(nivel(el, 'aaNormal')).toBe('Cumple');
    expect(nivel(el, 'aaGrande')).toBe('Cumple');
    expect(nivel(el, 'aaaNormal')).toBe('No cumple');
    expect(nivel(el, 'aaaGrande')).toBe('Cumple');
    const muestra = porId(el, 'color-muestra')!;
    expect(muestra.getAttribute('style')).toContain('#2563EB');
    expect(muestra.getAttribute('style')).toContain('#FFFFFF');
    expect(muestra.textContent).toContain('Un título grande');
    expect(el.querySelectorAll('[data-testid="color-tono"]')).toHaveLength(9);
    expect(el.querySelectorAll('[data-combinacion]')).toHaveLength(3);
  });

  it('propone el color más parecido que cumple y «Usar este color» lo aplica', async () => {
    const { el } = await montar();
    // Falla AAA: la sugerencia es para AAA.
    expect(porId(el, 'color-sugerencia')!.textContent).toContain('Para cumplir AAA');
    await escribir(el, 'texto', '#8B95A5');
    expect(nivel(el, 'aaNormal')).toBe('No cumple');
    const sugerencia = porId(el, 'color-sugerencia')!;
    expect(sugerencia.textContent).toContain('Para cumplir AA,');
    porId(el, 'color-usar-sugerencia')!.click();
    await nextTick();
    await nextTick();
    expect(nivel(el, 'aaNormal')).toBe('Cumple');
    expect(el.querySelector<HTMLInputElement>('#color-texto')!.value).toMatch(/^#[0-9A-F]{6}$/);
  });

  it('cuando ya cumple todo no hay sugerencia; si AAA es imposible, lo dice', async () => {
    const { el } = await montar();
    await escribir(el, 'texto', '#000000');
    expect(porId(el, 'color-sugerencia')).toBeNull();
    await escribir(el, 'fondo', '#777777');
    await escribir(el, 'texto', '#000000');
    expect(nivel(el, 'aaNormal')).toBe('Cumple');
    expect(porId(el, 'color-sugerencia')!.textContent).toContain(
      'ningún color de texto llega a AAA',
    );
    expect(porId(el, 'color-usar-sugerencia')).toBeNull();
  });

  it('acepta los cuatro formatos y avisa de la transparencia y de lo que la pantalla no muestra', async () => {
    const { el } = await montar();
    await escribir(el, 'texto', 'hsl(0, 100%, 50%)');
    expect(porId(el, 'color-texto-hex')!.textContent).toBe('#FF0000');
    await escribir(el, 'texto', 'rgba(0, 0, 0, 0.5)');
    expect(porId(el, 'color-alfa-texto')!.textContent).toContain('transparencia');
    await escribir(el, 'texto', 'oklch(70% 0.4 150)');
    expect(porId(el, 'color-gama-texto')!.textContent).toContain('más parecido');
    expect(porId(el, 'color-alfa-texto')).toBeNull();
  });

  it('un color mal escrito lo dice con ejemplos, unido al campo, y esconde lo que depende de él', async () => {
    const { el } = await montar();
    await escribir(el, 'fondo', 'azulito');
    const error = porId(el, 'color-error-fondo')!;
    expect(error.getAttribute('role')).toBe('alert');
    expect(error.textContent).toContain('rgb(37, 99, 235)');
    const campo = el.querySelector<HTMLInputElement>('#color-fondo')!;
    expect(campo.getAttribute('aria-invalid')).toBe('true');
    expect(campo.getAttribute('aria-describedby')).toBe('color-error-fondo');
    expect(porId(el, 'color-razon')).toBeNull();
    expect(porId(el, 'color-vacio')!.textContent).toContain('los dos colores');
    // La paleta sale del color del texto, que sigue siendo válido.
    expect(el.querySelectorAll('[data-testid="color-tono"]')).toHaveLength(9);
    expect(porId(el, 'color-error-texto')).toBeNull();
  });

  it('intercambiar cambia texto y fondo, y copiar entrega el valor exacto', async () => {
    const { el, copiar } = await montar();
    porId(el, 'color-intercambiar')!.click();
    await nextTick();
    expect(porId(el, 'color-texto-hex')!.textContent).toBe('#FFFFFF');
    expect(porId(el, 'color-fondo-hex')!.textContent).toBe('#2563EB');
    porId(el, 'color-copiar-fondo-rgb')!.click();
    await nextTick();
    expect(copiar).toHaveBeenCalledWith('rgb(37, 99, 235)');
    const tono = el.querySelector<HTMLButtonElement>('[data-testid="color-tono"]')!;
    tono.click();
    await nextTick();
    expect(copiar).toHaveBeenLastCalledWith(tono.textContent!.trim());
    expect(tono.getAttribute('aria-label')).toBe(`Copiar ${tono.textContent!.trim()}`);
  });

  it('el selector de color nativo tiene nombre y escribe el HEX', async () => {
    const { el } = await montar();
    const selector = porId(el, 'color-selector-texto') as HTMLInputElement;
    expect(selector.getAttribute('aria-label')).toBe('Color del texto: elegir con el selector');
    selector.value = '#00ff00';
    selector.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();
    expect(el.querySelector<HTMLInputElement>('#color-texto')!.value).toBe('#00FF00');
  });

  it('sin EyeDropper en el navegador no hay botón de cuentagotas', async () => {
    const { el } = await montar();
    expect(porId(el, 'color-cuentagotas-texto')).toBeNull();
  });

  it('con EyeDropper, el botón toma el color; si se cancela, no cambia nada', async () => {
    let respuesta: () => Promise<{ sRGBHex: string }> = async () => ({ sRGBHex: '#ff8800' });
    (window as unknown as { EyeDropper: unknown }).EyeDropper = class {
      open(): Promise<{ sRGBHex: string }> {
        return respuesta();
      }
    };
    const { el } = await montar();
    const boton = porId(el, 'color-cuentagotas-fondo')!;
    expect(boton.getAttribute('aria-label')).toBe('Tomar de la pantalla: Color del fondo');
    boton.click();
    await vi.waitFor(() =>
      expect(el.querySelector<HTMLInputElement>('#color-fondo')!.value).toBe('#FF8800'),
    );
    respuesta = () => Promise.reject(new DOMException('cancelado', 'AbortError'));
    boton.click();
    await nextTick();
    await nextTick();
    expect(el.querySelector<HTMLInputElement>('#color-fondo')!.value).toBe('#FF8800');
  });

  it('en inglés cambia todo y el contraste usa el punto decimal', async () => {
    cambiarIdioma('en');
    const { el } = await montar();
    expect(porId(el, 'color-razon')!.textContent?.trim()).toBe('5.16:1');
    expect(nivel(el, 'aaaNormal')).toBe('Fails');
    expect(porId(el, 'color-sugerencia')!.textContent).toContain('To pass AAA');
  });
});
