import { describe, expect, it, vi } from 'vitest';

import type { DatosConfirmarLimpieza, Nucleo } from '@pel/core';

// El diálogo nativo es la barrera: sus textos salen SIEMPRE de main, nunca del renderer.
const showMessageBox = vi.fn<(opciones: unknown) => Promise<{ response: number }>>(() =>
  Promise.resolve({ response: 0 }),
);
vi.mock('electron', () => ({
  // Captura el ÚLTIMO argumento (las opciones del diálogo), haya o no ventana.
  dialog: { showMessageBox: (...a: unknown[]) => showMessageBox(a[a.length - 1]) },
  BrowserWindow: class {},
}));

import { prepararLimpieza } from '../src/main/limpiezaElectron';
import { textosMain } from '../src/main/textos';

describe('Diálogo nativo de Limpieza de disco: los nombres salen de main, no del renderer', () => {
  it('nombra cada categoría con los textos de main (por id) y avisa de la Papelera', async () => {
    let confirmador: ((d: DatosConfirmarLimpieza) => Promise<boolean>) | null = null;
    const nucleo = {
      fijarConfirmadorLimpieza: (fn: (d: DatosConfirmarLimpieza) => Promise<boolean>) => {
        confirmador = fn;
      },
    } as unknown as Nucleo;
    prepararLimpieza(nucleo, { textos: () => textosMain('es'), ventana: () => null });
    expect(confirmador).not.toBeNull();

    showMessageBox.mockClear();
    const ok = await confirmador!({
      categorias: [
        { categoria: 'papelera', bytes: 2048 },
        { categoria: 'cache-chrome', bytes: 1024 },
      ],
      totalBytes: 3072,
      hayPapelera: true,
    });
    expect(ok).toBe(true);

    const t = textosMain('es');
    const opciones = (showMessageBox.mock.calls.at(-1)?.[0] ?? {}) as {
      detail: string;
      title: string;
    };
    // El nombre de cada categoría es EXACTAMENTE el de main, resuelto por id.
    expect(opciones.detail).toContain(t.limpiezaCatPapelera);
    expect(opciones.detail).toContain(t.limpiezaCatCacheChrome);
    // Y el aviso de que vaciar la Papelera no se puede deshacer, también de main.
    expect(opciones.detail).toContain(t.limpiezaNoSeDeshace);
    expect(opciones.title).toBe(t.limpiezaConfTitulo);

    // El confirmador SOLO recibe ids y tamaños: el renderer no puede inyectar el texto visible.
    expect(confirmador!.length).toBe(1);
  });

  it('sin «sí» nativo (response !== 0) no autoriza nada', async () => {
    let confirmador: ((d: DatosConfirmarLimpieza) => Promise<boolean>) | null = null;
    const nucleo = {
      fijarConfirmadorLimpieza: (fn: (d: DatosConfirmarLimpieza) => Promise<boolean>) => {
        confirmador = fn;
      },
    } as unknown as Nucleo;
    prepararLimpieza(nucleo, { textos: () => textosMain('es'), ventana: () => null });
    showMessageBox.mockResolvedValueOnce({ response: 1 });
    const ok = await confirmador!({
      categorias: [{ categoria: 'temp', bytes: 10 }],
      totalBytes: 10,
      hayPapelera: false,
    });
    expect(ok).toBe(false);
  });

  it('papelera de tamaño desconocido: el diálogo dice «desconocido», nunca «0 B»', async () => {
    let confirmador: ((d: DatosConfirmarLimpieza) => Promise<boolean>) | null = null;
    const nucleo = {
      fijarConfirmadorLimpieza: (fn: (d: DatosConfirmarLimpieza) => Promise<boolean>) => {
        confirmador = fn;
      },
    } as unknown as Nucleo;
    prepararLimpieza(nucleo, { textos: () => textosMain('es'), ventana: () => null });

    showMessageBox.mockClear();
    await confirmador!({
      categorias: [{ categoria: 'papelera', bytes: 0, tamanoDesconocido: true }],
      totalBytes: 0,
      hayPapelera: true,
    });

    const t = textosMain('es');
    const opciones = (showMessageBox.mock.calls.at(-1)?.[0] ?? {}) as { detail: string };
    // La línea de la Papelera dice «desconocido», no un tamaño en bytes (que ocultaría la opción).
    expect(opciones.detail).toContain(`${t.limpiezaCatPapelera} — ${t.limpiezaTamanoDesconocido}`);
    expect(opciones.detail).not.toContain(`${t.limpiezaCatPapelera} — 0 B`);
  });
});
