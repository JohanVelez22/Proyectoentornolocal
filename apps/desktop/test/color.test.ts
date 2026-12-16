import { describe, expect, it } from 'vitest';
import {
  aHex,
  aHsl,
  aOklch,
  combinacionesDe,
  contraste,
  deHsl,
  deOklch,
  escalaDeTonos,
  escribirColor,
  leerColor,
  nivelesCumplidos,
  razonTexto,
  sugerirAccesible,
  textoSobre,
  type Rgb,
} from '../src/renderer/utilidades/color';

const rgb = (texto: string): Rgb => {
  const c = leerColor(texto);
  if (!c.ok) throw new Error(`no se pudo leer «${texto}»`);
  return c.rgb;
};
const BLANCO = { r: 255, g: 255, b: 255 };
const NEGRO = { r: 0, g: 0, b: 0 };

describe('colores: leer', () => {
  it('HEX corto y largo, con o sin #, en mayúsculas o minúsculas', () => {
    expect(rgb('#2563EB')).toEqual({ r: 37, g: 99, b: 235 });
    expect(rgb('2563eb')).toEqual({ r: 37, g: 99, b: 235 });
    expect(rgb('#fa0')).toEqual({ r: 255, g: 170, b: 0 });
    expect(rgb('  #FFF  ')).toEqual(BLANCO);
  });

  it('RGB, HSL y OKLCH, con comas o con espacios', () => {
    expect(rgb('rgb(37, 99, 235)')).toEqual({ r: 37, g: 99, b: 235 });
    expect(rgb('rgb(37 99 235)')).toEqual({ r: 37, g: 99, b: 235 });
    expect(rgb('rgb(100% 0% 50%)')).toEqual({ r: 255, g: 0, b: 128 });
    expect(rgb('hsl(0, 100%, 50%)')).toEqual({ r: 255, g: 0, b: 0 });
    expect(rgb('hsl(120deg 100% 25%)')).toEqual({ r: 0, g: 128, b: 0 });
    expect(rgb('oklch(100% 0 0)')).toEqual(BLANCO);
    expect(rgb('oklch(0 0 0)')).toEqual(NEGRO);
    // El rojo puro de sRGB en OKLCH (valores de la especificación de CSS Color 4).
    expect(rgb('oklch(62.8% 0.2577 29.23)')).toEqual({ r: 255, g: 0, b: 0 });
  });

  it('avisa de la transparencia (no la usa) y dice en qué formato venía', () => {
    expect(leerColor('rgba(0, 0, 0, 0.5)')).toMatchObject({ ok: true, alfa: true, rgb: NEGRO });
    expect(leerColor('#2563EB80')).toMatchObject({ ok: true, alfa: true, formato: 'hex' });
    expect(leerColor('hsl(10 20% 30% / 40%)')).toMatchObject({ ok: true, alfa: true });
    expect(leerColor('#2563EB')).toMatchObject({ alfa: false, formato: 'hex' });
    expect(leerColor('oklch(50% 0.1 200)')).toMatchObject({ formato: 'oklch' });
  });

  it('un OKLCH que la pantalla no puede mostrar se acerca al más parecido y lo dice', () => {
    const c = leerColor('oklch(70% 0.4 150)');
    expect(c).toMatchObject({ ok: true, fueraDeGama: true });
    if (!c.ok) return;
    // Conserva el tono y la luminosidad; solo pierde saturación.
    const vuelta = aOklch(c.rgb);
    expect(vuelta.l).toBeCloseTo(0.7, 1);
    expect(Math.abs(vuelta.h - 150)).toBeLessThan(3);
    expect(vuelta.c).toBeLessThan(0.4);
    expect(leerColor('oklch(55% 0.1 260)')).toMatchObject({ fueraDeGama: false });
  });

  it('rechaza lo que no es un color en vez de inventarlo', () => {
    for (const malo of [
      '',
      'azul',
      '#12',
      '#12345',
      '#GGGGGG',
      'rgb(300, 0, 0)',
      'rgb(1, 2)',
      'rgb(1, 2, 3, 4, 5)',
      'rgb(a, b, c)',
      'hsl(10, 200%, 50%)',
      'oklch(2 0.1 100)',
      'cmyk(1 2 3)',
      'rgb(1, 2, 3',
      `#${'f'.repeat(90)}`,
    ]) {
      expect(leerColor(malo), malo).toEqual({ ok: false });
    }
  });
});

describe('colores: convertir', () => {
  it('escribe los cuatro formatos como en CSS', () => {
    const azul = rgb('#2563EB');
    expect(escribirColor(azul, 'hex')).toBe('#2563EB');
    expect(escribirColor(azul, 'rgb')).toBe('rgb(37, 99, 235)');
    expect(escribirColor(azul, 'hsl')).toBe('hsl(221, 83%, 53%)');
    expect(escribirColor(azul, 'oklch')).toBe('oklch(54.6% 0.215 262.9)');
    expect(escribirColor(BLANCO, 'oklch')).toBe('oklch(100% 0 0)');
    expect(escribirColor(NEGRO, 'hsl')).toBe('hsl(0, 0%, 0%)');
  });

  it('ida y vuelta por HSL y por OKLCH devuelve el mismo color', () => {
    for (const h of ['#2563EB', '#FF0000', '#00FF00', '#0000FF', '#808080', '#F59E0B', '#0F172A']) {
      const c = rgb(h);
      expect(aHex(deHsl(aHsl(c))), h).toBe(h);
      expect(aHex(deOklch(aOklch(c)).rgb), h).toBe(h);
      expect(aHex(rgb(escribirColor(c, 'rgb'))), h).toBe(h);
    }
  });
});

describe('colores: contraste WCAG', () => {
  it('negro sobre blanco es 21 y un color consigo mismo es 1', () => {
    expect(contraste(NEGRO, BLANCO)).toBeCloseTo(21, 5);
    expect(contraste(BLANCO, NEGRO)).toBeCloseTo(21, 5);
    expect(contraste(rgb('#2563EB'), rgb('#2563EB'))).toBe(1);
  });

  it('coincide con los valores conocidos', () => {
    // #767676 sobre blanco es el gris más claro que cumple AA: 4,54.
    expect(razonTexto(contraste(rgb('#767676'), BLANCO))).toBe('4.54');
    expect(razonTexto(contraste(rgb('#777777'), BLANCO))).toBe('4.47');
    expect(razonTexto(contraste(rgb('#2563EB'), BLANCO))).toBe('5.16');
    expect(razonTexto(contraste(rgb('#FF0000'), BLANCO))).toBe('3.99');
  });

  it('los niveles no redondean a favor', () => {
    expect(nivelesCumplidos(4.499)).toEqual({
      aaNormal: false,
      aaGrande: true,
      aaaNormal: false,
      aaaGrande: false,
    });
    expect(nivelesCumplidos(4.5)).toMatchObject({ aaNormal: true, aaaGrande: true });
    expect(nivelesCumplidos(7)).toMatchObject({ aaaNormal: true });
    expect(nivelesCumplidos(2.99)).toMatchObject({ aaGrande: false });
    expect(razonTexto(4.499)).toBe('4.49');
  });
});

describe('colores: sugerencia accesible', () => {
  it('propone un color parecido que sí cumple, del mismo tono', () => {
    const texto = rgb('#8B95A5');
    const s = sugerirAccesible(texto, BLANCO, 4.5)!;
    expect(contraste(s, BLANCO)).toBeGreaterThanOrEqual(4.5);
    // Lo mínimo: apenas pasa del objetivo.
    expect(contraste(s, BLANCO)).toBeLessThan(4.9);
    expect(Math.abs(aOklch(s).h - aOklch(texto).h)).toBeLessThan(4);
  });

  it('sobre un fondo oscuro aclara en vez de oscurecer', () => {
    const fondo = rgb('#0F172A');
    const texto = rgb('#475569');
    const s = sugerirAccesible(texto, fondo, 4.5)!;
    expect(contraste(s, fondo)).toBeGreaterThanOrEqual(4.5);
    expect(aOklch(s).l).toBeGreaterThan(aOklch(texto).l);
  });

  it('no propone nada si ya cumple o si con ese fondo es imposible', () => {
    expect(sugerirAccesible(NEGRO, BLANCO, 7)).toBeNull();
    // Sobre un gris medio nada llega a 7: ni el negro ni el blanco.
    const gris = rgb('#777777');
    expect(contraste(NEGRO, gris)).toBeLessThan(7);
    expect(contraste(BLANCO, gris)).toBeLessThan(7);
    expect(sugerirAccesible(rgb('#888888'), gris, 7)).toBeNull();
    // Pero AA (4,5) siempre se puede.
    expect(sugerirAccesible(rgb('#888888'), gris, 4.5)).not.toBeNull();
  });

  it('con cualquier par, la sugerencia AA existe y cumple', () => {
    const muestras = ['#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#808080', '#123456', '#FEDCBA'];
    for (const a of muestras) {
      for (const b of muestras) {
        const [texto, fondo] = [rgb(a), rgb(b)];
        if (contraste(texto, fondo) >= 4.5) continue;
        const s = sugerirAccesible(texto, fondo, 4.5);
        expect(s, `${a} sobre ${b}`).not.toBeNull();
        expect(contraste(s!, fondo), `${a} sobre ${b}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});

describe('colores: paleta', () => {
  it('la escala tiene 9 tonos, de claro a oscuro', () => {
    const tonos = escalaDeTonos(rgb('#2563EB'));
    expect(tonos).toHaveLength(9);
    const l = tonos.map((t) => aOklch(t).l);
    for (let i = 1; i < l.length; i++) expect(l[i]!).toBeLessThan(l[i - 1]!);
    expect(new Set(tonos.map(aHex)).size).toBe(9);
  });

  it('las combinaciones giran el tono: complementario, análogos y tríada', () => {
    const base = rgb('#2563EB');
    const c = combinacionesDe(base);
    expect(c.complementario).toHaveLength(1);
    expect(c.analogo).toHaveLength(2);
    expect(c.triada).toHaveLength(2);
    const giro = (x: Rgb): number => (aOklch(x).h - aOklch(base).h + 360) % 360;
    expect(Math.abs(giro(c.complementario[0]!) - 180)).toBeLessThan(6);
  });

  it('el rótulo de una muestra es negro o blanco, el que mejor se lea', () => {
    expect(textoSobre(rgb('#FFFF00'))).toEqual(NEGRO);
    expect(textoSobre(rgb('#1E3A8A'))).toEqual(BLANCO);
  });
});
