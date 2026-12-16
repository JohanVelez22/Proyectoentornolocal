import { describe, expect, it, vi } from 'vitest';
import {
  decodificarSalidaWsl,
  interpretarListaWsl,
  listarWsl,
  type ResultadoWsl,
} from '../src/plataforma/wslWin';
import { Wsl } from '../src/wsl/wsl';

// F12 (idea 25): WSL con salidas simuladas; las pruebas no ejecutan wsl.exe ni abren terminales.
const utf16 = (t: string, bom: boolean): Buffer =>
  Buffer.concat([bom ? Buffer.from([0xff, 0xfe]) : Buffer.alloc(0), Buffer.from(t, 'utf16le')]);

const EN = [
  '  NAME              STATE           VERSION',
  '* Ubuntu-24.04      Running         2',
  '  Debian            Stopped         2',
  '  docker-desktop    Stopped         2',
  '',
].join('\r\n');
const ES = [
  '  NOMBRE            ESTADO          VERSIÓN',
  '* Ubuntu            En ejecución    2',
  '  Alpine            Detenido        1',
  '',
].join('\r\n');

describe('lista de distribuciones', () => {
  it('decodifica UTF-16LE con BOM, sin BOM y UTF-8', () => {
    expect(decodificarSalidaWsl(utf16(EN, true))).toBe(EN);
    expect(decodificarSalidaWsl(utf16(EN, false))).toBe(EN);
    expect(decodificarSalidaWsl(Buffer.from(ES, 'utf8'))).toBe(ES);
  });

  it('interpreta la lista en inglés', () => {
    expect(interpretarListaWsl(EN)).toEqual([
      { nombre: 'Ubuntu-24.04', porDefecto: true, estado: 'Running', version: 2, interna: false },
      { nombre: 'Debian', porDefecto: false, estado: 'Stopped', version: 2, interna: false },
      { nombre: 'docker-desktop', porDefecto: false, estado: 'Stopped', version: 2, interna: true },
    ]);
  });

  it('interpreta la lista localizada (estado de dos palabras, versión 1)', () => {
    expect(interpretarListaWsl(ES)).toEqual([
      { nombre: 'Ubuntu', porDefecto: true, estado: 'En ejecución', version: 2, interna: false },
      { nombre: 'Alpine', porDefecto: false, estado: 'Detenido', version: 1, interna: false },
    ]);
  });

  it('descarta avisos, la cabecera y nombres con caracteres raros', () => {
    expect(
      interpretarListaWsl('Windows Subsystem for Linux has no installed distributions.'),
    ).toEqual([]);
    expect(interpretarListaWsl('  Mala;calc   Running   2')).toEqual([]);
    expect(interpretarListaWsl('')).toEqual([]);
  });

  it('usa wsl.exe de System32 por ruta absoluta con --list --verbose', async () => {
    const ejecutar = vi.fn(async () => ({ codigo: 0, salida: utf16(EN, true) }));
    const r = await listarWsl({ SystemRoot: String.raw`D:\Win` }, () => true, ejecutar);
    expect(ejecutar).toHaveBeenCalledExactlyOnceWith(String.raw`D:\Win\System32\wsl.exe`, [
      '--list',
      '--verbose',
    ]);
    expect(r).toMatchObject({ estado: 'listo', ruta: String.raw`D:\Win\System32\wsl.exe` });
    expect(r.distribuciones).toHaveLength(3);
  });

  it('sin wsl.exe, WSL no está disponible y no se ejecuta nada', async () => {
    const ejecutar = vi.fn();
    expect(await listarWsl({}, () => false, ejecutar)).toEqual({
      estado: 'no-disponible',
      ruta: null,
      distribuciones: [],
    });
    expect(ejecutar).not.toHaveBeenCalled();
  });

  it('con código de salida distinto de cero o error, no hay distribuciones', async () => {
    const msg = utf16('Windows Subsystem for Linux has no installed distributions.', true);
    expect(
      (
        await listarWsl(
          {},
          () => true,
          async () => ({ codigo: 1, salida: msg }),
        )
      ).estado,
    ).toBe('sin-distribuciones');
    expect(
      (
        await listarWsl(
          {},
          () => true,
          async () => {
            throw new Error('x');
          },
        )
      ).estado,
    ).toBe('sin-distribuciones');
  });
});

const RUTA = String.raw`C:\Windows\System32\wsl.exe`;
const LISTO: ResultadoWsl = {
  estado: 'listo',
  ruta: RUTA,
  distribuciones: interpretarListaWsl(EN),
};

function servicio(r: ResultadoWsl = LISTO) {
  const abrirTerminal = vi.fn(async () => undefined);
  const wsl = new Wsl({
    listar: async () => r,
    abrirTerminal,
    inicio: String.raw`C:\Users\yo`,
    terminalPorDefecto: async () => 'windows-terminal',
  });
  return { wsl, abrirTerminal };
}

describe('abrir una terminal en una distribución', () => {
  it('lanza wsl.exe -d <nombre> --cd ~ con la terminal configurada', async () => {
    const { wsl, abrirTerminal } = servicio();
    await wsl.abrir('Debian');
    expect(abrirTerminal).toHaveBeenCalledExactlyOnceWith(String.raw`C:\Users\yo`, {
      comando: [RUTA, '-d', 'Debian', '--cd', '~'],
      terminal: 'windows-terminal',
    });
  });

  it('respeta la terminal pedida', async () => {
    const { wsl, abrirTerminal } = servicio();
    await wsl.abrir('Debian', 'pwsh');
    expect(abrirTerminal).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ terminal: 'pwsh' }),
    );
  });

  it.each([
    ['no está en la lista', 'Fedora'],
    ['es interna de Docker Desktop', 'docker-desktop'],
    ['trae un comando pegado', 'Debian; calc'],
    ['trae otra ruta', '..\\Debian'],
    ['no es texto', 7],
    ['es un objeto', { toString: () => 'Debian' }],
  ])('rechaza una distribución que %s', async (_m, nombre) => {
    const { wsl, abrirTerminal } = servicio();
    await expect(wsl.abrir(nombre)).rejects.toMatchObject({ codigo: 'wsl.distro_invalida' });
    expect(abrirTerminal).not.toHaveBeenCalled();
  });

  it('sin WSL da un error del catálogo y no abre nada', async () => {
    const { wsl, abrirTerminal } = servicio({
      estado: 'no-disponible',
      ruta: null,
      distribuciones: [],
    });
    await expect(wsl.abrir('Debian')).rejects.toMatchObject({ codigo: 'wsl.no_disponible' });
    expect(abrirTerminal).not.toHaveBeenCalled();
  });
});

describe('integración con la terminal externa de Windows', () => {
  it('Windows Terminal recibe wsl.exe como programa y PowerShell lo llama con el operador &', async () => {
    const { abrirTerminalWindows, decodificarComando } =
      await import('../src/plataforma/terminalWin');
    const entorno = {
      SystemRoot: String.raw`C:\Windows`,
      ProgramFiles: String.raw`C:\Program Files`,
      LOCALAPPDATA: String.raw`C:\Users\yo\AppData\Local`,
    };
    const ok = (r: string): boolean =>
      r.endsWith('wt.exe') || r.endsWith('powershell.exe') || r.endsWith('pwsh.exe');
    const llamadas: { cmd: string; args: string[] }[] = [];
    const lanzar = async (cmd: string, args: string[]) => void llamadas.push({ cmd, args });
    const comando = [RUTA, '-d', 'Debian', '--cd', '~'];
    await abrirTerminalWindows(
      String.raw`C:\Users\yo`,
      { comando, terminal: 'windows-terminal' },
      {
        entorno,
        existe: ok,
        lanzar,
        lanzarGui: lanzar,
      },
    );
    expect(llamadas[0]!.args).toEqual(['-w', 'new', '-d', '.', ...comando]);
    llamadas.length = 0;
    await abrirTerminalWindows(
      String.raw`C:\Users\yo`,
      { comando, terminal: 'powershell' },
      {
        entorno,
        existe: ok,
        lanzar,
      },
    );
    const script = decodificarComando(llamadas[0]!.args.at(-1)!);
    expect(script).toContain(`& '${RUTA}' -d Debian --cd '~'`);
  });
});
