import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';

// pngjs no trae tipos: se carga sin ellos (solo lo usa la prueba y el generador de iconos).
const { PNG } = createRequire(import.meta.url)('pngjs') as {
  PNG: { sync: { read(b: Buffer): { width: number; data: Buffer } } };
};
const MAIN = join(__dirname, '..', 'src', 'main');
const RECURSOS = join(__dirname, '..', 'resources');

describe('Icono de las ventanas y de la bandeja', () => {
  it('toda `new BrowserWindow(` pasa por opcionesVentanaBase() (nunca el átomo de Electron)', () => {
    const archivos = readdirSync(MAIN).filter((f) => f.endsWith('.ts'));
    let sitios = 0;
    for (const f of archivos) {
      const src = readFileSync(join(MAIN, f), 'utf8');
      for (const m of src.matchAll(/new BrowserWindow\(/g)) {
        sitios++;
        const cuerpo = src.slice(m.index, m.index + 400);
        expect(cuerpo, `${f}: BrowserWindow sin opcionesVentanaBase()`).toContain(
          'opcionesVentanaBase()',
        );
      }
    }
    expect(sitios).toBeGreaterThanOrEqual(5);
  });

  it('la identidad de la barra de tareas se fija al cargar, antes de crear ventanas, y coincide con el appId', () => {
    const index = readFileSync(join(MAIN, 'index.ts'), 'utf8');
    expect(index).not.toContain('app.setAppUserModelId');
    expect(index.indexOf('fijarIdentidadApp();')).toBeGreaterThan(0);
    expect(index.indexOf('fijarIdentidadApp();')).toBeLessThan(index.indexOf('crearVentana('));
    const aumid = /AUMID = '([^']+)'/.exec(readFileSync(join(MAIN, 'iconoApp.ts'), 'utf8'))![1];
    const yml = readFileSync(join(__dirname, '..', 'electron-builder.yml'), 'utf8');
    expect(yml).toContain(`appId: ${aumid}`);
  });

  it('el lobo de la bandeja va entero de un solo color por estado (verde, gris, rojo), sin punto', () => {
    const tono = (estado: string): [number, number, number] => {
      const p = PNG.sync.read(readFileSync(join(RECURSOS, `bandeja-${estado}.png`)));
      // Color medio de los píxeles opacos del centro del lobo.
      let r = 0;
      let g = 0;
      let b = 0;
      let n = 0;
      for (let y = 10; y < 24; y++)
        for (let x = 8; x < 24; x++) {
          const i = (y * p.width + x) * 4;
          if (p.data[i + 3]! > 240) {
            r += p.data[i]!;
            g += p.data[i + 1]!;
            b += p.data[i + 2]!;
            n++;
          }
        }
      expect(n).toBeGreaterThan(100);
      return [r / n, g / n, b / n];
    };
    const [er, eg, eb] = tono('encendido');
    expect(eg).toBeGreaterThan(er * 1.5);
    expect(eg).toBeGreaterThan(eb * 1.5);
    const [rr, rg] = tono('error');
    expect(rr).toBeGreaterThan(rg * 1.8);
    const [ar, ag, ab] = tono('apagado');
    expect(Math.abs(ar - ag)).toBeLessThan(40);
    expect(Math.abs(ag - ab)).toBeLessThan(40);
  });
});
