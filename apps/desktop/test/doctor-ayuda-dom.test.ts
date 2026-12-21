// @vitest-environment happy-dom
import { createPinia, setActivePinia } from 'pinia';
import { createApp, h, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import TarjetaHallazgo from '../src/renderer/componentes/TarjetaHallazgo.vue';
import { useDoctor } from '../src/renderer/stores/doctor';
import type { Hallazgo } from '../src/shared/api';

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  vi.useRealTimers();
});
function montar(hallazgo: Hallazgo, eventos: Record<string, unknown> = {}): HTMLElement {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const pinia = createPinia();
  setActivePinia(pinia);
  const app = createApp({ render: () => h(TarjetaHallazgo, { hallazgo, ...eventos }) });
  app.use(pinia);
  app.mount(el);
  montados.push({ app, el });
  return el;
}
const antivirus = {
  id: 'antivirus:datos',
  revision: 'antivirus',
  gravedad: 'info',
  codigo: 'doctor.antivirus_sin_exclusion',
  evidencia: { codigo: 'texto', datos: { texto: 'x' } },
  reparacion: {
    codigo: 'doctor.reparaciones.excluir_antivirus',
    requiereAdmin: true,
    soloInforma: true,
    comandoManual: "Add-MpPreference -ExclusionPath 'C:\\Proyectos demo'",
  },
} as unknown as Hallazgo;
const boton = (el: HTMLElement, id: string): HTMLButtonElement =>
  el.querySelector<HTMLButtonElement>(`[data-testid="${id}"]`)!;

describe('Doctor: ayuda en cada hallazgo', () => {
  it('el antivirus ofrece abrir su ventana exacta y copiar solo la carpeta', () => {
    const abrir = vi.fn();
    const copiar = vi.fn();
    const el = montar(antivirus, { onAntivirus: abrir, onCopiar: copiar });
    expect(boton(el, 'antivirus-nota')).toBeTruthy();
    boton(el, 'antivirus-abrir').click();
    boton(el, 'antivirus-carpeta').click();
    expect(abrir).toHaveBeenCalledOnce();
    expect(copiar).toHaveBeenCalledExactlyOnceWith('C:\\Proyectos demo');
  });

  it('todos los hallazgos se pueden volver a comprobar y consultar con Zen-Pas', () => {
    const comprobar = vi.fn();
    const el = montar(antivirus, { onComprobar: comprobar });
    expect(boton(el, 'hallazgo-pedir-ayuda')).toBeTruthy();
    boton(el, 'hallazgo-comprobar').click();
    expect(comprobar).toHaveBeenCalledOnce();
  });

  it('solo vuelve a mirar si hay problemas y ya pasó el margen', async () => {
    vi.useFakeTimers();
    setActivePinia(createPinia());
    const lista = [antivirus];
    const doctor = useDoctor();
    expect(doctor.hayQueVolverAMirar(0)).toBe(false);
    doctor.hallazgos = lista;
    expect(doctor.hayQueVolverAMirar(20_000)).toBe(true);
    // Una revisión recién terminada (aunque falle) no se repite hasta pasar el margen.
    await doctor.revisar().catch(() => undefined);
    doctor.hallazgos = lista;
    expect(doctor.hayQueVolverAMirar(20_000)).toBe(false);
    vi.advanceTimersByTime(20_001);
    expect(doctor.hayQueVolverAMirar(20_000)).toBe(true);
    doctor.hallazgos = [];
    expect(doctor.hayQueVolverAMirar(20_000)).toBe(false);
  });
});
