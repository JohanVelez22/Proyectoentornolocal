// @vitest-environment happy-dom
import { createPinia, setActivePinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, type App, type Component } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import AperturaSitio from '../src/renderer/componentes/AperturaSitio.vue';
import AsistenteReceta from '../src/renderer/componentes/AsistenteReceta.vue';
import PermisoDominios from '../src/renderer/componentes/PermisoDominios.vue';
import { solicitudes } from '../src/renderer/composables/solicitudes';
import { useLobo } from '../src/renderer/stores/lobo';
import { useSitios } from '../src/renderer/stores/sitios';

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  solicitudes.proyecto = null;
  vi.restoreAllMocks();
});

const sitio = {
  id: 's1',
  nombre: 'Tienda',
  dominio: 'tienda.test',
  carpeta: 'C:\\p\\tienda',
  procesos: [{ id: 'servidor', proxy: true, puerto: 8000 }],
};

async function montar(
  c: Component,
  props: Record<string, unknown>,
  entorno: Record<string, unknown>,
) {
  const pinia = createPinia();
  setActivePinia(pinia);
  (window as unknown as { entorno: unknown }).entorno = {
    on: vi.fn(() => () => undefined),
    ...entorno,
  };
  useSitios(pinia).lista = [sitio] as never;
  const pagina = { template: '<i/>', render: () => null };
  const router = createRouter({
    history: createMemoryHistory(),
    routes: ['inicio', 'proyectos', 'servicios', 'herramientas'].map((name) => ({
      path: name === 'inicio' ? '/' : `/${name}`,
      name,
      component: pagina,
    })),
  });
  await router.push('/');
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(c, props))),
      ),
  });
  app.use(pinia).use(router);
  app.mount(el);
  montados.push({ app, el });
  return { router, pinia };
}
const q = (s: string): HTMLElement | null => document.querySelector(s);
const pulsar = async (s: string): Promise<void> => {
  await vi.waitFor(() => expect(q(s)).not.toBeNull());
  q(s)!.click();
};

const conBloqueos = (...listas: unknown[][]) => {
  const f = vi.fn(async () => ({ url: 'https://tienda.test/', bloqueos: [] as unknown[] }));
  for (const bloqueos of listas) {
    f.mockResolvedValueOnce({ url: 'https://tienda.test/', bloqueos });
  }
  return f;
};

describe('¿Abre el sitio?', () => {
  it('si la comprobación misma falla, lo dice y ofrece reparar, reintentar y pedir ayuda', async () => {
    const comprobarSitio = vi
      .fn()
      .mockRejectedValueOnce(new Error('sin conexión con el núcleo'))
      .mockResolvedValue({ url: 'https://tienda.test/', bloqueos: [] });
    await montar(AperturaSitio, { sitioId: 's1' }, { primerosPasos: { comprobarSitio } });
    await vi.waitFor(() =>
      expect(q('[data-error-comprobar]')?.textContent).toContain('sin conexión con el núcleo'),
    );
    expect(q('[data-error-comprobar] [data-reparar]')).not.toBeNull();
    expect(q('[data-error-comprobar] [data-preguntar]')).not.toBeNull();
    await pulsar('[data-error-comprobar] [data-comprobar]');
    await vi.waitFor(() => expect(q('[data-proyecto-listo]')).not.toBeNull());
  });

  it('abre bien: lo dice con la dirección', async () => {
    await montar(
      AperturaSitio,
      { sitioId: 's1' },
      { primerosPasos: { comprobarSitio: conBloqueos() } },
    );
    await vi.waitFor(() =>
      expect(q('[data-proyecto-listo]')?.textContent).toContain('https://tienda.test/'),
    );
  });

  it('un 404 por la carpeta: lo explica y lleva a editar ese sitio', async () => {
    const ir = vi.fn();
    const { router } = await montar(
      AperturaSitio,
      { sitioId: 's1', onIr: ir },
      {
        primerosPasos: {
          comprobarSitio: conBloqueos([{ tipo: 'respuesta', causa: 'carpeta', estado: 404 }]),
        },
      },
    );
    await vi.waitFor(() => expect(q('[data-bloqueo="respuesta"]')).not.toBeNull());
    const texto = q('[data-bloqueo="respuesta"]')!.textContent!;
    expect(texto).toContain('404');
    expect(texto).toContain('carpeta pública');
    await pulsar('[data-arreglar]');
    expect(ir).toHaveBeenCalledTimes(1);
    expect(solicitudes.proyecto).toEqual({ id: 's1', accion: 'editar' });
    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('proyectos'));
  });

  it('el servidor del proyecto apagado se enciende ahí mismo y se vuelve a comprobar', async () => {
    const iniciar = vi.fn(async () => undefined);
    const comprobarSitio = conBloqueos([{ tipo: 'respuesta', causa: 'proceso', estado: 502 }]);
    await montar(
      AperturaSitio,
      { sitioId: 's1' },
      { primerosPasos: { comprobarSitio }, procesos: { iniciar } },
    );
    await pulsar('[data-arreglar]');
    await vi.waitFor(() => expect(q('[data-proyecto-listo]')).not.toBeNull());
    expect(iniciar).toHaveBeenCalledWith('s1', 'servidor');
    expect(comprobarSitio).toHaveBeenCalledTimes(2);
  });

  it('un puerto de otro programa: dice qué hará, lo hace y vuelve a comprobar', async () => {
    const bloqueo = { tipo: 'puerto', puerto: 80, programa: 'otro.exe' };
    const revisar = vi.fn(async () => [
      {
        id: 'puertos:80',
        reparacion: { id: 'cambiar-puerto', codigo: 'doctor.reparaciones.cambiar_puerto' },
      },
    ]);
    const repararPuerto = vi.fn(async () => ({ ok: true }));
    const reparar = vi.fn(async () => ({
      pasos: [],
      comprobacion: { url: 'https://tienda.test/', bloqueos: [] },
    }));
    await montar(
      AperturaSitio,
      { sitioId: 's1' },
      {
        primerosPasos: { comprobarSitio: conBloqueos([bloqueo]), reparar },
        doctor: { revisar, reparar: repararPuerto },
      },
    );
    await pulsar('[data-arreglar]');
    await pulsar('.n-dialog__action .n-button--warning-type');
    await vi.waitFor(() => expect(q('[data-proyecto-listo]')).not.toBeNull());
    expect(repararPuerto).toHaveBeenCalledWith('puertos:80', true);
  });

  it('si el Doctor ya no ve a nadie en el puerto, se repara sin preguntar nada', async () => {
    const reparar = vi.fn(async () => ({
      pasos: [],
      comprobacion: { url: 'https://tienda.test/', bloqueos: [] },
    }));
    await montar(
      AperturaSitio,
      { sitioId: 's1' },
      {
        primerosPasos: {
          comprobarSitio: conBloqueos([{ tipo: 'puerto', puerto: 80, programa: 'x' }]),
          reparar,
        },
        doctor: { revisar: vi.fn(async () => []) },
      },
    );
    await pulsar('[data-reparar]');
    await vi.waitFor(() => expect(q('[data-proyecto-listo]')).not.toBeNull());
    expect(reparar).toHaveBeenCalledWith('s1');
  });

  it('un error del código del proyecto se lleva a «Editar con IA» con lo que se vio', async () => {
    await montar(
      AperturaSitio,
      { sitioId: 's1' },
      {
        primerosPasos: {
          comprobarSitio: conBloqueos([
            { tipo: 'respuesta', causa: 'error_proyecto', estado: 500 },
          ]),
        },
      },
    );
    await pulsar('[data-corregir-ia]');
    expect(solicitudes.editarIa).toMatchObject({ sitioId: 's1' });
    expect(solicitudes.editarIa?.texto).toContain('500');
    solicitudes.editarIa = null;
    solicitudes.herramienta = null;
  });

  it('preguntar a Zen-Pas deja escrito el problema, sin enviarlo', async () => {
    const { pinia } = await montar(
      AperturaSitio,
      { sitioId: 's1' },
      {
        primerosPasos: {
          comprobarSitio: conBloqueos([{ tipo: 'respuesta', causa: 'base_falta', estado: 500 }]),
        },
      },
    );
    await pulsar('[data-preguntar]');
    const borrador = useLobo(pinia).borrador;
    expect(borrador).toContain('tienda.test');
    expect(borrador).toContain('500');
  });
});

describe('Permiso único de dominios', () => {
  it('se da con un clic y en los asistentes desaparece', async () => {
    let dado = false;
    const cambiarPermiso = vi.fn(async (d: boolean) => ((dado = d), true));
    await montar(
      PermisoDominios,
      { soloFalta: true },
      { hosts: { permiso: async () => ({ disponible: true, dado }), cambiarPermiso } },
    );
    await pulsar('[data-dar-permiso]');
    await vi.waitFor(() => expect(q('[data-permiso-dominios]')).toBeNull());
    expect(cambiarPermiso).toHaveBeenCalledWith(true);
  });

  it('donde el sistema no lo admite no se pinta', async () => {
    const permiso = vi.fn(async () => ({ disponible: false, dado: false }));
    await montar(PermisoDominios, {}, { hosts: { permiso } });
    await vi.waitFor(() => expect(permiso).toHaveBeenCalled());
    expect(q('[data-permiso-dominios]')).toBeNull();
  });
});

describe('Agregar un proyecto que ya existe en un equipo al que le falta algo', () => {
  it('pide a la receta lo que necesita, ofrece instalarlo y mientras no deja montar', async () => {
    const instalados: Record<string, string[]> = { php: ['8.4'], node: [] };
    const requisitosReceta = vi.fn(async () => [
      {
        servicio: 'node',
        estado: instalados['node']!.length ? 'listo' : 'instalar',
        version: '24.1.0',
        rama: '24',
        bytes: null,
      },
    ]);
    const instalar = vi.fn(async ({ servicio }: { servicio: string }) => {
      instalados[servicio] = ['24.1.0'];
    });
    const leer = async (s: string): Promise<string[]> => instalados[s] ?? [];
    await montar(
      AsistenteReceta,
      { objetivo: { modo: 'nuevo', carpeta: 'C:\\p\\otra', remoto: null } },
      {
        hosts: { permiso: async () => ({ disponible: false, dado: false }) },
        runtimes: { instalados: leer },
        instalador: { instalados: leer, instalar },
        sitios: { listar: async () => [], sufijo: async () => 'test' },
        proyectos: {
          requisitosReceta,
          recetaPorDefecto: async () => ({
            carpeta: 'C:\\p\\otra',
            receta: [{ id: 'npm-ci', tipo: 'npm-ci', titulo: 'npm ci' }],
            raices: [],
            deteccion: {
              tipo: 'laravel',
              php: '8.4',
              dominioSugerido: 'otra.test',
              servicios: [],
              tienePackageJson: true,
              puertoProxy: null,
            },
          }),
        },
      },
    );
    await vi.waitFor(() => expect(q('[data-requisitos-receta]')).not.toBeNull());
    expect(requisitosReceta).toHaveBeenCalledWith(
      expect.objectContaining({ tipo: 'laravel', motores: [] }),
    );
    await pulsar('[data-instalar-falta]');
    await vi.waitFor(() => expect(q('[data-requisitos-receta]')).toBeNull());
    expect(instalar).toHaveBeenCalledWith({ servicio: 'node', version: '24.1.0' });
  });
});
