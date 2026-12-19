// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import WindowsSandbox from '../src/renderer/componentes/herramientas/WindowsSandbox.vue';
import { solicitudes } from '../src/renderer/composables/solicitudes';
import { textos } from '../src/renderer/i18n';

/**
 * P1 (11-dic): en un Windows 11 Pro la app decía «Windows Sandbox no disponible» sin salida. La
 * herramienta distingue Home (solo explica), Pro sin la característica (activar con DISM tras un
 * diálogo, un UAC, y reiniciar solo si se pide) y disponible (abrir vacío o con una carpeta, en
 * solo lectura salvo que se pida, con la confirmación del .wsb exacto). La API es falsa: aquí no
 * se ejecuta DISM, ni se pide UAC, ni se abre ninguna ventana del sistema.
 */
const t = textos.r11.sandbox;

const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
  solicitudes.herramienta = null;
});

type Estado = Record<string, unknown>;
const PRO_SIN_ACTIVAR: Estado = {
  disponible: false,
  motivo: 'no-activada',
  activable: true,
  producto: 'Windows 11 Pro',
  reinicioProgramadoMs: null,
};
const HOME: Estado = {
  disponible: false,
  motivo: 'edicion-home',
  activable: false,
  reinicioProgramadoMs: null,
};
const LISTO: Estado = { disponible: true, reinicioProgramadoMs: null };

const VISTA = (o: { carpeta: string | null; escritura: boolean; red: boolean }) => ({
  wsb: `<Configuration><Networking>${o.red ? 'Default' : 'Disable'}</Networking>${
    o.carpeta ? `<HostFolder>${o.carpeta}</HostFolder><ReadOnly>${!o.escritura}</ReadOnly>` : ''
  }</Configuration>`,
  externas: [],
  completo: true,
  huella: `h-${o.carpeta ?? 'vacio'}-${o.escritura}-${o.red}`,
  limiteEntradas: 1000,
  limiteSegundos: 5,
});

async function montar(estado: Estado, extra: Record<string, unknown> = {}) {
  const sandbox = {
    estadoGuiado: vi.fn(async () => estado),
    activar: vi.fn(async () => ({
      estado: 'activado',
      pasos: [],
      reinicioNecesario: true,
      diagnostico: {
        disponible: false,
        motivo: 'reinicio-pendiente',
        activable: false,
        reinicioProgramadoMs: null,
      },
    })),
    reiniciar: vi.fn(async () => ({ programado: true })),
    cancelarReinicio: vi.fn(async () => ({ cancelado: true })),
    vistaPreviaCarpeta: vi.fn(async (carpeta: string | null, red: boolean, escritura: boolean) =>
      VISTA({ carpeta, red, escritura }),
    ),
    abrirCarpeta: vi.fn(async () => undefined),
    disponibilidad: vi.fn(async () => estado),
    ...extra,
  };
  const sistema = { elegirCarpeta: vi.fn(async () => 'D:\\pruebas\\instalador') };
  (window as unknown as { entorno: unknown }).entorno = { sandbox, sistema };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(WindowsSandbox))),
      ),
  });
  app.mount(el);
  montados.push({ app, el });
  await vi.waitFor(() => expect(el.querySelector('[data-testid="sandbox-etapa"]')).not.toBeNull());
  return { el, sandbox, sistema };
}

const q = (sel: string): HTMLElement | null => document.body.querySelector<HTMLElement>(sel);
const pulsar = async (sel: string): Promise<void> => {
  const b = q(sel);
  expect(b, sel).not.toBeNull();
  (b!.tagName === 'BUTTON'
    ? b!
    : ((b!.querySelector('button, input') as HTMLElement) ?? b!)
  ).click();
  for (let i = 0; i < 4; i++) await nextTick();
};
const marcar = async (sel: string): Promise<void> => {
  const caja = q(sel)!;
  (caja.querySelector('input') ?? caja).dispatchEvent(new MouseEvent('click', { bubbles: true }));
  for (let i = 0; i < 4; i++) await nextTick();
};

describe('Windows Sandbox en Herramientas', () => {
  it('Home: lo explica, enlaza «Home a Pro» y no ofrece activar ni abrir', async () => {
    const { el } = await montar(HOME);
    expect(q('[data-testid="sandbox-etapa"]')!.textContent).toBe(t.estados['edicion-home']);
    // En la guía (P3) el primer paso queda en error y dice qué hacer.
    expect(q('[data-paso="requisitos"]')!.getAttribute('data-estado')).toBe('error');
    expect(q('[data-paso="requisitos"] [data-paso-error]')!.textContent).toContain(t.homeTexto);
    expect(el.querySelector('[data-paso-abrir="activar"]')).toBeNull();
    expect(q('[data-testid="sandbox-activar"]')).toBeNull();
    expect(q('[data-testid="sandbox-abrir-herramienta"]')).toBeNull();
    await pulsar('[data-testid="sandbox-home-a-pro"]');
    expect(solicitudes.herramienta).toBe('edicionWindows');
  });

  it('Pro sin activar: el diálogo muestra la orden DISM exacta y exige «Entiendo» antes del UAC', async () => {
    const { sandbox } = await montar(PRO_SIN_ACTIVAR);
    expect(q('[data-testid="sandbox-etapa"]')!.textContent).toBe(t.estados['no-activada']);
    await pulsar('[data-testid="sandbox-activar"]');
    expect(q('[data-testid="sandbox-dlg-orden"]')!.textContent).toBe(
      'dism.exe /Online /Enable-Feature /FeatureName:Containers-DisposableClientVM /All /NoRestart /Quiet',
    );
    const confirmar = q('[data-testid="sandbox-activar-confirmar"]') as HTMLButtonElement;
    expect(confirmar.disabled).toBe(true);
    confirmar.click();
    await nextTick();
    expect(sandbox.activar).not.toHaveBeenCalled();
    await marcar('[data-testid="sandbox-entiendo"]');
    await pulsar('[data-testid="sandbox-activar-confirmar"]');
    await vi.waitFor(() => expect(sandbox.activar).toHaveBeenCalledWith(true));
    await vi.waitFor(() =>
      expect(q('[data-testid="sandbox-resultado"]')?.textContent).toContain(t.resActivado),
    );
    // Tras activar: paso de reinicio, nunca automático.
    expect(q('[data-testid="sandbox-reinicio"]')).not.toBeNull();
    expect(sandbox.reiniciar).not.toHaveBeenCalled();
  });

  it('«Abrir Características de Windows» sale una sola vez, también con el diálogo abierto', async () => {
    await montar(PRO_SIN_ACTIVAR);
    const veces = (texto: string): number => document.body.textContent!.split(texto).length - 1;
    const boton = textos.herramientas.wsl.abrirCaracteristicas;
    const marque = textos.r17.sandbox.guiaMarque;
    expect([veces(boton), veces(marque)]).toEqual([1, 1]);
    await pulsar('[data-testid="sandbox-activar"]');
    expect(q('[data-testid="sandbox-dlg-orden"]')).not.toBeNull();
    expect([veces(boton), veces(marque)]).toEqual([1, 1]);
  });

  it.each([
    ['disponible', LISTO, false],
    ['reinicio-pendiente', { ...HOME, motivo: 'reinicio-pendiente' }, false],
    ['edicion-home', HOME, false],
    ['virtualizacion-apagada', { ...HOME, motivo: 'virtualizacion-apagada' }, true],
    ['no-activada', PRO_SIN_ACTIVAR, true],
  ] as const)(
    '%s: la guía para activarlo a mano solo se ve si falta activarlo',
    async (_n, estado, seVe) => {
      await montar(estado);
      expect(q('[data-testid="sandbox-windows"]') !== null).toBe(seVe);
    },
  );

  it('reiniciar pide su propia confirmación y se puede cancelar', async () => {
    const { sandbox } = await montar({
      disponible: false,
      motivo: 'reinicio-pendiente',
      activable: false,
      reinicioProgramadoMs: null,
    });
    // Activar ya está hecho (lo dice el núcleo): el paso que toca es reiniciar.
    expect(q('[data-paso="activar"]')!.getAttribute('data-estado')).toBe('hecho');
    expect(q('[data-paso="reiniciar"]')!.getAttribute('data-estado')).toBe('reinicio');
    expect(q('[data-paso="reiniciar"]')!.getAttribute('aria-current')).toBe('step');
    await pulsar('[data-testid="sandbox-reinicio-ahora"]');
    expect(sandbox.reiniciar).not.toHaveBeenCalled();
    await pulsar('[data-testid="sandbox-reinicio-confirmar"]');
    await vi.waitFor(() => expect(sandbox.reiniciar).toHaveBeenCalledWith(true));
    await vi.waitFor(() => expect(q('[data-testid="sandbox-reinicio-programado"]')).not.toBeNull());
    await pulsar('[data-testid="sandbox-reinicio-cancelar"]');
    await vi.waitFor(() => expect(sandbox.cancelarReinicio).toHaveBeenCalled());
  });

  it('virtualización apagada: lo explica y no ofrece activar', async () => {
    await montar({
      disponible: false,
      motivo: 'virtualizacion-apagada',
      activable: false,
      reinicioProgramadoMs: null,
    });
    expect(q('[data-paso="requisitos"] [data-paso-error]')!.textContent).toContain(t.virtTexto);
    expect(q('[data-testid="sandbox-activar"]')).toBeNull();
  });

  it('disponible: abrir vacío muestra el .wsb sin carpetas y abre con la huella confirmada', async () => {
    const { sandbox } = await montar(LISTO);
    await pulsar('[data-testid="sandbox-abrir-herramienta"]');
    await vi.waitFor(() =>
      expect(sandbox.vistaPreviaCarpeta).toHaveBeenCalledWith(null, false, false),
    );
    await vi.waitFor(() => expect(q('[data-testid="sandbox-confirmar-wsb"]')).not.toBeNull());
    expect(q('[data-testid="sandbox-confirmar-wsb"]')!.textContent).not.toContain('HostFolder');
    expect(q('[data-testid="sandbox-confirmar-texto"]')!.textContent).toContain(t.confirmarVacio);
    expect(sandbox.abrirCarpeta).not.toHaveBeenCalled();
    await pulsar('[data-testid="sandbox-confirmar-herramienta"]');
    await vi.waitFor(() =>
      expect(sandbox.abrirCarpeta).toHaveBeenCalledWith(
        null,
        false,
        false,
        'h-vacio-false-false',
        true,
        false,
      ),
    );
  });

  it('con una carpeta: hay que elegirla en el diálogo, va en solo lectura salvo que se pida', async () => {
    const { sandbox, sistema } = await montar(LISTO);
    await marcar('[data-testid="sandbox-modo-carpeta"]');
    const abrir = q('[data-testid="sandbox-abrir-herramienta"]') as HTMLButtonElement;
    expect(abrir.disabled).toBe(true);
    expect((q('[data-testid="sandbox-escritura"]') as HTMLElement).className).toMatch(/disabled/);
    await pulsar('[data-testid="sandbox-elegir-carpeta"]');
    await vi.waitFor(() => expect(sistema.elegirCarpeta).toHaveBeenCalled());
    await vi.waitFor(() =>
      expect(q('[data-testid="sandbox-carpeta"]')?.textContent).toBe('D:\\pruebas\\instalador'),
    );
    await pulsar('[data-testid="sandbox-abrir-herramienta"]');
    await vi.waitFor(() =>
      expect(sandbox.vistaPreviaCarpeta).toHaveBeenLastCalledWith(
        'D:\\pruebas\\instalador',
        false,
        false,
      ),
    );
    await vi.waitFor(() =>
      expect(q('[data-testid="sandbox-confirmar-texto"]')?.textContent).toContain(
        t.confirmarCarpeta('D:\\pruebas\\instalador'),
      ),
    );
  });

  it('pedir escritura muestra el aviso y lo confirma con su propio texto', async () => {
    const { sandbox } = await montar(LISTO);
    await marcar('[data-testid="sandbox-modo-carpeta"]');
    await pulsar('[data-testid="sandbox-elegir-carpeta"]');
    await vi.waitFor(() => expect(q('[data-testid="sandbox-carpeta"]')).not.toBeNull());
    await pulsar('[data-testid="sandbox-escritura"]');
    await vi.waitFor(() => expect(q('[data-testid="sandbox-aviso-escritura"]')).not.toBeNull());
    await pulsar('[data-testid="sandbox-abrir-herramienta"]');
    await vi.waitFor(() =>
      expect(sandbox.vistaPreviaCarpeta).toHaveBeenLastCalledWith(
        'D:\\pruebas\\instalador',
        false,
        true,
      ),
    );
    await vi.waitFor(() =>
      expect(q('[data-testid="sandbox-confirmar-texto"]')?.textContent).toContain(
        t.confirmarCarpetaEscritura('D:\\pruebas\\instalador'),
      ),
    );
  });
});
