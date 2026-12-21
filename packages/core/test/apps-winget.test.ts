import { describe, expect, it, vi } from 'vitest';
import {
  APPS_AGENTES_GUI,
  APPS_WINGET,
  AppsWinget,
  IDS_APP_WINGET,
  ID_WINGET_VALIDO,
  WINGET_SIN_ACTUALIZACION,
  WINGET_YA_INSTALADO,
  argsAppWinget,
  comandoAppWinget,
  interpretarSalidaWinget,
  leerListaWinget,
  type EjecutarWinget,
} from '../src/plataforma/appsWingetWin';
import { AGENTES } from '../src/agentes/agentes';
import { ErrorWolf } from '../src/errores';

/**
 * Instalaciones con UN botón por winget (P2): catálogo cerrado, comando exacto con los acuerdos,
 * `confirmado === true`, winget por ruta absoluta y nada instalado de verdad (ejecutor falso).
 */
const WINGET = 'C:\\Users\\ana\\AppData\\Local\\Microsoft\\WindowsApps\\winget.exe';

function crear(codigo = 0, salida = 'ok', winget: string | null = WINGET) {
  const ejecutar = vi.fn<EjecutarWinget>(async () => ({ codigo, salida }));
  return { apps: new AppsWinget({ winget: () => winget, ejecutar }), ejecutar };
}

describe('catálogo de apps de winget', () => {
  it('los ids son los comprobados en microsoft/winget-pkgs y tienen forma válida', () => {
    expect(Object.fromEntries(IDS_APP_WINGET.map((id) => [id, APPS_WINGET[id].winget]))).toEqual({
      pwsh: 'Microsoft.PowerShell',
      git: 'Git.Git',
      lmstudio: 'ElementLabs.LMStudio',
      opencodeDesktop: 'Anomaly.OpenCode.Desktop',
      claudeDesktop: 'Anthropic.Claude',
      antigravity: 'Google.Antigravity',
      antigravityCli: 'Google.AntigravityCLI',
      podman: 'RedHat.Podman',
      dockerDesktop: 'Docker.DockerDesktop',
      gh: 'GitHub.cli',
    });
    for (const id of IDS_APP_WINGET)
      expect(ID_WINGET_VALIDO.test(APPS_WINGET[id].winget)).toBe(true);
    expect(APPS_AGENTES_GUI).toEqual(['opencodeDesktop', 'claudeDesktop', 'antigravity']);
  });

  it('origen winget, id exacto, sin preguntas y --scope user solo si hay instalador de usuario', () => {
    const git = argsAppWinget('git');
    expect(git.slice(0, 6)).toEqual([
      'install',
      '--id',
      'Git.Git',
      '--exact',
      '--source',
      'winget',
    ]);
    expect(git).toContain('--disable-interactivity');
    expect(git.join(' ')).toContain('--scope user');
    // PowerShell 7 es un MSIX por usuario sin alcance declarado: sin --scope.
    expect(argsAppWinget('pwsh', 'upgrade')).not.toContain('--scope');
    expect(argsAppWinget('pwsh', 'upgrade')[0]).toBe('upgrade');
    // Los motores de contenedores son de alcance de equipo: sin --scope (winget pide el permiso).
    expect(argsAppWinget('podman')).not.toContain('--scope');
    expect(argsAppWinget('dockerDesktop')).not.toContain('--scope');
  });

  it('el comando que se enseña es el que se ejecuta y avisa de los acuerdos', () => {
    const c = comandoAppWinget('lmstudio');
    expect(c.texto).toBe(`winget ${argsAppWinget('lmstudio').join(' ')}`);
    expect(c.acuerdos).toEqual({
      nombre: 'LM Studio',
      id: 'ElementLabs.LMStudio',
      comando: c.texto,
    });
    expect(c.texto).toContain('--accept-package-agreements');
  });

  it('Antigravity CLI se instala con winget; Hermes sigue con su guía', () => {
    expect(AGENTES.antigravity.winget).toBe('antigravityCli');
    expect(AGENTES.hermes.winget).toBeUndefined();
    expect(AGENTES.hermes.paquete).toBeNull();
  });
});

describe('AppsWinget.instalar', () => {
  it('sin confirmado === true no ejecuta nada', async () => {
    const { apps, ejecutar } = crear();
    for (const c of [undefined, 'true', 1, false]) {
      await expect(apps.instalar('git', c)).rejects.toMatchObject({
        codigo: 'herramientas.config_sin_confirmar',
      });
    }
    expect(ejecutar).not.toHaveBeenCalled();
  });

  it('una app fuera del catálogo no llega a winget', async () => {
    const { apps, ejecutar } = crear();
    await expect(apps.instalar('Evil.App; calc', true)).rejects.toBeInstanceOf(ErrorWolf);
    expect(ejecutar).not.toHaveBeenCalled();
  });

  it('ejecuta winget por su ruta absoluta con los argumentos del catálogo', async () => {
    const { apps, ejecutar } = crear(0, 'Instalado correctamente');
    const r = await apps.instalar('git', true);
    expect(r).toEqual({ resultado: 'instalado', salida: 'Instalado correctamente' });
    expect(ejecutar).toHaveBeenCalledWith(WINGET, argsAppWinget('git'), expect.any(Number));
  });

  it('«ya instalado» y «sin actualización» no son un fallo (con o sin signo)', async () => {
    expect(interpretarSalidaWinget(WINGET_YA_INSTALADO)).toBe('ya-estaba');
    expect(interpretarSalidaWinget(WINGET_SIN_ACTUALIZACION | 0)).toBe('ya-estaba');
    expect(interpretarSalidaWinget(1)).toBeNull();
    const { apps } = crear(WINGET_YA_INSTALADO | 0);
    expect((await apps.instalar('pwsh', true, 'upgrade')).resultado).toBe('ya-estaba');
  });

  it('un código de error da el error del catálogo con el código', async () => {
    const { apps } = crear(0x8a150010);
    await expect(apps.instalar('lmstudio', true)).rejects.toMatchObject({
      codigo: 'herramientas.pieza_instalacion_fallo',
      datos: { codigo: 0x8a150010 },
    });
  });

  it('sin winget avisa con el código del catálogo y no ejecuta nada', async () => {
    const { apps, ejecutar } = crear(0, '', null);
    await expect(apps.instalar('git', true)).rejects.toMatchObject({
      codigo: 'herramientas.pieza_gestor_ausente',
      datos: { gestor: 'winget' },
    });
    expect(ejecutar).not.toHaveBeenCalled();
  });

  it('de a una: una segunda instalación mientras corre la primera se rechaza', async () => {
    let soltar!: () => void;
    const ejecutar = vi.fn(
      () =>
        new Promise<{ codigo: number; salida: string }>((r) => {
          soltar = () => r({ codigo: 0, salida: '' });
        }),
    );
    const apps = new AppsWinget({ winget: () => WINGET, ejecutar });
    const primera = apps.instalar('git', true);
    await expect(apps.instalar('lmstudio', true)).rejects.toMatchObject({
      codigo: 'herramientas.pieza_ocupado',
    });
    soltar();
    await primera;
  });
});

describe('AppsWinget.estado (winget list)', () => {
  const SALIDA = [
    'Nombre      Id                     Versión  Disponible Origen',
    '-------------------------------------------------------------',
    'LM Studio   ElementLabs.LMStudio   0.4.9+1  0.4.29+2   winget',
  ].join('\n');

  it('lee la versión instalada y la disponible de la fila del id', () => {
    expect(leerListaWinget(SALIDA, 'ElementLabs.LMStudio')).toEqual({
      version: '0.4.9+1',
      disponible: '0.4.29+2',
    });
    expect(leerListaWinget('Git  Git.Git  2.56.1  winget', 'Git.Git')).toEqual({
      version: '2.56.1',
      disponible: null,
    });
    expect(leerListaWinget('No se encontró ningún paquete', 'Git.Git')).toBeNull();
  });

  it('instalado según winget; sin winget, «no instalado» sin ejecutar nada', async () => {
    const { apps, ejecutar } = crear(0, SALIDA);
    const e = await apps.estado('lmstudio');
    expect(e).toMatchObject({ instalado: true, version: '0.4.9+1', winget: true });
    expect(ejecutar.mock.calls[0]![1]).toEqual(expect.arrayContaining(['list', '--exact']));
    const sin = crear(0, SALIDA, null);
    expect(await sin.apps.estado('lmstudio')).toMatchObject({ instalado: false, winget: false });
    expect(sin.ejecutar).not.toHaveBeenCalled();
  });
});

describe('AppsWinget.estado: lo instalado fuera de winget', () => {
  const con = (programas: Record<string, string>[], winget: string | null = WINGET) =>
    new AppsWinget({
      winget: () => winget,
      ejecutar: vi.fn(async () => ({ codigo: 1, salida: '' })),
      registrados: async () => programas,
    });

  it('Antigravity instalado desde su web («Antigravity IDE (User)») sale instalado, con su versión', async () => {
    const apps = con([{ DisplayName: 'Antigravity IDE (User)', DisplayVersion: '2.10.0' }]);
    expect(await apps.estado('antigravity')).toMatchObject({
      winget: true,
      instalado: true,
      version: '2.10.0',
      disponible: null,
    });
  });

  it('también sin winget en el equipo', async () => {
    const apps = con([{ DisplayName: 'OpenCode 2.5.1' }], null);
    expect(await apps.estado('opencodeDesktop')).toMatchObject({
      winget: false,
      instalado: true,
      version: null,
    });
  });

  it('un programa parecido no cuenta, y si el registro falla queda «no instalado»', async () => {
    const otros = con([{ DisplayName: 'Antigravity CLI' }, { DisplayName: 'Claude Code' }]);
    expect((await otros.estado('antigravity')).instalado).toBe(false);
    expect((await otros.estado('claudeDesktop')).instalado).toBe(false);
    const roto = new AppsWinget({
      winget: () => null,
      ejecutar: vi.fn(),
      registrados: () => Promise.reject(new Error('sin permiso')),
    });
    expect((await roto.estado('antigravity')).instalado).toBe(false);
  });
});
