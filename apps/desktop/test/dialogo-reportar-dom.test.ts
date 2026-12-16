// @vitest-environment happy-dom
import type { ResumenTecnico } from '@pel/core';
import { createPinia } from 'pinia';
import { NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import DialogoReportar from '../src/renderer/componentes/comun/DialogoReportar.vue';
import { solicitudes } from '../src/renderer/composables/solicitudes';
import { diccionarios } from '../src/renderer/i18n';

/**
 * «Reportar un problema» en un DOM real y con un puente FALSO: avisa de que el reporte es público,
 * enseña ENTERO lo que se va a copiar, no copia ni abre nada hasta que la persona pulsa, y al
 * pulsar copia justo lo que se vio y pide abrir la página fija SIN pasarle ningún dato.
 */
const t = diccionarios.es.reporte;

const RESUMEN: ResumenTecnico = {
  app: '0.3.0',
  sistema: 'Windows 11 (x64)',
  servicios: [{ nombre: 'Nginx', version: '1.28.0', estado: 'encendido' }],
  errores: [{ canal: 'servicios.iniciar', codigo: 'PUERTO_OCUPADO', cuando: '2026-12-16T10:00' }],
};

const montados: { app: App; el: HTMLElement }[] = [];
let copiar: ReturnType<typeof vi.fn>;
let reportarProblema: ReturnType<typeof vi.fn>;
let resumen: ReturnType<typeof vi.fn>;

beforeEach(() => {
  copiar = vi.fn(() => Promise.resolve());
  reportarProblema = vi.fn(() => Promise.resolve());
  resumen = vi.fn(() => Promise.resolve(RESUMEN));
  vi.stubGlobal(
    'window',
    Object.assign(globalThis.window, {
      entorno: {
        sistema: { copiar },
        actualizador: { reportarProblema },
        reporte: { resumen },
      },
    }),
  );
});
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  solicitudes.reporte = null;
  document.body.innerHTML = '';
  vi.unstubAllGlobals();
});

function montar(): void {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () => h(NMessageProvider, null, () => h(DialogoReportar))),
  });
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
}
async function asentar(): Promise<void> {
  for (let i = 0; i < 6; i++) {
    await Promise.resolve();
    await nextTick();
  }
}
const q = (testid: string): HTMLElement | null =>
  document.body.querySelector<HTMLElement>(`[data-testid="${testid}"]`);
async function escribir(testid: string, valor: string): Promise<void> {
  const area = q(testid)!.querySelector('textarea')!;
  area.value = valor;
  area.dispatchEvent(new Event('input'));
  await asentar();
}

describe('DialogoReportar', () => {
  it('cerrado no pide el resumen ni muestra nada', async () => {
    montar();
    await asentar();
    expect(q('reporte-vista')).toBeNull();
    expect(resumen).not.toHaveBeenCalled();
  });

  it('al abrir avisa de que es público y enseña entero lo que se copiará, sin copiar nada', async () => {
    montar();
    solicitudes.reporte = { paso: '' };
    await asentar();
    expect(q('reporte-publico')!.textContent).toContain(t.publico);
    expect(resumen).toHaveBeenCalledWith();
    const vista = q('reporte-vista')!.textContent ?? '';
    expect(vista).toContain('0.3.0');
    expect(vista).toContain('Nginx: 1.28.0');
    expect(vista).toContain('PUERTO_OCUPADO');
    expect(copiar).not.toHaveBeenCalled();
    expect(reportarProblema).not.toHaveBeenCalled();
    // Sin nada escrito no se puede copiar: los dos botones están apagados.
    expect(q('reporte-copiar-abrir')!.hasAttribute('disabled')).toBe(true);
    expect(q('reporte-solo-copiar')!.hasAttribute('disabled')).toBe(true);
  });

  it('«Copiar y abrir GitHub» copia lo mismo que se vio y abre la página sin pasarle datos', async () => {
    montar();
    solicitudes.reporte = { paso: '' };
    await asentar();
    await escribir('reporte-paso', 'La pantalla se quedó en blanco');
    const visto = q('reporte-vista')!.textContent ?? '';
    expect(visto).toContain('La pantalla se quedó en blanco');
    q('reporte-copiar-abrir')!.click();
    await asentar();
    expect(copiar).toHaveBeenCalledTimes(1);
    expect(copiar).toHaveBeenCalledWith(visto);
    expect(reportarProblema).toHaveBeenCalledTimes(1);
    expect(reportarProblema).toHaveBeenCalledWith();
    expect(solicitudes.reporte).toBeNull();
  });

  it('«Solo copiar» no abre nada; lo escrito sale sin correos ni rutas personales', async () => {
    montar();
    solicitudes.reporte = {
      paso: 'Falló en C:\\Users\\trampa\\sitios\\tienda (avise a ana@trampa.example)',
    };
    await asentar();
    const visto = q('reporte-vista')!.textContent ?? '';
    expect(visto).not.toContain('trampa');
    expect(visto).toContain('[ruta]');
    expect(visto).toContain('[correo]');
    q('reporte-solo-copiar')!.click();
    await asentar();
    expect(copiar).toHaveBeenCalledWith(visto);
    expect(reportarProblema).not.toHaveBeenCalled();
  });

  it('sin la casilla del resumen, lo copiado no lleva versión, servicios ni errores', async () => {
    montar();
    solicitudes.reporte = { paso: 'No arranca' };
    await asentar();
    q('reporte-incluir')!.click();
    await asentar();
    const visto = q('reporte-vista')!.textContent ?? '';
    expect(visto).toContain('No arranca');
    expect(visto).not.toContain('Nginx');
    expect(visto).not.toContain('PUERTO_OCUPADO');
    expect(visto).not.toContain('0.3.0');
  });

  it('si el resumen no se puede preparar, se dice y se puede reportar igual', async () => {
    resumen.mockImplementation(() => Promise.reject(new Error('sin núcleo')));
    montar();
    solicitudes.reporte = { paso: 'No arranca' };
    await asentar();
    expect(document.body.textContent).toContain(t.sinResumen);
    q('reporte-solo-copiar')!.click();
    await asentar();
    expect(copiar).toHaveBeenCalledTimes(1);
  });
});
