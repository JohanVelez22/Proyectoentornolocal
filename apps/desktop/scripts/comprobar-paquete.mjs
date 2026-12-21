#!/usr/bin/env node
/**
 * Comprueba que la app EMPAQUETADA lleva todo lo que carga en uso. `electron-builder.yml` deja fuera
 * muchos archivos de las bibliotecas para que instalar sea rápido; si se quitara uno necesario, la
 * ventana abriría bien y solo fallaría al convertir un documento o leer una imagen. Aquí se usa cada
 * biblioteca de verdad, con el propio ejecutable de la app funcionando como Node.
 *
 *   npm run dist:dir && node scripts/comprobar-paquete.mjs   (Windows, Linux y macOS)
 */
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const YO = fileURLToPath(import.meta.url);

if (!process.env.COMPROBAR_PAQUETE) {
  const salida = path.join(path.dirname(YO), '..', 'release');
  const [hija, dentro] = {
    win32: [/^win-unpacked$/, 'WolfCore Dev.exe'],
    darwin: [/^mac(-arm64)?$/, 'WolfCore Dev.app/Contents/MacOS/WolfCore Dev'],
    linux: [/^linux(-arm64)?-unpacked$/, 'wolfcore-dev'],
  }[process.platform];
  const carpeta = readdirSync(salida).find((f) => hija.test(f));
  if (!carpeta) throw new Error(`No hay app empaquetada en ${salida}`);
  execFileSync(path.join(salida, carpeta, dentro), [YO], {
    stdio: 'inherit',
    env: { ...process.env, ELECTRON_RUN_AS_NODE: '1', COMPROBAR_PAQUETE: '1' },
  });
} else {
  const junto = path.dirname(process.execPath);
  await comprobar(
    process.platform === 'darwin'
      ? path.join(junto, '..', 'Resources')
      : path.join(junto, 'resources'),
  );
}

async function comprobar(recursos) {
  // Lo suelto se carga por su ruta real (como hacen los hilos); lo demás, desde el .asar.
  const suelto = createRequire(path.join(recursos, 'app.asar.unpacked', 'x.cjs'));
  const asar = createRequire(path.join(recursos, 'app.asar', 'x.cjs'));
  const iguales = (a, b, que) => {
    if (a !== b) throw new Error(`${que}: se esperaba «${b}» y salió «${a}»`);
  };

  const pruebas = {
    async exceljs() {
      const { Workbook } = suelto('exceljs');
      const libro = new Workbook();
      libro.addWorksheet('Hoja').addRow(['hola', 7]);
      const otro = new Workbook();
      await otro.xlsx.load(await libro.xlsx.writeBuffer());
      iguales(otro.worksheets[0].getCell('A1').value, 'hola', 'celda');
      await libro.csv.writeBuffer();
    },
    async 'docx y mammoth'() {
      const { Document, Packer, Paragraph } = asar('docx');
      const buffer = await Packer.toBuffer(
        new Document({ sections: [{ children: [new Paragraph('hola')] }] }),
      );
      const r = await suelto('mammoth').extractRawText({ buffer });
      iguales(r.value.trim(), 'hola', 'texto del documento');
    },
    async 'pdf-lib y pdfjs-dist'() {
      const { PDFDocument, StandardFonts } = suelto('pdf-lib');
      const doc = await PDFDocument.create();
      const fuente = await doc.embedFont(StandardFonts.Helvetica);
      doc.addPage().drawText('hola', { font: fuente });
      const data = new Uint8Array(await doc.save());
      const base = path.dirname(suelto.resolve('pdfjs-dist/package.json'));
      const pdfjs = await import(pathToFileURL(path.join(base, 'legacy/build/pdf.mjs')).href);
      const pdf = await pdfjs.getDocument({
        data,
        standardFontDataUrl: `${path.join(base, 'standard_fonts')}/`,
        cMapUrl: `${path.join(base, 'cmaps')}/`,
      }).promise;
      const texto = await (await pdf.getPage(1)).getTextContent();
      iguales(texto.items[0].str, 'hola', 'texto del PDF');
    },
    async jszip() {
      const JSZip = suelto('jszip');
      const datos = await new JSZip().file('a', 'hola').generateAsync({ type: 'uint8array' });
      iguales(await (await JSZip.loadAsync(datos)).file('a').async('string'), 'hola', 'archivo');
    },
    async bcryptjs() {
      const b = suelto('bcryptjs');
      iguales(b.compareSync('x', b.hashSync('x', 4)), true, 'clave');
    },
    async '@napi-rs/canvas y zxing-wasm'() {
      const { createCanvas } = suelto('@napi-rs/canvas');
      const lienzo = createCanvas(40, 40);
      iguales(lienzo.toBuffer('image/png').length > 50, true, 'imagen');
      suelto('zxing-wasm/reader');
      suelto.resolve('zxing-wasm/reader/zxing_reader.wasm');
    },
    async 'tesseract.js'() {
      suelto('tesseract.js');
      // El hilo entero carga sus propias piezas: se arranca y se cierra, sin descargar idiomas.
      const { Worker } = await import('node:worker_threads');
      const hilo = new Worker(suelto.resolve('tesseract.js/src/worker-script/node/index.js'));
      await new Promise((ok, mal) => {
        hilo.once('online', () => setTimeout(ok, 1500));
        hilo.once('error', mal);
      });
      await hilo.terminate();
    },
    async ssh2() {
      iguales(
        typeof asar('ssh2').utils.generateKeyPairSync('ed25519').public,
        'string',
        'clave SSH',
      );
    },
    async koffi() {
      const biblioteca = {
        win32: 'kernel32.dll',
        darwin: '/usr/lib/libSystem.B.dylib',
        linux: 'libc.so.6',
      }[process.platform];
      iguales(suelto('koffi').load(biblioteca) !== null, true, biblioteca);
    },
    async 'js-yaml, markdown-it, zod y opusscript'() {
      iguales(asar('js-yaml').load('a: 1').a, 1, 'yaml');
      const Md = asar('markdown-it');
      iguales(new (Md.default ?? Md)().render('**a**').includes('<strong>'), true, 'markdown');
      iguales(asar('zod').z.string().parse('a'), 'a', 'zod');
      asar('opusscript');
    },
    async 'electron-updater'() {
      // Pide el módulo `electron`, que no existe funcionando como Node: basta con que esté entero.
      for (const n of ['builder-util-runtime', 'fs-extra', 'semver', 'js-yaml', 'lazy-val'])
        createRequire(asar.resolve('electron-updater'))(n);
    },
  };

  let fallos = 0;
  for (const [nombre, probar] of Object.entries(pruebas)) {
    try {
      await probar();
      console.log(`  bien   ${nombre}`);
    } catch (e) {
      fallos++;
      console.error(`  FALLA  ${nombre}: ${e?.stack ?? e}`);
    }
  }
  console.log(fallos ? `${fallos} bibliotecas incompletas.` : 'El paquete está completo.');
  process.exit(fallos ? 1 : 0);
}
