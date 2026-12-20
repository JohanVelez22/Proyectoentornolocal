import { desktopCapturer, screen } from 'electron';
import { ErrorWolf } from '@pel/core';

/** Lado mayor de la captura que se manda al chat: se lee bien en un teléfono y pesa poco. */
const LADO_MAXIMO = 2560;
const CALIDAD_JPEG = 85;

/**
 * La pantalla principal en JPEG para `/captura` (Telegram y WhatsApp, siempre tras el PIN). No pasa
 * por la ventana ni se guarda en el disco. Las ventanas protegidas (la de captura) no salen.
 */
export async function capturarParaChat(): Promise<Uint8Array> {
  const pantalla = screen.getPrimaryDisplay();
  const ancho = Math.round(pantalla.size.width * pantalla.scaleFactor);
  const alto = Math.round(pantalla.size.height * pantalla.scaleFactor);
  const escala = Math.min(1, LADO_MAXIMO / Math.max(ancho, alto, 1));
  const fuentes = await desktopCapturer.getSources({
    types: ['screen'],
    thumbnailSize: { width: Math.round(ancho * escala), height: Math.round(alto * escala) },
    fetchWindowIcons: false,
  });
  const f = fuentes.find((x) => x.display_id === String(pantalla.id)) ?? fuentes[0];
  if (!f || f.thumbnail.isEmpty()) {
    throw new ErrorWolf('captura.no_disponible', 'La captura no está disponible.');
  }
  return new Uint8Array(f.thumbnail.toJPEG(CALIDAD_JPEG));
}
