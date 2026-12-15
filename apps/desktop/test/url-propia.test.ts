import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { crearUrlPropia, urlRendererDev } from '../src/main/urlPropia';

const PAGINA =
  'file:///C:/Program%20Files/WolfCore%20Dev/resources/app.asar/out/renderer/index.html';

/** G4, revisión M1: la página propia es UNA, no cualquier `file://`. */
describe('urlPropia', () => {
  it('empaquetada: solo la página exacta, con cualquier # o ?', () => {
    const propia = crearUrlPropia({ pagina: PAGINA });
    expect(propia(PAGINA)).toBe(true);
    expect(propia(`${PAGINA}#/ia/voz`)).toBe(true);
    expect(propia(`${PAGINA}?x=1#/`)).toBe(true);
    // Windows no distingue mayúsculas en las rutas.
    expect(propia(PAGINA.replace('Program%20Files', 'PROGRAM%20FILES'))).toBe(true);
    expect(propia('file:///C:/Users/ana/Descargas/trampa.html')).toBe(false);
    expect(propia(PAGINA.replace('index.html', 'captura/index.html'))).toBe(false);
    expect(propia('file:///C:/')).toBe(false);
    expect(propia('http://127.0.0.1:5173/')).toBe(false);
    expect(propia('no es una url')).toBe(false);
    expect(propia(undefined)).toBe(false);
  });

  it('en desarrollo: solo el origen del servidor de Vite', () => {
    const propia = crearUrlPropia({ pagina: PAGINA, dev: 'http://localhost:5173' });
    expect(propia('http://localhost:5173/#/ia/chat')).toBe(true);
    expect(propia('http://localhost:5174/')).toBe(false);
    expect(propia(PAGINA)).toBe(false);
  });
});

/** La app instalada nunca carga su interfaz desde lo que diga el entorno con que se lanzó. */
describe('urlRendererDev', () => {
  const DEV = 'http://localhost:5173';
  it('empaquetada: no obedece ELECTRON_RENDERER_URL', () => {
    expect(urlRendererDev(true, { ELECTRON_RENDERER_URL: DEV })).toBeUndefined();
    expect(
      urlRendererDev(true, { ELECTRON_RENDERER_URL: 'https://ejemplo.test/x' }),
    ).toBeUndefined();
  });
  it('en desarrollo: solo un http(s) de este mismo equipo', () => {
    expect(urlRendererDev(false, { ELECTRON_RENDERER_URL: DEV })).toBe(DEV);
    expect(urlRendererDev(false, { ELECTRON_RENDERER_URL: 'http://127.0.0.1:5173' })).toBe(
      'http://127.0.0.1:5173',
    );
    expect(urlRendererDev(false, {})).toBeUndefined();
    expect(urlRendererDev(false, { ELECTRON_RENDERER_URL: '' })).toBeUndefined();
    for (const ajena of [
      'https://ejemplo.test/app',
      'http://192.168.1.20:5173',
      'http://localhost.ejemplo.test:5173',
      'file:///C:/x/index.html',
      'no es una url',
    ]) {
      expect(urlRendererDev(false, { ELECTRON_RENDERER_URL: ajena }), ajena).toBeUndefined();
    }
  });
  it('ningún archivo del proceso principal lee la variable por su cuenta', () => {
    const carpeta = join(__dirname, '..', 'src', 'main');
    const directos = readdirSync(carpeta, { recursive: true, encoding: 'utf8' })
      .filter((f) => f.endsWith('.ts') && !f.endsWith('urlPropia.ts'))
      .filter((f) => readFileSync(join(carpeta, f), 'utf8').includes('ELECTRON_RENDERER_URL'));
    expect(directos).toEqual([]);
  });
});

describe('páginas propias de captura y grabadora', () => {
  it('cada ventana acepta solo su index.html exacto (con su consulta), no el de otra', async () => {
    const { crearUrlPropia } = await import('../src/main/urlPropia');
    const captura = crearUrlPropia({ pagina: 'file:///C:/app/renderer/captura/index.html' });
    const grabadora = crearUrlPropia({ pagina: 'file:///C:/app/renderer/grabadora/index.html' });
    expect(captura('file:///C:/app/renderer/captura/index.html')).toBe(true);
    expect(grabadora('file:///C:/app/renderer/grabadora/index.html?rol=indicador')).toBe(true);
    expect(captura('file:///C:/app/renderer/index.html')).toBe(false);
    expect(grabadora('file:///C:/app/renderer/captura/index.html')).toBe(false);
    expect(captura('https://otra.test/captura/index.html')).toBe(false);
  });
});
