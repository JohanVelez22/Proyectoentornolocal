import { literalPowerShell } from './literalPowerShell';
import { SALIDA_COPIA } from './hostsAdmin';

/**
 * Capa Plataforma de «WireGuard asistido» en Windows. WireGuard instala cada túnel como un SERVICIO
 * (`wireguard.exe /installtunnelservice <ruta.conf>`), lo que exige administrador. Aquí se arman los
 * scripts que corren ELEVADOS (un solo UAC), endurecidos tras la revisión de seguridad:
 *  - el `wireguard.exe` NO se recibe de fuera: se construye dentro del script desde
 *    `$env:ProgramFiles\WireGuard\` (carpeta que solo un administrador puede escribir), lo que evita
 *    que se apunte a una carpeta de usuario o se cambie el archivo entre la comprobación y el
 *    lanzamiento (TOCTOU). Además se abre con `FileShare.Read` (candado) durante todo el proceso;
 *  - la FIRMA se comprueba a fondo: estado `Valid`, RDN EXACTOS `CN=WireGuard LLC` y
 *    `O=WireGuard LLC` (no subcadena), y la raíz de la cadena debe estar en `LocalMachine\Root`
 *    (no vale una raíz añadida por malware a `CurrentUser\Root`);
 *  - antes de instalar se comprueba que `HKLM\Software\WireGuard\DangerousScriptExecution` no esté
 *    activado y se RE-LEE el `.conf` para rechazarlo si trae PostUp/PreUp/PostDown/PreDown (por si
 *    se modificó tras validarlo la app);
 *  - todo sin shell (`UseShellExecute = $false`), sin `Add-Type` y sin escribir en `%TEMP%`.
 * La lectura de estado NO se eleva. Todo son constructores de texto puros, para probarlos sin tocar
 * servicios ni red reales.
 */
export const SALIDA_WG = {
  /** No se pudo abrir/bloquear wireguard.exe (no está instalado en Program Files). */
  sinArchivo: 70,
  /** El wireguard.exe no está firmado o la firma no es válida. */
  sinFirma: 73,
  /** La firma no es exactamente de «WireGuard LLC» o su raíz no está en LocalMachine\Root. */
  firmaAjena: 74,
  /** wireguard.exe terminó con error al activar/desactivar el túnel. */
  fallo: 75,
  /** HKLM\Software\WireGuard\DangerousScriptExecution está activado: no se instala. */
  scriptsPeligrosos: 76,
  /** El .conf re-leído trae directivas de comando (se modificó tras validarlo): no se instala. */
  confComandos: 77,
  /** El SHA-256 del MSI no coincide con el pin (se cambió tras el filtro rápido): no se instala. */
  shaDistinto: 78,
} as const;

// Ruta absoluta de unidad, sin metacaracteres, que termina en .conf.
const RUTA_CONF = /^[A-Za-z]:\\[^"<>|?*\r\n\0%`$]{1,240}\.conf$/i;
// Nombre de túnel (= nombre del servicio): letras, números y unos pocos signos; 1..32.
const NOMBRE = /^[A-Za-z0-9_=+.-]{1,32}$/;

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

/**
 * Comprobación a fondo de la firma de `$exe` (ya definido y bloqueado). Sale con su código si no
 * pasa. Líneas con sangría de dos espacios para ir dentro del `try`.
 */
function verificarFirmaEstricta(): string[] {
  return [
    '  $firma = Get-AuthenticodeSignature -FilePath $exe',
    `  if ($firma.Status -ne 'Valid') { exit ${SALIDA_WG.sinFirma} }`,
    '  $cert = $firma.SignerCertificate',
    "  $rdns = $cert.Subject -split ',\\s*'",
    `  if (-not ($rdns -ceq 'CN=WireGuard LLC')) { exit ${SALIDA_WG.firmaAjena} }`,
    `  if (-not ($rdns -ceq 'O=WireGuard LLC')) { exit ${SALIDA_WG.firmaAjena} }`,
    '  $cadena = [Security.Cryptography.X509Certificates.X509Chain]::new()',
    `  if (-not $cadena.Build($cert)) { exit ${SALIDA_WG.firmaAjena} }`,
    '  $raiz = $cadena.ChainElements[$cadena.ChainElements.Count - 1].Certificate',
    '  $enMaquina = Get-ChildItem Cert:\\LocalMachine\\Root | Where-Object { $_.Thumbprint -eq $raiz.Thumbprint }',
    `  if (-not $enMaquina) { exit ${SALIDA_WG.firmaAjena} }`,
  ];
}

/** Define `$exe` desde Program Files (no se recibe de fuera). */
const DEFINIR_EXE = "$exe = [IO.Path]::Combine($env:ProgramFiles, 'WireGuard', 'wireguard.exe')";

/**
 * Script ELEVADO que activa un túnel. Construye el `wireguard.exe` desde Program Files, lo bloquea,
 * comprueba la firma a fondo, verifica que los scripts peligrosos estén desactivados, re-valida el
 * `.conf` (sin directivas de comando) y lanza `wireguard.exe /installtunnelservice "<conf>"`.
 */
export function scriptActivarTunel(conf: string, limiteUnixMs: number | null): string {
  validarRutaConf(conf);
  return [
    ...preambulo(limiteUnixMs),
    `$conf = ${literalPowerShell(conf)}`,
    DEFINIR_EXE,
    '$lock = $null',
    'try {',
    '  $lock = [IO.File]::Open($exe, [IO.FileMode]::Open, [IO.FileAccess]::Read, [IO.FileShare]::Read)',
    `} catch { exit ${SALIDA_WG.sinArchivo} }`,
    'try {',
    ...verificarFirmaEstricta(),
    "  $reg = Get-ItemProperty -Path 'HKLM:\\Software\\WireGuard' -Name 'DangerousScriptExecution' -ErrorAction SilentlyContinue",
    `  if ($reg -and $reg.DangerousScriptExecution -ne 0) { exit ${SALIDA_WG.scriptsPeligrosos} }`,
    '  $texto = [IO.File]::ReadAllText($conf)',
    `  if ($texto -match '(?im)^\\s*(PostUp|PreUp|PostDown|PreDown)\\s*=') { exit ${SALIDA_WG.confComandos} }`,
    '  $i = [Diagnostics.ProcessStartInfo]::new($exe)',
    `  $i.Arguments = '/installtunnelservice "' + $conf + '"'`,
    '  $i.UseShellExecute = $false',
    '  $i.CreateNoWindow = $true',
    '  $p = [Diagnostics.Process]::Start($i)',
    '  $p.WaitForExit()',
    '  if ([int]$p.ExitCode -eq 0) { exit 0 }',
    `  exit ${SALIDA_WG.fallo}`,
    `} catch { exit ${SALIDA_WG.fallo} } finally { if ($lock) { $lock.Dispose() } }`,
  ].join('\n');
}

/**
 * Script ELEVADO que desactiva (quita) un túnel por su nombre. Mismo endurecimiento del exe
 * (Program Files + candado + firma) y luego `wireguard.exe /uninstalltunnelservice <nombre>`.
 */
export function scriptDesactivarTunel(nombre: string, limiteUnixMs: number | null): string {
  validarNombreTunel(nombre);
  return [
    ...preambulo(limiteUnixMs),
    DEFINIR_EXE,
    '$lock = $null',
    'try {',
    '  $lock = [IO.File]::Open($exe, [IO.FileMode]::Open, [IO.FileAccess]::Read, [IO.FileShare]::Read)',
    `} catch { exit ${SALIDA_WG.sinArchivo} }`,
    'try {',
    ...verificarFirmaEstricta(),
    '  $i = [Diagnostics.ProcessStartInfo]::new($exe)',
    `  $i.Arguments = '/uninstalltunnelservice ' + ${literalPowerShell(nombre)}`,
    '  $i.UseShellExecute = $false',
    '  $i.CreateNoWindow = $true',
    '  $p = [Diagnostics.Process]::Start($i)',
    '  $p.WaitForExit()',
    '  if ([int]$p.ExitCode -eq 0) { exit 0 }',
    `  exit ${SALIDA_WG.fallo}`,
    `} catch { exit ${SALIDA_WG.fallo} } finally { if ($lock) { $lock.Dispose() } }`,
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
 * Script NO elevado que comprueba a fondo la firma Authenticode de un INSTALADOR descargado (estado
 * Valid, RDN exactos de «WireGuard LLC» y raíz en LocalMachine\Root). Imprime `valida` o `invalida`.
 * Defensa adicional al SHA-256 del catálogo antes de instalar.
 */
export function scriptVerificarFirmaInstalador(ruta: string): string {
  if (typeof ruta !== 'string' || ruta.includes('..') || !/^[A-Za-z]:\\/.test(ruta)) {
    throw new Error('Ruta del instalador no válida');
  }
  return [
    `$exe = ${literalPowerShell(ruta)}`,
    '$firma = Get-AuthenticodeSignature -FilePath $exe',
    "$res = 'invalida'",
    "if ($firma.Status -eq 'Valid') {",
    '  $cert = $firma.SignerCertificate',
    "  $rdns = $cert.Subject -split ',\\s*'",
    '  $cadena = [Security.Cryptography.X509Certificates.X509Chain]::new()',
    '  $ok = $cadena.Build($cert)',
    '  $raiz = $cadena.ChainElements[$cadena.ChainElements.Count - 1].Certificate',
    '  $enMaquina = Get-ChildItem Cert:\\LocalMachine\\Root | Where-Object { $_.Thumbprint -eq $raiz.Thumbprint }',
    "  if ($ok -and ($rdns -ceq 'CN=WireGuard LLC') -and ($rdns -ceq 'O=WireGuard LLC') -and $enMaquina) { $res = 'valida' }",
    '}',
    '$res',
  ].join('\n');
}

// Ruta absoluta de unidad, sin metacaracteres, que termina en .msi / .log.
const RUTA_MSI = /^[A-Za-z]:\\[^"<>|?*\r\n\0%`$]{1,240}\.msi$/i;
const RUTA_LOG = /^[A-Za-z]:\\[^"<>|?*\r\n\0%`$]{1,240}\.log$/i;
const HUELLA_HEX = /^[0-9a-f]{64}$/;

export function validarInstaladorWg(ruta: string, sha256: string, log: string): void {
  if (typeof ruta !== 'string' || !RUTA_MSI.test(ruta) || ruta.includes('..')) {
    throw new Error('Ruta del MSI de WireGuard no válida');
  }
  if (typeof sha256 !== 'string' || !HUELLA_HEX.test(sha256)) {
    throw new Error('Huella del MSI de WireGuard no válida');
  }
  if (typeof log !== 'string' || !RUTA_LOG.test(log) || log.includes('..')) {
    throw new Error('Ruta del registro de instalación no válida');
  }
}

/**
 * Script ELEVADO que instala el MSI de WireGuard ya descargado. Repite las DOS barreras con el
 * archivo BLOQUEADO contra escritura (`FileShare.Read`), por si alguien lo cambió entre el filtro
 * rápido sin elevar y este punto (TOCTOU): la firma a fondo de «WireGuard LLC» y el SHA-256 contra
 * el pin (que llega como literal desde el núcleo, nunca del renderer). Solo entonces lanza
 * `msiexec.exe` desde System32 (ruta absoluta, argumentos como lista, sin shell), en silencio, sin
 * reiniciar y con registro detallado en la carpeta de datos. Suelta el candado en `finally`.
 */
export function scriptInstalarWireguard(
  ruta: string,
  sha256: string,
  log: string,
  limiteUnixMs: number | null,
): string {
  validarInstaladorWg(ruta, sha256, log);
  return [
    ...preambulo(limiteUnixMs),
    `$exe = ${literalPowerShell(ruta)}`,
    `$esperada = ${literalPowerShell(sha256)}`,
    `$log = ${literalPowerShell(log)}`,
    '$lock = $null',
    'try {',
    '  $lock = [IO.File]::Open($exe, [IO.FileMode]::Open, [IO.FileAccess]::Read, [IO.FileShare]::Read)',
    `} catch { exit ${SALIDA_WG.sinArchivo} }`,
    'try {',
    ...verificarFirmaEstricta(),
    '  $sha = [Security.Cryptography.SHA256]::Create()',
    "  $h = -join ($sha.ComputeHash($lock) | ForEach-Object { $_.ToString('x2') })",
    `  if ($h -ne $esperada) { exit ${SALIDA_WG.shaDistinto} }`,
    "  $i = [Diagnostics.ProcessStartInfo]::new([IO.Path]::Combine([Environment]::SystemDirectory, 'msiexec.exe'))",
    // Windows PowerShell 5.1 (donde corre lo elevado) NO tiene `ArgumentList`: se usa `Arguments`
    // con cada parte entre comillas. `$exe` y `$log` son rutas ya validadas de la carpeta de datos,
    // sin comillas ni metacaracteres (ver `validarInstaladorWg`), así que no se pueden inyectar.
    "  $i.Arguments = '/i \"' + $exe + '\" /qn /norestart /l*v \"' + $log + '\"'",
    '  $i.UseShellExecute = $false',
    '  $i.CreateNoWindow = $true',
    '  $p = [Diagnostics.Process]::Start($i)',
    '  $p.WaitForExit()',
    '  $c = [int]$p.ExitCode',
    // 3010: instalado, pide reiniciar (no se reinicia nada desde aquí).
    '  if ($c -eq 0 -or $c -eq 3010) { exit 0 }',
    `  exit ${SALIDA_WG.fallo}`,
    `} catch { exit ${SALIDA_WG.fallo} } finally { if ($lock) { $lock.Dispose() } }`,
  ].join('\n');
}

/** Interpreta la salida de `scriptEstadoTunel` en un estado simple para la UI. */
export function interpretarEstadoTunel(salida: string): 'activo' | 'inactivo' | 'ausente' {
  const s = salida.trim().toLowerCase();
  if (s === 'running') return 'activo';
  if (s === 'ausente' || s === '') return 'ausente';
  return 'inactivo';
}
