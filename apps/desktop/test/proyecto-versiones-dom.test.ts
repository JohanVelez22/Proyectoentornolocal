// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App, type Component } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { createPinia } from 'pinia';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ProcesosProyecto from '../src/renderer/componentes/ProcesosProyecto.vue';
import SeccionVersionesSitio from '../src/renderer/componentes/SeccionVersionesSitio.vue';
import { diccionarios } from '../src/renderer/i18n';
import { resumenReparacion } from '../src/renderer/utilidades/aperturaSitio';
import type { Sitio } from '../src/shared/api';

/**
 * Ficha del proyecto: un aviso del arranque que ya no aplica se cambia por «Reiniciar», el
 * resumen de Versiones se ve sin abrirla (lo que falta, marcado) y «Reparar todo» dice qué hizo.
 */
const es = diccionarios.es;
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});
const espera = async () => {
  for (let i = 0; i < 8; i++) {
    await nextTick();
    await Promise.resolve();
  }
};
function montar(c: Component, props: Record<string, unknown>): void {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/:p(.*)*', component: { render: () => null } }],
  });
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(c, props))),
      ),
  });
  app.use(createPinia()).use(router).mount(el);
  montados.push({ app, el });
}
const sitio = {
  id: 'api',
  dominio: 'api.test',
  tipo: 'fastapi',
  php: null,
  runtimes: {},
  procesos: [
    {
      id: 'uvicorn',
      nombre: 'API',
      comando: ['uvicorn', 'app:app'],
      cwd: 'raiz',
      puerto: 8001,
      autoIniciar: true,
      reiniciar: true,
      proxy: true,
    },
  ],
} as unknown as Sitio;

describe('Procesos: un aviso del arranque que ya no aplica', () => {
  it('ofrece «Reiniciar» (apaga y enciende) en lugar de repetir que falta', async () => {
    const detener = vi.fn(async () => undefined);
    const iniciar = vi.fn(async () => undefined);
    (window as unknown as { entorno: unknown }).entorno = {
      procesos: {
        estados: vi.fn(async () => [
          {
            procesoId: 'uvicorn',
            estado: 'encendido',
            avisos: [],
            avisosResueltos: 1,
            puerto: 8001,
          },
        ]),
        detener,
        iniciar,
      },
      registros: {},
      on: () => () => undefined,
    };
    montar(ProcesosProyecto, { sitio, avisosTarjeta: [] });
    await espera();
    expect(document.body.textContent).toContain(es.proyectos.procesos.resuelto);
    expect(document.body.textContent).not.toContain('que no está instalado');
    document.querySelector<HTMLButtonElement>('[data-reiniciar-proceso]')!.click();
    await espera();
    expect(detener).toHaveBeenCalledWith('api', 'uvicorn');
    expect(iniciar).toHaveBeenCalledWith('api', 'uvicorn');
    expect(detener.mock.invocationCallOrder[0]!).toBeLessThan(iniciar.mock.invocationCallOrder[0]!);
  });

  it('apagado no ofrece reiniciar', async () => {
    (window as unknown as { entorno: unknown }).entorno = {
      procesos: {
        estados: vi.fn(async () => [
          { procesoId: 'uvicorn', estado: 'apagado', avisos: [], avisosResueltos: 1, puerto: 8001 },
        ]),
      },
      registros: {},
      on: () => () => undefined,
    };
    montar(ProcesosProyecto, { sitio, avisosTarjeta: [] });
    await espera();
    expect(document.querySelector('[data-proceso-resuelto]')).toBeNull();
  });
});

describe('Versiones: resumen sin abrir la sección', () => {
  it('muestra lo que usa y marca lo que falta, junto a la etiqueta', async () => {
    (window as unknown as { entorno: unknown }).entorno = { on: () => () => undefined };
    montar(SeccionVersionesSitio, {
      sitio,
      runtimes: {
        node: '24.22.3',
        avisos: ['x'],
        faltantes: [{ tipo: 'python', pide: '3.12', aviso: 'x' }],
      },
    });
    await espera();
    const resumen = document.querySelector('.resumen')!;
    expect(resumen.textContent).toContain('Node.js 24.22.3');
    const falta = resumen.querySelector('.falta')!;
    expect(falta.textContent).toBe(es.r19.versiones.falta('Python', '3.12'));
    expect(resumen.textContent).not.toContain(es.r19.versiones.verResumen);
  });
});

describe('«Reparar todo» dice qué hizo', () => {
  it('lista los pasos hechos y, sin pasos, que no había nada que reparar', () => {
    const t = es.r19.abre;
    expect(
      resumenReparacion([
        { accion: 'instalar', nombre: 'Python 3.12.8', ok: true },
        { accion: 'proceso', nombre: 'uvicorn', ok: true },
        { accion: 'encender', nombre: 'Nginx', ok: false },
      ]),
    ).toBe(`${t.hecho} ${t.pasos.instalar} Python 3.12.8 · ${t.pasos.proceso} uvicorn`);
    expect(resumenReparacion([])).toBe(t.nadaQueReparar);
  });
});
