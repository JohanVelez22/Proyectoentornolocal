/**
 * Detección de órdenes delicadas en un script (borrar en cascada, formatear, apagar, tocar la
 * seguridad…). Es una ayuda por patrones, no un análisis completo: sirve para AVISAR de forma
 * visible antes de guardar o convertir, nunca para dar un script por seguro.
 */

export const TIPOS_RIESGO = [
  'borradoRecursivo',
  'borrado',
  'sql',
  'disco',
  'apagado',
  'registro',
  'permisos',
  'descargaEjecuta',
  'seguridad',
  'administrador',
] as const;
export type TipoRiesgo = (typeof TIPOS_RIESGO)[number];

export type NivelRiesgo = 'alto' | 'medio';

export interface RiesgoScript {
  tipo: TipoRiesgo;
  nivel: NivelRiesgo;
  /** Línea (desde 1) donde aparece por primera vez. */
  linea: number;
  /** El trozo de la línea, recortado. */
  fragmento: string;
  /** Cuántas líneas lo tienen. */
  veces: number;
}

interface Patron {
  tipo: TipoRiesgo;
  nivel: NivelRiesgo;
  re: RegExp;
}

/** El orden importa: en una línea, el primero que coincide de cada tipo es el que cuenta. */
const PATRONES: readonly Patron[] = [
  // Borrar en cascada: rm -r/-rf, Remove-Item -Recurse, rd/rmdir /s, del /s, find -delete.
  {
    tipo: 'borradoRecursivo',
    nivel: 'alto',
    re: /\brm\s+(?:-[A-Za-z]*[rR][A-Za-z]*|--recursive)\b/,
  },
  {
    tipo: 'borradoRecursivo',
    nivel: 'alto',
    re: /\b(?:Remove-Item|rm|ri|del|rd|rmdir)\b[^\n]*\s-r(?:ecurse)?\b/i,
  },
  { tipo: 'borradoRecursivo', nivel: 'alto', re: /\b(?:rd|rmdir)\s+\/s\b/i },
  { tipo: 'borradoRecursivo', nivel: 'alto', re: /\b(?:del|erase)\b[^\n]*\s\/s\b/i },
  {
    tipo: 'borradoRecursivo',
    nivel: 'alto',
    re: /\bshutil\.rmtree\b|\bfs\.rm(?:Sync)?\([^)]*recursive/,
  },
  // Borrar archivos sueltos.
  { tipo: 'borrado', nivel: 'medio', re: /\bfind\b[^\n]*\s-(?:delete|exec\s+rm)\b/ },
  { tipo: 'borrado', nivel: 'medio', re: /\bforfiles\b[^\n]*\bdel\b/i },
  { tipo: 'borrado', nivel: 'medio', re: /\b(?:Remove-Item|Clear-Content|Clear-RecycleBin)\b/i },
  { tipo: 'borrado', nivel: 'medio', re: /(?:^|[\s;&|(])(?:del|erase)\s+\S/i },
  { tipo: 'borrado', nivel: 'medio', re: /(?:^|[\s;&|(])rm\s+\S/ },
  { tipo: 'borrado', nivel: 'medio', re: /\bshred\b|\bsrm\b|\bunlink\s+\S/ },
  // Bases de datos.
  { tipo: 'sql', nivel: 'alto', re: /\bDROP\s+(?:DATABASE|SCHEMA|TABLE|USER)\b/i },
  { tipo: 'sql', nivel: 'alto', re: /\bTRUNCATE\s+(?:TABLE\s+)?\w/i },
  { tipo: 'sql', nivel: 'alto', re: /\bDELETE\s+FROM\s+[`"\w.]+\s*(?:;|$)/i },
  { tipo: 'sql', nivel: 'alto', re: /\bdropdb\b|\bmysqladmin\b[^\n]*\bdrop\b/i },
  // Discos: formatear, particionar, escribir en un dispositivo.
  { tipo: 'disco', nivel: 'alto', re: /\bformat(?:\.com)?\s+[A-Za-z]:/i },
  {
    tipo: 'disco',
    nivel: 'alto',
    re: /\b(?:Format-Volume|Clear-Disk|Initialize-Disk|Remove-Partition)\b/i,
  },
  {
    tipo: 'disco',
    nivel: 'alto',
    re: /\b(?:mkfs(?:\.\w+)?|fdisk|parted|wipefs|diskpart|diskutil\s+(?:erase\w*|partitionDisk))\b/i,
  },
  { tipo: 'disco', nivel: 'alto', re: /\bdd\b[^\n]*\bof=\/dev\// },
  { tipo: 'disco', nivel: 'alto', re: />\s*\/dev\/(?:sd[a-z]|nvme\d|disk\d)/ },
  { tipo: 'disco', nivel: 'alto', re: /:\(\)\s*\{\s*:\|:&\s*\};:/ },
  // Apagar o reiniciar.
  { tipo: 'apagado', nivel: 'medio', re: /\b(?:shutdown|reboot|poweroff|halt)\b/i },
  { tipo: 'apagado', nivel: 'medio', re: /\b(?:Stop-Computer|Restart-Computer)\b/i },
  // Registro de Windows.
  { tipo: 'registro', nivel: 'alto', re: /\breg(?:\.exe)?\s+(?:delete|add|import)\b/i },
  {
    tipo: 'registro',
    nivel: 'alto',
    re: /\b(?:Remove-ItemProperty|Set-ItemProperty|New-ItemProperty)\b[^\n]*\b(?:HKLM|HKCU|HKEY_)/i,
  },
  // Permisos en cascada.
  { tipo: 'permisos', nivel: 'medio', re: /\bchmod\s+-R\b|\bchmod\s+(?:0?777|a\+rwx)\b/i },
  {
    tipo: 'permisos',
    nivel: 'medio',
    re: /\bchown\s+-R\b|\bicacls\b[^\n]*\/(?:grant|reset|remove)\b|\btakeown\b/i,
  },
  // Descargar y ejecutar sin mirar.
  {
    tipo: 'descargaEjecuta',
    nivel: 'alto',
    re: /\b(?:curl|wget)\b[^\n|]*\|\s*(?:sudo\s+)?(?:ba|z)?sh\b/i,
  },
  { tipo: 'descargaEjecuta', nivel: 'alto', re: /\b(?:Invoke-Expression|iex)\b/i },
  {
    tipo: 'descargaEjecuta',
    nivel: 'alto',
    re: /\bDownloadString\b|\b-EncodedCommand\b|\bFromBase64String\b/i,
  },
  // Bajar defensas.
  { tipo: 'seguridad', nivel: 'alto', re: /\bSet-MpPreference\b[^\n]*-Disable/i },
  { tipo: 'seguridad', nivel: 'alto', re: /\bnetsh\s+advfirewall\b[^\n]*\bstate\s+off\b/i },
  { tipo: 'seguridad', nivel: 'alto', re: /\bsetenforce\s+0\b|\bufw\s+disable\b/i },
  {
    tipo: 'seguridad',
    nivel: 'alto',
    re: /\bsystemctl\s+(?:stop|disable|mask)\s+(?:firewalld|ufw|auditd)\b/i,
  },
  {
    tipo: 'seguridad',
    nivel: 'alto',
    re: /\bSet-ExecutionPolicy\b[^\n]*\b(?:Unrestricted|Bypass)\b/i,
  },
  { tipo: 'seguridad', nivel: 'alto', re: /\bspctl\s+--master-disable\b|\bcsrutil\s+disable\b/i },
  // Pide permisos de administrador (aviso, no peligro por sí solo).
  { tipo: 'administrador', nivel: 'medio', re: /(?:^|[;&|(]|\bthen|\bdo|\belse)\s*sudo\s+[-\w]/ },
  {
    tipo: 'administrador',
    nivel: 'medio',
    re: /\bStart-Process\b[^\n]*-Verb\s+RunAs\b|\brunas\s+\/user/i,
  },
];

/** ¿Es un comentario entero? (`#`, `REM`, `::`). No se avisa por lo que solo se explica. */
function esComentario(linea: string): boolean {
  const t = linea.trim();
  return t === '' || t.startsWith('#') || /^rem(\s|$)/i.test(t) || t.startsWith('::');
}

/** Lo que dice el script fuera de los bloques `<# … #>` de PowerShell, línea a línea. */
function lineasUtiles(texto: string): { n: number; texto: string }[] {
  const res: { n: number; texto: string }[] = [];
  let enBloque = false;
  texto.split(/\r?\n/).forEach((linea, i) => {
    let l = linea;
    if (enBloque) {
      const fin = l.indexOf('#>');
      if (fin < 0) return;
      enBloque = false;
      l = l.slice(fin + 2);
    }
    const inicio = l.indexOf('<#');
    if (inicio >= 0 && !l.includes('#>', inicio + 2)) {
      enBloque = true;
      l = l.slice(0, inicio);
    }
    if (!esComentario(l)) res.push({ n: i + 1, texto: l });
  });
  return res;
}

/** Riesgos encontrados, de más grave a menos y en el orden en que aparecen. Tope: 200 KB leídos. */
export function detectarRiesgos(texto: string): RiesgoScript[] {
  const encontrados = new Map<TipoRiesgo, RiesgoScript>();
  for (const { n, texto: linea } of lineasUtiles(texto.slice(0, 200_000))) {
    if (linea.length > 4000) continue;
    const vistosEnLinea = new Set<TipoRiesgo>();
    for (const p of PATRONES) {
      if (vistosEnLinea.has(p.tipo)) continue;
      // Un borrado en cascada ya cuenta como borrado: no se repite en la misma línea.
      if (p.tipo === 'borrado' && vistosEnLinea.has('borradoRecursivo')) continue;
      const m = p.re.exec(linea);
      if (!m) continue;
      vistosEnLinea.add(p.tipo);
      const previo = encontrados.get(p.tipo);
      if (previo) previo.veces++;
      else
        encontrados.set(p.tipo, {
          tipo: p.tipo,
          nivel: p.nivel,
          linea: n,
          fragmento: linea.trim().slice(0, 120),
          veces: 1,
        });
    }
  }
  return [...encontrados.values()].sort((a, b) =>
    a.nivel === b.nivel ? a.linea - b.linea : a.nivel === 'alto' ? -1 : 1,
  );
}
