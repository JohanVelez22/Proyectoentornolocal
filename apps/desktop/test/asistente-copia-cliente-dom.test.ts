// @vitest-environment happy-dom
import { createPinia, setActivePinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import AsistenteCopiaCliente from '../src/renderer/componentes/AsistenteCopiaCliente.vue';
import { useSitios } from '../src/renderer/stores/sitios';
import type { Sitio } from '../src/shared/api';

// Parte 3 (1.0.2): el asistente «Nueva copia para un cliente» se abre con un proyecto de origen,
// muestra su dominio y deja listo «Crear la copia». No debe lanzar ningún error al montarse.
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  vi.restoreAllMocks();
});

const ORIGEN = {
  id: 's1',
  nombre: 'tienda',
  dominio: 'tienda.test',
  tipo: 'laravel',
  carpeta: 'C:\\Proyectos\\tienda',
  datosReales: false,
  confiado: true,
} as unknown as Sitio;

interface OpcionesMontar {
  /** Estado terminal de la receta que simula `copiarParaCliente` y `estadoReceta`. */
  estado?: 'lista' | 'error';
  /** Pasos que devuelve `estadoReceta` (para marcar uno con error, p. ej.). */
  pasos?: unknown[];
}

function montar(origen: Sitio | null, opts: OpcionesMontar = {}) {
  const estado = opts.estado ?? 'lista';
  const pasos = opts.pasos ?? [];
  const sufijo = vi.fn(async () => 'test');
  const carpeta = vi.fn(async () => ({ existe: true, ruta: 'C:\\Proyectos\\demo' }));
  const copiarParaCliente = vi.fn(async () => ({
    sitio: {
      ...ORIGEN,
      id: 'nuevo-1',
      nombre: 'cliente-a',
      dominio: 'cliente-a.test',
      carpeta: 'C:\\Proyectos\\demo\\cliente-a',
    },
    receta:
      estado === 'error'
        ? { estado: 'error', pasoId: 'bd-crear', mensaje: 'No se pudo crear la base.' }
        : { estado: 'lista' },
    creado: { carpeta: true, base: estado === 'error' ? null : 'cliente_a', sitio: 'nuevo-1' },
    avisos: [],
  }));
  const reintentar = vi.fn(async () => ({ estado: 'lista' }));
  (window as unknown as { entorno: unknown }).entorno = {
    sitios: { sufijo, listar: vi.fn(async () => []), porId: vi.fn() },
    primerosPasos: {
      carpeta,
      comprobarSitio: vi.fn(async () => ({ bloqueos: [] })),
    },
    servicios: { estados: vi.fn(async () => []) },
    proyectos: {
      copiarParaCliente,
      reintentar,
      estadoReceta: vi.fn(async () => ({ sitioId: 'nuevo-1', estado, pasos })),
      confiar: vi.fn(async () => undefined),
    },
  };
  const errores: unknown[] = [];
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { render: () => null } },
      { path: '/proyectos', name: 'proyectos', component: { render: () => null } },
    ],
  });
  void router.push('/');
  const el = document.createElement('div');
  document.body.appendChild(el);
  const pinia = createPinia();
  setActivePinia(pinia);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () =>
          h(NDialogProvider, null, () => h(AsistenteCopiaCliente, { show: true, origen })),
        ),
      ),
  });
  app.config.errorHandler = (e) => errores.push(e);
  app.use(pinia);
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  return { errores, sufijo, copiarParaCliente };
}

const PASOS_ERROR = [
  { id: 'copiar-proyecto', tipo: 'copiar-proyecto', titulo: 'copiar', estado: 'listo', log: [] },
  {
    id: 'bd-crear',
    tipo: 'bd-crear',
    titulo: 'base',
    estado: 'error',
    log: [],
    mensaje: 'No se pudo crear la base.',
  },
];

async function esperar(): Promise<void> {
  for (let i = 0; i < 8; i++) {
    await new Promise((r) => setTimeout(r, 0));
    await nextTick();
  }
}

describe('AsistenteCopiaCliente', () => {
  it('se abre sin error y muestra el proyecto de origen', async () => {
    const { errores, sufijo } = montar(ORIGEN);
    await nextTick();
    await nextTick();
    expect(errores.map(String)).toEqual([]);
    expect(sufijo).toHaveBeenCalled();
    expect(document.querySelector('[data-origen]')?.textContent).toContain('tienda.test');
    // El botón de crear la copia está presente.
    expect(document.querySelector('[data-crear]')).not.toBeNull();
  });

  it('sin proyecto de origen no se rompe', async () => {
    const { errores } = montar(null);
    await nextTick();
    await nextTick();
    expect(errores.map(String)).toEqual([]);
  });

  it('tras crear, la fase final ofrece deshacer y publicar con subdominio', async () => {
    const { copiarParaCliente } = montar(ORIGEN);
    await nextTick();
    await nextTick();
    const nombre = document.querySelector('[data-nombre] input') as HTMLInputElement;
    nombre.value = 'cliente-a';
    nombre.dispatchEvent(new Event('input'));
    await nextTick();
    const crear = document.querySelector('[data-crear]') as HTMLButtonElement;
    expect(crear.disabled).toBe(false);
    crear.click();
    await esperar();
    expect(copiarParaCliente).toHaveBeenCalled();
    expect(document.querySelector('[data-deshacer]')).not.toBeNull();
    expect(document.querySelector('[data-publicar-subdominio]')).not.toBeNull();
    expect(document.querySelector('[data-ver-proyecto]')).not.toBeNull();
  });

  it('«Publicar con subdominio…» no abre el túnel solo: queda a la vista, sin diálogo abierto', async () => {
    montar(ORIGEN);
    // Sitio nuevo de confianza: se puede publicar, pero el botón no abre nada por sí mismo.
    useSitios().aplicar([
      {
        ...ORIGEN,
        id: 'nuevo-1',
        nombre: 'cliente-a',
        dominio: 'cliente-a.test',
        confiado: true,
        datosReales: false,
      } as unknown as Sitio,
    ]);
    await esperar();
    const nombre = document.querySelector('[data-nombre] input') as HTMLInputElement;
    nombre.value = 'cliente-a';
    nombre.dispatchEvent(new Event('input'));
    await nextTick();
    (document.querySelector('[data-crear]') as HTMLButtonElement).click();
    await esperar();
    const publicar = document.querySelector('[data-publicar-subdominio]') as HTMLButtonElement;
    expect(publicar).not.toBeNull();
    expect(publicar.disabled).toBe(false);
    // El diálogo de túnel NO montó su contenido: no se abre (ni publica) sin pulsar el botón.
    expect(document.querySelector('[data-testid="tunel-token-fila"]')).toBeNull();
  });

  it('protección: si el sitio nuevo no se puede publicar, «Publicar…» sale desactivado', async () => {
    montar(ORIGEN);
    // El sitio nuevo queda en el store con la carpeta pendiente (copia a medias): no se puede publicar.
    useSitios().aplicar([
      {
        ...ORIGEN,
        id: 'nuevo-1',
        nombre: 'cliente-a',
        dominio: 'cliente-a.test',
        confiado: false,
        pendiente: true,
        datosReales: false,
      } as unknown as Sitio,
    ]);
    await esperar();
    const nombre = document.querySelector('[data-nombre] input') as HTMLInputElement;
    nombre.value = 'cliente-a';
    nombre.dispatchEvent(new Event('input'));
    await nextTick();
    (document.querySelector('[data-crear]') as HTMLButtonElement).click();
    await esperar();
    const publicar = document.querySelector('[data-publicar-subdominio]') as HTMLButtonElement;
    expect(publicar).not.toBeNull();
    expect(publicar.disabled).toBe(true);
  });

  it('un paso fallido ofrece «Corregir» y vuelve al formulario sin perder lo escrito', async () => {
    montar(ORIGEN, { estado: 'error', pasos: PASOS_ERROR });
    await nextTick();
    await nextTick();
    const nombre = document.querySelector('[data-nombre] input') as HTMLInputElement;
    nombre.value = 'cliente-a';
    nombre.dispatchEvent(new Event('input'));
    await nextTick();
    (document.querySelector('[data-crear]') as HTMLButtonElement).click();
    await esperar();
    // En un fallo: Corregir y Deshacer, pero NO Publicar (no hubo éxito).
    const corregir = document.querySelector('[data-corregir]') as HTMLButtonElement;
    expect(corregir).not.toBeNull();
    expect(document.querySelector('[data-deshacer]')).not.toBeNull();
    expect(document.querySelector('[data-publicar-subdominio]')).toBeNull();
    corregir.click();
    await esperar();
    // Vuelve al formulario con el nombre conservado y el botón principal pasa a «reanudar».
    const campo = document.querySelector('[data-nombre] input') as HTMLInputElement;
    expect(campo).not.toBeNull();
    expect(campo.value).toBe('cliente-a');
    expect(document.querySelector('[data-crear]')).not.toBeNull();
  });
});
