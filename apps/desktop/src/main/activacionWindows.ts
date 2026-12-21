/**
 * «Home a Pro» guiado (F12, idea 33): la única pantalla de Windows que WolfCore Dev abre es la
 * de Activación de Configuración. El URI es FIJO y se abre solo desde el proceso principal: la
 * ventana no puede pedir otro. No se pasa ninguna clave, no se ejecuta nada más y la app nunca
 * pide ni guarda claves de producto (la persona las escribe en la propia pantalla de Windows).
 */
export const URI_ACTIVACION_WINDOWS = 'ms-settings:activation';

/** Abre la pantalla de Activación. Fuera de Windows no hace nada. Un fallo no se propaga. */
export async function abrirActivacionWindows(
  plataforma: string,
  abrir: (uri: string) => Promise<void>,
): Promise<{ abierta: boolean }> {
  if (plataforma !== 'win32') return { abierta: false };
  try {
    await abrir(URI_ACTIVACION_WINDOWS);
    return { abierta: true };
  } catch {
    return { abierta: false };
  }
}

/**
 * Exclusiones de Microsoft Defender (Doctor): la pantalla de Seguridad de Windows donde se agrega una
 * carpeta. URI fijo, como el de arriba; la app no cambia ninguna exclusión por su cuenta.
 */
export const URI_EXCLUSIONES_ANTIVIRUS = 'windowsdefender://exclusions';

export async function abrirExclusionesAntivirus(
  plataforma: string,
  abrir: (uri: string) => Promise<void>,
): Promise<{ abierta: boolean }> {
  if (plataforma !== 'win32') return { abierta: false };
  try {
    await abrir(URI_EXCLUSIONES_ANTIVIRUS);
    return { abierta: true };
  } catch {
    return { abierta: false };
  }
}
