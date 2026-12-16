// @vitest-environment happy-dom
import { NMessageProvider } from 'naive-ui';
import { createApp, h, nextTick, type App, type Component } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import DatosPrueba from '../src/renderer/componentes/herramientas/DatosPrueba.vue';
import HtaccessNginx from '../src/renderer/componentes/herramientas/HtaccessNginx.vue';
import SqlFormato from '../src/renderer/componentes/herramientas/SqlFormato.vue';
import { textosHtaccess } from '../src/renderer/i18n/p8/htaccess';

// P8: SQL (dar formato y datos de prueba) y .htaccess → Nginx, con una API simulada (solo copiar).
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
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
async function escribir(entrada: HTMLInputElement | HTMLTextAreaElement, valor: string) {
  entrada.value = valor;
  entrada.dispatchEvent(new Event('input', { bubbles: true }));
  await nextTick();
  await nextTick();
}
const porId = (el: HTMLElement, id: string) =>
  el.querySelector<HTMLElement>(`[data-testid="${id}"]`);
async function pulsar(el: HTMLElement, id: string) {
  porId(el, id)!.click();
  await nextTick();
  await nextTick();
}
const valorDe = (el: HTMLElement, id: string) =>
  el.querySelector<HTMLTextAreaElement>(`#${id}`)!.value;

describe('SQL · Dar formato (DOM)', () => {
  it('el ejemplo se ordena y se copia', async () => {
    const { el, copiar } = await montar(SqlFormato);
    expect(porId(el, 'sql-copiar')).toBeNull();
    await pulsar(el, 'sql-probar');
    const salida = valorDe(el, 'sql-salida');
    expect(salida).toContain('\nFROM');
    expect(salida).toContain('GROUP BY');
    await pulsar(el, 'sql-copiar');
    expect(copiar).toHaveBeenCalledWith(salida);
  });
});

describe('SQL · Datos de prueba (DOM)', () => {
  it('sale un INSERT de ejemplo, «Otros datos» lo cambia y se puede quitar todo', async () => {
    const { el } = await montar(DatosPrueba);
    const uno = valorDe(el, 'datos-salida');
    expect(uno).toMatch(/^INSERT INTO clientes \(id, nombre,/);
    await pulsar(el, 'datos-otros');
    expect(valorDe(el, 'datos-salida')).not.toBe(uno);
    await pulsar(el, 'datos-anadir');
    expect(valorDe(el, 'datos-salida')).toContain('columna_8');
    while (porId(el, 'datos-quitar')) await pulsar(el, 'datos-quitar');
    expect(porId(el, 'datos-error')!.textContent).toBe('Añada al menos una columna.');
    expect(porId(el, 'datos-copiar')).toBeNull();
  });

  it('un nombre malo se explica y no deja copiar', async () => {
    const { el } = await montar(DatosPrueba);
    const nombre = porId(el, 'datos-columna')!.querySelector('input')!;
    await escribir(nombre, 'mi columna');
    expect(porId(el, 'datos-error')!.textContent).toContain('«mi columna»');
    await escribir(nombre, '');
    expect(porId(el, 'datos-error')!.textContent).toBe('Hay una columna sin nombre.');
    await escribir(nombre, 'correo');
    expect(porId(el, 'datos-error')!.textContent).toContain('repetida');
  });
});

describe('.htaccess → Nginx (DOM)', () => {
  it('el ejemplo se convierte y lo pendiente lleva línea y motivo', async () => {
    const { el, copiar } = await montar(HtaccessNginx);
    expect(porId(el, 'htaccess-resumen')).toBeNull();
    await pulsar(el, 'htaccess-probar');
    const salida = valorDe(el, 'htaccess-salida');
    expect(salida).toContain('return 301 https://$host$request_uri;');
    expect(salida).toContain('try_files');
    expect(porId(el, 'htaccess-resumen')!.textContent).toContain('Por revisar: 1.');
    expect(porId(el, 'htaccess-pendientes')!.textContent).toContain('Línea 18:');
    expect(porId(el, 'htaccess-pendientes')!.textContent).toContain('php.ini');
    await pulsar(el, 'htaccess-copiar');
    expect(copiar).toHaveBeenCalledWith(salida);
  });

  it('los 16 idiomas tienen las mismas claves', () => {
    const claves = (o: object): string[] =>
      Object.entries(o).flatMap(([k, v]) =>
        typeof v === 'object' ? claves(v as object).map((x) => `${k}.${x}`) : [k],
      );
    const base = claves(textosHtaccess.es);
    expect(Object.keys(textosHtaccess)).toHaveLength(16);
    for (const t of Object.values(textosHtaccess)) expect(claves(t)).toEqual(base);
  });
});
