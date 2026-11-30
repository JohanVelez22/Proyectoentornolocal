/**
 * Miniatura de una imagen soltada (G1b), hecha en la interfaz con el propio `File`: se decodifica
 * con `createImageBitmap` y se reduce en un `canvas` a `lado` píxeles. El resultado es una URL
 * `data:` pequeña (la política de contenido no admite `blob:`). Nada sale de la ventana: no se
 * sube ni se guarda. Si el navegador no puede (formato raro, archivo dañado), devuelve null.
 */
export async function miniaturaDe(archivo: unknown, lado = 160): Promise<string | null> {
  if (typeof Blob === 'undefined' || !(archivo instanceof Blob)) return null;
  if (typeof createImageBitmap !== 'function') return null;
  try {
    const mapa = await createImageBitmap(archivo);
    try {
      const escala = Math.min(1, lado / Math.max(mapa.width, mapa.height, 1));
      const ancho = Math.max(1, Math.round(mapa.width * escala));
      const alto = Math.max(1, Math.round(mapa.height * escala));
      const lienzo = document.createElement('canvas');
      lienzo.width = ancho;
      lienzo.height = alto;
      const c = lienzo.getContext('2d');
      if (!c) return null;
      c.drawImage(mapa, 0, 0, ancho, alto);
      return lienzo.toDataURL('image/png');
    } finally {
      mapa.close();
    }
  } catch {
    return null;
  }
}
