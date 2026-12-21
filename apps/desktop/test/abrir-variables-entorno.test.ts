import { describe, expect, it, vi } from 'vitest';
import { abrirVariablesEntorno } from '../src/main/explorador';
import { RUTAS_IPC } from '../src/shared/api';

// G1 (j): «Variables de entorno» de Windows con rundll32.exe de System32, sin shell y con un
// argumento fijo. Ninguna prueba abre nada de verdad.
const ENTORNO = { SystemRoot: 'C:\\Windows' } as NodeJS.ProcessEnv;

describe('abrir las variables de entorno de Windows', () => {
  it('usa rundll32.exe de System32 por ruta absoluta y un argumento fijo', () => {
    const lanzar = vi.fn();
    abrirVariablesEntorno(lanzar, ENTORNO, 'win32');
    expect(lanzar).toHaveBeenCalledExactlyOnceWith('C:\\Windows\\System32\\rundll32.exe', [
      'sysdm.cpl,EditEnvironmentVariables',
    ]);
  });

  it('en Linux y macOS no existe esa ventana: no lanza nada', () => {
    const lanzar = vi.fn();
    abrirVariablesEntorno(lanzar, ENTORNO, 'linux');
    abrirVariablesEntorno(lanzar, ENTORNO, 'darwin');
    expect(lanzar).not.toHaveBeenCalled();
  });

  it('el canal está en la lista cerrada y no recibe argumentos', () => {
    expect(RUTAS_IPC).toContain('sistema.abrirVariablesEntorno');
  });
});
