// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createPinia } from 'pinia';
import { createApp, h, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import FilaInstalar from '../src/renderer/componentes/FilaInstalar.vue';
import { diccionarios, textos } from '../src/renderer/i18n';

/**
 * Ronda final de QA (ronda usuario): el desplegable de Servicios › Instalar avisa cuando la lista
 * de versiones es la guardada (sin conexión, M9), y los arreglos de orden y alineación que se
 * comprueban mejor en el código (Uso del disco, Voz a texto, Contenedores, texto tenue).
 */
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.innerHTML = '';
});

const esperar = async (): Promise<void> => {
  for (let i = 0; i < 6; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 0));
};

async function montarFila(origen: 'vivo' | 'cache' | 'fija', horas = 3): Promise<HTMLElement> {
  const listarVersiones = vi.fn(async () => ({
    versiones: [
      {
        servicio: 'nginx',
        version: '1.30.6',
        rama: '1.30',
        url: 'https://nginx.org/x.zip',
        huella: { algoritmo: 'sha256', valor: 'a'.repeat(64) },
      },
    ],
    origen,
    fecha: origen === 'fija' ? null : new Date(Date.now() - horas * 3_600_000).toISOString(),
  }));
  (window as unknown as { entorno: unknown }).entorno = {
    instalador: { listarVersiones, instalados: vi.fn(async () => []) },
    on: () => () => undefined,
  };
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/:p(.*)*', component: { render: () => null } }],
  });
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () =>
          h(NDialogProvider, null, () => h(FilaInstalar, { servicio: 'nginx' })),
        ),
      ),
  });
  app.use(createPinia());
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  (el.querySelector('.n-base-selection') as HTMLElement).click();
  await esperar();
  expect(listarVersiones).toHaveBeenCalled();
  await esperar();
  return el;
}

describe('Servicios › Instalar: la lista de versiones sin conexión (M9)', () => {
  it('con la caché lo dice en la cabecera del menú, con sus horas', async () => {
    await montarFila('cache', 3);
    const aviso = document.body.querySelector('[data-testid="instalar-sin-conexion"]');
    expect(aviso?.textContent?.trim()).toBe(textos.instalar.catalogoCache(3));
  });

  it('con la lista incluida en la app también avisa', async () => {
    await montarFila('fija');
    const aviso = document.body.querySelector('[data-testid="instalar-sin-conexion"]');
    expect(aviso?.textContent?.trim()).toBe(textos.instalar.catalogoFijo);
  });

  it('en línea no muestra ningún aviso', async () => {
    await montarFila('vivo');
    expect(document.body.querySelector('[data-testid="instalar-sin-conexion"]')).toBeNull();
  });

  it('los 16 idiomas tienen los dos textos', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      expect(typeof d.instalar.catalogoCache, id).toBe('function');
      expect(d.instalar.catalogoCache(0), id).not.toBe(d.instalar.catalogoCache(5));
      expect(d.instalar.catalogoFijo, id).toBeTruthy();
      expect(d.contenedores.errorDetectar, id).toBeTruthy();
    }
  });
});

const RENDERER = join(__dirname, '..', 'src', 'renderer');
const fuente = (...p: string[]): string => readFileSync(join(RENDERER, ...p), 'utf8');

describe('Ronda final: orden y alineación', () => {
  it('Uso del disco: la ruta analizada y el espacio libre van en la misma fila', () => {
    const s = fuente('componentes', 'herramientas', 'UsoDisco.vue');
    const fila = s.slice(s.indexOf('class="raiz-fila"'), s.indexOf('data-testid="disco-resumen"'));
    expect(fila).toContain('analisis.raiz');
    expect(fila).toContain('t.espacioUnidad(');
    expect(s).toMatch(/\.raiz-fila\s*\{[^}]*display:\s*flex/);
  });

  it('Voz a texto: lo que hay que instalar va primero mientras falte', () => {
    const s = fuente('componentes', 'herramientas', 'VozATexto.vue');
    expect(s).toContain(':class="{ primero: !listoParaUsar }"');
    expect(s).toMatch(/\.preparar\.primero\s*\{[^}]*order:\s*-1/);
    expect(s).toMatch(/\.intro\s*\{[^}]*order:\s*-2/);
  });

  it('Contenedores: si la detección falla se explica y se puede reintentar', () => {
    const s = fuente('vistas', 'Contenedores.vue');
    expect(s).toContain('data-testid="contenedores-error-detectar"');
    expect(s).toContain('t.errorDetectar');
  });

  it('el texto tenue de las herramientas usa color, no opacidad (enlaces dentro con AA)', () => {
    const s = fuente('vistas', 'Herramientas.vue');
    const regla = /\.herr-tenue\s*\{([^}]*)\}/.exec(s)?.[1] ?? '';
    expect(regla).toContain('var(--wc-texto-secundario)');
    expect(regla).not.toContain('opacity');
  });

  it('el botón de plegar el buscador mide lo mismo que el buscador', () => {
    const s = fuente('componentes', 'Marco.vue');
    const plegar = /\.buscador-plegar\s*\{([^}]*)\}/.exec(s)?.[1] ?? '';
    const buscador = /\.buscador\s*\{([^}]*)\}/.exec(s)?.[1] ?? '';
    const alto = (r: string): string | undefined => /height:\s*(\d+px)/.exec(r)?.[1];
    expect(alto(plegar)).toBe(alto(buscador));
  });
});
