import path from 'node:path';
import { literalPowerShell } from './literalPowerShell';
import { FIRMAS, lineasDuenoProceso, lineasPInvoke } from './pinvokeWin';

/**
 * Quién es en realidad un proceso que ocupa un puerto (P6b) y cómo se finaliza, con permiso de
 * administrador, uno de WolfCore Dev que quedó abierto con permisos elevados.
 *
 * Por qué no basta `Win32_Process.ExecutablePath`: para un proceso ELEVADO del mismo usuario, una
 * consulta CIM sin elevar devuelve la ruta vacía (comprobado en Windows 11), y el php-cgi que dejó
 * una sesión abierta «como administrador» parecía «de otro programa». Aquí la ruta sale de
 * `QueryFullProcessImageNameW` con `PROCESS_QUERY_LIMITED_INFORMATION`, que Windows concede
 * también sobre los procesos elevados del mismo usuario, y el dueño y la elevación, del token
 * (`Get-DuenoWolf`). Todo en memoria (`pinvokeWin`): sin `Add-Type`, sin compilar y sin %TEMP%.
 */

/**
 * Con qué permisos corre el proceso respecto del usuario de la app:
 * - `usuario`: el mismo usuario, sin elevar (la app lo puede finalizar);
 * - `elevado`: el mismo usuario, con permisos de administrador;
 * - `otroUsuario`: el token es de otra cuenta;
 * - `desconocido`: no se pudo leer el token (del sistema, protegido o de otra cuenta elevada).
 */
export type PrivilegioProceso = 'usuario' | 'elevado' | 'otroUsuario' | 'desconocido';

export interface InfoProceso {
  pid: number;
  /** Ruta completa del ejecutable, o null si no se pudo leer. */
  ruta: string | null;
  /**
   * Hora de creación como la da CIM (`CreationDate.ToFileTimeUtc()`, redondeada a microsegundos):
   * la misma que `PuertoEnUso.creado` y `Plataforma.inicioProceso`, para comparar por igualdad.
   */
  creado: string | null;
  /** Hora de creación exacta del handle (`GetProcessTimes`, cien nanosegundos). */
  creadoExacto: string | null;
  privilegio: PrivilegioProceso;
}

/** Resultado de `finalizarProcesoElevado`. */
export type ResultadoFinalizarElevado =
  | 'finalizado'
  /** El PID ya no es el mismo proceso (otra ruta u otra hora de creación): no se tocó nada. */
  | 'cambio'
  /** El proceso ya no existe. */
  | 'inexistente'
  /** taskkill no pudo finalizarlo, aun elevado. */
  | 'fallo'
  /** El usuario contestó «No» al UAC. */
  | 'cancelado'
  /** Nadie contestó el UAC a tiempo, o la app dejó de esperar. */
  | 'tiempo'
  /** No se permite (carpeta de datos de prueba). */
  | 'denegado'
  | 'error';

/** Salidas propias del script elevado (fuera de los rangos de hosts, servicios, purga y pasos). */
export const SALIDA_FINALIZAR = {
  cambio: 51,
  inexistente: 52,
  fallo: 53,
} as const;

/** Detalle con el que `elevar` informa cada salida propia (lo traduce `finalizarProcesoElevado`). */
export const DETALLE_SALIDA_FINALIZAR: Record<number, ResultadoFinalizarElevado> = {
  [SALIDA_FINALIZAR.cambio]: 'cambio',
  [SALIDA_FINALIZAR.inexistente]: 'inexistente',
  [SALIDA_FINALIZAR.fallo]: 'fallo',
};

const SEP = '|';
const PID_MINIMO = 5;
const MAX_PIDS = 64;
const ENTERO = /^\d{1,20}$/;

const pidValido = (pid: number): boolean =>
  Number.isSafeInteger(pid) && pid >= PID_MINIMO && pid <= 0xffffffff;

/** Ruta absoluta de Windows sin caracteres de control (va como literal en un script). */
export function rutaEjecutableValida(ruta: string): boolean {
  return (
    typeof ruta === 'string' &&
    ruta.length > 3 &&
    ruta.length <= 32_000 &&
    path.win32.isAbsolute(ruta) &&
    !ruta.startsWith('\\\\') &&
    // eslint-disable-next-line no-control-regex
    !/[\u0000-\u001f"<>|?*]/.test(ruta) &&
    /\.exe$/i.test(ruta)
  );
}

/**
 * Script SIN elevar que inspecciona los PIDs pedidos. Una línea por proceso que existe:
 * `pid|creado|creadoExacto|privilegio|ruta(base64 UTF-8)`; los que no existen no salen.
 */
export function scriptInspeccionProcesos(pids: readonly number[]): string {
  if (pids.length === 0 || pids.length > MAX_PIDS) throw new Error('Lista de PIDs no válida.');
  for (const p of pids) if (!pidValido(p)) throw new Error(`PID no válido: ${p}`);
  return [
    "$ErrorActionPreference = 'Stop'",
    "$ProgressPreference = 'SilentlyContinue'",
    ...lineasPInvoke('Ip', 'WolfIp', FIRMAS.inspeccion),
    ...lineasDuenoProceso(),
    '$yo = [System.Security.Principal.WindowsIdentity]::GetCurrent().User.Value',
    'function B($t) { if ($t) { [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes([string]$t)) } else { "" } }',
    `foreach ($id in @(${pids.join(', ')})) {`,
    '  try {',
    '    $w = Get-CimInstance Win32_Process -Filter "ProcessId=$id"',
    '    if (-not $w) { continue }',
    "    $c = ''; if ($w.CreationDate) { $c = $w.CreationDate.ToFileTimeUtc() }",
    "    $r = ''; $x = ''",
    '    $h = $Ip::OpenProcess(0x1000, $false, $id)',
    '    if ($h -ne [IntPtr]::Zero) {',
    '      try {',
    '        $sb = [Text.StringBuilder]::new(32768); $n = [int32]32768',
    '        if ($Ip::QueryFullProcessImageNameW($h, 0, $sb, [ref]$n)) { $r = $sb.ToString() }',
    '        $a = [int64]0; $b = [int64]0; $k = [int64]0; $u = [int64]0',
    '        if ($Ip::GetProcessTimes($h, [ref]$a, [ref]$b, [ref]$k, [ref]$u)) { $x = $a }',
    '      } finally { $null = $Ip::CloseHandle($h) }',
    '    }',
    '    $d = Get-DuenoWolf $id',
    "    $p = 'desconocido'",
    "    if ($d) { if ($d.Sid -ne $yo) { $p = 'otroUsuario' } elseif ($d.Elevado) { $p = 'elevado' } else { $p = 'usuario' } }",
    `    [Console]::Out.WriteLine(($id, $c, $x, $p, (B $r)) -join '${SEP}')`,
    '  } catch { }',
    '}',
  ].join('\n');
}

const PRIVILEGIOS: readonly PrivilegioProceso[] = [
  'usuario',
  'elevado',
  'otroUsuario',
  'desconocido',
];

/** Interpreta la salida de `scriptInspeccionProcesos`: solo los PIDs pedidos, una vez cada uno. */
export function interpretarInspeccion(
  salida: string,
  pids: readonly number[],
): Map<number, InfoProceso> {
  const pedidos = new Set(pids);
  const res = new Map<number, InfoProceso>();
  for (const linea of salida.split(/\r?\n/)) {
    // Un aviso de progreso de PowerShell (CLIXML) puede ir pegado delante de la primera línea.
    const c = linea.replace(/^.*>/, '').trim().split(SEP);
    if (c.length !== 5) continue;
    const [pidT, creado, exacto, priv, rutaB64] = c as [string, string, string, string, string];
    if (!/^\d{1,10}$/.test(pidT)) continue;
    const pid = Number(pidT);
    if (!pedidos.has(pid) || res.has(pid)) continue;
    const privilegio = (PRIVILEGIOS as readonly string[]).includes(priv)
      ? (priv as PrivilegioProceso)
      : 'desconocido';
    let ruta: string | null = null;
    if (rutaB64 !== '' && /^[A-Za-z0-9+/]+={0,2}$/.test(rutaB64)) {
      const r = Buffer.from(rutaB64, 'base64').toString('utf8');
      ruta = rutaEjecutableValida(r) ? r : null;
    }
    res.set(pid, {
      pid,
      ruta,
      creado: ENTERO.test(creado) ? creado : null,
      creadoExacto: ENTERO.test(exacto) ? exacto : null,
      privilegio,
    });
  }
  return res;
}

/** Lo que el proceso ELEVADO vuelve a comprobar antes de finalizar. */
export interface ObjetivoFinalizarElevado {
  pid: number;
  /** Ruta completa del ejecutable (de `InfoProceso.ruta`). */
  ruta: string;
  /** Hora de creación exacta (de `InfoProceso.creadoExacto`). */
  creadoExacto: string;
}

/**
 * Script que corre ELEVADO para finalizar UN proceso. Recibe solo el PID (entero), la ruta
 * esperada (literal) y la hora de creación exacta (entero), y no hace nada si algo no cuadra:
 *
 * 1. abre el proceso con `PROCESS_QUERY_LIMITED_INFORMATION`. Mientras ese handle sigue abierto
 *    Windows no puede dar el PID a otro proceso, así que lo que se comprueba es lo que se finaliza;
 * 2. compara la ruta del ejecutable (`QueryFullProcessImageNameW`, sin distinguir mayúsculas) y la
 *    hora de creación (`GetProcessTimes`, exacta) con las esperadas;
 * 3. finaliza con `taskkill /PID <entero> /F` por la ruta absoluta de System32 (sin `/T` ni
 *    `/IM`: nunca por nombre de imagen ni el árbol entero) y cierra el handle.
 *
 * Sin `Add-Type` y sin escribir nada en %TEMP%: las firmas se definen en memoria.
 */
export function scriptFinalizarElevado(o: ObjetivoFinalizarElevado): string {
  if (!pidValido(o.pid)) throw new Error(`PID no válido: ${o.pid}`);
  if (!rutaEjecutableValida(o.ruta)) throw new Error('Ruta del ejecutable no válida.');
  if (!ENTERO.test(o.creadoExacto)) throw new Error('Hora de creación no válida.');
  const pid = String(o.pid);
  return [
    "$ErrorActionPreference = 'Stop'",
    ...lineasPInvoke('Fp', 'WolfFp', FIRMAS.inspeccion),
    `$id = [int]${pid}`,
    `$esperada = ${literalPowerShell(o.ruta)}`,
    `$inicio = [int64]${o.creadoExacto}`,
    '$h = $Fp::OpenProcess(0x1000, $false, $id)',
    `if ($h -eq [IntPtr]::Zero) { exit ${SALIDA_FINALIZAR.inexistente} }`,
    `$c = ${SALIDA_FINALIZAR.cambio}`,
    'try {',
    '  $sb = [Text.StringBuilder]::new(32768); $n = [int32]32768',
    '  $a = [int64]0; $b = [int64]0; $k = [int64]0; $u = [int64]0',
    '  if ($Fp::QueryFullProcessImageNameW($h, 0, $sb, [ref]$n) -and [string]::Equals($sb.ToString(), $esperada, [StringComparison]::OrdinalIgnoreCase) -and $Fp::GetProcessTimes($h, [ref]$a, [ref]$b, [ref]$k, [ref]$u) -and $a -eq $inicio) {',
    `    $null = & ([IO.Path]::Combine([Environment]::SystemDirectory, 'taskkill.exe')) /PID ${pid} /F`,
    `    if ($LASTEXITCODE -eq 0) { $c = 0 } else { $c = ${SALIDA_FINALIZAR.fallo} }`,
    '  }',
    `} catch { $c = ${SALIDA_FINALIZAR.fallo} } finally { $null = $Fp::CloseHandle($h) }`,
    'exit $c',
  ].join('\n');
}
