/**
 * WireGuard, parte de escritorio (ronda 1.0.2): confirmaciones NATIVAS en el proceso principal,
 * al margen del renderer. Defensa en profundidad: aunque un renderer comprometido llamara a
 * `wireguard.activar` o `wireguard.borrar` por el IPC, el núcleo no toca nada sin este «sí» nativo
 * (falla cerrado si no está). El destino que se muestra en «activar» lo lee el núcleo del `.conf`
 * EN DISCO, nunca de la ventana.
 */
import { BrowserWindow, dialog } from 'electron';

import type {
  DatosConfirmarActivar,
  DatosConfirmarBorrar,
  DatosConfirmarInstalarWg,
  Nucleo,
} from '@pel/core';

import type { TextosMain } from './textos';

export function prepararWireguard(
  nucleo: Nucleo,
  dialogo: { textos: () => TextosMain; ventana: () => BrowserWindow | null },
): void {
  async function confirmar(opciones: Electron.MessageBoxOptions): Promise<boolean> {
    const win = dialogo.ventana();
    const r = win
      ? await dialog.showMessageBox(win, opciones)
      : await dialog.showMessageBox(opciones);
    return r.response === 0;
  }

  nucleo.wireguard.fijarConfirmadorActivar(async (d: DatosConfirmarActivar) => {
    const t = dialogo.textos();
    const destino = d.endpoint ?? (d.allowedIPs.length ? d.allowedIPs.join(', ') : '');
    const detail = destino
      ? t.wgActivarMensaje.replace('{nombre}', d.nombre).replace('{destino}', destino)
      : t.wgActivarSinDestino.replace('{nombre}', d.nombre);
    return confirmar({
      type: 'warning',
      title: t.wgActivarTitulo,
      message: t.wgActivarTitulo,
      detail,
      buttons: [t.wgActivarPermitir, t.cancelar],
      defaultId: 1,
      cancelId: 1,
      noLink: true,
    });
  });

  nucleo.wireguardInstalador.fijarConfirmador(async (d: DatosConfirmarInstalarWg) => {
    const t = dialogo.textos();
    const arquitectura = d.arquitectura === 'arm64' ? 'ARM64' : '64 bits';
    return confirmar({
      type: 'warning',
      title: t.wgInstalarTitulo,
      message: t.wgInstalarTitulo,
      detail: t.wgInstalarMensaje
        .replace('{version}', d.version)
        .replace('{arquitectura}', arquitectura),
      buttons: [t.wgInstalarPermitir, t.cancelar],
      defaultId: 1,
      cancelId: 1,
      noLink: true,
    });
  });

  nucleo.wireguard.fijarConfirmadorBorrar(async (d: DatosConfirmarBorrar) => {
    const t = dialogo.textos();
    const detail =
      t.wgBorrarMensaje.replace('{nombre}', d.nombre) + (d.activo ? t.wgBorrarActivo : '');
    return confirmar({
      type: 'warning',
      title: t.wgBorrarTitulo,
      message: t.wgBorrarTitulo,
      detail,
      buttons: [t.wgBorrarConfirmar, t.cancelar],
      defaultId: 1,
      cancelId: 1,
      noLink: true,
    });
  });
}
