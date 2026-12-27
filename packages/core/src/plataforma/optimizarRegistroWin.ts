/**
 * Ayudas PURAS (sin E/S) para «Optimizar Windows»: validan rutas/valores y analizan la salida de
 * `reg.exe query`, `powercfg /list` y `Get-Service`. Todo lo que de verdad toca el sistema vive en
 * `win.ts`; aquí solo texto, para poder probarlo sin Windows.
 */
import type { InicioServicio, LecturaRegistro, LecturaServicio, TipoRegistro } from './tipos';

/** Clave de HKCU segura (sin comillas ni metacaracteres de shell). */
export const RUTA_REG = /^HKCU\\[A-Za-z0-9 _\\().-]{1,200}$/;
/** Nombre de valor seguro. */
export const NOMBRE_REG = /^[A-Za-z0-9 _.-]{1,100}$/;

/** Lanza si la ruta/nombre no son seguros (defensa en profundidad; además vienen de la lista cerrada). */
export function validarRutaReg(ruta: string, nombre: string): void {
  if (!RUTA_REG.test(ruta)) throw new Error(`Ruta de registro no válida: ${ruta}`);
  if (!NOMBRE_REG.test(nombre)) throw new Error(`Nombre de valor no válido: ${nombre}`);
}

/** Valida el dato según el tipo (DWORD decimal corto; SZ sin comillas ni metacaracteres). */
export function validarDatoReg(tipo: TipoRegistro, dato: string): void {
  if (tipo === 'REG_DWORD') {
    if (!/^\d{1,10}$/.test(dato)) throw new Error(`DWORD no válido: ${dato}`);
  } else if (!/^[A-Za-z0-9 _.:\\-]{0,200}$/.test(dato)) {
    throw new Error(`Cadena de registro no válida: ${dato}`);
  }
}

/** Analiza la salida de `reg query <ruta> /v <nombre>` buscando ese valor. */
export function analizarRegQuery(salida: string, nombre: string): LecturaRegistro {
  for (const linea of salida.split(/\r?\n/)) {
    const m = linea.match(/^\s+(.+?)\s{2,}(REG_[A-Z_]+)\s{2,}(.*?)\s*$/);
    if (!m || m[1] !== nombre) continue;
    const tipo = m[2];
    const bruto = m[3] ?? '';
    if (tipo === 'REG_DWORD') {
      const n = bruto.startsWith('0x') ? parseInt(bruto, 16) : parseInt(bruto, 10);
      if (!Number.isFinite(n)) return { ausente: true };
      return { tipo: 'REG_DWORD', dato: String(n) };
    }
    if (tipo === 'REG_SZ' || tipo === 'REG_EXPAND_SZ') return { tipo: 'REG_SZ', dato: bruto };
    return { ausente: true };
  }
  return { ausente: true };
}

/**
 * Analiza `powercfg /list` (o su equivalente localizado). Devuelve los GUID y el activo (la línea que
 * termina en `*`). Es independiente del idioma: se fija en el GUID y en el `*`.
 */
export function analizarPlanesEnergia(salida: string): { activo: string; guids: string[] } {
  const guids: string[] = [];
  let activo = '';
  const reGuid = /([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})/;
  for (const linea of salida.split(/\r?\n/)) {
    const m = linea.match(reGuid);
    if (!m) continue;
    const guid = (m[1] ?? '').toLowerCase();
    guids.push(guid);
    if (linea.trim().endsWith('*')) activo = guid;
  }
  return { activo, guids };
}

/** Mapea el `StartType` de `Get-Service` a nuestro inicio de servicio. */
export function startTypeAInicio(startType: string): LecturaServicio {
  switch (startType.trim()) {
    case 'Automatic':
      return 'Automatico';
    case 'AutomaticDelayedStart':
    case 'AutomaticDelayed':
      return 'AutomaticoRetrasado';
    case 'Manual':
      return 'Manual';
    case 'Disabled':
      return 'Deshabilitado';
    default:
      return 'ausente';
  }
}

/** Analiza la salida `Nombre|StartType` (una línea por servicio presente). */
export function analizarServicios(
  salida: string,
  pedidos: readonly string[],
): Record<string, LecturaServicio> {
  const r: Record<string, LecturaServicio> = {};
  for (const n of pedidos) r[n] = 'ausente';
  for (const linea of salida.split(/\r?\n/)) {
    const i = linea.indexOf('|');
    if (i < 0) continue;
    const nombre = linea.slice(0, i).trim();
    const tipo = linea.slice(i + 1).trim();
    if (pedidos.includes(nombre)) r[nombre] = startTypeAInicio(tipo);
  }
  return r;
}

/**
 * Script (NO elevado) para reiniciar el Explorador y que los cambios de HKCU se vean. Mata SOLO el
 * shell (barra de tareas) de ESTA sesión, por PID (regla del proyecto: nunca por nombre): de los
 * `explorer` de la sesión con ventana principal, el más antiguo es el shell; las ventanas de carpeta
 * son posteriores. Nunca `Stop-Process -Name` ni `taskkill /IM`, que tumbarían otros `explorer` de la
 * sesión o de otras sesiones. Reinicia con ruta absoluta de System32.
 */
export function scriptReiniciarExplorador(): string {
  return [
    "$ErrorActionPreference = 'SilentlyContinue'",
    '$sid = (Get-Process -Id $PID).SessionId',
    '$shell = Get-Process explorer | Where-Object { $_.SessionId -eq $sid -and $_.MainWindowHandle -ne 0 } | Sort-Object StartTime | Select-Object -First 1',
    'if ($shell) { Stop-Process -Id $shell.Id -Force }',
    // Windows suele recrear el shell solo (AutoRestartShell=1). Tras una pausa, si NO ha vuelto la
    // barra de tareas (un explorer de la sesión con ventana principal), lo arrancamos con ruta
    // absoluta. Comprobar la barra —y no «cualquier explorer»— evita no reiniciar si quedan ventanas
    // de carpeta abiertas.
    'Start-Sleep -Milliseconds 1200',
    "if (-not (Get-Process explorer | Where-Object { $_.SessionId -eq $sid -and $_.MainWindowHandle -ne 0 })) { Start-Process (Join-Path $env:SystemRoot 'explorer.exe') }",
  ].join('\n');
}

/** Exporta el tipo para quien lo necesite. */
export type { InicioServicio };
