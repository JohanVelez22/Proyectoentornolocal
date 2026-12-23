import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { ErrorWolf } from '@pel/core';
import { registrarIpc, type IpcMainLike, type NucleoIpc, type VentanaLike } from '../src/main/ipc';

/**
 * P11a: las acciones de un resultado de Buscar valen también para una CARPETA. La ventana manda
 * solo el id de la búsqueda y el número del resultado; la ruta la pone el núcleo.
 */
const dir = mkdtempSync(join(tmpdir(), 'pel-p11a-buscar-'));
afterAll(() => rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));
const archivo = join(dir, 'a.zip');
writeFileSync(archivo, 'x');

type Manejador = (evento: unknown, ...args: unknown[]) => unknown;

function preparar(
  elemento: { ruta: string; esCarpeta: boolean },
  extra: Record<string, unknown> = {},
) {
  const canales = new Map<string, Manejador>();
  const ipcMain: IpcMainLike = { handle: (canal, fn) => void canales.set(canal, fn as Manejador) };
  const nucleo = {
    eventos: { on: () => () => undefined },
    elementoDeResultadoBusqueda: vi.fn(async () => elemento),
    abrirTerminalEnResultadoBusqueda: vi.fn(async () => undefined),
    comprimir: vi.fn(async () => ({ archivo: 'x' })),
    ...extra,
  } as unknown as NucleoIpc;
  const ventana: VentanaLike = { isDestroyed: () => false, webContents: { send: () => undefined } };
  const sistema = {
    elegirCarpeta: vi.fn(async () => dir),
    elegirArchivo: vi.fn(async () => archivo),
    abrirUrl: vi.fn(),
    abrirGrabadora: vi.fn(),
    abrirCarpeta: vi.fn(),
    copiar: vi.fn(),
    version: vi.fn(async () => '1'),
    guardarArchivo: vi.fn(async () => null),
    elegirArchivos: vi.fn(async () => []),
  };
  const mostrarEnCarpeta = vi.fn();
  registrarIpc(nucleo, ipcMain, ventana, sistema, undefined, undefined, { mostrarEnCarpeta });
  const llamar = (ruta: string, ...a: unknown[]) =>
    canales.get(`entorno:${ruta}`)!({}, ...a) as Promise<{
      ok: boolean;
      valor?: unknown;
      error?: { codigo?: string };
    }>;
  return { llamar, nucleo, sistema, mostrarEnCarpeta };
}

describe('acciones de un resultado de Buscar (P11a)', () => {
  it('«Abrir ubicación» de una CARPETA la muestra en el explorador con la ruta del núcleo', async () => {
    const t = preparar({ ruta: dir, esCarpeta: true });
    expect(await t.llamar('buscar.mostrarEnCarpeta', 'b1', 4)).toEqual({ ok: true });
    expect(t.nucleo.elementoDeResultadoBusqueda).toHaveBeenCalledWith('b1', 4);
    expect(t.mostrarEnCarpeta).toHaveBeenCalledWith(dir);
  });

  it('copiar la ruta la pone en el portapapeles sin devolverla; la terminal recibe los dos números', async () => {
    const t = preparar({ ruta: dir, esCarpeta: true });
    expect(await t.llamar('buscar.copiarRuta', 'b1', 4)).toEqual({ ok: true });
    expect(t.sistema.copiar).toHaveBeenCalledWith(dir);
    expect((await t.llamar('buscar.abrirTerminal', 'b1', 4)).ok).toBe(true);
    expect(t.nucleo.abrirTerminalEnResultadoBusqueda).toHaveBeenCalledWith('b1', 4);
  });

  it('una ruta (o cualquier cosa que no sea un número) en lugar del resultado se rechaza sin tocar nada', async () => {
    const t = preparar({ ruta: dir, esCarpeta: true });
    for (const canal of [
      'buscar.mostrarEnCarpeta',
      'buscar.copiarRuta',
      'buscar.abrirTerminal',
      'buscar.prepararArchivador',
    ]) {
      for (const malo of [dir, '3', -1, 0, 1.5, null, {}, 2_000_000]) {
        expect((await t.llamar(canal, 'b1', malo)).ok, `${canal} ${String(malo)}`).toBe(false);
      }
      for (const malo of [dir.repeat(10), '', 7, null]) {
        expect((await t.llamar(canal, malo, 1)).ok).toBe(false);
      }
    }
    expect(t.nucleo.elementoDeResultadoBusqueda).not.toHaveBeenCalled();
    expect(t.nucleo.abrirTerminalEnResultadoBusqueda).not.toHaveBeenCalled();
    expect(t.mostrarEnCarpeta).not.toHaveBeenCalled();
    expect(t.sistema.copiar).not.toHaveBeenCalled();
  });

  it('un resultado caducado sale con su código y no se muestra ni se copia nada', async () => {
    const t = preparar(
      { ruta: dir, esCarpeta: true },
      {
        elementoDeResultadoBusqueda: vi.fn(async () => {
          throw new ErrorWolf('buscar.resultado_caducado', 'caducó');
        }),
      },
    );
    for (const canal of [
      'buscar.mostrarEnCarpeta',
      'buscar.copiarRuta',
      'buscar.prepararArchivador',
    ]) {
      expect(await t.llamar(canal, 'b1', 1)).toMatchObject({
        ok: false,
        error: { codigo: 'buscar.resultado_caducado' },
      });
    }
    expect(t.mostrarEnCarpeta).not.toHaveBeenCalled();
    expect(t.sistema.copiar).not.toHaveBeenCalled();
  });

  it('preparar Comprimir registra la ruta solo para comprimir y descomprimir, no para leerla en otra herramienta', async () => {
    const t = preparar({ ruta: archivo, esCarpeta: false });
    // Antes de prepararla, Descomprimir no la acepta.
    expect((await t.llamar('herramientas.descomprimirListar', archivo, null)).ok).toBe(false);
    expect(await t.llamar('buscar.prepararArchivador', 'b1', 2)).toEqual({
      ok: true,
      valor: { ruta: archivo, esCarpeta: false },
    });
    // El editor de código y Quitar BOM (rutas de «abrir») siguen sin aceptarla.
    expect((await t.llamar('editorCodigo.abrir', archivo, {})).ok).toBe(false);
    expect((await t.llamar('herramientas.limpiarBom', [archivo])).ok).toBe(false);
  });
});

describe('«Abrir carpeta» después de guardar (sistema.mostrarEnCarpeta)', () => {
  it('un archivo local que existe se muestra seleccionado en el explorador', async () => {
    const t = preparar({ ruta: dir, esCarpeta: true });
    expect(await t.llamar('sistema.mostrarEnCarpeta', archivo)).toEqual({ ok: true });
    expect(t.mostrarEnCarpeta).toHaveBeenCalledWith(archivo);
  });

  it('una ruta de red, una que no existe o algo que no es texto no llega al explorador', async () => {
    const t = preparar({ ruta: dir, esCarpeta: true });
    for (const ruta of [
      '\\\\otro-equipo\\recurso\\a.zip',
      '//otro/a',
      join(dir, 'no-existe.txt'),
      7,
    ]) {
      expect((await t.llamar('sistema.mostrarEnCarpeta', ruta)).ok, String(ruta)).toBe(false);
    }
    expect(t.mostrarEnCarpeta).not.toHaveBeenCalled();
  });
});
