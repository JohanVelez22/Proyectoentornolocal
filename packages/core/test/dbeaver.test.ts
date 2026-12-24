import { describe, expect, it } from 'vitest';
import { estadoDbeaver, rutaDbeaverWin, type DepsEstadoDbeaver } from '../src/herramientas/dbeaver';

function deps(p: Partial<DepsEstadoDbeaver>): DepsEstadoDbeaver {
  return {
    sistema: 'win32',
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

  it('Linux con dbeaver del sistema en el PATH: lo abre', () => {
    expect(
      estadoDbeaver(
        deps({ sistema: 'linux', enPath: (n) => (n === 'dbeaver' ? '/usr/bin/dbeaver' : null) }),
      ),
    ).toEqual({ estado: 'sistema', ruta: '/usr/bin/dbeaver' });
  });

  it('Linux sin dbeaver del sistema: no disponible (aviso a dbeaver.io)', () => {
    expect(estadoDbeaver(deps({ sistema: 'linux', enPath: () => null }))).toEqual({
      estado: 'no_disponible',
    });
  });

  it('macOS sin dbeaver del sistema: no disponible', () => {
    expect(estadoDbeaver(deps({ sistema: 'darwin', enPath: () => null }))).toEqual({
      estado: 'no_disponible',
    });
  });

  it('en Windows no mira el PATH (no cae a «sistema»)', () => {
    const r = estadoDbeaver(
      deps({ sistema: 'win32', binDbeaver: null, enPath: () => '/usr/bin/dbeaver' }),
    );
    expect(r).toEqual({ estado: 'instalar' });
  });
});
