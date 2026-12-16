// @vitest-environment happy-dom
import { NMessageProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  calcularDvNit,
  formatearNumeroNit,
  leerNit,
  PESOS_NIT,
} from '../src/renderer/utilidades/nit';

const copiado = vi.hoisted(() => ({ texto: '' }));
vi.mock('../src/renderer/composables/useHerramienta', () => ({
  useCopiar: () => (t: string) => {
    copiado.texto = t;
  },
}));
import Nit from '../src/renderer/componentes/herramientas/Nit.vue';

/** Cálculo independiente (sin la función del módulo) para cruzar los resultados. */
function dvAMano(nit: string): number {
  const pesos = [3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71];
  let suma = 0;
  for (let i = 0; i < nit.length; i++) suma += Number(nit[nit.length - 1 - i]) * pesos[i]!;
  const r = suma % 11;
  return r > 1 ? 11 - r : r;
}

describe('NIT: dígito de verificación de la DIAN', () => {
  it('los pesos son los 15 de la DIAN, de derecha a izquierda', () => {
    expect(PESOS_NIT).toEqual([3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71]);
  });

  // NIT públicos con su DV publicado: DIAN 800.197.268-4, Ecopetrol 899.999.068-1,
  // Bancolombia 890.903.938-8 (calculados también a mano en la prueba).
  it.each([
    ['800197268', 4],
    ['899999068', 1],
    ['890903938', 8],
  ])('%s → %i', (nit, dv) => {
    expect(calcularDvNit(nit).dv).toBe(dv);
    expect(dvAMano(nit)).toBe(dv);
  });

  it('DIAN 800197268: suma 733, residuo 7 y DV 11 − 7 = 4', () => {
    const c = calcularDvNit('800197268');
    expect(c.suma).toBe(733);
    expect(c.residuo).toBe(7);
    expect(c.productos[0]).toEqual({ cifra: 8, peso: 3 });
  });

  it('residuo 0 o 1: el DV es el propio residuo', () => {
    // 1×3 = 3 → residuo 3 → 8; buscamos casos de residuo 0 y 1 entre números cortos.
    let cero = '';
    let uno = '';
    for (let n = 1; n < 2000 && (!cero || !uno); n++) {
      const c = calcularDvNit(String(n));
      if (c.residuo === 0 && !cero) cero = String(n);
      if (c.residuo === 1 && !uno) uno = String(n);
    }
    expect(calcularDvNit(cero).dv).toBe(0);
    expect(calcularDvNit(uno).dv).toBe(1);
  });

  it('coincide con el cálculo a mano en 500 números al azar de 1 a 15 cifras', () => {
    for (let i = 0; i < 500; i++) {
      const largo = 1 + (i % 15);
      const nit = Array.from({ length: largo }, () => Math.floor(Math.random() * 10)).join('');
      expect(calcularDvNit(nit).dv).toBe(dvAMano(nit));
    }
  });

  it('lee puntos, comas, espacios y el guion del DV', () => {
    expect(leerNit('800.197.268')).toEqual({ numero: '800197268', dvEscrito: null });
    expect(leerNit(' 800,197,268 - 4 ')).toEqual({ numero: '800197268', dvEscrito: 4 });
    expect(leerNit('800 197 268-4')).toEqual({ numero: '800197268', dvEscrito: 4 });
    expect(leerNit('')).toEqual({ error: 'vacio' });
    expect(leerNit('80A197')).toEqual({ error: 'caracteres' });
    expect(leerNit('1-2-3')).toEqual({ error: 'caracteres' });
    expect(leerNit('800197268-45')).toEqual({ error: 'dv' });
    expect(leerNit('1234567890123456')).toEqual({ error: 'largo' });
  });

  it('formatea con puntos de miles', () => {
    expect(formatearNumeroNit('800197268')).toBe('800.197.268');
    expect(formatearNumeroNit('12345')).toBe('12.345');
    expect(formatearNumeroNit('123')).toBe('123');
  });
});

describe('Nit.vue en un DOM real', () => {
  let app: App | null = null;
  afterEach(() => {
    app?.unmount();
    app = null;
    document.body.replaceChildren();
  });

  async function escribir(valor: string): Promise<HTMLElement> {
    const el = document.createElement('div');
    document.body.appendChild(el);
    app = createApp({ render: () => h(NMessageProvider, null, () => h(Nit)) });
    app.mount(el);
    await nextTick();
    const input = el.querySelector<HTMLInputElement>('[data-testid="nit-entrada"] input')!;
    input.value = valor;
    input.dispatchEvent(new Event('input'));
    await nextTick();
    return el;
  }

  it('muestra el DV, el NIT formateado y copia', async () => {
    const el = await escribir('800.197.268');
    expect(el.querySelector('[data-testid="nit-dv"]')!.textContent).toBe('4');
    expect(el.querySelector('[data-testid="nit-completo"]')!.textContent).toBe('800.197.268-4');
    (el.querySelector('[data-testid="nit-copiar"]') as HTMLButtonElement).click();
    expect(copiado.texto).toBe('800.197.268-4');
    (el.querySelector('[data-testid="nit-copiar-plano"]') as HTMLButtonElement).click();
    expect(copiado.texto).toBe('800197268-4');
  });

  it('comprueba el DV escrito y explica que la cédula no tiene DV', async () => {
    const el = await escribir('800197268-5');
    expect(el.querySelector('[data-testid="nit-verificacion"]')!.textContent).toContain('4');
    expect(el.querySelector('[data-testid="nit-cedula"]')!.textContent).toContain('cédula');
  });

  it('un texto inválido muestra el error y ningún resultado', async () => {
    const el = await escribir('12ab');
    expect(el.querySelector('[data-testid="nit-error"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="nit-resultado"]')).toBeNull();
  });
});
