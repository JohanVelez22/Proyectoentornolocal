/**
 * Ayudas PURAS (sin E/S) para consultar y vaciar la Papelera de reciclaje (Bloque E de Optimizar
 * Windows). La E/S real vive en `win.ts`. NO se usa `Add-Type` (D54b/I3: en PowerShell 5.1
 * compilaría con csc y dejaría la `.dll` en el %TEMP% del usuario):
 *  - Consultar: COM `Shell.Application`, carpeta virtual de la Papelera (`NameSpace(0x0a)`), que ya
 *    agrupa TODAS las unidades. Cuenta los elementos del primer nivel y suma `System.Size` ENTRANDO
 *    recursivamente en las carpetas (una carpeta borrada no trae `System.Size`, hay que recorrerla
 *    con `GetFolder`, o el total se quedaría corto). Solo LEE.
 *  - Vaciar: `SHEmptyRecycleBin(0, null, NOCONFIRMATION|NOPROGRESSUI|NOSOUND)` de `shell32.dll`, pero
 *    con el P/Invoke EN MEMORIA (`System.Reflection.Emit`, ver `pinvokeWin.ts`), sin compilar ni
 *    estructuras. `pszRootPath = $null` abarca todas las unidades. NO se puede deshacer.
 *
 * Nada de esto ELEVA (UAC). La confirmación del usuario la hace el proceso principal (diálogo
 * nativo) ANTES de llamar a vaciar.
 */
import { FIRMAS, lineasPInvoke } from './pinvokeWin';

/**
 * Script que imprime `OK <bytes> <elementos>` con el tamaño total de la Papelera, o `ERR` si no se
 * pudo consultar. Solo LEE. La carpeta virtual `0x0a` (ssfBITBUCKET) agrupa todas las unidades.
 */
export const SCRIPT_TAMANO_PAPELERA: string = [
  "$ErrorActionPreference = 'Stop'",
  'try {',
  '  $shell = New-Object -ComObject Shell.Application',
  '  $bin = $shell.NameSpace(0x0a)',
  "  if ($null -eq $bin) { Write-Output 'ERR'; exit 0 }",
  '  $top = $bin.Items()',
  '  $script:bytes = [int64]0',
  '  # Suma recursiva: una carpeta en la Papelera no trae System.Size, se entra con GetFolder.',
  '  function Measure-WolfBin($carpeta) {',
  '    foreach ($it in $carpeta.Items()) {',
  '      if ($it.IsFolder) {',
  '        $sub = $it.GetFolder',
  '        if ($null -ne $sub) { Measure-WolfBin $sub; continue }',
  '      }',
  "      $v = $it.ExtendedProperty('System.Size')",
  '      if ($v) { $script:bytes += [int64]$v }',
  '    }',
  '  }',
  '  Measure-WolfBin $bin',
  "  Write-Output ('OK {0} {1}' -f $script:bytes, [int64]$top.Count)",
  '} catch {',
  "  Write-Output 'ERR'",
  '}',
].join('\n');

/**
 * Script que vacía la Papelera de TODAS las unidades e imprime `HR <código>` (0 = bien), o `ERR`.
 * NO pide confirmación ni eleva. NO se puede deshacer: solo se llama tras el «sí» nativo.
 */
export const SCRIPT_VACIAR_PAPELERA: string = [
  "$ErrorActionPreference = 'Stop'",
  'try {',
  ...lineasPInvoke('Pb', 'WolfPapelera', FIRMAS.papelera),
  '  # SHERB_NOCONFIRMATION(0x1) | SHERB_NOPROGRESSUI(0x2) | SHERB_NOSOUND(0x4)',
  '  $hr = $Pb::SHEmptyRecycleBin([IntPtr]::Zero, $null, 0x7)',
  "  Write-Output ('HR {0}' -f $hr)",
  '} catch {',
  "  Write-Output 'ERR'",
  '}',
].join('\n');

/** Interpreta la salida de `SCRIPT_TAMANO_PAPELERA`. `null` si no se pudo consultar. */
export function interpretarTamanoPapelera(
  stdout: string,
): { bytes: number; elementos: number } | null {
  for (const linea of stdout.split(/\r?\n/)) {
    const m = /^OK\s+(\d+)\s+(\d+)\s*$/.exec(linea.trim());
    if (m !== null) {
      const bytes = Number(m[1]);
      const elementos = Number(m[2]);
      if (!Number.isSafeInteger(bytes) || !Number.isSafeInteger(elementos)) return null;
      return { bytes, elementos };
    }
  }
  return null;
}

/**
 * `SHEmptyRecycleBin` devuelve `E_UNEXPECTED` (0x8000FFFF = −2147418113 como int con signo) cuando la
 * Papelera YA estaba vacía: eso es un éxito, no un fallo (no quedó nada por vaciar).
 */
const HR_YA_VACIA = '-2147418113';

/**
 * Interpreta la salida de `SCRIPT_VACIAR_PAPELERA`: `true` con `HR 0` (S_OK) o con el código de «ya
 * estaba vacía». Cualquier otro código o `ERR` se trata como fallo (la Papelera queda como estaba o a
 * medias; quien llama lo cuenta como no vaciada).
 */
export function interpretarVaciarPapelera(stdout: string): boolean {
  for (const linea of stdout.split(/\r?\n/)) {
    const m = /^HR\s+(-?\d+)\s*$/.exec(linea.trim());
    if (m !== null) return m[1] === '0' || m[1] === HR_YA_VACIA;
  }
  return false;
}
