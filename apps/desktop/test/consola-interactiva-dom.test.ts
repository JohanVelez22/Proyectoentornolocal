// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { NConfigProvider, NMessageProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import ConsolaPrueba from '../src/renderer/componentes/herramientas/crearScripts/ConsolaPrueba.vue';
import { cambiarIdioma } from '../src/renderer/i18n';

/**
 * La consola de prueba en modo interactivo: se detiene en cada punto que pide un dato
 * (`set /p`, `read`, `Read-Host`, `pause`) y, con el dato escrito, sigue la simulación.
 * Nunca ejecuta nada: es el mismo simulador puro del núcleo.
 */
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  cambiarIdioma('es');
});

async function asentar(): Promise<void> {
  for (let i = 0; i < 6; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 300));
  for (let i = 0; i < 6; i++) await nextTick();
}

async function montar(contenido: string, tipo: 'bat' | 'ps1' | 'command') {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NConfigProvider, null, {
        default: () =>
          h(NMessageProvider, null, {
            default: () =>
              h(ConsolaPrueba, {
                contenido,
                tipo,
                sistema: tipo === 'command' ? 'linux' : 'windows',
                nombre: `prueba.${tipo}`,
              }),
          }),
      }),
  });
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
  await asentar();
  return el;
}

const porId = (el: HTMLElement, id: string) =>
  el.querySelector<HTMLElement>(`[data-testid="${id}"]`);

describe('consola de prueba: modo interactivo', () => {
  it('cmd: se detiene en set /p y, con el dato, sigue y sustituye la variable', async () => {
    const el = await montar('@echo off\nset /p NOMBRE=Nombre: \necho Hola %NOMBRE%\n', 'bat');
    // Se detiene: aparece el área de espera y aún no muestra el saludo.
    const espera = porId(el, 'scripts-consola-espera');
    expect(espera).not.toBeNull();
    expect(el.textContent).not.toContain('Hola ');

    // Escribe el dato y responde.
    const input = el.querySelector<HTMLInputElement>('#scripts-consola-dato');
    expect(input).not.toBeNull();
    input!.value = 'Ada';
    input!.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();
    porId(el, 'scripts-consola-responder')!.click();
    await asentar();

    // Ahora sí: sigue la simulación con el valor escrito.
    expect(el.textContent).toContain('Hola Ada');
    expect(porId(el, 'scripts-consola-espera')).toBeNull();
  });

  it('pause se detiene y «Continuar» lo reanuda', async () => {
    const el = await montar('@echo off\necho Antes\npause\necho Despues\n', 'bat');
    expect(porId(el, 'scripts-consola-espera')?.dataset.clase).toBe('pausa');
    expect(el.textContent).toContain('Antes');
    expect(el.textContent).not.toContain('Despues');

    porId(el, 'scripts-consola-continuar')!.click();
    await asentar();
    expect(el.textContent).toContain('Despues');
  });

  it('al apagar el modo interactivo, no se detiene en la lectura', async () => {
    const el = await montar('@echo off\nset /p X=Dame: \necho fin\n', 'bat');
    expect(porId(el, 'scripts-consola-espera')).not.toBeNull();

    // El interruptor apaga el modo interactivo: una sola pasada, sin detenerse.
    const sw = porId(el, 'scripts-consola-interactivo');
    (sw!.querySelector<HTMLElement>('.n-switch') ?? sw!).click();
    await asentar();
    expect(porId(el, 'scripts-consola-espera')).toBeNull();
    expect(el.textContent).toContain('fin');
  });
});
