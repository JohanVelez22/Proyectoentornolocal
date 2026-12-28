import { describe, expect, it, vi } from 'vitest';

import type { DatosConfirmarDns, Nucleo } from '@pel/core';

// El diálogo nativo es la barrera: el nombre del proveedor y el aviso salen de main. El nombre de
// cada interfaz lo resolvió el núcleo (enumeración viva), nunca el renderer.
const showMessageBox = vi.fn<(opciones: unknown) => Promise<{ response: number }>>(() =>
  Promise.resolve({ response: 0 }),
);
vi.mock('electron', () => ({
  dialog: { showMessageBox: (...a: unknown[]) => showMessageBox(a[a.length - 1]) },
  BrowserWindow: class {},
}));

import { prepararServidoresDns } from '../src/main/servidoresDnsElectron';
import { textosMain } from '../src/main/textos';

function montar(): { tomar: () => (d: DatosConfirmarDns) => Promise<boolean> } {
  let confirmador: ((d: DatosConfirmarDns) => Promise<boolean>) | null = null;
  const nucleo = {
    fijarConfirmadorDns: (fn: (d: DatosConfirmarDns) => Promise<boolean>) => {
      confirmador = fn;
    },
  } as unknown as Nucleo;
  prepararServidoresDns(nucleo, { textos: () => textosMain('es'), ventana: () => null });
  expect(confirmador).not.toBeNull();
  return { tomar: () => confirmador! };
}

describe('Diálogo nativo de Servidores DNS: proveedor y aviso desde main', () => {
  it('nombra el proveedor (desde main) y cada interfaz (del núcleo) y recuerda que hay «Deshacer»', async () => {
    const confirmador = montar().tomar();
    showMessageBox.mockClear();
    const ok = await confirmador({
      proveedor: 'cloudflare',
      interfaces: [
        { id: '{g1}', nombre: 'Ethernet' },
        { id: '{g2}', nombre: 'Wi-Fi' },
      ],
    });
    expect(ok).toBe(true);

    const t = textosMain('es');
    const opciones = (showMessageBox.mock.calls.at(-1)?.[0] ?? {}) as {
      detail: string;
      title: string;
    };
    // El nombre del proveedor lo pone main (nunca el renderer).
    expect(opciones.detail).toContain('Cloudflare');
    // Los nombres de interfaz vienen del núcleo.
    expect(opciones.detail).toContain('Ethernet');
    expect(opciones.detail).toContain('Wi-Fi');
    expect(opciones.detail).toContain(t.dnsConfAviso);
    expect(opciones.title).toBe(t.dnsConfTitulo);
  });

  it('sin «sí» nativo (response !== 0) no autoriza nada (fail-closed)', async () => {
    const confirmador = montar().tomar();
    showMessageBox.mockResolvedValueOnce({ response: 1 });
    const ok = await confirmador({
      proveedor: 'google',
      interfaces: [{ id: '{g1}', nombre: 'Ethernet' }],
    });
    expect(ok).toBe(false);
  });
});
