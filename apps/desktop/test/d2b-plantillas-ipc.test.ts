import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { GestorIa, ConfigSchema, type Config } from '@pel/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { registrarIpc, type IpcMainLike, type NucleoIpc } from '../src/main/ipc';
import { nombresPlantillas } from '../src/main/validacion';
import { RUTAS_IPC } from '../src/shared/api';

/**
 * D2b: plantillas de proveedor como ARCHIVO .json por el proceso principal. La ruta la elige el
 * diálogo nativo (aquí, simulado) y nunca viaja a la interfaz; exportar no escribe claves; abrir
 * mira el tamaño antes de leer.
 */
const CLAVE = 'sk-proj-ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789abcd';
const temporales: string[] = [];
afterEach(() => {
  for (const d of temporales.splice(0))
    rmSync(d, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});
const carpeta = (): string => {
  const d = mkdtempSync(path.join(os.tmpdir(), 'wc-plantillas-'));
  temporales.push(d);
  return d;
};

function montar(
  o: { guardar?: string | null; abrir?: string | null; secretos?: Map<string, string> } = {},
) {
  let config: Config = ConfigSchema.parse({
    ia: {
      proveedores: [
        {
          id: 'mio',
          tipo: 'compatible',
          nombre: 'Mio',
          urlBase: 'https://a.test/v1',
          modelo: 'gpt-x',
        },
      ],
    },
  });
  const ia = new GestorIa({
    leerConfig: async () => config,
    modificarConfig: async (fn) => {
      const c = structuredClone(config);
      fn(c);
      config = ConfigSchema.parse(c);
    },
    versionado: async () => false,
    carpetaRespaldos: () => 'no-se-usa',
  });
  const canales = new Map<string, (e: unknown, ...a: unknown[]) => unknown>();
  const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn) };
  const nucleo = {
    ia,
    eventos: { on: () => () => undefined, emit: vi.fn() },
  } as unknown as NucleoIpc;
  const guardarArchivo = vi.fn(async () => o.guardar ?? null);
  const elegirArchivo = vi.fn(async () => o.abrir ?? null);
  const guardados = o.secretos ?? new Map<string, string>();
  const secretos = {
    hay: (id: string) => guardados.has(id),
    leer: async (id: string) => guardados.get(id) ?? null,
    borrar: async (id: string) => void guardados.delete(id),
    estado: async (id: string) => (guardados.has(id) ? 'guardada' : 'sin-clave'),
  };
  registrarIpc(
    nucleo,
    ipcMain,
    { isDestroyed: () => false, webContents: { send: vi.fn() } },
    { guardarArchivo, elegirArchivo } as never,
    undefined,
    undefined,
    { secretos: secretos as never },
  );
  const llamar = (c: string, ...a: unknown[]) =>
    canales.get(`entorno:${c}`)!({}, ...a) as Promise<{
      ok: boolean;
      valor?: unknown;
      error?: { codigo?: string; datos?: Record<string, unknown> };
    }>;
  return { llamar, guardarArchivo, elegirArchivo, config: () => config };
}

describe('IPC de plantillas como archivo (D2b)', () => {
  it('los canales nuevos están en la lista cerrada y en el preload', () => {
    const preload = readFileSync(path.join(__dirname, '..', 'src', 'preload', 'index.ts'), 'utf8');
    for (const c of ['ia.plantillasExportarArchivo', 'ia.plantillasAbrirArchivo']) {
      expect(RUTAS_IPC).toContain(c);
      expect(preload).toContain(`'${c}'`);
    }
  });

  it('exportar escribe un .json sin claves con el diálogo de guardar (y añade la extensión)', async () => {
    const d = carpeta();
    const { llamar, guardarArchivo } = montar({ guardar: path.join(d, 'mias') });
    expect(await llamar('ia.plantillasExportarArchivo')).toMatchObject({
      ok: true,
      valor: { guardado: true },
    });
    expect(guardarArchivo).toHaveBeenCalledWith('plantillas-ia.json', ['json']);
    const texto = readFileSync(path.join(d, 'mias.json'), 'utf8');
    expect(JSON.parse(texto).plantillas[0]).toEqual({
      tipo: 'compatible',
      nombre: 'Mio',
      urlBase: 'https://a.test/v1',
      modelo: 'gpt-x',
    });
    expect(texto).not.toMatch(/clave|apiKey|"id"/);
  });

  it('exportar cancelado no escribe nada', async () => {
    const { llamar } = montar({ guardar: null });
    expect(await llamar('ia.plantillasExportarArchivo')).toMatchObject({
      ok: true,
      valor: { guardado: false },
    });
  });

  it('abrir: vista previa con los nombres que ya existen; cancelar devuelve null', async () => {
    const d = carpeta();
    const ruta = path.join(d, 'p.json');
    writeFileSync(
      ruta,
      JSON.stringify({
        formato: 'wolfcore-plantillas-proveedor',
        version: 1,
        plantillas: [
          { tipo: 'compatible', nombre: 'Mio', urlBase: 'https://b.test/v1', modelo: null },
        ],
      }),
    );
    const { llamar, elegirArchivo } = montar({ abrir: ruta });
    const r = await llamar('ia.plantillasAbrirArchivo');
    expect(elegirArchivo).toHaveBeenCalledWith(['json']);
    expect(r.ok).toBe(true);
    expect(r.valor).toMatchObject({ existe: [true], sugeridos: ['Mio (2)'] });
    // La ruta elegida no viaja a la interfaz.
    expect(JSON.stringify(r.valor)).not.toContain(d.replace(/\\/g, '\\\\'));
    expect(await montar({ abrir: null }).llamar('ia.plantillasAbrirArchivo')).toMatchObject({
      ok: true,
      valor: null,
    });
  });

  it('abrir un archivo de más de 256 KB se rechaza sin leerlo, con su motivo', async () => {
    const d = carpeta();
    const ruta = path.join(d, 'grande.json');
    writeFileSync(ruta, 'x'.repeat(256 * 1024 + 1));
    const r = await montar({ abrir: ruta }).llamar('ia.plantillasAbrirArchivo');
    expect(r.ok).toBe(false);
    expect(r.error).toMatchObject({ codigo: 'ia.plantillas_grande', datos: { maximo: 256 } });
  });

  it('abrir un archivo con una clave: motivo propio y nada añadido', async () => {
    const d = carpeta();
    const ruta = path.join(d, 'malo.json');
    writeFileSync(
      ruta,
      JSON.stringify({
        formato: 'wolfcore-plantillas-proveedor',
        version: 1,
        plantillas: [
          {
            tipo: 'compatible',
            nombre: 'X',
            urlBase: 'https://b.test/v1',
            modelo: null,
            apiKey: CLAVE,
          },
        ],
      }),
    );
    const m = montar({ abrir: ruta });
    const r = await m.llamar('ia.plantillasAbrirArchivo');
    expect(r.error?.codigo).toBe('ia.plantillas_clave');
    expect(JSON.stringify(r)).not.toContain(CLAVE);
    expect(m.config().ia.proveedores).toHaveLength(1);
  });

  it('importar con nombres nuevos; los nombres se validan en el borde', async () => {
    const m = montar();
    const texto = JSON.stringify({
      formato: 'wolfcore-plantillas-proveedor',
      version: 1,
      plantillas: [
        { tipo: 'compatible', nombre: 'Mio', urlBase: 'https://b.test/v1', modelo: null },
      ],
    });
    expect((await m.llamar('ia.plantillasImportar', texto, true)).error?.codigo).toBe(
      'ia.plantillas_nombre_existe',
    );
    expect((await m.llamar('ia.plantillasImportar', texto, true, ['Mio (2)'])).ok).toBe(true);
    expect(m.config().ia.proveedores.map((p) => p.nombre)).toEqual(['Mio', 'Mio (2)']);
    expect(() => nombresPlantillas('x')).toThrow();
    expect(() => nombresPlantillas([1])).toThrow();
    expect(() => nombresPlantillas(Array.from({ length: 51 }, () => 'a'))).toThrow();
    expect(nombresPlantillas(['a', 'b'])).toEqual(['a', 'b']);
  });

  it('un proveedor importado no hereda una clave que quedó guardada con su mismo id', async () => {
    const secretos = new Map([
      ['ia:mio', CLAVE],
      ['ia:openai', CLAVE],
      ['ia:otro', CLAVE],
    ]);
    const m = montar({ secretos });
    const texto = JSON.stringify({
      formato: 'wolfcore-plantillas-proveedor',
      version: 1,
      plantillas: [
        { tipo: 'compatible', nombre: 'OpenAI', urlBase: 'https://b.test/v1', modelo: null },
      ],
    });
    const r = await m.llamar('ia.plantillasImportar', texto, true);
    expect(r.ok).toBe(true);
    expect(m.config().ia.proveedores.map((p) => p.id)).toEqual(['mio', 'openai']);
    // La clave sin proveedor del id nuevo se borra; la del proveedor que ya existía y las demás no.
    expect([...secretos.keys()]).toEqual(['ia:mio', 'ia:otro']);
    const publicos = r.valor as { id: string; clave: string }[];
    expect(publicos.find((p) => p.id === 'openai')!.clave).toBe('sin-clave');
    expect(publicos.find((p) => p.id === 'mio')!.clave).toBe('guardada');
    expect(JSON.stringify(r)).not.toContain(CLAVE);
  });
});
