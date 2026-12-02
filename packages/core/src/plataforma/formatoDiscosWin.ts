import type { EstiloParticion, FormatoUnidad } from '../discos/tipos';

/**
 * Formato de las unidades en Windows: estilo de partición del disco físico (`Get-Disk`,
 * `PartitionStyle`) y sistema de archivos y etiqueta de cada volumen con letra (`Get-Partition` y
 * `Get-Volume`, del módulo Storage). SOLO CONSULTA, sin administrador y sin escribir nada; no pide
 * números de serie ni identificadores. Cada parte va en su propio `try`: si una falla, el resto
 * sale igual y lo que falta va vacío.
 */
export const SCRIPT_FORMATO_UNIDADES = [
  "$ErrorActionPreference = 'SilentlyContinue'",
  "$ProgressPreference = 'SilentlyContinue'",
  '$estilos = @{}',
  'try { Get-Disk | ForEach-Object { $estilos[[string]$_.Number] = [string]$_.PartitionStyle } } catch { }',
  '$discoDe = @{}',
  'try { Get-Partition | Where-Object { $_.DriveLetter } | ForEach-Object { $discoDe[[string]$_.DriveLetter] = [string]$_.DiskNumber } } catch { }',
  '$u = @()',
  'try {',
  '  $u = @(Get-Volume | Where-Object { $_.DriveLetter } | ForEach-Object {',
  '    $l = [string]$_.DriveLetter',
  '    $n = if ($discoDe.ContainsKey($l)) { $discoDe[$l] } else { $null }',
  '    [pscustomobject]@{ l = $l; n = $n; ps = if ($null -ne $n -and $estilos.ContainsKey($n)) { $estilos[$n] } else { $null }; fs = [string]$_.FileSystemType; et = [string]$_.FileSystemLabel }',
  '  })',
  '} catch { }',
  '[Console]::Out.Write((ConvertTo-Json -InputObject $u -Compress))',
].join('\n');

/**
 * `PartitionStyle` de `MSFT_Disk`: texto (`GPT`, `MBR`, `RAW`) o número (0 RAW, 1 MBR, 2 GPT),
 * según cómo lo serialice PowerShell. Otro valor es null.
 */
export function estiloParticion(v: unknown): EstiloParticion | null {
  const t = String(v ?? '')
    .trim()
    .toLowerCase();
  if (t === 'gpt' || t === '2') return 'gpt';
  if (t === 'mbr' || t === '1') return 'mbr';
  if (t === 'raw' || t === '0') return 'raw';
  return null;
}

/** Nombres de `FileSystemType` (MSFT_Volume) cuando llegan como número. */
const SISTEMA_NUMERO: Record<string, string> = {
  '4': 'FAT',
  '5': 'FAT32',
  '6': 'exFAT',
  '7': 'CSVFS_NTFS',
  '8': 'CSVFS_ReFS',
  '14': 'NTFS',
  '15': 'ReFS',
};

/** Sistema de archivos legible y acotado; `Unknown`, vacío o algo raro es null. */
export function sistemaArchivos(v: unknown): string | null {
  const t = String(v ?? '').trim();
  if (/^\d+$/.test(t)) return SISTEMA_NUMERO[t] ?? null;
  if (t === '' || t.toLowerCase() === 'unknown' || !/^[\w.-]{1,16}$/.test(t)) return null;
  return t;
}

/** Interpreta la salida del script; lo que no se entiende se descarta (nunca lanza). */
export function interpretarFormatoUnidades(stdout: string): FormatoUnidad[] {
  let datos: unknown;
  try {
    datos = JSON.parse(stdout.replace(/^\uFEFF/, '').trim());
  } catch {
    return [];
  }
  const lista = Array.isArray(datos) ? datos : datos === null ? [] : [datos];
  const vistas = new Set<string>();
  const salida: FormatoUnidad[] = [];
  for (const x of lista) {
    if (typeof x !== 'object' || x === null) continue;
    const o = x as Record<string, unknown>;
    const letra = typeof o['l'] === 'string' ? o['l'].trim().toUpperCase() : '';
    if (!/^[A-Z]$/.test(letra) || vistas.has(letra)) continue;
    vistas.add(letra);
    const n = typeof o['n'] === 'number' ? o['n'] : Number(String(o['n'] ?? '').trim() || NaN);
    const etiqueta = typeof o['et'] === 'string' ? o['et'].trim().slice(0, 64) : '';
    salida.push({
      unidad: `${letra}:`,
      disco: Number.isInteger(n) && n >= 0 ? n : null,
      estiloParticion: estiloParticion(o['ps']),
      sistemaArchivos: sistemaArchivos(o['fs']),
      etiqueta: etiqueta === '' ? null : etiqueta,
    });
  }
  return salida.sort((a, b) => (a.unidad < b.unidad ? -1 : 1));
}
