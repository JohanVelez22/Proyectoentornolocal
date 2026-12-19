// @vitest-environment happy-dom
import type { AccionZenPas } from '@pel/core';
import { NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createPinia, setActivePinia } from 'pinia';
import { createApp, h, nextTick, type App, type Component } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PanelMotores from '../src/renderer/componentes/contenedores/PanelMotores.vue';
import GuiaEntorno from '../src/renderer/componentes/GuiaEntorno.vue';
import MenuDesplegable from '../src/renderer/componentes/MenuDesplegable.vue';
import TarjetaAccionZenPas from '../src/renderer/componentes/TarjetaAccionZenPas.vue';
import { usePestanaPedida } from '../src/renderer/composables/pestanaPedida';
import { solicitudes } from '../src/renderer/composables/solicitudes';
import { textos } from '../src/renderer/i18n';
import { useLobo, type PropuestaZenPas } from '../src/renderer/stores/lobo';
import { destinoDe, hacerAccion } from '../src/renderer/utilidades/accionesZenPas';
import { colocarMenu } from '../src/renderer/utilidades/colocarMenu';

/** Ronda del 17 de diciembre: Zen-Pas hace cosas, motores de contenedores, guía y menús. */
const t = textos.r17;
const montados: { app: App; el: HTMLElement }[] = [];
const vacia = { render: () => null };
let router: ReturnType<typeof createRouter>;

function montar(c: Component, props: Record<string, unknown>): HTMLElement {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () => h(NMessageProvider, null, () => h(c, props))),
  });
  router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: vacia },
      { path: '/herramientas', name: 'herramientas', component: vacia },
    ],
  });
  app.use(createPinia());
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  return el;
}
const clic = (el: HTMLElement, id: string): void =>
  (el.querySelector(`[data-testid="${id}"]`) as HTMLButtonElement).click();

const agenda = { crearRecordatorio: vi.fn(), crearNota: vi.fn(), crearEvento: vi.fn() };
const reloj = { crearAlarma: vi.fn(), crearTemporizador: vi.fn() };
const servicios = { iniciar: vi.fn(), detener: vi.fn() };

beforeEach(() => {
  setActivePinia(createPinia());
  for (const g of [agenda, reloj, servicios])
    for (const f of Object.values(g)) f.mockReset().mockResolvedValue(undefined);
  (window as unknown as { entorno: unknown }).entorno = { agenda, reloj, servicios };
});
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  solicitudes.herramienta = null;
  solicitudes.pestanaHerramienta = null;
});

const MANANA = Date.now() + 86_400_000;
const recordatorio: AccionZenPas = {
  tipo: 'recordatorio',
  titulo: 'Llamar a Ana',
  cuando: MANANA,
  repetir: 'ninguna',
};
const nota: AccionZenPas = { tipo: 'nota', titulo: 'Café', cuerpo: 'Comprar café' };

describe('Zen-Pas: la tarjeta de lo que propone', () => {
  it('pendiente: enseña qué es y pide confirmar; no hace nada por su cuenta', async () => {
    const hacer = vi.fn();
    const descartar = vi.fn();
    const el = montar(TarjetaAccionZenPas, {
      propuesta: { accion: recordatorio, estado: 'pendiente' },
      onHacer: hacer,
      onDescartar: descartar,
    });
    expect(el.textContent).toContain('Llamar a Ana');
    expect(el.textContent).toContain(t.zenpas.tipos.recordatorio);
    expect(agenda.crearRecordatorio).not.toHaveBeenCalled();
    clic(el, 'zenpas-hacer');
    clic(el, 'zenpas-descartar');
    expect(hacer).toHaveBeenCalledOnce();
    expect(descartar).toHaveBeenCalledOnce();
  });

  it('hecho: dice la ruta y «Ver» lleva a esa pestaña exacta', async () => {
    const el = montar(TarjetaAccionZenPas, { propuesta: { accion: nota, estado: 'hecho' } });
    expect(el.textContent).toContain(textos.agenda.pestanas.notas);
    clic(el, 'zenpas-ver');
    expect(solicitudes.herramienta).toBe('agenda');
    expect(solicitudes.pestanaHerramienta).toBe('notas');
    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('herramientas'));
  });

  it('un servicio que no está instalado ofrece instalarlo, no iniciarlo', () => {
    const el = montar(TarjetaAccionZenPas, {
      propuesta: {
        accion: { tipo: 'servicio', id: 'redis', operacion: 'iniciar' },
        estado: 'pendiente',
      },
    });
    expect(el.querySelector('[data-testid="zenpas-hacer"]')).toBeNull();
    expect(el.textContent).toContain(t.zenpas.servicioAusente);
  });

  it('si ya existe algo muy parecido lo dice, lleva a verlo y solo crea otro si se insiste', async () => {
    const estado = {
      recordatorios: [{ id: 'r1', titulo: 'llamar a ana', proximo: MANANA - 3_600_000 }],
      eventos: [],
      notas: [],
    };
    (window as unknown as { entorno: unknown }).entorno = {
      on: () => () => undefined,
      agenda: {
        ...agenda,
        estado: vi.fn().mockResolvedValue(estado),
        googleEventos: vi.fn().mockResolvedValue([]),
      },
      reloj: { ...reloj, estado: vi.fn().mockRejectedValue(new Error('sin reloj')) },
      servicios,
    };
    const hacer = vi.fn();
    const el = montar(TarjetaAccionZenPas, {
      propuesta: { accion: recordatorio, estado: 'pendiente' },
      onHacer: hacer,
    });
    await vi.waitFor(() =>
      expect(el.querySelector('[data-testid="zenpas-ya-existe"]')).not.toBeNull(),
    );
    expect(el.textContent).toContain('llamar a ana');
    expect(el.querySelector('[data-testid="zenpas-hacer"]')!.textContent).toContain(
      textos.r19.bot.deTodosModos,
    );
    expect(hacer).not.toHaveBeenCalled();
    clic(el, 'zenpas-ver-existente');
    expect(solicitudes.pestanaHerramienta).toBe('recordatorios');
  });

  it('cada acción dice dónde queda', () => {
    const alarma: AccionZenPas = { tipo: 'alarma', hora: '07:00', etiqueta: '' };
    expect(destinoDe(alarma).ruta.split(' › ')).toHaveLength(3);
    expect(destinoDe(alarma).herramienta).toEqual({ id: 'reloj', pestana: 'alarmas' });
    expect(destinoDe(recordatorio).herramienta?.pestana).toBe('recordatorios');
  });
});

describe('Zen-Pas: confirmar', () => {
  function conPropuesta(accion: AccionZenPas) {
    const lobo = useLobo();
    const p: PropuestaZenPas = { accion, estado: 'pendiente' };
    lobo.mensajes.push({ id: 900, propuestas: [p] } as never);
    return { lobo, ver: () => lobo.mensajes.find((m) => m.id === 900)!.propuestas![0]! };
  }

  it('dos clics seguidos crean una sola nota', async () => {
    const { lobo, ver } = conPropuesta(nota);
    await Promise.all([lobo.confirmarPropuesta(900, 0), lobo.confirmarPropuesta(900, 0)]);
    await lobo.confirmarPropuesta(900, 0);
    expect(agenda.crearNota).toHaveBeenCalledOnce();
    expect(ver().estado).toBe('hecho');
  });

  it('si falla lo dice y se puede reintentar', async () => {
    agenda.crearNota.mockRejectedValueOnce(new Error('sin sitio'));
    const { lobo, ver } = conPropuesta(nota);
    await lobo.confirmarPropuesta(900, 0);
    expect(ver().estado).toBe('error');
    expect(ver().error).toBeTruthy();
    await lobo.confirmarPropuesta(900, 0);
    expect(ver().estado).toBe('hecho');
  });

  it('descartada ya no se puede hacer', async () => {
    const { lobo, ver } = conPropuesta(nota);
    lobo.descartarPropuesta(900, 0);
    await lobo.confirmarPropuesta(900, 0);
    expect(ver().estado).toBe('descartada');
    expect(agenda.crearNota).not.toHaveBeenCalled();
  });

  it('una hora que ya pasó no se guarda', async () => {
    await expect(hacerAccion({ ...recordatorio, cuando: Date.now() - 1 })).rejects.toThrow(
      t.zenpas.paso,
    );
    expect(agenda.crearRecordatorio).not.toHaveBeenCalled();
  });

  it('reiniciar detiene y luego inicia', async () => {
    const orden: string[] = [];
    servicios.detener.mockImplementation(async () => void orden.push('detener'));
    servicios.iniciar.mockImplementation(async () => void orden.push('iniciar'));
    await hacerAccion({ tipo: 'servicio', id: 'redis', operacion: 'reiniciar' });
    expect(orden).toEqual(['detener', 'iniciar']);
  });
});

describe('pestaña pedida desde otra pantalla', () => {
  it('vale al abrir y con la herramienta ya abierta; ignora las que no existen', async () => {
    solicitudes.pestanaHerramienta = 'notas';
    let pestana!: ReturnType<typeof usePestanaPedida>;
    montar(
      {
        setup() {
          pestana = usePestanaPedida('hoy', ['hoy', 'notas', 'calendario']);
          return () => null;
        },
      },
      {},
    );
    expect(pestana.value).toBe('notas');
    expect(solicitudes.pestanaHerramienta).toBeNull();
    solicitudes.pestanaHerramienta = 'calendario';
    await nextTick();
    expect(pestana.value).toBe('calendario');
    solicitudes.pestanaHerramienta = 'inventada';
    await nextTick();
    expect(pestana.value).toBe('calendario');
  });
});

describe('contenedores: Docker y Podman, cada uno con su tarjeta', () => {
  const docker = {
    motor: 'docker',
    ruta: 'C:/x/docker.exe',
    version: '29.5.3',
    responde: true,
    instalar: '',
  };
  const podman = { motor: 'podman', ruta: null, version: null, responde: false, instalar: '' };

  it('se ven las dos aunque falte una; la que falta se prepara', () => {
    const preparar = vi.fn();
    const el = montar(PanelMotores, {
      motores: [docker, podman],
      motor: 'docker',
      onPreparar: preparar,
    });
    expect(el.querySelectorAll('article')).toHaveLength(2);
    expect(
      el.querySelector('[data-testid="motor-docker"] [data-testid="motor-en-uso"]'),
    ).not.toBeNull();
    expect(el.querySelector('[data-testid="motor-podman"]')!.textContent).toContain(
      textos.instalaciones.winget.noInstalado,
    );
    clic(el, 'motor-preparar-podman');
    expect(preparar).toHaveBeenCalledWith('podman');
  });

  it('un clic en cualquier parte de la tarjeta la elige, y la marcada es la elegida (19 dic)', () => {
    const seleccionar = vi.fn();
    const preparar = vi.fn();
    const el = montar(PanelMotores, {
      motores: [docker, podman],
      motor: 'docker',
      seleccionado: 'podman',
      onSeleccionar: seleccionar,
      onPreparar: preparar,
    });
    const tarjeta = (m: string) => el.querySelector<HTMLElement>(`[data-testid="motor-${m}"]`)!;
    expect(tarjeta('podman').getAttribute('aria-current')).toBe('true');
    expect(tarjeta('docker').getAttribute('aria-current')).toBeNull();
    expect(tarjeta('podman').textContent).toContain(textos.p3.contenedores.motor.podmanTexto);
    tarjeta('docker').querySelector('p')!.click();
    expect(seleccionar).toHaveBeenCalledWith('docker');
    // El botón de dentro hace lo suyo una sola vez: no se cuenta también como clic en la tarjeta.
    clic(el, 'motor-preparar-podman');
    expect(preparar).toHaveBeenCalledTimes(1);
    expect(seleccionar).toHaveBeenCalledTimes(1);
  });

  it('con los dos en marcha se elige el otro', () => {
    const elegir = vi.fn();
    const el = montar(PanelMotores, {
      motores: [docker, { ...podman, ruta: 'C:/x/podman.exe', responde: true }],
      motor: 'docker',
      onElegir: elegir,
    });
    clic(el, 'motor-usar-podman');
    expect(elegir).toHaveBeenCalledWith('podman');
  });
});

describe('primeros pasos en recuadros', () => {
  it('los cuatro llevan nombre, para qué sirve y en qué va', () => {
    const el = montar(GuiaEntorno, {
      hechos: { servidor: true, stack: false, https: false, sitio: false },
    });
    const pasos = [...el.querySelectorAll('[data-guia-paso]')];
    expect(pasos).toHaveLength(4);
    for (const p of pasos) expect(p.querySelector('.guia-que')!.textContent).toBeTruthy();
    expect(pasos.map((p) => p.querySelector('.guia-estado')!.textContent)).toEqual([
      textos.primerosPasos.hecho,
      t.inicio.siguiente,
      t.inicio.pendiente,
      t.inicio.pendiente,
    ]);
  });
});

describe('los menús no se cortan', () => {
  const ventana = { ancho: 1280, alto: 800 };
  const boton = (left: number, top: number) => ({ left, right: left + 32, top, bottom: top + 32 });

  it('pegado a la izquierda abre hacia la derecha aunque prefiera el final', () => {
    expect(colocarMenu(boton(250, 200), ventana, { alFinal: true, opciones: 5 }).colocacion).toBe(
      'bottom-start',
    );
  });
  it('pegado a la derecha abre hacia la izquierda', () => {
    expect(colocarMenu(boton(1230, 200), ventana, { alFinal: false, opciones: 5 }).colocacion).toBe(
      'bottom-end',
    );
  });
  it('el menú montado mide su botón al abrirse y acorta la lista que no cabe', async () => {
    const opciones = Array.from({ length: 60 }, (_, i) => ({ key: i, label: `Opción ${i}` }));
    const rect = vi
      .spyOn(HTMLButtonElement.prototype, 'getBoundingClientRect')
      .mockReturnValue({ left: 250, right: 282, top: 300, bottom: 332 } as DOMRect);
    const el = montar(
      {
        render: () =>
          h(
            MenuDesplegable,
            { trigger: 'click', options: opciones, alinearFin: true },
            { default: () => h('button', { id: 'abre' }, 'Abrir') },
          ),
      },
      {},
    );
    (el.querySelector('#abre') as HTMLButtonElement).click();
    await vi.waitFor(() => expect(document.querySelector('.n-dropdown-menu')).not.toBeNull());
    const menu = document.querySelector<HTMLElement>('.n-dropdown-menu')!;
    expect(rect).toHaveBeenCalled();
    const tope = Number.parseInt(menu.style.maxHeight, 10);
    expect(tope).toBeGreaterThan(0);
    expect(tope).toBeLessThanOrEqual(window.innerHeight - 332);
    rect.mockRestore();
  });
  it('abajo del todo abre hacia arriba, y una lista larga se desplaza', () => {
    const c = colocarMenu(boton(600, 750), ventana, { alFinal: false, opciones: 60 });
    expect(c.colocacion).toBe('top-start');
    expect(c.alto).toBeLessThanOrEqual(750);
  });
});
