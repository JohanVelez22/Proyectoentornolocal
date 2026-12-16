// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { NDialogProvider, NMessageProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import LaboratorioGit from '../src/renderer/componentes/herramientas/LaboratorioGit.vue';
import { claveDescripcion, textoOrden } from '../src/renderer/utilidades/conflictoGuiado';
import { diccionarios } from '../src/renderer/i18n';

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

async function montar(): Promise<HTMLElement> {
  (window as unknown as { entorno: unknown }).entorno = {
    laboratorioGit: {
      estado: vi.fn(async () => ({
        disponible: true,
        version: '2.47.0',
        archivos: [{ id: 'notas.txt', contenido: '' }],
      })),
      ejecutar: vi.fn(async (o: Parameters<typeof textoOrden>[0]) => ({
        orden: textoOrden(o),
        codigo: 0,
        salida: '',
        truncada: false,
        grafo: '',
      })),
      escribirArchivo: vi.fn(async () => undefined),
      reiniciar: vi.fn(async () => ({ disponible: true, version: '2.47.0', archivos: [] })),
    },
    on: () => () => undefined,
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(LaboratorioGit))),
  });
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  return el;
}

describe('Laboratorio de Git: cada orden dice qué hace', () => {
  it('en la práctica libre, cada botón lleva su descripción entre paréntesis', async () => {
    const el = await montar();
    [...el.querySelectorAll<HTMLInputElement>('[data-testid="lab-modo"] input')]
      .find((i) => i.value === 'libre')!
      .click();
    await esperar();
    expect(el.querySelector('[data-testid="lab-status"]')!.textContent).toContain(
      'git status (muestra qué cambió)',
    );
    const botones = el.querySelectorAll('[data-testid^="lab-"] [data-testid="lab-desc"]');
    expect(botones.length).toBeGreaterThanOrEqual(25);
    for (const b of botones) expect(b.textContent).toMatch(/^ \(.{4,}\)$/);
  });

  it('en el ejercicio guiado, las órdenes del paso también', async () => {
    const el = await montar();
    expect(el.querySelector('[data-testid="lab-ordenes-paso"]')!.textContent).toContain(
      '$ git init (crea el repositorio)',
    );
  });

  it('claveDescripcion cubre cada variante de orden', () => {
    expect(claveDescripcion({ cmd: 'add', archivo: 'todo' })).toBe('addTodo');
    expect(claveDescripcion({ cmd: 'switch', nombre: 'x', crear: true })).toBe('switchC');
    expect(claveDescripcion({ cmd: 'merge', abortar: true })).toBe('mergeAbort');
    expect(claveDescripcion({ cmd: 'stash', accion: 'pop' })).toBe('stashPop');
    expect(claveDescripcion({ cmd: 'push', etiquetas: true })).toBe('pushTags');
    expect(claveDescripcion({ cmd: 'tag' })).toBe('tag');
  });

  it('las 29 descripciones existen en los 16 idiomas', () => {
    const ids = [
      'es',
      'en',
      'pt',
      'fr',
      'de',
      'it',
      'ru',
      'zh',
      'ja',
      'ko',
      'hi',
      'tr',
      'id',
      'pl',
      'nl',
      'uk',
    ] as const;
    for (const id of ids) {
      const d = diccionarios[id];
      const desc = d.guias.git.lab.descripciones as Record<string, string>;
      expect(Object.keys(desc), id).toHaveLength(29);
      for (const v of Object.values(desc)) expect(v.length, id).toBeGreaterThan(3);
    }
  });
});

describe('Simulador de Git: el diagrama usa los colores del tema', () => {
  it('el lienzo no fija un blanco ni depende de un único tema oscuro', () => {
    const vue = readFileSync(
      join(__dirname, '..', 'src', 'renderer', 'componentes', 'herramientas', 'SimuladorGit.vue'),
      'utf8',
    );
    expect(vue).not.toMatch(/--sim-fondo:\s*#fff/i);
    expect(vue).not.toContain("data-tema='oscuro'");
    expect(vue).toContain('--sim-fondo: var(--wc-superficie-hundida)');
    expect(vue).toContain('color: var(--wc-texto-principal)');
  });
});
