/**
 * Cierre en orden: primero Telegram (deja de leer y anula las confirmaciones pendientes) y solo
 * después el núcleo. Al revés, un «Sí» que llegase en el hueco encendería un servicio que nadie
 * apagaría.
 */
export async function cerrarNucleoTrasTelegram(
  telegram: { detener(): Promise<void> } | null | undefined,
  cerrarNucleo: () => Promise<unknown>,
): Promise<void> {
  await telegram?.detener().catch(() => undefined);
  await cerrarNucleo();
}
