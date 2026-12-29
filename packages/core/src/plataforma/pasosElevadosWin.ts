import { literalPowerShell } from './literalPowerShell';
import { SALIDA_COPIA } from './hostsAdmin';
import { lineasEscrituraHklm, MAX_OPS_HKLM, type OpHklm } from './registroHklmWin';
import type { ResultadoEscritura } from './tipos';

/**
 * Pasos elevados de la guía de WSL, de Windows Sandbox y del cambio de edición de Windows (G3s). Un paso es un
 * archivo de una lista CERRADA de `System32` con argumentos fijos: nunca viene texto de la
 * ventana ni de un archivo. El script elevado (un solo UAC) los corre en orden, cada uno con su
 * ruta tomada de `[Environment]::SystemDirectory` (la API, no el PATH ni una variable), sin shell
 * (`UseShellExecute = $false`), sin `Add-Type` y sin escribir en `%TEMP%`. Si un paso falla, se
 * detiene y sale con `60 + índice`: así quien lo lanzó sabe qué se hizo y qué no.
 */
export const PROGRAMAS_ELEVADOS = [
  'wsl.exe',
  'sc.exe',
  'net.exe',
  'changepk.exe',
  'powercfg.exe',
  'dism.exe',
  // Optimizar 1.0.2: solo para el marcado de último acceso NTFS (ver COMANDOS_ELEVADOS).
  'fsutil.exe',
] as const;
export type ProgramaElevado = (typeof PROGRAMAS_ELEVADOS)[number];

// Nombres sueltos de la lista cerrada, para que las herramientas (fuera de `plataforma/`) armen
// pasos sin escribir ellas mismas un «.exe» (el guardián de la capa Plataforma vigila esos literales).
export const EXE_SERVICIOS = 'sc.exe' satisfies ProgramaElevado;
export const EXE_ENERGIA = 'powercfg.exe' satisfies ProgramaElevado;
export const EXE_FSUTIL = 'fsutil.exe' satisfies ProgramaElevado;

export interface PasoElevado {
  archivo: ProgramaElevado;
  args: string[];
  /** Códigos de salida que cuentan como bien (por omisión, solo 0). */
  ok?: readonly number[];
}

/** Salida del script elevado cuando falla el paso 0; el paso n sale con `BASE + n`. */
export const BASE_SALIDA_PASO = 60;
export const MAX_PASOS_ELEVADOS = 16;

// `:` solo para las opciones de DISM (`/FeatureName:…`); los argumentos son siempre constantes.
const ARGUMENTO = /^[A-Za-z0-9._=/:-]{1,64}$/;

/** GUID de plan de energía, para la forma `powercfg /setactive <GUID>` (segunda barrera). */
const GUID_PASO = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

/**
 * Segunda barrera: los programas cuya SECUENCIA de argumentos es cerrada deben coincidir
 * EXACTAMENTE con una de las formas permitidas (además de pasar `ARGUMENTO` uno a uno). Los demás
 * programas de la lista conservan solo la validación genérica. Así `fsutil` nunca hace más que
 * cambiar el marcado de último acceso NTFS, y `powercfg` solo activa un plan o la hibernación;
 * cualquier otro subcomando (p. ej. `fsutil file`, `fsutil volume`, `powercfg /x`) se rechaza.
 */
const COMANDOS_ELEVADOS: Partial<Record<ProgramaElevado, (args: readonly string[]) => boolean>> = {
  'fsutil.exe': (a) =>
    a.length === 4 &&
    a[0] === 'behavior' &&
    a[1] === 'set' &&
    a[2] === 'disablelastaccess' &&
    (a[3] === '0' || a[3] === '1' || a[3] === '2' || a[3] === '3'),
  'powercfg.exe': (a) =>
    (a.length === 2 && a[0] === '/setactive' && GUID_PASO.test(a[1] ?? '')) ||
    (a.length === 2 && a[0] === '/hibernate' && (a[1] === 'on' || a[1] === 'off')),
};

export function validarPaso(p: PasoElevado): void {
  if (!(PROGRAMAS_ELEVADOS as readonly string[]).includes(p.archivo)) {
    throw new Error(`Programa elevado no permitido: ${String(p.archivo)}`);
  }
  for (const a of p.args) {
    if (typeof a !== 'string' || !ARGUMENTO.test(a)) {
      throw new Error(`Argumento elevado no permitido: ${JSON.stringify(a)}`);
    }
  }
  const comando = COMANDOS_ELEVADOS[p.archivo];
  if (comando && !comando(p.args)) {
    throw new Error(`Secuencia no permitida para ${p.archivo}: ${p.args.join(' ')}`);
  }
  for (const c of p.ok ?? []) {
    if (!Number.isInteger(c) || c < 0 || c > 65535) throw new Error(`Código no válido: ${c}`);
  }
}

export const comandoDePaso = (p: PasoElevado): string => [p.archivo, ...p.args].join(' ');

/**
 * Script que corre ELEVADO (un solo UAC). Corre primero los pasos exe (cada uno sale con `60 + índice`
 * si falla) y luego, si las hay, las escrituras de registro HKLM (`regops`), para que un lote que
 * mezcle servicios/energía con directivas de HKLM —o la hibernación con su `HiberbootEnabled`— use UNA
 * sola elevación. Las escrituras de registro van después de los pasos y, con `$ErrorActionPreference`
 * en `Stop`, un fallo corta el script (código distinto de 0; el lanzador lo da por error).
 * `limiteUnixMs`: si el permiso se contestó después, no hace nada.
 */
export function scriptPasos(
  pasos: readonly PasoElevado[],
  limiteUnixMs: number | null,
  regops: readonly OpHklm[] = [],
): string {
  if (
    pasos.length + regops.length === 0 ||
    pasos.length > MAX_PASOS_ELEVADOS ||
    regops.length > MAX_OPS_HKLM
  ) {
    throw new Error('Cantidad de pasos elevados no válida');
  }
  pasos.forEach(validarPaso);
  const lineasRegistro = regops.length > 0 ? lineasEscrituraHklm(regops) : [];
  return [
    "$ErrorActionPreference = 'Stop'",
    ...(limiteUnixMs === null
      ? []
      : [
          `if ([DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds() -gt ${Math.floor(limiteUnixMs)}) { exit ${SALIDA_COPIA.vencido} }`,
        ]),
    // Solo .NET: el archivo sale de la carpeta del sistema que da la API, se espera su final y
    // se compara su código con los aceptados. Una excepción (no se pudo lanzar) cuenta como fallo.
    ...(pasos.length > 0
      ? [
          'function Invoke-PasoWolf([string]$f, [string]$a, [int[]]$ok) {',
          '  try {',
          '    $i = [Diagnostics.ProcessStartInfo]::new([IO.Path]::Combine([Environment]::SystemDirectory, $f))',
          '    $i.Arguments = $a',
          '    $i.UseShellExecute = $false',
          '    $i.CreateNoWindow = $true',
          '    $p = [Diagnostics.Process]::Start($i)',
          '    $p.WaitForExit()',
          '    return ($ok -contains [int]$p.ExitCode)',
          '  } catch { return $false }',
          '}',
          ...pasos.map(
            (p, i) =>
              `if (-not (Invoke-PasoWolf ${literalPowerShell(p.archivo)} ${literalPowerShell(p.args.join(' '))} @(${(p.ok ?? [0]).join(', ')}))) { exit ${BASE_SALIDA_PASO + i} }`,
          ),
        ]
      : []),
    ...lineasRegistro,
    'exit 0',
  ].join('\n');
}

export type ResultadoPaso = 'ok' | 'fallo' | 'no-ejecutado' | 'desconocido';

export interface RegistroPaso {
  comando: string;
  resultado: ResultadoPaso;
}

export type EstadoPasos =
  | { tipo: 'ok' }
  | { tipo: 'fallo'; indice: number }
  /** El permiso se canceló o venció antes de empezar: no se ejecutó nada. */
  | { tipo: 'nada' }
  /** Se cortó a medias (plazo): no se sabe hasta dónde llegó. */
  | { tipo: 'incierto' };

export function registroDePasos(pasos: readonly PasoElevado[], e: EstadoPasos): RegistroPaso[] {
  return pasos.map((p, i) => {
    let resultado: ResultadoPaso;
    switch (e.tipo) {
      case 'ok':
        resultado = 'ok';
        break;
      case 'fallo':
        resultado = i < e.indice ? 'ok' : i === e.indice ? 'fallo' : 'no-ejecutado';
        break;
      case 'nada':
        resultado = 'no-ejecutado';
        break;
      default:
        resultado = 'desconocido';
    }
    return { comando: comandoDePaso(p), resultado };
  });
}

/** Resultado de correr pasos elevados: cómo terminó y qué se hizo con cada uno. */
export interface ResultadoPasosElevados {
  resultado: ResultadoEscritura;
  pasos: RegistroPaso[];
}
