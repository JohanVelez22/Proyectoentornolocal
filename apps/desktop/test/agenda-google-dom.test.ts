// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createPinia } from 'pinia';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Sincronizar from '../src/renderer/componentes/herramientas/agenda/Sincronizar.vue';
import { textos } from '../src/renderer/i18n';
import { useAgenda } from '../src/renderer/stores/agenda';
import {
  enlaceGoogleCalendar,
  GOOGLE_IMPORTAR_URL,
} from '../src/renderer/utilidades/googleCalendar';

const t = textos.agenda.sincronizar;

describe('enlace «Añadir a Google Calendar»', () => {
  it('un evento con hora va en UTC con su fin', () => {
    const u = new URL(
      enlaceGoogleCalendar({
        titulo: 'Reunión & café',
        inicio: Date.UTC(2027, 0, 5, 14, 30),
        duracionMin: 45,
        todoElDia: false,
        notas: 'Llevar el informe',
      }),
    );
    expect(u.origin + u.pathname).toBe('https://calendar.google.com/calendar/render');
    expect(u.searchParams.get('action')).toBe('TEMPLATE');
    expect(u.searchParams.get('text')).toBe('Reunión & café');
    expect(u.searchParams.get('dates')).toBe('20270105T143000Z/20270105T151500Z');
    expect(u.searchParams.get('details')).toBe('Llevar el informe');
  });

  it('todo el día usa fechas locales con el último día excluido, y sin notas no hay details', () => {
    const u = new URL(
      enlaceGoogleCalendar({
        titulo: 'Viaje',
        inicio: new Date(2027, 1, 27).getTime(),
        duracionMin: 3 * 1440,
        todoElDia: true,
        notas: '  ',
      }),
    );
    expect(u.searchParams.get('dates')).toBe('20270227/20270302');
    expect(u.searchParams.has('details')).toBe(false);
  });

  it('las notas largas se recortan para que el enlace no se rompa', () => {
    const u = new URL(
      enlaceGoogleCalendar({
        titulo: 'x',
        inicio: 0,
        duracionMin: 0,
        todoElDia: false,
        notas: 'a'.repeat(5000),
      }),
    );
    expect(u.searchParams.get('details')!.length).toBeLessThanOrEqual(1501);
    const cjk = enlaceGoogleCalendar({
      titulo: 'x',
      inicio: 0,
      duracionMin: 0,
      todoElDia: false,
      notas: '会議の資料を準備する'.repeat(300),
    });
    expect(cjk.length).toBeLessThan(5000);
  });
});

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});
const asentar = async (): Promise<void> => {
  for (let i = 0; i < 8; i++) await nextTick().then(() => new Promise((r) => setTimeout(r, 0)));
};

function montar(google: object) {
  const agenda = {
    exportarIcs: vi.fn(async () => ({ guardado: true, ruta: 'C:\\x\\agenda.ics' })),
    googleCopiar: vi.fn(async () => ({
      importados: 3,
      duplicados: 1,
      omitidos: 0,
      truncado: false,
    })),
  };
  const sistema = { abrirUrl: vi.fn(async () => undefined) };
  (window as unknown as { entorno: unknown }).entorno = {
    on: () => () => undefined,
    agenda,
    sistema,
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const pinia = createPinia();
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(Sincronizar))),
      ),
  });
  app.use(pinia);
  useAgenda(pinia).estado = {
    eventos: [{ id: 'e1' }],
    recordatorios: [],
    notas: [],
    pendientes: [],
    google: {
      configurado: true,
      final: 'e5f6',
      cifradoDisponible: true,
      ultimaActualizacion: null,
      error: null,
      cantidad: 4,
      ...google,
    },
  } as never;
  app.mount(el);
  montados.push({ app, el });
  return { agenda, sistema, el };
}

describe('Agenda › Sincronizar con Google en los dos sentidos', () => {
  it('«Exportar y abrir Google» guarda el .ics y abre la importación de Google', async () => {
    const { agenda, sistema, el } = montar({});
    await asentar();
    el.querySelector<HTMLButtonElement>('[data-enviar-google]')!.click();
    await asentar();
    expect(agenda.exportarIcs).toHaveBeenCalledTimes(1);
    expect(sistema.abrirUrl).toHaveBeenCalledWith(GOOGLE_IMPORTAR_URL);
    expect(el.textContent).toContain(t.exportado);
  });

  it('«Copiar a mi agenda» copia lo de Google y dice cuántos', async () => {
    const { agenda, el } = montar({});
    await asentar();
    el.querySelector<HTMLButtonElement>('[data-copiar-google]')!.click();
    await asentar();
    expect(agenda.googleCopiar).toHaveBeenCalledTimes(1);
    expect(el.textContent).toContain('3');
    expect(el.textContent).toContain(t.mcpTitulo);
  });

  it('sin eventos de Google no hay nada que copiar', async () => {
    const { el } = montar({ cantidad: 0 });
    await asentar();
    expect(el.querySelector<HTMLButtonElement>('[data-copiar-google]')!.disabled).toBe(true);
  });
});
