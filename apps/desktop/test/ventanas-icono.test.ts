import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { describe, expect, it, vi } from 'vitest';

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

  it('sin empaquetar usa otra identidad: el acceso «Electron.lnk» nunca comparte la de la app instalada', async () => {
    vi.resetModules();
    const fijada: string[] = [];
    vi.doMock('electron', () => ({
      app: {
        isPackaged: false,
        setAppUserModelId: (id: string) => fijada.push(id),
      },
      nativeImage: { createFromPath: () => ({ isEmpty: () => true }) },
    }));
    try {
      const m = await import('../src/main/iconoApp');
      expect(m.identidadApp(true)).toBe('com.johanvelez.wolfcoredev');
      expect(m.identidadApp(false)).toBe('com.johanvelez.wolfcoredev.desarrollo');
      expect(m.AUMID_DESARROLLO).not.toBe(m.AUMID);
      // Sin argumento sigue a app.isPackaged (aquí, falso: modo desarrollo).
      expect(m.identidadApp()).toBe(m.AUMID_DESARROLLO);
      const plataforma = Object.getOwnPropertyDescriptor(process, 'platform')!;
      Object.defineProperty(process, 'platform', { value: 'win32' });
      try {
        m.fijarIdentidadApp();
      } finally {
        Object.defineProperty(process, 'platform', plataforma);
      }
      expect(fijada).toEqual([m.AUMID_DESARROLLO]);
    } finally {
      vi.doUnmock('electron');
      vi.resetModules();
    }
  });

  it('el instalador avisa al Explorador de que los iconos cambiaron (caché de iconos obsoleta)', () => {
    const nsh = readFileSync(join(RECURSOS, 'installer.nsh'), 'utf8');
    expect(nsh).toMatch(
      /!macro customInstall\s+System::Call 'shell32::SHChangeNotify\(i 0x08000000/,
    );
    expect(nsh).toContain('!macroend');
    const yml = readFileSync(join(__dirname, '..', 'electron-builder.yml'), 'utf8');
    expect(yml).toContain('include: resources/installer.nsh');
  });

  it('el lobo de la bandeja es de línea (trazos recoloreados con huecos), un color por estado', () => {
    const tono = (estado: string): [number, number, number] => {
      const p = PNG.sync.read(readFileSync(join(RECURSOS, `bandeja-${estado}.png`)));
      // Color medio de los píxeles con trazo (alfa alto) y proporción de huecos transparentes
      // dentro del lobo: si fuera una silueta rellena no habría huecos.
      let r = 0;
      let g = 0;
      let b = 0;
      let n = 0;
      let huecos = 0;
      let dentro = 0;
      for (let y = 8; y < 26; y++)
        for (let x = 8; x < 24; x++) {
          const i = (y * p.width + x) * 4;
          dentro++;
          if (p.data[i + 3]! < 40) huecos++;
          if (p.data[i + 3]! > 160) {
            r += p.data[i]!;
            g += p.data[i + 1]!;
            b += p.data[i + 2]!;
            n++;
          }
        }
      expect(n).toBeGreaterThan(40);
      expect(huecos / dentro).toBeGreaterThan(0.12);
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
