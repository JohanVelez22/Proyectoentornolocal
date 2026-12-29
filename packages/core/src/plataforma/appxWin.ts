/**
 * Ayudas PURAS (sin E/S) para listar y desinstalar aplicaciones de la Microsoft Store del USUARIO
 * ACTUAL (Bloque F de Optimizar Windows). La E/S real vive en `win.ts`. NADA de esto ELEVA (UAC) ni
 * toca a otros usuarios:
 *  - Listar: `Get-AppxPackage` (SOLO del usuario actual, nunca `-AllUsers`) → Name, PackageFullName,
 *    PackageFamilyName, IsFramework, NonRemovable, SignatureKind. Solo LEE. El núcleo filtra contra
 *    una lista CERRADA y descarta marcos, no-quitables y paquetes del sistema.
 *  - Desinstalar: `Remove-AppxPackage -Package <PackageFullName>` del usuario actual. NUNCA
 *    `-AllUsers`, `Remove-AppxProvisionedPackage` ni DISM. El PackageFullName llega por la variable
 *    de entorno `WOLF_PKG` en Base64 (UTF-16LE) y se decodifica DENTRO del script: NUNCA se
 *    interpola en el texto (evita inyección). Solo se llama tras el «sí» nativo del proceso principal.
 */
import type { AppxInstalada } from './tipos';

/**
 * Script que imprime, UNA POR LÍNEA, las apps del usuario actual como JSON compacto (una por línea
 * para que un paquete raro no rompa el resto). Solo LEE. Claves por línea:
 * `n` Name, `c` PackageFullName, `f` PackageFamilyName, `m` IsFramework, `q` NonRemovable,
 * `s` (SignatureKind === 'System'). `ERR` si no se pudo consultar.
 */
export const SCRIPT_LISTAR_APPX: string = [
  "$ErrorActionPreference = 'Stop'",
  'try {',
  // Sin -AllUsers: solo el usuario actual. No eleva.
  '  foreach ($a in Get-AppxPackage) {',
  '    $o = [ordered]@{',
  '      n = [string]$a.Name',
  '      c = [string]$a.PackageFullName',
  '      f = [string]$a.PackageFamilyName',
  '      m = [bool]$a.IsFramework',
  '      q = [bool]$a.NonRemovable',
  "      s = ([string]$a.SignatureKind -eq 'System')",
  '    }',
  '    Write-Output ($o | ConvertTo-Json -Compress)',
  '  }',
  '} catch {',
  "  Write-Output 'ERR'",
  '}',
].join('\n');

/**
 * Script que desinstala UN paquete del usuario actual e imprime `OK`, o `ERR <mensaje>`. El
 * PackageFullName llega por `$env:WOLF_PKG` en Base64 (UTF-16LE), NUNCA interpolado. Sin `-AllUsers`,
 * sin DISM, sin paquetes aprovisionados. NO se puede deshacer: solo se llama tras el «sí» nativo.
 */
export const SCRIPT_DESINSTALAR_APPX: string = [
  "$ErrorActionPreference = 'Stop'",
  'try {',
  '  $pkg = [Text.Encoding]::Unicode.GetString([Convert]::FromBase64String($env:WOLF_PKG))',
  "  if ([string]::IsNullOrWhiteSpace($pkg)) { Write-Output 'ERR vacio'; exit 0 }",
  '  Remove-AppxPackage -Package $pkg',
  "  Write-Output 'OK'",
  '} catch {',
  "  Write-Output ('ERR ' + $_.Exception.Message)",
  '}',
].join('\n');

/** Interpreta la salida de `SCRIPT_LISTAR_APPX`: una app por línea JSON; las líneas inválidas se saltan. */
export function interpretarListaAppx(stdout: string): AppxInstalada[] {
  const res: AppxInstalada[] = [];
  for (const linea of stdout.split(/\r?\n/)) {
    const t = linea.trim();
    if (t === '' || t === 'ERR' || t[0] !== '{') continue;
    let crudo: unknown;
    try {
      crudo = JSON.parse(t);
    } catch {
      continue;
    }
    if (typeof crudo !== 'object' || crudo === null) continue;
    const o = crudo as Record<string, unknown>;
    const nombre = typeof o.n === 'string' ? o.n : '';
    const nombreCompleto = typeof o.c === 'string' ? o.c : '';
    if (nombre === '' || nombreCompleto === '') continue;
    res.push({
      nombre,
      nombreCompleto,
      familia: typeof o.f === 'string' ? o.f : '',
      esMarco: o.m === true,
      noQuitable: o.q === true,
      firmaSistema: o.s === true,
    });
  }
  return res;
}

/** Interpreta la salida de `SCRIPT_DESINSTALAR_APPX`: `true` solo con `OK`. */
export function interpretarDesinstalarAppx(stdout: string): boolean {
  for (const linea of stdout.split(/\r?\n/)) {
    if (linea.trim() === 'OK') return true;
  }
  return false;
}
