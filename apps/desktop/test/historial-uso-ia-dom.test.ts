// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ResumenUsoIa } from '../src/shared/api';
import HistorialUsoIa from '../src/renderer/componentes/HistorialUsoIa.vue';
import { diccionarios } from '../src/renderer/i18n';
import { PESTANAS_IA } from '../src/renderer/rutas';

// G2i: la pestaña «Uso» de IA con una API simulada (datos fijos; nada del disco ni de la hora real).
const t = diccionarios.es.iaUso;

function resumen(extra: Partial<ResumenUsoIa> = {}): ResumenUsoIa {
  return {
    dias: 7,
    origen: null,
    totales: {
      solicitudes: 4,
      errores: 1,
      entrada: 1500,
      salida: 600,
      estimadas: 2,
      costeUsd: 0.0123,
      sinPrecio: 1,
      duracionMediaMs: 1250,
    },
    serie: Array.from({ length: 7 }, (_, i) => ({
      dia: `2026-11-${24 + i}`,
      solicitudes: i === 6 ? 4 : 0,
      entrada: i === 6 ? 1500 : 0,
      salida: i === 6 ? 600 : 0,
      costeUsd: 0,
    })),
    porModelo: [
      {
        proveedor: 'OpenAI',
        modelo: 'gpt-4o-mini',
        local: false,
        solicitudes: 2,
        errores: 1,
        entrada: 1000,
        salida: 500,
        estimadas: 0,
        costeUsd: 0.0123,
      },
      {
        proveedor: 'Ollama',
        modelo: 'llama3.2:3b',
        local: true,
        solicitudes: 1,
        errores: 0,
        entrada: 400,
        salida: 80,
        estimadas: 1,
        costeUsd: 0,
      },
      {
        proveedor: 'Otro',
        modelo: 'modelo-raro',
        local: false,
        solicitudes: 1,
        errores: 0,
        entrada: 100,
        salida: 20,
        estimadas: 1,
        costeUsd: null,
      },
    ],
    origenes: [
      { origen: 'zenpas', solicitudes: 2 },
      { origen: 'chat', solicitudes: 2 },
    ],
    fechaPrecios: '2026-11-30',
    retencionDias: 90,
    ...extra,
  };
}

const montados: { app: App; el: HTMLElement }[] = [];
let api: {
  usoResumen: ReturnType<typeof vi.fn>;
  usoExportar: ReturnType<typeof vi.fn>;
  usoBorrar: ReturnType<typeof vi.fn>;
};
beforeEach(() => {
  api = {
    usoResumen: vi.fn(async () => resumen()),
    usoExportar: vi.fn(async () => ({ guardado: true })),
    usoBorrar: vi.fn(async () => 4),
  };
  (window as unknown as { entorno: unknown }).entorno = { ia: api };
});
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.replaceChildren();
});

async function montar(): Promise<HTMLElement> {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(HistorialUsoIa))),
      ),
  });
  app.mount(el);
  montados.push({ app, el });
  await vi.waitFor(() => expect(el.querySelector('[data-testid="uso-tarjetas"]')).not.toBeNull());
  await nextTick();
  return el;
}
const q = (el: HTMLElement, id: string): HTMLElement | null =>
  el.querySelector(`[data-testid="${id}"]`);
const boton = (el: ParentNode, texto: string): HTMLElement | undefined =>
  [...el.querySelectorAll('button')].find((b) => b.textContent?.trim() === texto);

describe('IA › Uso: historial de uso', () => {
  it('«Uso» es una pestaña de IA con su etiqueta', () => {
    expect(PESTANAS_IA).toContain('uso');
    expect(diccionarios.es.iaProyecto.pestanas.uso).toBe('Uso');
  });

  it('pide 7 días sin filtro al abrir y muestra las tarjetas de totales', async () => {
    const el = await montar();
    expect(api.usoResumen).toHaveBeenCalledWith({ dias: 7 });
    expect(q(el, 'uso-solicitudes')!.textContent).toBe('4');
    expect(q(el, 'uso-tokens')!.textContent).toMatch(/2\.?100/);
    expect(q(el, 'uso-coste')!.textContent).toMatch(/0,0123|0\.0123/);
    expect(el.textContent).toContain('estimado');
    expect(q(el, 'uso-estimadas')!.textContent).toContain('2');
    expect(q(el, 'uso-sin-precio')!.textContent).toContain('1');
    expect(el.textContent).toContain('1,3 s');
  });

  it('dibuja una barra por día (también los vacíos) con su texto', async () => {
    const el = await montar();
    const barras = el.querySelectorAll('[data-testid="grafica-uso-barra"]');
    expect(barras).toHaveLength(7);
    expect(el.querySelector('[data-testid="grafica-uso"] svg')!.getAttribute('aria-label')).toBe(
      t.graficaAria,
    );
    expect(barras[0]!.querySelector('title')!.textContent).toMatch(/0 solicitudes/);
  });

  it('la tabla marca lo local, lo sin precio y los tokens estimados', async () => {
    const el = await montar();
    const filas = [...el.querySelectorAll('[data-testid="uso-tabla"] tbody tr')].map((f) =>
      f.textContent!.replace(/\s+/g, ' ').trim(),
    );
    expect(filas).toHaveLength(3);
    expect(filas[1]).toContain('llama3.2:3b');
    expect(filas[1]).toContain('(local)');
    expect(filas[1]).toContain('≈');
    expect(filas[2]).toContain(t.sinPrecio);
    expect(filas[0]).not.toContain('≈');
  });

  it('la nota dice que el coste es estimado, con la fecha de la tabla y que puede variar', async () => {
    const el = await montar();
    const nota = q(el, 'uso-nota-precios')!.textContent!;
    expect(nota).toContain('2026-11-30');
    expect(nota).toMatch(/estimación/);
    expect(nota).toMatch(/pueden variar/);
    expect(q(el, 'uso-privacidad')!.textContent).toMatch(/nunca incluye el texto/);
  });

  it('cambiar a 30 días vuelve a pedir el resumen', async () => {
    const el = await montar();
    (el.querySelectorAll('input[type="radio"]')[1] as HTMLInputElement).click();
    await vi.waitFor(() => expect(api.usoResumen).toHaveBeenLastCalledWith({ dias: 30 }));
  });

  it('el filtro por origen vuelve a pedir el resumen solo de ese origen', async () => {
    const el = await montar();
    (el.querySelector('.n-base-selection') as HTMLElement).click();
    await vi.waitFor(() =>
      expect(document.querySelectorAll('.n-base-select-option').length).toBeGreaterThan(0),
    );
    const opcion = [...document.querySelectorAll('.n-base-select-option')].find((o) =>
      o.textContent?.includes('Chat (2)'),
    ) as HTMLElement;
    opcion.click();
    await vi.waitFor(() =>
      expect(api.usoResumen).toHaveBeenLastCalledWith({ dias: 7, origen: 'chat' }),
    );
  });

  it('sin solicitudes dice que no hay nada y no dibuja gráfico ni tabla', async () => {
    api.usoResumen.mockResolvedValue(
      resumen({
        totales: {
          solicitudes: 0,
          errores: 0,
          entrada: 0,
          salida: 0,
          estimadas: 0,
          costeUsd: 0,
          sinPrecio: 0,
          duracionMediaMs: null,
        },
        porModelo: [],
        origenes: [],
      }),
    );
    const el = await montar();
    expect(q(el, 'uso-vacio')!.textContent).toBe(t.vacio);
    expect(q(el, 'grafica-uso')).toBeNull();
    expect(q(el, 'uso-tabla')).toBeNull();
    expect((q(el, 'uso-borrar') as HTMLButtonElement).disabled).toBe(true);
  });

  it('exportar llama al proceso principal (que abre «Guardar como»)', async () => {
    const el = await montar();
    q(el, 'uso-exportar')!.click();
    await vi.waitFor(() => expect(api.usoExportar).toHaveBeenCalledWith(undefined));
  });

  it('borrar pide confirmar: sin el «Borrar historial» del diálogo no se borra nada', async () => {
    const el = await montar();
    q(el, 'uso-borrar')!.click();
    await vi.waitFor(() => expect(document.body.textContent).toContain(t.borrarTitulo));
    expect(api.usoBorrar).not.toHaveBeenCalled();
    const confirmar = [...document.querySelectorAll('.n-dialog button')].find(
      (b) => b.textContent?.trim() === t.borrarConfirmar,
    ) as HTMLElement;
    confirmar.click();
    await vi.waitFor(() => expect(api.usoBorrar).toHaveBeenCalledWith(true));
    // y vuelve a leer el historial
    await vi.waitFor(() => expect(api.usoResumen.mock.calls.length).toBeGreaterThan(1));
    expect(boton(el, t.borrar)).toBeDefined();
  });
});
