import { describe, expect, it } from 'vitest';
import path from 'node:path';
import {
  estadoDbeaver,
  rutaDbeaver,
  rutaDbeaverWin,
  type DepsEstadoDbeaver,
} from '../src/herramientas/dbeaver';

function deps(p: Partial<DepsEstadoDbeaver>): DepsEstadoDbeaver {
  return {
    sistema: 'win32',
    arm: false,
    hayJava: false,
    binDbeaver: null,
    existe: () => false,
    enPath: () => null,
    ...p,
  };
}

describe('estadoDbeaver', () => {
  it('Windows sin instalar: ofrece Instalar', () => {
    expect(estadoDbeaver(deps({ sistema: 'win32', binDbeaver: null }))).toEqual({
      estado: 'instalar',
    });
  });

  it('en Windows no mira el PATH (no cae a «sistema»)', () => {
    const r = estadoDbeaver(
      deps({ sistema: 'win32', binDbeaver: null, enPath: () => 'C:\\x\\dbeaver.exe' }),
    );
    expect(r).toEqual({ estado: 'instalar' });
  });

  it('Windows instalado y con el ejecutable: listo con su ruta', () => {
    const dir = 'C:\\WolfCore\\bin\\dbeaver\\25.1.5';
    const r = estadoDbeaver(
      deps({ sistema: 'win32', binDbeaver: dir, existe: (x) => x === rutaDbeaverWin(dir) }),
    );
    expect(r).toEqual({ estado: 'listo', ruta: rutaDbeaverWin(dir) });
  });

  it('Windows con la carpeta pero sin el ejecutable: ofrece Reparar', () => {
    expect(
      estadoDbeaver(
        deps({ sistema: 'win32', binDbeaver: 'C:\\x\\dbeaver\\25.1.5', existe: () => false }),
      ),
    ).toEqual({ estado: 'reparar' });
  });

  it('Linux con dbeaver del sistema en el PATH: lo abre (sin instalar otra copia)', () => {
    expect(
      estadoDbeaver(
        deps({ sistema: 'linux', enPath: (n) => (n === 'dbeaver' ? '/usr/bin/dbeaver' : null) }),
      ),
    ).toEqual({ estado: 'sistema', ruta: '/usr/bin/dbeaver' });
  });

  it('Linux x64 sin dbeaver del sistema: ofrece Instalar desde el catálogo', () => {
    expect(estadoDbeaver(deps({ sistema: 'linux', arm: false, enPath: () => null }))).toEqual({
      estado: 'instalar',
    });
  });

  it('Linux ARM sin Java y sin dbeaver del sistema: avisa de que falta Java', () => {
    expect(
      estadoDbeaver(deps({ sistema: 'linux', arm: true, hayJava: false, enPath: () => null })),
    ).toEqual({ estado: 'sin_java' });
  });

  it('Linux ARM con Java: ofrece Instalar (la compilación nojdk + Java del sistema)', () => {
    expect(
      estadoDbeaver(deps({ sistema: 'linux', arm: true, hayJava: true, enPath: () => null })),
    ).toEqual({ estado: 'instalar' });
  });

  it('macOS sin dbeaver del sistema: ofrece Instalar (dmg)', () => {
    expect(estadoDbeaver(deps({ sistema: 'darwin', enPath: () => null }))).toEqual({
      estado: 'instalar',
    });
  });

  it('macOS instalado por el catálogo: listo con el binario dentro de DBeaver.app', () => {
    const dir = '/Datos/bin/dbeaver/25.1.5';
    const exe = rutaDbeaver(dir, 'darwin');
    expect(exe).toBe(path.join(dir, 'DBeaver.app', 'Contents', 'MacOS', 'dbeaver'));
    const r = estadoDbeaver(deps({ sistema: 'darwin', binDbeaver: dir, existe: (x) => x === exe }));
    expect(r).toEqual({ estado: 'listo', ruta: exe });
  });

  it('Linux instalado por el catálogo: listo con el binario dbeaver de la carpeta', () => {
    const dir = '/Datos/bin/dbeaver/25.1.5';
    const exe = rutaDbeaver(dir, 'linux');
    expect(exe).toBe(path.join(dir, 'dbeaver'));
    const r = estadoDbeaver(deps({ sistema: 'linux', binDbeaver: dir, existe: (x) => x === exe }));
    expect(r).toEqual({ estado: 'listo', ruta: exe });
  });
});
