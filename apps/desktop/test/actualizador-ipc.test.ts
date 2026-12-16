import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { registrarIpc, type IpcMainLike, type NucleoIpc } from '../src/main/ipc';
import { RUTAS_IPC } from '../src/shared/api';
import { URL_ISSUES_NUEVO, URL_RELEASES } from '../src/main/repoPublico';

const CANALES = [
  'actualizador.estado',
  'actualizador.comprobar',
  'actualizador.descargar',
  'actualizador.instalar',
  'actualizador.omitir',
  'actualizador.olvidarOmitida',
  'actualizador.configurar',
  'actualizador.abrirPagina',
  'actualizador.reportarProblema',
];

function montar(conServicio = true) {
  const canales = new Map<string, (e: unknown, ...a: unknown[]) => unknown>();
  const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn) };
  const servicio = {
    estado: vi.fn(() => ({ fase: 'inactivo' })),
    comprobar: vi.fn(async () => ({ fase: 'inactivo' })),
    descargar: vi.fn(async () => ({ fase: 'lista' })),
    instalar: vi.fn(async () => undefined),
    omitir: vi.fn(async () => ({ fase: 'inactivo' })),
    olvidarOmitida: vi.fn(async () => ({ fase: 'inactivo' })),
    configurar: vi.fn(async () => ({ fase: 'inactivo' })),
  };
  const sistema = { abrirUrl: vi.fn(async () => undefined) };
  const nucleo = { eventos: { on: () => () => undefined } } as unknown as NucleoIpc;
  registrarIpc(
    nucleo,
    ipcMain,
    { isDestroyed: () => false, webContents: { send: vi.fn() } },
    sistema as never,
    undefined,
    undefined,
    conServicio ? { actualizador: servicio as never } : {},
  );
  const llamar = (canal: string, ...args: unknown[]) =>
    canales.get(`entorno:${canal}`)!({}, ...args) as Promise<{
      ok: boolean;
      valor?: unknown;
      error?: { codigo?: string };
    }>;
  return { servicio, sistema, llamar };
}

describe('IPC del actualizador', () => {
  it('los ocho canales están en la lista cerrada y en el preload', () => {
    const preload = readFileSync(path.join(__dirname, '..', 'src', 'preload', 'index.ts'), 'utf8');
    for (const c of CANALES) {
      expect(RUTAS_IPC).toContain(c);
      expect(preload).toContain(`'${c}'`);
    }
  });

  it('instalar solo acepta true exacto y no toca el servicio con otra cosa', async () => {
    const { servicio, llamar } = montar();
    for (const malo of [false, 'true', 1, null, undefined, {}]) {
      const r = await llamar('actualizador.instalar', malo);
      expect(r.ok, String(malo)).toBe(false);
      expect(r.error?.codigo).toBe('agentes.sin_confirmar');
    }
    expect(servicio.instalar).not.toHaveBeenCalled();
    expect((await llamar('actualizador.instalar', true)).ok).toBe(true);
    expect(servicio.instalar).toHaveBeenCalledWith(true);
  });

  it('omitir rechaza lo que no es una versión x.y.z', async () => {
    const { servicio, llamar } = montar();
    for (const malo of ['0.2.0-beta', 'x; rm', '', 2, null, '../0.2.0', '1.2.3\n']) {
      expect((await llamar('actualizador.omitir', malo)).ok, String(malo)).toBe(false);
    }
    expect(servicio.omitir).not.toHaveBeenCalled();
    expect((await llamar('actualizador.omitir', '0.2.0')).ok).toBe(true);
  });

  it('configurar solo acepta { buscarAlAbrir: boolean } sin claves de más', async () => {
    const { servicio, llamar } = montar();
    for (const malo of [
      {},
      { buscarAlAbrir: 'si' },
      { buscarAlAbrir: true, repo: 'x/y' },
      null,
      3,
    ]) {
      expect((await llamar('actualizador.configurar', malo)).ok, JSON.stringify(malo)).toBe(false);
    }
    expect(servicio.configurar).not.toHaveBeenCalled();
    expect((await llamar('actualizador.configurar', { buscarAlAbrir: false })).ok).toBe(true);
    expect(servicio.configurar).toHaveBeenCalledWith({ buscarAlAbrir: false });
  });

  it('comprobar manual pasa manual: true; el renderer no elige otras opciones', async () => {
    const { servicio, llamar } = montar();
    await llamar('actualizador.comprobar', { repo: 'otro/repositorio' });
    expect(servicio.comprobar).toHaveBeenCalledWith({ manual: true });
  });

  it('abrirPagina abre siempre la página fija de versiones y no acepta otra dirección', async () => {
    const { sistema, llamar } = montar();
    await llamar('actualizador.abrirPagina', 'https://evil.test/');
    await llamar('actualizador.abrirPagina');
    expect(sistema.abrirUrl).toHaveBeenCalledTimes(2);
    for (const c of sistema.abrirUrl.mock.calls) expect(c).toEqual([URL_RELEASES]);
  });

  it('reportarProblema abre siempre las incidencias fijas y no acepta parámetros', async () => {
    const { sistema, llamar } = montar();
    await llamar('actualizador.reportarProblema', 'https://evil.test/', { plantilla: 'x' });
    await llamar('actualizador.reportarProblema');
    expect(sistema.abrirUrl).toHaveBeenCalledTimes(2);
    for (const c of sistema.abrirUrl.mock.calls) expect(c).toEqual([URL_ISSUES_NUEVO]);
    expect(URL_ISSUES_NUEVO).toMatch(
      /^https:\/\/github\.com\/[^/?#]+\/[^/?#]+\/issues\/new\/choose$/,
    );
  });

  it('sin servicio (pruebas, desarrollo) devuelve un error en vez de caerse', async () => {
    const { llamar } = montar(false);
    expect((await llamar('actualizador.estado')).ok).toBe(false);
  });
});
