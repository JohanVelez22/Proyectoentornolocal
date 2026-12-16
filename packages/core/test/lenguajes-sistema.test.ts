import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import {
  carpetasDelPath,
  detectarLenguajesSistema,
  DetectorLenguajesSistema,
  esCarpetaAliasTienda,
  LENGUAJES_DETECTABLES,
  localizarLenguaje,
  versionDeSalida,
  VERSIONES_EN_PARALELO,
  type DepsLenguajesSistema,
} from '../src/plataforma/lenguajesSistema';

/**
 * Detector de lenguajes del sistema, con dobles: ni se lee el disco real ni se lanza ningún
 * proceso. Las rutas se arman con `path` para que la prueba valga en los tres sistemas.
 */
const RAIZ = path.resolve('/equipo');
const dir = (...p: string[]): string => path.join(RAIZ, ...p);
const WIN = process.platform === 'win32';
const bin = (nombre: string): string => (WIN ? `${nombre}.exe` : nombre);
const python = WIN ? 'python.exe' : 'python3';

function dobles(
  archivos: Record<string, number>,
  opciones: Partial<DepsLenguajesSistema> & { salidas?: Record<string, string | null> } = {},
): DepsLenguajesSistema & { ejecutar: ReturnType<typeof vi.fn> } {
  const { salidas = {}, ...resto } = opciones;
  return {
    env: { PATH: [dir('nodejs'), dir('py'), dir('wolf', 'bin', 'go')].join(path.delimiter) },
    tamano: async (ruta) => archivos[ruta] ?? null,
    subcarpetas: async () => [],
    propias: [dir('wolf')],
    ...resto,
    ejecutar: vi.fn(async (ruta: string) => salidas[ruta] ?? null),
  };
}

describe('lenguajes del sistema: piezas', () => {
  it('saca la versión de las salidas habituales y da null si no hay ninguna', () => {
    expect(versionDeSalida('v22.3.0\n')).toBe('22.3.0');
    expect(versionDeSalida('Python 3.12.4')).toBe('3.12.4');
    expect(versionDeSalida('go version go1.22.4 windows/amd64')).toBe('1.22.4');
    expect(versionDeSalida('\nopenjdk version "21.0.3" 2024-04-16 LTS')).toBe('21.0.3');
    expect(versionDeSalida('rustc 1.79.0 (129f3b996 2024-06-10)')).toBe('1.79.0');
    expect(versionDeSalida('8.0.301')).toBe('8.0.301');
    expect(versionDeSalida('no se reconoce')).toBeNull();
    expect(versionDeSalida('')).toBeNull();
    expect(versionDeSalida(null)).toBeNull();
  });

  it('del PATH solo valen las carpetas absolutas, sin repetir: ni «.», ni relativas, ni vacías', () => {
    const env = {
      PATH: ['.', '', 'relativa', dir('a'), `"${dir('b')}"`, dir('a'), path.join('x', 'y')].join(
        path.delimiter,
      ),
    };
    expect(carpetasDelPath(env)).toEqual([dir('a'), dir('b')]);
    expect(carpetasDelPath({})).toEqual([]);
  });

  it('reconoce la carpeta de alias de la Tienda de Microsoft', () => {
    expect(
      esCarpetaAliasTienda('C:\\Users\\ana\\AppData\\Local\\Microsoft\\WindowsApps\\python.exe'),
    ).toBe(true);
    expect(esCarpetaAliasTienda('C:\\Python312\\python.exe')).toBe(false);
  });
});

describe('lenguajes del sistema: localizar', () => {
  it('devuelve la ruta absoluta del ejecutable de la primera carpeta del PATH que lo tiene', async () => {
    const d = dobles({ [dir('nodejs', bin('node'))]: 1000 });
    expect(await localizarLenguaje('node', d)).toBe(dir('nodejs', bin('node')));
    expect(await localizarLenguaje('ruby', d)).toBeNull();
  });

  it('lo que vive en las carpetas de WolfCore Dev no es «del sistema»', async () => {
    const d = dobles({ [dir('wolf', 'bin', 'go', bin('go'))]: 1000 });
    expect(await localizarLenguaje('go', d)).toBeNull();
  });

  it('descarta el alias vacío de la Tienda y sigue con la siguiente carpeta', async () => {
    const alias = dir('Microsoft', 'WindowsApps');
    const d = dobles(
      { [path.join(alias, python)]: 0, [dir('py', python)]: 90_000 },
      { env: { PATH: [alias, dir('py')].join(path.delimiter) } },
    );
    expect(await localizarLenguaje('python', d)).toBe(dir('py', python));
    const soloAlias = dobles(
      { [path.join(alias, python)]: 0 },
      { env: { PATH: alias }, propias: [] },
    );
    expect(await localizarLenguaje('python', soloAlias)).toBeNull();
  });

  it('mira también las rutas de instalación habituales (con comodín de versión)', async () => {
    const programas = dir('Local', 'Programs', 'Python');
    const d = dobles(
      { [path.join(programas, 'Python312', python)]: 90_000 },
      {
        env: { PATH: '', LOCALAPPDATA: dir('Local') },
        subcarpetas: async (c) => (c === programas ? ['Launcher', 'Python311', 'Python312'] : []),
      },
    );
    expect(await localizarLenguaje('python', d)).toBe(path.join(programas, 'Python312', python));
  });
});

describe('lenguajes del sistema: detectar', () => {
  it('lee la versión por la ruta absoluta y, si no responde, queda como desconocida', async () => {
    const node = dir('nodejs', bin('node'));
    const py = dir('py', python);
    const d = dobles(
      { [node]: 1000, [py]: 1000 },
      { salidas: { [node]: 'v22.3.0\n', [py]: null } },
    );
    expect(await detectarLenguajesSistema(d)).toEqual([
      { servicio: 'node', ruta: node, version: '22.3.0' },
      { servicio: 'python', ruta: py, version: null },
    ]);
    for (const [ruta] of d.ejecutar.mock.calls) expect(path.isAbsolute(ruta as string)).toBe(true);
    expect(d.ejecutar).toHaveBeenCalledWith(node, ['--version']);
  });

  it('un fallo al ejecutar no rompe la detección de los demás', async () => {
    const node = dir('nodejs', bin('node'));
    const d = dobles({ [node]: 1000 });
    d.ejecutar.mockRejectedValue(new Error('EACCES'));
    expect(await detectarLenguajesSistema(d)).toEqual([
      { servicio: 'node', ruta: node, version: null },
    ]);
  });

  it.runIf(WIN)('los lanzadores por lotes se informan sin ejecutarlos', async () => {
    const mvn = dir('maven', 'mvn.cmd');
    const d = dobles({ [mvn]: 500 }, { env: { PATH: dir('maven') } });
    expect(await detectarLenguajesSistema(d)).toEqual([
      { servicio: 'maven', ruta: mvn, version: null },
    ]);
    expect(d.ejecutar).not.toHaveBeenCalled();
  });

  it('nunca consulta más ejecutables a la vez que el límite', async () => {
    const carpeta = dir('todo');
    const archivos: Record<string, number> = {};
    for (const n of [
      'node',
      'java',
      'dotnet',
      'go',
      'rustc',
      'bun',
      'deno',
      'zig',
      'dart',
      'ruby',
    ]) {
      archivos[path.join(carpeta, bin(n))] = 1000;
    }
    let activos = 0;
    let maximo = 0;
    const d = dobles(archivos, { env: { PATH: carpeta } });
    d.ejecutar.mockImplementation(async () => {
      activos++;
      maximo = Math.max(maximo, activos);
      await new Promise((r) => setTimeout(r, 5));
      activos--;
      return '1.2.3';
    });
    const r = await detectarLenguajesSistema(d);
    expect(r).toHaveLength(10);
    expect(maximo).toBeGreaterThan(1);
    expect(maximo).toBeLessThanOrEqual(VERSIONES_EN_PARALELO);
    // El resultado conserva el orden de la lista, no el de llegada.
    const orden = r.map((x) => LENGUAJES_DETECTABLES.indexOf(x.servicio));
    expect(orden).toEqual([...orden].sort((a, b) => a - b));
  });
});

describe('lenguajes del sistema: caché', () => {
  it('responde de la caché hasta que caduca, comparte la pasada en curso y admite refrescar', async () => {
    const node = dir('nodejs', bin('node'));
    let reloj = 1000;
    const d = dobles({ [node]: 1000 }, { salidas: { [node]: 'v22.3.0' }, ahora: () => reloj });
    const detector = new DetectorLenguajesSistema(d, 60_000);
    const [a, b] = await Promise.all([detector.detectar(), detector.detectar()]);
    expect(a).toBe(b);
    expect(d.ejecutar).toHaveBeenCalledTimes(1);
    reloj += 30_000;
    await detector.detectar();
    expect(d.ejecutar).toHaveBeenCalledTimes(1);
    await detector.detectar(true);
    expect(d.ejecutar).toHaveBeenCalledTimes(2);
    reloj += 61_000;
    await detector.detectar();
    expect(d.ejecutar).toHaveBeenCalledTimes(3);
  });
});
