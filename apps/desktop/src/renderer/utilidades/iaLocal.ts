import { MOTORES_LOCALES, type MotorLocal } from '../rutas';

/** Cómo está un motor de IA local: lo que pinta el punto de su subpestaña. */
export type EstadoMotorLocal = 'encendido' | 'apagado' | 'noInstalado';

/** Preferencia de interfaz: el último motor elegido en IA › Local (se recuerda en esta ventana). */
export const CLAVE_MOTOR_LOCAL = 'wolfcore.ia.local.motor';

export function leerMotorLocal(almacen: Pick<Storage, 'getItem'> | undefined): MotorLocal | null {
  try {
    const v = almacen?.getItem(CLAVE_MOTOR_LOCAL);
    return MOTORES_LOCALES.find((m) => m === v) ?? null;
  } catch {
    return null;
  }
}

export function guardarMotorLocal(
  almacen: Pick<Storage, 'setItem'> | undefined,
  motor: MotorLocal,
): void {
  try {
    almacen?.setItem(CLAVE_MOTOR_LOCAL, motor);
  } catch {
    /* sin almacenamiento: la elección vale igual, solo que no se recuerda */
  }
}

/**
 * Qué subpestaña se abre sin que la ruta diga cuál: la última que eligió la persona; si no hay,
 * el único motor instalado y encendido; con los dos (o ninguno) encendidos, Ollama. `null` mientras
 * no se sepa cómo están los dos (no se adivina para no saltar de una a otra).
 */
export function motorLocalPorDefecto(
  estados: { ollama: EstadoMotorLocal | null; lmstudio: EstadoMotorLocal | null },
  recordado: MotorLocal | null,
): MotorLocal | null {
  if (recordado) return recordado;
  const { ollama, lmstudio } = estados;
  if (ollama === null || lmstudio === null) return null;
  if (lmstudio === 'encendido' && ollama !== 'encendido') return 'lmstudio';
  return 'ollama';
}
