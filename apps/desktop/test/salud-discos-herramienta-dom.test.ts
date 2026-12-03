// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App, type Component } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Entorno from '../src/renderer/componentes/herramientas/Entorno.vue';
import SaludDiscos from '../src/renderer/componentes/herramientas/SaludDiscos.vue';
import { diccionarios } from '../src/renderer/i18n';
import {
  HERRAMIENTAS_ANCHAS,
  TARJETAS_POR_SECCION,
  resolverHerramienta,
} from '../src/renderer/utilidades/herramientasSecciones';

// G2i (pedido de QA): «Entorno del sistema» no lleva la salud de los discos; esta es una herramienta
// propia (Herramientas › Sistema) que se abre también desde el icono de disco de la cabecera.

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

const fuente = (...p: string[]): string =>
  readFileSync(join(__dirname, '..', 'src', 'renderer', ...p), 'utf8');

function montar(componente: Component, api: Record<string, unknown>): HTMLElement {
  vi.stubGlobal('window', Object.assign(globalThis.window, { entorno: api }));
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(componente))),
      ),
  });
  app.mount(el);
  montados.push({ app, el });
  return el;
}

const ENTORNO = {
  herramientas: [{ nombre: 'Node.js', versiones: ['22.0.0'], sinRespuesta: false }],
  path: [],
  variables: [{ nombre: 'HOME', valor: '/x', enmascarada: false }],
};

describe('Entorno del sistema sin la salud de los discos', () => {
  it('el panel de Entorno no pinta Salud de discos ni los eventos del disco', async () => {
    const saludDiscos = vi.fn(async () => ({ discos: [], leidoEn: '2026-11-30T12:00:00.000Z' }));
    const eventosDisco = vi.fn(async () => []);
    const api = {
      herramientas: {
        entorno: vi.fn(async () => ENTORNO),
        equipo: vi.fn(async () => null),
        saludDiscos,
        eventosDisco,
      },
      sistema: { version: vi.fn(async () => '1.0.0') },
      path: { leer: vi.fn(async () => null) },
    };
    const el = montar(Entorno, api);
    await vi.waitFor(() => expect(api.herramientas.entorno).toHaveBeenCalled());
    await vi.waitFor(() => expect(el.textContent).toContain('Node.js'));
    await nextTick();
    expect(el.querySelector('[data-testid="salud-discos"]')).toBeNull();
    expect(el.querySelector('[data-testid="eventos-disco"]')).toBeNull();
    expect(saludDiscos).not.toHaveBeenCalled();
    expect(eventosDisco).not.toHaveBeenCalled();
    // Lo suyo sigue estando: herramientas detectadas, PATH y variables.
    expect(el.textContent).toContain(diccionarios.es.herramientas.entorno.variables);
  });

  it('el código de Entorno no importa los componentes de salud de discos', () => {
    const entorno = fuente('componentes/herramientas/Entorno.vue');
    expect(entorno).not.toMatch(/SaludDiscos|EventosDisco/);
  });

  it('la herramienta Salud de discos sí pinta la salud y sus eventos', async () => {
    const api = {
      herramientas: {
        saludDiscos: vi.fn(async () => ({ discos: [], leidoEn: '2026-11-30T12:00:00.000Z' })),
        eventosDisco: vi.fn(async () => []),
      },
    };
    const el = montar(SaludDiscos, api);
    await vi.waitFor(() => expect(api.herramientas.eventosDisco).toHaveBeenCalled());
    await nextTick();
    const salud = el.querySelector('[data-testid="salud-discos"]')!;
    expect(salud).not.toBeNull();
    expect(salud.querySelector('[data-testid="eventos-disco"]')).not.toBeNull();
  });

  it('muestra la tabla de particiones del disco y el sistema de archivos de cada unidad', async () => {
    const disco = {
      clave: 'd0',
      numero: 0,
      modelo: 'Disco de ejemplo',
      medio: 'ssd',
      bus: 'nvme',
      tamanoBytes: 1_000_204_886_016,
      salud: 'healthy',
      operacional: ['OK'],
      contadores: null,
      motivoSinContadores: 'admin',
      prediccionFallo: null,
      unidades: ['C:', 'D:'],
      veredicto: 'bien',
      motivos: [],
      contieneDatos: false,
      contieneProyectos: false,
    };
    const api = {
      herramientas: {
        saludDiscos: vi.fn(async () => ({
          discos: [disco],
          prediccion: 'ok',
          conAdmin: false,
          leidoEn: '2026-11-30T12:00:00.000Z',
        })),
        eventosDisco: vi.fn(async () => []),
        formatoUnidades: vi.fn(async () => [
          {
            unidad: 'C:',
            disco: 0,
            estiloParticion: 'gpt',
            sistemaArchivos: 'NTFS',
            etiqueta: 'Windows',
          },
          {
            unidad: 'D:',
            disco: 0,
            estiloParticion: 'gpt',
            sistemaArchivos: 'ReFS',
            etiqueta: null,
          },
        ]),
      },
    };
    const el = montar(SaludDiscos, api);
    await vi.waitFor(() =>
      expect(el.querySelector('[data-testid="disco-particion"]')?.textContent?.trim()).toBe('GPT'),
    );
    const t = diccionarios.es.herramientas.entorno.discos.formato;
    expect(el.querySelector('[data-testid="disco-particion"]')!.getAttribute('aria-label')).toBe(
      `${t.particion}: GPT. ${t.ayuda.gpt}`,
    );
    expect(el.querySelector('[data-testid="disco-unidades"]')!.textContent).toContain(
      'C: (NTFS · Windows) D: (ReFS)',
    );
  });

  it('sin permisos de administrador, cada disco explica por qué faltan datos y ofrece el botón allí mismo (P4)', async () => {
    const disco = {
      clave: 'd0',
      numero: 0,
      modelo: 'Disco de ejemplo',
      medio: 'ssd',
      bus: 'nvme',
      tamanoBytes: 1_000_204_886_016,
      salud: 'healthy',
      operacional: ['OK'],
      contadores: null,
      motivoSinContadores: 'admin',
      prediccionFallo: null,
      unidades: ['C:'],
      veredicto: 'bien',
      motivos: [],
      contieneDatos: false,
      contieneProyectos: false,
    };
    const leido = {
      discos: [{ ...disco, motivoSinContadores: null }],
      prediccion: 'ok',
      conAdmin: true,
      leidoEn: '2026-11-30T12:00:00.000Z',
    };
    const api = {
      herramientas: {
        saludDiscos: vi.fn(async () => ({
          discos: [disco],
          prediccion: 'ok',
          conAdmin: false,
          leidoEn: '2026-11-30T12:00:00.000Z',
        })),
        saludDiscosAdmin: vi.fn(async () => leido),
        eventosDisco: vi.fn(async () => []),
        formatoUnidades: vi.fn(async () => []),
      },
    };
    const el = montar(SaludDiscos, api);
    await vi.waitFor(() =>
      expect(el.querySelector('[data-testid="disco-sin-admin"]')).not.toBeNull(),
    );
    const t = diccionarios.es.herramientas.entorno.discos;
    const aviso = el.querySelector('[data-testid="disco-sin-admin"]')!;
    expect(aviso.textContent).toContain(t.sinAdmin.texto);
    expect(aviso.textContent).toContain(t.sinAdmin.conocido);
    // Lo que sí se sabe sin administrador sigue a la vista.
    expect(el.querySelector('[data-testid="disco-unidades"]')).not.toBeNull();
    (aviso.querySelector('[data-testid="disco-leer-admin"]') as HTMLElement).click();
    await vi.waitFor(() => expect(api.herramientas.saludDiscosAdmin).toHaveBeenCalledTimes(1));
    await vi.waitFor(() => expect(el.querySelector('[data-testid="disco-sin-admin"]')).toBeNull());
  });

  it('si el formato no se puede leer, no se muestra (y la salud sale igual)', async () => {
    const api = {
      herramientas: {
        saludDiscos: vi.fn(async () => ({ discos: [], leidoEn: '2026-11-30T12:00:00.000Z' })),
        eventosDisco: vi.fn(async () => []),
        formatoUnidades: vi.fn(async () => {
          throw new Error('sin lectura');
        }),
      },
    };
    const el = montar(SaludDiscos, api);
    await vi.waitFor(() => expect(api.herramientas.formatoUnidades).toHaveBeenCalled());
    await nextTick();
    expect(el.querySelector('[data-testid="disco-particion"]')).toBeNull();
    expect(el.querySelector('[data-testid="salud-discos"]')).not.toBeNull();
  });
});

describe('Salud de discos como herramienta propia', () => {
  it('es una tarjeta de Herramientas › Sistema, con su componente, texto y panel ancho', () => {
    expect(TARJETAS_POR_SECCION.sistema).toContain('saludDiscos');
    expect(resolverHerramienta('saludDiscos')).toEqual({
      tarjeta: 'saludDiscos',
      herramienta: 'saludDiscos',
    });
    expect(HERRAMIENTAS_ANCHAS).toContain('saludDiscos');
    expect(fuente('vistas/Herramientas.vue')).toMatch(
      /saludDiscos:\s+defineAsyncComponent\(\s*\(\)\s*=>\s*import\('..\/componentes\/herramientas\/SaludDiscos\.vue'\)/,
    );
    for (const [id, d] of Object.entries(diccionarios)) {
      const l = d.herramientas.lista as Record<string, { nombre: string; descripcion: string }>;
      expect(l.saludDiscos?.nombre, id).toBeTruthy();
      expect(l.saludDiscos?.descripcion, id).toBeTruthy();
    }
  });

  it('el icono de disco de la cabecera abre Salud de discos, no Entorno', () => {
    const disco = fuente('componentes/BotonDisco.vue');
    expect(disco).toContain("abrirHerramienta('saludDiscos')");
    expect(disco).not.toContain("abrirHerramienta('entorno')");
  });
});
