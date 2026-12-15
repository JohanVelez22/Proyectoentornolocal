// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createPinia } from 'pinia';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import NovedadesRemoto from '../src/renderer/componentes/NovedadesRemoto.vue';
import { SECCIONES_AJUSTES } from '../src/renderer/utilidades/indiceAjustes';

/** P11: panel «Novedades» del repositorio de un proyecto. Sin red: la API es un doble. */

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});
const esperar = async (): Promise<void> => {
  for (let i = 0; i < 6; i++) {
    await nextTick();
    await new Promise((r) => setTimeout(r, 0));
  }
};
const fuente = (...p: string[]): string =>
  readFileSync(path.join(__dirname, '..', 'src', 'renderer', ...p), 'utf8');

const H = 'a'.repeat(40);
const REPO = {
  id: 'tienda',
  nombre: 'Tienda',
  estado: 'cambios',
  commits: 3,
  rama: 'origin/main',
  revisado: Date.UTC(2026, 11, 14, 10),
  entrantes: [
    {
      id: H,
      corto: H.slice(0, 7),
      autor: 'Ana',
      fecha: '2026-12-10T10:00:00Z',
      asunto: 'Arregla el carrito',
    },
  ],
};
const novedad = (id: string, tipo: string, leido: boolean) => ({
  id,
  tipo,
  numero: 7,
  titulo: `Título de ${id}`,
  autor: 'luis',
  fecha: '2026-12-12T10:00:00Z',
  url: 'https://github.com/acme/tienda/issues/7',
  leido,
});
const GITHUB = {
  estado: 'ok',
  repo: 'acme/tienda',
  ultima: 1,
  sinLeer: 2,
  novedades: [
    novedad('issue:7', 'issue', false),
    novedad('coment:9', 'comentario', false),
    novedad('pr:3', 'pr', true),
  ],
};

async function montar(datos: { repo: unknown; github: unknown }) {
  const traer = vi.fn();
  const api = {
    remotos: {
      novedades: vi.fn(async () => datos),
      marcarLeidas: vi.fn(async () => undefined),
      abrirNovedad: vi.fn(async () => undefined),
    },
    git: { disponible: vi.fn(async () => ({ git: 'git', gh: 'gh', ghSesion: false })) },
    github: {
      hayToken: vi.fn(async () => false),
      estadoSesion: vi.fn(async () => ({ estado: 'inactivo' })),
    },
    sistema: { copiar: vi.fn(), abrirUrl: vi.fn() },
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
            h(NovedadesRemoto, {
              sitio: { id: 'tienda', nombre: 'Tienda' } as never,
              onTraer: traer,
            }),
          ),
        ),
      ),
  });
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  return { el, api, traer };
}
const q = (el: HTMLElement, id: string): HTMLElement | null =>
  el.querySelector(`[data-testid="${id}"]`);

describe('Novedades del remoto (P11)', () => {
  it('muestra los commits entrantes con autor, fecha y mensaje, y «Traer cambios»', async () => {
    const { el, api, traer } = await montar({
      repo: REPO,
      github: { ...GITHUB, estado: 'no_github' },
    });
    const commits = q(el, 'novedades-commits')!;
    expect(commits.textContent).toContain('origin/main');
    expect(commits.textContent).toContain('Arregla el carrito');
    expect(commits.textContent).toContain('Ana');
    expect(commits.querySelector('time')?.getAttribute('datetime')).toBe('2026-12-10T10:00:00Z');
    // Hay 3 y se muestra 1: lo dice.
    expect(commits.textContent).toContain('2');
    q(el, 'novedades-traer')!.click();
    expect(traer).toHaveBeenCalledTimes(1);
    // Un remoto que no es de GitHub no muestra el bloque de GitHub.
    expect(q(el, 'novedades-github')).toBeNull();
    // Abrir el panel no consulta el remoto por su cuenta si el vigilante ya lo miró.
    expect(api.remotos.novedades).toHaveBeenCalledTimes(1);
    expect(api.remotos.novedades).toHaveBeenCalledWith('tienda', false);
  });

  it('sin datos del vigilante consulta el remoto una vez; al día no ofrece traer', async () => {
    const { el, api } = await montar({ repo: null, github: { ...GITHUB, estado: 'no_github' } });
    expect(api.remotos.novedades.mock.calls).toEqual([
      ['tienda', false],
      ['tienda', true],
    ]);
    expect(q(el, 'novedades-traer')).toBeNull();
  });

  it('GitHub conectado: issues, pull requests y comentarios con «Abrir» y marca de leído', async () => {
    const { el, api } = await montar({
      repo: { ...REPO, estado: 'al_dia', commits: 0, entrantes: [] },
      github: GITHUB,
    });
    const fila = q(el, 'novedad-issue:7')!;
    expect(fila.textContent).toContain('#7');
    expect(fila.textContent).toContain('luis');
    const botones = [...fila.querySelectorAll('button')];
    expect(botones).toHaveLength(2);
    botones[0]!.click();
    await esperar();
    expect(api.remotos.marcarLeidas).toHaveBeenCalledWith('tienda', ['issue:7']);
    botones[1]!.click();
    await esperar();
    expect(api.remotos.abrirNovedad).toHaveBeenCalledWith('tienda', 'issue:7');
    // Lo ya leído no ofrece «Marcar como leído».
    expect(q(el, 'novedad-pr:3')!.querySelectorAll('button')).toHaveLength(1);
    expect(q(el, 'novedad-pr:3')!.classList.contains('leida')).toBe(true);
    q(el, 'novedades-marcar-todo')!.click();
    await esperar();
    expect(api.remotos.marcarLeidas).toHaveBeenLastCalledWith('tienda', null);
    expect(q(el, 'novedades-traer')).toBeNull();
  });

  it('GitHub sin conectar: lo explica y ofrece conectar la cuenta, sin lista', async () => {
    const { el } = await montar({
      repo: REPO,
      github: {
        estado: 'sin_sesion',
        repo: 'acme/tienda',
        ultima: null,
        novedades: [],
        sinLeer: 0,
      },
    });
    const gh = q(el, 'novedades-github')!;
    expect(gh.querySelector('ul.lista')).toBeNull();
    expect(gh.querySelectorAll('button').length).toBeGreaterThan(0);
  });

  it('«Actualizar» pide consultar ahora', async () => {
    const { el, api } = await montar({ repo: REPO, github: GITHUB });
    q(el, 'novedades-actualizar')!.click();
    await esperar();
    expect(api.remotos.novedades).toHaveBeenLastCalledWith('tienda', true);
  });
});

describe('«Ver en Git» abre el panel exacto y Ajustes tiene la entrada de P4 (P11)', () => {
  it('el aviso pide el panel de novedades del proyecto y la tarjeta lo abre en esa pestaña', () => {
    const marco = fuente('componentes', 'Marco.vue');
    expect(marco).toMatch(/git\.cambios_remotos[\s\S]{0,200}solicitudes\.verNovedades = sitio/);
    const git = fuente('componentes', 'GitProyecto.vue');
    expect(git).toMatch(/solicitudes\.verNovedades = null;\s*abrirRepositorio\('novedades'\)/);
    expect(git).toContain(':inicio="pestanaRepo"');
    const panel = fuente('componentes', 'RepositorioProyecto.vue');
    expect(panel).toContain('if (props.inicio) pestana.value = props.inicio');
    expect(panel).toContain('<NTabPane name="novedades"');
    // Un aviso de Git no ofrece «Marcar como leído en GitHub» (no es una notificación de GitHub).
    expect(fuente('componentes', 'PanelAvisos.vue')).toContain(
      "!f.aviso.codigo.startsWith('git.')",
    );
  });

  it('la tarjeta de historial, repositorios y correo está en el índice de Ajustes, tras Telegram', () => {
    expect(SECCIONES_AJUSTES.indexOf('funciones')).toBe(SECCIONES_AJUSTES.indexOf('telegram') + 1);
    expect(fuente('componentes', 'SeccionP4.vue')).toContain('id="ajustes-funciones"');
    expect(fuente('vistas', 'Ajustes.vue')).toContain('funciones: textos.p11d.git.ajustesIndice');
  });
});
