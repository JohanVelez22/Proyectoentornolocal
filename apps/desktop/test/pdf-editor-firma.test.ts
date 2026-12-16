import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as PDFLib from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { opcionesSeguras, type ModuloPdfJs } from '../src/renderer/utilidades/pdfEditor/carga';
import { construirPdf } from '../src/renderer/utilidades/pdfEditor/exportar';
import { crearImagen } from '../src/renderer/utilidades/pdfEditor/fabrica';
import {
  aGirado,
  cajaDeImagen,
  colocarImagen,
  GIROS,
  MANIJAS,
  redimensionar,
} from '../src/renderer/utilidades/pdfEditor/geometria';
import { dimensionesPng, tamanoInicial } from '../src/renderer/utilidades/pdfEditor/imagenes';
import { paginasDeFuente } from '../src/renderer/utilidades/pdfEditor/paginas';
import type { AnotacionImagen, EstadoDoc, Giro } from '../src/renderer/utilidades/pdfEditor/tipos';

/**
 * La firma (y cualquier imagen) del Editor de PDF conserva su proporción: al colocarla (dibujada,
 * escrita, importada o guardada), al cambiarle el tamaño con cualquier manija, en una página
 * girada, en pantalla y en el PDF que se guarda.
 */
const COMPONENTES = path.join(__dirname, '../src/renderer/componentes/herramientas/pdf');

/** Un PNG de `ancho`×`alto` (gris liso) hecho a mano: cabecera, IHDR, IDAT e IEND. */
function png(ancho: number, alto: number): Uint8Array {
  const zlib = createRequire(import.meta.url)('node:zlib') as typeof import('node:zlib');
  const crc = (b: Buffer): number => zlib.crc32(b);
  const bloque = (tipo: string, datos: Buffer): Buffer => {
    const cuerpo = Buffer.concat([Buffer.from(tipo, 'latin1'), datos]);
    const lon = Buffer.alloc(4);
    lon.writeUInt32BE(datos.length);
    const suma = Buffer.alloc(4);
    suma.writeUInt32BE(crc(cuerpo) >>> 0);
    return Buffer.concat([lon, cuerpo, suma]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(ancho, 0);
  ihdr.writeUInt32BE(alto, 4);
  ihdr[8] = 8; // 8 bits por canal
  ihdr[9] = 0; // escala de grises
  const filas = Buffer.alloc((ancho + 1) * alto, 0x80);
  for (let y = 0; y < alto; y++) filas[y * (ancho + 1)] = 0; // filtro «ninguno»
  return new Uint8Array(
    Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      bloque('IHDR', ihdr),
      bloque('IDAT', zlib.deflateSync(filas)),
      bloque('IEND', Buffer.alloc(0)),
    ]),
  );
}

describe('la firma guardada se coloca con su proporción real', () => {
  it('las medidas salen de la cabecera del PNG', () => {
    expect(dimensionesPng(png(640, 90))).toEqual({ ancho: 640, alto: 90 });
    expect(dimensionesPng(png(120, 300))).toEqual({ ancho: 120, alto: 300 });
    expect(dimensionesPng(new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0]))).toBeNull();
    expect(dimensionesPng(png(640, 90).subarray(0, 20))).toBeNull();
    expect(dimensionesPng(new Uint8Array(0))).toBeNull();
  });

  it('el diálogo ya no la da por 300×100', () => {
    const f = readFileSync(path.join(COMPONENTES, 'DialogoFirma.vue'), 'utf8');
    expect(f).not.toMatch(/ancho: 300/);
    expect(f).not.toMatch(/alto: 100/);
    expect(f).toMatch(/const medida = dimensionesPng\(datos\)/);
    expect(f).toMatch(/ancho: medida\.ancho,\s+alto: medida\.alto/);
  });

  it.each([
    [640, 90],
    [300, 100],
    [120, 300],
    [1400, 20],
    [50, 50],
  ])('una firma de %i×%i entra en su tamaño inicial sin deformarse', (ancho, alto) => {
    const t = tamanoInicial(ancho, alto, 160);
    expect(t.ancho / t.alto).toBeCloseTo(ancho / alto, 6);
    expect(Math.min(t.ancho, t.alto)).toBeGreaterThanOrEqual(8 - 1e-9);
  });
});

describe('cambiar el tamaño no deforma', () => {
  const caja = { x: 100, y: 200, ancho: 160, alto: 40 };
  const razon = caja.ancho / caja.alto;

  it.each(MANIJAS.flatMap((m) => [-500, -90, -7, 0, 13, 250].map((d) => [m, d] as const)))(
    'manija %s arrastrada %i: misma proporción',
    (m, d) => {
      for (const [dx, dy] of [
        [d, 0],
        [0, d],
        [d, d / 3],
        [-d / 2, d],
      ] as const) {
        const r = redimensionar(caja, m, dx, dy, { proporcional: true });
        expect(r.ancho / r.alto, `${m} ${dx},${dy}`).toBeCloseTo(razon, 6);
        expect(Math.min(r.ancho, r.alto)).toBeGreaterThan(0);
      }
    },
  );

  it('un lado crece centrado en el otro eje y la esquina contraria no se mueve', () => {
    const e = redimensionar(caja, 'e', 160, 0, { proporcional: true });
    expect(e).toMatchObject({ x: 100, ancho: 320, alto: 80, y: 180 });
    const n = redimensionar(caja, 'n', 0, -40, { proporcional: true });
    expect(n).toMatchObject({ alto: 80, ancho: 320, x: 20, y: 160 });
    const nw = redimensionar(caja, 'nw', -160, 0, { proporcional: true });
    expect(nw.x + nw.ancho).toBeCloseTo(260);
    expect(nw.y + nw.alto).toBeCloseTo(240);
  });

  it('el tamaño mínimo también conserva la proporción', () => {
    const r = redimensionar(caja, 'se', -1000, -1000, { proporcional: true, minimo: 6 });
    expect(r.ancho / r.alto).toBeCloseTo(razon, 6);
    const chico = redimensionar(caja, 'e', -159, 0, { proporcional: true, minimo: 6 });
    expect(chico.alto).toBeCloseTo(6);
    expect(chico.ancho).toBeCloseTo(24);
  });

  it('la página aplica la proporción a imágenes y firmas con cualquier manija', () => {
    const f = readFileSync(path.join(COMPONENTES, 'PaginaPdf.vue'), 'utf8');
    expect(f).toMatch(
      /proporcional: o\.tipo === 'imagen' \|\| o\.tipo === 'firma' \|\| ev\.shiftKey/,
    );
    // En pantalla, entera y con su proporción aunque la caja no la tuviera.
    expect(f).toMatch(/\.imagen \{[^}]*object-fit: contain;/);
  });
});

describe('en una página girada la firma queda derecha y sin deformar', () => {
  it.each(GIROS)('página girada %i°: se ve del tamaño pedido y derecha', (giro) => {
    const pagina = { ancho: 600, alto: 800 };
    const centro = { x: 250, y: 300 };
    const c = cajaDeImagen(giro, centro, 160, 40);
    // Lo que se VE: la caja llevada a la página girada mide 160×40.
    const a = aGirado(giro, pagina.ancho, pagina.alto, c.x, c.y);
    const b = aGirado(giro, pagina.ancho, pagina.alto, c.x + c.ancho, c.y + c.alto);
    expect(Math.abs(b.x - a.x)).toBeCloseTo(160);
    expect(Math.abs(b.y - a.y)).toBeCloseTo(40);
    // Centrada donde se hizo clic, y con el giro que deshace el de la página.
    expect(c.x + c.ancho / 2).toBeCloseTo(centro.x);
    expect(c.y + c.alto / 2).toBeCloseTo(centro.y);
    expect((c.rotacion + giro) % 360).toBe(0);
  });

  it('sin giro, la anotación no lleva rotación (como antes)', () => {
    const img = { datos: png(4, 1), formato: 'png' as const, url: 'data:x' };
    expect(crearImagen('firma', 'p', 0, 0, img, 160, 40)).not.toHaveProperty('rotacion');
    expect(crearImagen('firma', 'p', 0, 0, img, 40, 160, 270).rotacion).toBe(270);
  });

  it.each(GIROS)('rotación %i°: la imagen cabe entera en su caja con su proporción', (rot) => {
    const caja = {
      x: 30,
      y: 50,
      ancho: rot % 180 === 0 ? 160 : 40,
      alto: rot % 180 === 0 ? 40 : 160,
    };
    const c = colocarImagen(caja, 640, 160, rot);
    expect(c.ancho / c.alto).toBeCloseTo(4, 6);
    const rad = (c.grados * Math.PI) / 180;
    const esquina = (u: number, v: number) => ({
      x: c.x + Math.cos(rad) * u * c.ancho - Math.sin(rad) * v * c.alto,
      y: c.y + Math.sin(rad) * u * c.ancho + Math.cos(rad) * v * c.alto,
    });
    const pts = [esquina(0, 0), esquina(1, 0), esquina(0, 1), esquina(1, 1)];
    const xs = pts.map((p) => p.x);
    const ys = pts.map((p) => p.y);
    // Llena la caja exacta (la proporción de la caja es la de la imagen girada).
    expect(Math.min(...xs)).toBeCloseTo(caja.x);
    expect(Math.max(...xs)).toBeCloseTo(caja.x + caja.ancho);
    expect(Math.min(...ys)).toBeCloseTo(caja.y);
    expect(Math.max(...ys)).toBeCloseTo(caja.y + caja.alto);
  });

  it('una caja con otra proporción no deforma: la imagen queda entera y centrada', () => {
    // La firma guardada que antes se daba por 300×100 y en realidad era de 640×90.
    const c = colocarImagen({ x: 0, y: 0, ancho: 160, alto: 160 / 3 }, 640, 90, 0);
    expect(c.ancho).toBeCloseTo(160);
    expect(c.alto).toBeCloseTo(22.5);
    expect(c.y).toBeCloseTo((160 / 3 - 22.5) / 2);
    expect(c.x).toBeCloseTo(0);
  });
});

describe('en el PDF guardado', () => {
  const req = createRequire(import.meta.url);
  async function pdfjs(): Promise<ModuloPdfJs & { OPS: Record<string, number> }> {
    const raiz = path.dirname(req.resolve('pdfjs-dist/package.json'));
    const m = (await import(
      /* @vite-ignore */ pathToFileURL(path.join(raiz, 'legacy', 'build', 'pdf.mjs')).href
    )) as ModuloPdfJs & { OPS: Record<string, number> };
    m.GlobalWorkerOptions.workerSrc = pathToFileURL(
      path.join(raiz, 'legacy', 'build', 'pdf.worker.mjs'),
    ).href;
    return m;
  }

  type M = [number, number, number, number, number, number];
  const por = (a: M, b: M): M => [
    a[0] * b[0] + a[2] * b[1],
    a[1] * b[0] + a[3] * b[1],
    a[0] * b[2] + a[2] * b[3],
    a[1] * b[2] + a[3] * b[3],
    a[0] * b[4] + a[2] * b[5] + a[4],
    a[1] * b[4] + a[3] * b[5] + a[5],
  ];

  /** Las matrices con las que se pinta cada imagen de la primera página (espacio de usuario). */
  async function imagenesPintadas(bytes: Uint8Array): Promise<M[]> {
    const m = await pdfjs();
    const doc = await m.getDocument(opcionesSeguras(bytes) as never).promise;
    const pagina = await doc.getPage(1);
    const ops = await (
      pagina as unknown as {
        getOperatorList(): Promise<{ fnArray: number[]; argsArray: unknown[][] }>;
      }
    ).getOperatorList();
    const pila: M[] = [];
    let ctm: M = [1, 0, 0, 1, 0, 0];
    const res: M[] = [];
    ops.fnArray.forEach((fn, i) => {
      if (fn === m.OPS['save']) pila.push(ctm);
      else if (fn === m.OPS['restore']) ctm = pila.pop() ?? ctm;
      else if (fn === m.OPS['transform']) ctm = por(ctm, ops.argsArray[i] as unknown as M);
      else if (fn === m.OPS['paintImageXObject']) res.push(ctm);
    });
    await doc.loadingTask.destroy();
    return res;
  }

  async function guardarCon(a: Omit<AnotacionImagen, 'id' | 'pagina'>, nativa: Giro = 0) {
    const origen = await PDFLib.PDFDocument.create();
    const p = origen.addPage([600, 800]);
    if (nativa !== 0) p.setRotation(PDFLib.degrees(nativa));
    const base =
      nativa === 90 || nativa === 270 ? { ancho: 800, alto: 600 } : { ancho: 600, alto: 800 };
    const estado: EstadoDoc = {
      paginas: paginasDeFuente(0, [{ ...base, nativa }]),
      anotaciones: [],
      campos: {},
    };
    const anot = { ...a, id: 'a1', pagina: estado.paginas[0]!.id } as AnotacionImagen;
    const r = await construirPdf(PDFLib, {
      fuentes: [await origen.save({ useObjectStreams: false })],
      estado: { ...estado, anotaciones: [anot] },
      maxPaginas: 10,
      maxBytes: 50 * 1024 * 1024,
    });
    const [m] = await imagenesPintadas(r.bytes);
    expect(m).toBeDefined();
    // La imagen es el cuadrado unidad: sus lados pintados son las dos columnas de la matriz.
    const ancho = Math.hypot(m![0], m![1]);
    const alto = Math.hypot(m![2], m![3]);
    return { ancho, alto, m: m! };
  }

  const firma = (extra: Partial<AnotacionImagen>): Omit<AnotacionImagen, 'id' | 'pagina'> => ({
    tipo: 'firma',
    x: 100,
    y: 200,
    ancho: 160,
    alto: 40,
    datos: png(640, 160),
    formato: 'png',
    url: 'data:x',
    ...extra,
  });

  it('una firma de 4:1 sale de 4:1', async () => {
    const r = await guardarCon(firma({}));
    expect(r.ancho).toBeCloseTo(160, 3);
    expect(r.alto).toBeCloseTo(40, 3);
  });

  it('una caja con otra proporción (la firma guardada de antes) no la deforma', async () => {
    // 640×90 colocada como si fuera 300×100: caja de 160×53,33.
    const r = await guardarCon(firma({ datos: png(640, 90), alto: 160 / 3 }));
    expect(r.ancho / r.alto).toBeCloseTo(640 / 90, 3);
    expect(r.ancho).toBeCloseTo(160, 3);
  });

  it.each([90, 180, 270] as const)(
    'colocada en una página girada %i° conserva la proporción y lleva su giro',
    async (giro) => {
      const c = cajaDeImagen(giro, { x: 250, y: 300 }, 160, 40);
      const r = await guardarCon(firma({ ...c }));
      expect(r.ancho / r.alto).toBeCloseTo(4, 3);
      expect(r.ancho).toBeCloseTo(160, 3);
      // El lado largo de la imagen va a lo largo del lado largo de su caja.
      const horizontal = Math.abs(r.m[0]) > Math.abs(r.m[1]);
      expect(horizontal).toBe(giro === 180);
    },
  );

  it.each([90, 270] as const)(
    'en una página con giro propio (%i°) tampoco se deforma',
    async (nativa) => {
      const r = await guardarCon(firma({}), nativa);
      expect(r.ancho).toBeCloseTo(160, 3);
      expect(r.alto).toBeCloseTo(40, 3);
    },
  );
});
