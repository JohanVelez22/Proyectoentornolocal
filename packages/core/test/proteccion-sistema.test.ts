import { describe, expect, it } from 'vitest';
import {
  interpretarProteccion,
  leerProteccionSistema,
  rutaProteccionSistema,
} from '../src/plataforma/proteccionSistemaWin';

const intervalo = (v: string): string => `    RPSessionInterval    REG_DWORD    0x${v}\r\n`;
const directiva = (v: string): string => `    DisableSR    REG_DWORD    0x${v}\r\n`;

describe('Protección del sistema: interpretación (sin administrador)', () => {
  it('RPSessionInterval = 0 es apagada; 1 o 2 es activada', () => {
    expect(interpretarProteccion(intervalo('0'), null)).toEqual({
      estado: 'apagada',
      porDirectiva: false,
    });
    expect(interpretarProteccion(intervalo('1'), null).estado).toBe('activa');
    expect(interpretarProteccion(intervalo('2'), null).estado).toBe('activa');
  });

  it('la directiva DisableSR = 1 la apaga aunque el intervalo diga otra cosa', () => {
    expect(interpretarProteccion(intervalo('1'), directiva('1'))).toEqual({
      estado: 'apagada',
      porDirectiva: true,
    });
    expect(interpretarProteccion(intervalo('1'), directiva('0')).estado).toBe('activa');
  });

  it('si no se pudo leer o no tiene la forma esperada, desconocida (no se afirma nada)', () => {
    expect(interpretarProteccion(null, null)).toEqual({
      estado: 'desconocida',
      porDirectiva: false,
    });
    expect(interpretarProteccion('ERROR: no se encuentra', null).estado).toBe('desconocida');
    expect(interpretarProteccion('    RPSessionInterval    REG_SZ    0', null).estado).toBe(
      'desconocida',
    );
  });

  it('lee con reg.exe de System32, solo query, en las dos claves', async () => {
    const llamadas: { archivo: string; args: string[] }[] = [];
    const r = await leerProteccionSistema(
      { SystemRoot: String.raw`D:\Win` },
      async (archivo, args) => {
        llamadas.push({ archivo, args });
        if (args[1]!.includes('Policies')) throw new Error('no existe');
        return intervalo('0');
      },
    );
    expect(r.estado).toBe('apagada');
    expect(llamadas).toHaveLength(2);
    for (const l of llamadas) {
      expect(l.archivo).toBe(String.raw`D:\Win\System32\reg.exe`);
      expect(l.args[0]).toBe('query');
      expect(l.args).toContain('/v');
    }
  });

  it('si reg falla en las dos, desconocida', async () => {
    const r = await leerProteccionSistema({}, async () => {
      throw new Error('no');
    });
    expect(r.estado).toBe('desconocida');
  });

  it('el programa a abrir es SystemPropertiesProtection.exe de System32', () => {
    expect(rutaProteccionSistema({ SystemRoot: String.raw`C:\Windows` })).toBe(
      String.raw`C:\Windows\System32\SystemPropertiesProtection.exe`,
    );
  });
});
