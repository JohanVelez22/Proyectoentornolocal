import { describe, expect, it } from 'vitest';
import {
  evaluarPolitica,
  fuentesInstaladas,
  hayNerdFont,
  instalarFuenteMeslo,
  leerPolitica,
  ponerPoliticaCurrentUser,
  powershellSistema,
} from '../src/plataforma/ohMyPoshWin';
import { OhMyPosh } from '../src/herramientas/ohMyPosh';
import { bloquePerfil } from '../src/herramientas/perfilPowerShell';

// G1 (a)/(b): política de ejecución (solo CurrentUser, nunca LocalMachine) y fuente Meslo.
// Todo con dobles: no se lanza PowerShell, no se lee el registro y no se instala nada real.
const ENTORNO = { SystemRoot: 'C:\\Windows', USERPROFILE: 'C:\\Users\\Ana' } as NodeJS.ProcessEnv;
const LISTA_RESTRINGIDA =
  'Efectiva=Restricted\r\nMachinePolicy=Undefined\r\nUserPolicy=Undefined\r\nProcess=Undefined\r\nCurrentUser=Undefined\r\nLocalMachine=Undefined\r\n';

describe('evaluarPolitica', () => {
  it('Restricted sin directiva: bloquea el perfil y se puede corregir en CurrentUser', () => {
    expect(evaluarPolitica(LISTA_RESTRINGIDA)).toEqual({
      efectiva: 'Restricted',
      currentUser: 'Undefined',
      bloquea: true,
      porDirectiva: false,
      puedeCorregir: true,
      rebaja: false,
    });
  });
  it('AllSigned o LocalMachine definido: se puede corregir pero rebaja la seguridad (aviso explícito)', () => {
    const todo = LISTA_RESTRINGIDA.replace('Efectiva=Restricted', 'Efectiva=AllSigned');
    expect(
      evaluarPolitica(todo.replace('CurrentUser=Undefined', 'CurrentUser=AllSigned')),
    ).toMatchObject({
      bloquea: true,
      puedeCorregir: true,
      rebaja: true,
    });
    expect(
      evaluarPolitica(
        LISTA_RESTRINGIDA.replace('LocalMachine=Undefined', 'LocalMachine=Restricted'),
      ),
    ).toMatchObject({ puedeCorregir: true, rebaja: true });
    // Restricted sin nada definido: sin aviso extra.
    expect(evaluarPolitica(LISTA_RESTRINGIDA)?.rebaja).toBe(false);
  });
  it('RemoteSigned no bloquea', () => {
    const r = evaluarPolitica(
      LISTA_RESTRINGIDA.replace('Efectiva=Restricted', 'Efectiva=RemoteSigned'),
    );
    expect(r).toMatchObject({ bloquea: false, puedeCorregir: false });
  });
  it('una directiva de grupo manda: no se ofrece corregir', () => {
    const r = evaluarPolitica(
      LISTA_RESTRINGIDA.replace('MachinePolicy=Undefined', 'MachinePolicy=AllSigned').replace(
        'Efectiva=Restricted',
        'Efectiva=AllSigned',
      ),
    );
    expect(r).toMatchObject({ bloquea: true, porDirectiva: true, puedeCorregir: false });
  });
  it('salida ilegible: null', () => {
    expect(evaluarPolitica('')).toBeNull();
    expect(evaluarPolitica('basura')).toBeNull();
  });
});

describe('leer y poner la política', () => {
  it('leer solo consulta, con la ruta absoluta de PowerShell y -NoProfile', async () => {
    let llamada: { archivo: string; args: string[] } | undefined;
    const r = await leerPolitica(ENTORNO, async (archivo, args) => {
      llamada = { archivo, args };
      return LISTA_RESTRINGIDA;
    });
    expect(r?.bloquea).toBe(true);
    expect(llamada!.archivo).toBe(powershellSistema(ENTORNO));
    expect(llamada!.args).toContain('-NoProfile');
    expect(llamada!.args.join(' ')).not.toMatch(/Set-ExecutionPolicy/);
  });

  it('poner usa -Scope CurrentUser y RemoteSigned, y nunca LocalMachine', async () => {
    let llamada: { archivo: string; args: string[] } | undefined;
    await ponerPoliticaCurrentUser(ENTORNO, async (archivo, args) => {
      llamada = { archivo, args };
      return '';
    });
    const linea = llamada!.args.join(' ');
    expect(llamada!.archivo).toBe(powershellSistema(ENTORNO));
    expect(llamada!.args).toContain('-NoProfile');
    expect(linea).toContain('Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned');
    expect(linea).not.toMatch(/LocalMachine|MachinePolicy/);
  });
});

describe('servicio: corregirPolitica', () => {
  const montar = (sobre: { poner: () => Promise<void>; lectura: () => string }): OhMyPosh =>
    new OhMyPosh({
      documentos: async () => 'C:\\x\\Documents',
      inicio: 'C:\\x',
      instalado: async () => null,
      integridad: async () => 'ausente',
      hayPwsh7: async () => false,
      fuentes: async () => [],
      hayNerdFont,
      politica: async () => evaluarPolitica(sobre.lectura()),
      ponerPolitica: sobre.poner,
    });

  it('sin confirmado === true no cambia nada', async () => {
    let n = 0;
    const omp = montar({ poner: async () => void n++, lectura: () => LISTA_RESTRINGIDA });
    for (const malo of [false, undefined, 1, 'true']) {
      await expect(omp.corregirPolitica(malo as never)).rejects.toMatchObject({
        codigo: 'ia.reglas_sin_confirmar',
      });
    }
    expect(n).toBe(0);
  });

  it('con una directiva de grupo se niega', async () => {
    let n = 0;
    const omp = montar({
      poner: async () => void n++,
      lectura: () => LISTA_RESTRINGIDA.replace('UserPolicy=Undefined', 'UserPolicy=AllSigned'),
    });
    await expect(omp.corregirPolitica(true)).rejects.toMatchObject({
      codigo: 'herramientas.politica_directiva',
    });
    expect(n).toBe(0);
  });

  it('si bloquea y se puede, la cambia y devuelve el estado releído', async () => {
    let cambiada = false;
    const omp = montar({
      poner: async () => void (cambiada = true),
      lectura: () =>
        cambiada
          ? LISTA_RESTRINGIDA.replace('Efectiva=Restricted', 'Efectiva=RemoteSigned')
          : LISTA_RESTRINGIDA,
    });
    const r = await omp.corregirPolitica(true);
    expect(cambiada).toBe(true);
    expect(r?.bloquea).toBe(false);
  });

  it('si ya no bloquea no toca nada', async () => {
    let n = 0;
    const omp = montar({
      poner: async () => void n++,
      lectura: () => LISTA_RESTRINGIDA.replace('Efectiva=Restricted', 'Efectiva=Bypass'),
    });
    await omp.corregirPolitica(true);
    expect(n).toBe(0);
  });
});

describe('el bloque del perfil llama al programa por ruta completa', () => {
  it('define un alias oh-my-posh a la ruta absoluta (sin tocar el PATH)', () => {
    const b = bloquePerfil({ ejecutable: 'C:\\o\\oh-my-posh.exe' });
    expect(b).toContain("Set-Alias -Name oh-my-posh -Value 'C:\\o\\oh-my-posh.exe'");
    expect(b).not.toMatch(/\$env:Path|SetEnvironmentVariable/i);
  });
});

describe('fuentes: registro de usuario y del equipo (solo lectura)', () => {
  it('lee HKCU y HKLM con reg.exe por ruta absoluta y suma nombres y archivos', async () => {
    const llamadas: string[][] = [];
    const nombres = await fuentesInstaladas(ENTORNO, async (archivo, args) => {
      llamadas.push([archivo, ...args]);
      return args.some((a) => a.startsWith('HKCU'))
        ? '\r\nHKEY_CURRENT_USER\\Software\\Microsoft\\Windows NT\\CurrentVersion\\Fonts\r\n    MesloLGM Nerd Font Regular (TrueType)    REG_SZ    C:\\Users\\Ana\\AppData\\Local\\Microsoft\\Windows\\Fonts\\MesloLGMNerdFont-Regular.ttf\r\n'
        : '\r\n    Arial (TrueType)    REG_SZ    arial.ttf\r\n';
    });
    expect(llamadas.every((l) => l[0] === 'C:\\Windows\\System32\\reg.exe')).toBe(true);
    expect(llamadas.map((l) => l[2]).sort()).toEqual([
      'HKCU\\Software\\Microsoft\\Windows NT\\CurrentVersion\\Fonts',
      'HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Fonts',
    ]);
    expect(llamadas.every((l) => l[1] === 'query')).toBe(true);
    expect(hayNerdFont(nombres)).toBe(true);
    expect(nombres).toContain('arial.ttf');
  });
});

describe('instalarFuenteMeslo', () => {
  it('ejecuta solo `font install meslo` del programa verificado, por ruta absoluta', async () => {
    let llamada: { archivo: string; args: string[] } | undefined;
    await instalarFuenteMeslo('C:\\d\\bin\\ohmyposh\\1\\oh-my-posh.exe', async (archivo, args) => {
      llamada = { archivo, args };
      return '';
    });
    expect(llamada).toEqual({
      archivo: 'C:\\d\\bin\\ohmyposh\\1\\oh-my-posh.exe',
      args: ['font', 'install', 'meslo'],
    });
  });
  it('rechaza rutas relativas o de otro programa', async () => {
    for (const mala of ['oh-my-posh.exe', 'C:\\x\\otro.exe', '..\\oh-my-posh.exe']) {
      await expect(instalarFuenteMeslo(mala, async () => '')).rejects.toBeTruthy();
    }
  });
});
