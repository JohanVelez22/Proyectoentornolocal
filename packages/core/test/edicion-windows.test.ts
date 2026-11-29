import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  claseDeEdicion,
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

  it('ejecuta reg.exe de System32 por ruta absoluta, solo query de EditionID', async () => {
    const llamadas: { archivo: string; args: string[] }[] = [];
    const r = await leerEdicionWindows(
      { SystemRoot: String.raw`D:\Win` },
      async (archivo, args) => {
        llamadas.push({ archivo, args });
        return salida('CoreSingleLanguage');
      },
    );
    expect(r).toEqual({ id: 'CoreSingleLanguage', clase: 'home' });
    expect(llamadas).toEqual([
      {
        archivo: String.raw`D:\Win\System32\reg.exe`,
        args: [
          'query',
          String.raw`HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion`,
          '/v',
          'EditionID',
        ],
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
