// @vitest-environment happy-dom
import { createPinia, setActivePinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ConvertirFormato from '../src/renderer/componentes/herramientas/imagenes/ConvertirFormato.vue';

/** «Convertir formato» en un DOM real (happy-dom no tiene canvas: no se ofrece AVIF). */

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

async function montar(origen: { nombre: string; tipo: string }, ruta: string | null) {
  setActivePinia(createPinia());
  const api = {
    sistema: {
      elegirCarpeta: vi.fn(async () => 'C:\\salida'),
      elegirArchivos: vi.fn(async () => ['C:\\fotos\\a.gif', 'C:\\fotos\\b.svg']),
    },
    herramientas: {
      leerImagen: vi.fn(async () => {
        throw new Error('sin imagen en la prueba');
      }),
      guardarImagenConvertida: vi.fn(),
    },
  };
  (window as unknown as { entorno: unknown }).entorno = api;
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () =>
          h(NDialogProvider, null, () =>
            h(ConvertirFormato, {
              origen: { ...origen, ancho: 4, alto: 4, bytes: new Uint8Array(10) },
              ruta,
            }),
          ),
        ),
      ),
  });
  app.mount(el);
  montados.push({ app, el });
  await vi.waitFor(() =>
    expect(el.querySelector('[data-testid="convertir-formato"]')).not.toBeNull(),
  );
  return { el, api };
}

const formatos = (el: HTMLElement): string[] =>
  [...el.querySelectorAll('[data-testid="convertir-formatos"] .n-radio-button')].map(
    (b) => b.textContent?.trim() ?? '',
  );
const boton = (el: HTMLElement, texto: string): HTMLButtonElement =>
  [...el.querySelectorAll('button')].find((b) =>
    b.textContent?.includes(texto),
  ) as HTMLButtonElement;
async function elegirFormato(el: HTMLElement, f: string): Promise<void> {
  const b = [...el.querySelectorAll('[data-testid="convertir-formatos"] .n-radio-button')].find(
    (x) => x.textContent?.trim() === f,
  ) as HTMLElement;
  b.querySelector('input')!.click();
  await nextTick();
}

describe('Convertir formato en un DOM real', () => {
  it('ofrece PNG, JPEG, WebP, GIF, BMP e ICO; AVIF solo si el canvas lo codifica', async () => {
    const { el } = await montar({ nombre: 'foto.png', tipo: 'png' }, 'C:\\fotos\\foto.png');
    await vi.waitFor(() =>
      expect(formatos(el)).toEqual(['PNG', 'JPEG', 'WebP', 'GIF', 'BMP', 'ICO']),
    );
    // Por defecto, desde PNG se propone WebP, con su aviso de calidad y el nombre de la copia.
    expect(el.textContent).toContain('foto.webp');
    expect(el.querySelector('[data-testid="convertir-avisos"]')!.textContent).toMatch(/pérdida/);
  });

  it('JPEG avisa de la transparencia y pide el color de fondo; BMP de 24 también', async () => {
    const { el } = await montar({ nombre: 'logo.png', tipo: 'png' }, 'C:\\x\\logo.png');
    await elegirFormato(el, 'JPEG');
    const avisos = el.querySelector('[data-testid="convertir-avisos"]')!.textContent!;
    expect(avisos).toMatch(/transparencia/);
    expect(el.textContent).toContain('Fondo para lo transparente');
    expect(el.textContent).toContain('logo.jpg');
    await elegirFormato(el, 'PNG');
    expect(el.querySelector('[data-testid="convertir-avisos"]')).toBeNull();
    await elegirFormato(el, 'BMP');
    expect(el.textContent).toContain('BMP de 32 bits');
  });

  it('GIF de origen avisa del primer fotograma; un lote con SVG pide el tamaño', async () => {
    const { el, api } = await montar({ nombre: 'anim.gif', tipo: 'gif' }, 'C:\\x\\anim.gif');
    expect(el.querySelector('[data-testid="convertir-avisos"]')!.textContent).toMatch(
      /primer fotograma/,
    );
    boton(el, 'Elegir varias imágenes').click();
    await vi.waitFor(() => expect(el.textContent).toContain('2 imágenes elegidas'));
    expect(api.sistema.elegirArchivos).toHaveBeenCalled();
    expect(el.textContent).toContain('Tamaño del SVG');
  });

  it('la carpeta de salida sale de un diálogo; un fallo no detiene el lote y se dice', async () => {
    const { el, api } = await montar({ nombre: 'foto.png', tipo: 'png' }, 'C:\\fotos\\foto.png');
    boton(el, 'En otra carpeta').click();
    await vi.waitFor(() => expect(el.textContent).toContain('C:\\salida'));
    expect(api.sistema.elegirCarpeta).toHaveBeenCalledTimes(1);
    (el.querySelector('[data-testid="convertir-boton"]') as HTMLButtonElement).click();
    await vi.waitFor(() => expect(el.textContent).toMatch(/foto\.png: /));
    expect(api.herramientas.leerImagen).toHaveBeenCalledWith('C:\\fotos\\foto.png');
    expect(api.herramientas.guardarImagenConvertida).not.toHaveBeenCalled();
  });
});
