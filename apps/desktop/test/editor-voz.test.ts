import { describe, expect, it } from 'vitest';
import {
  ajustesDe,
  BANDAS_VOZ,
  conservarTramo,
  fft,
  fundido,
  HistorialVoz,
  HZ_VOZ,
  MAX_DB_BANDA,
  MAX_SEGUNDOS_VOZ,
  normalizar,
  ondaPorColumnas,
  picoDe,
  PREAJUSTES_VOZ,
  preajusteDe,
  quitarTramo,
  reducirRuido,
  silenciar,
  sinCambios,
  tramoValido,
} from '../src/renderer/utilidades/editorVoz';

const tono = (segundos: number, hz = 440, amplitud = 0.5): Float32Array =>
  Float32Array.from(
    { length: Math.round(segundos * HZ_VOZ) },
    (_, i) => amplitud * Math.sin((2 * Math.PI * hz * i) / HZ_VOZ),
  );
const rms = (m: Float32Array): number => Math.sqrt(m.reduce((s, x) => s + x * x, 0) / m.length);
/** Ruido siempre igual (semilla fija): la prueba no depende del azar. */
function ruido(n: number, amplitud: number): Float32Array {
  let s = 12345;
  return Float32Array.from({ length: n }, () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return amplitud * (s / 0x3fffffff - 1);
  });
}

describe('cortes', () => {
  it('ordena y acota el tramo; uno vacío no es válido', () => {
    expect(tramoValido(100, { desde: 80, hasta: 20 })).toEqual({ desde: 20, hasta: 80 });
    expect(tramoValido(100, { desde: -5, hasta: 500 })).toEqual({ desde: 0, hasta: 100 });
    expect(tramoValido(100, { desde: 50, hasta: 50 })).toBeNull();
  });

  it('quitar un tramo acorta el audio y no deja un salto en la unión', () => {
    const m = tono(1);
    const r = quitarTramo(m, { desde: 10_000, hasta: 20_037 });
    expect(r.length).toBe(m.length - 10_037 - 240);
    let salto = 0;
    for (let i = 1; i < r.length; i++) salto = Math.max(salto, Math.abs(r[i]! - r[i - 1]!));
    // El mayor paso de un tono de 440 Hz a 0,5 es 0,029.
    expect(salto).toBeLessThan(0.04);
    expect(r.at(-1)).toBeCloseTo(m.at(-1)!, 6);
    expect([...r.slice(0, 50)]).toEqual([...m.slice(0, 50)]);
  });

  it('quitar el principio, el final o todo', () => {
    const m = tono(0.1);
    expect(quitarTramo(m, { desde: 0, hasta: 1000 }).length).toBe(m.length - 1000);
    expect(quitarTramo(m, { desde: m.length - 1000, hasta: m.length }).length).toBe(
      m.length - 1000,
    );
    expect(quitarTramo(m, { desde: 0, hasta: m.length }).length).toBe(0);
  });

  it('conservar deja solo el tramo con los bordes suaves y sin tocar el original', () => {
    const m = new Float32Array(48_000).fill(0.5);
    const r = conservarTramo(m, { desde: 1000, hasta: 25_000 });
    expect(r.length).toBe(24_000);
    expect(r[0]).toBe(0);
    expect(r[12_000]).toBe(0.5);
    expect(m[1000]).toBe(0.5);
  });

  it('silenciar y los fundidos solo tocan el tramo', () => {
    const m = new Float32Array(48_000).fill(0.5);
    const s = silenciar(m, { desde: 10_000, hasta: 20_000 });
    expect(s[15_000]).toBe(0);
    expect(s[9_999]).toBe(0.5);
    expect(s[20_000]).toBe(0.5);
    const f = fundido(m, { desde: 0, hasta: 1000 }, true);
    expect(f[0]).toBe(0);
    expect(f[999]).toBeCloseTo(0.5, 5);
    const b = fundido(m, { desde: 47_000, hasta: 48_000 }, false);
    expect(b.at(-1)).toBeCloseTo(0, 5);
    expect(b[46_999]).toBe(0.5);
  });
});

describe('volumen y onda', () => {
  it('normaliza a −1 dB y no amplifica el silencio', () => {
    expect(picoDe(normalizar(tono(0.1, 440, 0.1)))).toBeCloseTo(0.891, 2);
    const callado = new Float32Array(100);
    expect(normalizar(callado)).toBe(callado);
  });

  it('la onda recoge el mínimo y el máximo de cada columna, aun con más columnas que muestras', () => {
    const o = ondaPorColumnas(Float32Array.from([0, 1, -1, 0.5]), 2);
    expect([...o]).toEqual([0, 1, -1, 0.5]);
    expect(ondaPorColumnas(Float32Array.from([0.5]), 4).length).toBe(8);
    expect([...ondaPorColumnas(new Float32Array(0), 2)]).toEqual([0, 0, 0, 0]);
  });
});

describe('ruido de fondo', () => {
  it('la FFT y su inversa devuelven lo mismo', () => {
    const re = Float64Array.from({ length: 64 }, (_, i) => Math.sin(i) + i / 64);
    const original = [...re];
    const im = new Float64Array(64);
    fft(re, im);
    fft(re, im, true);
    re.forEach((x, i) => expect(x / 64).toBeCloseTo(original[i]!, 10));
  });

  it('baja mucho el ruido en las pausas y conserva la voz', async () => {
    const n = HZ_VOZ * 3;
    const fondo = ruido(n, 0.01);
    const voz = tono(3, 440, 0.4);
    const mezcla = fondo.map((x, i) => x + (i > HZ_VOZ && i < HZ_VOZ * 2 ? voz[i]! : 0));
    const avances: number[] = [];
    const r = await reducirRuido(mezcla, (x) => avances.push(x));
    expect(r.length).toBe(n);
    expect(rms(r.subarray(5000, 40_000))).toBeLessThan(rms(mezcla.subarray(5000, 40_000)) / 4);
    const a = HZ_VOZ + 10_000;
    expect(rms(r.subarray(a, a + 20_000))).toBeCloseTo(rms(mezcla.subarray(a, a + 20_000)), 2);
    expect(avances.length).toBeGreaterThan(0);
  });

  it('algo muy corto o en silencio digital se queda igual', async () => {
    const corto = tono(0.05);
    expect(await reducirRuido(corto)).toBe(corto);
    const nada = new Float32Array(HZ_VOZ);
    expect(await reducirRuido(nada)).toBe(nada);
  });
});

describe('ecualizador y deshacer', () => {
  it('los preajustes cubren todas las bandas, sin pasarse, y se reconocen', () => {
    for (const id of Object.keys(PREAJUSTES_VOZ) as (keyof typeof PREAJUSTES_VOZ)[]) {
      const a = ajustesDe(id);
      expect(a.bandas).toHaveLength(BANDAS_VOZ.length);
      expect(a.bandas.every((v) => Math.abs(v) <= MAX_DB_BANDA)).toBe(true);
      expect(preajusteDe(a)).toBe(id);
    }
    const a = ajustesDe('podcast');
    a.bandas[0] = 5;
    expect(preajusteDe(a)).toBeNull();
    // Cambiar una copia no cambia el preajuste.
    expect(PREAJUSTES_VOZ.podcast.bandas[0]).toBe(2);
    expect(sinCambios(ajustesDe('natural'))).toBe(true);
    expect(sinCambios(ajustesDe('natural', 3))).toBe(false);
  });

  it('deshace y rehace; un cambio nuevo olvida lo rehecho; suelta lo más viejo al llenarse', () => {
    const [a, b, c] = [1, 2, 3].map((x) => new Float32Array(10).fill(x)) as [
      Float32Array,
      Float32Array,
      Float32Array,
    ];
    const h = new HistorialVoz();
    h.anotar(a);
    h.anotar(b);
    expect(h.deshacer(c)).toBe(b);
    expect(h.rehacer(b)).toBe(c);
    expect(h.deshacer(c)).toBe(b);
    h.anotar(b);
    expect(h.puedeRehacer).toBe(false);
    const corto = new HistorialVoz(50);
    corto.anotar(a);
    corto.anotar(b);
    expect(corto.deshacer(c)).toBe(b);
    expect(corto.deshacer(b)).toBeNull();
  });

  it('el tope de duración cabe en lo que el núcleo deja guardar', () => {
    expect(MAX_SEGUNDOS_VOZ * HZ_VOZ * 2 + 44).toBeLessThan(120 * 1024 * 1024);
  });
});
