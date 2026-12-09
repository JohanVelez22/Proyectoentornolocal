import { PREAMBULO_MODULOS } from './firewallCambiosWin';
import { literalPowerShell } from './literalPowerShell';
import type { PasoElevado } from './pasosElevadosWin';

/**
 * Cambio de Windows Home a Pro (G3s). Es el método oficial de Microsoft para cambiar de edición:
 * la clave genérica PÚBLICA de actualización a Pro (no es una licencia: Windows queda en Pro SIN
 * ACTIVAR hasta que la persona compre e introduzca una licencia original). Esta es la ÚNICA clave
 * que existe en el código y no se acepta ninguna otra; nunca se activa nada ni se toca un servidor
 * de activación. Los pasos corren con UN solo UAC (ver `pasosElevadosWin.ts`).
 */
export const CLAVE_GENERICA_PRO = 'VK7JG-NPHTM-C97JM-9MPGT-3V66T';

/** Servicios que `changepk.exe` necesita (Licencias y Windows Update), y luego el cambio. */
export function pasosHomeAPro(): PasoElevado[] {
  return [
    { archivo: 'sc.exe', args: ['config', 'LicenseManager', 'start=', 'auto'] },
    // 2: «el servicio ya está iniciado».
    { archivo: 'net.exe', args: ['start', 'LicenseManager'], ok: [0, 2] },
    { archivo: 'sc.exe', args: ['config', 'wuauserv', 'start=', 'auto'] },
    { archivo: 'net.exe', args: ['start', 'wuauserv'], ok: [0, 2] },
    { archivo: 'changepk.exe', args: ['/productkey', CLAVE_GENERICA_PRO] },
  ];
}

/**
 * Códigos de salida del script elevado del punto de restauración: 41 = Protección del sistema
 * apagada (`RPSessionInterval` = 0), 42 = Windows no creó ningún punto (omite el nuevo si ya hay
 * uno de las últimas 24 h), 43 = cualquier otro error.
 */
export const SALIDA_PUNTO_RESTAURACION = { apagada: 41, reciente: 42, fallo: 43 } as const;

export type DetallePuntoRestauracion = 'proteccion-sistema' | 'punto-reciente';

/** Detalle que se devuelve a la interfaz según el código de salida; otro código no se reinterpreta. */
export function detalleSalidaPunto(codigo: number): DetallePuntoRestauracion | null {
  if (codigo === SALIDA_PUNTO_RESTAURACION.apagada) return 'proteccion-sistema';
  if (codigo === SALIDA_PUNTO_RESTAURACION.reciente) return 'punto-reciente';
  return null;
}

/** Descripción fija del punto de restauración (sin texto de la ventana). */
export const DESCRIPCION_PUNTO = 'WolfCore Dev: antes de cambiar a Windows Pro';

const CLAVE_RESTAURACION = String.raw`HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\SystemRestore`;

/**
 * Script ELEVADO: crea un punto de restauración con `Checkpoint-Computer` y COMPRUEBA que se creó
 * contando los puntos antes y después (Windows omite el nuevo, solo con un aviso, si hay uno de
 * las últimas 24 h). Sale con 41 solo si la Protección del sistema está apagada, con 42 si no
 * aumentó el número de puntos y con 43 ante cualquier otro error.
 */
export function scriptPuntoRestauracion(): string {
  const contar = '@(Get-ComputerRestorePoint -ErrorAction SilentlyContinue).Count';
  return [
    "$ErrorActionPreference = 'Stop'",
    // Con un PSModulePath heredado de PowerShell 7, Windows PowerShell no cargaba el módulo.
    PREAMBULO_MODULOS,
    'try {',
    `  $i = (Get-ItemProperty -Path ${literalPowerShell(CLAVE_RESTAURACION)} -Name 'RPSessionInterval' -ErrorAction SilentlyContinue).RPSessionInterval`,
    `  if ($null -ne $i -and $i -eq 0) { exit ${SALIDA_PUNTO_RESTAURACION.apagada} }`,
    `  $antes = ${contar}`,
    `  Checkpoint-Computer -Description ${literalPowerShell(DESCRIPCION_PUNTO)} -RestorePointType 'MODIFY_SETTINGS' -WarningAction SilentlyContinue`,
    `  $despues = ${contar}`,
    `  if ($despues -le $antes) { exit ${SALIDA_PUNTO_RESTAURACION.reciente} }`,
    `} catch { exit ${SALIDA_PUNTO_RESTAURACION.fallo} }`,
    'exit 0',
  ].join('\n');
}
