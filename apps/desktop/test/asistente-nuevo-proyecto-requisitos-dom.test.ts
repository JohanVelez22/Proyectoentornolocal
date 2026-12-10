// @vitest-environment happy-dom
import { createPinia, setActivePinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import AsistenteNuevoProyecto from '../src/renderer/componentes/AsistenteNuevoProyecto.vue';
import { useServicios } from '../src/renderer/stores/servicios';

// «Cuando se crea un proyecto, en otro equipo no instaló Composer»: en un equipo limpio el
// asistente dejaba crear un Laravel sin Composer y la receta fallaba a la mitad. Ahora el resumen
// dice qué falta, lo instala en un paso (filas que se ponen en verde) y solo entonces deja crear.
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const fila = (servicio: string, estado: string, version: string | null, rama: string | null) => ({
  servicio,
  estado,
  version,
  rama,
  bytes: null,
});

async function abrirEquipoLimpio(o: { falloPhp?: boolean } = {}) {
  const pinia = createPinia();
  setActivePinia(pinia);
  const instalados: Record<string, string[]> = { php: [], nginx: [], composer: [] };
  let falloPhp = o.falloPhp === true;
  const instalar = vi.fn(async ({ servicio }: { servicio: string; version: string }) => {
    if (servicio === 'php' && falloPhp) {
      falloPhp = false;
      throw Object.assign(new Error('La huella no coincide'), { codigo: 'x.y' });
    }
    instalados[servicio] = [servicio === 'php' ? '8.4' : '1.0'];
    return { servicio };
  });
  const composerInstalar = vi.fn(async () => {
    instalados['composer'] = ['2.9.0'];
  });
  const cambiarPhp = vi.fn(async () => undefined);
  const requisitos = vi.fn(async () => [
    fila('nginx', instalados['nginx']!.length ? 'listo' : 'instalar', '1.28.0', '1.28'),
    fila('php', instalados['php']!.length ? 'listo' : 'instalar', '8.4.10', '8.4'),
    fila('composer', instalados['composer']!.length ? 'listo' : 'instalar', '2.9.0', '2.9'),
  ]);
  (window as unknown as { entorno: unknown }).entorno = {
    on: vi.fn(() => () => undefined),
    plantillas: { lista: vi.fn(async () => []) },
    instalador: {
      instalados: vi.fn(async (id: string) => instalados[id] ?? []),
      instalar,
    },
    composer: { instalar: composerInstalar, cambiarPhpPorDefecto: cambiarPhp },
    proyectos: { requisitos, huellaWordpress: vi.fn(async () => 'a'.repeat(40)) },
    servicios: { estados: vi.fn(async () => []) },
    sitios: { listar: vi.fn(async () => []), sufijo: vi.fn(async () => 'test') },
    sistema: { elegirCarpeta: vi.fn(async () => 'C:\\Proyectos') },
    terminal: { disponibles: vi.fn(async () => ({ disponibles: [], porDefecto: null })) },
  };
  const servicios = useServicios(pinia);
  servicios.instalados = { php: [] } as never;
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/', component: { render: () => null } }],
  });
  await router.push('/');
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () =>
          h(NDialogProvider, null, () => h(AsistenteNuevoProyecto, { show: true })),
        ),
      ),
  });
  app.use(pinia).use(router);
  app.mount(el);
  montados.push({ app, el });
  return { instalar, composerInstalar, cambiarPhp, requisitos };
}

const boton = (texto: string): HTMLButtonElement =>
  [...document.querySelectorAll('button')].find((b) =>
    b.textContent?.includes(texto),
  ) as HTMLButtonElement;

async function irAlResumen(): Promise<void> {
  await vi.waitFor(() => expect(boton('Siguiente')).toBeDefined());
  boton('Siguiente').click();
  await vi.waitFor(() => expect(document.querySelector('.datos')).not.toBeNull());
  const input = document.querySelector('.datos input') as HTMLInputElement;
  input.value = 'tienda';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  boton('Elegir carpeta').click();
  // Sin PHP instalado no se frena aquí: se instalará en el resumen.
  await vi.waitFor(() =>
    expect(document.querySelector('[data-php-se-instalara]')?.textContent).toContain('PHP'),
  );
  await vi.waitFor(() => expect(boton('Siguiente').disabled).toBe(false));
  boton('Siguiente').click();
  await vi.waitFor(() => expect(document.querySelector('[data-requisitos]')).not.toBeNull());
  await vi.waitFor(() => expect(document.querySelectorAll('[data-requisito]').length).toBe(3));
}

const estados = (): Record<string, string | null> =>
  Object.fromEntries(
    [...document.querySelectorAll('[data-requisito]')].map((e) => [
      e.getAttribute('data-requisito'),
      e.getAttribute('data-estado'),
    ]),
  );

describe('Nuevo proyecto en un equipo limpio', () => {
  it('Laravel: dice qué falta, lo instala en orden y solo entonces deja crear', async () => {
    const m = await abrirEquipoLimpio();
    await irAlResumen();
    expect(estados()).toEqual({ nginx: 'instalar', php: 'instalar', composer: 'instalar' });
    expect(boton('Crear proyecto').disabled).toBe(true);

    (document.querySelector('[data-instalar-falta]') as HTMLButtonElement).click();
    await vi.waitFor(() =>
      expect(document.querySelector('[data-requisitos-listos]')).not.toBeNull(),
    );
    expect(estados()).toEqual({ nginx: 'listo', php: 'listo', composer: 'listo' });
    // Servidor web, PHP y después Composer (por su propia acción, que deja `composer` en la terminal).
    expect(m.instalar.mock.calls.map((c) => c[0].servicio)).toEqual(['nginx', 'php']);
    expect(m.composerInstalar).toHaveBeenCalledTimes(1);
    expect(m.cambiarPhp).toHaveBeenCalledWith('8.4');
    await vi.waitFor(() => expect(boton('Crear proyecto').disabled).toBe(false));
  });

  it('si una instalación falla se ve la causa, se reintenta solo esa y no se deja crear antes', async () => {
    const m = await abrirEquipoLimpio({ falloPhp: true });
    await irAlResumen();
    (document.querySelector('[data-instalar-falta]') as HTMLButtonElement).click();
    await vi.waitFor(() => expect(estados()['php']).toBe('error'));
    expect(document.querySelector('[data-requisito="php"]')!.textContent).toContain(
      'La huella no coincide',
    );
    expect(estados()['nginx']).toBe('listo');
    expect(estados()['composer']).toBe('listo');
    expect(boton('Crear proyecto').disabled).toBe(true);

    (document.querySelector('[data-reintentar-requisito]') as HTMLButtonElement).click();
    await vi.waitFor(() => expect(estados()['php']).toBe('listo'));
    // Solo se repitió PHP: Nginx no se volvió a instalar.
    expect(m.instalar.mock.calls.map((c) => c[0].servicio)).toEqual(['nginx', 'php', 'php']);
    await nextTick();
    await vi.waitFor(() => expect(boton('Crear proyecto').disabled).toBe(false));
  });
});
