// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App, type Component } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';

// Mejoras pequeñas de la revisión de Herramientas (segunda mitad), vistas en la ventana.
vi.mock('../src/renderer/componentes/herramientas/EditorPath.vue', () => ({
  default: { render: () => null },
}));
vi.mock('../src/renderer/composables/useHerramienta', async (original) => ({
  ...(await original<typeof import('../src/renderer/composables/useHerramienta')>()),
  // Un trabajador que responde «sin coincidencias» a lo que se le pida.
  crearTrabajador: () => {
    const t = {
      onmessage: null as ((e: { data: unknown }) => void) | null,
      onerror: null,
      postMessage: () =>
        setTimeout(
          () => t.onmessage?.({ data: { ok: true, resultado: { coincidencias: [] } } }),
          0,
        ),
      terminate: () => undefined,
    };
    return t;
  },
}));

import Bom from '../src/renderer/componentes/herramientas/Bom.vue';
import Conversor from '../src/renderer/componentes/herramientas/Conversor.vue';
import Cripto from '../src/renderer/componentes/herramientas/Cripto.vue';
import Entorno from '../src/renderer/componentes/herramientas/Entorno.vue';
import Markdown from '../src/renderer/componentes/herramientas/Markdown.vue';
import Regex from '../src/renderer/componentes/herramientas/Regex.vue';
import ClienteWs from '../src/renderer/componentes/herramientas/WebSocket.vue';
import { es } from '../src/renderer/i18n/es';

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});
const esperar = async (ms = 0): Promise<void> => {
  for (let i = 0; i < 6; i++) await nextTick();
  await new Promise((r) => setTimeout(r, ms));
  await nextTick();
};
async function montar(componente: Component, entorno: Record<string, unknown>) {
  (window as unknown as { entorno: unknown }).entorno = { on: () => () => undefined, ...entorno };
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
  await esperar();
  return el;
}
async function escribir(campo: HTMLInputElement | HTMLTextAreaElement, valor: string) {
  campo.value = valor;
  campo.dispatchEvent(new Event('input', { bubbles: true }));
  await esperar();
}
const boton = (el: ParentNode, texto: string): HTMLButtonElement | undefined =>
  [...el.querySelectorAll('button')].find((b) => (b.textContent ?? '').trim() === texto);

describe('Expresiones regulares', () => {
  it('avisa cuando el texto pasa del tope y solo se prueba el principio', async () => {
    const el = await montar(Regex, {});
    expect(el.textContent).not.toContain(es.herramientas.regex.recortado);
    await escribir(el.querySelector('textarea')!, 'a'.repeat(200_001));
    expect(el.textContent).toContain(es.herramientas.regex.recortado);
  });
});

describe('Vista previa de Markdown', () => {
  it('«Copiar HTML» copia el HTML ya saneado de la vista previa', async () => {
    const copiar = vi.fn(async () => undefined);
    const el = await montar(Markdown, { sistema: { copiar } });
    await escribir(el.querySelector('textarea')!, '# Hola\n\n<script>x</script>');
    boton(el, es.herramientas.markdown.copiarHtml)!.click();
    await esperar();
    expect(copiar).toHaveBeenCalledTimes(1);
    const html = (copiar.mock.calls[0] as unknown as [string])[0];
    expect(html).toContain('<h1>Hola</h1>');
    expect(html).not.toContain('<script>');
  });
});

describe('Cripto: JWT', () => {
  it('muestra cuándo vence y cuándo se emitió como fecha, no solo el número', async () => {
    const b64 = (o: unknown): string => btoa(JSON.stringify(o)).replace(/=+$/, '');
    const el = await montar(Cripto, { sistema: { copiar: async () => undefined } });
    const pestana = [...el.querySelectorAll('.n-tabs-tab')].find((p) =>
      (p.textContent ?? '').includes(es.herramientas.cripto.jwt),
    ) as HTMLElement;
    pestana.click();
    await esperar();
    const campo = el.querySelector<HTMLTextAreaElement>(
      `textarea[placeholder="${es.herramientas.cripto.jwtToken}"]`,
    )!;
    await escribir(
      campo,
      `${b64({ alg: 'HS256' })}.${b64({ exp: 1_800_000_000, iat: 1_700_000_000 })}.x`,
    );
    const vence = el.querySelector('[data-testid="jwt-vence"]')?.textContent ?? '';
    expect(vence).toContain(es.herramientas.cripto.jwtVence(''));
    expect(vence).toMatch(/2027/);
    expect(el.querySelector('[data-testid="jwt-emitido"]')?.textContent).toMatch(/2023/);
  });
});

describe('Entorno del sistema', () => {
  it('el valor de una variable se puede copiar; el de una enmascarada, no', async () => {
    const copiar = vi.fn(async () => undefined);
    const el = await montar(Entorno, {
      sistema: { copiar },
      app: { version: async () => '0.0.0' },
      herramientas: {
        equipo: async () => {
          throw new Error('sin equipo');
        },
        entorno: async () => ({
          path: [],
          herramientas: [],
          variables: [
            { nombre: 'JAVA_HOME', valor: 'C:\\java', enmascarada: false },
            { nombre: 'API_TOKEN', valor: '••••', enmascarada: true },
          ],
        }),
      },
    });
    const cabecera = [...el.querySelectorAll('.n-collapse-item__header-main')].find((c) =>
      (c.textContent ?? '').includes(es.herramientas.entorno.variables),
    ) as HTMLElement;
    cabecera.click();
    await esperar();
    const botones = el.querySelectorAll<HTMLButtonElement>('[data-testid="var-copiar"]');
    expect(botones.length).toBe(1);
    botones[0]!.click();
    await esperar();
    expect(copiar).toHaveBeenCalledWith('C:\\java');
  });
});

describe('Conversor', () => {
  it('elegir un archivo antes de que llegue la lista no lo da por «no admitido»', async () => {
    let entregar: (v: unknown) => void = () => undefined;
    const el = await montar(Conversor, {
      sistema: { elegirArchivo: async () => 'C:\\docs\\a.png' },
      herramientas: {
        conversionesDocumento: () => new Promise((r) => (entregar = r)),
      },
    });
    boton(el, es.herramientas.conversor.elegir)!.click();
    await esperar();
    entregar({
      conversiones: [{ de: 'png', a: 'jpg', motor: 'interno', disponible: true }],
      motor: { instalado: null, instalable: true, bytes: 1, version: null },
    });
    await esperar();
    expect(el.textContent).not.toContain(es.herramientas.conversor.tipoNoSoportado);
    expect(el.querySelector('[data-testid="conv-destino-jpg"]')).not.toBeNull();
  });
});

describe('Cliente WebSocket', () => {
  it('si enviar falla, se dice y el mensaje no se pierde', async () => {
    const instancias: { onopen?: () => void; readyState: number }[] = [];
    class Falso {
      static OPEN = 1;
      readyState = 1;
      binaryType = '';
      onopen?: () => void;
      constructor() {
        instancias.push(this);
      }
      send(): void {
        throw new Error('InvalidStateError');
      }
      close(): void {}
    }
    vi.stubGlobal('WebSocket', Falso);
    const el = await montar(ClienteWs, {});
    boton(el, es.herramientas.websocket.conectar)!.click();
    await esperar();
    instancias[0]!.onopen!();
    await esperar();
    const campo = el.querySelector<HTMLInputElement | HTMLTextAreaElement>(
      `[placeholder="${es.herramientas.websocket.mensaje}"]`,
    )!;
    await escribir(campo, 'hola');
    boton(el, es.herramientas.websocket.enviar)!.click();
    await esperar();
    expect(campo.value).toBe('hola');
    expect(el.querySelectorAll('.enviado').length).toBe(0);
    expect(el.textContent).toContain(es.herramientas.websocket.error);
  });
});

describe('Limpieza BOM', () => {
  it('un archivo abierto en otro programa se explica en el idioma de la interfaz', async () => {
    const limpiarBom = vi.fn(async (_r: string[], simular: boolean) =>
      simular
        ? [{ archivo: 'C:\\a.php', teniaBom: true }]
        : [
            {
              archivo: 'C:\\a.php',
              teniaBom: true,
              ocupado: true,
              error: 'No se pudo quitar el BOM: texto del núcleo',
            },
          ],
    );
    const el = await montar(Bom, {
      sistema: { elegirArchivos: async () => ['C:\\a.php'] },
      herramientas: { limpiarBom },
    });
    boton(el, es.herramientas.bom.elegirArchivos)!.click();
    await esperar();
    boton(el, es.herramientas.bom.analizar)!.click();
    await esperar();
    boton(el, es.herramientas.bom.limpiar)!.click();
    await esperar(50);
    const si = [...document.querySelectorAll('.n-popconfirm__action button')].pop() as
      HTMLButtonElement | undefined;
    si!.click();
    await esperar();
    expect(limpiarBom).toHaveBeenLastCalledWith(['C:\\a.php'], false);
    expect(el.textContent).toContain(es.herramientas.bom.ocupado);
    expect(el.textContent).not.toContain('texto del núcleo');
  });
});
