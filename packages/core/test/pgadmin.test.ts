import { describe, expect, it } from 'vitest';
import { estadoPgAdmin, rutasPgAdmin, type DepsEstadoPgAdmin } from '../src/bd/pgadmin';

const BIN = 'C:\\WolfCoreDev\\bin\\postgresql\\16.2';

function deps(parcial: Partial<DepsEstadoPgAdmin>): DepsEstadoPgAdmin {
  return {
    sistema: 'win32',
    binPostgres: BIN,
    existe: () => Promise.resolve(true),
    enPath: () => Promise.resolve(null),
    ...parcial,
  };
}

describe('rutasPgAdmin', () => {
  it('pide la ventana, su Python y el servidor, y no el default_app.asar', () => {
    const r = rutasPgAdmin(BIN);
    expect(r.exe.endsWith('pgAdmin4.exe')).toBe(true);
    expect(r.necesarios).toHaveLength(4);
    expect(r.necesarios.every((x) => x.includes('pgsql') && x.includes('pgAdmin 4'))).toBe(true);
    expect(r.necesarios.some((x) => x.endsWith('.asar'))).toBe(false);
  });
});

describe('estadoPgAdmin', () => {
  it('Windows con todo: listo, con la ruta del exe', async () => {
    const e = await estadoPgAdmin(deps({}));
    expect(e.estado).toBe('listo');
    if (e.estado === 'listo') expect(e.ruta.endsWith('pgAdmin4.exe')).toBe(true);
  });

  it('Windows sin default_app.asar: listo igual (pgAdmin abre sin él)', async () => {
    const e = await estadoPgAdmin(
      deps({ existe: (r) => Promise.resolve(!r.endsWith('default_app.asar')) }),
    );
    expect(e.estado).toBe('listo');
  });

  it.each(['package.json', 'python.exe', 'pgAdmin4.py'])('Windows sin %s: reparar', async (f) => {
    const e = await estadoPgAdmin(deps({ existe: (r) => Promise.resolve(!r.endsWith(f)) }));
    expect(e.estado).toBe('reparar');
  });

  it('Windows sin el ejecutable: reparar', async () => {
    const e = await estadoPgAdmin(deps({ existe: () => Promise.resolve(false) }));
    expect(e.estado).toBe('reparar');
  });

  it('Windows sin PostgreSQL instalado: no_disponible', async () => {
    const e = await estadoPgAdmin(deps({ binPostgres: null }));
    expect(e.estado).toBe('no_disponible');
  });

  const nada = () => Promise.resolve(false);

  it('Linux con pgadmin4 en el PATH: sistema, con su ruta', async () => {
    const e = await estadoPgAdmin(
      deps({ sistema: 'linux', existe: nada, enPath: () => Promise.resolve('/usr/bin/pgadmin4') }),
    );
    expect(e).toEqual({ estado: 'sistema', ruta: '/usr/bin/pgadmin4' });
  });

  it.each([
    ['linux', '/usr/pgadmin4/bin/pgadmin4'],
    ['darwin', '/Applications/pgAdmin 4.app/Contents/MacOS/pgAdmin 4'],
  ] as const)('%s con el paquete oficial, que no está en el PATH: sistema', async (so, ruta) => {
    const e = await estadoPgAdmin(
      deps({ sistema: so, existe: (r) => Promise.resolve(r === ruta) }),
    );
    expect(e).toEqual({ estado: 'sistema', ruta });
  });

  it('macOS sin pgAdmin: no_disponible', async () => {
    const e = await estadoPgAdmin(deps({ sistema: 'darwin', existe: nada }));
    expect(e.estado).toBe('no_disponible');
  });

  it('fuera de Windows no mira dentro de la instalación de PostgreSQL', async () => {
    const vistas: string[] = [];
    const existe = (r: string) => (vistas.push(r), Promise.resolve(false));
    const e = await estadoPgAdmin(deps({ sistema: 'linux', existe }));
    expect(e.estado).toBe('no_disponible');
    expect(vistas.some((r) => r.includes('postgresql'))).toBe(false);
  });
});
