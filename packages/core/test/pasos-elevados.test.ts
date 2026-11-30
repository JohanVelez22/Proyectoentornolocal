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
  { programa: 'sc.exe', args: ['config', 'LicenseManager', 'start=', 'auto'] },
  { programa: 'net.exe', args: ['start', 'LicenseManager'], ok: [0, 2] },
];

describe('pasos elevados: validación', () => {
  it('solo programas de la lista cerrada', () => {
    expect(() => validarPaso({ programa: 'cmd.exe' as never, args: ['/c', 'dir'] })).toThrow();
    expect(() => validarPaso({ programa: 'slmgr.vbs' as never, args: [] })).toThrow();
    expect(() => validarPaso(PASOS[0]!)).not.toThrow();
  });

  it('los argumentos no llevan espacios, comillas ni metacaracteres', () => {
    for (const a of ['a b', 'a"b', "a'b", 'a;b', 'a&b', 'a|b', '$x', '`x', 'a\nb', '', '%x%']) {
      expect(() => validarPaso({ programa: 'sc.exe', args: [a] }), JSON.stringify(a)).toThrow();
    }
  });

  it('los códigos aceptados son enteros pequeños', () => {
    expect(() => validarPaso({ programa: 'net.exe', args: ['start', 'x'], ok: [-1] })).toThrow();
    expect(() => validarPaso({ programa: 'net.exe', args: ['start', 'x'], ok: [1.5] })).toThrow();
  });
});

describe('pasos elevados: script', () => {
  it('ejecuta cada programa desde SystemDirectory (API), sin PATH ni cmd', () => {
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
