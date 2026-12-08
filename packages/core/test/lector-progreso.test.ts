import { describe, expect, it } from 'vitest';
import {
  aBytes,
  crearLectorProgreso,
  faseDeLinea,
  sinAnsi,
} from '../src/herramientas/lectorProgreso';
import { AppsWinget, type EjecutarWinget } from '../src/plataforma/appsWingetWin';
import { LmStudioLocal } from '../src/ia/lmStudioLocal';
import type { AvanceHerramienta } from '../src/herramientas/lectorProgreso';

const ESC = '\u001b';

describe('lector de progreso de winget', () => {
  it('lee la barra de bloques con su porcentaje (con colores ANSI y retorno de carro)', () => {
    const l = crearLectorProgreso();
    const a = l.alimentar(`${ESC}[?25l\r  ${ESC}[1m██████████▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒  45%${ESC}[0m\r`);
    expect(a).toMatchObject({ fase: 'descargando', porcentaje: 45 });
  });

  it('lee los bytes «12.3 MB / 120 MB» y calcula el porcentaje', () => {
    const l = crearLectorProgreso();
    const a = l.alimentar('  ███▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒  12.3 MB / 120 MB\r');
    expect(a?.fase).toBe('descargando');
    expect(a?.hecho).toBe(aBytes('12.3', 'MB'));
    expect(a?.total).toBe(aBytes('120', 'MB'));
    expect(a?.porcentaje).toBe(10);
  });

  it('sigue el flujo completo de una instalación (inglés)', () => {
    const l = crearLectorProgreso();
    const vistos: AvanceHerramienta[] = [];
    const salida = [
      'Found Git [Git.Git] Version 2.47.1\n',
      'This application is licensed to you by its owner.\n',
      'Downloading https://github.com/git-for-windows/git/releases/download/v2.47.1.windows.1/Git-2.47.1-64-bit.exe\n',
      '  ██████████████████████████████  32.5 MB / 65.0 MB\r',
      '  ██████████████████████████████  65.0 MB / 65.0 MB\r\n',
      'Successfully verified installer hash\n',
      'Starting package install...\n',
      '  ██████████████████████████████  100%\r\n',
      'Successfully installed\n',
    ];
    for (const t of salida) {
      const a = l.alimentar(t);
      if (a) vistos.push(a);
    }
    expect(vistos.map((v) => v.fase)).toEqual([
      'descargando',
      'descargando',
      'descargando',
      'verificando',
      'instalando',
      'instalando',
    ]);
    expect(vistos[1]).toMatchObject({ porcentaje: 50 });
    expect(vistos[2]).toMatchObject({ porcentaje: 100 });
    // Al pasar de fase las cifras de la anterior no se arrastran.
    expect(vistos[3]).toMatchObject({ fase: 'verificando', porcentaje: null, hecho: null });
    expect(vistos[5]).toMatchObject({ fase: 'instalando', porcentaje: 100 });
  });

  it('entiende winget en español', () => {
    const l = crearLectorProgreso();
    expect(l.alimentar('Descargando https://ejemplo.org/x.exe\n')?.fase).toBe('descargando');
    expect(l.alimentar('Se comprobó correctamente el hash del instalador\n')?.fase).toBe(
      'verificando',
    );
    expect(l.alimentar('Iniciando la instalación del paquete...\n')?.fase).toBe('instalando');
  });

  it('une una línea cortada entre dos trozos', () => {
    const l = crearLectorProgreso();
    expect(l.alimentar('  ██████████▒▒▒▒▒▒  4')).toBeNull();
    expect(l.alimentar('5%\r')).toMatchObject({ porcentaje: 45 });
  });

  it('una barra redibujada sin salto de línea cuenta enseguida', () => {
    const l = crearLectorProgreso();
    expect(l.alimentar('\r  ████▒▒▒▒▒▒▒▒  8.0 MB / 40 MB')).toMatchObject({ porcentaje: 20 });
  });

  it('ignora el ruido (el girador de winget, líneas vacías) sin inventar un porcentaje', () => {
    const l = crearLectorProgreso();
    expect(l.alimentar('\r-\r\\\r|\r/\r   \r\n')).toBeNull();
    expect(l.actual()).toEqual({ fase: 'preparando', porcentaje: null, hecho: null, total: null });
  });

  it('no repite el mismo avance', () => {
    const l = crearLectorProgreso();
    expect(l.alimentar('  ███▒▒▒  30%\r')).not.toBeNull();
    expect(l.alimentar('  ███▒▒▒  30%\r')).toBeNull();
  });

  it('descarta un porcentaje fuera de 0 a 100', () => {
    const l = crearLectorProgreso();
    expect(l.alimentar('  ███▒▒▒  250%\r')?.porcentaje ?? null).toBeNull();
  });

  it('las funciones auxiliares', () => {
    expect(sinAnsi(`${ESC}[31mrojo${ESC}[0m`)).toBe('rojo');
    expect(faseDeLinea('Downloading x')).toBe('descargando');
    expect(faseDeLinea('npm warn deprecated')).toBeNull();
    expect(aBytes('1,5', 'GB')).toBe(Math.round(1.5 * 1024 ** 3));
  });
});

describe('AppsWinget: el avance llega mientras se instala', () => {
  it('avisa con la clave winget:<app> y deja de avisar si no hay quien escuche', async () => {
    const avisos: { clave: string; a: AvanceHerramienta }[] = [];
    const ejecutar: EjecutarWinget = async (_f, _a, _p, alAvance) => {
      alAvance?.({ fase: 'descargando', porcentaje: 40, hecho: 4, total: 10 });
      return { codigo: 0, salida: 'ok' };
    };
    const apps = new AppsWinget({
      winget: () => 'C:\\winget.exe',
      ejecutar,
      alAvance: (clave, a) => avisos.push({ clave, a }),
    });
    await apps.instalar('git', true);
    expect(avisos.map((x) => x.clave)).toEqual(['winget:git', 'winget:git']);
    expect(avisos[0]!.a.fase).toBe('preparando');
    expect(avisos[1]!.a.porcentaje).toBe(40);

    let recibioCallback = true;
    const sin = new AppsWinget({
      winget: () => 'C:\\winget.exe',
      ejecutar: async (_f, _a, _p, alAvance) => {
        recibioCallback = alAvance !== undefined;
        return { codigo: 0, salida: '' };
      },
    });
    await sin.instalar('git', true);
    expect(recibioCallback).toBe(false);
  });
});

describe('LM Studio: abrir la aplicación', () => {
  const base = {
    existe: async (r: string) => r.endsWith('LM Studio.exe'),
    ejecutar: async () => ({ codigo: 0, salida: '' }),
    fetch: (async () => {
      throw new Error('sin red');
    }) as never,
  };

  it('abre solo el .exe de su instalación y solo cuando se pide', async () => {
    const abiertos: string[] = [];
    const lm = new LmStudioLocal({
      ...base,
      rutas: () => ({
        apps: ['C:\\Users\\x\\AppData\\Local\\Programs\\LM Studio\\LM Studio.exe'],
        lms: 'C:\\Users\\x\\.lmstudio\\bin\\lms.exe',
      }),
      abrirPrograma: async (r) => void abiertos.push(r),
    });
    expect(abiertos).toEqual([]);
    await lm.abrir();
    expect(abiertos).toEqual(['C:\\Users\\x\\AppData\\Local\\Programs\\LM Studio\\LM Studio.exe']);
  });

  it('sin la aplicación (o sin lanzador) da el error del catálogo', async () => {
    const lm = new LmStudioLocal({
      ...base,
      existe: async () => false,
      rutas: () => ({ apps: ['C:\\LM Studio.exe'], lms: null }),
      abrirPrograma: async () => undefined,
    });
    await expect(lm.abrir()).rejects.toMatchObject({ codigo: 'ia.lmstudio_sin_app' });
  });

  it('si el sistema no puede lanzarla, también', async () => {
    const lm = new LmStudioLocal({
      ...base,
      rutas: () => ({ apps: ['C:\\LM Studio\\LM Studio.exe'], lms: null }),
      abrirPrograma: async () => {
        throw new Error('EACCES');
      },
    });
    await expect(lm.abrir()).rejects.toMatchObject({ codigo: 'ia.lmstudio_sin_app' });
  });
});
