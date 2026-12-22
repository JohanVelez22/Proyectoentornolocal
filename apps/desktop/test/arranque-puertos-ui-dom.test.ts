// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App, type Component } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ComprobacionPuertoWeb, EstadoServicio, ResumenArranque } from '../src/shared/api';
import DialogoPuertosWeb from '../src/renderer/componentes/DialogoPuertosWeb.vue';
import SeccionArranque from '../src/renderer/componentes/SeccionArranque.vue';
import TarjetaServicio from '../src/renderer/componentes/TarjetaServicio.vue';
import { diccionarios } from '../src/renderer/i18n';
import { useServicios } from '../src/renderer/stores/servicios';
import { rellenar } from '../src/renderer/utilidades/equipo';

/**
 * P4 en un DOM real y con un puente FALSO: Ajustes › Arranque, los puertos de Nginx y Apache con
 * su comprobación (nombra al proceso real que ocupa un puerto y no avisa de uno libre) y
 * «Encender al iniciar» en Nginx, Apache y PHP (sin exponer el puerto FastCGI de PHP).
 */
const ta = diccionarios.es.ajustes.arranque;
const tp = diccionarios.es.servicios.puertosWeb;

const montados: { app: App; el: HTMLElement }[] = [];
let api: Record<string, unknown>;

const LIBRE: ComprobacionPuertoWeb = {
  puerto: 8080,
  campo: 'nginx-http',
  valido: true,
  problema: null,
  otro: null,
  ocupante: null,
  propuesta: null,
};

const resumen = (extra: Partial<ResumenArranque> = {}): ResumenArranque => ({
  servicios: [
    {
      tipo: 'servicio',
      id: 'mysql',
      nombre: 'MySQL',
      categoria: 'datos',
      version: '8.4.0',
      autoIniciar: true,
    },
    {
      tipo: 'servicio',
      id: 'php-8.4',
      nombre: 'PHP 8.4',
      categoria: 'php',
      version: '8.4',
      autoIniciar: false,
    },
    {
      tipo: 'servicio',
      id: 'nginx',
      nombre: 'Nginx',
      categoria: 'nginx',
      version: '1.28.0',
      autoIniciar: true,
    },
  ],
  procesos: [
    {
      tipo: 'proceso',
      id: 'demo/dev',
      sitioId: 'demo',
      procesoId: 'dev',
      nombre: 'Servidor de desarrollo',
      sitio: 'Demo',
      autoIniciar: false,
    },
  ],
  grupo: null,
  grupos: [{ id: 'trabajo', nombre: 'Trabajo PHP' }],
  abrirEnBandeja: false,
  ...extra,
});

beforeEach(() => {
  api = {
    arranque: {
      resumen: vi.fn(async () => resumen()),
      sistema: vi.fn(async () => ({ soportado: true, activo: false, simulado: false })),
      fijarSistema: vi.fn(async (activo: boolean) => ({
        soportado: true,
        activo,
        simulado: false,
      })),
      fijarAbrirEnBandeja: vi.fn(async () => ({ soportado: true, activo: false, simulado: false })),
      autoIniciarServicio: vi.fn(async () => undefined),
      autoIniciarProceso: vi.fn(async () => undefined),
      fijarGrupo: vi.fn(async () => undefined),
    },
    servicios: {
      comprobarPuertoWeb: vi.fn(async () => LIBRE),
      cambiarPuertosWeb: vi.fn(async () => ({ reiniciados: [], errores: [], aplicar: null })),
      autoIniciar: vi.fn(async () => undefined),
      estados: vi.fn(async () => []),
    },
    config: {
      leer: vi.fn(async () => ({
        servicios: {
          datos: {},
          nginx: { puerto: 80, autoIniciar: false },
          apache: { puerto: 8581, autoIniciar: false },
          php: { autoIniciar: [] },
        },
        https: { puerto: 443 },
      })),
    },
    on: vi.fn(() => () => undefined),
  };
  vi.stubGlobal('window', Object.assign(globalThis.window, { entorno: api }));
});
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

function montar(c: Component, props: Record<string, unknown> = {}): HTMLElement {
  const el = document.createElement('div');
  el.className = 'ajustes';
  document.body.appendChild(el);
  const router = createRouter({ history: createMemoryHistory(), routes: [] });
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(c, props))),
      ),
  });
  app.use(createPinia());
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  return el;
}

const servicio = (id: string, extra: Partial<EstadoServicio> = {}): EstadoServicio => ({
  id,
  nombre: id === 'nginx' ? 'Nginx' : id === 'apache' ? 'Apache' : `PHP ${id.slice(4)}`,
  categoria: id.startsWith('php-') ? 'php' : 'web',
  version: '1.0.0',
  estado: 'apagado',
  puertos: id.startsWith('php-') ? [9840, 9841] : id === 'apache' ? [8581] : [80],
  pid: null,
  ...extra,
});

describe('Ajustes › Arranque', () => {
  it('reúne servicios, procesos y grupo en el orden de arranque y deja cambiar cada uno', async () => {
    const el = montar(SeccionArranque);
    await vi.waitFor(() =>
      expect(el.querySelector('[data-testid="arranque-servicio"]')).not.toBeNull(),
    );
    expect(el.querySelector('#ajustes-arranque')).not.toBeNull();
    expect(el.textContent).toContain(ta.titulo);
    // Bases de datos primero, luego PHP y al final el servidor web.
    const grupos = [...el.querySelectorAll('[data-grupo]')].map((g) =>
      g.getAttribute('data-grupo'),
    );
    expect(grupos).toEqual(['datos', 'php', 'web', 'procesos']);
    const filas = [...el.querySelectorAll('[data-testid="arranque-servicio"]')].map((f) =>
      f.getAttribute('data-servicio'),
    );
    expect(filas).toEqual(['mysql', 'php-8.4', 'nginx']);
    expect(el.querySelectorAll('[data-testid="arranque-proceso"]')).toHaveLength(1);
    expect(el.textContent).toContain('Servidor de desarrollo · Demo');
    expect(el.textContent).toContain(ta.orden);

    // Cambiar PHP 8.4: llama a la misma API de la tarjeta (un solo interruptor por servicio).
    const php = el.querySelector('[data-servicio="php-8.4"] [role="switch"]') as HTMLElement;
    php.click();
    await vi.waitFor(() =>
      expect(
        (api['arranque'] as { autoIniciarServicio: ReturnType<typeof vi.fn> }).autoIniciarServicio,
      ).toHaveBeenCalledWith('php-8.4', true),
    );
    const proc = el.querySelector(
      '[data-testid="arranque-proceso"] [role="switch"]',
    ) as HTMLElement;
    // Un cambio a la vez: hasta que termina el primero, los interruptores están desactivados.
    await vi.waitFor(() => expect(proc.classList.contains('n-switch--disabled')).toBe(false));
    proc.click();
    await vi.waitFor(() =>
      expect(
        (api['arranque'] as { autoIniciarProceso: ReturnType<typeof vi.fn> }).autoIniciarProceso,
      ).toHaveBeenCalledWith('demo', 'dev', true),
    );
  });

  it('el inicio con el equipo está apagado por omisión y se activa desde su interruptor', async () => {
    const el = montar(SeccionArranque);
    await vi.waitFor(() =>
      expect(el.querySelector('[data-testid="arranque-sistema"]')).not.toBeNull(),
    );
    const sw = el.querySelector('[data-testid="arranque-sistema"] [role="switch"]') as HTMLElement;
    expect(sw.getAttribute('aria-checked')).toBe('false');
    expect(el.textContent).toContain(ta.alEncender);
    expect(el.textContent).toContain(ta.enBandeja);
    sw.click();
    await vi.waitFor(() =>
      expect(
        (api['arranque'] as { fijarSistema: ReturnType<typeof vi.fn> }).fijarSistema,
      ).toHaveBeenCalledWith(true),
    );
  });

  it('donde el sistema no lo permite (Linux) la opción no se muestra, pero el resumen sí', async () => {
    (api['arranque'] as { sistema: unknown }).sistema = vi.fn(async () => ({
      soportado: false,
      activo: false,
      simulado: false,
    }));
    const el = montar(SeccionArranque);
    await vi.waitFor(() =>
      expect(el.querySelector('[data-testid="arranque-servicio"]')).not.toBeNull(),
    );
    expect(el.querySelector('[data-testid="arranque-sistema"]')).toBeNull();
    expect(el.querySelector('[data-testid="arranque-bandeja"]')).toBeNull();
    expect(el.textContent).not.toContain(ta.alEncender);
  });

  it('sin servicios ni procesos ni grupos dice qué hacer, sin listas vacías', async () => {
    (api['arranque'] as { resumen: unknown }).resumen = vi.fn(async () =>
      resumen({ servicios: [], procesos: [], grupos: [] }),
    );
    const el = montar(SeccionArranque);
    await vi.waitFor(() =>
      expect(el.querySelector('[data-testid="arranque-sin-servicios"]')).not.toBeNull(),
    );
    expect(el.querySelector('[data-testid="arranque-sin-procesos"]')?.textContent).toContain(
      ta.sinProcesos,
    );
    expect(el.textContent).toContain(ta.sinGrupos);
  });
});

describe('Puertos de Nginx y Apache', () => {
  const abrir = async (
    id: 'nginx' | 'apache',
    http: number,
    https: number | null,
  ): Promise<HTMLElement> => {
    montar(DialogoPuertosWeb, {
      show: true,
      servicio: id,
      nombre: id === 'nginx' ? 'Nginx' : 'Apache',
      http,
      https,
    });
    await nextTick();
    await vi.waitFor(() =>
      expect(document.body.querySelector('[data-testid="dialogo-puertos-web"]')).not.toBeNull(),
    );
    return document.body;
  };
  const escribir = async (campo: string, valor: string): Promise<void> => {
    const input = document.body.querySelector(`[data-testid="${campo}"] input`) as HTMLInputElement;
    input.value = valor;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    input.dispatchEvent(new Event('blur', { bubbles: true }));
    await nextTick();
  };

  it('un puerto libre no avisa de nada y se puede guardar', async () => {
    const cuerpo = await abrir('nginx', 80, 443);
    await escribir('puerto-http', '8080');
    const comprobar = (api['servicios'] as { comprobarPuertoWeb: ReturnType<typeof vi.fn> })
      .comprobarPuertoWeb;
    await vi.waitFor(() => expect(comprobar).toHaveBeenCalledWith('nginx-http', 8080));
    await new Promise((r) => setTimeout(r, 20));
    expect(cuerpo.querySelector('[data-testid="problema-http"]')).toBeNull();
    const guardar = cuerpo.querySelector(
      '[data-testid="guardar-puertos-web"]',
    ) as HTMLButtonElement;
    await vi.waitFor(() => expect(guardar.disabled).toBe(false));
    guardar.click();
    await vi.waitFor(() =>
      expect(
        (api['servicios'] as { cambiarPuertosWeb: ReturnType<typeof vi.fn> }).cambiarPuertosWeb,
      ).toHaveBeenCalledWith('nginx', { http: 8080 }),
    );
  });

  it('un puerto ocupado nombra al proceso real (nombre y PID) y ofrece uno libre', async () => {
    (api['servicios'] as { comprobarPuertoWeb: unknown }).comprobarPuertoWeb = vi.fn(async () => ({
      ...LIBRE,
      valido: false,
      problema: 'ocupado',
      ocupante: { pid: 4321, nombre: 'httpd.exe' },
      propuesta: 8081,
    }));
    const cuerpo = await abrir('nginx', 80, 443);
    await escribir('puerto-http', '8080');
    await vi.waitFor(() =>
      expect(cuerpo.querySelector('[data-testid="problema-http"]')).not.toBeNull(),
    );
    const texto = cuerpo.querySelector('[data-testid="problema-http"]')!.textContent!;
    expect(texto).toContain('httpd.exe');
    expect(texto).toContain('4321');
    expect(texto).toBe(rellenar(tp.ocupado, { puerto: 8080, proceso: 'httpd.exe', pid: 4321 }));
    // Con el problema a la vista no se puede guardar, y se ofrece el puerto libre.
    const guardar = cuerpo.querySelector(
      '[data-testid="guardar-puertos-web"]',
    ) as HTMLButtonElement;
    expect(guardar.disabled).toBe(true);
    const usar = cuerpo.querySelector('[data-testid="usar-http"]') as HTMLElement;
    expect(usar.textContent).toContain('8081');
  });

  it('Apache muestra un solo puerto y ningún HTTPS', async () => {
    const cuerpo = await abrir('apache', 8581, null);
    expect(cuerpo.querySelector('[data-testid="puerto-http"]')).not.toBeNull();
    expect(cuerpo.querySelector('[data-testid="puerto-https"]')).toBeNull();
  });
});

describe('Tarjetas de servicio: puertos y «Encender al iniciar»', () => {
  async function tarjeta(s: EstadoServicio): Promise<HTMLElement> {
    const el = montar(TarjetaServicio, { servicio: s });
    const tienda = useServicios();
    tienda.autoIniciar = {};
    tienda.puertoHttps = 443;
    await nextTick();
    return el;
  }

  it('Nginx muestra HTTP y HTTPS con «Cambiar puertos» y el interruptor de arranque', async () => {
    const el = await tarjeta(servicio('nginx'));
    expect(el.querySelector('[data-testid="puertos-servicio"]')?.textContent).toBe('80');
    expect(el.querySelector('[data-testid="puerto-https-servicio"]')?.textContent).toBe('443');
    expect(el.textContent).toContain(tp.http);
    expect(el.textContent).toContain(tp.https);
    expect(el.querySelector('[data-testid="cambiar-puerto"]')?.textContent).toContain(tp.cambiar);
    expect(el.querySelector('[data-testid="auto-iniciar-servicio"]')).not.toBeNull();
  });

  it('Apache tiene su puerto editable y «Encender al iniciar»', async () => {
    const el = await tarjeta(servicio('apache'));
    expect(el.querySelector('[data-testid="puertos-servicio"]')?.textContent).toBe('8581');
    expect(el.querySelector('[data-testid="cambiar-puerto"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="auto-iniciar-servicio"]')).not.toBeNull();
  });

  it('PHP muestra su puerto FastCGI (solo lectura, fijo por versión) y no deja cambiarlo', async () => {
    const el = await tarjeta(servicio('php-8.4'));
    expect(el.querySelector('[data-testid="auto-iniciar-servicio"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="cambiar-puerto"]')).toBeNull();
    expect(el.querySelector('[data-testid="puertos-servicio"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="puertos-php-nota"]')).not.toBeNull();
    // Al activarlo se guarda por rama.
    (
      el.querySelector('[data-testid="auto-iniciar-servicio"] [role="switch"]') as HTMLElement
    ).click();
    await vi.waitFor(() =>
      expect(
        (api['servicios'] as { autoIniciar: ReturnType<typeof vi.fn> }).autoIniciar,
      ).toHaveBeenCalledWith('php-8.4', true),
    );
  });

  it('los textos nuevos existen con los parámetros que usa la interfaz', () => {
    for (const [clave, params] of [
      ['ocupado', ['puerto', 'proceso', 'pid']],
      ['asignado', ['puerto', 'otro']],
      ['hechoNginx', ['http', 'https']],
      ['usar', ['puerto']],
    ] as const) {
      for (const p of params) expect(tp[clave], `${clave}.${p}`).toContain(`{${p}}`);
    }
  });
});
