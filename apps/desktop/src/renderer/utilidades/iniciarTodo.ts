/**
 * «Iniciar todo» enciende los servicios con inicio automático y los procesos de proyecto con
 * `autoIniciar` (`Servicios.porArrancar()`). Con cero por arrancar el botón está desactivado y el
 * motivo se escribe a la vista, junto al botón: un `title` no lo ve quien no pasa el ratón.
 */
export function avisoIniciarTodo(porArrancar: number): 'nada' | null {
  return porArrancar > 0 ? null : 'nada';
}
