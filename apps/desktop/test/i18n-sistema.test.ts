import { describe, expect, it } from 'vitest';
import { adaptarHoja, adaptarTexto, sistemaVentana } from '../src/renderer/i18n/sistema';

describe('textos según el sistema del equipo', () => {
  it('sabe en cuál corre la ventana', () => {
    expect(sistemaVentana('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe('windows');
    expect(sistemaVentana('Mozilla/5.0 (X11; Linux x86_64)')).toBe('linux');
    expect(sistemaVentana('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)')).toBe('macos');
    expect(sistemaVentana('')).toBe('windows');
  });

  it('dice el nombre del sistema y quita los detalles que solo tiene Windows', () => {
    expect(adaptarTexto('Windows pedirá permiso (UAC).', 'linux')).toBe('Linux pedirá permiso.');
    expect(adaptarTexto('Al iniciar Windows', 'macos')).toBe('Al iniciar macOS');
    expect(adaptarTexto('Windows pedirá permiso (UAC).', 'windows')).toContain('(UAC)');
  });

  it('no toca nombres propios ni frases que ya hablan de varios sistemas', () => {
    for (const t of [
      'Windows Sandbox no está activado',
      'Compatible con Windows 11',
      'En Linux y Windows',
      'Abra PowerShell en Windows',
    ]) {
      expect(adaptarTexto(t, 'linux')).toBe(t);
    }
  });

  it('adapta funciones y listas, y devuelve siempre la misma para no repintar de más', () => {
    const f = (n: number): string => `Windows usa ${n} GB`;
    const g = adaptarHoja(f, 'linux') as typeof f;
    expect(g(4)).toBe('Linux usa 4 GB');
    expect(adaptarHoja(f, 'linux')).toBe(g);
    expect(adaptarHoja(['Windows', 'otro'], 'macos')).toEqual(['macOS', 'otro']);
  });
});
