import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * El conversor de documentos (D34) carga mammoth, exceljs y pdfjs-dist por ruta absoluta desde
 * un `Worker` con `eval`. Dentro del .asar eso no funciona de forma fiable (ni para el módulo ni
 * para sus dependencias): todo el árbol de dependencias tiene que ir en `asarUnpack`.
 */

const raiz = path.resolve(__dirname, '..', '..', '..');
const modulos = path.join(raiz, 'node_modules');

function resolverDir(desde: string, nombre: string): string | null {
  for (let d = desde; ; d = path.dirname(d)) {
    const c = path.join(d, 'node_modules', nombre);
    if (existsSync(path.join(c, 'package.json'))) return c;
    if (path.dirname(d) === d) return null;
  }
}

/** Paquetes que hay que desempaquetar (sin dependencias opcionales). */
function cierre(raices: string[]): string[] {
  const vistos = new Set<string>();
  const tops = new Set<string>();
  const visitar = (dir: string): void => {
    if (vistos.has(dir)) return;
    vistos.add(dir);
    // El nombre, no la carpeta: electron-builder sube al primer nivel la copia que aquí está anidada
    // (la de `exceljs/node_modules/uuid`) si ningún otro paquete que viaje pide otra versión.
    const rel = path.relative(modulos, dir).split(path.sep);
    const hoja = rel.slice(rel.lastIndexOf('node_modules') + 1);
    if (rel[0] !== '..') tops.add(hoja[0]!.startsWith('@') ? `${hoja[0]}/${hoja[1]}` : hoja[0]!);
    const j = JSON.parse(readFileSync(path.join(dir, 'package.json'), 'utf8')) as {
      dependencies?: Record<string, string>;
    };
    for (const n of Object.keys(j.dependencies ?? {})) {
      const d = resolverDir(dir, n);
      if (d) visitar(d);
    }
  };
  for (const r of raices) visitar(path.join(modulos, r));
  // Los que solo traen tipos de TypeScript no se cargan nunca.
  return [...tops].filter((n) => !n.startsWith('@types/') && n !== 'type-fest').sort();
}

describe('empaquetado del conversor', () => {
  const yml = readFileSync(path.join(__dirname, '..', 'electron-builder.yml'), 'utf8');
  const desempaquetados = new Set(
    [...yml.matchAll(/^\s+-\s+(node_modules\/\S+)\/\*\*\s*$/gm)].map((m) => m[1]!),
  );

  it('mammoth, exceljs, pdfjs-dist, pdf-lib y todas sus dependencias están en asarUnpack', () => {
    const faltan = cierre(['mammoth', 'exceljs', 'pdfjs-dist', 'pdf-lib', 'jszip'])
      .map((n) => `node_modules/${n}`)
      .filter((n) => !desempaquetados.has(n));
    expect(faltan).toEqual([]);
  });

  it('@napi-rs/canvas (PDF a imagen) y el binario de cada sistema están en asarUnpack (G1d)', () => {
    expect(desempaquetados.has('node_modules/@napi-rs/canvas')).toBe(true);
    expect(desempaquetados.has('node_modules/@napi-rs/canvas-*')).toBe(true);
    const core = JSON.parse(
      readFileSync(
        path.join(__dirname, '..', '..', '..', 'packages', 'core', 'package.json'),
        'utf8',
      ),
    ) as { dependencies: Record<string, string> };
    // Versión exacta (sin ^ ni ~): lo que se prueba es lo que se empaqueta.
    expect(core.dependencies['@napi-rs/canvas']).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it('Tesseract.js (imagen a texto, G2d) y todas sus dependencias están en asarUnpack y con versión fija', () => {
    const faltan = cierre(['tesseract.js'])
      .map((n) => `node_modules/${n}`)
      .filter((n) => !desempaquetados.has(n));
    expect(faltan).toEqual([]);
    const pkg = JSON.parse(readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8')) as {
      dependencies: Record<string, string>;
    };
    expect(pkg.dependencies['tesseract.js']).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it('zxing-wasm (QR y códigos de barras de la imagen a texto) y sus dependencias están en asarUnpack y con versión fija', () => {
    const faltan = cierre(['zxing-wasm'])
      .map((n) => `node_modules/${n}`)
      .filter((n) => !desempaquetados.has(n));
    expect(faltan).toEqual([]);
    const pkg = JSON.parse(readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8')) as {
      dependencies: Record<string, string>;
    };
    expect(pkg.dependencies['zxing-wasm']).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it('las bibliotecas del conversor son dependencias de la aplicación (se empaquetan)', () => {
    const pkg = JSON.parse(readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8')) as {
      dependencies: Record<string, string>;
    };
    for (const n of ['mammoth', 'exceljs', 'pdfjs-dist', 'pdf-lib']) {
      expect(pkg.dependencies[n], n).toMatch(/^\d+\.\d+\.\d+$/); // versión fija
    }
  });
});

describe('empaquetado de koffi (F8, Job Object)', () => {
  const yml = readFileSync(path.join(__dirname, '..', 'electron-builder.yml'), 'utf8');
  const lee = (...partes: string[]): { dependencies: Record<string, string> } =>
    JSON.parse(readFileSync(path.join(...partes, 'package.json'), 'utf8')) as {
      dependencies: Record<string, string>;
    };

  it('koffi va con la misma versión fija en la app y en el núcleo', () => {
    expect(lee(__dirname, '..').dependencies['koffi']).toBe('2.16.3');
    expect(lee(raiz, 'packages', 'core').dependencies['koffi']).toBe('2.16.3');
  });

  it('su binario va fuera del .asar y solo se empaqueta el del sistema de destino', () => {
    expect(yml).toMatch(/^\s+-\s+node_modules\/koffi\/\*\*\s*$/m);
    expect(yml).toContain("'!node_modules/koffi/build/koffi/!(" + '${platform}_${arch}' + ")/**'");
    expect(
      existsSync(path.join(modulos, 'koffi', 'build', 'koffi', 'win32_x64', 'koffi.node')),
    ).toBe(true);
  });
});

describe('instalación rápida y con icono nítido (17 dic)', () => {
  const pkg = JSON.parse(readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8')) as {
    dependencies: Record<string, string>;
    devDependencies: Record<string, string>;
  };

  it('lo que usa solo la ventana no viaja suelto: ya va compilado dentro de ella', () => {
    for (const n of [
      'vue',
      'naive-ui',
      'pinia',
      '@vicons/ionicons5',
      '@xterm/xterm',
      '@pel/core',
    ]) {
      expect(pkg.devDependencies[n], n).toBeDefined();
      expect(pkg.dependencies[n], n).toBeUndefined();
    }
  });

  it('@napi-rs/canvas, que se carga por su ruta, sigue siendo dependencia de la app', () => {
    expect(pkg.dependencies['@napi-rs/canvas']).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it('los mapas y los tipos de TypeScript se quedan fuera', () => {
    const yml = readFileSync(path.join(__dirname, '..', 'electron-builder.yml'), 'utf8');
    expect(yml).toMatch(/!node_modules\/\*\*\/\*\.\{map,d\.ts,/);
  });

  it('el icono trae los tamaños que Windows pide al 125, 150 y 200 %', () => {
    const ico = readFileSync(path.join(__dirname, '..', 'resources', 'icono.ico'));
    const tamanos = Array.from(
      { length: ico.readUInt16LE(4) },
      (_, i) => ico.readUInt8(6 + i * 16) || 256,
    );
    expect(tamanos).toEqual([16, 20, 24, 32, 40, 48, 60, 64, 72, 96, 128, 256]);
  });
});
