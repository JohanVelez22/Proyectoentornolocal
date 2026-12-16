/**
 * Ventana de la alarma (P4b): conversión entre el campo `datetime-local` de «Otra hora» y un
 * instante, en la hora local de este equipo. Sin DOM: se prueba en `ventana-alarma.test.ts`.
 */
import { aCampoFecha, aCampoHora, desdeCampos } from './agenda';

/** `AAAA-MM-DDTHH:MM` (lo que entiende un campo `datetime-local`) del instante `ms`. */
export function instanteAHoraLocal(ms: number): string {
  return `${aCampoFecha(ms)}T${aCampoHora(ms)}`;
}

/** El instante de un `AAAA-MM-DDTHH:MM` local, o `null` si no es una fecha y hora válidas. */
export function horaLocalAInstante(valor: string): number | null {
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})(?::\d{2}(?:\.\d+)?)?$/.exec(valor.trim());
  return m ? desdeCampos(m[1]!, m[2]!) : null;
}
