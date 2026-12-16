/**
 * «ResizeObserver loop completed with undelivered notifications» (y su variante antigua «loop limit
 * exceeded») es un aviso benigno del navegador: un observador de tamaño (el autoajuste de los
 * campos de Naive dentro de un cajón) cambió el tamaño en el mismo fotograma y la notificación
 * se entrega en el siguiente. No es un fallo, pero llega a `window.onerror` y ensucia el registro
 * (QA 0.2.2, H-06). Solo ESE mensaje se descarta; cualquier otro error sigue su curso.
 */
const INOCUO = /^ResizeObserver loop (completed with undelivered notifications|limit exceeded)/;

export function esAvisoResizeObserver(mensaje: unknown): boolean {
  return typeof mensaje === 'string' && INOCUO.test(mensaje);
}

interface VentanaConErrores {
  addEventListener(
    tipo: 'error',
    fn: (e: {
      message?: unknown;
      preventDefault(): void;
      stopImmediatePropagation(): void;
    }) => void,
    opciones?: boolean | AddEventListenerOptions,
  ): void;
}

/** Instala el filtro en la fase de captura, antes que cualquier otro manejador de errores. */
export function silenciarAvisoResizeObserver(ventana: VentanaConErrores): void {
  ventana.addEventListener(
    'error',
    (e) => {
      if (!esAvisoResizeObserver(e.message)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    true,
  );
}
