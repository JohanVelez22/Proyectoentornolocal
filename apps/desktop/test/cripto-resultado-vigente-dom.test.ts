// @vitest-environment happy-dom
import { NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import Cripto from '../src/renderer/componentes/herramientas/Cripto.vue';
import { es } from '../src/renderer/i18n/es';

// Cripto: lo que se ve debajo del texto es siempre el resultado de ESE texto.
const t = es.herramientas.cripto;
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});

async function montar(): Promise<HTMLElement> {
  (window as unknown as { entorno: unknown }).entorno = { sistema: { copiar: async () => {} } };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () => h(NNotificationProvider, null, () => h(NMessageProvider, null, () => h(Cripto))),
  });
  app.mount(el);
  montados.push({ app, el });
  await nextTick();
  return el;
}

async function escribir(campo: HTMLInputElement | HTMLTextAreaElement, valor: string) {
  campo.value = valor;
  campo.dispatchEvent(new Event('input', { bubbles: true }));
  await nextTick();
}

const boton = (el: HTMLElement, texto: string): HTMLButtonElement =>
  [...el.querySelectorAll('button')].find((b) => b.textContent?.trim() === texto)!;

async function esperar(condicion: () => boolean): Promise<void> {
  for (let i = 0; i < 200 && !condicion(); i++) await new Promise((r) => setTimeout(r, 10));
  await nextTick();
}

describe('Cripto: hash', () => {
  it('al cambiar el texto se retiran los hashes del texto anterior', async () => {
    const el = await montar();
    const area = el.querySelector('textarea')!;
    await escribir(area, 'hola');
    boton(el, t.calcular).click();
    await esperar(() => el.textContent!.includes('4d186321c1a7f0f354b297e8914ab240'));
    expect(el.textContent).toContain('4d186321c1a7f0f354b297e8914ab240');

    await escribir(area, 'adiós');
    expect(el.textContent).not.toContain('4d186321c1a7f0f354b297e8914ab240');
  });

  it('el «coincide» de bcrypt no sobrevive a un cambio del texto ni del hash', async () => {
    const el = await montar();
    const area = el.querySelector('textarea')!;
    await escribir(area, 'hola');
    const campoHash = el.querySelector<HTMLInputElement>(
      `input[placeholder="${t.bcryptVerificar}"]`,
    )!;
    // bcrypt de «hola» con coste 4.
    await escribir(campoHash, '$2b$04$4aQBeYsqN6mkBZfmVT9KzeJ1ZzN8Tw1RtyaOnsxLQpaASz4jImwMS');
    boton(el, t.verificar).click();
    await esperar(
      () => el.textContent!.includes(t.coincide) || el.textContent!.includes(t.noCoincide),
    );
    const veredicto = (): boolean =>
      el.textContent!.includes(t.coincide) || el.textContent!.includes(t.noCoincide);
    expect(veredicto()).toBe(true);

    await escribir(area, 'otra cosa');
    expect(veredicto()).toBe(false);
  });
});
