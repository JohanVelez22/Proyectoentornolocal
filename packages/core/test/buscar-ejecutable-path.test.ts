import { describe, expect, it } from 'vitest';
import {
  buscarEjecutableEnPath,
  nombreProgramaEnPath,
  separadorDelPath,
} from '../src/plataforma/buscar';

const hay =
  (...rutas: string[]) =>
  (r: string): boolean =>
    rutas.includes(r);

describe('buscar un programa en el PATH de cada sistema', () => {
  it.each(['linux', 'darwin'] as const)('%s: carpetas con «:» y sin .exe', (sistema) => {
    const entorno = { PATH: '/usr/local/bin:/usr/bin' };
    expect(buscarEjecutableEnPath('git', { entorno, existe: hay('/usr/bin/git') }, sistema)).toBe(
      '/usr/bin/git',
    );
    expect(buscarEjecutableEnPath('git', { entorno, existe: () => false }, sistema)).toBeNull();
    expect(separadorDelPath(entorno.PATH, sistema)).toBe(':');
    expect(nombreProgramaEnPath('caddy', entorno.PATH, sistema)).toBe('caddy');
  });

  it('linux: las entradas relativas o vacías no cuentan, aunque el programa esté', () => {
    const vistas: string[] = [];
    const r = buscarEjecutableEnPath(
      'git',
      {
        entorno: { PATH: '.::bin:./x:/usr/bin' },
        existe: (ruta) => {
          vistas.push(ruta);
          return true;
        },
      },
      'linux',
    );
    expect(r).toBe('/usr/bin/git');
    expect(vistas).toEqual(['/usr/bin/git']);
  });

  it('linux: primero el PATH y luego las carpetas extra absolutas', () => {
    const extras = ['C:\\Program Files\\Git\\cmd', '/opt/git/bin'];
    expect(
      buscarEjecutableEnPath('git', { entorno: {}, existe: () => true, extras }, 'linux'),
    ).toBe('/opt/git/bin/git');
  });

  it('windows: carpetas con «;» y .exe', () => {
    const entorno = { Path: '.;C:\\Git\\cmd' };
    expect(
      buscarEjecutableEnPath('git', { entorno, existe: hay('C:\\Git\\cmd\\git.exe') }, 'win32'),
    ).toBe('C:\\Git\\cmd\\git.exe');
    expect(separadorDelPath(entorno.Path, 'win32')).toBe(';');
    expect(nombreProgramaEnPath('caddy', entorno.Path, 'win32')).toBe('caddy.exe');
  });
});
