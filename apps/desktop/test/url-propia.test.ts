import { describe, expect, it } from 'vitest';
import { crearUrlPropia } from '../src/main/urlPropia';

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
