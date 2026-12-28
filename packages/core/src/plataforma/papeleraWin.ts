/**
 * Ayudas PURAS (sin E/S) para consultar y vaciar la Papelera de reciclaje (Bloque E de Optimizar
 * Windows). La E/S real vive en `win.ts`. Se usa el API de Shell (`shell32.dll`) por P/Invoke:
 *  - `SHQueryRecycleBin(null, …)`: tamaño y nº de elementos de TODAS las unidades a la vez, SIN
 *    recorrer `$Recycle.Bin` (es la propia Shell quien lo suma).
 *  - `SHEmptyRecycleBin(0, null, NOCONFIRMATION|NOPROGRESSUI|NOSOUND)`: vacía TODAS las unidades sin
 *    diálogo ni sonido propios. NO se puede deshacer.
 *
 * Nada de esto ELEVA (UAC) ni toca archivos uno a uno: es una sola llamada de Shell. La
 * confirmación del usuario la hace el proceso principal (diálogo nativo) ANTES de llamar a vaciar.
 */

/** Líneas comunes: `Add-Type` del P/Invoke de `shell32`. Clase distinta por script (procesos aparte). */
function definicionTipo(clase: string, miembros: string[]): string[] {
  return [
    "Add-Type -TypeDefinition @'",
    'using System;',
    'using System.Runtime.InteropServices;',
    `public static class ${clase} {`,
    ...miembros,
    '}',
    "'@",
  ];
}

/**
 * Script que imprime `OK <bytes> <elementos>` con el tamaño total de la Papelera, o `ERR` si no se
 * pudo consultar. Solo LEE. `pszRootPath = $null` abarca todas las unidades fijas.
 */
export const SCRIPT_TAMANO_PAPELERA: string = [
  "$ErrorActionPreference = 'Stop'",
  'try {',
  ...definicionTipo('WcPapeleraConsulta', [
    '  [StructLayout(LayoutKind.Sequential)]',
    '  public struct SHQUERYRBINFO { public int cbSize; public long i64Size; public long i64NumItems; }',
    '  [DllImport("shell32.dll", CharSet=CharSet.Unicode)]',
    '  public static extern int SHQueryRecycleBin(string pszRootPath, ref SHQUERYRBINFO pSHQueryRBInfo);',
  ]),
  '  $info = New-Object WcPapeleraConsulta+SHQUERYRBINFO',
  '  $info.cbSize = [System.Runtime.InteropServices.Marshal]::SizeOf($info)',
  '  $hr = [WcPapeleraConsulta]::SHQueryRecycleBin($null, [ref]$info)',
  "  if ($hr -ne 0) { Write-Output 'ERR'; exit 0 }",
  "  Write-Output ('OK {0} {1}' -f $info.i64Size, $info.i64NumItems)",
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
  ...definicionTipo('WcPapeleraVaciar', [
    '  [DllImport("shell32.dll", CharSet=CharSet.Unicode)]',
    '  public static extern int SHEmptyRecycleBin(IntPtr hwnd, string pszRootPath, uint dwFlags);',
  ]),
  '  # SHERB_NOCONFIRMATION(0x1) | SHERB_NOPROGRESSUI(0x2) | SHERB_NOSOUND(0x4)',
  '  $hr = [WcPapeleraVaciar]::SHEmptyRecycleBin([IntPtr]::Zero, $null, 0x7)',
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
