import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import {
  BIN_HABILITAR,
  interpretarListadoInicio,
  scriptBorrarInicio,
  scriptFijarInicio,
  scriptLeerInicio,
  scriptListarInicio,
} from '../src/plataforma/inicioWin';
import { hayPowerShell, rutaPowerShellWindows } from './soporte/parserPowerShell';

/**
 * «Dry run» de los scripts del gestor de inicio bajo la MISMA Windows PowerShell 5.1 que usa la app
 * (no PS7). NUNCA toca el registro real:
 *  - los cuatro scripts se comprueban SOLO a nivel de sintaxis (`[ScriptBlock]::Create`), sin correr;
 *  - la enumeración se EJECUTA con `Get-Item`/`Test-Path` SOMBREADOS por dobles que devuelven datos
 *    de prueba, para comprobar que emite JSON que `interpretarListadoInicio` entiende.
 * Solo en Windows con PowerShell disponible.
 */

const PS = rutaPowerShellWindows;

function correr(
  script: string,
  env: Record<string, string> = {},
): { exit: number; stdout: string } {
  const orden = Buffer.from(script, 'utf16le').toString('base64');
  try {
    const out = execFileSync(PS(), ['-NoProfile', '-NonInteractive', '-EncodedCommand', orden], {
      encoding: 'utf8',
      timeout: 60_000,
      windowsHide: true,
      env: { ...process.env, ...env },
    });
    return { exit: 0, stdout: out };
  } catch (e) {
    const err = e as { status?: number; stdout?: string };
    return { exit: typeof err.status === 'number' ? err.status : -1, stdout: err.stdout ?? '' };
  }
}

/** Comprueba que el script PARSEA bajo PS 5.1 (sin ejecutarlo): devuelve 'OK' o 'ERR:...'. */
function parsea(script: string): string {
  const wrap = [
    '$s=[Text.Encoding]::Unicode.GetString([Convert]::FromBase64String($env:WOLF_SRC))',
    "try { [void][ScriptBlock]::Create($s); [Console]::Out.Write('OK') }",
    "catch { [Console]::Out.Write('ERR:'+$_.Exception.Message) }",
  ].join('\n');
  return correr(wrap, {
    WOLF_SRC: Buffer.from(script, 'utf16le').toString('base64'),
  }).stdout.trim();
}

// Ejecuta Windows PowerShell 5.1 por su ruta absoluta (`rutaPowerShellWindows`), que no existe fuera
// de Windows; en el CI de Linux hay `pwsh`, así que se exige win32 además de que haya PowerShell.
describe.skipIf(process.platform !== 'win32' || !hayPowerShell())(
  'inicio — dry run bajo PowerShell 5.1',
  () => {
    it('los cuatro scripts parsean sin error de sintaxis', () => {
      expect(parsea(scriptListarInicio())).toBe('OK');
      expect(parsea(scriptLeerInicio('hkcu-run', 'OneDrive'))).toBe('OK');
      expect(parsea(scriptFijarInicio('hkcu-carpeta', 'Foo.lnk', BIN_HABILITAR))).toBe('OK');
      expect(parsea(scriptBorrarInicio('hkcu-run', "nombre con 'comillas'"))).toBe('OK');
    });

    it('la enumeración (con Get-Item/Test-Path sombreados) emite JSON válido', () => {
      // Dobles: Run devuelve dos comandos; StartupApproved\Run marca Discord como deshabilitado (03…).
      const prelude = [
        'function Test-Path { param([string]$LiteralPath) $false }', // salta la carpeta Inicio
        'function Get-Item { param([string]$LiteralPath)',
        "  if ($LiteralPath -like '*Explorer\\StartupApproved\\Run') {",
        "    $o=[pscustomobject]@{ Property=@('Discord') }",
        "    $o | Add-Member ScriptMethod GetValue { param($n) if ($n -eq 'Discord') { ,[byte[]](3,0,0,0,0,0,0,0,0,0,0,0) } else { $null } } -Force",
        '    return $o }',
        "  if ($LiteralPath -like '*CurrentVersion\\Run') {",
        "    $o=[pscustomobject]@{ Property=@('Discord','OneDrive') }",
        "    $o | Add-Member ScriptMethod GetValue { param($n,$def,$opt) 'C:\\x.exe' } -Force",
        '    return $o }',
        '  return $null }',
      ].join('\n');
      const { stdout } = correr(prelude + '\n' + scriptListarInicio());
      const crudos = interpretarListadoInicio(stdout.trim());
      const run = crudos.find((c) => c.ubicacion === 'hkcu-run');
      expect(run).toBeTruthy();
      expect(run!.comandos.map((c) => c.nombre).sort()).toEqual(['Discord', 'OneDrive']);
      expect(run!.estado).toContainEqual({ nombre: 'Discord', hex: '030000000000000000000000' });
    });
  },
);
