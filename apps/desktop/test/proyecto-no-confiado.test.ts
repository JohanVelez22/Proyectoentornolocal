// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createPinia } from 'pinia';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import NovedadesRemoto from '../src/renderer/componentes/NovedadesRemoto.vue';
import { diccionarios } from '../src/renderer/i18n';
import { es } from '../src/renderer/i18n/es';
import { p11cEs } from '../src/renderer/i18n/p11c/es';
import { traducirError } from '../src/renderer/utilidades/errores';

/**
 * M2: en un proyecto no confiado git trabaja sin hooks ni filtros y el vigilante no consulta su
 * remoto. Los paneles lo dicen con una línea y el botón «Confiar en este proyecto».
 */
const IDIOMAS = [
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
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});
const esperar = async (): Promise<void> => {
  for (let i = 0; i < 8; i++) {
    await nextTick();
    await new Promise((r) => setTimeout(r, 0));
  }
};
const fuente = (...p: string[]): string =>
  readFileSync(path.join(__dirname, '..', 'src', 'renderer', ...p), 'utf8');

async function montar(estado: string) {
  const repo = {
    id: 'tienda',
    nombre: 'Tienda',
    estado,
    commits: 0,
    rama: null,
    revisado: Date.UTC(2026, 11, 14, 10),
    entrantes: [],
  };
  const api = {
    remotos: {
      novedades: vi.fn(async () => ({ repo, github: { estado: 'no_github' } })),
      marcarLeidas: vi.fn(async () => undefined),
      abrirNovedad: vi.fn(async () => undefined),
    },
    proyectos: { confiar: vi.fn(async () => ({ sitio: { id: 'tienda' }, aplicar: {} })) },
    on: vi.fn(() => () => undefined),
  };
  (window as unknown as { entorno: unknown }).entorno = api;
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () =>
          h(NDialogProvider, null, () =>
            h(NovedadesRemoto, { sitio: { id: 'tienda', nombre: 'Tienda' } as never }),
          ),
        ),
      ),
  });
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  return { el, api };
}

describe('Novedades del remoto en un proyecto no confiado (M2)', () => {
  it('lo dice con una línea clara y ofrece «Confiar en este proyecto»', async () => {
    const { el, api } = await montar('no_confiado');
    const linea = el.querySelector<HTMLElement>('[data-testid="proyecto-no-confiado"]')!;
    expect(linea).not.toBeNull();
    expect(linea.textContent).toContain(p11cEs.ui.confianza.remotoApagado);
    const boton = linea.querySelector<HTMLElement>('[data-testid="confiar-proyecto"]')!;
    expect(boton.textContent).toContain('Confiar en este proyecto');
    // No se confunde con «al día» ni con un remoto que falla.
    expect(el.querySelector('.al-dia')).toBeNull();
    expect(el.querySelector('[data-testid="novedades-traer"]')).toBeNull();
    // Confiar pide confirmar: un clic solo no cambia nada.
    boton.click();
    await esperar();
    expect(api.proyectos.confiar).not.toHaveBeenCalled();
    expect(document.body.textContent).toContain(p11cEs.ui.confianza.texto);
    document.body.querySelector<HTMLElement>('[data-testid="confiar-aceptar"]')!.click();
    await esperar();
    expect(api.proyectos.confiar).toHaveBeenCalledWith('tienda');
    // Ya de confianza, se consulta el remoto.
    expect(api.remotos.novedades).toHaveBeenLastCalledWith('tienda', true);
  });

  it('en los demás estados la línea no aparece', async () => {
    const { el } = await montar('al_dia');
    expect(el.querySelector('[data-testid="proyecto-no-confiado"]')).toBeNull();
  });
});

describe('Panel de Git en un proyecto no confiado (M2)', () => {
  it('muestra la línea de hooks y filtros apagados con el botón de confiar', () => {
    const git = fuente('componentes', 'GitProyecto.vue');
    expect(git).toMatch(
      /<ConfiarProyecto\s+v-if="!sitio\.confiado"[\s\S]{0,160}:texto="textos\.p11c\.confianza\.gitApagado"/,
    );
    expect(p11cEs.ui.confianza.gitApagado).toMatch(/hooks y filtros/);
  });

  it('los textos están en los 16 idiomas y no se quedan en español', () => {
    for (const id of IDIOMAS) {
      const c = diccionarios[id as keyof typeof diccionarios].p11c.confianza;
      for (const k of [
        'gitApagado',
        'remotoApagado',
        'confiar',
        'titulo',
        'texto',
        'hecho',
      ] as const) {
        expect(c[k].length, `${id}.${k}`).toBeGreaterThan(3);
        if (id !== 'es') expect(c[k], `${id}.${k}`).not.toBe(es.p11c.confianza[k]);
      }
    }
  });
});

describe('git.config_no_confiable con submódulos (M2)', () => {
  it('tiene su propio texto: habla de submódulos y no de una clave de configuración', () => {
    const e = {
      message: 'El repositorio tiene submódulos…',
      codigo: 'git.config_no_confiable',
      datos: { clave: 'submodule' },
    };
    const texto = traducirError(e, es);
    expect(texto).toBe(es.errores.codigos['git.submodulos_no_confiable']);
    expect(texto).toMatch(/submódulos/);
    expect(texto).not.toContain('{clave}');
    expect(texto).not.toContain('(submodule)');
    // Con otra clave sigue el texto general, que la nombra.
    const otra = traducirError({ ...e, datos: { clave: 'core.fsmonitor' } }, es);
    expect(otra).toContain('core.fsmonitor');
    expect(otra).not.toBe(texto);
    for (const id of IDIOMAS) {
      const d = diccionarios[id as keyof typeof diccionarios];
      const t = traducirError(e, d);
      expect(t, id).toBe(
        (d.errores.codigos as Record<string, string>)['git.submodulos_no_confiable'],
      );
      if (id !== 'es') expect(t, id).not.toBe(texto);
    }
  });
});
