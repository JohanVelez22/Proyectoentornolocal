import { describe, expect, it } from 'vitest';
import { interpretarUltimoAccesoNtfs } from '../src/plataforma/win';

// Optimizar 1.0.2: lectura (sin elevar) del marcado de último acceso NTFS.
describe('interpretarUltimoAccesoNtfs', () => {
  it('lee el valor decimal 0..3', () => {
    expect(interpretarUltimoAccesoNtfs('DisableLastAccess = 0  (User Managed, ...)')).toBe('0');
    expect(interpretarUltimoAccesoNtfs('DisableLastAccess = 1')).toBe('1');
    expect(interpretarUltimoAccesoNtfs('DisableLastAccess = 2   (System Managed, Enabled)')).toBe(
      '2',
    );
    expect(interpretarUltimoAccesoNtfs('DisableLastAccess = 3')).toBe('3');
  });

  it('funciona con la salida en español', () => {
    expect(
      interpretarUltimoAccesoNtfs('DisableLastAccess = 2   (administradas por el sistema, ...)'),
    ).toBe('2');
  });

  it('un valor hexadecimal no se confunde con «0» → null (no disponible)', () => {
    expect(interpretarUltimoAccesoNtfs('DisableLastAccess = 0x80000002')).toBeNull();
    expect(interpretarUltimoAccesoNtfs('DisableLastAccess = 0X00000001')).toBeNull();
  });

  it('sin un 0..3 claro → null', () => {
    expect(interpretarUltimoAccesoNtfs('DisableLastAccess = 4')).toBeNull();
    expect(interpretarUltimoAccesoNtfs('')).toBeNull();
    expect(interpretarUltimoAccesoNtfs('error: acceso denegado')).toBeNull();
  });
});
