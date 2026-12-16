import { describe, expect, it } from 'vitest';
import { limpiarTextoCodigo } from '../src/main/ocrCodigos';
import {
  leerConPasadas,
  mejorQue,
  planDeModo,
  textoConDiseno,
  votar,
  type LecturaOcr,
  type PaginaTesseract,
  type TrabajadorTesseract,
} from '../src/main/ocrMotor';
import { opcionesOcr } from '../src/main/validacion';
import {
  anguloInclinacion,
  aGris,
  fondoOscuro,
  girarGris,
  preprocesar,
  quitarMotas,
  sauvola,
  umbralOtsu,
  type ImagenRgba,
} from '../src/shared/ocrPreprocesado';

/**
 * Imagen a texto: preprocesado (píxeles sintéticos), motor de pasadas y votación con un worker
 * falso, y la validación de las opciones en el IPC. La calidad real se mide en
 * `ocr-calidad.test.ts` (solo local, con Tesseract de verdad).
 */

/** Imagen RGBA de `ancho`×`alto` con fondo `f` y barras (renglones de «texto») de color `t`. */
function renglones(
  ancho: number,
  alto: number,
  o: { fondo: number; tinta: number; alto: number; separacion: number; grados?: number },
): ImagenRgba {
  const d = new Uint8ClampedArray(ancho * alto * 4);
  const r = ((o.grados ?? 0) * Math.PI) / 180;
  for (let y = 0; y < alto; y++) {
    for (let x = 0; x < ancho; x++) {
      // Coordenada vertical «enderezada»: así las barras salen giradas `grados`.
      const yr = (y - alto / 2) * Math.cos(r) - (x - ancho / 2) * Math.sin(r) + alto / 2;
      const enMargen = x < 20 || x > ancho - 20 || yr < 20 || yr > alto - 20;
      // Barras partidas en «palabras» de 6 px con 3 px de hueco: componentes de un carácter.
      const tinta =
        !enMargen && Math.floor(yr - 20) % (o.alto + o.separacion) < o.alto && x % 9 < 6;
      const v = tinta ? o.tinta : o.fondo;
      const j = (y * ancho + x) * 4;
      d[j] = v;
      d[j + 1] = v;
      d[j + 2] = v;
      d[j + 3] = 255;
    }
  }
  return { ancho, alto, datos: d };
}

const negros = (img: ImagenRgba): number => {
  let n = 0;
  for (let i = 0; i < img.datos.length; i += 4) if (img.datos[i] === 0) n++;
  return n;
};

describe('preprocesado', () => {
  it('detecta el texto claro sobre fondo oscuro y lo invierte', () => {
    const oscuro = renglones(200, 120, { fondo: 30, tinta: 230, alto: 8, separacion: 12 });
    expect(fondoOscuro(aGris(oscuro), 200, 120)).toBe(true);
    const r = preprocesar(oscuro, { escalar: false, enderezar: false });
    expect(r.info.invertida).toBe(true);
    // Tras invertir y binarizar, el fondo es blanco: la mayoría de píxeles no son negros.
    expect(negros(r.imagen)).toBeLessThan((r.imagen.ancho * r.imagen.alto) / 2);
    const claro = renglones(200, 120, { fondo: 240, tinta: 20, alto: 8, separacion: 12 });
    expect(preprocesar(claro, { escalar: false }).info.invertida).toBe(false);
  });

  it('amplía el texto pequeño (×2–×4) con un tope de píxeles y deja el grande como está', () => {
    const pequeno = renglones(160, 80, { fondo: 255, tinta: 0, alto: 6, separacion: 8 });
    const r = preprocesar(pequeno, { enderezar: false });
    expect(r.info.escala).toBeGreaterThanOrEqual(2);
    expect(r.info.escala).toBeLessThanOrEqual(4);
    expect(r.imagen.ancho).toBeGreaterThan(160 * 2);
    const grande = renglones(400, 200, { fondo: 255, tinta: 0, alto: 30, separacion: 20 });
    expect(preprocesar(grande, { enderezar: false }).info.escala).toBe(1);
    const tope = preprocesar(pequeno, { enderezar: false, maxPixeles: 160 * 80 * 2 });
    expect(tope.imagen.ancho * tope.imagen.alto).toBeLessThan(160 * 80 * 2 + 200 * 60);
    // Con todo apagado solo se pasa a gris con margen.
    const nada = preprocesar(pequeno, {
      escalar: false,
      invertir: false,
      enderezar: false,
      quitarRuido: false,
      binarizar: false,
    });
    expect(nada.info).toMatchObject({ escala: 1, invertida: false, angulo: 0, binarizada: false });
  });

  it('mide la inclinación y la endereza solo si es clara', () => {
    const girada = renglones(300, 200, {
      fondo: 255,
      tinta: 0,
      alto: 6,
      separacion: 10,
      grados: 4,
    });
    const g = aGris(girada);
    const a = anguloInclinacion(g, 300, 200, umbralOtsu(g));
    expect(Math.abs(a - 4)).toBeLessThanOrEqual(0.6);
    const recta = renglones(300, 200, { fondo: 255, tinta: 0, alto: 6, separacion: 10 });
    const gr = aGris(recta);
    expect(anguloInclinacion(gr, 300, 200, umbralOtsu(gr))).toBe(0);
    // Girar amplía el lienzo y rellena de blanco.
    const r = girarGris(gr, 300, 200, 10);
    expect(r.ancho).toBeGreaterThan(300);
    expect(r.g[0]).toBe(255);
  });

  it('Sauvola separa texto y fondo con un degradado, y quitarMotas borra lo suelto', () => {
    const ancho = 120;
    const alto = 60;
    const g = new Uint8ClampedArray(ancho * alto);
    for (let y = 0; y < alto; y++) {
      for (let x = 0; x < ancho; x++) {
        // Fondo de 250 a 130 (degradado) con una barra 70 niveles más oscura.
        const fondo = 250 - x;
        g[y * ancho + x] = y >= 25 && y < 35 && x >= 10 && x < 110 ? fondo - 70 : fondo;
      }
    }
    const b = sauvola(g, ancho, alto, 31);
    expect(b[30 * ancho + 100]).toBe(0); // barra en la zona oscura del degradado
    expect(b[5 * ancho + 100]).toBe(255); // fondo en la zona oscura
    expect(b[5 * ancho + 5]).toBe(255);
    b[2 * ancho + 2] = 0; // una mota
    quitarMotas(b, ancho, alto, 4);
    expect(b[2 * ancho + 2]).toBe(255);
    expect(b[30 * ancho + 50]).toBe(0);
  });
});

/** Worker falso: cada pasada devuelve lo que diga `responder(imagen, psm)`. */
function workerFalso(responder: (imagen: unknown, psm: string) => PaginaTesseract) {
  let psm = '';
  const parametros: Record<string, string>[] = [];
  const w: TrabajadorTesseract = {
    setParameters: async (p) => {
      parametros.push(p);
      psm = p['tessedit_pageseg_mode'] ?? '';
      return {};
    },
    recognize: async (imagen) => ({ data: responder(imagen, psm) }),
  };
  return { w, parametros };
}

function pagina(lineas: { t: string; c: number; x?: number; s?: number[] }[][]): PaginaTesseract {
  return {
    text: lineas.map((l) => l.map((p) => p.t).join(' ')).join('\n'),
    confidence: 0,
    blocks: [
      {
        paragraphs: [
          {
            lines: lineas.map((l, y) => ({
              bbox: { x0: 0, y0: y * 20, x1: 100, y1: y * 20 + 10 },
              words: l.map((p, k) => ({
                text: p.t,
                confidence: p.c,
                bbox: {
                  x0: p.x ?? k * 60,
                  y0: y * 20,
                  x1: (p.x ?? k * 60) + p.t.length * 10,
                  y1: y * 20 + 10,
                },
                symbols: [...p.t].map((ch, i) => ({ text: ch, confidence: p.s?.[i] ?? p.c })),
              })),
            })),
          },
        ],
      },
    ],
  };
}

describe('motor de pasadas', () => {
  it('cada modo usa su segmentación; código lleva lista blanca y espacios entre palabras', () => {
    expect(planDeModo('texto', 'X').psms).toEqual(['3']);
    expect(planDeModo('linea', 'X').psms).toEqual(['7']);
    expect(planDeModo('tabla', 'X').parametros['preserve_interword_spaces']).toBe('1');
    const c = planDeModo('codigo', 'AB-');
    expect(c.psms).toEqual(['7', '6']);
    expect(c.parametros['tessedit_char_whitelist']).toBe('AB-');
    // Los demás modos dejan la lista blanca vacía (el worker se reutiliza entre pasadas).
    expect(planDeModo('texto', 'AB-').parametros['tessedit_char_whitelist']).toBe('');
  });

  it('se queda con la procesada salvo que otra tenga claramente más confianza sin leer menos', async () => {
    const corta = pagina([[{ t: 'Hola', c: 96 }]]);
    const completa = pagina([
      [
        { t: 'Hola', c: 88 },
        { t: 'mundo', c: 88 },
      ],
    ]);
    const { w } = workerFalso((img) => (img === 'p' ? completa : corta));
    const l = await leerConPasadas(w, { original: 'o', procesada: 'p' }, 'texto');
    // La original tiene más confianza, pero se salta «mundo»: gana la procesada.
    expect(l.pasada.variante).toBe('procesada');
    expect(l.texto).toBe('Hola mundo');
    const mejor = pagina([
      [
        { t: 'Hola', c: 97 },
        { t: 'mundo', c: 97 },
      ],
    ]);
    const otro = workerFalso((img) => (img === 'p' ? completa : mejor));
    expect(
      (await leerConPasadas(otro.w, { original: 'o', procesada: 'p' }, 'texto')).pasada.variante,
    ).toBe('original');
  });

  it('mejorQue: algo leído gana a nada', () => {
    const vacia: LecturaOcr = {
      texto: '',
      confianza: 0,
      palabras: [],
      pasada: { variante: 'original', psm: '3' },
    };
    const algo: LecturaOcr = {
      texto: 'a',
      confianza: 10,
      palabras: [{ texto: 'a', confianza: 10, linea: 0 }],
      pasada: { variante: 'procesada', psm: '3' },
    };
    expect(mejorQue(algo, vacia)).toBe(true);
    expect(mejorQue(vacia, algo)).toBe(false);
    expect(mejorQue(vacia, null)).toBe(true);
  });

  it('código: vota carácter a carácter entre imágenes con la misma forma', async () => {
    const lecturas: Record<string, PaginaTesseract> = {
      p: pagina([[{ t: 'XK7Q-188Z', c: 60 }]]),
      g: pagina([[{ t: 'XK7Q-1B8Z', c: 55 }]]),
      o: pagina([[{ t: 'XK7Q-1B8Z', c: 50 }]]),
    };
    const { w } = workerFalso((img) => lecturas[img as string]!);
    const l = await leerConPasadas(w, { original: 'o', procesada: 'p', gris: 'g' }, 'codigo');
    expect(l.texto).toBe('XK7Q-1B8Z');
    expect(l.pasada.variante).toBe('votacion');
    // Con formas distintas (un grupo de más) no hay votación y se elige una lectura.
    const raras: Record<string, PaginaTesseract> = {
      p: pagina([[{ t: 'AB-CD', c: 90 }]]),
      g: pagina([[{ t: 'ABC-D', c: 80 }]]),
      o: pagina([[{ t: 'A-BCD', c: 70 }]]),
    };
    const r = await leerConPasadas(
      workerFalso((img) => raras[img as string]!).w,
      { original: 'o', procesada: 'p', gris: 'g' },
      'codigo',
    );
    expect(r.pasada.variante).toBe('procesada');
    expect(votar([])).toBeNull();
  });

  it('tabla: rehace las columnas por la posición de cada palabra', () => {
    const p = pagina([
      [
        { t: 'Producto', c: 90, x: 0 },
        { t: 'Precio', c: 90, x: 200 },
      ],
      [
        { t: 'Teclado', c: 90, x: 0 },
        { t: '45.90', c: 90, x: 200 },
      ],
    ]);
    const t = textoConDiseno(p).split('\n');
    expect(t[0]!.indexOf('Precio')).toBe(t[1]!.indexOf('45.90'));
    expect(t[0]!.indexOf('Precio')).toBeGreaterThan('Producto'.length + 1);
  });
});

describe('códigos y opciones', () => {
  it('el texto de un código se limpia de controles y marcas de dirección y se acota', () => {
    expect(limpiarTextoCodigo('a\u0000b\r\nc‮d')).toBe('ab\ncd');
    expect(limpiarTextoCodigo('x'.repeat(5000)).length).toBe(4000);
  });

  it('las opciones del IPC: solo claves conocidas y cada una con su tipo', () => {
    expect(opcionesOcr(undefined)).toEqual({});
    expect(
      opcionesOcr({ modo: 'codigo', patron: 'digitos', corregir: false, listaBlanca: '0-9' }),
    ).toEqual({ modo: 'codigo', patron: 'digitos', corregir: false, listaBlanca: '0-9' });
    for (const malo of [
      { modo: 'magia' },
      { patron: 'hex' },
      { corregir: 'no' },
      { listaBlanca: 'a\u0001' },
      { listaBlanca: 'x'.repeat(300) },
      { procesada: 'no son bytes' },
      { otra: 1 },
      [],
      'texto',
    ]) {
      expect(() => opcionesOcr(malo), JSON.stringify(malo)).toThrow();
    }
    const png = new Uint8Array([137, 80, 78, 71]);
    expect(opcionesOcr({ procesada: png, gris: png }).procesada).toBe(png);
  });
});
