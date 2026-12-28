import { describe, expect, it, vi } from 'vitest';

import type { DatosConfirmarDesinstalar, Nucleo } from '@pel/core';

// El diálogo nativo es la barrera: los nombres y el aviso salen SIEMPRE de main, nunca del renderer.
const showMessageBox = vi.fn<(opciones: unknown) => Promise<{ response: number }>>(() =>
  Promise.resolve({ response: 0 }),
);
vi.mock('electron', () => ({
  dialog: { showMessageBox: (...a: unknown[]) => showMessageBox(a[a.length - 1]) },
  BrowserWindow: class {},
}));

import { prepararDesinstalarApps } from '../src/main/desinstalarAppsElectron';
import { textosMain } from '../src/main/textos';

function montar(): {
  tomar: () => (d: DatosConfirmarDesinstalar) => Promise<boolean>;
} {
  let confirmador: ((d: DatosConfirmarDesinstalar) => Promise<boolean>) | null = null;
  const nucleo = {
    fijarConfirmadorDesinstalarApps: (fn: (d: DatosConfirmarDesinstalar) => Promise<boolean>) => {
      confirmador = fn;
    },
  } as unknown as Nucleo;
  prepararDesinstalarApps(nucleo, { textos: () => textosMain('es'), ventana: () => null });
  expect(confirmador).not.toBeNull();
  return { tomar: () => confirmador! };
}

describe('Diálogo nativo de Aplicaciones de Windows: nombres y aviso desde main', () => {
  it('nombra cada app (desde main, por id) y avisa de que no hay «Deshacer»', async () => {
    const confirmador = montar().tomar();
    showMessageBox.mockClear();
    const ok = await confirmador({ apps: [{ id: 'copilot' }, { id: 'clipchamp' }] });
    expect(ok).toBe(true);

    const t = textosMain('es');
    const opciones = (showMessageBox.mock.calls.at(-1)?.[0] ?? {}) as {
      detail: string;
      title: string;
    };
    // Los nombres los pone main (nunca el renderer): deben aparecer tal cual.
    expect(opciones.detail).toContain('Microsoft Copilot');
    expect(opciones.detail).toContain('Clipchamp');
    // El aviso de que no hay «Deshacer» (se reinstala desde Microsoft Store), también de main.
    expect(opciones.detail).toContain(t.appWinNoSeDeshace);
    expect(opciones.title).toBe(t.appWinConfTitulo);
    // El confirmador SOLO recibe ids: el renderer no puede inyectar el texto visible.
    expect(confirmador.length).toBe(1);
  });

  it('sin «sí» nativo (response !== 0) no autoriza nada (fail-closed)', async () => {
    const confirmador = montar().tomar();
    showMessageBox.mockResolvedValueOnce({ response: 1 });
    const ok = await confirmador({ apps: [{ id: 'copilot' }] });
    expect(ok).toBe(false);
  });
});
