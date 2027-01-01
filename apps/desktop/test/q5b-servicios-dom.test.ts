// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createPinia, setActivePinia } from 'pinia';
import { createApp, h, nextTick, type App, type Component } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import TarjetaHerramienta from '../src/renderer/componentes/TarjetaHerramienta.vue';
import { diccionarios } from '../src/renderer/i18n';
import { useServicios } from '../src/renderer/stores/servicios';
import { useSitios } from '../src/renderer/stores/sitios';
import type { EstadoServicio, Sitio } from '../src/shared/api';

/**
 * Q5b: la tarjeta de phpMyAdmin con «Abrir phpMyAdmin» (menú de proyectos con MySQL/MariaDB y sus
 * motivos). «Agregar un servicio» pasó a ser el grupo «Sin instalar» (servicios-p11b-dom.test.ts).
 */
const t = diccionarios.es.q5b;
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.innerHTML = '';
  vi.unstubAllGlobals();
});
const esperar = async (): Promise<void> => {
  for (let i = 0; i < 6; i++) await nextTick();
  await new Promise((r) => setTimeout(r, 0));
};

function montar(
  componente: Component,
  props: Record<string, unknown>,
  api: Record<string, unknown>,
  preparar?: () => void,
): { el: HTMLElement; router: ReturnType<typeof createRouter> } {
  (window as unknown as { entorno: unknown }).entorno = { on: () => () => undefined, ...api };
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/:p(.*)*', component: { render: () => null } }],
  });
  const pinia = createPinia();
  setActivePinia(pinia);
  preparar?.();
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(componente, props))),
      ),
  });
  app.use(pinia);
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  return { el, router };
}

describe('Servicios › tarjeta de phpMyAdmin', () => {
  const sitio = (id: string): Sitio =>
    ({ id, nombre: id, dominio: `${id}.test`, carpeta: `C:/p/${id}` }) as unknown as Sitio;
  const estado = (id: string, e: EstadoServicio['estado']): EstadoServicio => ({
    id,
    nombre: id,
    version: '1',
    estado: e,
    puertos: [],
    pid: null,
  });
  const base = (motor: string, nombre: string) => ({
    base: { motor, base: nombre, usuario: 'u' },
    url: null,
  });

  async function tarjeta(opciones: {
    disponible?: boolean;
    motor?: EstadoServicio['estado'];
    bases?: Record<string, ReturnType<typeof base> | { base: null; url: null }>;
  }) {
    const abrir = vi.fn(async () => ({ usuario: 'u', propio: true }));
    const disponibilidad = {
      disponible: opciones.disponible !== false,
      rama: '8.3',
      ...(opciones.disponible === false ? { causa: 'sin_php' } : {}),
    };
    const bases = opciones.bases ?? {};
    const api = {
      instalador: { instalados: vi.fn(async () => ['5.2.1']) },
      phpmyadmin: { disponibilidad: vi.fn(async () => disponibilidad) },
      adminer: {
        proyecto: vi.fn(async (id: string) => bases[id] ?? { base: null, url: null }),
        disponibilidad: vi.fn(async () => ({ disponible: true })),
      },
      accesoBd: { abrir },
    };
    const r = montar(TarjetaHerramienta, { herramienta: 'phpmyadmin' }, api, () => {
      useSitios().aplicar([sitio('tienda'), sitio('blog'), sitio('api')]);
      const s = useServicios();
      s.porId['mysql'] = estado('mysql', opciones.motor ?? 'encendido');
    });
    await esperar();
    await vi.waitFor(() =>
      expect(
        r.el.querySelector('[data-testid="pma-abrir"], [data-testid="pma-encender-motor"]'),
      ).not.toBeNull(),
    );
    await esperar();
    return { ...r, abrir, api };
  }
  const boton = (el: HTMLElement): HTMLButtonElement =>
    el.querySelector('[data-testid="pma-abrir"]') as HTMLButtonElement;

  it('con todo listo el botón «Abrir phpMyAdmin» está activo y el menú lista solo MySQL/MariaDB', async () => {
    const { el, abrir } = await tarjeta({
      bases: {
        tienda: base('mysql', 'tienda_db'),
        blog: base('mariadb', 'blog_db'),
        api: base('postgresql', 'api_db'),
      },
    });
    expect(boton(el).textContent).toContain(t.pma.abrir);
    expect(boton(el).disabled).toBe(false);
    boton(el).click();
    await esperar();
    const opciones = [...document.body.querySelectorAll('.n-dropdown-option')].map((o) =>
      o.textContent?.trim(),
    );
    expect(opciones).toEqual(['tienda · tienda_db', 'blog · blog_db']);
    // Elegir un proyecto abre phpMyAdmin con la misma entrada ya autenticada de su tarjeta.
    (document.body.querySelectorAll('.n-dropdown-option-body')[1] as HTMLElement).click();
    // El tercer argumento (base concreta) va indefinido: la tarjeta de servicio abre por sitio.
    await vi.waitFor(() => expect(abrir).toHaveBeenCalledWith('blog', 'phpmyadmin', undefined));
  });

  it('sin proyectos con MySQL/MariaDB queda apagado y lo explica', async () => {
    const { el } = await tarjeta({ bases: { api: base('postgresql', 'api_db') } });
    expect(boton(el).disabled).toBe(true);
    expect(el.textContent).toContain(t.pma.sinProyectos);
  });

  it('con MySQL/MariaDB apagado ofrece encenderlo en vez de un «Abrir» gris (P2)', async () => {
    const { el } = await tarjeta({ motor: 'apagado', bases: { tienda: base('mysql', 'x') } });
    expect(boton(el)).toBeNull();
    const encender = el.querySelector(
      '[data-testid="pma-encender-motor"]',
    ) as HTMLButtonElement | null;
    expect(encender).not.toBeNull();
    expect(encender!.disabled).toBe(false);
  });

  it('sin PHP encendido queda apagado con el motivo de siempre', async () => {
    const { el } = await tarjeta({ disponible: false, bases: { tienda: base('mysql', 'x') } });
    expect(boton(el).disabled).toBe(true);
    expect(el.textContent).toContain(diccionarios.es.servicios.phpmyadmin.encenderPhp);
  });

  it('ya no dice «se abre desde la tarjeta de cada proyecto» en lugar del botón', async () => {
    const { el } = await tarjeta({ bases: { tienda: base('mysql', 'x') } });
    expect(el.textContent).not.toContain(diccionarios.es.servicios.phpmyadmin.abrirDesdeProyecto);
  });
});

describe('Complementos con el mismo esqueleto que el resto de tarjetas (QA 0.2.2, R-02)', () => {
  const api = {
    instalador: { instalados: vi.fn(async () => []) },
    phpmyadmin: { disponibilidad: vi.fn(async () => ({ disponible: true, rama: '8.3' })) },
    adminer: {
      proyecto: vi.fn(async () => ({ base: null, url: null })),
      disponibilidad: vi.fn(async () => ({ disponible: true })),
    },
  };

  it.each(['phpmyadmin', 'adminer', 'composer'])(
    '%s: nombre a todo el ancho (con title), estado debajo y una sola fila de datos',
    async (herramienta) => {
      const { el } = montar(TarjetaHerramienta, { herramienta }, api);
      await esperar();
      const h3 = el.querySelector('.titulo h3')!;
      expect(h3.getAttribute('title')).toBe(h3.textContent!.trim());
      // El estado ya no compite con el nombre en la cabecera: va en la fila de debajo.
      const cabeza = el.querySelector('header.cabeza')!;
      expect([...cabeza.children].map((c) => c.className)).toEqual(['wc-icono-tarjeta', 'titulo']);
      expect(el.querySelector('.titulo .fila-estado')).not.toBeNull();
      expect(el.querySelectorAll('.datos > div')).toHaveLength(1);
    },
  );
});
