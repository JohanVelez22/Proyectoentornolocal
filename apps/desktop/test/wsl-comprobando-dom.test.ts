// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Wsl from '../src/renderer/componentes/herramientas/Wsl.vue';

// F35: durante 4–8 s se leía «WSL todavía no está instalado» (falso) con el paso 1 vacío, y la
// numeración saltaba de 2 a 4.
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});

const ESTADO = {
  etapa: 'sin-distribucion',
  reinicioProgramadoMs: null,
  lista: { ruta: 'C:\\Windows\\System32\\wsl.exe', distribuciones: [] },
  maquinaVirtual: 'si',
  subsistema: 'si',
  virtualizacion: 'si',
  reinicioPendiente: 'no',
  motor: 'si',
};

async function montar(estado: Promise<unknown>) {
  (window as unknown as { entorno: unknown }).entorno = {
    herramientas: {
      wslGuiadoEstado: vi.fn(() => estado),
      wslDistrosOfrecidas: vi.fn(async () => ['Ubuntu']),
    },
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(Wsl))),
      ),
  });
  app.mount(el);
  montados.push({ app, el });
  await nextTick();
  return el;
}

describe('WSL guiado: lectura del estado', () => {
  it('mientras lee dice «Comprobando…» y no afirma que WSL no está instalado', async () => {
    let resolver: (v: unknown) => void = () => undefined;
    const el = await montar(new Promise((r) => (resolver = r)));
    await nextTick();
    expect(el.querySelector('[data-testid="wsl-etapa"]')?.textContent).toContain('Comprobando');
    expect(el.textContent).not.toMatch(/todavía no está instalado/i);
    expect(el.querySelector('[data-testid="wsl-comprobando"]')).not.toBeNull();
    // Mientras tanto ningún paso se da por hecho.
    const estados = [...el.querySelectorAll('[data-paso]')].map((x) =>
      x.getAttribute('data-estado'),
    );
    expect(estados).toEqual(Array(5).fill('pendiente'));
    resolver(ESTADO);
    // WSL ya está activado: el paso 1 sale hecho y plegado; al abrirlo se ve lo comprobado.
    await vi.waitFor(() =>
      expect(el.querySelector('[data-paso="activar"]')?.getAttribute('data-estado')).toBe('hecho'),
    );
    (el.querySelector('[data-paso-abrir="activar"]') as HTMLElement).click();
    await vi.waitFor(() =>
      expect(el.querySelector('[data-testid="wsl-requisitos"]')).not.toBeNull(),
    );
    expect(el.querySelector('[data-testid="wsl-comprobando"]')).toBeNull();
  });

  it('los cinco pasos salen en orden y, sin reinicio pendiente, toca instalar la distribución', async () => {
    const el = await montar(Promise.resolve(ESTADO));
    // La guía (P3) siempre enseña los cinco pasos, en orden; los que no hacen falta salen hechos.
    await vi.waitFor(() =>
      expect(el.querySelector('[data-paso="distro"]')?.getAttribute('aria-current')).toBe('step'),
    );
    const pasos = [...el.querySelectorAll('[data-paso]')];
    expect(pasos.map((x) => x.getAttribute('data-paso'))).toEqual([
      'activar',
      'reiniciar',
      'distro',
      'usuario',
      'comprobar',
    ]);
    expect(pasos.slice(0, 2).map((x) => x.getAttribute('data-estado'))).toEqual(['hecho', 'hecho']);
  });

  it('si la lectura falla no se dice que no está instalado', async () => {
    const el = await montar(Promise.reject(new Error('x')));
    await vi.waitFor(() =>
      expect(el.querySelector('[data-testid="wsl-etapa"]')?.textContent).toContain(
        'No se pudo comprobar',
      ),
    );
  });
});
