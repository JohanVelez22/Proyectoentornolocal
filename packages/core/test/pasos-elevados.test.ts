import { describe, expect, it } from 'vitest';
import {
  BASE_SALIDA_PASO,
  comandoDePaso,
  registroDePasos,
  scriptPasos,
  validarPaso,
  type PasoElevado,
} from '../src/plataforma/pasosElevadosWin';

// G3s: los pasos elevados (WSL, Home a Pro) son datos cerrados; aquí no se ejecuta nada.
const PASOS: PasoElevado[] = [
  { archivo: 'sc.exe', args: ['config', 'LicenseManager', 'start=', 'auto'] },
  { archivo: 'net.exe', args: ['start', 'LicenseManager'], ok: [0, 2] },
];

describe('pasos elevados: validación', () => {
  it('solo programas de la lista cerrada', () => {
    expect(() => validarPaso({ archivo: 'cmd.exe' as never, args: ['/c', 'dir'] })).toThrow();
    expect(() => validarPaso({ archivo: 'slmgr.vbs' as never, args: [] })).toThrow();
    expect(() => validarPaso(PASOS[0]!)).not.toThrow();
  });

  it('los argumentos no llevan espacios, comillas ni metacaracteres', () => {
    for (const a of ['a b', 'a"b', "a'b", 'a;b', 'a&b', 'a|b', '$x', '`x', 'a\nb', '', '%x%']) {
      expect(() => validarPaso({ archivo: 'sc.exe', args: [a] }), JSON.stringify(a)).toThrow();
    }
  });

  it('los códigos aceptados son enteros pequeños', () => {
    expect(() => validarPaso({ archivo: 'net.exe', args: ['start', 'x'], ok: [-1] })).toThrow();
    expect(() => validarPaso({ archivo: 'net.exe', args: ['start', 'x'], ok: [1.5] })).toThrow();
  });
});

// Optimizar 1.0.2: segunda barrera por-programa (secuencia de argumentos cerrada).
describe('pasos elevados: segunda barrera (fsutil / powercfg)', () => {
  it('fsutil solo cambia el marcado de último acceso NTFS, con valor 0..3', () => {
    for (const d of ['0', '1', '2', '3']) {
      expect(() =>
        validarPaso({ archivo: 'fsutil.exe', args: ['behavior', 'set', 'disablelastaccess', d] }),
      ).not.toThrow();
    }
    // Valor fuera de rango.
    expect(() =>
      validarPaso({ archivo: 'fsutil.exe', args: ['behavior', 'set', 'disablelastaccess', '4'] }),
    ).toThrow();
    // Otros subcomandos de fsutil, prohibidos.
    expect(() =>
      validarPaso({ archivo: 'fsutil.exe', args: ['file', 'createnew', 'x', '1'] }),
    ).toThrow();
    expect(() =>
      validarPaso({ archivo: 'fsutil.exe', args: ['volume', 'deletejournal', 'c'] }),
    ).toThrow();
    // Incluso la consulta: la lectura va sin elevar, no como paso.
    expect(() =>
      validarPaso({ archivo: 'fsutil.exe', args: ['behavior', 'query', 'disablelastaccess'] }),
    ).toThrow();
  });

  it('powercfg solo activa un plan (GUID) o la hibernación on/off', () => {
    expect(() =>
      validarPaso({
        archivo: 'powercfg.exe',
        args: ['/setactive', '8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c'],
      }),
    ).not.toThrow();
    expect(() =>
      validarPaso({ archivo: 'powercfg.exe', args: ['/hibernate', 'off'] }),
    ).not.toThrow();
    expect(() =>
      validarPaso({ archivo: 'powercfg.exe', args: ['/hibernate', 'on'] }),
    ).not.toThrow();
    // GUID mal formado.
    expect(() =>
      validarPaso({ archivo: 'powercfg.exe', args: ['/setactive', 'no-es-guid'] }),
    ).toThrow();
    // Hibernación con valor raro, u otros subcomandos.
    expect(() => validarPaso({ archivo: 'powercfg.exe', args: ['/hibernate', 'size'] })).toThrow();
    expect(() => validarPaso({ archivo: 'powercfg.exe', args: ['/x'] })).toThrow();
    expect(() =>
      validarPaso({ archivo: 'powercfg.exe', args: ['/setactive', 'SCHEME_MIN'] }),
    ).toThrow();
  });
});

describe('pasos elevados: script', () => {
  it('ejecuta cada archivo desde SystemDirectory (API), sin PATH ni cmd', () => {
    const s = scriptPasos(PASOS, null);
    expect(s).toContain('[Environment]::SystemDirectory');
    expect(s).toContain("'sc.exe'");
    expect(s).toContain("'config LicenseManager start= auto'");
    expect(s).toContain("'net.exe'");
    expect(s).toContain('@(0, 2)');
    expect(s).not.toMatch(/Add-Type|Start-Process|Invoke-Expression|\biex\b|cmd(\.exe)?\b/i);
    expect(s).not.toMatch(/C:\Windows/i);
  });

  it('sale con el índice del paso que falla y 0 al terminar', () => {
    const s = scriptPasos(PASOS, null);
    expect(s).toContain(`exit ${BASE_SALIDA_PASO}`);
    expect(s).toContain(`exit ${BASE_SALIDA_PASO + 1}`);
    expect(s.trimEnd().endsWith('exit 0')).toBe(true);
    expect(s.indexOf(`exit ${BASE_SALIDA_PASO}`)).toBeLessThan(
      s.indexOf(`exit ${BASE_SALIDA_PASO + 1}`),
    );
  });

  it('con plazo, sale sin hacer nada si el permiso se contestó tarde', () => {
    const s = scriptPasos(PASOS, 1_800_000_000_000);
    expect(s).toContain('1800000000000');
    expect(s.indexOf('1800000000000')).toBeLessThan(s.indexOf('sc.exe'));
  });

  it('rechaza más pasos de los que caben en el rango de salida', () => {
    const muchos = Array.from({ length: 17 }, () => PASOS[0]!);
    expect(() => scriptPasos(muchos, null)).toThrow();
    expect(() => scriptPasos([], null)).toThrow();
  });
});

// Optimizar 1.0.2 (C2b): un solo script (una UAC) para pasos exe + escrituras de registro HKLM.
describe('pasos elevados: script unificado con registro HKLM', () => {
  const TELEMETRIA = 'HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\DataCollection';
  const REGOPS = [
    {
      accion: 'fijar' as const,
      clave: TELEMETRIA,
      nombre: 'AllowTelemetry',
      tipo: 'REG_DWORD' as const,
      dato: '1',
    },
  ];

  it('solo registro (sin pasos exe): no define Invoke-PasoWolf y escribe con .NET', () => {
    const s = scriptPasos([], null, REGOPS);
    expect(s).toContain('[Microsoft.Win32.Registry]::SetValue(');
    expect(s).toContain('HKEY_LOCAL_MACHINE\\SOFTWARE\\Policies');
    expect(s).not.toContain('Invoke-PasoWolf');
    expect(s.trimEnd().endsWith('exit 0')).toBe(true);
  });

  it('pasos exe + registro en el MISMO script, el registro después de los pasos', () => {
    const s = scriptPasos(PASOS, null, REGOPS);
    expect(s).toContain('Invoke-PasoWolf');
    expect(s).toContain('[Microsoft.Win32.Registry]::SetValue(');
    expect(s.indexOf('Invoke-PasoWolf')).toBeLessThan(s.indexOf('SetValue'));
    expect(s).not.toMatch(/DeleteSubKey|Add-Type/i);
  });

  it('rechaza registro fuera de la allowlist o en exceso', () => {
    expect(() =>
      scriptPasos([], null, [
        { accion: 'fijar', clave: 'HKLM\\SYSTEM\\evil', nombre: 'x', tipo: 'REG_DWORD', dato: '1' },
      ]),
    ).toThrow();
    const muchas = Array.from({ length: 17 }, () => REGOPS[0]!);
    expect(() => scriptPasos([], null, muchas)).toThrow();
  });
});

describe('pasos elevados: registro', () => {
  it('comando legible', () => {
    expect(comandoDePaso(PASOS[0]!)).toBe('sc.exe config LicenseManager start= auto');
  });

  it('todo bien', () => {
    expect(registroDePasos(PASOS, { tipo: 'ok' })).toEqual([
      { comando: 'sc.exe config LicenseManager start= auto', resultado: 'ok' },
      { comando: 'net.exe start LicenseManager', resultado: 'ok' },
    ]);
  });

  it('falla el segundo: el primero ok, el segundo fallo', () => {
    expect(registroDePasos(PASOS, { tipo: 'fallo', indice: 1 }).map((x) => x.resultado)).toEqual([
      'ok',
      'fallo',
    ]);
  });

  it('cancelado o vencido antes de empezar: nada se ejecutó', () => {
    expect(registroDePasos(PASOS, { tipo: 'nada' }).map((x) => x.resultado)).toEqual([
      'no-ejecutado',
      'no-ejecutado',
    ]);
  });

  it('cortado a medias: se dice que no se sabe', () => {
    expect(registroDePasos(PASOS, { tipo: 'incierto' }).map((x) => x.resultado)).toEqual([
      'desconocido',
      'desconocido',
    ]);
  });
});
