// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createPinia } from 'pinia';
import { NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, type App } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EstadoAgente } from '../src/shared/api';
import TarjetaAgente from '../src/renderer/componentes/TarjetaAgente.vue';
import { diccionarios } from '../src/renderer/i18n';

/**
 * IA › Agentes: todas las tarjetas de consola ofrecen las mismas acciones. Si el MCP no se puede
 * registrar (Antigravity CLI) el botón «Conectar al MCP» sigue ahí, apagado y con el motivo, y
 * «Instalar» por winget lleva el mismo icono de nube que el de npm.
 */
const t = diccionarios.es.agentes;
const montados: { app: App; el: HTMLElement }[] = [];

beforeEach(() => {
  vi.stubGlobal(
    'window',
    Object.assign(globalThis.window, { entorno: { on: vi.fn(() => () => undefined) } }),
  );
});
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

const agente = (extra: Partial<EstadoAgente>): EstadoAgente => ({
  id: 'gemini-cli',
  nombre: 'Gemini CLI',
  paquete: '@google/gemini-cli',
  archivoConfig: 'C:\\Users\\x\\.gemini\\settings.json',
  instalado: false,
  ruta: null,
  version: null,
  origen: null,
  mcpRegistrado: false,
  mcpSoportado: true,
  instalable: true,
  ...extra,
});

function montar(a: EstadoAgente): HTMLElement {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () =>
          h(TarjetaAgente, { agente: a, instalando: false, ocupadoVersion: false }),
        ),
      ),
  });
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
  return el;
}

describe('TarjetaAgente › acciones coherentes', () => {
  it('instalado con MCP soportado y sin registrar: «Conectar» es la acción principal', () => {
    const el = montar(agente({ instalado: true, version: '1.0.0', origen: 'npm-usuario' }));
    const b = [...el.querySelectorAll('button')].find((x) => x.textContent?.includes(t.conectarEn));
    expect(b).toBeDefined();
    expect(b!.disabled).toBe(false);
    expect(el.querySelector('[data-conectar-no-aplica]')).toBeNull();
  });

  it('sin MCP soportado no hay botón apagado: el texto del estado lo explica (P2)', () => {
    const el = montar(
      agente({
        id: 'antigravity',
        nombre: 'Antigravity CLI',
        mcpSoportado: false,
        instalado: true,
        version: '1.0.0',
      }),
    );
    const nota = el.querySelector('[data-estado-agente]')!;
    expect(nota.getAttribute('data-estado')).toBe('sinMcp');
    expect(nota.textContent).toContain(t.mcpNoSoportado);
    const botones = [...el.querySelectorAll('button')];
    expect(botones.some((b) => b.textContent?.includes(t.conectarEn))).toBe(false);
    expect(botones.some((b) => b.disabled)).toBe(false);
  });

  it('no instalado con el MCP registrado: Instalar y Quitar registro, nunca Desconectar (P2)', () => {
    const el = montar(agente({ mcpRegistrado: true }));
    expect(el.querySelector('[data-estado-agente]')!.getAttribute('data-estado')).toBe('huerfano');
    const textosBotones = [...el.querySelectorAll('button')].map((b) => b.textContent ?? '');
    expect(textosBotones.some((x) => x.includes(t.instalar))).toBe(true);
    expect(el.querySelector('[data-quitar-registro]')).not.toBeNull();
    expect(el.querySelector('[data-desconectar]')).toBeNull();
  });

  it('«Instalar» lleva icono y las acciones se pegan al fondo (margin-top: auto)', () => {
    const el = montar(agente({}));
    const instalar = [...el.querySelectorAll('button')].find((x) =>
      x.textContent?.includes(t.instalar),
    )!;
    expect(instalar.querySelector('.n-icon')).not.toBeNull();
    const fuente = readFileSync(
      path.join(__dirname, '../src/renderer/componentes/TarjetaAgente.vue'),
      'utf8',
    );
    expect(fuente).toMatch(/\.acciones \{[^}]*margin-top: auto/);
  });
});

describe('TarjetaAgente › rutas tras «Detalles» (QA 0.2.2, R-04)', () => {
  it('la ruta del programa y la del archivo de configuración van plegadas', () => {
    const el = montar(
      agente({
        instalado: true,
        ruta: 'C:\\bin\\gemini.cmd',
        version: '1.0.0',
        origen: 'npm-usuario',
      }),
    );
    const detalles = el.querySelector('[data-testid="agente-detalles"]') as HTMLDetailsElement;
    expect(detalles.open).toBe(false);
    expect(detalles.textContent).toContain('settings.json');
    expect(detalles.textContent).toContain('gemini.cmd');
    // Fuera de «Detalles» no queda ninguna ruta completa.
    const fuera = [...el.querySelectorAll('.ruta')].filter((r) => !detalles.contains(r));
    expect(fuera).toHaveLength(0);
  });
});
