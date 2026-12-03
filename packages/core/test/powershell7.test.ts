import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppsWinget, argsAppWinget, type EjecutarWinget } from '../src/plataforma/appsWingetWin';
import {
  PowerShell7,
  compararVersiones,
  elegirReleaseMsi,
  huellaDeHashes,
  permitidoPwsh,
  versionDeSalidaPwsh,
  type DepsPowerShell7,
} from '../src/plataforma/powershell7Win';
import { scriptInstalarMsi, validarMsi } from '../src/plataforma/msiElevadoWin';
import type { ResultadoEscritura } from '../src/plataforma/tipos';

/**
 * PowerShell 7 (P2): winget si está; si no, el MSI OFICIAL del release verificado con su
 * `hashes.sha256`. Todo con falsos: ninguna descarga real, ningún UAC y nada se instala.
 */
const temporales: string[] = [];
afterEach(() => {
  for (const d of temporales.splice(0)) rmSync(d, { recursive: true, force: true });
});
const tmp = (): string => {
  const d = mkdtempSync(path.join(os.tmpdir(), 'wolf-pwsh-'));
  temporales.push(d);
  return d;
};

const WINGET = 'C:\\Users\\ana\\AppData\\Local\\Microsoft\\WindowsApps\\winget.exe';
const MSI = Buffer.from('MSI de prueba (no es un instalador)');
const HUELLA = createHash('sha256').update(MSI).digest('hex');
const BASE = 'https://github.com/PowerShell/PowerShell/releases/download';

function releases(o: { huellaMsi?: string | null; digest?: string; urlMsi?: string } = {}) {
  return [
    // La última no trae MSI (como 7.7.0): se usa la más nueva que sí lo trae.
    {
      tag_name: 'v7.7.0',
      prerelease: false,
      assets: [
        { name: 'hashes.sha256', browser_download_url: `${BASE}/v7.7.0/hashes.sha256` },
        { name: 'PowerShell-7.7.0-win-x64.zip', browser_download_url: `${BASE}/v7.7.0/x.zip` },
      ],
    },
    {
      tag_name: 'v7.8.0-preview.1',
      prerelease: true,
      assets: [
        {
          name: 'PowerShell-7.8.0-preview.1-win-x64.msi',
          browser_download_url: `${BASE}/p/x.msi`,
        },
      ],
    },
    {
      tag_name: 'v7.6.10',
      prerelease: false,
      assets: [
        {
          name: 'hashes.sha256',
          browser_download_url: `${BASE}/v7.6.10/hashes.sha256`,
        },
        {
          name: 'PowerShell-7.6.10-win-x64.msi',
          browser_download_url: o.urlMsi ?? `${BASE}/v7.6.10/PowerShell-7.6.10-win-x64.msi`,
          ...(o.digest ? { digest: `sha256:${o.digest}` } : {}),
        },
      ],
    },
    { tag_name: 'v7.4.22', prerelease: false, assets: [] },
  ];
}

function fetchFalso(o: { huellaMsi?: string | null; digest?: string; urlMsi?: string } = {}) {
  const pedidas: string[] = [];
  const f = vi.fn(async (url: string | URL | Request) => {
    const u = String(url);
    pedidas.push(u);
    if (u.endsWith('/releases/latest')) return Response.json({ tag_name: 'v7.7.0' });
    if (u.includes('/releases?')) return Response.json(releases(o));
    if (u.endsWith('/v7.6.10/hashes.sha256')) {
      const h = o.huellaMsi === undefined ? HUELLA : o.huellaMsi;
      return new Response(
        [
          `${'a'.repeat(64)} *PowerShell-7.6.10-win-arm64.msi`,
          ...(h ? [`${h} *PowerShell-7.6.10-win-x64.msi`] : []),
        ].join('\n'),
      );
    }
    if (u.endsWith('.msi')) return new Response(MSI);
    return new Response('no', { status: 404 });
  });
  return { f: f as unknown as typeof fetch, pedidas };
}

function crear(o: {
  winget?: string | null;
  pwsh?: string | null;
  version?: string;
  fetch?: typeof fetch;
  msi?: ResultadoEscritura;
  ejecutarCodigo?: number;
}) {
  const ejecutar = vi.fn<EjecutarWinget>(async () => ({
    codigo: o.ejecutarCodigo ?? 0,
    salida: 'ok',
  }));
  const winget = o.winget === undefined ? WINGET : o.winget;
  const apps = new AppsWinget({ winget: () => winget, ejecutar });
  const instalarMsi = vi.fn(async () => o.msi ?? ({ ok: true } as ResultadoEscritura));
  const carpeta = tmp();
  const d: DepsPowerShell7 = {
    apps,
    winget: () => winget,
    pwsh7: async () => (o.pwsh === undefined ? null : o.pwsh),
    version: async () => `PowerShell ${o.version ?? '7.5.4'}\n`,
    fetch: o.fetch ?? fetchFalso().f,
    arquitectura: () => 'x64',
    carpetaDescargas: async () => carpeta,
    instalarMsi,
  };
  return { p: new PowerShell7(d), ejecutar, instalarMsi, carpeta };
}

describe('lecturas puras', () => {
  it('versiones, salida de pwsh y hashes.sha256', () => {
    expect(compararVersiones('7.5.4', '7.7.0')).toBeLessThan(0);
    expect(compararVersiones('7.10.0', '7.9.9')).toBeGreaterThan(0);
    expect(versionDeSalidaPwsh('PowerShell 7.5.4\r\n')).toBe('7.5.4');
    const t = `${'B'.repeat(64)} *PowerShell-7.6.10-win-x64.msi\n${'c'.repeat(64)} *otro.zip`;
    expect(huellaDeHashes(t, 'PowerShell-7.6.10-win-x64.msi')).toBe('b'.repeat(64));
    expect(huellaDeHashes(t, 'PowerShell-7.6.10-win-arm64.msi')).toBeNull();
  });

  it('elige el release estable más nuevo con MSI y hashes de esa arquitectura', () => {
    const e = elegirReleaseMsi(releases(), 'x64');
    expect(e?.version).toBe('7.6.10');
    expect(e?.msi.name).toBe('PowerShell-7.6.10-win-x64.msi');
    expect(elegirReleaseMsi(releases(), 'arm64')).toBeNull();
    expect(elegirReleaseMsi('roto', 'x64')).toBeNull();
  });

  it('solo https de GitHub', () => {
    expect(permitidoPwsh('https://github.com/PowerShell/x')).toBe(true);
    expect(permitidoPwsh('https://objects.githubusercontent.com/x')).toBe(true);
    expect(permitidoPwsh('http://github.com/x')).toBe(false);
    expect(permitidoPwsh('https://evil.example/x')).toBe(false);
  });
});

describe('PowerShell7.estado', () => {
  it('instalado y desactualizado: actualizar con winget', async () => {
    const { p } = crear({ pwsh: 'C:\\Program Files\\PowerShell\\7\\pwsh.exe', version: '7.5.4' });
    const e = await p.estado();
    expect(e).toMatchObject({
      instalado: true,
      version: '7.5.4',
      ultima: '7.7.0',
      desactualizado: true,
      via: 'winget',
    });
    expect(e.comando?.texto).toContain('winget upgrade --id Microsoft.PowerShell');
  });

  it('sin instalar y sin winget: vía MSI y sin comando de winget', async () => {
    const { p } = crear({ winget: null });
    expect(await p.estado()).toMatchObject({ instalado: false, via: 'msi', comando: null });
  });

  it('sin red no inventa una versión ni lo da por desactualizado', async () => {
    const f = (async () => {
      throw new Error('sin red');
    }) as unknown as typeof fetch;
    const { p } = crear({ pwsh: 'C:\\pwsh.exe', fetch: f });
    expect(await p.estado()).toMatchObject({ ultima: null, desactualizado: false });
  });
});

describe('PowerShell7.instalar', () => {
  it('sin confirmado === true no hace nada', async () => {
    const { p, ejecutar, instalarMsi } = crear({});
    await expect(p.instalar('true')).rejects.toMatchObject({
      codigo: 'herramientas.config_sin_confirmar',
    });
    expect(ejecutar).not.toHaveBeenCalled();
    expect(instalarMsi).not.toHaveBeenCalled();
  });

  it('con winget: install si falta, upgrade si ya está (sin UAC propio)', async () => {
    const a = crear({});
    expect(await a.p.instalar(true)).toMatchObject({ via: 'winget', resultado: 'instalado' });
    expect(a.ejecutar).toHaveBeenCalledWith(WINGET, argsAppWinget('pwsh'), expect.any(Number));
    const b = crear({ pwsh: 'C:\\pwsh.exe' });
    await b.p.instalar(true);
    expect(b.ejecutar.mock.calls[0]![1]).toEqual(argsAppWinget('pwsh', 'upgrade'));
    expect(a.instalarMsi).not.toHaveBeenCalled();
  });

  it('sin winget: descarga el MSI, comprueba su SHA-256 publicado y lo instala elevado', async () => {
    const { f, pedidas } = fetchFalso({ digest: HUELLA });
    const { p, instalarMsi, carpeta } = crear({ winget: null, fetch: f });
    const r = await p.instalar(true);
    expect(r).toMatchObject({ via: 'msi', resultado: 'instalado', version: '7.6.10' });
    expect(instalarMsi).toHaveBeenCalledWith(
      path.join(carpeta, 'powershell7', 'PowerShell-7.6.10-win-x64.msi'),
      HUELLA,
    );
    expect(pedidas.every((u) => permitidoPwsh(u))).toBe(true);
    // El MSI no se queda en la carpeta tras instalarse.
    expect(existsSync(path.join(carpeta, 'powershell7', 'PowerShell-7.6.10-win-x64.msi'))).toBe(
      false,
    );
  });

  it('sin huella publicada para el archivo NO instala (nunca sin huella)', async () => {
    const { f } = fetchFalso({ huellaMsi: null });
    const { p, instalarMsi } = crear({ winget: null, fetch: f });
    await expect(p.instalar(true)).rejects.toMatchObject({ codigo: 'catalogo.sin_huella' });
    expect(instalarMsi).not.toHaveBeenCalled();
  });

  it('si la descarga no coincide con la huella NO instala', async () => {
    const { f } = fetchFalso({ huellaMsi: 'f'.repeat(64) });
    const { p, instalarMsi } = crear({ winget: null, fetch: f });
    await expect(p.instalar(true)).rejects.toMatchObject({ codigo: 'catalogo.huella_no_coincide' });
    expect(instalarMsi).not.toHaveBeenCalled();
  });

  it('si el digest de GitHub y hashes.sha256 no dicen lo mismo, NO instala', async () => {
    const { f } = fetchFalso({ digest: 'e'.repeat(64) });
    const { p, instalarMsi } = crear({ winget: null, fetch: f });
    await expect(p.instalar(true)).rejects.toMatchObject({ codigo: 'catalogo.huella_no_coincide' });
    expect(instalarMsi).not.toHaveBeenCalled();
  });

  it('un MSI fuera de GitHub no se descarga', async () => {
    const { f } = fetchFalso({ urlMsi: 'https://evil.example/PowerShell-7.6.10-win-x64.msi' });
    const { p, instalarMsi } = crear({ winget: null, fetch: f });
    await expect(p.instalar(true)).rejects.toMatchObject({
      codigo: 'catalogo.version_no_encontrada',
    });
    expect(instalarMsi).not.toHaveBeenCalled();
  });

  it('UAC cancelado: error claro del catálogo', async () => {
    const { f } = fetchFalso();
    const { p } = crear({ winget: null, fetch: f, msi: { ok: false, motivo: 'cancelado' } });
    await expect(p.instalar(true)).rejects.toMatchObject({
      codigo: 'herramientas.instalacion_cancelada',
    });
  });
});

describe('script elevado del MSI', () => {
  const RUTA =
    'C:\\Users\\Johan’s\\AppData\\Local\\WolfCoreDev\\tmp\\powershell7\\PowerShell-7.6.10-win-x64.msi';

  it('bloquea el archivo, vuelve a comprobar la huella y usa msiexec de System32', () => {
    const s = scriptInstalarMsi(RUTA, HUELLA, 123);
    expect(s).toContain('[IO.FileShare]::Read');
    expect(s).toContain(`$esperada = '${HUELLA}'`);
    expect(s).toContain("[IO.Path]::Combine([Environment]::SystemDirectory, 'msiexec.exe')");
    expect(s).toContain('/quiet /norestart');
    // La comilla tipográfica se duplica (literalPowerShell): no corta el literal.
    expect(s).toContain('Johan’’s');
    expect(s).not.toMatch(/Add-Type|\$env:TEMP|GetTempPath|Invoke-Expression/i);
  });

  it('rechaza rutas y huellas raras antes de pedir permiso', () => {
    expect(() => validarMsi('relativa\\x.msi', HUELLA)).toThrow();
    expect(() => validarMsi('C:\\a"b.msi', HUELLA)).toThrow();
    expect(() => validarMsi('C:\\a$(calc).msi', HUELLA)).toThrow();
    expect(() => validarMsi('C:\\a\\x.exe', HUELLA)).toThrow();
    expect(() => validarMsi(RUTA, 'NOHEX')).toThrow();
    expect(() => validarMsi(RUTA, HUELLA)).not.toThrow();
  });
});
