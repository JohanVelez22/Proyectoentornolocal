/**
 * Ayudas PURAS para escribir DIRECTIVAS en HKLM (Optimizar 1.0.2). HKLM necesita elevar, y `reg.exe`
 * no cabe en el marco de pasos elevados (sus argumentos llevan barras). Por eso aquí se construye un
 * script .NET que corre ELEVADO (una sola UAC, lo lanza `win.ts`), con estas barreras:
 *
 *  1) Solo se tocan claves de una ALLOWLIST cerrada: subárboles de directivas bajo
 *     `HKLM\SOFTWARE\Policies\…` (prefijo), o entradas EXACTAS (clave + nombre) para lo que está
 *     fuera de `\Policies` (p. ej. el arranque rápido). Nunca un prefijo ancho fuera de directivas.
 *  2) El tipo solo puede ser DWORD o cadena; el dato se valida (DWORD decimal corto; cadena sin
 *     comillas ni metacaracteres).
 *  3) Al deshacer se vuelve al valor previo con SetValue, o se BORRA el valor si no existía. Nunca se
 *     borra una subclave (`DeleteSubKey`/`DeleteSubKeyTree`): solo valores.
 *  4) Todo texto entra con `literalPowerShell`; el script no usa `Add-Type`, ni `%TEMP%`, ni shell.
 *
 * Lo que de verdad toca el registro vive en `win.ts`; aquí solo texto, para probarlo sin Windows.
 */
import { literalPowerShell } from './literalPowerShell';
import { SALIDA_COPIA } from './hostsAdmin';
import type { LecturaRegistro, TipoRegistro } from './tipos';

/** Clave de HKLM segura (sin comillas ni metacaracteres); admite espacios y los signos de las rutas. */
export const RUTA_HKLM = /^HKLM\\[A-Za-z0-9 _\\().-]{1,250}$/;
/** Nombre de valor seguro. */
export const NOMBRE_HKLM = /^[A-Za-z0-9 _.-]{1,100}$/;

/**
 * Claves de DIRECTIVAS permitidas: la clave EXACTA (sin subclaves). Las directivas que usamos viven
 * directas en la clave; cualquier nombre de valor bajo ella vale (validado por `NOMBRE_HKLM`), pero
 * NUNCA una subclave (una subclave abarcaría políticas de seguridad que no queremos tocar). Solo bajo
 * `\Policies`: son world-readable, las gestiona la directiva y se revierten por valor. Si algún tweak
 * necesitara de verdad una subclave, se añadiría como su propia clave exacta, nunca por prefijo.
 */
export const CLAVES_POLITICAS = [
  'HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\DataCollection',
  'HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\WindowsAI',
  'HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\WindowsCopilot',
  'HKLM\\SOFTWARE\\Policies\\Microsoft\\Dsh',
] as const;

/**
 * Entradas EXACTAS (clave + nombre). Para lo que está fuera de `\Policies` (arranque rápido) y para
 * `Edge`: su clave de directivas contiene también políticas de SEGURIDAD (SmartScreenEnabled,
 * ExtensionInstallForcelist, DefaultSearchProviderSearchURL…), así que nunca se permite por clave,
 * solo los pocos valores de telemetría/recomendaciones que la lista usa.
 */
export const ENTRADAS_HKLM_EXACTAS = [
  {
    clave: 'HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Power',
    nombre: 'HiberbootEnabled',
  },
  { clave: 'HKLM\\SOFTWARE\\Policies\\Microsoft\\Edge', nombre: 'MetricsReportingEnabled' },
  { clave: 'HKLM\\SOFTWARE\\Policies\\Microsoft\\Edge', nombre: 'PersonalizationReportingEnabled' },
  { clave: 'HKLM\\SOFTWARE\\Policies\\Microsoft\\Edge', nombre: 'ShowRecommendationsEnabled' },
] as const;

/**
 * Entradas que solo se LEEN, nunca se escriben (fuera de la allowlist de escritura a propósito). Hoy
 * el estado de la hibernación: el optimizador lo cambia con `powercfg`, no tocando el registro, pero
 * necesita leerlo (sin elevar) para decidir y para deshacer bien el arranque rápido.
 */
export const LECTURAS_HKLM_EXACTAS = [
  { clave: 'HKLM\\SYSTEM\\CurrentControlSet\\Control\\Power', nombre: 'HibernateEnabled' },
] as const;

/** Máximo de operaciones en un lote (defensa; los tweaks reales son pocos). */
export const MAX_OPS_HKLM = 16;

/**
 * ¿La pareja (clave, nombre) está permitida? Clave de directivas EXACTA (cualquier nombre directo en
 * ella), o entrada exacta (clave + nombre). La comparación es sensible a mayúsculas contra el literal:
 * `hklm\software\…` en minúsculas se rechaza, no se da por buena.
 */
export function rutaHklmPermitida(clave: string, nombre: string): boolean {
  if (!RUTA_HKLM.test(clave) || !NOMBRE_HKLM.test(nombre)) return false;
  if ((CLAVES_POLITICAS as readonly string[]).includes(clave)) return true;
  return ENTRADAS_HKLM_EXACTAS.some((e) => e.clave === clave && e.nombre === nombre);
}

/**
 * ¿La pareja (clave, nombre) se puede LEER? Todo lo escribible es legible, más la lista de
 * solo-lectura. La escritura sigue restringida a `rutaHklmPermitida` (allowlist mínima).
 */
export function rutaHklmLegible(clave: string, nombre: string): boolean {
  if (rutaHklmPermitida(clave, nombre)) return true;
  if (!RUTA_HKLM.test(clave) || !NOMBRE_HKLM.test(nombre)) return false;
  return LECTURAS_HKLM_EXACTAS.some((e) => e.clave === clave && e.nombre === nombre);
}

/** Valida el dato según el tipo (DWORD decimal corto; cadena sin comillas ni metacaracteres). */
export function validarDatoHklm(tipo: TipoRegistro, dato: string): void {
  if (tipo === 'REG_DWORD') {
    if (!/^\d{1,10}$/.test(dato)) throw new Error(`DWORD no válido: ${dato}`);
  } else if (tipo === 'REG_SZ') {
    if (!/^[A-Za-z0-9 _.:\\-]{0,200}$/.test(dato)) throw new Error(`Cadena no válida: ${dato}`);
  } else {
    throw new Error(`Tipo de registro no permitido: ${String(tipo)}`);
  }
}

/** Una operación de registro HKLM: fijar un valor, o borrar SOLO ese valor (nunca la subclave). */
export type OpHklm =
  | { accion: 'fijar'; clave: string; nombre: string; tipo: TipoRegistro; dato: string }
  | { accion: 'borrar'; clave: string; nombre: string };

/** Lanza si la operación no cumple TODAS las barreras (allowlist, tipo, dato). Segunda barrera. */
export function validarOpHklm(op: OpHklm): void {
  if (!rutaHklmPermitida(op.clave, op.nombre)) {
    throw new Error(`Clave/valor HKLM fuera de la allowlist: ${op.clave} :: ${op.nombre}`);
  }
  if (op.accion === 'fijar') validarDatoHklm(op.tipo, op.dato);
}

/** Igual que `validarOpHklm` pero sin lanzar: para filtrar operaciones de deshacer (dato de archivo). */
export function opHklmValida(op: OpHklm): boolean {
  try {
    validarOpHklm(op);
    return true;
  } catch {
    return false;
  }
}

/**
 * Operación para DESHACER un valor: vuelve al previo con SetValue, o lo BORRA si no existía. Nunca
 * toca la subclave. El previo es DATO (del archivo de estado): quien llame debe filtrar con
 * `opHklmValida` antes de usarlo.
 */
export function opRestaurarHklm(clave: string, nombre: string, previo: LecturaRegistro): OpHklm {
  if (previo.ausente) return { accion: 'borrar', clave, nombre };
  return { accion: 'fijar', clave, nombre, tipo: previo.tipo, dato: previo.dato };
}

/** `HKLM\…` → subruta relativa a `LocalMachine` (sin la colmena), para `CreateSubKey`/`OpenSubKey`. */
const subruta = (clave: string): string => clave.slice('HKLM\\'.length);

const lit = literalPowerShell;

/** Tipo del valor → `RegistryValueKind` (solo DWORD y cadena). */
const claseValor = (tipo: TipoRegistro): string => (tipo === 'REG_DWORD' ? 'DWord' : 'String');
/** Dato → literal PowerShell con el tipo correcto ([int] para DWORD; cadena si no). */
const datoPs = (op: Extract<OpHklm, { accion: 'fijar' }>): string =>
  op.tipo === 'REG_DWORD' ? `[int]${lit(op.dato)}` : lit(op.dato);

/**
 * Líneas .NET para aplicar las operaciones (sin cabecera ni `exit`): fijar CREA la subclave si falta y
 * escribe el valor; borrar abre la subclave en escritura y quita SOLO el valor (nunca DeleteSubKey).
 * Se abre SIEMPRE la vista de 64 bits (`OpenBaseKey('LocalMachine','Registry64')`), para que en un host
 * de 32 bits no se redirija a `WOW6432Node`. Valida CADA operación (segunda barrera). La usan el script
 * HKLM suelto y el script elevado UNIFICADO de `pasosElevadosWin` (una sola UAC para pasos + registro).
 * Con `$ErrorActionPreference` en `Stop`, un fallo lanza y corta el script.
 */
export function lineasEscrituraHklm(ops: readonly OpHklm[]): string[] {
  if (ops.length === 0 || ops.length > MAX_OPS_HKLM) {
    throw new Error('Cantidad de operaciones HKLM no válida');
  }
  ops.forEach(validarOpHklm);
  const base = "[Microsoft.Win32.RegistryKey]::OpenBaseKey('LocalMachine', 'Registry64')";
  const lineas: string[] = [];
  for (const op of ops) {
    const sub = lit(subruta(op.clave));
    if (op.accion === 'fijar') {
      lineas.push(
        `$b = ${base}`,
        `try { $k = $b.CreateSubKey(${sub}); try { $k.SetValue(${lit(op.nombre)}, ${datoPs(op)}, [Microsoft.Win32.RegistryValueKind]::${claseValor(op.tipo)}) } finally { $k.Close() } } finally { $b.Close() }`,
      );
    } else {
      // Borrar SOLO el valor; si la subclave no existe, no hay nada que hacer. Nunca DeleteSubKey.
      lineas.push(
        `$b = ${base}`,
        `try { $k = $b.OpenSubKey(${sub}, $true); if ($k) { try { $k.DeleteValue(${lit(op.nombre)}, $false) } finally { $k.Close() } } } finally { $b.Close() }`,
      );
    }
  }
  return lineas;
}

/**
 * Script que corre ELEVADO (lo lanza `win.ts` con una sola UAC), SOLO registro. `limiteUnixMs`: si el
 * permiso se contestó tarde, sale sin tocar nada. Para un lote con pasos exe además de registro, se
 * usa el script unificado de `pasosElevadosWin`, no este.
 */
export function scriptEscrituraHklm(ops: readonly OpHklm[], limiteUnixMs: number | null): string {
  return [
    "$ErrorActionPreference = 'Stop'",
    ...(limiteUnixMs === null
      ? []
      : [
          `if ([DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds() -gt ${Math.floor(limiteUnixMs)}) { exit ${SALIDA_COPIA.vencido} }`,
        ]),
    ...lineasEscrituraHklm(ops),
    'exit 0',
  ].join('\n');
}

/**
 * Script NO elevado para LEER un valor de directiva de HKLM (las claves de la allowlist son
 * world-readable). Abre la vista de 64 bits, igual que el escritor, para no leer un `WOW6432Node`
 * distinto del que se escribe. Imprime `AUSENTE`, o `DWord|<n>` / `String|<texto>`. Valida la pareja
 * (clave, nombre) antes de nada (defensa; además viene de la lista cerrada).
 */
export function scriptLeerHklm(clave: string, nombre: string): string {
  if (!rutaHklmLegible(clave, nombre)) {
    throw new Error(`Clave/valor HKLM fuera de la allowlist de lectura: ${clave} :: ${nombre}`);
  }
  const sub = lit(subruta(clave));
  const n = lit(nombre);
  return [
    "$ErrorActionPreference = 'Stop'",
    'try {',
    `  $b = [Microsoft.Win32.RegistryKey]::OpenBaseKey('LocalMachine', 'Registry64')`,
    `  $k = $b.OpenSubKey(${sub})`,
    `  if (-not $k) { 'AUSENTE' } else {`,
    `    $v = $k.GetValue(${n}, $null)`,
    `    if ($null -eq $v) { 'AUSENTE' } else { '{0}|{1}' -f $k.GetValueKind(${n}), $v }`,
    '    $k.Close()',
    '  }',
    '  $b.Close()',
    `} catch { 'AUSENTE' }`,
  ].join('\n');
}

/** Analiza la salida de `scriptLeerHklm`: `AUSENTE`, `DWord|<n>` o `String|<texto>`. */
export function interpretarLecturaHklm(salida: string): LecturaRegistro {
  const t = salida.trim();
  const dword = t.match(/^DWord\|(\d{1,10})$/);
  if (dword) return { tipo: 'REG_DWORD', dato: dword[1]! };
  const cadena = t.match(/^(?:String|ExpandString)\|([\s\S]*)$/);
  if (cadena) return { tipo: 'REG_SZ', dato: cadena[1]!.trim() };
  return { ausente: true };
}
