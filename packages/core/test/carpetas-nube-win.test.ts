import { describe, expect, it } from 'vitest';
import {
  detectarCarpetasNubeWin,
  miUnidadDe,
  dropboxDeInfo,
  montajesDrive,
  onedriveDeRegistro,
} from '../src/plataforma/carpetasNubeWin';
import { PlataformaFalsa } from '../src/plataforma/falsa';
import { esSoloNube } from '../src/plataforma/soloNubeWin';

/**
 * Detección de carpetas sincronizadas (G3d) con salidas de `reg.exe` y archivos FALSOS: nunca se
 * lee el registro real ni la carpeta real de OneDrive, Drive o Dropbox.
 */
const REG_ONEDRIVE = `
HKEY_CURRENT_USER\\Software\\Microsoft\\OneDrive\\Accounts\\Personal
    UserFolder    REG_SZ    C:\\Users\\ana\\OneDrive

HKEY_CURRENT_USER\\Software\\Microsoft\\OneDrive\\Accounts\\Business1
    UserFolder    REG_SZ    C:\\Users\\ana\\OneDrive - Empresa
`;
const REG_DRIVE = `
HKEY_CURRENT_USER\\Software\\Google\\DriveFS
    PerAccountPreferences    REG_SZ    {"per_account_preferences":[{"key":"111","value":{"mount_point_path":"G"}}]}
`;

describe('carpetas de OneDrive, Google Drive y Dropbox', () => {
  it('lee cada formato', () => {
    expect(onedriveDeRegistro(REG_ONEDRIVE)).toEqual([
      'C:\\Users\\ana\\OneDrive',
      'C:\\Users\\ana\\OneDrive - Empresa',
    ]);
    expect(montajesDrive(REG_DRIVE)).toEqual(['G:\\']);
    expect(
      montajesDrive(
        'HKEY_LOCAL_MACHINE\\Software\\Google\\DriveFS\n    DefaultMountPoint    REG_SZ    H:\\',
      ),
    ).toEqual(['H:\\']);
    expect(
      dropboxDeInfo('{"personal":{"path":"D:\\\\Dropbox"},"business":{"path":"\\\\\\\\red\\\\x"}}'),
    ).toEqual(['D:\\Dropbox']);
    expect(dropboxDeInfo('no es json')).toEqual([]);
    expect(montajesDrive('    PerAccountPreferences    REG_SZ    {roto')).toEqual([]);
  });

  it('junta entorno, registro e info.json y devuelve solo las carpetas que existen', async () => {
    const existen = new Set(['C:\\Users\\ana\\OneDrive', 'G:\\Mi unidad', 'D:\\Dropbox']);
    const llamadas: string[][] = [];
    const r = await detectarCarpetasNubeWin({
      entorno: {
        SystemRoot: 'C:\\Windows',
        OneDrive: 'C:\\Users\\ana\\OneDrive',
        LOCALAPPDATA: 'C:\\Users\\ana\\AppData\\Local',
      },
      ejecutar: async (_archivo, args) => {
        llamadas.push(args);
        if (args[1]?.includes('OneDrive')) return REG_ONEDRIVE;
        if (args[1] === 'HKCU\\Software\\Google\\DriveFS') return REG_DRIVE;
        return '';
      },
      leer: async (ruta) => {
        if (ruta === 'C:\\Users\\ana\\AppData\\Local\\Dropbox\\info.json') {
          return '{"personal":{"path":"D:\\\\Dropbox"}}';
        }
        throw new Error('no existe');
      },
      esCarpeta: async (r) => existen.has(r),
      listar: async (r) => (r === 'G:\\' ? ['Mi unidad', 'Unidades compartidas'] : []),
    });
    expect(r).toEqual([
      { servicio: 'onedrive', ruta: 'C:\\Users\\ana\\OneDrive' },
      { servicio: 'google-drive', ruta: 'G:\\Mi unidad' },
      { servicio: 'dropbox', ruta: 'D:\\Dropbox' },
    ]);
    // Solo consultas de lectura con reg.exe del sistema.
    for (const a of llamadas) expect(a[0]).toBe('query');
  });

  it('«Mi unidad» se reconoce en cualquier idioma y nunca se sugiere la raíz', async () => {
    const con = (...n: string[]) => miUnidadDe('/x', async () => n);
    expect(await con('.Trash', 'Unidades compartidas', 'Mi unidad')).toBe('Mi unidad');
    expect(await con('Paylaşılan drive', "Drive'ım")).toBe("Drive'ım");
    expect(await con('.shortcut', 'Hifadhi Yangu')).toBe('Hifadhi Yangu');
    expect(await con('A', 'B')).toBeNull();
    expect(await con()).toBeNull();
    expect(await miUnidadDe('/x', () => Promise.reject(new Error('sin permiso')))).toBeNull();
  });

  it('atributos de archivos «solo en la nube» (OneDrive a petición)', () => {
    expect(esSoloNube(0x400000 | 0x20 | 0x400)).toBe(true);
    expect(esSoloNube(0x40000 | 0x10)).toBe(true);
    expect(esSoloNube(0x1000)).toBe(true);
    // Disponible localmente (reparse point sin recall) o archivo normal: se copia.
    expect(esSoloNube(0x20 | 0x400)).toBe(false);
    expect(esSoloNube(0x20)).toBe(false);
    expect(esSoloNube(0xffffffff)).toBe(false);
  });

  it('la plataforma falsa devuelve las que pone la prueba', async () => {
    const p = new PlataformaFalsa();
    expect(await p.carpetasNube()).toEqual([]);
    p.carpetasNubeFalsas = [{ servicio: 'dropbox', ruta: 'X:\\Dropbox' }];
    expect(await p.carpetasNube()).toEqual([{ servicio: 'dropbox', ruta: 'X:\\Dropbox' }]);
  });
});
