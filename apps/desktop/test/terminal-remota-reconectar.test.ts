// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';

// Reconectar una pestaña caída cierra la sesión anterior en el núcleo, y con ella la grabación que
// quedó sin guardar: mientras haya una pendiente no se reconecta (primero se guarda o se descarta).
vi.mock('@xterm/xterm', () => ({
  Terminal: class {
    cols = 80;
    rows = 24;
    options: Record<string, unknown> = {};
    element = null;
    loadAddon(): void {}
    onData(): void {}
    onResize(): void {}
    attachCustomKeyEventHandler(): void {}
    write(): void {}
    dispose(): void {}
    getSelection(): string {
      return '';
    }
  },
}));
vi.mock('@xterm/addon-fit', () => ({ FitAddon: class {} }));
vi.mock('@xterm/addon-search', () => ({ SearchAddon: class {} }));
vi.mock('@xterm/addon-web-links', () => ({ WebLinksAddon: class {} }));

import {
  abrirSesion,
  reconectar,
  reiniciarParaPruebas,
} from '../src/renderer/componentes/herramientas/terminalRemota/sesiones';

afterEach(() => reiniciarParaPruebas());

function preparar() {
  const oyentes: Record<string, (d: unknown) => void> = {};
  let n = 0;
  const terminalRemota = {
    conectar: vi.fn(async () => ({ id: `s${(n += 1)}` })),
    cerrar: vi.fn(async () => undefined),
  };
  (window as unknown as { entorno: unknown }).entorno = {
    terminalRemota,
    herramientas: { fuenteTerminalesEstado: async () => [] },
    on: (nombre: string, fn: (d: unknown) => void) => {
      oyentes[nombre] = fn;
      return () => undefined;
    },
  };
  return { terminalRemota, oyentes };
}
const CONEXION = { protocolo: 'ssh', host: 'servidor.test', puerto: 22, usuario: 'ana' } as never;

describe('Terminal remota: reconectar', () => {
  it('con una grabación sin guardar no se cierra la sesión anterior (se perdería)', async () => {
    const { terminalRemota, oyentes } = preparar();
    const s = await abrirSesion(CONEXION, 'ana@servidor', {});
    oyentes['terminal:estado']!({ id: 's1', fase: 'conectado', grabando: true });
    oyentes['terminal:estado']!({ id: 's1', fase: 'cerrado', grabando: false });
    expect(s.grabacionPendiente).toBe(true);

    await reconectar(s.clave, {});
    expect(terminalRemota.cerrar).not.toHaveBeenCalled();
    expect(terminalRemota.conectar).toHaveBeenCalledTimes(1);
    expect(s.grabacionPendiente).toBe(true);
    expect(s.id).toBe('s1');
  });

  it('sin grabación pendiente reconecta como siempre', async () => {
    const { terminalRemota, oyentes } = preparar();
    const s = await abrirSesion(CONEXION, 'ana@servidor', {});
    oyentes['terminal:estado']!({ id: 's1', fase: 'cerrado', grabando: false });
    await reconectar(s.clave, {});
    expect(terminalRemota.cerrar).toHaveBeenCalledWith('s1');
    expect(s.id).toBe('s2');
  });
});
