import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { scriptInstalarMsi, SALIDA_MSI } from '../src/plataforma/msiElevadoWin';
import { scriptPasos, BASE_SALIDA_PASO } from '../src/plataforma/pasosElevadosWin';
import {
  scriptPuntoRestauracion,
  SALIDA_PUNTO_RESTAURACION,
} from '../src/plataforma/edicionProWin';
import { carpetaTemporal } from './temporales';
import { hayPowerShell, rutaPowerShellWindows } from './soporte/parserPowerShell';

/**
 * «Dry run» de los scripts elevados: se corren tal cual bajo la MISMA Windows PowerShell 5.1 que
 * usa la elevación (NO PowerShell 7, donde el bug de `ArgumentList` no se ve), pero SIN elevar y
 * con los ejecutables del sistema sustituidos por dobles que solo apuntan los argumentos que
 * reciben. Así se comprueba, a nivel de ejecución y no solo de parser, que:
 *   - el script arranca y termina con el código esperado en el camino bueno;
 *   - los argumentos llegan DE VERDAD al proceso externo (la clase de fallo «parsea pero no
 *     ejecuta», como el de `ArgumentList`, que es $null en PowerShell 5.1 y dejaría a msiexec/sc
 *     sin argumentos).
 *
 * NUNCA toca el sistema real: no eleva, no llama a `sc`/`powercfg`/`msiexec` de verdad (la única
 * redirección es cambiar `[IO.Path]::Combine([Environment]::SystemDirectory, X)` por un resolutor
 * de dobles; la línea `.Arguments` y el lanzamiento con `[Diagnostics.Process]::Start` quedan tal
 * cual), y todo ocurre dentro de una carpeta temporal que se borra sola. Solo en Windows.
 */

const PS = rutaPowerShellWindows;

/** Reescribe la resolución del ejecutable del sistema para que apunte a un doble `.cmd`. */
const COMBINAR = /\[IO\.Path\]::Combine\(\[Environment\]::SystemDirectory,\s*([^)]+)\)/g;

interface Dobles {
  /** Código de salida que devuelve cada doble (por omisión 0). Clave: nombre con `.exe`. */
  readonly salidas?: Readonly<Record<string, number>>;
  /** Nombres de ejecutable que deben existir como doble (p. ej. 'msiexec.exe', 'sc.exe'). */
  readonly programas: readonly string[];
}

interface ResultadoDry {
  readonly exit: number;
  /** Argumentos capturados por cada doble, por nombre con `.exe`; null si no se invocó. */
  readonly args: Record<string, string | null>;
}

const baseSinExe = (nombre: string): string => nombre.replace(/\.exe$/i, '');

/**
 * Corre `script` bajo PowerShell 5.1 real con los ejecutables del sistema sustituidos por dobles.
 * Devuelve el código de salida y lo que recibió cada doble.
 */
async function correrConDobles(script: string, dobles: Dobles): Promise<ResultadoDry> {
  const raiz = await carpetaTemporal('pel-dryrun-');
  const stubDir = path.join(raiz, 'stubs');
  mkdirSync(stubDir);
  for (const prog of dobles.programas) {
    const base = baseSinExe(prog);
    const code = dobles.salidas?.[prog] ?? 0;
    // Un `.cmd` que apunta sus argumentos a `<base>.args` y sale con el código pedido. Lo lanza
    // `ProcessStartInfo` con `UseShellExecute = $false`, que en Windows ejecuta un `.cmd` directo.
    writeFileSync(
      path.join(stubDir, `${base}.cmd`),
      ['@echo off', `>"%~dp0${base}.args" echo %*`, `exit /b ${code}`].join('\r\n'),
      'ascii',
    );
  }
  // Único cambio al script: el ejecutable del sistema pasa a resolverse en la carpeta de dobles.
  const resolutor = [
    "$ProgressPreference = 'SilentlyContinue'",
    'function Resolver-DobleWolf([string]$n) {',
    "  $b = $n -replace '\\.exe$', ''",
    "  return (Join-Path $env:WOLF_STUB_DIR ($b + '.cmd'))",
    '}',
  ].join('\n');
  const reescrito = resolutor + '\n' + script.replace(COMBINAR, '(Resolver-DobleWolf $1)');
  const orden = Buffer.from(reescrito, 'utf16le').toString('base64');
  let exit = 0;
  try {
    execFileSync(PS(), ['-NoProfile', '-NonInteractive', '-EncodedCommand', orden], {
      encoding: 'utf8',
      timeout: 60_000,
      windowsHide: true,
      env: { ...process.env, WOLF_STUB_DIR: stubDir },
    });
  } catch (e) {
    exit =
      typeof (e as { status?: number }).status === 'number' ? (e as { status: number }).status : -1;
  }
  const args: Record<string, string | null> = {};
  for (const prog of dobles.programas) {
    const base = baseSinExe(prog);
    const f = path.join(stubDir, `${base}.args`);
    try {
      args[prog] = readFileSync(f, 'utf8').trim();
    } catch {
      args[prog] = null;
    }
  }
  return { exit, args };
}

/** Un `.msi` de pega con su SHA-256 real, en una ruta que acepta el validador. */
async function msiFalso(): Promise<{ ruta: string; sha: string; log: string }> {
  const dir = await carpetaTemporal('pel-msi-');
  const ruta = path.join(dir, 'paquete.msi');
  const contenido = Buffer.from('MSI de pega para el dry run; no se instala nada.');
  writeFileSync(ruta, contenido);
  const sha = createHash('sha256').update(contenido).digest('hex');
  return { ruta, sha, log: path.join(dir, 'instalar.log') };
}

describe.skipIf(process.platform !== 'win32' || !hayPowerShell())(
  'dry run: los scripts elevados pasan sus argumentos al proceso externo bajo PowerShell 5.1',
  () => {
    it('scriptInstalarMsi lanza msiexec con /package y la ruta, y sale 0 cuando el doble sale 0', async () => {
      const { ruta, sha } = await msiFalso();
      const script = scriptInstalarMsi(ruta, sha, null);
      const r = await correrConDobles(script, { programas: ['msiexec.exe'] });
      expect(r.exit).toBe(0);
      // Si se hubiera usado `ArgumentList` (PowerShell 7), estos argumentos llegarían vacíos.
      expect(r.args['msiexec.exe']).not.toBeNull();
      expect(r.args['msiexec.exe']).toContain('/package');
      expect(r.args['msiexec.exe']).toContain('/quiet');
      expect(r.args['msiexec.exe']).toContain('/norestart');
      expect(r.args['msiexec.exe']).toContain(ruta);
    });

    it('scriptInstalarMsi devuelve el código de fallo cuando msiexec (el doble) sale con error', async () => {
      const { ruta, sha } = await msiFalso();
      const script = scriptInstalarMsi(ruta, sha, null);
      const r = await correrConDobles(script, {
        programas: ['msiexec.exe'],
        salidas: { 'msiexec.exe': 1603 },
      });
      expect(r.exit).toBe(SALIDA_MSI.fallo);
    });

    it('scriptInstalarMsi no llega a lanzar msiexec si la huella no coincide', async () => {
      const { ruta } = await msiFalso();
      const script = scriptInstalarMsi(ruta, 'f'.repeat(64), null);
      const r = await correrConDobles(script, { programas: ['msiexec.exe'] });
      expect(r.exit).toBe(SALIDA_MSI.huella);
      expect(r.args['msiexec.exe']).toBeNull();
    });

    it('scriptPasos lanza cada programa (sc.exe, powercfg.exe) con sus argumentos exactos', async () => {
      const script = scriptPasos(
        [
          { archivo: 'sc.exe', args: ['config', 'XboxGipSvc', 'start=', 'demand'] },
          { archivo: 'powercfg.exe', args: ['/setactive', '8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c'] },
        ],
        null,
      );
      const r = await correrConDobles(script, { programas: ['sc.exe', 'powercfg.exe'] });
      expect(r.exit).toBe(0);
      expect(r.args['sc.exe']).toBe('config XboxGipSvc start= demand');
      expect(r.args['powercfg.exe']).toBe('/setactive 8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c');
    });

    it('scriptPasos se detiene en el paso que falla y sale con BASE + índice', async () => {
      const script = scriptPasos(
        [
          { archivo: 'sc.exe', args: ['config', 'XboxGipSvc', 'start=', 'demand'] },
          { archivo: 'powercfg.exe', args: ['/setactive', '8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c'] },
        ],
        null,
      );
      // El segundo paso (índice 1) falla: sale con BASE_SALIDA_PASO + 1 y no se juzga más.
      const r = await correrConDobles(script, {
        programas: ['sc.exe', 'powercfg.exe'],
        salidas: { 'powercfg.exe': 1 },
      });
      expect(r.exit).toBe(BASE_SALIDA_PASO + 1);
      expect(r.args['sc.exe']).toBe('config XboxGipSvc start= demand');
    });
  },
);

/**
 * `scriptPuntoRestauracion` NO lanza procesos: usa cmdlets (`Checkpoint-Computer`,
 * `Get-ComputerRestorePoint`, `Get-ItemProperty`). Para correrlo bajo PowerShell 5.1 real sin crear
 * un punto de verdad, se anteponen FUNCIONES que SOMBREAN esos cmdlets (en PowerShell una función
 * gana al cmdlet del mismo nombre). Así se comprueba que el script sale con el código correcto en
 * los cuatro caminos: 0 (creado), 41 (protección apagada), 42 (ya hay uno reciente), 43 (fallo).
 * No toca el sistema: ningún punto real, ninguna elevación.
 */
async function correrPunto(escenario: {
  disableSR?: string;
  rpInterval?: string;
  checkpoint: 'ok' | 'reciente' | 'fallo';
}): Promise<number> {
  const stubs = [
    '$script:maxSeq = 5',
    'function Get-ItemProperty { [CmdletBinding()] param([string]$Path,[string]$Name)',
    '  $v = $null',
    "  if ($Name -eq 'DisableSR') { $v = $env:STUB_DISABLESR }",
    "  elseif ($Name -eq 'RPSessionInterval') { $v = $env:STUB_RPINTERVAL }",
    '  if ([string]::IsNullOrEmpty($v)) { return [pscustomobject]@{} }',
    '  $o = [pscustomobject]@{}',
    '  $o | Add-Member -NotePropertyName $Name -NotePropertyValue ([int]$v)',
    '  return $o',
    '}',
    'function Get-ComputerRestorePoint { [CmdletBinding()] param([int]$RestorePoint)',
    '  return [pscustomobject]@{ SequenceNumber = $script:maxSeq }',
    '}',
    'function Checkpoint-Computer { [CmdletBinding()] param([string]$Description,[string]$RestorePointType)',
    '  switch ($env:STUB_CHECKPOINT) {',
    "    'fallo' { throw 'boom' }",
    "    'reciente' { }",
    '    default { $script:maxSeq = $script:maxSeq + 1 }',
    '  }',
    '}',
  ].join('\n');
  const reescrito = stubs + '\n' + scriptPuntoRestauracion();
  const orden = Buffer.from(reescrito, 'utf16le').toString('base64');
  try {
    execFileSync(PS(), ['-NoProfile', '-NonInteractive', '-EncodedCommand', orden], {
      encoding: 'utf8',
      timeout: 60_000,
      windowsHide: true,
      env: {
        ...process.env,
        STUB_DISABLESR: escenario.disableSR ?? '',
        STUB_RPINTERVAL: escenario.rpInterval ?? '',
        STUB_CHECKPOINT: escenario.checkpoint,
      },
    });
    return 0;
  } catch (e) {
    return typeof (e as { status?: number }).status === 'number'
      ? (e as { status: number }).status
      : -1;
  }
}

describe.skipIf(process.platform !== 'win32' || !hayPowerShell())(
  'dry run: scriptPuntoRestauracion sale con el código correcto en cada caso (PowerShell 5.1)',
  () => {
    it('camino bueno: el punto se crea (la secuencia sube) → sale 0', async () => {
      expect(await correrPunto({ checkpoint: 'ok' })).toBe(0);
    });

    it('protección apagada por intervalo 0 → sale 41, sin crear el punto', async () => {
      expect(await correrPunto({ rpInterval: '0', checkpoint: 'ok' })).toBe(
        SALIDA_PUNTO_RESTAURACION.apagada,
      );
    });

    it('protección apagada por directiva DisableSR=1 → sale 41', async () => {
      expect(await correrPunto({ disableSR: '1', checkpoint: 'ok' })).toBe(
        SALIDA_PUNTO_RESTAURACION.apagada,
      );
    });

    it('ya hay un punto reciente (la secuencia no sube) → sale 42', async () => {
      expect(await correrPunto({ checkpoint: 'reciente' })).toBe(
        SALIDA_PUNTO_RESTAURACION.reciente,
      );
    });

    it('fallo al crear el punto → sale 43', async () => {
      expect(await correrPunto({ checkpoint: 'fallo' })).toBe(SALIDA_PUNTO_RESTAURACION.fallo);
    });
  },
);
