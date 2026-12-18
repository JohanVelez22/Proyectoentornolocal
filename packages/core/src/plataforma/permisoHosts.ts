import { analizarHosts } from '../hosts/bloque';
import { literal, SALIDA_COPIA, sha256 } from './hostsAdmin';

/**
 * Permiso único para los dominios locales (Windows). En vez de un aviso de administrador cada vez
 * que se crea o se borra un sitio, el usuario lo da UNA vez y queda una tarea del Programador de
 * Windows, sin ventana, que solo sabe hacer una cosa: cambiar el bloque de WolfCore Dev del
 * archivo hosts.
 *
 * Como la tarea corre como SYSTEM y la puede lanzar cualquier programa del usuario, no confía en
 * nada de lo que recibe:
 * - El código va dentro de la tarea (solo un administrador puede cambiarla), nunca en un archivo.
 * - Todo lo que está fuera del bloque tiene que quedar idéntico, línea por línea.
 * - Dentro del bloque solo caben `127.0.0.1` o `::1` con un nombre de extensión local (`.test`,
 *   `.local`…). Así nadie puede usarla para tapar un sitio de Internet: un `.com` de prueba sigue
 *   pidiendo el permiso de Windows, salvo que ya estuviera (lo aprobó el usuario en su día).
 */
export const EXTENSIONES_SIN_PERMISO = [
  'test',
  'localhost',
  'local',
  'internal',
  'lan',
  'example',
  'invalid',
  'home.arpa',
] as const;

export const CARPETA_TAREAS = 'WolfCore Dev';
export const ARCHIVO_PETICION = 'wolfcore-dominios.txt';

export const esDominioLocal = (dominio: string): boolean =>
  EXTENSIONES_SIN_PERMISO.some((e) => dominio === e || dominio.endsWith(`.${e}`));

/** ¿La tarea aceptaría este cambio? Evita lanzarla (y esperar) para algo que va a rechazar. */
export function admiteSinPermiso(actual: string, nuevo: string): boolean {
  const antes = new Set(analizarHosts(actual).enBloque);
  return analizarHosts(nuevo).enBloque.every((d) => esDominioLocal(d) || antes.has(d));
}

/** Lo que corre la tarea. Solo .NET, sin módulos ni cmdlets (como el resto de scripts elevados). */
export function scriptTareaHosts(peticion: string): string {
  const extensiones = EXTENSIONES_SIN_PERMISO.map((e) => e.replace('.', '\\.')).join('|');
  return [
    "$ErrorActionPreference = 'Stop'",
    `$t = ${literal(peticion)}`,
    "$d = [IO.Path]::Combine([Environment]::SystemDirectory, 'drivers', 'etc', 'hosts')",
    '$l = [Text.Encoding]::GetEncoding(28591)',
    // Parte el archivo en lo de fuera y lo de dentro del bloque; un bloque sin cerrar no vale.
    'function Split-Wolf([string]$x) {',
    '  $f = [Collections.Generic.List[string]]::new(); $n = [Collections.Generic.List[string]]::new(); $e = $false',
    '  if ($x.StartsWith([string][char]0xEF + [char]0xBB + [char]0xBF, [StringComparison]::Ordinal)) { $x = $x.Substring(3) }',
    // Un salto raro (CR suelto, NUL…) podría esconder una línea detrás de un comentario.
    "  if ($x -match '\\r(?!\\n)|[\\x00\\x0B\\x0C\\x1A]') { throw 'b' }",
    "  foreach ($i in [regex]::Split($x, '\\r?\\n')) {",
    "    if ($i -cmatch '\\A[ \\t]*# >>> (WolfCore Dev|Proyectoentornolocal)') { if ($e) { throw 'b' }; $e = $true; continue }",
    "    if ($i -cmatch '\\A[ \\t]*# <<< (WolfCore Dev|Proyectoentornolocal)') { if (-not $e) { throw 'b' }; $e = $false; continue }",
    '    if ($i.Trim().Length -eq 0) { continue }',
    '    if ($e) { $n.Add($i) } else { $f.Add($i) }',
    '  }',
    "  if ($e) { throw 'b' }",
    '  return @{ f = [string]::Join([string][char]10, $f); n = $n }',
    '}',
    'try {',
    '  $i = [IO.FileInfo]::new($t)',
    `  if (-not $i.Exists -or $i.Length -gt 1048576 -or ($i.Attributes -band [IO.FileAttributes]::ReparsePoint) -ne 0) { exit ${SALIDA_COPIA.sinTemporal} }`,
    '  $b = [IO.File]::ReadAllBytes($t)',
    '  $v = [byte[]]::new(0)',
    '  if ([IO.File]::Exists($d)) { $v = [IO.File]::ReadAllBytes($d) }',
    '  $p = Split-Wolf ($l.GetString($b)); $q = Split-Wolf ($l.GetString($v))',
    `  if (-not [string]::Equals($p.f, $q.f, [StringComparison]::Ordinal)) { exit ${SALIDA_COPIA.hostsCambiado} }`,
    '  foreach ($i in $p.n) {',
    "    if ($i -cnotmatch '\\A(127\\.0\\.0\\.1|::1)  [a-z0-9]([a-z0-9.-]{0,251}[a-z0-9])?\\z') { exit " +
      `${SALIDA_COPIA.temporalAlterado} }`,
    `    if ($i -cnotmatch '[ .](${extensiones})\\z' -and -not $q.n.Contains($i)) { exit ${SALIDA_COPIA.temporalAlterado} }`,
    '  }',
    `} catch { exit ${SALIDA_COPIA.temporalAlterado} }`,
    '$sl = [IO.FileAttributes]::ReadOnly; $ro = $false; $c = 0',
    'try {',
    '  if ([IO.File]::Exists($d)) { $a = [IO.File]::GetAttributes($d); if (($a -band $sl) -ne 0) { $ro = $true; [IO.File]::SetAttributes($d, ($a -band (-bnot $sl))) } }',
    '  [IO.File]::WriteAllBytes($d, $b)',
    `} catch { $c = ${SALIDA_COPIA.denegado} } finally {`,
    '  if ($ro) { try { [IO.File]::SetAttributes($d, ([IO.File]::GetAttributes($d) -bor $sl)) } catch { } }',
    '}',
    'if ($c -ne 0) { exit $c }',
    "$null = & ([IO.Path]::Combine([Environment]::SystemDirectory, 'ipconfig.exe')) /flushdns",
    `exit ${SALIDA_COPIA.ok}`,
  ].join('\n');
}

const SID = /^S-1-\d+(?:-\d+){1,15}$/;
const prefijoTarea = (sid: string): string => `Dominios-${sha256(sid).slice(0, 8)}-`;

/**
 * Nombre de la tarea de este usuario. Lleva la huella de lo que ejecuta: si una versión nueva
 * cambia el código (o la carpeta temporal), la anterior deja de contar y se vuelve a ofrecer.
 */
export function nombreTareaHosts(sid: string, peticion: string): string {
  if (!SID.test(sid)) throw new Error(`SID no válido: ${sid}`);
  return `${prefijoTarea(sid)}${sha256(scriptTareaHosts(peticion)).slice(0, 12)}`;
}
export const rutaTareaHosts = (sid: string, peticion: string): string =>
  `\\${CARPETA_TAREAS}\\${nombreTareaHosts(sid, peticion)}`;

const XML_TAREA = `<?xml version="1.0" encoding="UTF-16"?>
<Task version="1.2" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">
<RegistrationInfo><Author>WolfCore Dev</Author><Description>WolfCore Dev: .test / .local (hosts)</Description></RegistrationInfo>
<Principals><Principal id="Author"><UserId>S-1-5-18</UserId><RunLevel>HighestAvailable</RunLevel></Principal></Principals>
<Settings><MultipleInstancesPolicy>Queue</MultipleInstancesPolicy><DisallowStartIfOnBatteries>false</DisallowStartIfOnBatteries><StopIfGoingOnBatteries>false</StopIfGoingOnBatteries><AllowStartOnDemand>true</AllowStartOnDemand><Enabled>true</Enabled><Hidden>true</Hidden><ExecutionTimeLimit>PT1M</ExecutionTimeLimit><Priority>4</Priority></Settings>
<Actions Context="Author"><Exec><Command>@@P@@</Command><Arguments>-NoProfile -NonInteractive -WindowStyle Hidden -EncodedCommand @@C@@</Arguments></Exec></Actions>
</Task>`;

const CONECTAR = [
  "$ErrorActionPreference = 'Stop'",
  "$s = [Activator]::CreateInstance([Type]::GetTypeFromProgID('Schedule.Service'))",
  '$s.Connect()',
  "$r = $s.GetFolder('\\')",
];

/** Registra la tarea (elevado, un solo UAC). El usuario la puede leer, lanzar y borrar, no cambiar. */
export function scriptInstalarPermiso(sid: string, peticion: string): string {
  const nombre = nombreTareaHosts(sid, peticion);
  const carpeta = literal(CARPETA_TAREAS);
  return [
    ...CONECTAR,
    `try { $f = $r.GetFolder(${carpeta}) } catch { $f = $r.CreateFolder(${carpeta}, $null) }`,
    `foreach ($x in @($f.GetTasks(1))) { if ($x.Name.StartsWith(${literal(prefijoTarea(sid))})) { $f.DeleteTask($x.Name, 0) } }`,
    `$c = [Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes(${literal(scriptTareaHosts(peticion))}))`,
    "$p = [IO.Path]::Combine([Environment]::SystemDirectory, 'WindowsPowerShell', 'v1.0', 'powershell.exe')",
    `$x = ${literal(XML_TAREA)}.Replace('@@P@@', $p).Replace('@@C@@', $c)`,
    `$null = $f.RegisterTask(${literal(nombre)}, $x, 2, 'S-1-5-18', $null, 5, 'D:P(A;;FA;;;SY)(A;;FA;;;BA)(A;;GRGXSD;;;${sid})')`,
    'exit 0',
  ].join('\n');
}

/** Quita las tareas de este usuario (elevado) y la carpeta si queda vacía. */
export function scriptQuitarPermiso(sid: string): string {
  if (!SID.test(sid)) throw new Error(`SID no válido: ${sid}`);
  const carpeta = literal(CARPETA_TAREAS);
  return [
    ...CONECTAR,
    `try { $f = $r.GetFolder(${carpeta}) } catch { exit 0 }`,
    `foreach ($x in @($f.GetTasks(1))) { if ($x.Name.StartsWith(${literal(prefijoTarea(sid))})) { $f.DeleteTask($x.Name, 0) } }`,
    `if (@($f.GetTasks(1)).Count -eq 0) { try { $r.DeleteFolder(${carpeta}, 0) } catch { } }`,
    'exit 0',
  ].join('\n');
}
