// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ExtensionesIa from '../src/renderer/componentes/ExtensionesIa.vue';

/** Hooks y plugins: siempre se ve lo que va a correr antes de poder aprobarlo o instalarlo. */
const montados: App[] = [];
afterEach(() => {
  for (const a of montados.splice(0)) a.unmount();
  document.body.innerHTML = '';
});
const esperar = async (): Promise<void> => {
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 6; j++) await nextTick();
    await new Promise((r) => setTimeout(r, 0));
  }
};
const gancho = {
  id: 'g-1',
  nombre: 'avisar.js',
  evento: 'pregunta',
  archivo: 'C:\\x\\avisar.js',
  programa: 'node',
  args: [],
  complemento: null,
  permiso: 'pendiente',
  huella: 'a'.repeat(64),
  ultima: null,
};
const vacio = { encendidos: false, ganchos: [], complementos: [] };

async function montar(ia: Record<string, unknown>, sistema = {}): Promise<void> {
  (window as unknown as { entorno: unknown }).entorno = { on: () => () => undefined, ia, sistema };
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NDialogProvider, null, () =>
          h(NMessageProvider, null, () => h('div', [h(ExtensionesIa)])),
        ),
      ),
  });
  const el = document.createElement('div');
  document.body.appendChild(el);
  app.mount(el);
  montados.push(app);
  await esperar();
}
const pulsar = async (sel: string): Promise<void> => {
  document.querySelector<HTMLElement>(sel)!.click();
  await esperar();
};

describe('ExtensionesIa', () => {
  it('un hook se aprueba viendo su contenido, con esa huella', async () => {
    const estado = { ...vacio, ganchos: [gancho] };
    const ganchoAprobar = vi.fn(async () => ({
      ...vacio,
      ganchos: [{ ...gancho, permiso: 'aprobado' }],
    }));
    await montar({
      extensiones: async () => estado,
      ganchoContenido: async () => ({ huella: 'b'.repeat(64), texto: 'console.log("hola")' }),
      ganchoAprobar,
    });
    await pulsar('[data-hook-revisar]');
    expect(document.body.textContent).toContain('console.log("hola")');
    expect(document.body.textContent).toContain('C:\\x\\avisar.js');
    await pulsar('[data-hook-aprobar]');
    expect(ganchoAprobar).toHaveBeenCalledWith('g-1', 'b'.repeat(64), true);
    expect(document.querySelector('[data-hook="aprobado"]')).toBeTruthy();
    expect(document.querySelector('[data-hook-revisar]')).toBeNull();
  });

  it('un plugin se instala después de enseñar lo que trae', async () => {
    const complementoInstalar = vi.fn(async () => vacio);
    await montar(
      {
        extensiones: async () => vacio,
        complementoAbrir: vi.fn(async () => ({
          opciones: [],
          previa: {
            huella: 'c'.repeat(64),
            nombre: 'demo',
            version: '1',
            descripcion: 'Facturas',
            autor: '',
            bytes: 1,
            archivos: 1,
            habilidades: [{ nombre: 'facturas', descripcion: '' }],
            ganchos: [{ evento: 'pregunta', comando: 'node eco.mjs', sirve: true }],
            mcp: ['datos'],
          },
        })),
        complementoInstalar,
      },
      { elegirCarpeta: async () => 'C:\\p' },
    );
    await pulsar('[data-plugin-carpeta]');
    const previa = document.querySelector('[data-testid="plugin-previa"]')!.textContent!;
    for (const x of ['facturas', 'node eco.mjs', 'datos']) expect(previa).toContain(x);
    expect(complementoInstalar).not.toHaveBeenCalled();
    await pulsar('[data-plugin-instalar]');
    expect(complementoInstalar).toHaveBeenCalledWith('c'.repeat(64), true);
  });
});
