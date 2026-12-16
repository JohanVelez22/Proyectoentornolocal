// @vitest-environment happy-dom
import { NMessageProvider } from 'naive-ui';
import { createApp, h, nextTick, type App, type Component } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import BasesNumericas from '../src/renderer/componentes/herramientas/BasesNumericas.vue';
import EntidadesHtml from '../src/renderer/componentes/herramientas/EntidadesHtml.vue';
import TextoFormato from '../src/renderer/componentes/herramientas/TextoFormato.vue';
import TextoLineas from '../src/renderer/componentes/herramientas/TextoLineas.vue';
import { cambiarIdioma } from '../src/renderer/i18n';

// P8: las cuatro pestañas nuevas de la tarjeta Texto, con una API simulada (solo copiar).
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  cambiarIdioma('es');
  vi.restoreAllMocks();
});

async function montar(componente: Component) {
  const copiar = vi.fn(async () => undefined);
  (window as unknown as { entorno: unknown }).entorno = { sistema: { copiar } };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({ render: () => h(NMessageProvider, null, () => h(componente)) });
  app.mount(el);
  montados.push({ app, el });
  await nextTick();
  return { el, copiar };
}

async function escribir(el: HTMLElement, id: string, valor: string): Promise<void> {
  const entrada = el.querySelector<HTMLInputElement | HTMLTextAreaElement>(`#${id}`)!;
  entrada.value = valor;
  entrada.dispatchEvent(new Event('input', { bubbles: true }));
  await nextTick();
  await nextTick();
}

const porId = (el: HTMLElement, id: string): HTMLElement | null =>
  el.querySelector(`[data-testid="${id}"]`);
const valorDe = (el: HTMLElement, id: string): string =>
  el.querySelector<HTMLTextAreaElement>(`#${id}`)!.value;
async function pulsar(el: HTMLElement, id: string): Promise<void> {
  porId(el, id)!.click();
  await nextTick();
  await nextTick();
}

describe('Texto · Formato (DOM)', () => {
  it('vacío: ofrece un ejemplo, cuenta cero y no hay nada que copiar', async () => {
    const { el } = await montar(TextoFormato);
    expect(porId(el, 'texto-probar')).not.toBeNull();
    expect(porId(el, 'texto-copiar')).toBeNull();
    expect(porId(el, 'texto-caracteres')!.textContent).toBe('0');
    expect(el.querySelector('label[for="texto-entrada"]')!.textContent).toBe('Texto');
    expect(el.querySelector('label[for="texto-salida"]')!.textContent).toBe('Resultado');
  });

  it('el ejemplo se convierte y se cuenta; copiar entrega el resultado', async () => {
    const { el, copiar } = await montar(TextoFormato);
    await pulsar(el, 'texto-probar');
    expect(valorDe(el, 'texto-entrada')).toBe('El nombre del usuario');
    expect(valorDe(el, 'texto-salida')).toBe('el_nombre_del_usuario');
    expect(porId(el, 'texto-probar')).toBeNull();
    expect(porId(el, 'texto-caracteres')!.textContent).toBe('21');
    expect(porId(el, 'texto-sinEspacios')!.textContent).toBe('18');
    expect(porId(el, 'texto-palabras')!.textContent).toBe('4');
    expect(porId(el, 'texto-lineas')!.textContent).toBe('1');
    expect(porId(el, 'texto-bytes')!.textContent).toBe('21');
    await pulsar(el, 'texto-copiar');
    expect(copiar).toHaveBeenCalledWith('el_nombre_del_usuario');
  });

  it('un texto de más de 1 MB no se procesa y se dice', async () => {
    const { el } = await montar(TextoFormato);
    await escribir(el, 'texto-entrada', 'a'.repeat(1_000_001));
    expect(porId(el, 'texto-error')!.getAttribute('role')).toBe('alert');
    expect(valorDe(el, 'texto-salida')).toBe('');
    expect(porId(el, 'texto-copiar')).toBeNull();
  });

  it('cambia de idioma', async () => {
    cambiarIdioma('en');
    const { el } = await montar(TextoFormato);
    expect(el.querySelector('label[for="texto-salida"]')!.textContent).toBe('Result');
    await pulsar(el, 'texto-probar');
    expect(valorDe(el, 'texto-salida')).toBe('the_name_of_the_user');
  });
});

describe('Texto · Líneas (DOM)', () => {
  it('el ejemplo sale ordenado, sin repetidas ni vacías, y dice cuántas quitó', async () => {
    const { el, copiar } = await montar(TextoLineas);
    expect(porId(el, 'lineas-copiar')).toBeNull();
    await pulsar(el, 'lineas-probar');
    expect(valorDe(el, 'lineas-salida')).toBe('alpha\nbeta\nitem 2\nitem 10');
    const contador = porId(el, 'lineas-contador')!.textContent!.replace(/\s+/g, ' ').trim();
    expect(contador).toBe('4 líneas · Repetidas quitadas: 2 · Vacías quitadas: 1');
    await pulsar(el, 'lineas-copiar');
    expect(copiar).toHaveBeenCalledWith('alpha\nbeta\nitem 2\nitem 10');
  });

  it('las casillas se pueden apagar', async () => {
    const { el } = await montar(TextoLineas);
    await escribir(el, 'lineas-entrada', 'b\na\nb');
    expect(valorDe(el, 'lineas-salida')).toBe('a\nb');
    await pulsar(el, 'lineas-quitarDuplicados');
    expect(valorDe(el, 'lineas-salida')).toBe('a\nb\nb');
  });
});

describe('Texto · HTML (DOM)', () => {
  it('codifica el ejemplo y lo copia', async () => {
    const { el, copiar } = await montar(EntidadesHtml);
    await pulsar(el, 'html-probar');
    const salida = '&lt;a href=&quot;page.html?a=1&amp;b=2&quot;&gt;Tom &amp; Jerry&lt;/a&gt;';
    expect(valorDe(el, 'html-salida')).toBe(salida);
    await pulsar(el, 'html-copiar');
    expect(copiar).toHaveBeenCalledWith(salida);
  });

  it('con la casilla, también pasa a números lo que no es ASCII', async () => {
    const { el } = await montar(EntidadesHtml);
    await escribir(el, 'html-entrada', 'año');
    expect(valorDe(el, 'html-salida')).toBe('año');
    await pulsar(el, 'html-todo');
    expect(valorDe(el, 'html-salida')).toBe('a&#241;o');
  });

  it('el resultado es texto: nunca se pinta como HTML', async () => {
    const { el } = await montar(EntidadesHtml);
    await escribir(el, 'html-entrada', '<img src=x onerror=alert(1)>');
    expect(el.querySelector('img')).toBeNull();
  });
});

describe('Texto · Bases (DOM)', () => {
  it('vacío: ofrece un ejemplo y no muestra resultado ni error', async () => {
    const { el } = await montar(BasesNumericas);
    expect(porId(el, 'bases-probar')).not.toBeNull();
    expect(porId(el, 'bases-resultado')).toBeNull();
    expect(porId(el, 'bases-error')).toBeNull();
    expect(el.querySelector('label[for="bases-numero"]')!.textContent).toBe('Número');
  });

  it('255 en las cuatro bases, con el binario agrupado y copiar sin espacios', async () => {
    const { el, copiar } = await montar(BasesNumericas);
    await pulsar(el, 'bases-probar');
    expect(porId(el, 'bases-10')!.textContent).toBe('255');
    expect(porId(el, 'bases-16')!.textContent).toBe('FF');
    expect(porId(el, 'bases-2')!.textContent).toBe('1111 1111');
    expect(porId(el, 'bases-8')!.textContent).toBe('377');
    expect(porId(el, 'bases-notas')!.textContent).toBe('Ocupa 8 bits.');
    const boton = porId(el, 'bases-copiar-2')!;
    expect(boton.getAttribute('aria-label')).toBe('Copiar 11111111');
    boton.click();
    await nextTick();
    expect(copiar).toHaveBeenCalledWith('11111111');
  });

  it('un prefijo manda sobre la base elegida y se avisa', async () => {
    const { el } = await montar(BasesNumericas);
    await escribir(el, 'bases-numero', '0xff');
    expect(porId(el, 'bases-10')!.textContent).toBe('255');
    expect(porId(el, 'bases-notas')!.textContent).toBe(
      'Se leyó como hexadecimal por su prefijo. Ocupa 8 bits.',
    );
  });

  it('dice qué está mal y no deja un resultado viejo a la vista', async () => {
    const { el } = await montar(BasesNumericas);
    await escribir(el, 'bases-numero', '12');
    expect(porId(el, 'bases-resultado')).not.toBeNull();
    await escribir(el, 'bases-numero', '12z');
    expect(porId(el, 'bases-error')!.textContent).toBe(
      'Hay caracteres que no son dígitos válidos en decimal.',
    );
    expect(porId(el, 'bases-error')!.getAttribute('role')).toBe('alert');
    expect(porId(el, 'bases-resultado')).toBeNull();
  });
});
