// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createPinia } from 'pinia';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ConexionGithub from '../src/renderer/componentes/ConexionGithub.vue';
import { disponerGrafo } from '../src/renderer/utilidades/grafoGit';
import { arbolDeRutas, nombreRepoSugerido } from '../src/renderer/utilidades/publicarGithub';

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

async function montar(o: { gh?: boolean; sesion?: boolean } = {}) {
  const oyentes = new Map<string, (d: unknown) => void>();
  const api = {
    git: {
      disponible: vi.fn(async () => ({
        git: 'git',
        gh: o.gh === false ? null : 'gh',
        ghSesion: o.sesion === true,
        ...(o.sesion ? { usuario: 'johan' } : {}),
      })),
    },
    github: {
      hayToken: vi.fn(async () => false),
      estadoSesion: vi.fn(async () => ({ estado: 'inactivo' })),
      iniciarSesion: vi.fn(async () => undefined),
      cancelarSesion: vi.fn(async () => undefined),
      cerrarSesion: vi.fn(async () => undefined),
      abrirDispositivo: vi.fn(async () => undefined),
      instalarGh: vi.fn(),
      guardarToken: vi.fn(),
      borrarToken: vi.fn(),
    },
    sistema: { copiar: vi.fn(async () => undefined), abrirUrl: vi.fn() },
    on: vi.fn((nombre: string, fn: (d: unknown) => void) => {
      oyentes.set(nombre, fn);
      return () => oyentes.delete(nombre);
    }),
  };
  (window as unknown as { entorno: unknown }).entorno = api;
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(ConexionGithub))),
      ),
  });
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  return { el, api, oyentes };
}

const boton = (el: HTMLElement, texto: string): HTMLButtonElement | undefined =>
  [...el.querySelectorAll('button')].find((b) => b.textContent?.includes(texto));

describe('ConexionGithub: inicio de sesión por dispositivo (P5)', () => {
  it('sin sesión: «Iniciar sesión en GitHub» lanza el flujo; el código se ve en grande y el botón abre la dirección fija', async () => {
    const { el, api, oyentes } = await montar();
    boton(el, 'Iniciar sesión en GitHub')!.click();
    await esperar();
    expect(api.github.iniciarSesion).toHaveBeenCalledTimes(1);
    oyentes.get('github:sesion')!({
      estado: 'esperando',
      codigo: 'AB12-CD34',
      vence: '2026-12-03T10:15:00Z',
    });
    await esperar();
    expect(el.querySelector('[data-testid="codigo-gh"]')?.textContent).toBe('AB12-CD34');
    expect(el.textContent).toContain('repo, read:org, gist');
    boton(el, 'Copiar código y abrir GitHub')!.click();
    await esperar();
    expect(api.sistema.copiar).toHaveBeenCalledWith('AB12-CD34');
    // Sin argumentos: el proceso principal abre siempre https://github.com/login/device.
    expect(api.github.abrirDispositivo).toHaveBeenCalledWith();
    boton(el, 'Cancelar')!.click();
    await esperar();
    expect(api.github.cancelarSesion).toHaveBeenCalledTimes(1);
  });

  it('con sesión de gh muestra «Conectado como @usuario» y «Cerrar sesión» pide confirmación', async () => {
    const { el, api } = await montar({ sesion: true });
    expect(el.textContent).toContain('Conectado como @johan');
    boton(el, 'Cerrar sesión')!.click();
    await esperar();
    expect(api.github.cerrarSesion).not.toHaveBeenCalled();
    const confirmar = [...document.querySelectorAll('button')].filter((b) =>
      b.textContent?.includes('Cerrar sesión'),
    );
    confirmar.at(-1)!.click();
    await esperar();
    expect(api.github.cerrarSesion).toHaveBeenCalledTimes(1);
  });

  it('«Usar un token» muestra un campo enmascarado', async () => {
    const { el } = await montar();
    boton(el, 'Usar un token')!.click();
    await esperar();
    const campo = el.querySelector('input[type="password"]');
    expect(campo).not.toBeNull();
  });
});

describe('utilidades de P5', () => {
  const h = (c: string): string => c.repeat(40);

  it('disponerGrafo: rama y fusión en carriles distintos, primer padre en el mismo carril', () => {
    // f (fusión de d y e) → d → b → a ; e → b
    const commits = [
      { id: h('f'), padres: [h('d'), h('e')] },
      { id: h('e'), padres: [h('b')] },
      { id: h('d'), padres: [h('b')] },
      { id: h('b'), padres: [h('a')] },
      { id: h('a'), padres: [] },
    ];
    const g = disponerGrafo(commits);
    const carril = Object.fromEntries(g.nodos.map((n) => [n.id[0], n.carril]));
    expect(carril).toEqual({ f: 0, e: 1, d: 0, b: 0, a: 0 });
    expect(g.nodos[0]!.fusion).toBe(true);
    expect(g.carriles).toBe(2);
    expect(g.tramos).toHaveLength(5);
    // Un padre que no se muestra (historial cortado) deja un trazo corto.
    const cortado = disponerGrafo([{ id: h('x'), padres: [h('y')] }]);
    expect(cortado.tramos).toHaveLength(1);
  });

  it('arbolDeRutas agrupa por carpetas (claves con /) y nombreRepoSugerido limpia el nombre', () => {
    const a = arbolDeRutas(['src/a.ts', 'README.md', 'src/lib/b.ts']);
    expect(a.map((x) => x.key)).toEqual(['src/', 'README.md']);
    expect(a[0]!.children!.map((x) => x.key)).toEqual(['src/lib/', 'src/a.ts']);
    expect(nombreRepoSugerido('C:\\Proyectos\\Mi Página Web')).toBe('Mi-Pagina-Web');
    expect(nombreRepoSugerido('C:\\x\\...')).toBe('mi-proyecto');
    expect(nombreRepoSugerido('/home/ana/tienda.git/')).toBe('tienda');
  });
});
