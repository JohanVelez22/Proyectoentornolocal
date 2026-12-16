import type { UnidadDisco } from './tipos';

/**
 * Unidades que se pueden analizar en «Uso del disco» (D51), en Windows. SOLO CONSULTA: no abre
 * las unidades en bruto, no lee la tabla de archivos (MFT) y no pide permisos de administrador. Se
 * ofrecen los discos fijos (tipo 3) y los extraíbles (tipo 2); las unidades de red, los discos
 * ópticos y los de RAM no.
 *
 * Primero `[System.IO.DriveInfo]` (.NET, sin WMI), unidad por unidad: un lector de tarjetas vacío
 * o una unidad que no responde se salta sin tumbar la lista (ronda usuario: en un equipo nuevo con
 * tres discos salía «No se pudo leer la lista de unidades», porque con `Stop` un solo error de
 * `Win32_LogicalDisk` dejaba la lista vacía). Si .NET no diera nada, se prueba WMI, también sin
 * que un fallo lo corte todo.
 */
export const SCRIPT_UNIDADES = [
  "$ErrorActionPreference = 'Continue'",
  "$ProgressPreference = 'SilentlyContinue'",
  '$d = New-Object System.Collections.Generic.List[object]',
  'try { $todas = [System.IO.DriveInfo]::GetDrives() } catch { $todas = @() }',
  'foreach ($u in $todas) {',
  '  try {',
  '    $t = switch ([string]$u.DriveType) { "Fixed" { 3 } "Removable" { 2 } default { 0 } }',
  '    if ($t -eq 0) { continue }',
  '    $listo = $false; try { $listo = [bool]$u.IsReady } catch { }',
  '    $et = ""; $tot = $null; $lib = $null',
  '    if ($listo) {',
  '      try { $et = [string]$u.VolumeLabel } catch { }',
  '      try { $tot = [double]$u.TotalSize } catch { }',
  '      try { $lib = [double]$u.AvailableFreeSpace } catch { }',
  '    }',
  '    if ($t -eq 3 -or $listo) {',
  '      $d.Add([pscustomobject]@{ id = ([string]$u.Name).TrimEnd([char]92); tipo = $t; etiqueta = $et; total = $tot; libre = $lib })',
  '    }',
  '  } catch { }',
  '}',
  'if ($d.Count -eq 0) {',
  '  try {',
  '    Get-CimInstance -ClassName Win32_LogicalDisk -ErrorAction Stop | ForEach-Object {',
  '      $d.Add([pscustomobject]@{ id = [string]$_.DeviceID; tipo = [int]$_.DriveType; etiqueta = [string]$_.VolumeName; total = $_.Size; libre = $_.FreeSpace })',
  '    }',
  '  } catch { }',
  '}',
  '[Console]::Out.Write((ConvertTo-Json -InputObject @($d.ToArray()) -Compress))',
].join('\n');

const numero = (v: unknown): number | null =>
  typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null;

/** Interpreta la salida del script; lo que no se entiende se descarta (nunca lanza). */
export function interpretarUnidades(stdout: string): UnidadDisco[] {
  let datos: unknown;
  try {
    datos = JSON.parse(stdout.trim());
  } catch {
    return [];
  }
  const lista = Array.isArray(datos) ? datos : [datos];
  const salida: UnidadDisco[] = [];
  for (const x of lista) {
    if (typeof x !== 'object' || x === null) continue;
    const u = x as Record<string, unknown>;
    const m = typeof u['id'] === 'string' ? /^([A-Za-z]):$/.exec(u['id']) : null;
    if (!m || (u['tipo'] !== 3 && u['tipo'] !== 2)) continue;
    salida.push({
      ruta: `${m[1]!.toUpperCase()}:\\`,
      etiqueta: typeof u['etiqueta'] === 'string' ? u['etiqueta'].slice(0, 64) : '',
      tipo: u['tipo'] === 3 ? 'fijo' : 'extraible',
      total: numero(u['total']),
      libre: numero(u['libre']),
    });
  }
  return salida.sort((a, b) => (a.ruta < b.ruta ? -1 : 1));
}
