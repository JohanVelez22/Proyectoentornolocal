import type { MotorContenedores } from '@pel/core';
import { api } from '../api';

/**
 * Docker y Podman instalados en este equipo, primero el que está encendido. `null` si no se pudo
 * comprobar: entonces no se afirma que falten.
 */
export async function motoresInstalados(): Promise<MotorContenedores[] | null> {
  const motores = await api()
    .contenedores.motores()
    .catch(() => null);
  return (
    motores
      ?.filter((m) => m.ruta !== null)
      .sort((a, b) => Number(b.responde) - Number(a.responde))
      .map((m) => m.motor) ?? null
  );
}
