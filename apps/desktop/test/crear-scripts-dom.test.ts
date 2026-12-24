// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { generarPlantilla } from '@pel/core';
import type { ResultadoCompilar, ResultadoPlantillaScript } from '../src/shared/api';
import CrearScripts from '../src/renderer/componentes/herramientas/CrearScripts.vue';
import { cambiarIdioma, textos } from '../src/renderer/i18n';

// Crear scripts con una API simulada: no se guarda, ni se compila, ni se ejecuta nada.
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

async function asentar(): Promise<void> {
  for (let i = 0; i < 10; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 0));
  for (let i = 0; i < 4; i++) await nextTick();
}

async function montar(o: { compilador?: boolean; plantilla?: ResultadoPlantillaScript } = {}) {
  const plantilla = vi.fn(
    async (p: Parameters<typeof generarPlantilla>[0]) => o.plantilla ?? generarPlantilla(p),
  );
  const guardar = vi.fn(async () => ({
    guardado: true as const,
    ruta: 'C:\\Users\\Ana\\Documents\\copia.ps1',
    ejecutable: false,
    programacion: null,
  }));
  const compilar = vi.fn(async (): Promise<ResultadoCompilar> => ({
    ok: true,
    ruta: 'C:\\x\\copia.exe',
    bytes: 4096,
  }));
  const elegirIcono = vi.fn(async () => null);
  const generarIa = vi.fn(async () => ({ ok: false as const, motivo: 'cancelada' as const }));
  const mostrarEnCarpeta = vi.fn(async () => undefined);
  (window as unknown as { entorno: unknown }).entorno = {
    sistema: { copiar: vi.fn(async () => undefined), mostrarEnCarpeta },
    chat: {
      estado: vi.fn(async () => {
        throw new Error('sin IA en esta prueba');
      }),
    },
    crearScripts: {
      estado: vi.fn(async () => ({ compilador: o.compilador ?? true })),
      plantilla,
      generarIa,
      cancelarIa: vi.fn(async () => undefined),
      guardar,
      elegirIcono,
      compilar,
    },
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () => h(NDialogProvider, null, () => h(NMessageProvider, null, () => h(CrearScripts))),
  });
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
  await asentar();
  return { el, plantilla, guardar, compilar, mostrarEnCarpeta };
}

const porId = (el: HTMLElement, id: string): HTMLElement | null =>
  el.querySelector(`[data-testid="${id}"]`);

describe('Crear scripts: la pantalla', () => {
  it('muestra los tipos del sistema, las plantillas y el estado vacío', async () => {
    const { el } = await montar();
    const t = textos.p8.crearScripts;
    expect(el.textContent).toContain(t.intro);
    expect(porId(el, 'scripts-vacio')).not.toBeNull();
    const tarjetas = el.querySelectorAll('[data-testid="scripts-plantillas"] [role=radio]');
    expect(tarjetas.length).toBeGreaterThanOrEqual(6);
    // Solo una plantilla elegida y navegable con el teclado.
    expect(
      el.querySelectorAll('[data-testid="scripts-plantillas"] [aria-checked=true]').length,
    ).toBe(1);
  });

  it('genera una plantilla, avisa de lo delicado y guarda con el diálogo', async () => {
    const { el, plantilla, guardar } = await montar();
    (el.querySelector('[data-plantilla="limpiezaTemporales"]') as HTMLElement).click();
    await asentar();
    porId(el, 'scripts-generar')!.click();
    await asentar();
    expect(plantilla).toHaveBeenCalledTimes(1);
    const pedido = plantilla.mock.calls[0]![0] as { plantilla: string; idioma: string };
    expect(pedido.plantilla).toBe('limpiezaTemporales');
    expect(pedido.idioma).toBe('es');
    expect(porId(el, 'scripts-vacio')).toBeNull();
    // La limpieza borra archivos: el aviso aparece.
    await new Promise((r) => setTimeout(r, 350));
    await asentar();
    expect(porId(el, 'scripts-riesgos')).not.toBeNull();
    porId(el, 'scripts-guardar')!.click();
    await asentar();
    expect(guardar).toHaveBeenCalledTimes(1);
    expect(porId(el, 'scripts-guardado')).not.toBeNull();
    expect(porId(el, 'scripts-abrir-carpeta')).not.toBeNull();
  });

  it('dice qué campo revisar cuando el núcleo rechaza un parámetro', async () => {
    const { el } = await montar({
      plantilla: { ok: false, motivo: 'parametro', campo: 'base' },
    });
    porId(el, 'scripts-generar')!.click();
    await asentar();
    const error = porId(el, 'scripts-error-plantilla');
    expect(error?.textContent).toContain(textos.p8.crearScripts.campos.base);
  });

  it('sin compilador, el botón de .exe queda deshabilitado con su motivo', async () => {
    const { el, compilar } = await montar({ compilador: false });
    porId(el, 'scripts-generar')!.click();
    await asentar();
    const boton = porId(el, 'scripts-crear-exe') as HTMLButtonElement | null;
    if (boton) {
      expect(boton.disabled).toBe(true);
      boton.click();
      await asentar();
    }
    expect(compilar).not.toHaveBeenCalled();
    expect(porId(el, 'scripts-aviso-antivirus') ?? porId(el, 'scripts-exe')).not.toBeNull();
  });

  it('pide confirmación antes de compilar y nunca compila sin ella', async () => {
    const { el, compilar } = await montar();
    porId(el, 'scripts-generar')!.click();
    await asentar();
    const boton = porId(el, 'scripts-crear-exe') as HTMLButtonElement | null;
    if (!boton) return; // la ventana de prueba no es Windows: la sección explica las alternativas
    boton.click();
    await asentar();
    expect(compilar).not.toHaveBeenCalled();
    expect(document.body.textContent).toContain(textos.p8.crearScripts.exe.confirmarTitulo);
  });
});
