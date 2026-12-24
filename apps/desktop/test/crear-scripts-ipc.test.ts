import { existsSync, readFileSync } from 'node:fs';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { CrearScripts } from '@pel/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { registrarIpc, type IpcMainLike, type NucleoIpc, type VentanaLike } from '../src/main/ipc';

/**
 * Crear scripts: el IPC con el servicio real sobre una carpeta temporal. El «compilador» es una
 * función falsa: nunca se llama a csc.exe ni se ejecuta un script.
 */
type Manejador = (evento: unknown, ...args: unknown[]) => unknown;
type Respuesta = { ok: boolean; valor?: unknown; error?: { mensaje?: string } };

const temporales: string[] = [];
afterEach(async () => {
  for (const t of temporales.splice(0)) await fs.rm(t, { recursive: true, force: true });
});

async function preparar(o: { compilador?: string | null; destino?: string | null } = {}) {
  const base = await fs.mkdtemp(path.join(os.tmpdir(), 'wolfcore-scripts-ipc-'));
  temporales.push(base);
  const canales = new Map<string, Manejador>();
  const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn as Manejador) };
  // El «compilador» deja un .exe inventado donde diga /out: (sin ejecutar nada).
  const ejecutar = vi.fn(async (_exe: string, args: string[]) => {
    const salida = args.find((a) => a.startsWith('/out:'))!.slice(5);
    await fs.writeFile(salida, 'MZ inventado');
    return { salida: '' };
  });
  const crearScripts = new CrearScripts({
    carpetaTrabajo: () => path.join(base, 'trabajo'),
    compilador: () =>
      o.compilador === undefined
        ? 'C:\\Windows\\Microsoft.NET\\Framework64\\v4.0.30319\\csc.exe'
        : o.compilador,
    ejecutar,
    rutaPropias: () => path.join(base, 'etc', 'plantillas-scripts.json'),
  });
  const nucleo = { eventos: { on: () => () => undefined }, crearScripts } as unknown as NucleoIpc;
  const ventana: VentanaLike = { isDestroyed: () => false, webContents: { send: () => undefined } };
  const destino = o.destino === undefined ? path.join(base, 'salida') : o.destino;
  const guardarArchivo = vi.fn(async () => destino);
  const sistema = {
    elegirCarpeta: vi.fn(async () => null),
    elegirArchivo: vi.fn(async () => null),
    abrirUrl: vi.fn(),
    abrirGrabadora: vi.fn(),
    abrirCarpeta: vi.fn(),
    abrirRecursoRed: vi.fn(async () => undefined),
    copiar: vi.fn(),
    version: vi.fn(async () => '1'),
    guardarArchivo,
    elegirArchivos: vi.fn(async () => []),
  };
  registrarIpc(nucleo, ipcMain, ventana, sistema);
  const llamar = (c: string, ...a: unknown[]) =>
    canales.get(`entorno:${c}`)!({}, ...a) as Promise<Respuesta>;
  return { llamar, base, ejecutar, guardarArchivo, sistema };
}

describe('Crear scripts: IPC', () => {
  it('genera una plantilla y la guarda con la extensión del tipo', async () => {
    const { llamar, base, guardarArchivo } = await preparar();
    const r = await llamar('crearScripts.plantilla', {
      plantilla: 'copiaBd',
      sistema: 'windows',
      tipo: 'ps1',
      parametros: {},
      idioma: 'es',
    });
    expect(r.ok).toBe(true);
    const v = r.valor as { ok: boolean; script: { contenido: string; nombre: string } };
    expect(v.ok).toBe(true);
    const g = await llamar('crearScripts.guardar', {
      contenido: v.script.contenido,
      tipo: 'ps1',
      sistema: 'windows',
      nombre: v.script.nombre,
      hora: '02:00',
    });
    expect(g.ok).toBe(true);
    const valor = g.valor as { guardado: boolean; ruta: string; programacion: { orden: string } };
    expect(valor.guardado).toBe(true);
    expect(valor.ruta).toBe(path.join(base, 'salida.ps1'));
    expect(existsSync(valor.ruta)).toBe(true);
    // PowerShell con BOM y saltos CRLF; la orden de programar lleva la ruta real.
    const bytes = readFileSync(valor.ruta);
    expect([...bytes.subarray(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    expect(bytes.toString('utf8')).toContain('\r\n');
    expect(valor.programacion.orden).toContain('schtasks');
    expect(guardarArchivo).toHaveBeenCalledWith(expect.stringMatching(/\.ps1$/), ['ps1']);
  });

  it('si la persona cancela el diálogo, no se escribe nada', async () => {
    const { llamar } = await preparar({ destino: null });
    const g = await llamar('crearScripts.guardar', {
      contenido: 'echo hola',
      tipo: 'sh',
      sistema: 'linux',
      nombre: 'x.sh',
    });
    expect(g.valor).toEqual({ guardado: false });
  });

  it('compilar exige la confirmación exacta y el compilador; nunca ejecuta el .exe', async () => {
    const { llamar, base, ejecutar, guardarArchivo } = await preparar();
    const peticion = {
      contenido: 'echo hola',
      tipo: 'bat',
      nombre: 'hola',
      consola: true,
      icono: null,
    };
    const sin = await llamar('crearScripts.compilar', peticion, 'si');
    expect(sin.valor).toEqual({ ok: false, motivo: 'sinConfirmar' });
    expect(guardarArchivo).not.toHaveBeenCalled();
    const r = await llamar('crearScripts.compilar', peticion, true);
    expect(r.ok).toBe(true);
    expect((r.valor as { ok: boolean }).ok).toBe(true);
    expect(existsSync(path.join(base, 'salida.exe'))).toBe(true);
    // Solo se llamó al compilador (una vez) y la carpeta de trabajo quedó vacía.
    expect(ejecutar).toHaveBeenCalledTimes(1);
    expect(String(ejecutar.mock.calls[0]![0])).toMatch(/csc\.exe$/i);
    const restos = existsSync(path.join(base, 'trabajo'))
      ? await fs.readdir(path.join(base, 'trabajo'))
      : [];
    expect(restos).toEqual([]);
  });

  it('sin compilador no abre el diálogo', async () => {
    const { llamar, guardarArchivo } = await preparar({ compilador: null });
    const r = await llamar(
      'crearScripts.compilar',
      { contenido: 'echo hola', tipo: 'bat', nombre: 'hola', consola: true, icono: null },
      true,
    );
    expect(r.valor).toEqual({ ok: false, motivo: 'sinCompilador' });
    expect(guardarArchivo).not.toHaveBeenCalled();
  });

  it('rechaza argumentos inválidos sin abrir diálogos', async () => {
    const { llamar, guardarArchivo } = await preparar();
    for (const [canal, args] of [
      ['crearScripts.plantilla', ['no-objeto']],
      [
        'crearScripts.plantilla',
        [{ plantilla: 'copiaBd', sistema: 'windows', tipo: 'ps1', parametros: 'x' }],
      ],
      ['crearScripts.guardar', [{ contenido: '', tipo: 'ps1', sistema: 'windows', nombre: 'a' }]],
      ['crearScripts.guardar', [{ contenido: 'x', tipo: 'exe', sistema: 'windows', nombre: 'a' }]],
      ['crearScripts.guardar', [{ contenido: 'x', tipo: 'sh', sistema: 'linux', nombre: '' }]],
      [
        'crearScripts.guardar',
        [{ contenido: 'x'.repeat(600 * 1024), tipo: 'sh', sistema: 'linux', nombre: 'a' }],
      ],
      [
        'crearScripts.compilar',
        [{ contenido: 'x', tipo: 'ps2', nombre: 'a', consola: true, icono: null }, true],
      ],
      [
        'crearScripts.compilar',
        [{ contenido: 'x', tipo: 'bat', nombre: 'a', consola: 'si', icono: null }, true],
      ],
      ['crearScripts.generarIa', [{ id: '', descripcion: 'x', sistema: 'linux', tipo: 'sh' }]],
      ['crearScripts.cancelarIa', [42]],
    ] as [string, unknown[]][]) {
      const r = await llamar(canal, ...args);
      expect(r.ok, `${canal} ${JSON.stringify(args).slice(0, 80)}`).toBe(false);
    }
    expect(guardarArchivo).not.toHaveBeenCalled();
  });

  it('plantillas propias: crear, editar una familia, exportar e importar con los diálogos', async () => {
    const { llamar, base, guardarArchivo, sistema } = await preparar({
      destino: null,
    });
    const c = await llamar('crearScripts.crearPropia', {
      nombre: 'Mi copia',
      descripcion: 'Copia los documentos',
      familia: 'batch',
      contenido: '@echo off\necho copia\n',
    });
    const creada = c.valor as { ok: true; plantilla: { id: string; nombre: string } };
    expect(creada.ok).toBe(true);
    const a = await llamar('crearScripts.actualizarPropia', creada.plantilla.id, {
      familia: 'posix',
      contenido: 'echo copia\n',
    });
    expect((a.valor as { plantilla: { cuerpos: object } }).plantilla.cuerpos).toEqual({
      batch: '@echo off\necho copia\n',
      posix: 'echo copia\n',
    });
    // Exportar: la ruta la da el diálogo nativo; sin extensión se le añade .json.
    const destino = path.join(base, 'exportadas');
    guardarArchivo.mockResolvedValueOnce(destino);
    const e = await llamar('crearScripts.exportarPropias');
    expect(e.valor).toEqual({ guardado: true, ruta: `${destino}.json`, cantidad: 1 });
    expect(guardarArchivo).toHaveBeenLastCalledWith('plantillas-scripts.json', ['json']);
    // Si ya existe el .json añadido, no se pisa sin preguntar.
    guardarArchivo.mockResolvedValueOnce(destino);
    expect((await llamar('crearScripts.exportarPropias', [creada.plantilla.id])).valor).toEqual({
      guardado: false,
      motivo: 'existe',
    });
    // Importar el mismo archivo: entra con « (2)».
    sistema.elegirArchivo.mockResolvedValueOnce(`${destino}.json` as never);
    const i = await llamar('crearScripts.importarPropias');
    expect(i.valor).toMatchObject({ ok: true, importadas: 1, renombradas: 1 });
    const lista = (await llamar('crearScripts.propias')).valor as { nombre: string }[];
    expect(lista.map((x) => x.nombre)).toEqual(['Mi copia', 'Mi copia (2)']);
    // Cancelar el diálogo de abrir no hace nada.
    expect((await llamar('crearScripts.importarPropias')).valor).toBeNull();
    // Borrar exige el sí exacto.
    expect((await llamar('crearScripts.borrarPropia', creada.plantilla.id, 'si')).valor).toEqual({
      ok: false,
      motivo: 'sinConfirmar',
    });
    expect((await llamar('crearScripts.borrarPropia', creada.plantilla.id, true)).valor).toEqual({
      ok: true,
    });
  });

  it('importar mira el tamaño antes de leer y rechaza un archivo que no es de plantillas', async () => {
    const { llamar, base, sistema } = await preparar();
    const grande = path.join(base, 'grande.json');
    await fs.writeFile(grande, Buffer.alloc(5 * 1024 * 1024, 0x20));
    sistema.elegirArchivo.mockResolvedValueOnce(grande as never);
    expect((await llamar('crearScripts.importarPropias')).valor).toEqual({
      ok: false,
      motivo: 'grande',
    });
    const otro = path.join(base, 'otro.json');
    await fs.writeFile(otro, JSON.stringify({ formato: 'otro', version: 1, plantillas: [] }));
    sistema.elegirArchivo.mockResolvedValueOnce(otro as never);
    expect((await llamar('crearScripts.importarPropias')).valor).toEqual({
      ok: false,
      motivo: 'formato',
    });
    expect((await llamar('crearScripts.propias')).valor).toEqual([]);
    // Sin plantillas no hay nada que exportar (ni se abre el diálogo).
    expect((await llamar('crearScripts.exportarPropias')).valor).toEqual({
      guardado: false,
      motivo: 'vacio',
    });
  });

  it('rechaza peticiones mal formadas de plantillas propias', async () => {
    const { llamar } = await preparar();
    for (const [canal, args] of [
      ['crearScripts.crearPropia', [{ nombre: 'a', familia: 'posix' }]],
      [
        'crearScripts.crearPropia',
        [{ nombre: 'a', familia: 'posix', contenido: 'x'.repeat(600 * 1024) }],
      ],
      ['crearScripts.actualizarPropia', ['0123', { nombre: 'b' }]],
      ['crearScripts.actualizarPropia', ['0123456789abcdef', 'x']],
      ['crearScripts.borrarPropia', [null, true]],
      ['crearScripts.exportarPropias', ['todas']],
    ] as [string, unknown[]][]) {
      const r = await llamar(canal, ...args);
      expect(r.ok, `${canal} ${JSON.stringify(args).slice(0, 60)}`).toBe(false);
    }
  });
});
