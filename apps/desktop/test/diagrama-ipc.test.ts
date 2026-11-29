import { mkdtempSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { registrarIpc, type IpcMainLike, type NucleoIpc } from '../src/main/ipc';
import { RUTAS_IPC } from '../src/shared/api';

const carpetas: string[] = [];
afterEach(() => {
  for (const c of carpetas.splice(0)) rmSync(c, { recursive: true, force: true });
});

const PNG = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  Buffer.alloc(32),
]);
const SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10"/></svg>';

function montar(destino: string | null) {
  const canales = new Map<string, (e: unknown, ...a: unknown[]) => unknown>();
  const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn) };
  const guardarArchivo = vi.fn(async (nombre?: string) => {
    void nombre;
    return destino;
  });
  const registrar = vi.fn((r: string | null) => r);
  const sistema = { guardarArchivo, elegidas: { registrar } };
  registrarIpc(
    { eventos: { on: () => () => undefined } } as unknown as NucleoIpc,
    ipcMain,
    { isDestroyed: () => false, webContents: { send: vi.fn() } },
    sistema as never,
  );
  const llamar = (...a: unknown[]) =>
    canales.get('entorno:bd.exportarDiagrama')!({}, ...a) as Promise<{
      ok: boolean;
      valor?: { guardado: boolean };
      error?: { mensaje?: string };
    }>;
  return { llamar, guardarArchivo, registrar };
}

const temporal = (): string => {
  const c = mkdtempSync(path.join(tmpdir(), 'pel-diag-'));
  carpetas.push(c);
  return c;
};

describe('bd.exportarDiagrama: guardar con el diálogo del proceso principal', () => {
  it('está en la lista cerrada y en el preload', () => {
    expect(RUTAS_IPC).toContain('bd.exportarDiagrama');
    const preload = readFileSync(path.join(__dirname, '..', 'src', 'preload', 'index.ts'), 'utf8');
    expect(preload).toContain("'bd.exportarDiagrama'");
  });

  it('SVG: abre el diálogo con un nombre fijo y escribe donde el usuario eligió', async () => {
    const destino = path.join(temporal(), 'salida.svg');
    const { llamar, guardarArchivo, registrar } = montar(destino);
    const r = await llamar('svg', SVG, 'mi base');
    expect(r).toMatchObject({ ok: true, valor: { guardado: true } });
    expect(guardarArchivo).toHaveBeenCalledWith('diagrama-mi-base.svg');
    expect(readFileSync(destino, 'utf8')).toBe(SVG);
    // La ruta nunca vuelve a la ventana como ruta permitida.
    expect(registrar).not.toHaveBeenCalled();
  });

  it('PNG: decodifica la base64 y comprueba la firma', async () => {
    const destino = path.join(temporal(), 'salida.png');
    const { llamar } = montar(destino);
    expect((await llamar('png', PNG.toString('base64'), 'x')).ok).toBe(true);
    expect(readFileSync(destino).equals(PNG)).toBe(true);
    const otro = path.join(temporal(), 'malo.png');
    const m = montar(otro);
    expect((await m.llamar('png', Buffer.from('no es png').toString('base64'), 'x')).ok).toBe(
      false,
    );
    expect(existsSync(otro)).toBe(false);
    expect(m.guardarArchivo).not.toHaveBeenCalled();
  });

  it('cancelar el diálogo no escribe nada', async () => {
    const { llamar } = montar(null);
    expect(await llamar('svg', SVG, 'x')).toMatchObject({ ok: true, valor: { guardado: false } });
  });

  it('corrige la extensión si el usuario la quitó o eligió otra', async () => {
    const dir = temporal();
    const { llamar } = montar(path.join(dir, 'sin-extension'));
    await llamar('svg', SVG, 'x');
    expect(existsSync(path.join(dir, 'sin-extension.svg'))).toBe(true);
    expect(existsSync(path.join(dir, 'sin-extension'))).toBe(false);
  });

  it('rechaza un SVG con scripts, eventos, enlaces o contenido incrustado', async () => {
    for (const malo of [
      '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>',
      '<svg xmlns="http://www.w3.org/2000/svg" onload="x()"></svg>',
      '<svg xmlns="http://www.w3.org/2000/svg"><a href="javascript:x()"><rect/></a></svg>',
      '<svg xmlns="http://www.w3.org/2000/svg"><foreignObject><div/></foreignObject></svg>',
      '<svg xmlns="http://www.w3.org/2000/svg"><image href="http://x/y.png"/></svg>',
      '<!DOCTYPE svg [<!ENTITY a "b">]><svg xmlns="http://www.w3.org/2000/svg"/>',
      '<html><body>hola</body></html>',
    ]) {
      const m = montar(path.join(temporal(), 'x.svg'));
      const r = await m.llamar('svg', malo, 'x');
      expect(r.ok, malo).toBe(false);
      expect(m.guardarArchivo, malo).not.toHaveBeenCalled();
    }
  });

  it('rechaza formatos raros, tamaños excesivos y argumentos de más', async () => {
    const m = montar(path.join(temporal(), 'x.svg'));
    expect((await m.llamar('exe', SVG, 'x')).ok).toBe(false);
    expect((await m.llamar('svg', 'x'.repeat(21 * 1024 * 1024), 'x')).ok).toBe(false);
    expect((await m.llamar('svg', 5, 'x')).ok).toBe(false);
    expect(m.guardarArchivo).not.toHaveBeenCalled();
  });

  it('el nombre sugerido nunca lleva rutas ni caracteres raros', async () => {
    const m = montar(null);
    await m.llamar('svg', SVG, String.raw`..\..\Windows\sistema`);
    const nombre = m.guardarArchivo.mock.calls[0]![0]!;
    expect(nombre).toMatch(/^diagrama-[a-z0-9_-]+\.svg$/);
  });
});
