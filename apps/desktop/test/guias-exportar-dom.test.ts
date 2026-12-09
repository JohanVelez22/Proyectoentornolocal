// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, ref, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import BotonExportarGuia from '../src/renderer/componentes/herramientas/BotonExportarGuia.vue';
import DialogoEsquema from '../src/renderer/componentes/DialogoEsquema.vue';
import { diccionarios } from '../src/renderer/i18n';

// Botón «Exportar» de las guías y «Volver al diagrama» del esquema. API simulada: no se escribe nada.
const t = diccionarios.es.guias.exportar;
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});

function montar(componente: ReturnType<typeof h>, entorno: unknown): HTMLElement {
  (window as unknown as { entorno: unknown }).entorno = entorno;
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => componente)),
      ),
  });
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
  return el;
}

async function elegirOpcion(texto: string): Promise<void> {
  await vi.waitFor(() => expect(document.body.textContent).toContain(texto));
  const opcion = [...document.body.querySelectorAll('.n-dropdown-option')].find((o) =>
    o.textContent?.includes(texto),
  ) as HTMLElement;
  opcion.querySelector<HTMLElement>('.n-dropdown-option-body')!.click();
}

describe('Guías › Exportar', () => {
  it('ofrece PDF y Word y exporta el Markdown compuesto de la guía elegida', async () => {
    const exportar = vi.fn(async () => ({ ruta: 'C:\\salida\\guia.pdf' }));
    const componer = vi.fn(() => '# Guía\n\ntexto');
    const el = montar(h(BotonExportarGuia, { guia: 'git', componer }), { guias: { exportar } });
    const boton = el.querySelector('[data-testid="guia-exportar-git"]') as HTMLElement;
    expect(boton.textContent).toContain(t.boton);
    boton.click();
    await vi.waitFor(() => expect(document.body.textContent).toContain(t.word));
    expect(document.body.textContent).toContain(t.pdf);
    await elegirOpcion(t.pdf);
    await vi.waitFor(() => expect(exportar).toHaveBeenCalledWith('git', '# Guía\n\ntexto', 'pdf'));
    expect(componer).toHaveBeenCalledTimes(1);
    await vi.waitFor(() => expect(document.body.textContent).toContain(t.hecho));
  });

  it('con Word manda el formato docx; si se cancela no avisa de nada', async () => {
    const exportar = vi.fn(async () => null);
    const el = montar(h(BotonExportarGuia, { guia: 'http', componer: () => '# H\n\nx' }), {
      guias: { exportar },
    });
    (el.querySelector('[data-testid="guia-exportar-http"]') as HTMLElement).click();
    await elegirOpcion(t.word);
    await vi.waitFor(() => expect(exportar).toHaveBeenCalledWith('http', '# H\n\nx', 'docx'));
    await new Promise((r) => setTimeout(r, 50));
    expect(document.body.textContent).not.toContain(t.hecho);
  });

  it('las tres guías llevan el botón', () => {
    const R = join(__dirname, '..', 'src', 'renderer', 'componentes', 'herramientas');
    for (const [archivo, guia] of [
      ['GuiaHttp.vue', 'http'],
      ['GuiaGit.vue', 'git'],
      ['GuiaTuneles.vue', 'tuneles'],
    ] as const) {
      const fuente = readFileSync(join(R, archivo), 'utf8');
      expect(fuente, archivo).toContain(`<BotonExportarGuia`);
      expect(fuente, archivo).toContain(`guia="${guia}"`);
    }
  });
});

describe('Esquema › Volver al diagrama', () => {
  const entorno = () => ({
    bd: { esquema: vi.fn(async () => ({ tablas: [], truncado: false })) },
  });
  const props = (extra: Record<string, unknown>) => ({
    show: true,
    motor: 'mysql',
    objetivo: { motor: 'mysql' },
    base: 'tienda',
    ...extra,
  });

  it('desde el diagrama muestra el botón y avisa al pulsarlo', async () => {
    const volver = vi.fn();
    montar(
      h(DialogoEsquema, props({ desdeDiagrama: true, onVolverAlDiagrama: volver }) as never),
      entorno(),
    );
    await vi.waitFor(() =>
      expect(document.querySelector('[data-testid="esquema-volver-diagrama"]')).not.toBeNull(),
    );
    const boton = document.querySelector('[data-testid="esquema-volver-diagrama"]') as HTMLElement;
    expect(boton.textContent).toContain(diccionarios.es.esquemaBd.volverAlDiagrama);
    boton.click();
    expect(volver).toHaveBeenCalledTimes(1);
  });

  it('abierto desde el menú de la base no ofrece volver', async () => {
    const abierto = ref(true);
    montar(h(DialogoEsquema, props({ show: abierto.value }) as never), entorno());
    await vi.waitFor(() => expect(document.body.textContent).toContain('tienda'));
    expect(document.querySelector('[data-testid="esquema-volver-diagrama"]')).toBeNull();
  });
});

describe('Bases de datos › diagrama y esquema', () => {
  const R = join(__dirname, '..', 'src', 'renderer');
  const vista = readFileSync(join(R, 'vistas', 'BasesDeDatos.vue'), 'utf8');
  const diagrama = readFileSync(join(R, 'componentes', 'DialogoDiagrama.vue'), 'utf8');

  it('la vista encadena diagrama → esquema → diagrama con el mismo estado', () => {
    expect(vista).toContain(':desde-diagrama="esquemaDesdeDiagrama"');
    expect(vista).toContain('@volver-al-diagrama="volverAlDiagrama"');
    expect(vista).toContain(':reanudar="reanudarDiagrama"');
    // Abrir el diagrama desde el menú siempre parte de cero.
    expect(vista).toMatch(/function abrirDiagrama[\s\S]*reanudarDiagrama\.value = false/);
  });

  it('el diagrama recuerda tabla elegida, zoom y desplazamiento y no recarga al volver', () => {
    expect(diagrama).toContain('recordarVista(elegida.value, viewport.value');
    expect(diagrama).toContain('aplicarPosiciones(');
    expect(diagrama).toContain('setViewport(');
    expect(diagrama).toMatch(/props\.reanudar && vistaGuardada && esquema\.value/);
  });
});
