// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createPinia, setActivePinia } from 'pinia';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Buscar from '../src/renderer/componentes/herramientas/Buscar.vue';
import { solicitudes } from '../src/renderer/composables/solicitudes';
import { textos } from '../src/renderer/i18n';

/**
 * P11a: en Buscar, una CARPETA encontrada no tenía ninguna acción («Abrir ubicación» no hacía nada
 * porque no existía la vía). Ahora cada resultado tiene su acción principal (archivo → editor,
 * carpeta → explorador) y un menú con el resto. La API es falsa: no se abre nada de verdad.
 */
const ta = textos.p11a.buscar;
const t = textos.herramientas.busqueda;

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  solicitudes.herramienta = null;
  solicitudes.comprimir = null;
  solicitudes.descomprimir = null;
});

type Oyente = (dato: unknown) => void;

async function montar(resumen: Record<string, unknown> = {}) {
  const oyentes = new Map<string, Oyente>();
  const buscar = {
    iniciar: vi.fn(async () => 'b1'),
    cancelar: vi.fn(async () => true),
    prepararEditor: vi.fn(async () => 'C:\\p\\src\\a.txt'),
    mostrarEnCarpeta: vi.fn(async () => undefined),
    copiarRuta: vi.fn(async () => undefined),
    abrirTerminal: vi.fn(async () => undefined),
    prepararArchivador: vi.fn(async () => ({ ruta: 'C:\\p\\datos', esCarpeta: true })),
  };
  (window as unknown as { entorno: unknown }).entorno = {
    buscar,
    sitios: { listar: vi.fn(async () => []) },
    sistema: { elegirCarpeta: vi.fn(async () => 'C:\\p'), elegirArchivo: vi.fn(async () => null) },
    on: (canal: string, fn: Oyente) => {
      oyentes.set(canal, fn);
      return () => oyentes.delete(canal);
    },
  };
  setActivePinia(createPinia());
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(Buscar))),
      ),
  });
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
  const esperar = async (): Promise<void> => {
    for (let i = 0; i < 6; i++) await nextTick();
    await new Promise((r) => setTimeout(r, 0));
    for (let i = 0; i < 4; i++) await nextTick();
  };
  await esperar();
  // Elegir carpeta, escribir y buscar.
  const botones = [...el.querySelectorAll('button')];
  botones.find((b) => b.textContent?.includes(t.elegirCarpeta))!.click();
  await esperar();
  const entrada = el.querySelector<HTMLInputElement>('input.n-input__input-el[maxlength="500"]')!;
  entrada.value = 'datos';
  entrada.dispatchEvent(new Event('input', { bubbles: true }));
  await esperar();
  [...el.querySelectorAll('button')].find((b) => b.textContent?.trim() === t.buscar)!.click();
  await esperar();
  oyentes.get('busqueda:resultado')!({
    id: 'b1',
    resultados: [
      {
        id: 1,
        tipo: 'nombre',
        archivo: 'C:\\p\\datos',
        esCarpeta: true,
        extracto: '',
        inicio: 0,
        largo: 0,
        antes: [],
        despues: [],
      },
      {
        id: 2,
        tipo: 'nombre',
        archivo: 'C:\\p\\src\\datos.txt',
        esCarpeta: false,
        extracto: '',
        inicio: 0,
        largo: 0,
        antes: [],
        despues: [],
      },
    ],
  });
  oyentes.get('busqueda:fin')!({
    id: 'b1',
    resumen: {
      coincidencias: 2,
      archivos: 2,
      examinados: 5,
      truncado: false,
      cancelado: false,
      ...resumen,
    },
    error: null,
  });
  await esperar();
  return { el, buscar, esperar };
}

describe('Buscar: acciones de cada resultado (P11a)', () => {
  it('la carpeta encontrada tiene «Abrir ubicación» y llama al proceso principal con sus números', async () => {
    const { el, buscar, esperar } = await montar();
    const filas = [...el.querySelectorAll<HTMLElement>('[data-resultado]')];
    expect(filas).toHaveLength(2);
    const boton = filas[0]!.querySelector<HTMLElement>('[data-testid="buscar-abrir-ubicacion"]');
    expect(boton, 'la carpeta no tiene botón').not.toBeNull();
    expect(boton!.textContent).toContain(ta.abrirUbicacion);
    boton!.click();
    await esperar();
    expect(buscar.mostrarEnCarpeta).toHaveBeenCalledWith('b1', 1);
    // El archivo conserva «Abrir en el editor» como acción principal.
    expect(filas[1]!.querySelector('[data-testid="buscar-abrir-ubicacion"]')).toBeNull();
    expect(filas[1]!.textContent).toContain(t.abrir);
    // Las dos filas tienen el menú con el resto de acciones.
    expect(el.querySelectorAll('[data-testid="buscar-mas-acciones"]')).toHaveLength(2);
  });

  it('doble clic y Enter sobre la carpeta también abren su ubicación (antes no hacían nada)', async () => {
    const { el, buscar, esperar } = await montar();
    const fila = el.querySelector<HTMLElement>('[data-resultado="1"]')!;
    fila.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    await esperar();
    expect(buscar.mostrarEnCarpeta).toHaveBeenCalledTimes(1);
    fila.click();
    await esperar();
    el.querySelector<HTMLElement>('[role="listbox"]')!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    await esperar();
    expect(buscar.mostrarEnCarpeta).toHaveBeenCalledTimes(2);
    expect(buscar.prepararEditor).not.toHaveBeenCalled();
  });

  it('el menú ofrece copiar la ruta, la terminal y Comprimir, que pasa la carpeta a esa herramienta', async () => {
    const { el, buscar, esperar } = await montar();
    el.querySelector<HTMLElement>('[data-testid="buscar-mas-acciones"]')!.click();
    await esperar();
    const opcion = (texto: string): HTMLElement =>
      [...document.body.querySelectorAll<HTMLElement>('.n-dropdown-option-body')].find((o) =>
        o.textContent?.includes(texto),
      )!;
    expect(opcion(ta.copiarRuta)).toBeTruthy();
    expect(opcion(ta.abrirTerminal)).toBeTruthy();
    opcion(ta.comprimir).click();
    await esperar();
    expect(buscar.prepararArchivador).toHaveBeenCalledWith('b1', 1);
    expect(solicitudes.comprimir).toEqual(['C:\\p\\datos']);
    expect(solicitudes.herramienta).toBe('comprimir');
  });
});
