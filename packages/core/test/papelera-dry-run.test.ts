import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import {
  interpretarTamanoPapelera,
  interpretarVaciarPapelera,
  SCRIPT_TAMANO_PAPELERA,
  SCRIPT_VACIAR_PAPELERA,
} from '../src/plataforma/papeleraWin';
import { hayPowerShell, rutaPowerShellWindows } from './soporte/parserPowerShell';

/**
 * «Dry run» de los scripts de la Papelera de reciclaje (Bloque E) bajo la MISMA Windows PowerShell
 * 5.1 que usa la app. SEGURIDAD de la prueba:
 *  - Los DOS scripts se comprueban a nivel de sintaxis (`[ScriptBlock]::Create`), sin ejecutarlos.
 *  - Solo la CONSULTA (`SHQueryRecycleBin`, de solo lectura) se EJECUTA de verdad, para confirmar
 *    que su salida la entiende `interpretarTamanoPapelera`.
 *  - El VACIADO (`SHEmptyRecycleBin`) NO se ejecuta NUNCA aquí: borraría la Papelera real.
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

describe('papelera — intérpretes puros (sin PowerShell)', () => {
  it('interpretarTamanoPapelera lee «OK bytes elementos»', () => {
    expect(interpretarTamanoPapelera('OK 1048576 7\n')).toEqual({ bytes: 1_048_576, elementos: 7 });
    expect(interpretarTamanoPapelera('OK 0 0')).toEqual({ bytes: 0, elementos: 0 });
  });
  it('interpretarTamanoPapelera devuelve null ante ERR o basura', () => {
    expect(interpretarTamanoPapelera('ERR')).toBeNull();
    expect(interpretarTamanoPapelera('')).toBeNull();
    expect(interpretarTamanoPapelera('OK abc 1')).toBeNull();
  });
  it('interpretarVaciarPapelera: true con «HR 0» o con «ya estaba vacía» (0x8000FFFF)', () => {
    expect(interpretarVaciarPapelera('HR 0\n')).toBe(true);
    // E_UNEXPECTED: la Papelera ya estaba vacía, se cuenta como éxito (no quedó nada por vaciar).
    expect(interpretarVaciarPapelera('HR -2147418113')).toBe(true);
    expect(interpretarVaciarPapelera('HR -1')).toBe(false);
    expect(interpretarVaciarPapelera('ERR')).toBe(false);
    expect(interpretarVaciarPapelera('')).toBe(false);
  });
});

// Ejecuta Windows PowerShell 5.1 por su ruta absoluta (`rutaPowerShellWindows`), que no existe fuera
// de Windows; en el CI de Linux hay `pwsh`, así que se exige win32 además de que haya PowerShell.
describe.skipIf(process.platform !== 'win32' || !hayPowerShell())(
  'papelera — dry run bajo PowerShell 5.1',
  () => {
    it('ambos scripts parsean sin error de sintaxis', () => {
      expect(parsea(SCRIPT_TAMANO_PAPELERA)).toBe('OK');
      expect(parsea(SCRIPT_VACIAR_PAPELERA)).toBe('OK');
    });

    it('la CONSULTA (solo lectura) se ejecuta y su salida se entiende', () => {
      const r = correr(SCRIPT_TAMANO_PAPELERA);
      expect(r.exit).toBe(0);
      const v = interpretarTamanoPapelera(r.stdout);
      // En un equipo real puede ser null (no consultable) o un recuento con enteros no negativos.
      if (v !== null) {
        expect(v.bytes).toBeGreaterThanOrEqual(0);
        expect(v.elementos).toBeGreaterThanOrEqual(0);
      }
    });
  },
);
