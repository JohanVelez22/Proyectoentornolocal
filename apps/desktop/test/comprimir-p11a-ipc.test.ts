import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { registrarIpc, type IpcMainLike, type NucleoIpc, type VentanaLike } from '../src/main/ipc';

/**
 * P11a: Comprimir, Probar y las opciones nuevas de Extraer por IPC. Las rutas salen de diálogos (o
 * de soltar / de Buscar para lo que solo se lee), todo lo demás se valida, y la contraseña no
 * aparece en ningún error.
 */
const dir = mkdtempSync(join(tmpdir(), 'pel-p11a-comprimir-'));
afterAll(() => rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));
const origen = join(dir, 'a.txt');
const zip = join(dir, 'a.zip');
const destino = join(dir, 'salida.zip');
writeFileSync(origen, 'x');
writeFileSync(zip, 'x');
const CLAVE = 'secreto-muy-largo-1234';

type Manejador = (evento: unknown, ...args: unknown[]) => unknown;

function preparar() {
  const canales = new Map<string, Manejador>();
  const ipcMain: IpcMainLike = { handle: (canal, fn) => void canales.set(canal, fn as Manejador) };
  const f = {
    comprimir: vi.fn(async () => ({ archivo: destino })),
    comprimirCancelar: vi.fn(() => true),
    comprimirFormatos: vi.fn(async () => ({ zip: true })),
    descomprimirProbar: vi.fn(async () => ({ correcto: true })),
    descomprimirExtraer: vi.fn(async () => ({ archivos: 1 })),
    descomprimirListar: vi.fn(async () => ({ entradas: [] })),
  };
  const nucleo = { eventos: { on: () => () => undefined }, ...f } as unknown as NucleoIpc;
  const ventana: VentanaLike = { isDestroyed: () => false, webContents: { send: () => undefined } };
  const sistema = {
    elegirCarpeta: vi.fn(async () => dir),
    elegirArchivo: vi.fn(async () => zip),
    abrirUrl: vi.fn(),
    abrirGrabadora: vi.fn(),
    abrirCarpeta: vi.fn(),
    copiar: vi.fn(),
    version: vi.fn(async () => '1'),
    guardarArchivo: vi.fn(async () => destino),
    elegirArchivos: vi.fn(async () => [origen]),
  };
  registrarIpc(nucleo, ipcMain, ventana, sistema);
  const llamar = (ruta: string, ...a: unknown[]) =>
    canales.get(`entorno:${ruta}`)!({}, ...a) as Promise<{
      ok: boolean;
      valor?: unknown;
      error?: unknown;
    }>;
  return { llamar, f, sistema };
}

const OPCIONES = { formato: 'zip', confirmado: true };

describe('herramientas.comprimir (P11a)', () => {
  it('solo acepta orígenes y destino elegidos, y el destino tiene que venir de «Guardar como»', async () => {
    const t = preparar();
    expect((await t.llamar('herramientas.comprimir', [origen], destino, OPCIONES)).ok).toBe(false);
    await t.llamar('sistema.elegirArchivos');
    expect((await t.llamar('herramientas.comprimir', [origen], destino, OPCIONES)).ok).toBe(false);
    // Un archivo elegido para ABRIR no sirve de destino.
    expect((await t.llamar('herramientas.comprimir', [origen], origen, OPCIONES)).ok).toBe(false);
    await t.llamar('sistema.guardarArchivo', 'salida.zip');
    expect(t.f.comprimir).not.toHaveBeenCalled();
    expect((await t.llamar('herramientas.comprimir', [origen], destino, OPCIONES)).ok).toBe(true);
    expect(t.f.comprimir).toHaveBeenCalledWith({
      origenes: [origen],
      destino,
      formato: 'zip',
      confirmado: true,
    });
    // Mezclar uno elegido con uno inventado tampoco pasa.
    expect(
      (await t.llamar('herramientas.comprimir', [origen, join(dir, 'otro')], destino, OPCIONES)).ok,
    ).toBe(false);
    expect((await t.llamar('herramientas.comprimir', [], destino, OPCIONES)).ok).toBe(false);
  });

  it('valida formato, confirmación exacta, nivel, partes y exclusiones', async () => {
    const t = preparar();
    await t.llamar('sistema.elegirArchivos');
    await t.llamar('sistema.guardarArchivo', 'salida.zip');
    const malas: Record<string, unknown>[] = [
      { formato: 'rar', confirmado: true },
      { formato: 'zip' },
      { formato: 'zip', confirmado: 1 },
      { formato: 'zip', confirmado: 'true' },
      { ...OPCIONES, nivel: 10 },
      { ...OPCIONES, nivel: -1 },
      { ...OPCIONES, nivel: 2.5 },
      { ...OPCIONES, nivel: '5' },
      { ...OPCIONES, partes: 1000 },
      { ...OPCIONES, partes: -5 },
      { ...OPCIONES, excluir: 'node_modules' },
      { ...OPCIONES, excluir: Array(51).fill('*.x') },
      { ...OPCIONES, excluir: ['x'.repeat(201)] },
      { ...OPCIONES, contrasena: 7 },
      { ...OPCIONES, contrasena: 'x'.repeat(257) },
    ];
    for (const o of malas) {
      expect(
        (await t.llamar('herramientas.comprimir', [origen], destino, o)).ok,
        JSON.stringify(o).slice(0, 60),
      ).toBe(false);
    }
    expect((await t.llamar('herramientas.comprimir', [origen], destino, null)).ok).toBe(false);
    expect(t.f.comprimir).not.toHaveBeenCalled();
    const buenas = {
      formato: '7z',
      confirmado: true,
      nivel: 9,
      partes: 1024 * 1024,
      excluir: ['*.log', 'node_modules'],
    };
    expect((await t.llamar('herramientas.comprimir', [origen], destino, buenas)).ok).toBe(true);
    expect(t.f.comprimir).toHaveBeenCalledWith({ origenes: [origen], destino, ...buenas });
  });

  it('la contraseña llega al núcleo y no aparece en un error; vacía es «sin contraseña»', async () => {
    const t = preparar();
    await t.llamar('sistema.elegirArchivos');
    await t.llamar('sistema.guardarArchivo', 'salida.zip');
    await t.llamar('herramientas.comprimir', [origen], destino, { ...OPCIONES, contrasena: '' });
    expect(t.f.comprimir).toHaveBeenLastCalledWith(
      expect.not.objectContaining({ contrasena: expect.anything() }),
    );
    await t.llamar('herramientas.comprimir', [origen], destino, { ...OPCIONES, contrasena: CLAVE });
    expect(t.f.comprimir).toHaveBeenLastCalledWith(expect.objectContaining({ contrasena: CLAVE }));
    // Un fallo cualquiera con la contraseña puesta: la respuesta no la repite.
    const mal = await t.llamar('herramientas.comprimir', [origen], destino, {
      formato: 'nada',
      confirmado: true,
      contrasena: CLAVE,
    });
    expect(mal.ok).toBe(false);
    expect(JSON.stringify(mal)).not.toContain(CLAVE);
    const largo = await t.llamar('herramientas.comprimir', [origen], destino, {
      ...OPCIONES,
      contrasena: CLAVE.repeat(20),
    });
    expect(JSON.stringify(largo)).not.toContain(CLAVE);
  });

  it('cancelar y formatos no llevan argumentos', async () => {
    const t = preparar();
    expect(await t.llamar('herramientas.comprimirCancelar')).toEqual({ ok: true, valor: true });
    expect((await t.llamar('herramientas.comprimirFormatos')).valor).toEqual({ zip: true });
  });
});

describe('descomprimir: probar, contraseña, selección y conflictos (P11a)', () => {
  it('probar exige un archivo elegido (o soltado) y pasa solo contraseña y topes', async () => {
    const t = preparar();
    expect((await t.llamar('herramientas.descomprimirProbar', zip)).ok).toBe(false);
    await t.llamar('sistema.elegirArchivo');
    expect((await t.llamar('herramientas.descomprimirProbar', zip)).ok).toBe(true);
    expect(t.f.descomprimirProbar).toHaveBeenLastCalledWith({ archivo: zip });
    await t.llamar('herramientas.descomprimirProbar', zip, {
      contrasena: CLAVE,
      limites: { bytes: 10 },
      destino: 'C:\\',
    });
    expect(t.f.descomprimirProbar).toHaveBeenLastCalledWith({
      archivo: zip,
      contrasena: CLAVE,
      limites: { bytes: 10 },
    });
    expect((await t.llamar('herramientas.descomprimirProbar', zip, 'x')).ok).toBe(false);
  });

  it('extraer valida la política, la selección y la contraseña', async () => {
    const t = preparar();
    await t.llamar('sistema.elegirArchivo');
    const base = { confirmado: true };
    for (const malo of [
      { ...base, conflictos: 'pisar' },
      { ...base, conflictos: 3 },
      { ...base, seleccion: 'a.txt' },
      { ...base, seleccion: [1] },
      { ...base, seleccion: Array(5001).fill('a') },
      { ...base, contrasena: {} },
    ]) {
      expect((await t.llamar('herramientas.descomprimirExtraer', zip, null, malo)).ok).toBe(false);
    }
    expect(t.f.descomprimirExtraer).not.toHaveBeenCalled();
    const r = await t.llamar('herramientas.descomprimirExtraer', zip, null, {
      ...base,
      conflictos: 'renombrar',
      seleccion: ['docs', 'a.txt'],
      contrasena: CLAVE,
      sobrescribir: 'sí',
    });
    expect(r.ok).toBe(true);
    expect(t.f.descomprimirExtraer).toHaveBeenCalledWith({
      archivo: zip,
      destino: null,
      confirmado: true,
      sobrescribir: false,
      conflictos: 'renombrar',
      seleccion: ['docs', 'a.txt'],
      contrasena: CLAVE,
    });
  });
});
