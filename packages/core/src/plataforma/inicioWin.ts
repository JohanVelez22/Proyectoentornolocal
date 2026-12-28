/**
 * Ayudas PURAS (sin E/S) para el gestor de «Programas de inicio» de Optimizar Windows (Bloque D).
 *
 * Reglas de seguridad grabadas aquí (defensa en profundidad; la E/S real vive en `win.ts`):
 * - SOLO se escribe/borra dentro de `…\Explorer\StartupApproved\{Run,Run32,StartupFolder}`. Nunca se
 *   toca el valor de `Run`/`Run32` ni el `.lnk` de la carpeta Inicio. «Borrar» solo dentro de
 *   StartupApproved (equivale a «habilitado»).
 * - Al aplicar, el servicio solo genera DESHABILITAR (`03` + 11 ceros) o HABILITAR (`02` + 11 ceros).
 *   El escritor acepta además, para RESTAURAR al deshacer, cualquier binario de 12 bytes cuyo primer
 *   byte sea 02/03/06/07 (lo que Windows y el Administrador de tareas usan). Nada arbitrario.
 * - Entradas de seguridad (lista CERRADA): se muestran en solo-lectura y no se pueden deshabilitar.
 * - Nunca se listan RunOnce/RunOnceEx, Winlogon, servicios, tareas programadas, AppInit, IFEO ni
 *   ShellServiceObjects (esas claves no entran en este módulo).
 *
 * Esta pieza cubre solo HKCU (Run, Run32 si aplica, carpeta Inicio del usuario). HKLM y la carpeta
 * común llegan después, con lote elevado y entradas exactas.
 */
import type { AvisoInicio, EntradaInicio, UbicacionInicio } from './tipos';
import { literalPowerShell } from './literalPowerShell';

/** Claves EXACTAS de estado (StartupApproved). Son las únicas que el escritor puede tocar. */
export const CLAVE_ESTADO_INICIO: Record<UbicacionInicio, string> = {
  'hkcu-run': 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\StartupApproved\\Run',
  'hkcu-run32':
    'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\StartupApproved\\Run32',
  'hkcu-carpeta':
    'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\StartupApproved\\StartupFolder',
};

/** Binario de 12 bytes para HABILITAR (02 + 11 ceros) y DESHABILITAR (03 + 11 ceros). */
export const BIN_HABILITAR = '02' + '00'.repeat(11);
export const BIN_DESHABILITAR = '03' + '00'.repeat(11);

/** Primeros bytes aceptables en un binario de StartupApproved (02/06 habilitado, 03/07 deshabilitado). */
const PRIMER_BYTE_VALIDO = new Set(['02', '03', '06', '07']);

/** `true` si es un binario de StartupApproved válido: EXACTAMENTE 12 bytes y primer byte 02/03/06/07. */
export function esBinarioInicioValido(hex: unknown): hex is string {
  if (typeof hex !== 'string' || !/^[0-9a-fA-F]{24}$/.test(hex)) return false;
  return PRIMER_BYTE_VALIDO.has(hex.slice(0, 2).toLowerCase());
}

/** Habilitado = primer byte PAR (02/06). Deshabilitado = impar (03/07). Asume binario ya validado. */
export function estaHabilitadoBin(hex: string): boolean {
  return parseInt(hex.slice(0, 2), 16) % 2 === 0;
}

/** Nombre de valor/`.lnk` aceptable: 1..260, sin caracteres de control (código < 0x20 o 0x7f). */
export function nombreInicioValido(nombre: unknown): nombre is string {
  if (typeof nombre !== 'string' || nombre.length < 1 || nombre.length > 260) return false;
  for (let i = 0; i < nombre.length; i++) {
    const c = nombre.charCodeAt(i);
    if (c < 0x20 || c === 0x7f) return false;
  }
  return true;
}

/** id estable de una entrada. El renderer lo envía; al aplicar se resuelve contra la enumeración viva. */
export function idInicio(ubicacion: UbicacionInicio, nombre: string): string {
  return `${ubicacion}|${nombre}`;
}

// Lista CERRADA de seguridad: estas entradas se muestran en solo-lectura y NUNCA se deshabilitan.
// Ante la duda, mejor marcar de más (QA). Se compara contra el nombre Y el comando, sin distinguir
// mayúsculas.
const SEGURIDAD: readonly RegExp[] = [
  /securityhealth/i, // Windows Security (SecurityHealth / SecurityHealthSystray.exe)
  /windows defender|msascuil|msmpeng|nissrv/i,
  /\bavast/i,
  /\bavg(ui)?\b|avgnt/i,
  /avira|avguard|avirasystray/i,
  /bitdefender|bdagent|bdredline/i,
  /\bnorton\b|ccsvchst|ns\.exe/i,
  /\beset\b|egui\.exe|ekrn/i,
  /kaspersky|\bkav\b|avp\.exe/i,
  /malwarebytes|\bmbam/i,
  /mcafee|mcuicnt|mcagent/i,
  /\bsophos\b/i,
  /trend\s?micro|uiseagnt|pccntmon/i,
  /webroot|wrsa\.exe/i,
  /f-secure|fshoster/i,
  /panda\s?security/i,
  /\bg\s?data\b|gdata/i,
];

// Lista de controladores/utilidades OEM: se MUESTRAN (no se ocultan) con un aviso, porque
// deshabilitarlas puede afectar audio, teclas o panel táctil.
const OEM: readonly RegExp[] = [
  /realtek|rtkaud|ravcpl|rthdvcpl|ravbg/i,
  /synaptics|syntpenh|syntplpr/i,
  /\belan\b|etdctrl|etdmcapi/i,
  /igfxtray|igfxpers|igfxem|intel.*graphics|\bdptf\b/i,
  /startccc|radeonsoftware|atiptaxx|amd.*(ray|settings)/i,
  /\bnwiz\b|nvbackend|nvidia.*(app|container|web|display)/i,
];

function coincide(listas: readonly RegExp[], nombre: string, comando: string): boolean {
  return listas.some((re) => re.test(nombre) || re.test(comando));
}

/** Datos crudos de una ubicación: los comandos (de Run/carpeta) y el estado (de StartupApproved). */
export interface CrudoInicio {
  ubicacion: UbicacionInicio;
  comandos: { nombre: string; comando: string }[];
  estado: { nombre: string; hex: string }[];
}

/**
 * Combina los datos crudos en entradas listas para el renderer: resuelve habilitado/deshabilitado
 * (ausente = habilitado), marca seguridad (solo-lectura) y aviso OEM, y descarta nombres no válidos.
 */
export function construirEntradasInicio(
  crudos: readonly CrudoInicio[],
  necesitaAdmin = false,
): EntradaInicio[] {
  const entradas: EntradaInicio[] = [];
  for (const { ubicacion, comandos, estado } of crudos) {
    const mapaEstado = new Map(estado.map((e) => [e.nombre.toLowerCase(), e.hex] as const));
    for (const { nombre, comando } of comandos) {
      if (!nombreInicioValido(nombre)) continue;
      const hex = mapaEstado.get(nombre.toLowerCase());
      const habilitado = esBinarioInicioValido(hex) ? estaHabilitadoBin(hex) : true;
      const critico = coincide(SEGURIDAD, nombre, comando);
      const aviso: AvisoInicio | null = critico
        ? 'seguridad'
        : coincide(OEM, nombre, comando)
          ? 'oem'
          : null;
      entradas.push({
        id: idInicio(ubicacion, nombre),
        nombre,
        comando,
        ubicacion,
        habilitado,
        necesitaAdmin,
        critico,
        aviso,
      });
    }
  }
  return entradas;
}

/** Una operación de escritura sobre StartupApproved. */
export interface OpInicio {
  ubicacion: UbicacionInicio;
  nombre: string;
  accion: 'fijar' | 'borrar';
  hex?: string;
}

/**
 * Backstop del escritor: valida una operación antes de tocar el registro. Ubicación conocida, nombre
 * válido, y al FIJAR un binario de StartupApproved válido (12 bytes, primer byte 02/03/06/07). «Borrar»
 * solo se permite dentro de StartupApproved (garantizado por la clave de `CLAVE_ESTADO_INICIO`).
 */
export function opInicioValida(op: OpInicio): boolean {
  if (!Object.hasOwn(CLAVE_ESTADO_INICIO, op.ubicacion)) return false; // `in` recorre el prototipo
  if (!nombreInicioValido(op.nombre)) return false;
  if (op.accion === 'borrar') return op.hex === undefined;
  return op.accion === 'fijar' && esBinarioInicioValido(op.hex);
}

/** Clave `Run`/`Run32` donde viven los comandos (solo las de registro; la carpeta va aparte). */
export const CLAVE_COMANDOS_INICIO: Partial<Record<UbicacionInicio, string>> = {
  'hkcu-run': 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run',
  'hkcu-run32': 'HKCU\\Software\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Run',
};

/** Forma cruda que emite la enumeración (una entrada por ubicación), antes de combinar. */
export interface ListadoInicioCrudo {
  'hkcu-run'?: { comandos?: Record<string, string>; estado?: Record<string, string> };
  'hkcu-run32'?: { comandos?: Record<string, string>; estado?: Record<string, string> };
  'hkcu-carpeta'?: { comandos?: Record<string, string>; estado?: Record<string, string> };
}

/**
 * Convierte la salida JSON de la enumeración en `CrudoInicio[]`. Tolerante: ignora lo que no encaje,
 * descarta estados que no sean binario válido y nombres no válidos. Devuelve `[]` si el JSON falla.
 */
export function interpretarListadoInicio(stdout: string): CrudoInicio[] {
  let datos: ListadoInicioCrudo;
  try {
    datos = JSON.parse(stdout) as ListadoInicioCrudo;
  } catch {
    return [];
  }
  const ubicaciones: UbicacionInicio[] = ['hkcu-run', 'hkcu-run32', 'hkcu-carpeta'];
  const salida: CrudoInicio[] = [];
  for (const ubicacion of ubicaciones) {
    const bloque = datos?.[ubicacion];
    if (!bloque || typeof bloque !== 'object') continue;
    const comandos: { nombre: string; comando: string }[] = [];
    for (const [nombre, comando] of Object.entries(bloque.comandos ?? {})) {
      if (nombreInicioValido(nombre))
        comandos.push({ nombre, comando: String(comando).slice(0, 400) });
    }
    const estado: { nombre: string; hex: string }[] = [];
    for (const [nombre, hex] of Object.entries(bloque.estado ?? {})) {
      if (nombreInicioValido(nombre) && esBinarioInicioValido(hex)) estado.push({ nombre, hex });
    }
    if (comandos.length > 0 || estado.length > 0) salida.push({ ubicacion, comandos, estado });
  }
  return salida;
}

// --- Constructores de script PowerShell (puros; la ejecución vive en win.ts) ---
// El nombre del valor SIEMPRE entra como base64 (UTF-16LE), nunca interpolado como texto; la clave
// sale de CLAVE_ESTADO_INICIO (literal validado), nunca de datos; el binario solo se interpola tras
// validarlo (24 hex). Se usa .NET Registry (SetValue/DeleteValue), nunca reg.exe ni DeleteSubKey.

const subrutaInicio = (ubicacion: UbicacionInicio): string =>
  CLAVE_ESTADO_INICIO[ubicacion].replace(/^HKCU\\/, '');
const driveInicio = (clave: string): string => clave.replace(/^HKCU\\/, 'HKCU:\\');
const b64Utf16 = (s: string): string => Buffer.from(s, 'utf16le').toString('base64');
const decodeNombre = (nombre: string): string =>
  `[Text.Encoding]::Unicode.GetString([Convert]::FromBase64String(${literalPowerShell(b64Utf16(nombre))}))`;

/** Script que LEE el binario de StartupApproved de una entrada y lo escribe en hex (o nada). */
export function scriptLeerInicio(ubicacion: UbicacionInicio, nombre: string): string {
  if (!opInicioValida({ ubicacion, nombre, accion: 'borrar' })) {
    throw new Error('Entrada de inicio fuera de la allowlist');
  }
  return [
    "$ErrorActionPreference='Stop'",
    `$k=[Microsoft.Win32.Registry]::CurrentUser.OpenSubKey(${literalPowerShell(subrutaInicio(ubicacion))}, $false)`,
    'if ($null -eq $k) { exit 0 }',
    'try {',
    `  $n=${decodeNombre(nombre)}`,
    '  $v=$k.GetValue($n, $null)',
    "  if ($v -is [byte[]]) { [Console]::Out.Write((-join ($v | ForEach-Object { $_.ToString('x2') }))) }",
    '} finally { $k.Close() }',
  ].join('\n');
}

/** Script que FIJA el binario (habilitar/deshabilitar/restaurar) con .NET SetValue (Binary). */
export function scriptFijarInicio(ubicacion: UbicacionInicio, nombre: string, hex: string): string {
  if (!opInicioValida({ ubicacion, nombre, accion: 'fijar', hex })) {
    throw new Error('Operación de inicio fuera de la allowlist');
  }
  return [
    "$ErrorActionPreference='Stop'",
    `$k=[Microsoft.Win32.Registry]::CurrentUser.CreateSubKey(${literalPowerShell(subrutaInicio(ubicacion))})`,
    'if ($null -eq $k) { exit 1 }',
    'try {',
    `  $n=${decodeNombre(nombre)}`,
    `  $h=${literalPowerShell(hex)}`,
    '  $b=New-Object byte[] 12',
    '  for ($i=0; $i -lt 12; $i++) { $b[$i]=[Convert]::ToByte($h.Substring($i*2,2),16) }',
    '  $k.SetValue($n, $b, [Microsoft.Win32.RegistryValueKind]::Binary)',
    '} finally { $k.Close() }',
  ].join('\n');
}

/** Script que BORRA el valor de StartupApproved con .NET DeleteValue (nunca DeleteSubKey). */
export function scriptBorrarInicio(ubicacion: UbicacionInicio, nombre: string): string {
  if (!opInicioValida({ ubicacion, nombre, accion: 'borrar' })) {
    throw new Error('Entrada de inicio fuera de la allowlist');
  }
  return [
    "$ErrorActionPreference='Stop'",
    `$k=[Microsoft.Win32.Registry]::CurrentUser.OpenSubKey(${literalPowerShell(subrutaInicio(ubicacion))}, $true)`,
    'if ($null -eq $k) { exit 0 }',
    'try {',
    `  $n=${decodeNombre(nombre)}`,
    '  try { $k.DeleteValue($n, $false) } catch {}',
    '} finally { $k.Close() }',
  ].join('\n');
}

/**
 * Script que ENUMERA el inicio de HKCU: lee Run/Run32 como DATOS (sin expandir `%VAR%` ni resolver
 * nada) y la carpeta Inicio del usuario (solo `.lnk`/`.url`, saltando enlaces simbólicos; nunca abre
 * los destinos), cruzándolo con StartupApproved. Emite JSON compacto para `interpretarListadoInicio`.
 * Usa cmdlets (Get-Item/Get-ChildItem) para poder sombrearlos en el arnés de dry-run.
 */
export function scriptListarInicio(): string {
  const run = driveInicio(CLAVE_COMANDOS_INICIO['hkcu-run']!);
  const run32 = driveInicio(CLAVE_COMANDOS_INICIO['hkcu-run32']!);
  const saRun = driveInicio(CLAVE_ESTADO_INICIO['hkcu-run']);
  const saRun32 = driveInicio(CLAVE_ESTADO_INICIO['hkcu-run32']);
  const saCarpeta = driveInicio(CLAVE_ESTADO_INICIO['hkcu-carpeta']);
  return [
    "$ErrorActionPreference='SilentlyContinue'",
    'function Vals($p){ $h=@{}; $k=Get-Item -LiteralPath $p; if($k){ foreach($n in $k.Property){ if($n){ $h[$n]=[string]$k.GetValue($n,$null,[Microsoft.Win32.RegistryValueOptions]::DoNotExpandEnvironmentNames) } } }; return $h }',
    "function Bins($p){ $h=@{}; $k=Get-Item -LiteralPath $p; if($k){ foreach($n in $k.Property){ $v=$k.GetValue($n); if($v -is [byte[]]){ $h[$n]=-join ($v | ForEach-Object { $_.ToString('x2') }) } } }; return $h }",
    "$sf=[Environment]::GetFolderPath('Startup')",
    '$folder=@{}',
    "if(Test-Path -LiteralPath $sf){ Get-ChildItem -LiteralPath $sf -Force | Where-Object { -not $_.PSIsContainer -and (@('.lnk','.url') -contains $_.Extension) -and -not ($_.Attributes -band [IO.FileAttributes]::ReparsePoint) } | ForEach-Object { $folder[$_.Name]=$_.FullName } }",
    `$out=@{ 'hkcu-run'=@{ comandos=(Vals ${literalPowerShell(run)}); estado=(Bins ${literalPowerShell(saRun)}) }; 'hkcu-run32'=@{ comandos=(Vals ${literalPowerShell(run32)}); estado=(Bins ${literalPowerShell(saRun32)}) }; 'hkcu-carpeta'=@{ comandos=$folder; estado=(Bins ${literalPowerShell(saCarpeta)}) } }`,
    '$out | ConvertTo-Json -Depth 5 -Compress',
  ].join('\n');
}
