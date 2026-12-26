import { literalPowerShell } from './literalPowerShell';
import { SALIDA_COPIA } from './hostsAdmin';

/**
 * Capa Plataforma de «WireGuard asistido» en Windows. WireGuard instala cada túnel como un SERVICIO
 * (`wireguard.exe /installtunnelservice <ruta.conf>`), lo que exige administrador. Aquí se arman los
 * scripts que corren ELEVADOS (un solo UAC), con los mismos principios que el resto de la app:
 *  - antes de activar, se comprueba la FIRMA Authenticode del `wireguard.exe` (debe ser válida y de
 *    «WireGuard LLC»): así no se eleva un binario cualquiera;
 *  - se lanza por su RUTA ABSOLUTA ya validada, sin shell (`UseShellExecute = $false`), sin
 *    `Add-Type` y sin escribir en `%TEMP%`;
 *  - la lectura de estado NO se eleva.
 * Todo son constructores de texto puros, para poder probarlos sin tocar servicios ni red reales.
 */
export const SALIDA_WG = {
  /** El wireguard.exe no está firmado o la firma no es válida. */
  sinFirma: 73,
  /** La firma es válida pero no es de «WireGuard LLC». */
  firmaAjena: 74,
  /** wireguard.exe terminó con error al activar/desactivar el túnel. */
  fallo: 75,
} as const;

// Ruta absoluta de unidad, sin metacaracteres peligrosos, que termina en wireguard.exe.
const RUTA_EXE = /^[A-Za-z]:\\[^"<>|?*\r\n\0%`$]{1,240}\\wireguard\.exe$/i;
// Ruta absoluta de unidad, sin metacaracteres, que termina en .conf.
const RUTA_CONF = /^[A-Za-z]:\\[^"<>|?*\r\n\0%`$]{1,240}\.conf$/i;
// Nombre de túnel (= nombre del servicio): letras, números y unos pocos signos; 1..32.
const NOMBRE = /^[A-Za-z0-9_=+.-]{1,32}$/;

export function validarExeWireguard(ruta: string): void {
  if (typeof ruta !== 'string' || !RUTA_EXE.test(ruta) || ruta.includes('..')) {
    throw new Error('Ruta de wireguard.exe no válida');
  }
}

export function validarRutaConf(ruta: string): void {
  if (typeof ruta !== 'string' || !RUTA_CONF.test(ruta) || ruta.includes('..')) {
    throw new Error('Ruta del .conf no válida');
  }
}

export function validarNombreTunel(nombre: string): void {
  if (typeof nombre !== 'string' || !NOMBRE.test(nombre)) {
    throw new Error('Nombre de túnel no válido');
  }
}

/** Preámbulo común: modo estricto y, si se pasó, corte por plazo del permiso. */
function preambulo(limiteUnixMs: number | null): string[] {
  return [
    "$ErrorActionPreference = 'Stop'",
    ...(limiteUnixMs === null
      ? []
      : [
          `if ([DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds() -gt ${Math.floor(limiteUnixMs)}) { exit ${SALIDA_COPIA.vencido} }`,
        ]),
  ];
}

/** Comprueba la firma de `$exe`: válida y de «WireGuard LLC»; si no, sale con su código. */
function verificarFirma(): string[] {
  return [
    '$firma = Get-AuthenticodeSignature -FilePath $exe',
    `if ($firma.Status -ne 'Valid') { exit ${SALIDA_WG.sinFirma} }`,
    `if ($firma.SignerCertificate.Subject -notmatch 'WireGuard LLC') { exit ${SALIDA_WG.firmaAjena} }`,
  ];
}

/**
 * Script ELEVADO que activa un túnel: verifica la firma del wireguard.exe y luego
 * `wireguard.exe /installtunnelservice "<conf>"`. `limiteUnixMs`: si el permiso se contestó tarde,
 * no hace nada.
 */
export function scriptActivarTunel(exe: string, conf: string, limiteUnixMs: number | null): string {
  validarExeWireguard(exe);
  validarRutaConf(conf);
  return [
    ...preambulo(limiteUnixMs),
    `$exe = ${literalPowerShell(exe)}`,
    `$conf = ${literalPowerShell(conf)}`,
    'try {',
    ...verificarFirma().map((l) => '  ' + l),
    '  $i = [Diagnostics.ProcessStartInfo]::new($exe)',
    `  $i.Arguments = '/installtunnelservice "' + $conf + '"'`,
    '  $i.UseShellExecute = $false',
    '  $i.CreateNoWindow = $true',
    '  $p = [Diagnostics.Process]::Start($i)',
    '  $p.WaitForExit()',
    '  if ([int]$p.ExitCode -eq 0) { exit 0 }',
    `  exit ${SALIDA_WG.fallo}`,
    `} catch { exit ${SALIDA_WG.fallo} }`,
  ].join('\n');
}

/**
 * Script ELEVADO que desactiva (quita) un túnel por su nombre:
 * `wireguard.exe /uninstalltunnelservice <nombre>`.
 */
export function scriptDesactivarTunel(
  exe: string,
  nombre: string,
  limiteUnixMs: number | null,
): string {
  validarExeWireguard(exe);
  validarNombreTunel(nombre);
  return [
    ...preambulo(limiteUnixMs),
    `$exe = ${literalPowerShell(exe)}`,
    'try {',
    ...verificarFirma().map((l) => '  ' + l),
    '  $i = [Diagnostics.ProcessStartInfo]::new($exe)',
    `  $i.Arguments = '/uninstalltunnelservice ' + ${literalPowerShell(nombre)}`,
    '  $i.UseShellExecute = $false',
    '  $i.CreateNoWindow = $true',
    '  $p = [Diagnostics.Process]::Start($i)',
    '  $p.WaitForExit()',
    '  if ([int]$p.ExitCode -eq 0) { exit 0 }',
    `  exit ${SALIDA_WG.fallo}`,
    `} catch { exit ${SALIDA_WG.fallo} }`,
  ].join('\n');
}

/**
 * Script NO elevado que lee el estado del servicio del túnel. Imprime `ausente` si no existe, o el
 * estado del servicio (`Running`, `Stopped`, …). El nombre se valida e inserta como literal.
 */
export function scriptEstadoTunel(nombre: string): string {
  validarNombreTunel(nombre);
  return [
    `$s = Get-Service -Name ('WireGuardTunnel$' + ${literalPowerShell(nombre)}) -ErrorAction SilentlyContinue`,
    "if ($null -eq $s) { 'ausente' } else { $s.Status.ToString() }",
  ].join('\n');
}

/**
 * Script NO elevado que comprueba la firma Authenticode de un INSTALADOR descargado. Imprime
 * `valida` solo si la firma es válida y de «WireGuard LLC»; si no, `invalida`. Sirve como defensa
 * adicional al SHA-256 del catálogo antes de instalar.
 */
export function scriptVerificarFirmaInstalador(ruta: string): string {
  if (typeof ruta !== 'string' || ruta.includes('..') || !/^[A-Za-z]:\\/.test(ruta)) {
    throw new Error('Ruta del instalador no válida');
  }
  return [
    `$f = Get-AuthenticodeSignature -FilePath ${literalPowerShell(ruta)}`,
    "if ($f.Status -eq 'Valid' -and $f.SignerCertificate.Subject -match 'WireGuard LLC') { 'valida' } else { 'invalida' }",
  ].join('\n');
}

/** Interpreta la salida de `scriptEstadoTunel` en un estado simple para la UI. */
export function interpretarEstadoTunel(salida: string): 'activo' | 'inactivo' | 'ausente' {
  const s = salida.trim().toLowerCase();
  if (s === 'running') return 'activo';
  if (s === 'ausente' || s === '') return 'ausente';
  return 'inactivo';
}
