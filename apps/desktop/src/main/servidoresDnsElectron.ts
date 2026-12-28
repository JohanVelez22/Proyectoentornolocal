/**
 * Servidores DNS del sistema (Bloque G), parte de escritorio: confirmación NATIVA en el proceso
 * principal, al margen del renderer. El núcleo NO cambia el DNS sin este «sí» nativo (falla cerrado
 * si no está). El diálogo nombra el servidor DNS y las interfaces y recuerda que hay «Deshacer». El
 * NOMBRE del proveedor sale SIEMPRE del proceso principal (`NOMBRES_PROVEEDOR_DNS` aquí, más los
 * textos de `textos.ts`); el nombre de cada interfaz lo resolvió el NÚCLEO desde la enumeración en
 * vivo (nunca el renderer). «Cancelar» es lo que se elige por omisión.
 */
import { BrowserWindow, dialog } from 'electron';

import type { DatosConfirmarDns, Nucleo, ProveedorDnsId } from '@pel/core';

import type { TextosMain } from './textos';

/** id de proveedor → nombre visible, DEFINIDO EN EL PROCESO PRINCIPAL (marcas, iguales en todo idioma). */
const NOMBRES_PROVEEDOR_DNS: Record<ProveedorDnsId, string> = {
  automatico: 'Automático (DHCP)',
  cloudflare: 'Cloudflare',
  google: 'Google',
  quad9: 'Quad9',
};

export function prepararServidoresDns(
  nucleo: Nucleo,
  dialogo: { textos: () => TextosMain; ventana: () => BrowserWindow | null },
): void {
  nucleo.fijarConfirmadorDns(async (d: DatosConfirmarDns) => {
    const t = dialogo.textos();
    const proveedor = NOMBRES_PROVEEDOR_DNS[d.proveedor];
    const lista = d.interfaces.map((i) => `• ${i.nombre}`).join('\n');
    const detalle = `${t.dnsConfIntro}\n\n${t.dnsConfProveedor} ${proveedor}\n\n${lista}\n\n${t.dnsConfAviso}`;
    const opciones: Electron.MessageBoxOptions = {
      type: 'warning',
      title: t.dnsConfTitulo,
      message: t.dnsConfTitulo,
      detail: detalle,
      buttons: [t.dnsConfPermitir, t.cancelar],
      defaultId: 1,
      cancelId: 1,
      noLink: true,
    };
    const win = dialogo.ventana();
    const r = win
      ? await dialog.showMessageBox(win, opciones)
      : await dialog.showMessageBox(opciones);
    return r.response === 0;
  });
}
