import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { CSP_GRABADORA } from '../src/main/grabacion';

// Seguridad de las ventanas de la grabadora (G2g): revisión del código, sin abrir ventanas.

const leer = (...p: string[]): string =>
  readFileSync(path.join(__dirname, '..', 'src', ...p), 'utf8');

describe('seguridad de la grabadora (G2g)', () => {
  it('la CSP de la página coincide con la del código y no abre red ni scripts en línea', () => {
    const html = leer('renderer', 'grabadora', 'index.html');
    const m = /http-equiv="Content-Security-Policy"\s+content="([^"]+)"/.exec(html);
    expect(m?.[1]).toBe(CSP_GRABADORA);
    expect(CSP_GRABADORA).not.toMatch(/unsafe-eval|https?:|\*|ws:/);
    expect(CSP_GRABADORA).toContain("script-src 'self'");
    expect(CSP_GRABADORA).toContain("connect-src 'self'");
    // Sin blob: ni data: (el vídeo sale por wolf-grab:), y sin marcos ni workers.
    expect(CSP_GRABADORA).not.toMatch(/blob:|data:/);
    expect(CSP_GRABADORA).toContain("frame-src 'none'");
    // Ronda usuario: el GIF se codifica en un worker propio (solo 'self', nunca blob: ni remoto).
    expect(CSP_GRABADORA).toContain("worker-src 'self';");
  });

  it('la CSP de la ventana principal no admite vídeo de otro origen ni del esquema propio', () => {
    const html = leer('renderer', 'index.html');
    expect(html).toContain("media-src 'self';");
    expect(html).not.toMatch(/wolf-grab|blob:/);
  });

  it('el puente solo expone sus funciones por canales propios, sin Node ni envíos libres', () => {
    const src = leer('preload', 'grabadora.ts');
    expect(src).toContain("exposeInMainWorld('grabadora'");
    expect(src).not.toMatch(/ipcRenderer\.(send|sendSync)\(|require\(|process\./);
    // 11 de G2g y 5 del recorte y el GIF de la vista previa (ronda usuario).
    expect(src.match(/ipcRenderer\.invoke\(/g)).toHaveLength(16);
  });

  it('las ventanas son aisladas, con sesión en memoria, sin navegar ni abrir otras', () => {
    const src = leer('main', 'grabacionElectron.ts');
    expect(src).toContain('contextIsolation: true');
    expect(src).toContain('sandbox: true');
    expect(src).toContain('nodeIntegration: false');
    expect(src).toContain('PARTICION_GRABADORA');
    expect(src).toContain("setWindowOpenHandler(() => ({ action: 'deny' }))");
    expect(src).toContain("on('will-navigate'");
    expect(src).toContain('useSystemPicker: false');
    expect(src).toContain('vigilarVentana');
    // El esquema propio no omite la CSP.
    expect(src).not.toContain('bypassCSP');
  });

  it('excluir a WolfCore protege todas sus ventanas, también las que se abran grabando', () => {
    const src = leer('main', 'grabacionElectron.ts');
    expect(src).toContain('crearProteccionVentanas');
    expect(src).toContain('BrowserWindow.getAllWindows()');
    expect(src).toContain("'browser-window-created'");
  });

  it('nada empieza a grabar al arrancar: index.ts solo recupera, no inicia', () => {
    const src = leer('main', 'index.ts');
    expect(src).toContain('servicioGrabacion');
    expect(src).not.toMatch(/servicioGrabacion\.iniciar\(/);
  });

  it('el renderer de la grabadora no usa Node', () => {
    for (const f of [
      'entorno.ts',
      'motor.ts',
      'Indicador.vue',
      'VistaPrevia.vue',
      'Microfonos.vue',
    ]) {
      const src = leer('renderer', 'grabadora', f);
      expect(src, f).not.toMatch(/from 'node:|require\(|process\./);
    }
  });
});
