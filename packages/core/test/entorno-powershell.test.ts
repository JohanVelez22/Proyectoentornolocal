import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { entornoWindowsPowerShell } from '../src/plataforma/entornoPowerShell';
import { ejecutarCorto } from '../src/plataforma/piezasTerminalPlat';
import { ejecutorPorDefecto, scriptDuenoDeRuta } from '../src/plataforma/win';

const PS5 = 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe';

const codificado = (script: string): string[] => [
  '-NoProfile',
  '-NonInteractive',
  '-EncodedCommand',
  Buffer.from(script, 'utf16le').toString('base64'),
];

/** Una carpeta de módulos como la de PowerShell 7: el suyo tapa al de Windows PowerShell. */
async function modulosDePowerShell7(carpeta: string): Promise<void> {
  const nombre = 'Microsoft.PowerShell.Security';
  await mkdir(path.join(carpeta, nombre));
  await writeFile(
    path.join(carpeta, nombre, `${nombre}.psd1`),
    "@{ ModuleVersion='7.0.0.0'; PowerShellVersion='7.0'; GUID='a94c8c7e-9810-47c0-b8af-65089c13a35a'; CmdletsToExport=@('Get-Acl','Set-Acl') }",
  );
}

describe('entorno de Windows PowerShell', () => {
  it('quita PSModulePath (con cualquier mayúscula) y deja lo demás', () => {
    expect(entornoWindowsPowerShell(PS5, { PSMODULEPATH: 'x', Path: 'p' })).toEqual({ Path: 'p' });
  });
  it('no toca el entorno de otros programas, PowerShell 7 incluido', () => {
    expect(entornoWindowsPowerShell('C:\\p\\pwsh.exe', { PSModulePath: 'x' })).toBeUndefined();
    expect(entornoWindowsPowerShell('git', { PSModulePath: 'x' })).toBeUndefined();
  });
});

describe.runIf(process.platform === 'win32')('con PSModulePath ajeno (Windows real)', () => {
  let carpeta = '';
  afterEach(async () => {
    vi.unstubAllEnvs();
    if (carpeta) await rm(carpeta, { recursive: true, force: true });
  });
  it('los módulos propios de Windows PowerShell se cargan igual', async () => {
    carpeta = await mkdtemp(path.join(tmpdir(), 'wolf-psm-'));
    await modulosDePowerShell7(carpeta);
    vi.stubEnv('PSModulePath', carpeta);
    const args = codificado(scriptDuenoDeRuta(carpeta));
    const r = await ejecutorPorDefecto(PS5, args, { timeoutMs: 60_000 });
    // SI en un equipo normal; NO si lo creó un administrador (CI). Lo que no puede es fallar.
    expect(r.codigo, r.stderr).toBe(0);
    expect(r.stdout.trim()).toMatch(/^(SI|NO)$/);
    const corto = await ejecutarCorto(PS5, args, 60_000);
    expect(corto.codigo, corto.salida).toBe(0);
  }, 130_000);
});
