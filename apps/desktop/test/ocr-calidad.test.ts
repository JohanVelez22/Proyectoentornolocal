import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { corregirConfundibles } from '../../../packages/core/src/herramientas/ocrTexto';
import { leerCodigos, type ModuloZxing } from '../src/main/ocrCodigos';
import {
  CONFIG_SIN_DICCIONARIO,
  leerConPasadas,
  type TrabajadorTesseract,
} from '../src/main/ocrMotor';
import { preprocesar, type OpcionesPreprocesado } from '../src/shared/ocrPreprocesado';
import {
  canvasNativo,
  casosOcr,
  cer,
  datosIdiomaVerificados,
  distancia,
  type CasoOcr,
} from './soporte/ocrCasos';

/**
 * Calidad REAL de la imagen a texto (solo local): imágenes generadas aquí y Tesseract.js de verdad
 * con los datos del catálogo verificados por su SHA-512 (ver `soporte/ocrCasos.ts`). Compara la
 * lectura de antes (Tesseract tal cual, PSM 3, sin preprocesado) con la de ahora (preprocesado,
 * modo y pasadas, corrección de confundibles y lector de códigos). Con `WOLFCORE_OCR_INFORME`
 * escribe además el informe en Markdown.
 */
const datos = datosIdiomaVerificados(['spa', 'eng']);
const hayCanvas = (await canvasNativo()) !== null;
const requerir = createRequire(import.meta.url);
// Para afinar en local: opciones del preprocesado en JSON (p. ej. {"binarizar":false}).
const opcionesPre = JSON.parse(process.env['WOLFCORE_OCR_PRE'] ?? '{}') as OpcionesPreprocesado;

interface Medida {
  caso: CasoOcr;
  antes: string;
  despues: string;
  cerAntes: number;
  cerDespues: number;
  pasada: string;
  codigos: string[];
  segundos: number;
}

/** Máximo CER admitido después, por grupo (umbrales razonables, con margen). */
const UMBRAL: Record<CasoOcr['grupo'], number> = {
  // 10–12 px con I/1/l, Z/2 y O/0 juntos: hasta 3 de 19 caracteres.
  serial: 0.17,
  espanol: 0.03,
  ingles: 0.03,
  enredado: 0.06,
  terminal: 0.06,
  tabla: 0.02,
  qr: 0,
};

async function aPng(img: {
  ancho: number;
  alto: number;
  datos: Uint8ClampedArray;
}): Promise<Buffer> {
  const mod = (await import('@napi-rs/canvas')) as unknown as {
    createCanvas(
      w: number,
      h: number,
    ): {
      getContext(t: '2d'): { putImageData(d: unknown, x: number, y: number): void };
      encode(f: 'png'): Promise<Buffer>;
    };
    ImageData: new (d: Uint8ClampedArray, w: number, h: number) => unknown;
  };
  const c = mod.createCanvas(img.ancho, img.alto);
  c.getContext('2d').putImageData(new mod.ImageData(img.datos, img.ancho, img.alto), 0, 0);
  return c.encode('png');
}

describe.skipIf(!datos || !hayCanvas)('OCR: calidad real (solo local, WOLFCORE_OCR_TGZ)', () => {
  let carpeta = '';
  let casos: CasoOcr[] = [];
  const medidas: Medida[] = [];
  beforeAll(async () => {
    carpeta = mkdtempSync(path.join(tmpdir(), 'wolf-ocr-calidad-'));
    for (const [i, gz] of datos!) writeFileSync(path.join(carpeta, `${i}.traineddata.gz`), gz);
    casos = await casosOcr();
    const { createWorker } = await import('tesseract.js');
    const zxing = requerir('zxing-wasm/reader') as ModuloZxing;
    const wasm = readFileSync(requerir.resolve('zxing-wasm/reader/zxing_reader.wasm'));
    const opciones = { langPath: carpeta, gzip: true, cacheMethod: 'none' };
    for (const c of casos) {
      const w0 = await createWorker(c.idiomas, 1, opciones);
      const antes = (await w0.recognize(c.png)).data.text;
      await w0.terminate();
      const inicio = Date.now();
      const pre = preprocesar({ ancho: c.ancho, alto: c.alto, datos: c.rgba }, opcionesPre);
      // Para revisar a ojo lo que ve Tesseract (solo local).
      const volcar = process.env['WOLFCORE_OCR_VOLCAR'];
      if (volcar) {
        writeFileSync(path.join(volcar, `${c.id}-original.png`), c.png);
        writeFileSync(path.join(volcar, `${c.id}-procesada.png`), await aPng(pre.imagen));
      }
      const w = await createWorker(
        c.idiomas,
        1,
        opciones,
        c.modo === 'codigo' ? CONFIG_SIN_DICCIONARIO : undefined,
      );
      const l = await leerConPasadas(
        w as unknown as TrabajadorTesseract,
        {
          original: c.png,
          procesada: await aPng(pre.imagen),
          // En modo código la ventana manda también la versión sin binarizar (para votar).
          ...(c.modo === 'codigo'
            ? {
                gris: await aPng(
                  preprocesar(
                    { ancho: c.ancho, alto: c.alto, datos: c.rgba },
                    { ...opcionesPre, binarizar: false },
                  ).imagen,
                ),
              }
            : {}),
        },
        c.modo,
      );
      await w.terminate();
      const despues = c.modo === 'codigo' ? corregirConfundibles(l.texto, c.patron!) : l.texto;
      const codigos = (await leerCodigos(zxing, wasm, c.png)).map((x) => x.texto);
      medidas.push({
        caso: c,
        antes,
        despues,
        cerAntes: cer(c.esperado, antes),
        cerDespues: cer(c.esperado, despues),
        pasada: `${l.pasada.variante} PSM ${l.pasada.psm} (×${pre.info.escala}${pre.info.invertida ? ', invertida' : ''}${pre.info.angulo ? `, ${pre.info.angulo}°` : ''}${pre.info.sinRuido ? ', sin ruido' : ''})`,
        codigos,
        segundos: (Date.now() - inicio) / 1000,
      });
    }
    const informe = process.env['WOLFCORE_OCR_INFORME'];
    if (informe) writeFileSync(informe, informeMarkdown(medidas), 'utf8');
  }, 900_000);
  afterAll(() => rmSync(carpeta, { recursive: true, force: true }));

  it('cada caso queda por debajo del umbral de su grupo', () => {
    const fuera = medidas
      .filter((m) => m.cerDespues > UMBRAL[m.caso.grupo])
      .map((m) => `${m.caso.id}: ${m.cerDespues.toFixed(3)} ${JSON.stringify(m.despues)}`);
    expect(fuera).toEqual([]);
  });

  it('en conjunto mejora a la línea base y ningún caso empeora de forma notable', () => {
    const media = (k: 'cerAntes' | 'cerDespues'): number =>
      medidas.reduce((s, m) => s + m[k], 0) / medidas.length;
    expect(media('cerDespues')).toBeLessThan(media('cerAntes'));
    const peores = medidas.filter((m) => m.cerDespues > m.cerAntes + 0.02).map((m) => m.caso.id);
    expect(peores).toEqual([]);
  });

  it('los seriales en tamaños normales salen exactos salvo, como mucho, el par 0/O', () => {
    // «0OIL» en Arial o Segoe: el cero y la O solo se distinguen por el ancho; sin plantilla no
    // hay forma segura de saberlo y se acepta UN carácter de diferencia.
    for (const id of ['serial-arial-28', 'serial-consolas-16', 'serial-segoe-12']) {
      const m = medidas.find((x) => x.caso.id === id)!;
      expect(m.despues.trim().replace(/O/g, '0'), id).toBe(m.caso.esperado.replace(/O/g, '0'));
    }
    // Courier 14 px: como mucho un carácter (6/E en el último grupo según la pasada).
    const courier = medidas.find((x) => x.caso.id === 'serial-courier-14')!;
    expect(distancia(courier.despues.trim(), courier.caso.esperado)).toBeLessThanOrEqual(1);
    const media =
      medidas.filter((m) => m.caso.grupo === 'serial').reduce((s, m) => s + m.cerDespues, 0) /
      medidas.filter((m) => m.caso.grupo === 'serial').length;
    expect(media).toBeLessThan(0.09);
  });

  it('lee el QR y el código de barras', () => {
    const m = medidas.find((x) => x.caso.grupo === 'qr')!;
    expect(m.codigos.sort()).toEqual([...m.caso.codigos!].sort());
  });
});

function informeMarkdown(ms: Medida[]): string {
  const pct = (v: number): string => `${(v * 100).toFixed(1)} %`;
  const filas = ms.map(
    (m) =>
      `| ${m.caso.grupo} | ${m.caso.id} | ${m.caso.descripcion} | ${m.caso.modo} | ${m.caso.grupo === 'qr' ? '—' : pct(m.cerAntes)} | ${m.caso.grupo === 'qr' ? '—' : pct(m.cerDespues)} | ${m.pasada} | ${m.segundos.toFixed(1)} s |`,
  );
  const grupos = [...new Set(ms.map((m) => m.caso.grupo))].filter((g) => g !== 'qr');
  const resumen = grupos.map((g) => {
    const de = ms.filter((m) => m.caso.grupo === g);
    const a = de.reduce((s, m) => s + m.cerAntes, 0) / de.length;
    const d = de.reduce((s, m) => s + m.cerDespues, 0) / de.length;
    return `| ${g} | ${de.length} | ${pct(a)} | ${pct(d)} |`;
  });
  const qr = ms.find((m) => m.caso.grupo === 'qr');
  const detalle = ms
    .filter((m) => m.caso.grupo !== 'qr')
    .map(
      (m) =>
        `### ${m.caso.id}\n\nEsperado:\n\n\`\`\`\n${m.caso.esperado}\n\`\`\`\n\nAntes (CER ${pct(m.cerAntes)}):\n\n\`\`\`\n${m.antes.trim()}\n\`\`\`\n\nDespués (CER ${pct(m.cerDespues)}):\n\n\`\`\`\n${m.despues.trim()}\n\`\`\`\n`,
    )
    .join('\n');
  return [
    '# Imagen a texto (OCR): precisión antes y después',
    '',
    'CER = distancia de edición / caracteres esperados (espacios unificados). Antes = Tesseract.js',
    '7.0.0 tal cual (PSM 3, sin preprocesado). Después = preprocesado + modo + pasadas + corrección.',
    '',
    '## Resumen por grupo',
    '',
    '| Grupo | Casos | CER antes | CER después |',
    '| --- | --- | --- | --- |',
    ...resumen,
    `| qr | 1 | no leía códigos | ${qr ? `leídos: ${qr.codigos.join(' · ')}` : '—'} |`,
    '',
    '## Por caso',
    '',
    '| Grupo | Caso | Descripción | Modo | CER antes | CER después | Pasada elegida | Tiempo después |',
    '| --- | --- | --- | --- | --- | --- | --- | --- |',
    ...filas,
    '',
    '## Textos',
    '',
    detalle,
  ].join('\n');
}
