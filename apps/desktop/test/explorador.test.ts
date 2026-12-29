import { describe, expect, it, vi } from 'vitest';
import {
  abrirFtpEnExplorador,
  abrirRecursoEnExplorador,
  abrirRecursoSmbEnExplorador,
  rutaExplorer,
} from '../src/main/explorador';

/** D53: el lanzador es un doble; ninguna prueba abre el Explorador de verdad. */
const ENTORNO = { SystemRoot: 'C:\\Windows' } as NodeJS.ProcessEnv;
const UNC = (ip: string, recurso: string): string => `\\\\${ip}\\${recurso}`;

describe('abrir un recurso de red con explorer.exe (D53)', () => {
  it('usa explorer.exe de %SystemRoot% por ruta absoluta y la UNC como único argumento', () => {
    const lanzar = vi.fn();
    abrirRecursoEnExplorador(UNC('192.168.1.5', 'Docs'), lanzar, ENTORNO, 'win32');
    expect(lanzar).toHaveBeenCalledExactlyOnceWith('C:\\Windows\\explorer.exe', [
      UNC('192.168.1.5', 'Docs'),
    ]);
    expect(rutaExplorer({} as NodeJS.ProcessEnv)).toBe('C:\\Windows\\explorer.exe');
  });

  it('en Linux y macOS lo abre el escritorio como smb://', () => {
    const lanzar = vi.fn();
    abrirRecursoEnExplorador(UNC('192.168.1.5', 'Docs'), lanzar, ENTORNO, 'linux');
    abrirRecursoEnExplorador(UNC('192.168.1.5', 'Docs'), lanzar, ENTORNO, 'darwin');
    expect(lanzar.mock.calls).toEqual([
      ['/usr/bin/xdg-open', ['smb://192.168.1.5/Docs']],
      ['/usr/bin/open', ['smb://192.168.1.5/Docs']],
    ]);
  });

  it('revalida la ruta: nada que no sea \\\\IPv4privada\\recurso llega al sistema', () => {
    const lanzar = vi.fn();
    for (const mala of [
      UNC('8.8.8.8', 'Docs'),
      UNC('equipo', 'Docs'),
      UNC('192.168.1.5', 'C$'),
      UNC('192.168.1.5', 'Docs\\sub'),
      UNC('192.168.1.5', 'Do/cs'),
      UNC('192.168.1.5', 'Fotos\u202efdp'),
      '/e,C:\\Windows',
      'C:\\Windows\\notepad.exe',
      'https://ejemplo.com',
      '',
      5,
      null,
    ]) {
      expect(() => abrirRecursoEnExplorador(mala, lanzar, ENTORNO), String(mala)).toThrowError(
        expect.objectContaining({ codigo: 'red.recurso_no_valido' }),
      );
    }
    expect(lanzar).not.toHaveBeenCalled();
  });
});

describe('«Conectar con Windows» del panel SMB (camino 3)', () => {
  it('admite hostname o IP y subcarpetas, y abre la UNC como único argumento', () => {
    const lanzar = vi.fn();
    abrirRecursoSmbEnExplorador('\\\\servidor.local\\datos\\sub', lanzar, ENTORNO, 'win32');
    expect(lanzar).toHaveBeenCalledExactlyOnceWith('C:\\Windows\\explorer.exe', [
      '\\\\servidor.local\\datos\\sub',
    ]);
  });

  it('en Linux/macOS lo abre el escritorio como smb://', () => {
    const lanzar = vi.fn();
    abrirRecursoSmbEnExplorador('\\\\nas\\publico', lanzar, ENTORNO, 'linux');
    expect(lanzar).toHaveBeenCalledExactlyOnceWith('/usr/bin/xdg-open', ['smb://nas/publico']);
  });

  it('revalida: ni ruta de dispositivo, ni «..», ni ADS, ni algo que no sea UNC', () => {
    const lanzar = vi.fn();
    for (const mala of [
      'C:\\Windows\\notepad.exe',
      '\\\\?\\C:\\x',
      '\\\\.\\PhysicalDrive0',
      '\\\\servidor\\..\\otro',
      '\\\\servidor\\comp:flujo',
      '\\\\servidor', // falta recurso
      'https://ejemplo.com',
      '',
      7,
      null,
    ]) {
      expect(() => abrirRecursoSmbEnExplorador(mala, lanzar, ENTORNO), String(mala)).toThrowError(
        expect.objectContaining({ codigo: 'red.ruta_invalida' }),
      );
    }
    expect(lanzar).not.toHaveBeenCalled();
  });
});

describe('abrir el FTP del sitio en el Explorador (G1c)', () => {
  it('usa explorer.exe por ruta absoluta con la dirección FTP como único argumento', () => {
    const lanzar = vi.fn();
    abrirFtpEnExplorador('ftp://sitio@127.0.0.1:2121/', lanzar, ENTORNO, 'win32');
    expect(lanzar).toHaveBeenCalledExactlyOnceWith('C:\\Windows\\explorer.exe', [
      'ftp://sitio@127.0.0.1:2121/',
    ]);
  });

  it('revalida: solo ftp con usuario, IPv4 y puerto, sin clave ni opciones', () => {
    const lanzar = vi.fn();
    for (const mala of [
      'https://ejemplo.com',
      'ftp://127.0.0.1:2121/',
      'ftp://u:clave@127.0.0.1:2121/',
      '/e,C:\\Windows',
      'ftp://u@host.com:21/',
      '',
      42,
    ]) {
      expect(() => abrirFtpEnExplorador(mala, lanzar, ENTORNO)).toThrow();
    }
    expect(lanzar).not.toHaveBeenCalled();
  });
});
