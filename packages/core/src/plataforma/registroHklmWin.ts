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
 * Subárboles de DIRECTIVAS permitidos (prefijo). Solo bajo `\Policies`: son world-readable, los
 * gestiona la directiva y se revierten por valor. Añadir aquí una clave es ampliar lo que la
 * herramienta puede tocar: hazlo con cuidado y nunca fuera de `\Policies`.
 */
export const PREFIJOS_HKLM = [
  'HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\DataCollection',
  'HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\WindowsAI',
  'HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\WindowsCopilot',
  'HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\Windows Search',
  'HKLM\\SOFTWARE\\Policies\\Microsoft\\Dsh',
  'HKLM\\SOFTWARE\\Policies\\Microsoft\\Edge',
] as const;

/**
 * Entradas EXACTAS fuera de `\Policies` (clave + nombre). Nunca un prefijo aquí: fuera de directivas
 * un prefijo abarcaría demasiado (p. ej. todo `…\Power` o `SYSTEM\CurrentControlSet`).
 */
export const ENTRADAS_HKLM_EXACTAS = [
  {
    clave: 'HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Power',
    nombre: 'HiberbootEnabled',
  },
] as const;

/** Máximo de operaciones en un lote (defensa; los tweaks reales son pocos). */
export const MAX_OPS_HKLM = 16;

/** ¿La pareja (clave, nombre) está permitida? Prefijo de directivas, o entrada exacta fuera de él. */
export function rutaHklmPermitida(clave: string, nombre: string): boolean {
  if (!RUTA_HKLM.test(clave) || !NOMBRE_HKLM.test(nombre)) return false;
  const bajoPrefijo = PREFIJOS_HKLM.some((p) => clave === p || clave.startsWith(`${p}\\`));
  if (bajoPrefijo) return true;
  return ENTRADAS_HKLM_EXACTAS.some((e) => e.clave === clave && e.nombre === nombre);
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

/** `HKLM\…` → nombre completo para la API estática (`HKEY_LOCAL_MACHINE\…`). */
const nombreCompleto = (clave: string): string =>
  `HKEY_LOCAL_MACHINE\\${clave.slice('HKLM\\'.length)}`;
/** `HKLM\…` → subruta relativa a `LocalMachine` (sin la colmena), para `OpenSubKey`. */
const subruta = (clave: string): string => clave.slice('HKLM\\'.length);

const lit = literalPowerShell;

/**
 * Líneas .NET para aplicar las operaciones (sin cabecera ni `exit`): SetValue crea la subclave si
 * falta; borrar abre la subclave en escritura y quita SOLO el valor (nunca DeleteSubKey). Valida CADA
 * operación (segunda barrera). Se usa tanto en el script HKLM suelto como dentro del script elevado
 * UNIFICADO de `pasosElevadosWin` (una sola UAC para pasos + registro). Con `$ErrorActionPreference`
 * en `Stop`, un fallo lanza y corta el script.
 */
export function lineasEscrituraHklm(ops: readonly OpHklm[]): string[] {
  if (ops.length === 0 || ops.length > MAX_OPS_HKLM) {
    throw new Error('Cantidad de operaciones HKLM no válida');
  }
  ops.forEach(validarOpHklm);
  const lineas: string[] = [];
  for (const op of ops) {
    if (op.accion === 'fijar') {
      const clave = lit(nombreCompleto(op.clave));
      const nombre = lit(op.nombre);
      if (op.tipo === 'REG_DWORD') {
        lineas.push(
          `[Microsoft.Win32.Registry]::SetValue(${clave}, ${nombre}, [int]${lit(op.dato)}, [Microsoft.Win32.RegistryValueKind]::DWord)`,
        );
      } else {
        lineas.push(
          `[Microsoft.Win32.Registry]::SetValue(${clave}, ${nombre}, ${lit(op.dato)}, [Microsoft.Win32.RegistryValueKind]::String)`,
        );
      }
    } else {
      // Borrar SOLO el valor; si la subclave no existe, no hay nada que hacer. Nunca DeleteSubKey.
      lineas.push(
        `$k = [Microsoft.Win32.Registry]::LocalMachine.OpenSubKey(${lit(subruta(op.clave))}, $true)`,
        `if ($k) { try { $k.DeleteValue(${lit(op.nombre)}, $false) } finally { $k.Close() } }`,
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
