// @vitest-environment happy-dom
import { createPinia, setActivePinia } from 'pinia';
import { createApp, h, type App } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import TarjetaHallazgo from '../src/renderer/componentes/TarjetaHallazgo.vue';
import { textos } from '../src/renderer/i18n';
import type { Hallazgo } from '../src/shared/api';

/**
 * Todas las tarjetas del Doctor se leen en el mismo orden: qué pasa, qué significa, qué hacer y,
 * solo después, los botones (la acción principal, los accesos «Ir a …» y, el último, Zen-Pas).
 * Antes «Ir a Proyectos» salía encima de la explicación.
 */
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
});
function montar(hallazgo: Hallazgo): HTMLElement {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const pinia = createPinia();
  setActivePinia(pinia);
  const app = createApp({ render: () => h(TarjetaHallazgo, { hallazgo }) });
  app.use(pinia);
  app.mount(el);
  montados.push({ app, el });
  return el;
}
/** ¿`a` va antes que `b` en el documento? */
const antes = (a: Element, b: Element): boolean =>
  (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;

const certificado: Hallazgo = {
  id: 'certificados:tienda',
  revision: 'certificados',
  gravedad: 'aviso',
  codigo: 'doctor.certificado_por_vencer',
  datos: { nombre: 'tienda.test', dias: 5 },
  evidencia: { codigo: 'texto', datos: { texto: 'vence en 5 días' } },
} as unknown as Hallazgo;
const puerto: Hallazgo = {
  id: 'puertos:nginx',
  revision: 'puertos',
  gravedad: 'error',
  codigo: 'doctor.puerto_ocupado',
  datos: { servicio: 'nginx', puerto: 80, proceso: 'otro.exe' },
  evidencia: { codigo: 'texto', datos: { texto: 'otro.exe en el 80' } },
  reparacion: { codigo: 'doctor.reparaciones.mover_puerto', requiereAdmin: false },
} as unknown as Hallazgo;

describe('orden de una tarjeta del Doctor', () => {
  for (const [nombre, hallazgo] of [
    ['sin reparación (certificado → «Ir a Proyectos»)', certificado],
    ['con reparación (puerto ocupado)', puerto],
  ] as const) {
    it(`${nombre}: explicación, después botones y Zen-Pas el último`, () => {
      const el = montar(hallazgo);
      const titulo = el.querySelector('.cabeza strong')!;
      const significa = el.querySelector('[data-testid="hallazgo-significa"]')!;
      const arreglo = el.querySelector('[data-testid="hallazgo-arreglo"]')!;
      const botones = [...el.querySelectorAll('.acciones button')];
      const acceso = el.querySelector('[data-acceso]')!;
      const ayuda = el.querySelector('[data-testid="hallazgo-pedir-ayuda"]')!;
      expect(significa.textContent!.length).toBeGreaterThan(10);
      expect(arreglo.textContent!.length).toBeGreaterThan(10);
      expect(acceso.textContent).toContain(textos.acciones.irA('').trim());
      expect(antes(titulo, significa)).toBe(true);
      expect(antes(significa, arreglo)).toBe(true);
      // Ningún botón (ni «Ir a …») antes de terminar la explicación.
      for (const b of el.querySelectorAll('button')) expect(antes(arreglo, b)).toBe(true);
      expect(botones.at(-1)).toBe(ayuda);
      // «Ver detalles» (lo técnico) queda debajo de los botones.
      expect(antes(ayuda, el.querySelector('[data-testid="ver-detalles"]')!)).toBe(true);
    });
  }

  it('la acción principal es «Corregir» si existe; si no, el primer acceso', () => {
    const con = [...montar(puerto).querySelectorAll('.acciones button')];
    expect(con[0]!.textContent).toContain(textos.doctor.reparar);
    expect(con[0]!.className).toContain('n-button--primary-type');
    expect(con.filter((b) => b.className.includes('n-button--primary-type'))).toHaveLength(1);
    const sin = [...montar(certificado).querySelectorAll('.acciones button')];
    expect(sin[0]!.hasAttribute('data-acceso')).toBe(true);
    expect(sin[0]!.className).toContain('n-button--primary-type');
    expect(sin[0]!.className).toContain('n-button--ghost');
    expect(sin.filter((b) => b.className.includes('n-button--primary-type'))).toHaveLength(1);
  });
});
