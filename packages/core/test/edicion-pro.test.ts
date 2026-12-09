import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  CLAVE_GENERICA_PRO,
  SALIDA_PUNTO_RESTAURACION,
  detalleSalidaPunto,
  pasosHomeAPro,
  scriptPuntoRestauracion,
} from '../src/plataforma/edicionProWin';
import { comandoDePaso, scriptPasos } from '../src/plataforma/pasosElevadosWin';

// G3s: el cambio de Home a Pro usa SOLO la clave genérica pública de Microsoft para cambiar de
// edición (no es una licencia). Estas pruebas no ejecutan nada.
const SRC = path.join(__dirname, '..', 'src');
const fuente = (rel: string): string =>
  readFileSync(path.join(SRC, rel), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .filter((l) => !l.trim().startsWith('//'))
    .join('\n');
const CLAVE_5x5 = /\b[A-Z0-9]{5}(?:-[A-Z0-9]{5}){4}\b/g;
const PROHIBIDO = /W269N|skms|kms|slmgr|\/ato\b|activador|crack/i;

describe('Home a Pro: pasos', () => {
  it('la clave genérica es la única permitida y es la pública de Microsoft para Pro', () => {
    expect(CLAVE_GENERICA_PRO).toBe('VK7JG-NPHTM-C97JM-9MPGT-3V66T');
  });

  it('los cinco pasos, en orden, con programas de System32 y esa clave', () => {
    expect(pasosHomeAPro().map(comandoDePaso)).toEqual([
      'sc.exe config LicenseManager start= auto',
      'net.exe start LicenseManager',
      'sc.exe config wuauserv start= auto',
      'net.exe start wuauserv',
      'changepk.exe /productkey VK7JG-NPHTM-C97JM-9MPGT-3V66T',
    ]);
  });

  it('net start acepta «ya estaba iniciado» (2); los demás solo 0', () => {
    const p = pasosHomeAPro();
    expect(p[1]!.ok).toEqual([0, 2]);
    expect(p[3]!.ok).toEqual([0, 2]);
    expect(p[0]!.ok).toBeUndefined();
    expect(p[4]!.ok).toBeUndefined();
  });

  it('el script elevado no contiene claves KMS, slmgr, /ato ni activadores', () => {
    const s = scriptPasos(pasosHomeAPro(), 1_800_000_000_000);
    expect(s).not.toMatch(PROHIBIDO);
    expect([...s.matchAll(CLAVE_5x5)].map((m) => m[0])).toEqual([CLAVE_GENERICA_PRO]);
  });
});

describe('Home a Pro: ninguna otra clave ni activación en el código', () => {
  const ARCHIVOS = [
    'plataforma/edicionProWin.ts',
    'plataforma/pasosElevadosWin.ts',
    'plataforma/win.ts',
    'edicionWindows/edicionPro.ts',
    'nucleo.ts',
  ];
  it.each(ARCHIVOS)('%s', (rel) => {
    const codigo = fuente(rel);
    expect(codigo).not.toMatch(PROHIBIDO);
    const claves = [...codigo.matchAll(CLAVE_5x5)].map((m) => m[0]);
    for (const c of claves) expect(c).toBe(CLAVE_GENERICA_PRO);
  });
});

describe('punto de restauración', () => {
  it('usa Checkpoint-Computer, con los módulos del sistema y sin compilar nada', () => {
    const s = scriptPuntoRestauracion();
    expect(s).toContain('Checkpoint-Computer');
    expect(s).toContain('MODIFY_SETTINGS');
    expect(s).toContain('[Environment]::SystemDirectory');
    expect(s).toContain(`exit ${SALIDA_PUNTO_RESTAURACION.apagada}`);
    expect(s).toContain(`exit ${SALIDA_PUNTO_RESTAURACION.reciente}`);
    expect(s).toContain(`exit ${SALIDA_PUNTO_RESTAURACION.fallo}`);
    expect(s).not.toMatch(/Add-Type|Invoke-Expression|Start-Process|%TEMP%|\$env:TEMP/i);
    expect(s.trimEnd().endsWith('exit 0')).toBe(true);
  });

  it('los códigos son distintos y 41 solo sale de RPSessionInterval = 0', () => {
    expect(SALIDA_PUNTO_RESTAURACION).toEqual({ apagada: 41, reciente: 42, fallo: 43 });
    const s = scriptPuntoRestauracion();
    expect(s).toMatch(/RPSessionInterval/);
    // El 41 está detrás de la comprobación del intervalo; el catch genérico es el 43.
    expect(s).toMatch(/-eq 0\) \{ exit 41 \}/);
    expect(s).toMatch(/\} catch \{ exit 43 \}/);
    expect(s).not.toMatch(/catch \{ exit 41/);
  });

  it('compara el SequenceNumber más alto antes y después (no el número de puntos) y sale con 42 si no subió', () => {
    const s = scriptPuntoRestauracion();
    // Windows puede purgar el punto más antiguo al crear el nuevo: el conteo no sirve.
    expect(s).not.toMatch(/\.Count\b/);
    expect(s).toMatch(/SequenceNumber/);
    expect(s.match(/Get-ComputerRestorePoint/g)).toHaveLength(1);
    expect(s).toMatch(/\$antes = Get-SecuenciaMaxima/);
    expect(s).toMatch(/\$despues = Get-SecuenciaMaxima/);
    expect(s).toMatch(/\$despues -le \$antes\) \{ exit 42 \}/);
    expect(s.indexOf('$antes =')).toBeLessThan(s.indexOf('Checkpoint-Computer'));
    expect(s.indexOf('Checkpoint-Computer')).toBeLessThan(s.indexOf('$despues ='));
  });

  it('la directiva DisableSR = 1 cuenta como Protección del sistema apagada (41), antes de intentar nada', () => {
    const s = scriptPuntoRestauracion();
    expect(s).toContain(
      String.raw`'HKLM:\SOFTWARE\Policies\Microsoft\Windows NT\SystemRestore' -Name 'DisableSR'`,
    );
    expect(s).toMatch(/\$sr -eq 1\) \{ exit 41 \}/);
    expect(s.indexOf('DisableSR')).toBeLessThan(s.indexOf('Checkpoint-Computer'));
    expect(s.indexOf('DisableSR')).toBeLessThan(s.indexOf('$antes ='));
  });

  it('detalleSalidaPunto clasifica 41 y 42; el resto no se reinterpreta', () => {
    expect(detalleSalidaPunto(41)).toBe('proteccion-sistema');
    expect(detalleSalidaPunto(42)).toBe('punto-reciente');
    expect(detalleSalidaPunto(43)).toBeNull();
    expect(detalleSalidaPunto(1)).toBeNull();
    expect(detalleSalidaPunto(0)).toBeNull();
  });
});
