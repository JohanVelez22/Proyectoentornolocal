// @vitest-environment happy-dom
import { createPinia, setActivePinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter, type Router } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import AsistenteNuevoProyecto from '../src/renderer/componentes/AsistenteNuevoProyecto.vue';
import { useServicios } from '../src/renderer/stores/servicios';

// F45 y F46: en el paso «Datos» el error del nombre salía 200 px más abajo (bajo la base), no se
// normalizaba el nombre y, sin PHP, no había a dónde ir; el motor por defecto era un MySQL externo.
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

async function abrirDatos(o: { php: string[]; servicios: Record<string, unknown> }) {
  const pinia = createPinia();
  setActivePinia(pinia);
  (window as unknown as { entorno: unknown }).entorno = {
    plantillas: { lista: vi.fn(async () => []) },
    instalador: {
      instalados: vi.fn(async (id: string) => (id === 'php' ? o.php : id === 'nginx' ? ['1'] : [])),
    },
    servicios: { estados: vi.fn(async () => []) },
    sitios: { listar: vi.fn(async () => []), sufijo: vi.fn(async () => 'test') },
    terminal: { disponibles: vi.fn(async () => ({ disponibles: [], porDefecto: null })) },
  };
  const servicios = useServicios(pinia);
  servicios.porId = o.servicios as never;
  servicios.instalados = { nginx: ['1'], php: o.php } as never;
  const router: Router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { render: () => null } },
      {
        path: '/servicios/versiones/:servicio?',
        name: 'servicios.versiones',
        component: { render: () => null },
      },
    ],
  });
  await router.push('/');
  const el = document.createElement('div');
  document.body.appendChild(el);
  const cerrar = vi.fn();
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () =>
          h(NDialogProvider, null, () =>
            h(AsistenteNuevoProyecto, { show: true, onCerrar: cerrar }),
          ),
        ),
      ),
  });
  app.use(pinia).use(router);
  app.mount(el);
  montados.push({ app, el });
  await vi.waitFor(() => expect(document.body.textContent).toContain('Siguiente'));
  const siguiente = [...document.querySelectorAll('button')].find((b) =>
    b.textContent?.includes('Siguiente'),
  ) as HTMLButtonElement;
  siguiente.click();
  await vi.waitFor(() => expect(document.querySelector('.datos')).not.toBeNull());
  return { router, cerrar };
}

async function escribirNombre(v: string): Promise<void> {
  const input = document.querySelector('.datos input') as HTMLInputElement;
  input.value = v;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await nextTick();
  await nextTick();
}

const MYSQL_EXTERNO = {
  mysql: {
    id: 'mysql',
    nombre: 'MySQL',
    categoria: 'datos',
    version: null,
    estado: 'externo',
    puertos: [3306],
    pid: null,
  },
};

describe('Nuevo proyecto › Datos', () => {
  it('F45: el nombre se normaliza y se muestra el resultado real', async () => {
    await abrirDatos({ php: ['8.4'], servicios: {} });
    await escribirNombre('Mi Tienda ñandú');
    const nota = document.querySelector('[data-nombre-normalizado]');
    expect(nota?.textContent).toContain('mi-tienda-nandu');
    expect(document.querySelector('[data-error-nombre]')).toBeNull();
    expect(document.querySelector('.datos')!.textContent).toContain('mi-tienda-nandu.test');
  });

  it('F45: un nombre que no vale da el error JUNTO al campo del nombre, y solo ahí', async () => {
    await abrirDatos({ php: ['8.4'], servicios: {} });
    await escribirNombre('con');
    const error = document.querySelector('[data-error-nombre]');
    expect(error).not.toBeNull();
    // Está dentro de la etiqueta del campo del nombre, no bajo otro campo.
    expect(error!.closest('label')?.textContent).toContain('Nombre del proyecto');
    const repeticiones = (document.querySelector('.datos')!.textContent ?? '').split(
      'solo puede llevar minúsculas',
    ).length;
    expect(repeticiones).toBe(2);
  });

  it('F46: sin PHP instalado ofrece ir a Versiones', async () => {
    const { router, cerrar } = await abrirDatos({ php: [], servicios: {} });
    const ir = document.querySelector('[data-ir-versiones]') as HTMLElement;
    expect(ir).not.toBeNull();
    expect(ir.textContent).toContain('Ir a Versiones');
    ir.click();
    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('servicios.versiones'));
    expect(router.currentRoute.value.params['servicio']).toBe('php');
    expect(cerrar).toHaveBeenCalled();
  });

  it('F46: con solo un MySQL externo no se propone ese motor: «Crear una base» queda sin marcar', async () => {
    await abrirDatos({ php: ['8.4'], servicios: MYSQL_EXTERNO });
    const casilla = [...document.querySelectorAll('.datos [role="checkbox"]')].find((c) =>
      c.textContent?.includes('Crear una base de datos'),
    );
    expect(casilla).toBeDefined();
    expect(casilla!.getAttribute('aria-checked')).toBe('false');
  });
});
