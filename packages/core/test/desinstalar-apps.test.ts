import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { ErrorWolf } from '../src/errores';
import {
  interpretarDesinstalarAppx,
  interpretarListaAppx,
  SCRIPT_DESINSTALAR_APPX,
  SCRIPT_LISTAR_APPX,
} from '../src/plataforma/appxWin';
import { PlataformaFalsa } from '../src/plataforma/falsa';
import type { AppxInstalada } from '../src/plataforma/tipos';
import {
  appSeguraDeQuitar,
  APPS_DESINSTALABLES,
  type AppDesinstalableDef,
  DesinstalarApps,
  esAppExcluida,
  PRODUCT_ID_RE,
  productIdTienda,
  productIdValido,
  resolverInstaladas,
} from '../src/sistema/desinstalarApps';
import { hayPowerShell, rutaPowerShellWindows } from './soporte/parserPowerShell';

function appx(nombre: string, extra: Partial<AppxInstalada> = {}): AppxInstalada {
  return {
    nombre,
    nombreCompleto: extra.nombreCompleto ?? `${nombre}_1.0.0.0_x64__8wekyb3d8bbwe`,
    familia: extra.familia ?? `${nombre}_8wekyb3d8bbwe`,
    esMarco: extra.esMarco ?? false,
    noQuitable: extra.noQuitable ?? false,
    firmaSistema: extra.firmaSistema ?? false,
  };
}

function crear(instaladas: AppxInstalada[], opts: { aislado?: boolean } = {}) {
  const falsa = new PlataformaFalsa();
  falsa.appxInstaladas = instaladas;
  const svc = new DesinstalarApps({ plataforma: falsa, aislado: () => opts.aislado ?? false });
  return { falsa, svc };
}

const COPILOT = appx('Microsoft.Copilot');
const NEWS = appx('Microsoft.BingNews');

describe('DesinstalarApps — lista cerrada y exclusiones', () => {
  it('cada productId de la lista es null o un literal válido en minúsculas (sin /i)', () => {
    for (const a of APPS_DESINSTALABLES) {
      if (a.productId !== null) {
        expect(PRODUCT_ID_RE.test(a.productId), a.id).toBe(true);
        expect(a.productId, a.id).toBe(a.productId.toLowerCase());
      }
    }
  });

  it('ninguna app de la lista cerrada está en las exclusiones', () => {
    for (const a of APPS_DESINSTALABLES) {
      for (const n of a.nombres) expect(esAppExcluida(n), n).toBe(false);
    }
  });

  it('esAppExcluida cubre tienda, winget, terminal, Edge/WebView2 y marcos', () => {
    for (const n of [
      'Microsoft.WindowsStore',
      'Microsoft.DesktopAppInstaller',
      'Microsoft.WindowsTerminal',
      'Microsoft.MicrosoftEdge.Stable',
      'Microsoft.Win32WebViewHost',
      'Microsoft.VCLibs.140.00',
      'Microsoft.NET.Native.Runtime.2.2',
      'Microsoft.UI.Xaml.2.8',
      'Microsoft.WindowsAppRuntime.1.5',
    ]) {
      expect(esAppExcluida(n), n).toBe(true);
    }
  });

  it('appSeguraDeQuitar descarta excluidas, marcos, no-quitables y firmadas por el sistema', () => {
    expect(appSeguraDeQuitar(COPILOT)).toBe(true);
    expect(appSeguraDeQuitar(appx('Microsoft.WindowsStore'))).toBe(false);
    expect(appSeguraDeQuitar(appx('Microsoft.Copilot', { esMarco: true }))).toBe(false);
    expect(appSeguraDeQuitar(appx('Microsoft.Copilot', { noQuitable: true }))).toBe(false);
    expect(appSeguraDeQuitar(appx('Microsoft.Copilot', { firmaSistema: true }))).toBe(false);
  });

  it('resolverInstaladas descarta una app excluida AUNQUE esté en la lista por error', () => {
    const listaMala: AppDesinstalableDef[] = [
      { id: 'tiendaMal', nombre: 'Tienda', nombres: ['Microsoft.WindowsStore'], productId: null },
      {
        id: 'copilot',
        nombre: 'Microsoft Copilot',
        nombres: ['Microsoft.Copilot'],
        productId: 'xp9cxngppj97xx',
      },
    ];
    const r = resolverInstaladas(listaMala, [appx('Microsoft.WindowsStore'), COPILOT]);
    expect(r.map((x) => x.id)).toEqual(['copilot']);
  });

  it('productIdValido/productIdTienda: solo acepta el patrón exacto en minúsculas', () => {
    expect(productIdValido('xp9cxngppj97xx')).toBe('xp9cxngppj97xx');
    expect(productIdValido('9nblggh5r558')).toBe('9nblggh5r558');
    expect(productIdValido('XP9CXNGPPJ97XX')).toBeNull(); // mayúsculas → no
    expect(productIdValido('9nblggh5r55')).toBeNull(); // 11, no 12
    expect(productIdValido('malicioso')).toBeNull();
    expect(productIdValido(null)).toBeNull();
    expect(productIdTienda('copilot')).toBe('xp9cxngppj97xx');
    expect(productIdTienda('inventado')).toBeNull();
  });
});

describe('DesinstalarApps — listar y desinstalar (fail-closed)', () => {
  it('listar solo ofrece las apps de la lista instaladas y seguras, con su enlace', async () => {
    const { svc } = crear([COPILOT, NEWS, appx('Microsoft.NoEnLaLista')]);
    const lista = await svc.listar();
    expect(lista.map((a) => a.id).sort()).toEqual(['bingNews', 'copilot']);
    expect(lista.find((a) => a.id === 'copilot')?.productId).toBe('xp9cxngppj97xx');
    expect(lista.find((a) => a.id === 'copilot')?.nombre).toBe('Microsoft Copilot');
    expect(lista.find((a) => a.id === 'bingNews')?.productId).toBeNull();
  });

  it('sin confirmador NO desinstala nada (fail-closed)', async () => {
    const { falsa, svc } = crear([COPILOT]);
    const r = await svc.desinstalar(['copilot'], true);
    expect(r.denegado).toBe(true);
    expect(r.quitadas).toEqual([]);
    expect(falsa.appxDesinstaladas).toEqual([]);
  });

  it('si el confirmador dice que no, NO desinstala nada', async () => {
    const { falsa, svc } = crear([COPILOT]);
    svc.fijarConfirmador(async () => false);
    const r = await svc.desinstalar(['copilot'], true);
    expect(r.denegado).toBe(true);
    expect(falsa.appxDesinstaladas).toEqual([]);
  });

  it('con el «sí» del confirmador desinstala solo lo pedido, instalado y seguro', async () => {
    const { falsa, svc } = crear([COPILOT, NEWS]);
    let vistos: string[] = [];
    svc.fijarConfirmador(async (d) => {
      vistos = d.apps.map((a) => a.id);
      return true;
    });
    const r = await svc.desinstalar(['copilot'], true);
    expect(vistos).toEqual(['copilot']);
    expect(r.quitadas).toEqual(['copilot']);
    expect(falsa.appxDesinstaladas).toEqual([COPILOT.nombreCompleto]);
    // La no pedida sigue instalada.
    expect(falsa.appxInstaladas.some((a) => a.nombre === 'Microsoft.BingNews')).toBe(true);
  });

  it('una app excluida presente NUNCA llega a desinstalarAppx', async () => {
    const { falsa, svc } = crear([COPILOT, appx('Microsoft.WindowsStore')]);
    svc.fijarConfirmador(async () => true);
    await svc.desinstalar(['copilot'], true);
    expect(falsa.appxDesinstaladas).toEqual([COPILOT.nombreCompleto]);
    expect(falsa.appxDesinstaladas).not.toContain(appx('Microsoft.WindowsStore').nombreCompleto);
  });

  it('un id desconocido rechaza TODO el lote', async () => {
    const { svc } = crear([COPILOT]);
    svc.fijarConfirmador(async () => true);
    await expect(svc.desinstalar(['copilot', 'inventada'], true)).rejects.toBeInstanceOf(ErrorWolf);
  });

  it('sin confirmado === true lanza y no desinstala', async () => {
    const { falsa, svc } = crear([COPILOT]);
    svc.fijarConfirmador(async () => true);
    await expect(svc.desinstalar(['copilot'], false as unknown as true)).rejects.toBeInstanceOf(
      ErrorWolf,
    );
    expect(falsa.appxDesinstaladas).toEqual([]);
  });

  it('en el entorno aislado NO desinstala nada', async () => {
    const { falsa, svc } = crear([COPILOT], { aislado: true });
    svc.fijarConfirmador(async () => true);
    const r = await svc.desinstalar(['copilot'], true);
    expect(r.aislado).toBe(true);
    expect(falsa.appxDesinstaladas).toEqual([]);
  });
});

describe('appxWin — intérpretes puros (sin PowerShell)', () => {
  it('interpretarListaAppx lee JSON por línea y descarta la basura', () => {
    const stdout = [
      '{"n":"Microsoft.Copilot","c":"Microsoft.Copilot_1_x64__k","f":"Microsoft.Copilot_k","m":false,"q":false,"s":false}',
      'texto suelto que no es JSON',
      '{"n":"Microsoft.NET.Native","c":"x_y","f":"z","m":true,"q":false,"s":false}',
      '',
    ].join('\n');
    const r = interpretarListaAppx(stdout);
    expect(r).toHaveLength(2);
    expect(r[0]).toMatchObject({ nombre: 'Microsoft.Copilot', esMarco: false });
    expect(r[1]).toMatchObject({ nombre: 'Microsoft.NET.Native', esMarco: true });
  });

  it('interpretarDesinstalarAppx: true solo con OK', () => {
    expect(interpretarDesinstalarAppx('OK\n')).toBe(true);
    expect(interpretarDesinstalarAppx('ERR algo')).toBe(false);
    expect(interpretarDesinstalarAppx('')).toBe(false);
  });

  it('el script de desinstalar NO usa -AllUsers, DISM ni paquetes aprovisionados', () => {
    expect(SCRIPT_DESINSTALAR_APPX).toContain('Remove-AppxPackage -Package $pkg');
    expect(SCRIPT_DESINSTALAR_APPX).toContain('$env:WOLF_PKG');
    expect(SCRIPT_DESINSTALAR_APPX).not.toMatch(/-AllUsers/i);
    expect(SCRIPT_DESINSTALAR_APPX).not.toMatch(/Remove-AppxProvisionedPackage/i);
    expect(SCRIPT_DESINSTALAR_APPX).not.toMatch(/\bDISM\b/i);
  });

  it('el script de listar solo lee (Get-AppxPackage) y no quita nada', () => {
    expect(SCRIPT_LISTAR_APPX).toContain('Get-AppxPackage');
    expect(SCRIPT_LISTAR_APPX).not.toMatch(/Remove-AppxPackage/i);
    expect(SCRIPT_LISTAR_APPX).not.toMatch(/-AllUsers/i);
  });
});

describe('appxWin — dry run bajo PowerShell (solo sintaxis, sin ejecutar)', () => {
  const correr = (script: string, env: Record<string, string>): string => {
    const orden = Buffer.from(script, 'utf16le').toString('base64');
    try {
      return execFileSync(
        rutaPowerShellWindows(),
        ['-NoProfile', '-NonInteractive', '-EncodedCommand', orden],
        { encoding: 'utf8', timeout: 60_000, windowsHide: true, env: { ...process.env, ...env } },
      );
    } catch (e) {
      return (e as { stdout?: string }).stdout ?? '';
    }
  };
  const parsea = (script: string): string => {
    const wrap = [
      '$s=[Text.Encoding]::Unicode.GetString([Convert]::FromBase64String($env:WOLF_SRC))',
      "try { [void][ScriptBlock]::Create($s); [Console]::Out.Write('OK') }",
      "catch { [Console]::Out.Write('ERR:'+$_.Exception.Message) }",
    ].join('\n');
    return correr(wrap, { WOLF_SRC: Buffer.from(script, 'utf16le').toString('base64') }).trim();
  };

  // Ejecutan Windows PowerShell por su ruta absoluta, que no existe en Linux/mac (donde el CI tiene
  // `pwsh`); por eso exigen win32 además de que haya PowerShell.
  it.runIf(process.platform === 'win32' && hayPowerShell())(
    'SCRIPT_LISTAR_APPX parsea bajo PowerShell',
    () => {
      expect(parsea(SCRIPT_LISTAR_APPX)).toBe('OK');
    },
  );
  it.runIf(process.platform === 'win32' && hayPowerShell())(
    'SCRIPT_DESINSTALAR_APPX parsea bajo PowerShell (sin ejecutarse)',
    () => {
      expect(parsea(SCRIPT_DESINSTALAR_APPX)).toBe('OK');
    },
  );
});
