// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App, type Component } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import AparienciaTerminal from '../src/renderer/componentes/herramientas/AparienciaTerminal.vue';
import SelectorFuentes from '../src/renderer/componentes/herramientas/SelectorFuentes.vue';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Personalizar terminal (ronda usuario): orden fuente → tema → apariencia, todas las Nerd Fonts con
 * búsqueda y el efecto acrílico de Windows Terminal con vista previa. Con el puente simulado.
 */
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
});

const esperar = async (): Promise<void> => {
  for (let i = 0; i < 5; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 0));
};

async function montar(c: Component, herramientas: Record<string, unknown>): Promise<HTMLElement> {
  (window as unknown as { entorno: unknown }).entorno = {
    herramientas,
    sistema: { copiar: vi.fn(), abrirUrl: vi.fn() },
    on: () => () => undefined,
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(c))),
      ),
  });
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  return el;
}

const VISTA = {
  ruta: 'C:\\x\\settings.json',
  existe: true,
  antes: '{}',
  despues: '{}',
  huellaBase: 'a'.repeat(64),
  huella: 'b'.repeat(64),
  cambia: true,
  diff: [],
};

describe('Apariencia de Windows Terminal', () => {
  it('sin Windows Terminal lo explica y no ofrece escribir', async () => {
    const el = await montar(AparienciaTerminal, {
      aparienciaTerminalEstado: vi.fn(async () => [
        {
          id: 'wt',
          nombre: 'Windows Terminal',
          ruta: 'x',
          estado: 'sin-archivo',
          acrilico: null,
          opacidad: null,
          copias: 0,
        },
        {
          id: 'wtPreview',
          nombre: 'Windows Terminal Preview',
          ruta: 'y',
          estado: 'sin-archivo',
          acrilico: null,
          opacidad: null,
          copias: 0,
        },
      ]),
    });
    expect(el.querySelector('[data-testid="apariencia-sin-wt"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="apariencia-usar-wt"]')).toBeNull();
  });

  it('primero la vista previa; escribe solo con confirmado === true y las opciones elegidas', async () => {
    const herramientas = {
      aparienciaTerminalEstado: vi.fn(async () => [
        {
          id: 'wt',
          nombre: 'Windows Terminal',
          ruta: 'x',
          estado: 'listo',
          acrilico: false,
          opacidad: 90,
          copias: 0,
        },
      ]),
      aparienciaTerminalVista: vi.fn(async () => ({ ...VISTA, id: 'wt' })),
      aparienciaTerminalAplicar: vi.fn(async () => ({
        respaldo: 'settings.json.2026',
        cambiado: true,
      })),
    };
    const el = await montar(AparienciaTerminal, herramientas);
    expect(el.querySelector('[data-testid="apariencia-muestra"]')).not.toBeNull();
    (el.querySelector('[data-testid="apariencia-usar-wt"]') as HTMLButtonElement).click();
    await esperar();
    expect(herramientas.aparienciaTerminalVista).toHaveBeenCalledWith('wt', {
      acrilico: false,
      opacidad: 90,
    });
    expect(herramientas.aparienciaTerminalAplicar).not.toHaveBeenCalled();
    (el.querySelector('[data-testid="apariencia-escribir"]') as HTMLButtonElement).click();
    await esperar();
    expect(herramientas.aparienciaTerminalAplicar).toHaveBeenCalledWith(
      'wt',
      { acrilico: false, opacidad: 90 },
      VISTA.huellaBase,
      VISTA.huella,
      true,
    );
    expect(el.querySelector('[data-testid="apariencia-resultado"]')).not.toBeNull();
  });
});

describe('Selector de Nerd Fonts', () => {
  const fuente = (id: string, nombre: string, instalada: 'no' | 'usuario') => ({
    id,
    nombre,
    familia: `${id} Nerd Font`,
    bytes: 12_000_000,
    instalada,
    archivos: instalada === 'no' ? 0 : 4,
  });

  it('busca por nombre, filtra las instaladas y muestra el peso de cada una', async () => {
    const el = await montar(SelectorFuentes, {
      fuentesNerdEstado: vi.fn(async () => ({
        version: '3.5.1',
        fuentes: [
          fuente('Hack', 'Hack', 'usuario'),
          fuente('FiraCode', 'Fira Code', 'no'),
          fuente('ZedMono', 'Zed Mono', 'no'),
        ],
      })),
    });
    const filas = (): string[] =>
      [...el.querySelectorAll('[data-fuente]')].map((x) => x.getAttribute('data-fuente')!);
    expect(filas()).toEqual(['Hack', 'FiraCode', 'ZedMono']);
    expect(el.textContent).toContain('MB');
    const input = el.querySelector<HTMLInputElement>('[data-testid="fuentes-buscar"] input')!;
    input.value = 'zed';
    input.dispatchEvent(new Event('input'));
    await esperar();
    expect(filas()).toEqual(['ZedMono']);
    input.value = 'nada-así';
    input.dispatchEvent(new Event('input'));
    await esperar();
    expect(el.querySelector('[data-testid="fuentes-sin-resultados"]')).not.toBeNull();
  });
});

describe('Quitar una Nerd Font sin nombres comprobados', () => {
  it('el diálogo avisa de que también se quitan sus variantes Mono y Propo', async () => {
    const el = await montar(SelectorFuentes, {
      fuentesNerdEstado: vi.fn(async () => ({
        version: '3.5.1',
        fuentes: [
          {
            id: 'Monaspace',
            nombre: 'Monaspace',
            familia: 'Monaspice Nerd Font',
            bytes: 1,
            instalada: 'usuario',
            archivos: 4,
            verificada: false,
          },
          {
            id: 'Hack',
            nombre: 'Hack',
            familia: 'Hack Nerd Font',
            bytes: 1,
            instalada: 'usuario',
            archivos: 4,
            verificada: true,
          },
        ],
      })),
    });
    (el.querySelector('[data-testid="quitar-Hack"]') as HTMLButtonElement).click();
    await esperar();
    expect(document.body.textContent).not.toContain('Mono y Propo');
    (document.querySelector('.n-dialog .n-base-close') as HTMLElement | null)?.click();
    await esperar();
    (el.querySelector('[data-testid="quitar-Monaspace"]') as HTMLButtonElement).click();
    await esperar();
    expect(document.body.textContent).toContain('Mono y Propo');
  });
});

describe('Personalizar terminal: orden de los pasos', () => {
  it('1) fuente, 2) tema de Oh My Posh, 3) apariencia', () => {
    const v = readFileSync(
      join(__dirname, '..', 'src', 'renderer', 'componentes', 'herramientas', 'OhMyPosh.vue'),
      'utf8',
    );
    const i = (s: string): number => v.indexOf(s);
    expect(i('data-paso-omp="fuente"')).toBeGreaterThan(0);
    expect(i('data-paso-omp="fuente"')).toBeLessThan(i('<SelectorFuentes'));
    expect(i('<SelectorFuentes')).toBeLessThan(i('data-paso-omp="tema"'));
    expect(i('data-paso-omp="tema"')).toBeLessThan(i('<TemasOhMyPosh'));
    expect(i('<TemasOhMyPosh')).toBeLessThan(i('data-paso-omp="apariencia"'));
    expect(i('data-paso-omp="apariencia"')).toBeLessThan(i('<AparienciaTerminal'));
  });
});
