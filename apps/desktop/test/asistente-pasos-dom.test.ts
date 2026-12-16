// @vitest-environment happy-dom
import { createApp, h, nextTick, reactive, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import AsistentePasos from '../src/renderer/componentes/comun/AsistentePasos.vue';
import { textos } from '../src/renderer/i18n';
import type { EstadoPaso, PasoAsistente } from '../src/renderer/utilidades/asistentePasos';

/**
 * Componente común de los asistentes (ronda del 11 dic, P3): siempre se ve qué paso toca, los
 * futuros no se pueden pulsar y dicen por qué, el error ofrece «Reintentar» con qué hacer, y cada
 * cambio de estado se anuncia. El componente no decide estados: pinta los que recibe.
 */
const t = textos.p3.asistente;
let app: App | null = null;
afterEach(() => {
  app?.unmount();
  app = null;
  document.body.replaceChildren();
  vi.useRealTimers();
});

const paso = (
  id: string,
  estado: EstadoPaso,
  extra: Partial<PasoAsistente> = {},
): PasoAsistente => ({
  id,
  titulo: `Título ${id}`,
  explicacion: `Explicación ${id}`,
  estado,
  accion: `Hacer ${id}`,
  ...extra,
});

function montar(pasos: PasoAsistente[], extra: Record<string, unknown> = {}) {
  const estado = reactive({ pasos, ...extra });
  const eventos = { comprobar: vi.fn(), accion: vi.fn(), reintentar: vi.fn() };
  const el = document.createElement('div');
  document.body.appendChild(el);
  app = createApp({
    render: () =>
      h(AsistentePasos, {
        ...estado,
        titulo: 'Guía de prueba',
        testid: 'guia',
        onComprobar: eventos.comprobar,
        onAccion: eventos.accion,
        onReintentar: eventos.reintentar,
      }),
  });
  app.mount(el);
  const li = (id: string): HTMLElement => el.querySelector(`[data-paso="${id}"]`)!;
  return { el, estado, eventos, li };
}

describe('AsistentePasos', () => {
  it('marca el paso que toca con aria-current y lo dice en la cabecera', () => {
    const { el, li } = montar([paso('a', 'hecho'), paso('b', 'pendiente'), paso('c', 'pendiente')]);
    expect(el.querySelector('[data-testid="guia"]')!.getAttribute('aria-label')).toBe(
      'Guía de prueba',
    );
    expect(li('b').getAttribute('aria-current')).toBe('step');
    expect(li('a').hasAttribute('aria-current')).toBe(false);
    expect(li('c').hasAttribute('aria-current')).toBe(false);
    expect(el.querySelector('[data-asistente-avance]')!.textContent).toContain(t.pasoDe(2, 3));
    expect(el.querySelector('[data-asistente-avance]')!.textContent).toContain('Título b');
    expect(el.querySelector('[data-paso-estado="b"]')!.textContent).toContain(t.estados.ahora);
    const barra = el.querySelector('[role="progressbar"]')!;
    expect(barra.getAttribute('aria-valuenow')).toBe('1');
    expect(barra.getAttribute('aria-valuemax')).toBe('3');
  });

  it('la lista es ordenada y cada estado se lee en su etiqueta', () => {
    const { el } = montar([
      paso('a', 'hecho'),
      paso('b', 'reinicio'),
      paso('c', 'pendiente'),
      paso('d', 'pendiente'),
    ]);
    expect(el.querySelectorAll('ol > li').length).toBe(4);
    expect(el.querySelector('[data-paso-estado="a"]')!.textContent).toContain(t.estados.hecho);
    expect(el.querySelector('[data-paso-estado="b"]')!.textContent).toContain(t.estados.reinicio);
    expect(el.querySelector('[data-paso-estado="c"]')!.textContent).toContain(t.estados.pendiente);
    expect(el.querySelector('[data-paso-reinicio]')!.textContent).toContain(t.necesitaReinicio);
  });

  it('un paso futuro no se puede pulsar y dice el motivo a la vista', () => {
    const { el, li, eventos } = montar([
      paso('a', 'pendiente'),
      paso('b', 'pendiente'),
      paso('c', 'pendiente'),
    ]);
    expect(el.querySelector('[data-paso-abrir="a"]')).not.toBeNull();
    expect(el.querySelector('[data-paso-abrir="b"]')).toBeNull();
    const boton = li('c').querySelector('[data-paso-accion="c"]') as HTMLButtonElement;
    expect(boton.disabled).toBe(true);
    boton.click();
    expect(eventos.accion).not.toHaveBeenCalled();
    expect(el.querySelector('[data-paso-motivo="c"]')!.textContent).toContain(
      t.motivoBloqueado(1, 'Título a'),
    );
  });

  it('la acción del paso que toca emite su id', () => {
    const { li, eventos } = montar([paso('a', 'hecho'), paso('b', 'pendiente')]);
    (li('b').querySelector('[data-paso-accion="b"]') as HTMLButtonElement).click();
    expect(eventos.accion).toHaveBeenCalledWith('b');
  });

  it('con error enseña qué hacer y «Reintentar», sin la acción principal', () => {
    const { el, li, eventos } = montar([
      paso('a', 'error', { queHacer: 'Encienda la virtualización.' }),
      paso('b', 'pendiente'),
    ]);
    const error = li('a').querySelector('[data-paso-error]')!;
    expect(error.getAttribute('role')).toBe('alert');
    expect(error.textContent).toContain('Encienda la virtualización.');
    expect(li('a').querySelector('[data-paso-accion="a"]')).toBeNull();
    (el.querySelector('[data-paso-reintentar="a"]') as HTMLButtonElement).click();
    expect(eventos.reintentar).toHaveBeenCalledWith('a');
  });

  it('un paso hecho se pliega a su resumen y se puede volver a abrir', async () => {
    const { el, li } = montar([
      paso('a', 'hecho', { resumen: 'Resumen de a' }),
      paso('b', 'pendiente'),
    ]);
    expect(li('a').textContent).toContain('Resumen de a');
    expect(li('a').querySelector('[data-paso-contenido="a"]')).toBeNull();
    const abrir = el.querySelector('[data-paso-abrir="a"]') as HTMLButtonElement;
    expect(abrir.getAttribute('aria-expanded')).toBe('false');
    abrir.click();
    await nextTick();
    expect(li('a').querySelector('[data-paso-contenido="a"]')).not.toBeNull();
    expect(li('b').querySelector('[data-paso-contenido="b"]')).toBeNull();
  });

  it('anuncia cada cambio de estado y cuál es el paso siguiente', async () => {
    const { el, estado } = montar([paso('a', 'pendiente'), paso('b', 'pendiente')]);
    const anuncio = el.querySelector('[data-asistente-anuncio]')!;
    expect(anuncio.getAttribute('aria-live')).toBe('polite');
    expect(anuncio.textContent).toBe('');
    estado.pasos = [paso('a', 'hecho'), paso('b', 'pendiente')];
    await nextTick();
    expect(anuncio.textContent).toContain(t.anuncio(1, 'Título a', t.estados.hecho));
    expect(anuncio.textContent).toContain(t.siguiente(2, 'Título b'));
    estado.pasos = [paso('a', 'hecho'), paso('b', 'hecho')];
    await nextTick();
    expect(anuncio.textContent).toContain(t.completo);
    expect(el.querySelector('[data-asistente-avance]')!.textContent).toContain(t.completo);
  });

  it('«Comprobar de nuevo» pide leer el estado; al volver a la ventana, también', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-10T10:00:00Z'));
    const { el, eventos } = montar([paso('a', 'pendiente')]);
    (el.querySelector('[data-asistente-comprobar]') as HTMLButtonElement).click();
    expect(eventos.comprobar).toHaveBeenCalledTimes(1);
    // Recién comprobado no se repite al instante…
    window.dispatchEvent(new Event('focus'));
    expect(eventos.comprobar).toHaveBeenCalledTimes(1);
    // …pero al volver más tarde (o tras reiniciar el equipo), sí.
    vi.setSystemTime(new Date('2026-12-10T10:01:00Z'));
    window.dispatchEvent(new Event('focus'));
    expect(eventos.comprobar).toHaveBeenCalledTimes(2);
  });

  it('con una acción en marcha no se vuelve a comprobar solo', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-10T10:00:00Z'));
    const { eventos } = montar([paso('a', 'en-curso')], { ocupado: true });
    vi.setSystemTime(new Date('2026-12-10T10:01:00Z'));
    window.dispatchEvent(new Event('focus'));
    expect(eventos.comprobar).not.toHaveBeenCalled();
  });
});
