// @vitest-environment happy-dom
import { NMessageProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Cron from '../src/renderer/componentes/herramientas/Cron.vue';
import { cambiarIdioma } from '../src/renderer/i18n';

// P8: la pantalla de Cron con una API simulada (solo copiar).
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

async function montar() {
  const copiar = vi.fn(async () => undefined);
  (window as unknown as { entorno: unknown }).entorno = { sistema: { copiar } };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({ render: () => h(NMessageProvider, null, () => h(Cron)) });
  app.mount(el);
  montados.push({ app, el });
  await nextTick();
  return { el, copiar };
}

async function escribir(el: HTMLElement, valor: string): Promise<void> {
  const campo = el.querySelector<HTMLInputElement>('#cron-expresion')!;
  campo.value = valor;
  campo.dispatchEvent(new Event('input', { bubbles: true }));
  await nextTick();
  await nextTick();
}

const porId = (el: HTMLElement, id: string): HTMLElement | null =>
  el.querySelector(`[data-testid="${id}"]`);
const todos = (el: HTMLElement, id: string): HTMLElement[] => [
  ...el.querySelectorAll<HTMLElement>(`[data-testid="${id}"]`),
];

describe('Cron (DOM)', () => {
  it('vacío: explica qué escribir y ofrece ejemplos con su significado', async () => {
    const { el } = await montar();
    expect(porId(el, 'cron-vacio')?.textContent).toContain('cinco campos');
    expect(porId(el, 'cron-resumen')).toBeNull();
    expect(porId(el, 'cron-error')).toBeNull();
    const ejemplos = todos(el, 'cron-ejemplo');
    expect(ejemplos.length).toBeGreaterThanOrEqual(6);
    expect(ejemplos[1]!.textContent).toContain('*/5 * * * *');
    expect(ejemplos[1]!.textContent).toContain('Cada 5 minutos.');
  });

  it('un ejemplo llena la expresión y sale su explicación, las 5 ejecuciones y la línea de Laravel', async () => {
    const { el, copiar } = await montar();
    todos(el, 'cron-ejemplo')
      .find((b) => b.textContent?.includes('30 8 * * 1-5'))!
      .click();
    await nextTick();
    expect(el.querySelector<HTMLInputElement>('#cron-expresion')!.value).toBe('30 8 * * 1-5');
    expect(porId(el, 'cron-resumen')!.textContent).toBe(
      'Cada semana: lunes, martes, miércoles, jueves y viernes, a las 08:30.',
    );
    const campos = porId(el, 'cron-campos')!.textContent ?? '';
    expect(campos).toContain('Día de la semana');
    expect(campos).toContain('de lunes a viernes');
    expect(campos).toContain('cualquiera');
    const proximas = porId(el, 'cron-proximas')!;
    expect(proximas.querySelectorAll('li')).toHaveLength(5);
    // En 24 horas, como la expresión.
    expect(proximas.querySelector('li')!.textContent).toMatch(/08:30$/);
    // No hay método directo de Laravel para «de lunes a viernes a las 08:30»: solo cron().
    expect(todos(el, 'cron-laravel').map((x) => x.textContent)).toEqual([
      "Schedule::command('inspire')->cron('30 8 * * 1-5');",
    ]);
    porId(el, 'cron-copiar')!.click();
    await nextTick();
    expect(copiar).toHaveBeenCalledWith('30 8 * * 1-5');
  });

  it('con método directo de Laravel muestra las dos líneas y copia la elegida', async () => {
    const { el, copiar } = await montar();
    await escribir(el, '0 13 * * *');
    expect(porId(el, 'cron-resumen')!.textContent).toBe('Todos los días a las 13:00.');
    expect(todos(el, 'cron-laravel').map((x) => x.textContent)).toEqual([
      "Schedule::command('inspire')->dailyAt('13:00');",
      "Schedule::command('inspire')->cron('0 13 * * *');",
    ]);
    todos(el, 'cron-copiar-linea')[0]!.click();
    await nextTick();
    expect(copiar).toHaveBeenCalledWith("Schedule::command('inspire')->dailyAt('13:00');");
  });

  it('un error dice el campo y el motivo, queda unido al campo y no muestra resultados viejos', async () => {
    const { el } = await montar();
    await escribir(el, '0 13 * * *');
    await escribir(el, '61 13 * * *');
    const error = porId(el, 'cron-error')!;
    expect(error.textContent).toContain('Minuto: 61 está fuera de rango (va de 0 a 59).');
    expect(error.getAttribute('role')).toBe('alert');
    const campo = el.querySelector<HTMLInputElement>('#cron-expresion')!;
    expect(campo.getAttribute('aria-invalid')).toBe('true');
    expect(campo.getAttribute('aria-describedby')).toBe('cron-error');
    expect(porId(el, 'cron-resumen')).toBeNull();
    await escribir(el, '0 0 * * * *');
    expect(porId(el, 'cron-error')!.textContent).toContain('aquí hay 6');
    await escribir(el, '0 0 ? * MON');
    expect(porId(el, 'cron-error')!.textContent).toContain('Quartz');
    await escribir(el, '@nunca');
    expect(porId(el, 'cron-error')!.textContent).toContain('@daily');
  });

  it('una fecha que no existe se dice con claridad', async () => {
    const { el } = await montar();
    await escribir(el, '0 0 31 2 *');
    expect(porId(el, 'cron-nunca')!.textContent).toContain('no se ejecutará nunca');
    expect(porId(el, 'cron-proximas')).toBeNull();
  });

  it('día del mes y día de la semana juntos llevan su aviso', async () => {
    const { el } = await montar();
    await escribir(el, '0 0 13 * 5');
    expect(porId(el, 'cron-dias')!.textContent).toContain('cualquiera de los dos');
    await escribir(el, '0 0 13 * *');
    expect(porId(el, 'cron-dias')).toBeNull();
  });

  it('las opciones guiadas arman la expresión al tocarlas, no al abrir', async () => {
    const { el } = await montar();
    const campo = el.querySelector<HTMLInputElement>('#cron-expresion')!;
    expect(campo.value).toBe('');
    const hora = porId(el, 'cron-hora')!.querySelector('input')!;
    hora.value = '10';
    hora.dispatchEvent(new Event('input', { bubbles: true }));
    hora.dispatchEvent(new Event('change', { bubbles: true }));
    hora.dispatchEvent(new FocusEvent('blur'));
    await nextTick();
    await nextTick();
    expect(campo.value).toBe('0 10 * * *');
    expect(porId(el, 'cron-resumen')!.textContent).toBe('Todos los días a las 10:00.');
  });

  it('en inglés todo cambia de idioma, también los nombres de los días', async () => {
    cambiarIdioma('en');
    const { el } = await montar();
    await escribir(el, '0 8 * * 1');
    expect(porId(el, 'cron-resumen')!.textContent).toBe('Every week: Monday, at 08:00.');
    expect(porId(el, 'cron-campos')!.textContent).toContain('Day of week');
    await escribir(el, '* * * 13 *');
    expect(porId(el, 'cron-error')!.textContent).toBe(
      'Month: 13 is out of range (it goes from 1 to 12).',
    );
  });

  it('avisa cuando «cada N» no es lo que parece y cuando el día no existe en todos los meses', async () => {
    const { el } = await montar();
    await escribir(el, '*/45 * * * *');
    expect(todos(el, 'cron-nota').map((n) => n.textContent)).toEqual([
      'La cuenta vuelve a empezar en cada hora: se ejecuta en los minutos 0 y 45.',
    ]);
    await escribir(el, '0 */5 * * *');
    expect(todos(el, 'cron-nota').map((n) => n.textContent)).toEqual([
      'La cuenta vuelve a empezar cada día: se ejecuta a las 00:00, 05:00, 10:00, 15:00 y 20:00.',
    ]);
    await escribir(el, '0 9 31 * *');
    expect(todos(el, 'cron-nota').map((n) => n.textContent)).toEqual([
      'Los meses que no tienen día 31 se saltan: en ellos no se ejecuta.',
    ]);
    await escribir(el, '*/15 * * * *');
    expect(todos(el, 'cron-nota')).toEqual([]);
  });

  it('la nota sale también al armar la expresión con las opciones', async () => {
    const { el } = await montar();
    // Se elige «Un día de cada mes» como lo haría el desplegable: con su aviso de cambio.
    type Instancia = {
      type: { __name?: string };
      parent: Instancia | null;
      emit: (evento: string, valor: string) => void;
    };
    let instancia = (porId(el, 'cron-tipo') as unknown as { __vueParentComponent: Instancia })
      .__vueParentComponent as Instancia | null;
    while (instancia && instancia.type.__name !== 'Desplegable') instancia = instancia.parent;
    instancia!.emit('update:value', 'mensual');
    await nextTick();
    await nextTick();
    const dia = porId(el, 'cron-dia')!.querySelector('input')!;
    dia.value = '31';
    dia.dispatchEvent(new Event('input', { bubbles: true }));
    dia.dispatchEvent(new Event('change', { bubbles: true }));
    dia.dispatchEvent(new FocusEvent('blur'));
    await nextTick();
    await nextTick();
    expect(el.querySelector<HTMLInputElement>('#cron-expresion')!.value).toMatch(/ 31 \* \*$/);
    expect(porId(el, 'cron-nota')!.textContent).toContain('día 31');
  });

  it('las notas cambian de idioma', async () => {
    cambiarIdioma('en');
    const { el } = await montar();
    await escribir(el, '*/45 * * * *');
    expect(porId(el, 'cron-nota')!.textContent).toBe(
      'The count starts again every hour: it runs at minutes 0 and 45.',
    );
  });
});
