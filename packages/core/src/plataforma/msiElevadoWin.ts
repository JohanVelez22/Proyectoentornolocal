import { arch } from 'node:os';
import { literalPowerShell } from './literalPowerShell';
import { SALIDA_COPIA } from './hostsAdmin';

/**
 * Instalación ELEVADA de un MSI ya descargado y verificado (PowerShell 7 sin winget). El script
 * (un solo UAC):
 *  - abre el MSI SOLO para leer y sin dejar que nadie lo escriba ni lo borre mientras dura
 *    (`FileShare.Read`): lo que se comprueba es exactamente lo que se instala;
 *  - vuelve a calcular su SHA-256 con .NET (sin `Add-Type`) y lo compara con la huella publicada;
 *  - lanza `msiexec.exe` desde la carpeta del sistema que da la API (no el PATH), sin shell, en
 *    silencio y sin reiniciar. No escribe nada en `%TEMP%`.
 */
export const SALIDA_MSI = {
  /** No se pudo abrir el MSI (no existe o está en uso). */
  sinArchivo: 70,
  /** La huella no coincide: no se instala. */
  huella: 71,
  /** msiexec terminó con error. */
  fallo: 72,
} as const;

const RUTA_MSI = /^[A-Za-z]:\\[^"<>|?*\r\n\0%`$]{1,240}\.msi$/i;
const HUELLA = /^[0-9a-f]{64}$/;

export function validarMsi(ruta: string, sha256: string): void {
  if (typeof ruta !== 'string' || !RUTA_MSI.test(ruta) || ruta.includes('..')) {
    throw new Error('Ruta del MSI no válida');
  }
  if (typeof sha256 !== 'string' || !HUELLA.test(sha256)) {
    throw new Error('Huella del MSI no válida');
  }
}

/** Script que corre ELEVADO. `limiteUnixMs`: si el permiso se contestó después, no hace nada. */
export function scriptInstalarMsi(
  ruta: string,
  sha256: string,
  limiteUnixMs: number | null,
): string {
  validarMsi(ruta, sha256);
  return [
    "$ErrorActionPreference = 'Stop'",
    ...(limiteUnixMs === null
      ? []
      : [
          `if ([DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds() -gt ${Math.floor(limiteUnixMs)}) { exit ${SALIDA_COPIA.vencido} }`,
        ]),
    `$msi = ${literalPowerShell(ruta)}`,
    `$esperada = ${literalPowerShell(sha256)}`,
    'try {',
    '  $fs = [IO.File]::Open($msi, [IO.FileMode]::Open, [IO.FileAccess]::Read, [IO.FileShare]::Read)',
    `} catch { exit ${SALIDA_MSI.sinArchivo} }`,
    'try {',
    '  $sha = [Security.Cryptography.SHA256]::Create()',
    "  $h = -join ($sha.ComputeHash($fs) | ForEach-Object { $_.ToString('x2') })",
    `  if ($h -ne $esperada) { exit ${SALIDA_MSI.huella} }`,
    "  $i = [Diagnostics.ProcessStartInfo]::new([IO.Path]::Combine([Environment]::SystemDirectory, 'msiexec.exe'))",
    `  $i.Arguments = '/package "' + $msi + '" /quiet /norestart'`,
    '  $i.UseShellExecute = $false',
    '  $i.CreateNoWindow = $true',
    '  $p = [Diagnostics.Process]::Start($i)',
    '  $p.WaitForExit()',
    '  $c = [int]$p.ExitCode',
    // 3010: instalado, pide reiniciar (no se reinicia nada desde aquí).
    '  if ($c -eq 0 -or $c -eq 3010) { exit 0 }',
    `  exit ${SALIDA_MSI.fallo}`,
    `} catch { exit ${SALIDA_MSI.fallo} } finally { $fs.Dispose() }`,
  ].join('\n');
}

/** Arquitectura de los instaladores de Windows de este equipo. */
export function arquitecturaWindows(): 'x64' | 'arm64' | 'x86' {
  const a = arch();
  return a === 'arm64' ? 'arm64' : a === 'ia32' ? 'x86' : 'x64';
}
