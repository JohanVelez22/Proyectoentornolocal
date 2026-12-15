import { useMessage } from 'naive-ui';
import { api } from '../api';
import { textos } from '../i18n';
import { useAccion } from './useAccion';

/** Bytes de una imagen `data:…;base64,…` (así la entrega la librería del QR). */
export function bytesDeDataUrl(url: string): Uint8Array {
  const binario = atob(url.slice(url.indexOf(',') + 1));
  return Uint8Array.from(binario, (c) => c.charCodeAt(0));
}

/**
 * Guarda el PNG de un QR con «Guardar como». Con la descarga del navegador el aviso de «guardado»
 * salía aunque se cancelara el diálogo; aquí solo se dice cuando el archivo existe, y dónde quedó.
 */
export function useGuardarQr() {
  const { ejecutar, ocupado } = useAccion();
  const message = useMessage();

  async function guardarQr(imagen: string | null, nombre: string): Promise<string | null> {
    if (!imagen) return null;
    const destino = await ejecutar('guardarQr', () =>
      api().sistema.guardarArchivo(nombre, ['png']),
    );
    if (!destino) return null;
    const g = await ejecutar('guardarQr', () =>
      api().herramientas.guardarImagen(destino, bytesDeDataUrl(imagen)),
    );
    if (!g) return null;
    message.success(textos.herramientas.imagenes.guardado(g.archivo));
    return g.archivo;
  }

  return { guardarQr, guardandoQr: (): boolean => ocupado('guardarQr') };
}
