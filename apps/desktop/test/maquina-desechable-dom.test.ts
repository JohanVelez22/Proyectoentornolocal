// @vitest-environment happy-dom
import type { EstadoDesechables, ProgresoDesechable } from '@pel/core';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import MaquinaDesechable from '../src/renderer/componentes/herramientas/MaquinaDesechable.vue';
import { solicitudes } from '../src/renderer/composables/solicitudes';
import { textos } from '../src/renderer/i18n';

/** La API es falsa: aquí no se descarga ninguna imagen ni se abre QEMU. */
const t = textos.r21.desechable;
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  solicitudes.desechable = null;
});

const IDS = ['fedora', 'ubuntu', 'debian', 'arch'] as const;
const estadoDe = (o: Partial<EstadoDesechables> = {}, lista = true): EstadoDesechables => ({
  sistema: 'linux',
  virtualizacion: { estado: 'ok', motivo: null, orden: null },
  programa: { estado: 'ok', orden: null, utm: false },
  memoria: { estado: 'ok', gb: 16 },
  maquinas: IDS.map((id) => ({
    id,
    disponible: true,
    descargada: lista && id === 'ubuntu' ? { version: '26.04.1', bytes: 6e9 } : null,
    aMedias: 0,
    abierta: false,
  })),
  ...o,
});

async function montar(estado: EstadoDesechables) {
  let avisar: (p: ProgresoDesechable) => void = () => undefined;
  const sandbox = {
    desechables: vi.fn(async () => estado),
    desechableBuscar: vi.fn(async () => ({ version: '45', bytes: 2.9 * 1024 ** 3 })),
    desechableDescargar: vi.fn(() => new Promise(() => undefined)),
    desechableCancelar: vi.fn(async () => undefined),
    desechableBorrar: vi.fn(async () => undefined),
    desechableMostrar: vi.fn(async () => undefined),
    desechableAbrir: vi.fn(async () => undefined),
  };
  const sistema = { elegirCarpeta: vi.fn(async () => '/home/ana/instalador') };
  const on = vi.fn((_c: string, f: typeof avisar) => {
    avisar = f;
    return () => undefined;
  });
  (window as unknown as { entorno: unknown }).entorno = { sandbox, sistema, on };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(MaquinaDesechable))),
      ),
  });
  app.mount(el);
  montados.push({ app, el });
  await vi.waitFor(() =>
    expect(el.querySelector('[data-testid="desechable-pasos"]')).not.toBeNull(),
  );
  return { el, sandbox, sistema, avisar: (p: ProgresoDesechable) => avisar(p) };
}
const q = (id: string): HTMLElement | null =>
  document.body.querySelector<HTMLElement>(`[data-testid="${id}"]`);
const clic = async (e: Element | null): Promise<void> => {
  expect(e).not.toBeNull();
  (e as HTMLElement).click();
  for (let i = 0; i < 5; i++) await nextTick();
};

describe('Máquina desechable en Linux y macOS', () => {
  it('sin QEMU no deja abrir y da la orden para instalarlo', async () => {
    const { el } = await montar(
      estadoDe({ programa: { estado: 'falta', orden: 'sudo dnf install qemu', utm: false } }),
    );
    expect(q('desechable-orden-qemu')?.textContent).toContain('sudo dnf install qemu');
    expect(q('desechable-abrir')).toBeNull();
    expect(el.textContent).toContain(t.pasos.equipo.hecho);
  });

  it('dice qué le falta al equipo', async () => {
    const { el } = await montar(
      estadoDe({
        virtualizacion: { estado: 'falta', motivo: 'sin-permiso', orden: 'sudo usermod -aG kvm x' },
      }),
    );
    expect(el.textContent).toContain(t.sinPermiso);
    expect(q('desechable-orden-permiso')?.textContent).toContain('usermod');
    expect(q('desechable-abrir')).toBeNull();
  });

  it('muestra el tamaño, el avance de la descarga y permite cancelarla', async () => {
    const { sandbox, avisar } = await montar(estadoDe({}, false));
    await vi.waitFor(() => expect(q('desechable-descargar')?.textContent).toContain('2'));
    await clic(q('desechable-descargar'));
    expect(sandbox.desechableDescargar).toHaveBeenCalledExactlyOnceWith('fedora');
    avisar({ id: 'fedora', fase: 'descargando', recibidos: 50, total: 100 });
    await nextTick();
    expect(q('desechable-avance')?.innerHTML).toContain('50');
    await clic(q('desechable-cancelar'));
    expect(sandbox.desechableCancelar).toHaveBeenCalledExactlyOnceWith('fedora');
  });

  it('con todo listo abre la que ya está descargada, vacía y sin red', async () => {
    const { sandbox } = await montar(estadoDe());
    await vi.waitFor(() => expect(q('desechable-abrir')).not.toBeNull());
    await clic(q('desechable-abrir'));
    expect(sandbox.desechableAbrir).toHaveBeenCalledExactlyOnceWith('ubuntu', false, null, null);
  });

  it('desde un proyecto usa su carpeta sin volver a elegirla', async () => {
    solicitudes.desechable = { id: 's1', nombre: 'Tienda' };
    const { sandbox } = await montar(estadoDe());
    await vi.waitFor(() => expect(q('desechable-carpeta')?.textContent).toContain('Tienda'));
    await clic(q('desechable-abrir'));
    expect(sandbox.desechableAbrir).toHaveBeenCalledExactlyOnceWith('ubuntu', false, null, 's1');
    expect(solicitudes.desechable).toBeNull();
  });

  it('con UTM en Mac explica cómo usar allí la misma imagen', async () => {
    await montar(estadoDe({ sistema: 'mac', programa: { estado: 'ok', orden: null, utm: true } }));
    expect(q('desechable-utm')?.querySelectorAll('li')).toHaveLength(4);
  });
});
