// @vitest-environment happy-dom
import { NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createPinia } from 'pinia';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { es } from '../src/renderer/i18n/es';

// PNG de 1×1: lo que entregaría la librería del QR (aquí no hay lienzo para dibujarlo).
const PNG =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
vi.mock('qrcode', () => ({ default: { toDataURL: async () => PNG } }));

import Qr from '../src/renderer/componentes/herramientas/Qr.vue';
import QrWifi from '../src/renderer/componentes/herramientas/QrWifi.vue';

// El QR se guarda con «Guardar como» y solo se dice «guardado» cuando el archivo existe: con la
// descarga del navegador el aviso salía aunque se cancelara el diálogo.
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});

async function montar(componente: typeof Qr, destino: string | null) {
  const guardarArchivo = vi.fn(async () => destino);
  const guardarImagen = vi.fn(async (archivo: string, datos: Uint8Array) => ({
    archivo,
    bytes: datos.byteLength,
  }));
  (window as unknown as { entorno: unknown }).entorno = {
    sistema: { guardarArchivo },
    herramientas: { guardarImagen },
    tuneles: { estados: async () => [] },
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () => h(NMessageProvider, null, () => h(componente))),
  });
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
  await nextTick();
  return { el, guardarArchivo, guardarImagen };
}

async function escribir(campo: HTMLInputElement | HTMLTextAreaElement, valor: string) {
  campo.value = valor;
  campo.dispatchEvent(new Event('input', { bubbles: true }));
  for (let i = 0; i < 5; i++) await nextTick();
}

async function pulsarDescargar(el: HTMLElement, etiqueta: string): Promise<void> {
  const b = [...el.querySelectorAll('button')].find((x) => x.textContent?.includes(etiqueta))!;
  b.click();
  for (let i = 0; i < 10; i++) await new Promise((r) => setTimeout(r, 0));
}

describe('QR: guardar el PNG', () => {
  it('guarda en el destino elegido los bytes del PNG y dice dónde quedó', async () => {
    const { el, guardarArchivo, guardarImagen } = await montar(Qr, 'C:\\salida\\qr.png');
    await escribir(el.querySelector('textarea')!, 'https://mi-sitio.test');
    await pulsarDescargar(el, es.herramientas.qr.descargar);
    expect(guardarArchivo).toHaveBeenCalledWith('qr.png', ['png']);
    const [destino, datos] = guardarImagen.mock.calls[0]!;
    expect(destino).toBe('C:\\salida\\qr.png');
    expect([...datos.subarray(0, 4)]).toEqual([0x89, 0x50, 0x4e, 0x47]);
    expect(document.body.textContent).toContain('C:\\salida\\qr.png');
  });

  it('si se cancela «Guardar como» no escribe nada ni anuncia un guardado', async () => {
    const { el, guardarImagen } = await montar(Qr, null);
    await escribir(el.querySelector('textarea')!, 'hola');
    await pulsarDescargar(el, es.herramientas.qr.descargar);
    expect(guardarImagen).not.toHaveBeenCalled();
    expect(document.querySelector('.n-message')).toBeNull();
  });

  it('el de Wi-Fi tampoco anuncia nada al cancelar', async () => {
    const { el, guardarArchivo, guardarImagen } = await montar(QrWifi, null);
    const campos = el.querySelectorAll('input');
    await escribir(campos[0]!, 'MiWiFi');
    await escribir(el.querySelector<HTMLInputElement>('input[type="password"]')!, 'clave-larga-1');
    await pulsarDescargar(el, es.herramientas.qrWifi.descargar);
    expect(guardarArchivo).toHaveBeenCalledWith('wifi-qr.png', ['png']);
    expect(guardarImagen).not.toHaveBeenCalled();
    expect(document.querySelector('.n-message')).toBeNull();
  });
});
