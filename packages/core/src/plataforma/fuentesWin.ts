import path from 'node:path';
import { ErrorWolf } from '../errores';
import { literalPowerShell } from './literalPowerShell';
import { codificarPowerShell } from './pathUsuarioWin';
import { esRutaDeUnidad, rutaSistema32 } from './raizSistema';

/**
 * Fuentes POR USUARIO en Windows (G1d), sin administrador: archivos en
 * `%LOCALAPPDATA%\Microsoft\Windows\Fonts` y un valor por archivo en
 * `HKCU\Software\Microsoft\Windows NT\CurrentVersion\Fonts`. La lectura usa `reg.exe` del sistema
 * (solo `query`); instalar y quitar usan el PowerShell del sistema con un script FIJO: los únicos
 * datos que le llegan son rutas y nombres que este módulo ya validó, escritos como literales.
 * Nunca se toca HKLM ni la carpeta de fuentes del sistema.
 */

export const CLAVE_FUENTES_HKCU = 'HKCU\\Software\\Microsoft\\Windows NT\\CurrentVersion\\Fonts';
export const CLAVE_FUENTES_HKCU_PS =
  'HKCU:\\Software\\Microsoft\\Windows NT\\CurrentVersion\\Fonts';

export interface FuenteRegistrada {
  /** Nombre del valor del registro («HackNerdFont-Regular (TrueType)»). */
  nombre: string;
  /** Ruta del archivo que apunta ese valor. */
  archivo: string;
}

export type EjecutarSalida = (archivo: string, args: string[], plazoMs: number) => Promise<string>;

/** Carpeta de fuentes del usuario, o null si no hay `LOCALAPPDATA` con unidad. */
export function carpetaFuentesUsuario(entorno: NodeJS.ProcessEnv): string | null {
  const local = entorno.LOCALAPPDATA;
  return local && esRutaDeUnidad(local)
    ? path.win32.join(local, 'Microsoft', 'Windows', 'Fonts')
    : null;
}

/** Valores de una consulta `reg query` («Nombre  REG_SZ  ruta»). */
export function valoresDeFuentes(salida: string): FuenteRegistrada[] {
  const r: FuenteRegistrada[] = [];
  for (const linea of salida.split(/\r?\n/)) {
    const m = /^\s+(.+?)\s{2,}REG_(?:EXPAND_)?SZ\s+(.*)$/.exec(linea);
    if (m) r.push({ nombre: m[1]!.trim(), archivo: m[2]!.trim() });
  }
  return r;
}

/** ¿`ruta` está dentro de `carpeta` (sin `..`, sin otra unidad)? */
export function dentroDeCarpeta(carpeta: string, ruta: string): boolean {
  if (!esRutaDeUnidad(carpeta) || !esRutaDeUnidad(ruta)) return false;
  const rel = path.win32.relative(carpeta, ruta);
  return rel !== '' && !rel.startsWith('..') && !path.win32.isAbsolute(rel);
}

/** Fuentes que el usuario tiene instaladas (HKCU) con el archivo en su carpeta de fuentes. */
export async function fuentesDelUsuario(
  entorno: NodeJS.ProcessEnv,
  ejecutar: EjecutarSalida,
): Promise<FuenteRegistrada[]> {
  const carpeta = carpetaFuentesUsuario(entorno);
  if (!carpeta) return [];
  const salida = await ejecutar(
    rutaSistema32(entorno, 'reg.exe'),
    ['query', CLAVE_FUENTES_HKCU],
    8000,
  ).catch(() => '');
  return valoresDeFuentes(salida).filter((f) => dentroDeCarpeta(carpeta, f.archivo));
}

const NOMBRE_ARCHIVO = /^[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.(ttf|otf)$/;

/** Script que copia las fuentes a la carpeta del usuario, las registra en HKCU y avisa a Windows. */
export function scriptInstalarFuentes(carpeta: string, origenes: readonly string[]): string {
  for (const o of origenes) {
    if (!esRutaDeUnidad(o) || !NOMBRE_ARCHIVO.test(path.win32.basename(o))) {
      throw new ErrorWolf('herramientas.fuente_fallo', 'No se puede instalar la fuente.');
    }
  }
  const lista = origenes.map((o) => literalPowerShell(o)).join(', ');
  return [
    "$ErrorActionPreference = 'Stop'",
    `$dir = ${literalPowerShell(carpeta)}`,
    'New-Item -ItemType Directory -Force -Path $dir | Out-Null',
    `$clave = ${literalPowerShell(CLAVE_FUENTES_HKCU_PS)}`,
    'Add-Type -Namespace WolfCore -Name Fuentes -MemberDefinition \'[DllImport("gdi32.dll", CharSet=CharSet.Unicode)] public static extern int AddFontResource(string f); [DllImport("user32.dll")] public static extern IntPtr SendMessageTimeout(IntPtr h, uint m, UIntPtr w, IntPtr l, uint f, uint t, out UIntPtr r);\'',
    `foreach ($origen in @(${lista})) {`,
    '  $nombre = [System.IO.Path]::GetFileName($origen)',
    '  $destino = Join-Path $dir $nombre',
    '  Copy-Item -LiteralPath $origen -Destination $destino -Force',
    "  New-ItemProperty -LiteralPath $clave -Name ([System.IO.Path]::GetFileNameWithoutExtension($nombre) + ' (TrueType)') -Value $destino -PropertyType String -Force | Out-Null",
    '  [void][WolfCore.Fuentes]::AddFontResource($destino)',
    '}',
    '$r = [UIntPtr]::Zero',
    '[void][WolfCore.Fuentes]::SendMessageTimeout([IntPtr]0xffff, 0x1d, [UIntPtr]::Zero, [IntPtr]::Zero, 2, 1000, [ref]$r)',
  ].join('\n');
}

/** Script que quita estas fuentes del usuario (valor de HKCU y archivo) y avisa a Windows. */
export function scriptQuitarFuentes(carpeta: string, fuentes: readonly FuenteRegistrada[]): string {
  for (const f of fuentes) {
    if (
      !dentroDeCarpeta(carpeta, f.archivo) ||
      !NOMBRE_ARCHIVO.test(path.win32.basename(f.archivo))
    ) {
      throw new ErrorWolf('herramientas.fuente_fallo', 'No se puede quitar la fuente.');
    }
  }
  const filas = fuentes
    .map((f) => `@(${literalPowerShell(f.nombre)}, ${literalPowerShell(f.archivo)})`)
    .join(', ');
  return [
    "$ErrorActionPreference = 'Stop'",
    `$clave = ${literalPowerShell(CLAVE_FUENTES_HKCU_PS)}`,
    'Add-Type -Namespace WolfCore -Name Fuentes -MemberDefinition \'[DllImport("gdi32.dll", CharSet=CharSet.Unicode)] public static extern int RemoveFontResource(string f); [DllImport("user32.dll")] public static extern IntPtr SendMessageTimeout(IntPtr h, uint m, UIntPtr w, IntPtr l, uint f, uint t, out UIntPtr r);\'',
    `foreach ($fila in @(${filas})) {`,
    '  Remove-ItemProperty -LiteralPath $clave -Name $fila[0] -ErrorAction SilentlyContinue',
    '  [void][WolfCore.Fuentes]::RemoveFontResource($fila[1])',
    '  Remove-Item -LiteralPath $fila[1] -Force -ErrorAction SilentlyContinue',
    '}',
    '$r = [UIntPtr]::Zero',
    '[void][WolfCore.Fuentes]::SendMessageTimeout([IntPtr]0xffff, 0x1d, [UIntPtr]::Zero, [IntPtr]::Zero, 2, 1000, [ref]$r)',
  ].join('\n');
}

export const argumentosPowerShell = codificarPowerShell;
