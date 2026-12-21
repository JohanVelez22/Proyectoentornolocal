import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { bloqueShell } from '../src/herramientas/perfilPowerShell';
import { AppsUnix, PAQUETES_UNIX, type DepsAppsUnix } from '../src/plataforma/appsUnix';
import { APPS_WINGET } from '../src/plataforma/appsWingetWin';
import { destinosFuenteUnix } from '../src/plataforma/configTerminalesWin';
import {
  fuentesDelUsuarioUnix,
  instalarFuentesUnix,
  quitarFuentesUnix,
} from '../src/plataforma/fuentesUnix';

const SIN = { brew: null, apt: null, dnf: null, pacman: null, sudo: null };

function crear(p: Partial<DepsAppsUnix> = {}) {
  const ejecutar = vi.fn(async () => ({ codigo: 0, salida: 'listo' }));
  const abrirTerminal = vi.fn(async () => undefined);
  const apps = new AppsUnix({
    sistema: 'linux',
    gestores: () => SIN,
    buscar: () => null,
    existe: () => false,
    inicio: '/home/ana',
    ejecutar: ejecutar as unknown as DepsAppsUnix['ejecutar'],
    abrirTerminal,
    ...p,
  });
  return { apps, ejecutar, abrirTerminal };
}
const APT = { ...SIN, apt: '/usr/bin/apt-get', sudo: '/usr/bin/sudo' };
const BREW = { ...SIN, brew: '/opt/homebrew/bin/brew' };

describe('programas del sistema en Linux y macOS', () => {
  it('cubre el mismo catálogo que winget', () => {
    expect(Object.keys(PAQUETES_UNIX).sort()).toEqual(Object.keys(APPS_WINGET).sort());
  });

  it('en Linux abre una terminal visible con sudo y la orden exacta', async () => {
    const { apps, abrirTerminal, ejecutar } = crear({ gestores: () => APT });
    expect(apps.comando('gh')).toMatchObject({
      modo: 'terminal',
      texto: 'sudo apt-get install -y gh',
    });
    expect(await apps.instalar('gh', true)).toEqual({ resultado: 'terminal', salida: '' });
    expect(abrirTerminal).toHaveBeenCalledWith('/home/ana', [
      '/usr/bin/sudo',
      '/usr/bin/apt-get',
      'install',
      '-y',
      'gh',
    ]);
    expect(ejecutar).not.toHaveBeenCalled();
  });

  it('en macOS usa Homebrew en segundo plano, con --cask para las aplicaciones', async () => {
    const { apps, ejecutar } = crear({ sistema: 'macos', gestores: () => BREW });
    expect(apps.comando('lmstudio')).toMatchObject({
      modo: 'app',
      texto: 'brew install --cask lm-studio',
    });
    expect((await apps.instalar('lmstudio', true)).resultado).toBe('instalado');
    expect((ejecutar.mock.calls as unknown[][])[0]!.slice(0, 2)).toEqual([
      BREW.brew,
      ['install', '--cask', 'lm-studio'],
    ]);
  });

  it('sin paquete o sin gestor lleva a la página oficial', async () => {
    const { apps } = crear({ gestores: () => APT });
    const c = apps.comando('lmstudio');
    expect(c.modo).toBe('web');
    expect(c.web).toMatch(/^https:\/\//);
    await expect(apps.instalar('lmstudio', true)).rejects.toThrow();
    expect(crear().apps.comando('git').modo).toBe('web');
  });

  it('exige la confirmación y un programa del catálogo', async () => {
    const { apps, abrirTerminal } = crear({ gestores: () => APT });
    await expect(apps.instalar('git', false)).rejects.toThrow();
    await expect(apps.instalar('git; rm -rf ~', true)).rejects.toThrow();
    expect(abrirTerminal).not.toHaveBeenCalled();
  });

  it('un fallo del gestor se cuenta con su código', async () => {
    const { apps } = crear({
      gestores: () => BREW,
      ejecutar: async () => ({ codigo: 1, salida: 'no' }),
    });
    await expect(apps.instalar('git', true)).rejects.toThrow();
  });

  it('sabe si está instalado por su ejecutable o por la carpeta de aplicaciones', async () => {
    const a = crear({ buscar: (e) => (e === 'git' ? '/usr/bin/git' : null) }).apps;
    expect((await a.estado('git')).instalado).toBe(true);
    expect((await a.estado('gh')).instalado).toBe(false);
    const b = crear({ sistema: 'macos', existe: (r) => r === '/Applications/LM Studio.app' }).apps;
    expect((await b.estado('lmstudio')).instalado).toBe(true);
  });
});

describe('fuentes y archivos de inicio en Linux y macOS', () => {
  it('instala las fuentes en la carpeta del usuario y solo quita las suyas', async () => {
    const base = mkdtempSync(path.join(tmpdir(), 'wc-fuentes-'));
    const origen = path.join(base, 'Meslo-Regular.ttf');
    writeFileSync(origen, 'x');
    const destino = path.join(base, 'fonts');
    await instalarFuentesUnix(destino, [origen], 'macos');
    expect(readdirSync(destino)).toEqual(['Meslo-Regular.ttf']);
    const mias = await fuentesDelUsuarioUnix(destino);
    await expect(
      quitarFuentesUnix(destino, [{ nombre: 'x', archivo: origen }], 'macos'),
    ).rejects.toThrow();
    expect(existsSync(origen)).toBe(true);
    await quitarFuentesUnix(destino, mias, 'macos');
    expect(readdirSync(destino)).toEqual([]);
  });

  it('VS Code tiene su configuración donde la guarda cada sistema', () => {
    const u = (r: string): string => r.replaceAll('\\', '/');
    expect(u(destinosFuenteUnix('/home/ana', 'linux')[0]!.ruta)).toBe(
      '/home/ana/.config/Code/User/settings.json',
    );
    expect(u(destinosFuenteUnix('/Users/ana', 'macos')[0]!.ruta)).toContain(
      'Library/Application Support/Code/User',
    );
  });

  it('el bloque de Bash y Zsh aguanta comillas y espacios en las rutas', () => {
    const b = bloqueShell('zsh', { ejecutable: "/home/a'na x/oh-my-posh", tema: '/t e/ma.json' });
    expect(b).toContain('init zsh');
    expect(() => bloqueShell('bash', { ejecutable: '/a\nrm' })).toThrow();
    if (existsSync('/bin/sh')) {
      execFileSync('/bin/sh', ['-n', '-c', b]);
      // Sin el programa no hace nada ni da error.
      execFileSync('/bin/sh', ['-c', b]);
    }
  });
});
