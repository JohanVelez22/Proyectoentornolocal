import { describe, expect, it } from 'vitest';
import {
  opHklmValida,
  opRestaurarHklm,
  rutaHklmPermitida,
  scriptEscrituraHklm,
  validarOpHklm,
  type OpHklm,
} from '../src/plataforma/registroHklmWin';

const TELEMETRIA = 'HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\DataCollection';
const POWER = 'HKLM\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Power';

describe('allowlist HKLM (rutaHklmPermitida)', () => {
  it('permite valores bajo un prefijo de directivas', () => {
    expect(rutaHklmPermitida(TELEMETRIA, 'AllowTelemetry')).toBe(true);
    expect(rutaHklmPermitida('HKLM\\SOFTWARE\\Policies\\Microsoft\\Edge', 'MetricsReporting')).toBe(
      true,
    );
    // Subclave bajo el prefijo.
    expect(
      rutaHklmPermitida('HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\WindowsAI\\Sub', 'X'),
    ).toBe(true);
  });

  it('permite las entradas EXACTAS fuera de directivas (arranque rápido)', () => {
    expect(rutaHklmPermitida(POWER, 'HiberbootEnabled')).toBe(true);
    // Misma clave, otro nombre: NO.
    expect(rutaHklmPermitida(POWER, 'OtraCosa')).toBe(false);
    // Una subclave de esa clave: NO (fuera de directivas no hay prefijo).
    expect(rutaHklmPermitida(`${POWER}\\Sub`, 'HiberbootEnabled')).toBe(false);
  });

  it('rechaza todo lo demás', () => {
    expect(rutaHklmPermitida('HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion', 'x')).toBe(
      false,
    );
    expect(rutaHklmPermitida('HKLM\\SYSTEM\\CurrentControlSet\\Services\\Foo', 'Start')).toBe(
      false,
    );
    // Intento de colarse con un prefijo parecido.
    expect(rutaHklmPermitida('HKLM\\SOFTWARE\\Policies\\Microsoft\\DshEvil', 'x')).toBe(false);
    // HKCU no es cosa de este escritor (va por el mecanismo HKCU).
    expect(rutaHklmPermitida('HKCU\\SOFTWARE\\Policies\\Microsoft\\office', 'x')).toBe(false);
    // Caracteres peligrosos en la clave.
    expect(rutaHklmPermitida(`${TELEMETRIA}'; rm`, 'x')).toBe(false);
  });
});

describe('validarOpHklm / opHklmValida', () => {
  it('acepta una operación de la allowlist con tipo y dato válidos', () => {
    expect(() =>
      validarOpHklm({
        accion: 'fijar',
        clave: TELEMETRIA,
        nombre: 'AllowTelemetry',
        tipo: 'REG_DWORD',
        dato: '1',
      }),
    ).not.toThrow();
    expect(() =>
      validarOpHklm({ accion: 'borrar', clave: POWER, nombre: 'HiberbootEnabled' }),
    ).not.toThrow();
  });

  it('rechaza fuera de la allowlist, tipo raro o dato inválido', () => {
    expect(() =>
      validarOpHklm({
        accion: 'fijar',
        clave: 'HKLM\\SOFTWARE\\Microsoft\\x',
        nombre: 'y',
        tipo: 'REG_DWORD',
        dato: '1',
      }),
    ).toThrow();
    expect(() =>
      validarOpHklm({
        accion: 'fijar',
        clave: TELEMETRIA,
        nombre: 'AllowTelemetry',
        tipo: 'REG_BINARY' as never,
        dato: '1',
      }),
    ).toThrow();
    expect(() =>
      validarOpHklm({
        accion: 'fijar',
        clave: TELEMETRIA,
        nombre: 'AllowTelemetry',
        tipo: 'REG_DWORD',
        dato: 'x',
      }),
    ).toThrow();
    // opHklmValida no lanza: filtra un previo manipulado (quedaría en no-op).
    expect(
      opHklmValida({
        accion: 'fijar',
        clave: 'HKLM\\SYSTEM\\evil',
        nombre: 'x',
        tipo: 'REG_DWORD',
        dato: '1',
      }),
    ).toBe(false);
  });
});

describe('opRestaurarHklm', () => {
  it('ausente → borrar el valor; presente → fijar el previo', () => {
    expect(opRestaurarHklm(TELEMETRIA, 'AllowTelemetry', { ausente: true })).toEqual({
      accion: 'borrar',
      clave: TELEMETRIA,
      nombre: 'AllowTelemetry',
    });
    expect(opRestaurarHklm(TELEMETRIA, 'AllowTelemetry', { tipo: 'REG_DWORD', dato: '3' })).toEqual(
      {
        accion: 'fijar',
        clave: TELEMETRIA,
        nombre: 'AllowTelemetry',
        tipo: 'REG_DWORD',
        dato: '3',
      },
    );
  });
});

describe('scriptEscrituraHklm', () => {
  const ops: OpHklm[] = [
    { accion: 'fijar', clave: TELEMETRIA, nombre: 'AllowTelemetry', tipo: 'REG_DWORD', dato: '1' },
    { accion: 'borrar', clave: POWER, nombre: 'HiberbootEnabled' },
  ];

  it('usa solo .NET: SetValue/DeleteValue, nunca DeleteSubKey ni Add-Type ni %TEMP%', () => {
    const s = scriptEscrituraHklm(ops, null);
    expect(s).toContain('[Microsoft.Win32.Registry]::SetValue(');
    expect(s).toContain('[Microsoft.Win32.RegistryValueKind]::DWord');
    expect(s).toContain('.DeleteValue(');
    expect(s).toContain('HKEY_LOCAL_MACHINE\\SOFTWARE\\Policies');
    expect(s).not.toMatch(
      /DeleteSubKey|DeleteSubKeyTree|Add-Type|Remove-Item|TEMP|Invoke-Expression/i,
    );
    expect(s.trimEnd().endsWith('exit 0')).toBe(true);
  });

  it('con plazo, sale sin tocar nada si el permiso se contestó tarde', () => {
    const s = scriptEscrituraHklm(ops, 1_800_000_000_000);
    expect(s).toContain('1800000000000');
    expect(s.indexOf('1800000000000')).toBeLessThan(s.indexOf('SetValue'));
  });

  it('valida cada operación y rechaza lotes vacíos, enormes o fuera de la allowlist', () => {
    expect(() => scriptEscrituraHklm([], null)).toThrow();
    const muchos = Array.from({ length: 17 }, () => ops[0]!);
    expect(() => scriptEscrituraHklm(muchos, null)).toThrow();
    expect(() =>
      scriptEscrituraHklm(
        [
          {
            accion: 'fijar',
            clave: 'HKLM\\SYSTEM\\evil',
            nombre: 'x',
            tipo: 'REG_DWORD',
            dato: '1',
          },
        ],
        null,
      ),
    ).toThrow();
  });
});
