import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  claseDeEdicion,
  conVersion,
  interpretarVersion,
  nombreProducto,
  interpretarEdicion,
  leerEdicionWindows,
} from '../src/plataforma/edicionWin';

// F12 (idea 33): la edición se lee en solo lectura; las pruebas no ejecutan reg.exe real.
const salida = (id: string): string =>
  [
    '',
    String.raw`HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Windows NT\CurrentVersion`,
    `    EditionID    REG_SZ    ${id}`,
    '',
    '',
  ].join('\r\n');

describe('edición de Windows', () => {
  it.each([
    ['Core', 'home'],
    ['CoreSingleLanguage', 'home'],
    ['CoreN', 'home'],
    ['Professional', 'pro'],
    ['ProfessionalWorkstation', 'pro'],
    ['Enterprise', 'pro'],
    ['Education', 'pro'],
    ['Starter', 'otra'],
  ])('%s es %s', (id, clase) => {
    expect(claseDeEdicion(id)).toBe(clase);
    expect(interpretarEdicion(salida(id))).toEqual({ id, clase });
  });

  it('una salida ajena o con caracteres raros da null', () => {
    expect(interpretarEdicion('')).toBeNull();
    expect(interpretarEdicion('ERROR: no se encuentra')).toBeNull();
    expect(interpretarEdicion('    EditionID    REG_SZ    Core; calc')).toBeNull();
    expect(interpretarEdicion('    EditionID    REG_DWORD    0x1')).toBeNull();
  });

  it('ejecuta reg.exe de System32 por ruta absoluta, solo query (lectura) de la clave', async () => {
    const llamadas: { archivo: string; args: string[] }[] = [];
    const r = await leerEdicionWindows(
      { SystemRoot: String.raw`D:\Win` },
      async (archivo, args) => {
        llamadas.push({ archivo, args });
        return salida('CoreSingleLanguage');
      },
    );
    expect(r).toMatchObject({ id: 'CoreSingleLanguage', clase: 'home' });
    expect(llamadas).toEqual([
      {
        archivo: String.raw`D:\Win\System32\reg.exe`,
        args: ['query', String.raw`HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion`],
      },
    ]);
  });

  it('si reg falla, null', async () => {
    expect(
      await leerEdicionWindows({}, async () => {
        throw new Error('no');
      }),
    ).toBeNull();
  });

  it('el módulo no escribe en el registro ni maneja claves de producto', () => {
    const codigo = readFileSync(
      path.join(__dirname, '..', 'src', 'plataforma', 'edicionWin.ts'),
      'utf8',
    )
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .split('\n')
      .filter((l) => !l.trim().startsWith('//'))
      .join('\n');
    expect(codigo).not.toMatch(
      /\b(add|delete|import|copy)\b['"]|slmgr|changepk|kms|clave|productkey/i,
    );
  });
});

// Salida real (recortada) de `reg query` sobre la clave entera en un Windows 11 26H2.
const CLAVE_ENTERA = [
  '',
  String.raw`HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Windows NT\CurrentVersion`,
  '    CompositionEditionID    REG_SZ    Core',
  '    CurrentBuild    REG_SZ    26300',
  '    CurrentBuildNumber    REG_SZ    26300',
  '    DisplayVersion    REG_SZ    26H2',
  '    EditionID    REG_SZ    CoreSingleLanguage',
  '    ProductName    REG_SZ    Windows 10 Home Single Language',
  '    UBR    REG_DWORD    0x26f6',
  '',
].join('\r\n');

describe('versión completa de Windows', () => {
  it('lee producto, versión, compilación y revisión de la clave entera', () => {
    expect(interpretarVersion(CLAVE_ENTERA)).toEqual({
      producto: 'Windows 10 Home Single Language',
      version: '26H2',
      compilacion: 26300,
      revision: 9974,
    });
  });

  it('el registro dice «Windows 10» en Windows 11: se corrige a partir de la compilación 22000', () => {
    expect(nombreProducto('Windows 10 Pro', 22000)).toBe('Windows 11 Pro');
    expect(nombreProducto('Windows 10 Home Single Language', 26300)).toBe(
      'Windows 11 Home Single Language',
    );
    expect(nombreProducto('Windows 10 Pro', 19045)).toBe('Windows 10 Pro');
    expect(nombreProducto('Windows 10 Pro', null)).toBe('Windows 10 Pro');
    expect(nombreProducto('Windows Server 2022 Standard', 20348)).toBe(
      'Windows Server 2022 Standard',
    );
  });

  it('la edición se completa con la versión y EditionID no se confunde con CompositionEditionID', () => {
    const e = interpretarEdicion(CLAVE_ENTERA)!;
    expect(e).toEqual({ id: 'CoreSingleLanguage', clase: 'home' });
    expect(conVersion(e, CLAVE_ENTERA)).toEqual({
      id: 'CoreSingleLanguage',
      clase: 'home',
      producto: 'Windows 11 Home Single Language',
      version: '26H2',
      compilacion: '26300.9974',
    });
  });

  it('lo que falta se omite sin romper nada', () => {
    const e = { id: 'Professional', clase: 'pro' as const };
    expect(conVersion(e, '    CurrentBuild    REG_SZ    19045\r\n')).toEqual({
      ...e,
      compilacion: '19045',
    });
    expect(conVersion(e, '')).toEqual(e);
  });
});
