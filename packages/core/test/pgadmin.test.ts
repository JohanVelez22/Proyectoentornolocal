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
  it('arma el exe y el .asar dentro de pgsql/pgAdmin 4/runtime', () => {
    const r = rutasPgAdmin(BIN);
    expect(r.exe.endsWith('pgAdmin4.exe')).toBe(true);
    expect(r.exe.includes('pgAdmin 4')).toBe(true);
    expect(r.exe.includes('pgsql')).toBe(true);
    expect(r.asar.endsWith('default_app.asar')).toBe(true);
    expect(r.asar.includes('resources')).toBe(true);
  });
});

describe('estadoPgAdmin', () => {
  it('Windows con exe y .asar: listo, con la ruta del exe', async () => {
    const e = await estadoPgAdmin(deps({}));
    expect(e.estado).toBe('listo');
    if (e.estado === 'listo') expect(e.ruta.endsWith('pgAdmin4.exe')).toBe(true);
  });

  it('Windows sin el .asar: reparar', async () => {
    const e = await estadoPgAdmin(
      deps({ existe: (r) => Promise.resolve(!r.endsWith('default_app.asar')) }),
    );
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

  it('Linux con pgadmin4 en el PATH: sistema, con su ruta', async () => {
    const e = await estadoPgAdmin(
      deps({
        sistema: 'linux',
        binPostgres: null,
        enPath: () => Promise.resolve('/usr/bin/pgadmin4'),
      }),
    );
    expect(e.estado).toBe('sistema');
    if (e.estado === 'sistema') expect(e.ruta).toBe('/usr/bin/pgadmin4');
  });

  it('macOS sin pgadmin4: no_disponible', async () => {
    const e = await estadoPgAdmin(deps({ sistema: 'darwin', binPostgres: null }));
    expect(e.estado).toBe('no_disponible');
  });

  it('fuera de Windows no mira la instalación del zip (usa solo el PATH)', async () => {
    let miro = false;
    const e = await estadoPgAdmin(
      deps({
        sistema: 'linux',
        existe: () => {
          miro = true;
          return Promise.resolve(true);
        },
        enPath: () => Promise.resolve(null),
      }),
    );
    expect(e.estado).toBe('no_disponible');
    expect(miro).toBe(false);
  });
});
