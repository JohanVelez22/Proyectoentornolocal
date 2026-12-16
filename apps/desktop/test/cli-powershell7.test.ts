import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  argumentosPowerShell,
  comillas,
  ejecutar,
  sinModulosDePowerShell7,
} from '../src/cli/archivoCli';

const PS5 = 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe';

describe('cliente wolf abierto desde PowerShell 7', () => {
  let carpeta = '';
  afterEach(() => {
    vi.unstubAllEnvs();
    if (carpeta) rmSync(carpeta, { recursive: true, force: true });
  });
  it('quita PSModulePath y deja lo demás', () => {
    expect(sinModulosDePowerShell7({ PSModulePath: 'x', PATH: 'p' })).toEqual({ PATH: 'p' });
  });
  it.runIf(process.platform === 'win32')(
    'Get-Acl funciona en Windows PowerShell',
    async () => {
      // Como la carpeta de módulos de PowerShell 7: el suyo tapa al de Windows PowerShell.
      carpeta = mkdtempSync(path.join(tmpdir(), 'wolf-psm-'));
      const modulo = path.join(carpeta, 'Microsoft.PowerShell.Security');
      mkdirSync(modulo);
      writeFileSync(
        path.join(modulo, 'Microsoft.PowerShell.Security.psd1'),
        "@{ ModuleVersion='7.0.0.0'; PowerShellVersion='7.0'; GUID='a94c8c7e-9810-47c0-b8af-65089c13a35a'; CmdletsToExport=@('Get-Acl','Set-Acl') }",
      );
      vi.stubEnv('PSModulePath', carpeta);
      const orden = `$ErrorActionPreference='Stop'; $null = Get-Acl -LiteralPath ${comillas(tmpdir())}; 'SI'`;
      expect((await ejecutar(PS5, argumentosPowerShell(orden), 60_000))?.trim()).toBe('SI');
    },
    70_000,
  );
});
