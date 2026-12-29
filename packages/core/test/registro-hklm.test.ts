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
const EDGE = 'HKLM\\SOFTWARE\\Policies\\Microsoft\\Edge';

describe('allowlist HKLM (rutaHklmPermitida)', () => {
  it('permite cualquier nombre DIRECTO en una clave de directivas exacta', () => {
    expect(rutaHklmPermitida(TELEMETRIA, 'AllowTelemetry')).toBe(true);
    expect(
      rutaHklmPermitida(
        'HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\WindowsAI',
        'DisableAIDataAnalysis',
      ),
    ).toBe(true);
  });

  it('NO permite subclaves de una clave de directivas (solo el valor directo)', () => {
    expect(rutaHklmPermitida(`${TELEMETRIA}\\Algo`, 'X')).toBe(false);
    expect(
      rutaHklmPermitida('HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\WindowsAI\\Sub', 'X'),
    ).toBe(false);
  });

  it('permite las entradas EXACTAS (arranque rápido y los valores concretos de Edge)', () => {
    expect(rutaHklmPermitida(POWER, 'HiberbootEnabled')).toBe(true);
    expect(rutaHklmPermitida(EDGE, 'MetricsReportingEnabled')).toBe(true);
    expect(rutaHklmPermitida(EDGE, 'ShowRecommendationsEnabled')).toBe(true);
    // Misma clave, otro nombre: NO.
    expect(rutaHklmPermitida(POWER, 'OtraCosa')).toBe(false);
    // Una subclave de esa clave: NO (fuera de directivas no hay prefijo).
    expect(rutaHklmPermitida(`${POWER}\\Sub`, 'HiberbootEnabled')).toBe(false);
  });

  it('Edge NO se permite por clave: sus políticas de seguridad quedan fuera', () => {
    // SmartScreen, forzar extensiones, proveedor de búsqueda… NUNCA, aunque la lista no los use.
    expect(rutaHklmPermitida(EDGE, 'SmartScreenEnabled')).toBe(false);
    expect(rutaHklmPermitida(EDGE, 'DefaultSearchProviderSearchURL')).toBe(false);
    expect(rutaHklmPermitida(`${EDGE}\\ExtensionInstallForcelist`, '1')).toBe(false);
  });

  it('rechaza todo lo demás', () => {
    expect(rutaHklmPermitida('HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion', 'x')).toBe(
      false,
    );
    expect(rutaHklmPermitida('HKLM\\SYSTEM\\CurrentControlSet\\Services\\Foo', 'Start')).toBe(
      false,
    );
    // Intento de colarse con un nombre de clave parecido.
    expect(rutaHklmPermitida('HKLM\\SOFTWARE\\Policies\\Microsoft\\DshEvil', 'x')).toBe(false);
    // HKCU no es cosa de este escritor (va por el mecanismo HKCU).
    expect(rutaHklmPermitida('HKCU\\SOFTWARE\\Policies\\Microsoft\\office', 'x')).toBe(false);
    // Comparación sensible a mayúsculas: en minúsculas se rechaza.
    expect(rutaHklmPermitida(TELEMETRIA.toLowerCase(), 'AllowTelemetry')).toBe(false);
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

  it('usa la vista de 64 bits y solo .NET: CreateSubKey/SetValue/DeleteValue, nunca DeleteSubKey', () => {
    const s = scriptEscrituraHklm(ops, null);
    expect(s).toContain("[Microsoft.Win32.RegistryKey]::OpenBaseKey('LocalMachine', 'Registry64')");
    expect(s).toContain('.CreateSubKey(');
    expect(s).toContain('.SetValue(');
    expect(s).toContain('[Microsoft.Win32.RegistryValueKind]::DWord');
    expect(s).toContain('.DeleteValue(');
    // Subruta relativa (sin la colmena); nunca el nombre completo con HKEY_LOCAL_MACHINE.
    expect(s).toContain("'SOFTWARE\\Policies");
    expect(s).not.toContain('HKEY_LOCAL_MACHINE');
    expect(s).not.toContain('[Microsoft.Win32.Registry]::LocalMachine');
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
