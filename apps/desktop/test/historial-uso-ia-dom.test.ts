// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ResumenUsoIa } from '../src/shared/api';
import HistorialUsoIa from '../src/renderer/componentes/HistorialUsoIa.vue';
import { diccionarios } from '../src/renderer/i18n';
import { PESTANAS_IA } from '../src/renderer/rutas';

// G2i: la pestaña «Uso» de IA con una API simulada (datos fijos; nada del disco ni de la hora real).
const t = diccionarios.es.iaUso;
const tg = diccionarios.es.graficoUso;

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
      costeUsd: i === 6 ? 0.0123 : 0,
      porProveedor:
        i === 6
          ? [
              { proveedor: 'OpenAI', local: false, solicitudes: 2, tokens: 1500, costeUsd: 0.0123 },
              { proveedor: 'Ollama', local: true, solicitudes: 1, tokens: 480, costeUsd: 0 },
              { proveedor: 'Otro', local: false, solicitudes: 1, tokens: 120, costeUsd: 0 },
            ]
          : [],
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
      tg.titulo(true),
    );
    expect(barras[0]!.querySelector('title')!.textContent).toMatch(/0 solicitudes/);
  });

  it('D2b: barras apiladas por proveedor, leyenda con totales, globo y total del período', async () => {
    const el = await montar();
    const barras = el.querySelectorAll('[data-testid="grafica-uso-barra"]');
    // Los días vacíos no tienen segmentos; el de hoy, uno por proveedor.
    expect(barras[0]!.querySelectorAll('path.serie')).toHaveLength(0);
    expect(barras[6]!.querySelectorAll('path.serie')).toHaveLength(3);
    const leyenda = q(el, 'grafica-uso-leyenda')!.textContent!;
    expect(leyenda).toContain('OpenAI');
    expect(leyenda).toContain('Ollama');
    expect(leyenda).toMatch(/1\.?500/);
    expect(q(el, 'uso-total-periodo')!.textContent).toContain('2.100');
    // Ratón (o foco con el teclado) sobre hoy: el globo dice el día, el total y cada proveedor.
    (barras[6]!.querySelector('rect.zona') as SVGElement).dispatchEvent(new Event('mouseenter'));
    await nextTick();
    const globo = q(el, 'grafica-uso-globo')!.textContent!;
    expect(globo).toContain('4 solicitudes');
    expect(globo).toContain('OpenAI');
    expect(barras[0]!.classList.contains('apagada')).toBe(true);
  });

  it('ronda IA: la línea vertical sigue al puntero y el globo da tokens, solicitudes y coste', async () => {
    const el = await montar();
    const svg = el.querySelector('[data-testid="grafica-uso"] svg') as SVGSVGElement;
    expect(q(el, 'grafica-uso-cursor')).toBeNull();
    // happy-dom no mide: el SVG empieza en x = 0 y el área de dibujo, tras el eje (56 px).
    svg.getBoundingClientRect = () => ({ left: 0, top: 0, width: 640, height: 220 }) as DOMRect;
    const mover = (clientX: number): void => {
      const e = new Event('pointermove', { bubbles: true }) as Event & { clientX: number };
      Object.defineProperty(e, 'clientX', { value: clientX });
      svg.dispatchEvent(e);
    };
    mover(630);
    await nextTick();
    const cursor = q(el, 'grafica-uso-cursor')!;
    expect(cursor.getAttribute('style')).toContain('translateX(630px)');
    const globo = q(el, 'grafica-uso-globo')!;
    expect(globo.querySelector('[data-cifra="tokens"]')!.textContent).toMatch(/2\.?100/);
    expect(globo.querySelector('[data-cifra="coste"]')!.textContent).toMatch(/0[.,]0123/);
    expect(globo.querySelector('[data-cifra="solicitudes"]')!.textContent).toBe('4 solicitudes');
    // El globo sigue al puntero (se apoya a la izquierda en la mitad derecha).
    expect(globo.getAttribute('style')).toContain('left: 630px');
    expect(globo.classList.contains('izquierda')).toBe(true);
    // Otro día, otra cifra; al salir del gráfico, ni línea ni globo.
    mover(70);
    await nextTick();
    expect(
      q(el, 'grafica-uso-globo')!.querySelector('[data-cifra="solicitudes"]')!.textContent,
    ).toBe('0 solicitudes');
    svg.dispatchEvent(new Event('pointerleave'));
    await nextTick();
    expect(q(el, 'grafica-uso-cursor')).toBeNull();
    expect(q(el, 'grafica-uso-globo')).toBeNull();
  });

  it('ronda IA: la línea y el globo se animan con suavidad salvo con «reducir movimiento»', () => {
    const v = readFileSync(
      path.join(__dirname, '..', 'src', 'renderer', 'componentes', 'GraficaUsoIa.vue'),
      'utf8',
    );
    expect(v).toMatch(/\.cursor \{[\s\S]*?transition: transform/);
    expect(v).toMatch(
      /@media \(prefers-reduced-motion: reduce\) \{[\s\S]*?\.cursor,[\s\S]*?transition: none/,
    );
  });

  it('D2b: cambiar a coste redibuja con el coste (solo los proveedores con coste)', async () => {
    const el = await montar();
    const coste = [...el.querySelectorAll('[data-testid="uso-metrica"] input')][1] as HTMLElement;
    coste.click();
    await nextTick();
    await nextTick();
    const barras = el.querySelectorAll('[data-testid="grafica-uso-barra"]');
    expect(barras[6]!.querySelectorAll('path.serie')).toHaveLength(1);
    expect(el.querySelector('[data-testid="grafica-uso"] svg')!.getAttribute('aria-label')).toBe(
      tg.titulo(false),
    );
  });

  it('D2b: 90 días pide el resumen de 90', async () => {
    const el = await montar();
    (el.querySelectorAll('input[type="radio"]')[2] as HTMLInputElement).click();
    await vi.waitFor(() => expect(api.usoResumen).toHaveBeenLastCalledWith({ dias: 90 }));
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
    expect(q(el, 'uso-vacio')!.textContent).toContain(t.vacio);
    expect(q(el, 'uso-vacio')!.textContent).toContain(tg.vacioTitulo);
    expect(q(el, 'grafica-uso')).toBeNull();
    expect(q(el, 'uso-tabla')).toBeNull();
    expect((q(el, 'uso-borrar') as HTMLButtonElement).disabled).toBe(true);
  });

  it('«Exportar CSV» es un botón verde sin relleno con icono, como «Descargar» de los modelos', async () => {
    const el = await montar();
    const b = q(el, 'uso-exportar')!;
    expect(b.className).toContain('n-button--success-type');
    expect(b.className).toContain('n-button--secondary');
    expect(b.querySelector('.n-button__icon')).not.toBeNull();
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
