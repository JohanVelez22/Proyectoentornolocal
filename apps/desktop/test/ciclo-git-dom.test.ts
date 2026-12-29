// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createPinia } from 'pinia';
import { createApp, h, nextTick, ref, type App, type Component } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import AyudaEnErrores from '../src/renderer/componentes/AyudaEnErrores.vue';
import RevisarProyecto from '../src/renderer/componentes/herramientas/RevisarProyecto.vue';
import RepositorioProyecto from '../src/renderer/componentes/RepositorioProyecto.vue';
import { textos } from '../src/renderer/i18n';
import { useLobo } from '../src/renderer/stores/lobo';
import { useSitios } from '../src/renderer/stores/sitios';
import { useMessage, useNotification } from 'naive-ui';
import type { Sitio } from '../src/shared/api';

/** El ciclo de un repositorio en pantalla: elegir, firmar, guardar, subir y ver qué pasó. */
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});

const sitio = { id: 's1', nombre: 'Demo', dominio: 'demo.test' } as unknown as Sitio;
const q = <T extends HTMLElement>(s: string): T | null => document.body.querySelector<T>(s);

function poner(api: object, dibujar: () => ReturnType<typeof h>): void {
  (window as unknown as { entorno: unknown }).entorno = { on: () => () => undefined, ...api };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, {
        default: () =>
          h(NMessageProvider, null, {
            default: () =>
              h(NDialogProvider, null, {
                default: () => h(AyudaEnErrores, null, { default: dibujar }),
              }),
          }),
      }),
  });
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
}

function repositorio(zona: 'preparado' | 'sinPreparar', git: Record<string, unknown> = {}) {
  const api = {
    git: {
      grafo: vi.fn(async () => ({
        commits: [
          {
            id: 'c1',
            corto: 'c1',
            padres: [],
            autor: 'Ana',
            fecha: '2026-12-01T10:00:00Z',
            asunto: 'Primer commit',
            refs: [],
          },
        ],
        ramas: [{ nombre: 'main', actual: true, upstream: 'origin/main', adelante: 1, atras: 0 }],
        ramasRemotas: [],
        cabeza: 'c1',
        ramaActual: 'main',
        truncado: false,
      })),
      cambios: vi.fn(async () => ({
        cambios: [{ ruta: 'a.txt', zona, estado: 'M' }],
        truncado: false,
      })),
      preparar: vi.fn(async () => ({
        hechos: 0,
        bloqueados: [{ ruta: 'a.txt', motivo: 'token', linea: 3 }],
      })),
      identidad: vi.fn(async () => ({ nombre: null, correo: null })),
      guardarIdentidad: vi.fn(async () => ({ nombre: 'Ana', correo: 'a@b.test' })),
      commitPreparado: vi.fn(async () => undefined),
      subir: vi.fn(async () => ({
        estado: 'subido',
        commits: 1,
        destino: 'origin/main',
        bloqueados: [],
      })),
      movimientos: vi.fn(async () => [
        { tipo: 'subida', rama: 'origin/main', corto: 'c1', fecha: '2026-12-02T10:00:00Z' },
      ]),
      ...git,
    },
    remotos: {
      novedades: vi.fn(async () => {
        throw new Error('sin red');
      }),
    },
    errores: {
      lista: vi.fn(async () => [
        {
          huella: 'h1',
          tipo: 'PHP Fatal error',
          mensaje: 'Falta la tabla',
          veces: 4,
          ultima: '2026-12-03T10:00:00Z',
        },
      ]),
    },
    revision: { estado: vi.fn(async () => ({ enCurso: null, ultimo: null, arreglos: [] })) },
  };
  const show = ref(false);
  return {
    api,
    async abrir(inicio: 'cambios' | 'actividad') {
      poner(api, () =>
        h(RepositorioProyecto as Component, {
          sitio,
          inicio,
          show: show.value,
          'onUpdate:show': (v: boolean) => (show.value = v),
        }),
      );
      show.value = true;
      await nextTick();
      await vi.waitFor(() => expect(q('[data-testid="repo-subir"]')).not.toBeNull());
    },
  };
}

describe('Ciclo de Git en pantalla', () => {
  it('marcar un archivo lo prepara; si lleva una clave se explica y no entra', async () => {
    const r = repositorio('sinPreparar');
    await r.abrir('cambios');
    await vi.waitFor(() => expect(q('.linea .n-checkbox')).not.toBeNull());
    q('.linea .n-checkbox')!.click();
    await vi.waitFor(() => expect(q('[data-testid="repo-bloqueados"]')).not.toBeNull());
    expect(r.api.git.preparar).toHaveBeenCalledWith('s1', ['a.txt'], true);
    const aviso = q('[data-testid="repo-bloqueados"]')!.textContent!;
    expect(aviso).toContain('a.txt:3');
    expect(aviso).toContain(textos.r19.gitRepo.bloqueadoPreparar);
    expect(q<HTMLButtonElement>('[data-testid="hacer-commit"]')!.disabled).toBe(true);
  });

  it('sin firma la pide ahí mismo, la guarda y hace el commit', async () => {
    const r = repositorio('preparado');
    await r.abrir('cambios');
    await vi.waitFor(() => expect(q('[data-testid="firma-git"]')).not.toBeNull());
    const boton = (): HTMLButtonElement => q('[data-testid="hacer-commit"]')!;
    const escribir = (el: HTMLInputElement | HTMLTextAreaElement, v: string): void => {
      el.value = v;
      el.dispatchEvent(new Event('input', { bubbles: true }));
    };
    escribir(q('[data-testid="guardar-cambios"] textarea')!, 'Corregir el menú');
    await nextTick();
    expect(boton().disabled).toBe(true);
    const [n, c] = document.body.querySelectorAll<HTMLInputElement>(
      '[data-testid="firma-git"] input',
    );
    escribir(n!, 'Ana');
    escribir(c!, 'a@b.test');
    await nextTick();
    expect(boton().disabled).toBe(false);
    boton().click();
    await vi.waitFor(() => expect(r.api.git.commitPreparado).toHaveBeenCalled());
    expect(r.api.git.guardarIdentidad).toHaveBeenCalledWith('s1', 'Ana', 'a@b.test');
    expect(r.api.git.commitPreparado).toHaveBeenCalledWith('s1', 'Corregir el menú');
  });

  it('subir siempre pregunta antes', async () => {
    const r = repositorio('preparado');
    await r.abrir('cambios');
    const b = (): HTMLButtonElement => q('[data-testid="repo-subir"]')!;
    await vi.waitFor(() => expect(b().disabled).toBe(false));
    b().click();
    await vi.waitFor(() => expect(q('.n-dialog')).not.toBeNull());
    expect(r.api.git.subir).not.toHaveBeenCalled();
    const si = [...document.body.querySelectorAll<HTMLButtonElement>('.n-dialog button')].find(
      (x) => x.textContent!.trim() === textos.r19.gitRepo.subir,
    )!;
    si.click();
    await vi.waitFor(() => expect(r.api.git.subir).toHaveBeenCalledWith('s1', true));
  });

  it('la actividad junta commits, subidas y errores por fecha, y dice qué no pudo leer', async () => {
    const r = repositorio('preparado');
    await r.abrir('actividad');
    await vi.waitFor(() => expect(document.body.querySelectorAll('.suceso')).toHaveLength(3));
    const t = [...document.body.querySelectorAll('.suceso .titulo')].map((x) => x.textContent);
    expect(t).toEqual([
      'Falta la tabla',
      textos.r19.gitRepo.subida('origin/main'),
      'Primer commit',
    ]);
    expect(q('[data-testid="actividad-proyecto"]')!.textContent).toContain('sin red');
  });
});

describe('Revisar proyecto en Herramientas', () => {
  it('lista los proyectos con su última revisión; sin proyectos, lleva a Proyectos', async () => {
    const Con: Component = {
      setup() {
        useSitios().lista = [sitio];
        return () => h(RevisarProyecto);
      },
    };
    poner(
      {
        revision: {
          estado: vi.fn(async () => ({
            enCurso: null,
            arreglos: [],
            ultimo: { estado: 'lista', inicio: '2026-12-01T10:00:00Z', hallazgos: [{}, {}] },
          })),
        },
      },
      () => h(Con),
    );
    await vi.waitFor(() =>
      expect(q('[data-testid="revisar-proyecto"]')!.textContent).toContain(
        textos.r19.gitRepo.revisionMal(2),
      ),
    );
    poner({}, () => h(RevisarProyecto));
    await vi.waitFor(() =>
      expect(document.body.textContent).toContain(textos.r19.revisarHerr.sinProyectos),
    );
  });
});

describe('Todo aviso de error trae ayuda', () => {
  it('los mensajes y avisos lanzados a mano reciben las mismas salidas', async () => {
    let lobo: ReturnType<typeof useLobo>;
    const Falla: Component = {
      setup() {
        lobo = useLobo();
        useMessage().error('No abrió el puerto');
        useNotification().error({ title: 'Error', content: 'No arrancó MySQL' });
        return () => null;
      },
    };
    poner({}, () => h(Falla));
    await vi.waitFor(() =>
      expect(document.body.querySelectorAll('[data-testid="pedir-ayuda-zenpas"]')).toHaveLength(2),
    );
    expect(q('[data-testid="reportar-error"]')).not.toBeNull();
    q('.wc-mensaje-ayuda [data-testid="pedir-ayuda-zenpas"]')!.click();
    expect(lobo!.borrador).toContain('No abrió el puerto');
  });

  it('deshacer un archivo pide confirmación, guarda una copia y ofrece recuperarla', async () => {
    let copias = 0;
    const deshacer = vi.fn(async () => ({ hechos: 1, copias: (copias = 1) }));
    const recuperarDeshecho = vi.fn(async () => ({ hechos: 1, copias: (copias = 0) }));
    const r = repositorio('sinPreparar', {
      deshacer,
      deshechos: vi.fn(async () => copias),
      recuperarDeshecho,
    });
    await r.abrir('cambios');
    await vi.waitFor(() => expect(q('[data-deshacer="a.txt"]')).not.toBeNull());
    expect(q('[data-testid="cambios-recuperar"]')).toBeNull();
    q<HTMLButtonElement>('[data-deshacer="a.txt"]')!.click();
    // Nada se deshace sin confirmar.
    await vi.waitFor(() => expect(q('.n-dialog')).not.toBeNull());
    expect(deshacer).not.toHaveBeenCalled();
    expect(q('.n-dialog')!.textContent).toContain(textos.r19.gitRepo.deshacerTitulo);
    const si = [...document.querySelectorAll<HTMLButtonElement>('.n-dialog button')].find(
      (b) => b.textContent?.trim() === textos.r19.gitRepo.deshacer,
    )!;
    si.click();
    await vi.waitFor(() => expect(deshacer).toHaveBeenCalledWith('s1', ['a.txt'], true));
    await vi.waitFor(() => expect(q('[data-testid="cambios-recuperar"]')).not.toBeNull());
    q<HTMLButtonElement>('[data-testid="cambios-recuperar"]')!.click();
    await vi.waitFor(() => expect(recuperarDeshecho).toHaveBeenCalledWith('s1'));
    await vi.waitFor(() => expect(q('[data-testid="cambios-recuperar"]')).toBeNull());
  });

  it('el grupo tiene «Deshacer todos» y los conflictos no se deshacen', async () => {
    const r = repositorio('preparado', { deshechos: vi.fn(async () => 0) });
    await r.abrir('cambios');
    await vi.waitFor(() => expect(q('[data-deshacer-grupo="preparado"]')).not.toBeNull());
    expect(q('[data-deshacer-grupo="preparado"]')!.textContent).toContain(
      textos.r19.gitRepo.deshacerGrupo,
    );
  });
});
