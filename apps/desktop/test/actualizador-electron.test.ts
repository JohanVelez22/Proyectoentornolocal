import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import {
  REPO_ACTUALIZACIONES,
  crearMotorElectron,
  type AutoUpdaterMinimo,
} from '../src/main/actualizadorElectron';

function falso(
  o: { version?: string; notas?: unknown; falla?: Error; descargaFalla?: Error } = {},
): AutoUpdaterMinimo & {
  llamadas: string[];
  feed: unknown[];
  oyentes: Map<string, (p: never) => void>;
} {
  const llamadas: string[] = [];
  const feed: unknown[] = [];
  const oyentes = new Map<string, (p: never) => void>();
  const a = {
    // Valores «de fábrica» de electron-updater: el motor tiene que apagarlos.
    autoDownload: true,
    autoInstallOnAppQuit: true,
    allowDowngrade: true,
    allowPrerelease: true,
    disableWebInstaller: false,
    logger: null as unknown,
    llamadas,
    feed,
    oyentes,
    setFeedURL: (f: unknown) => {
      feed.push(f);
    },
    checkForUpdates: async () => {
      llamadas.push('comprobar');
      if (o.falla) throw o.falla;
      return {
        updateInfo: { version: o.version ?? '0.2.0', releaseNotes: o.notas ?? null },
      };
    },
    downloadUpdate: async () => {
      llamadas.push('descargar');
      oyentes.get('download-progress')?.({ percent: 55.4 } as never);
      if (o.descargaFalla) throw o.descargaFalla;
      return [];
    },
    quitAndInstall: (...args: unknown[]) => {
      llamadas.push(`instalar:${JSON.stringify(args)}`);
    },
    on: (e: string, f: (p: never) => void) => {
      oyentes.set(e, f);
      return a;
    },
    off: (e: string) => {
      oyentes.delete(e);
      return a;
    },
  };
  return a as unknown as ReturnType<typeof falso>;
}

describe('crearMotorElectron: configuración segura', () => {
  it('apaga la descarga y la instalación automáticas, los downgrades y los prerelease', () => {
    const a = falso();
    crearMotorElectron(a, () => undefined);
    expect(a.autoDownload).toBe(false);
    expect(a.autoInstallOnAppQuit).toBe(false);
    expect(a.allowDowngrade).toBe(false);
    expect(a.allowPrerelease).toBe(false);
    expect(a.disableWebInstaller).toBe(true);
  });

  it('solo habla con el repositorio fijo de GitHub y sin token', () => {
    const a = falso();
    crearMotorElectron(a, () => undefined);
    expect(a.feed).toEqual([{ provider: 'github', ...REPO_ACTUALIZACIONES }]);
    const f = a.feed[0] as Record<string, unknown>;
    expect(f).not.toHaveProperty('token');
    expect(f).not.toHaveProperty('private');
  });

  it('el repositorio coincide con el `publish` de electron-builder.yml', () => {
    const yml = readFileSync(path.join(__dirname, '..', 'electron-builder.yml'), 'utf8');
    expect(yml).toMatch(/^publish:\s*$/m);
    expect(yml).toMatch(/^\s+provider:\s*github\s*$/m);
    expect(yml).toMatch(new RegExp(`^\\s+owner:\\s*${REPO_ACTUALIZACIONES.owner}\\s*$`, 'm'));
    expect(yml).toMatch(new RegExp(`^\\s+repo:\\s*${REPO_ACTUALIZACIONES.repo}\\s*$`, 'm'));
    expect(yml).not.toMatch(/token/i);
  });

  it('el registro del motor enmascara secretos', () => {
    const lineas: string[] = [];
    const a = falso();
    crearMotorElectron(a, (t) => lineas.push(t));
    const logger = a.logger as { info(m: unknown): void; error(m: unknown): void };
    logger.info('bajando con ghp_abcdefghijklmnopqrstuvwxyz0123456789');
    logger.error(new Error('Bearer abcdefghijklmnopqrstuvwxyz0123456789ABCDEF falló'));
    expect(lineas.join('\n')).not.toContain('ghp_abcdef');
    expect(lineas.length).toBe(2);
  });
});

describe('crearMotorElectron: operaciones', () => {
  it('comprobar devuelve la versión y las notas sin etiquetas HTML', async () => {
    const a = falso({ version: '0.3.1', notas: '<h2>Novedades</h2><p>Mejoras</p>' });
    const m = crearMotorElectron(a, () => undefined);
    expect(await m.comprobar()).toEqual({ version: '0.3.1', notas: 'NovedadesMejoras' });
  });

  it('notas en lista se unen; sin notas es null', async () => {
    const lista = crearMotorElectron(
      falso({ notas: [{ note: 'Uno' }, { note: null }, { note: 'Dos' }] }),
      () => undefined,
    );
    expect((await lista.comprobar())?.notas).toBe('Uno\n\nDos');
    const sin = crearMotorElectron(falso(), () => undefined);
    expect((await sin.comprobar())?.notas).toBeNull();
  });

  it('si el updater no devuelve resultado, no hay versión', async () => {
    const a = falso();
    a.checkForUpdates = async () => null;
    expect(await crearMotorElectron(a, () => undefined).comprobar()).toBeNull();
  });

  it('descargar reenvía el progreso y suelta el oyente al terminar', async () => {
    const a = falso();
    const m = crearMotorElectron(a, () => undefined);
    const progreso = vi.fn();
    await m.comprobar();
    await m.descargar(progreso);
    expect(progreso).toHaveBeenCalledWith(55.4);
    expect(a.oyentes.size).toBe(0);
  });

  it('descargar suelta el oyente aunque falle', async () => {
    const a = falso({ descargaFalla: new Error('sha512 checksum mismatch') });
    const m = crearMotorElectron(a, () => undefined);
    await m.comprobar();
    await expect(m.descargar(() => undefined)).rejects.toThrow();
    expect(a.oyentes.size).toBe(0);
  });

  it('instalar llama a quitAndInstall con instalador visible y reabriendo la app', () => {
    const a = falso();
    crearMotorElectron(a, () => undefined).instalar();
    expect(a.llamadas).toEqual(['instalar:[false,true]']);
  });
});
