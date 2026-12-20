/**
 * Cierre en orden: primero los chats, Telegram y WhatsApp (dejan de leer y anulan las confirmaciones pendientes) y solo
 * después el núcleo. Al revés, un «Sí» que llegase en el hueco encendería un servicio que nadie
 * apagaría.
 */
export async function cerrarNucleoTrasTelegram(
  telegram: { detener(): Promise<void> } | null | undefined,
  cerrarNucleo: () => Promise<unknown>,
  whatsapp?: { detener(): Promise<void> } | null,
): Promise<void> {
  await Promise.all([
    telegram?.detener().catch(() => undefined),
    whatsapp?.detener().catch(() => undefined),
  ]);
  await cerrarNucleo();
}
