/** ¿Hay un diálogo, un asistente o un cajón abierto ahora mismo? */
export const hayDialogo = (): boolean =>
  [...document.querySelectorAll('.n-modal-mask, .n-modal, .n-drawer')].some(
    (x) => x.getClientRects().length > 0,
  );

/**
 * Abre el Doctor y lo pone a revisar: la salida de un error cuando no se sabe la causa. Va por la
 * dirección (y no por el router) para poder llamarse también desde un aviso suelto.
 */
export function irADoctor(): void {
  window.location.hash = '#/doctor?revisar=1';
}

/** Desde un diálogo abierto no se ofrece (se perdería lo escrito) ni dentro del propio Doctor. */
export const ofrecerDoctor = (): boolean =>
  !hayDialogo() && !window.location.hash.startsWith('#/doctor');
