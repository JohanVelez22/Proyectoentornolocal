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
    { programa: 'sc.exe', args: ['config', 'LicenseManager', 'start=', 'auto'] },
    // 2: «el servicio ya está iniciado».
    { programa: 'net.exe', args: ['start', 'LicenseManager'], ok: [0, 2] },
    { programa: 'sc.exe', args: ['config', 'wuauserv', 'start=', 'auto'] },
    { programa: 'net.exe', args: ['start', 'wuauserv'], ok: [0, 2] },
    { programa: 'changepk.exe', args: ['/productkey', CLAVE_GENERICA_PRO] },
  ];
}

export const SALIDA_PUNTO_RESTAURACION = { fallo: 41 } as const;

/** Descripción fija del punto de restauración (sin texto de la ventana). */
export const DESCRIPCION_PUNTO = 'WolfCore Dev: antes de cambiar a Windows Pro';

/**
 * Script ELEVADO: crea un punto de restauración con `Checkpoint-Computer`. Si la Protección del
 * sistema está desactivada, o Windows lo rechaza, sale con `fallo` sin tocar nada más. (Windows
 * puede omitir el punto si ya se creó uno en las últimas 24 horas.)
 */
export function scriptPuntoRestauracion(): string {
  return [
    "$ErrorActionPreference = 'Stop'",
    // Con un PSModulePath heredado de PowerShell 7, Windows PowerShell no cargaba el módulo.
    PREAMBULO_MODULOS,
    `try { Checkpoint-Computer -Description ${literalPowerShell(DESCRIPCION_PUNTO)} -RestorePointType 'MODIFY_SETTINGS' } catch { exit ${SALIDA_PUNTO_RESTAURACION.fallo} }`,
    'exit 0',
  ].join('\n');
}
