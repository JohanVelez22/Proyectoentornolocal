import { reactive } from 'vue';

/**
 * Soltar archivos con el cajón de una herramienta abierto (QA 0.2.2, H-11).
 *
 * El manejador global (`soltarGlobal.ts`) abre «Info de archivo» con lo que se suelta fuera de
 * cualquier zona. Con una herramienta abierta eso sacaba a la persona de su herramienta sin
 * explicación. La regla ahora:
 * - con el cajón de una herramienta abierto, soltar NUNCA navega a otra herramienta;
 * - si la herramienta acepta archivos (se registra con `useSoltarEnCajon`), todo el cajón es zona
 *   válida y lo soltado se le entrega a ella;
 * - si no los acepta, se ignora con un aviso suave que dice cómo elegir el archivo.
 */
export type ReceptorArchivos = (archivos: File[]) => void;

export const cajonHerramienta = reactive<{
  /** Hay un cajón de herramienta abierto. */
  abierto: boolean;
  /** Nombre visible de la herramienta abierta (para el aviso). */
  nombre: string;
  /** Lo que hace la herramienta abierta con los archivos soltados (null si no los admite). */
  receptor: ReceptorArchivos | null;
}>({ abierto: false, nombre: '', receptor: null });

/** Qué pasa con lo soltado fuera de cualquier zona propia. */
export type DestinoSoltado = 'info' | 'herramienta' | 'ignorar';

export function destinoSoltado(
  c: Pick<typeof cajonHerramienta, 'abierto' | 'receptor'> = cajonHerramienta,
): DestinoSoltado {
  if (!c.abierto) return 'info';
  return c.receptor ? 'herramienta' : 'ignorar';
}
