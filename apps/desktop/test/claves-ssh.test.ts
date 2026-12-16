import { existsSync } from 'node:fs';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { ClavesSsh } from '@pel/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { registrarIpc, type IpcMainLike, type NucleoIpc, type VentanaLike } from '../src/main/ipc';
import { nombreLibre, revisarClaveNueva } from '../src/renderer/utilidades/clavesSsh';

/**
 * Claves SSH (P8): lo que revisa la pantalla y el IPC con el servicio real sobre una carpeta
 * personal INVENTADA en la carpeta temporal. Nunca se toca la carpeta `.ssh` de quien prueba.
 */
type Manejador = (evento: unknown, ...args: unknown[]) => unknown;
type Respuesta = { ok: boolean; valor?: unknown; error?: { mensaje?: string } };

const temporales: string[] = [];
afterEach(async () => {
  for (const t of temporales.splice(0)) await fs.rm(t, { recursive: true, force: true });
});

/** Frase inventada para la prueba; no protege nada real. */
const FRASE = 'frase inventada de prueba';

async function preparar() {
  const inicio = await fs.mkdtemp(path.join(os.tmpdir(), 'wolfcore-ssh-ipc-'));
  temporales.push(inicio);
  const canales = new Map<string, Manejador>();
  const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn as Manejador) };
  const ejecutar = vi.fn(async () => {
    throw new Error('en esta prueba no hay generador del sistema');
  });
  const clavesSsh = new ClavesSsh({ carpetaInicio: () => inicio, generador: () => null, ejecutar });
  const nucleo = { eventos: { on: () => () => undefined }, clavesSsh } as unknown as NucleoIpc;
  const ventana: VentanaLike = { isDestroyed: () => false, webContents: { send: () => undefined } };
  const sistema = {
    elegirCarpeta: vi.fn(async () => null),
    elegirArchivo: vi.fn(async () => null),
    abrirUrl: vi.fn(),
    abrirGrabadora: vi.fn(),
    abrirCarpeta: vi.fn(),
    abrirRecursoRed: vi.fn(async () => undefined),
    copiar: vi.fn(),
    version: vi.fn(async () => '1'),
    guardarArchivo: vi.fn(async () => null),
    elegirArchivos: vi.fn(async () => []),
  };
  registrarIpc(nucleo, ipcMain, ventana, sistema);
  const llamar = (c: string, ...a: unknown[]) =>
    canales.get(`entorno:${c}`)!({}, ...a) as Promise<Respuesta>;
  return { llamar, ssh: path.join(inicio, '.ssh'), ejecutar };
}

describe('Claves SSH: lo que revisa la pantalla', () => {
  it('propone un nombre que aún no existe', () => {
    expect(nombreLibre([])).toBe('id_ed25519');
    expect(nombreLibre(['github.pub'])).toBe('id_ed25519');
    expect(nombreLibre(['id_ed25519.pub'])).toBe('id_ed25519_2');
    expect(nombreLibre(['ID_ED25519.PUB', 'id_ed25519_2.pub'])).toBe('id_ed25519_3');
  });

  it('dice el primer dato que no sirve', () => {
    const base = { nombre: 'id_ed25519', comentario: 'ana@example.com', frase: '', frase2: '' };
    expect(revisarClaveNueva(base)).toBeNull();
    expect(revisarClaveNueva({ ...base, frase: FRASE, frase2: FRASE })).toBeNull();
    for (const nombre of ['', 'con espacio', '../fuera', 'clave.pub', '.oculta', 'a/b', 'a\\b']) {
      expect(revisarClaveNueva({ ...base, nombre }), nombre).toBe('nombre');
    }
    expect(revisarClaveNueva({ ...base, comentario: 'a;b' })).toBe('comentario');
    expect(revisarClaveNueva({ ...base, comentario: '-N' })).toBe('comentario');
    expect(revisarClaveNueva({ ...base, frase: 'corta', frase2: 'corta' })).toBe('frase');
    expect(revisarClaveNueva({ ...base, frase: FRASE, frase2: `${FRASE}.` })).toBe('fraseDistinta');
  });
});

describe('IPC de Claves SSH (P8)', () => {
  it('estado y crear: solo viajan claves públicas, y la segunda vez no se sobrescribe', async () => {
    const t = await preparar();
    expect((await t.llamar('clavesSsh.estado')).valor).toMatchObject({ existe: false, claves: [] });
    expect(existsSync(t.ssh)).toBe(false);

    const peticion = { nombre: 'github', comentario: 'ana@example.com', frase: FRASE };
    const creada = await t.llamar('clavesSsh.crear', peticion);
    expect(creada).toMatchObject({
      ok: true,
      valor: { ok: true, metodo: 'interna', conFrase: true, clave: { archivo: 'github.pub' } },
    });
    expect(t.ejecutar).not.toHaveBeenCalled();
    const privada = await fs.readFile(path.join(t.ssh, 'github'), 'utf8');

    const estado = await t.llamar('clavesSsh.estado');
    expect(estado.valor).toMatchObject({
      existe: true,
      claves: [{ archivo: 'github.pub', comentario: 'ana@example.com', tienePrivada: true }],
    });
    // Ni la privada ni la frase salen por el IPC.
    for (const respuesta of [creada, estado]) {
      const texto = JSON.stringify(respuesta);
      expect(texto).not.toContain('PRIVATE KEY');
      expect(texto).not.toContain(privada.split('\n')[1]);
      expect(texto).not.toContain(FRASE);
    }

    expect((await t.llamar('clavesSsh.crear', { ...peticion, frase: '' })).valor).toEqual({
      ok: false,
      motivo: 'existe',
    });
    expect(await fs.readFile(path.join(t.ssh, 'github'), 'utf8')).toBe(privada);
  });

  it('rechaza lo que no tiene la forma pedida sin crear nada ni repetir la frase', async () => {
    const t = await preparar();
    for (const mala of [
      undefined,
      null,
      'texto',
      [],
      { nombre: 'a', comentario: '' },
      { nombre: 7, comentario: '', frase: '' },
      { nombre: 'a', comentario: '', frase: ['x'] },
      { nombre: 'a', comentario: '', frase: `${FRASE}\n` },
      { nombre: 'a'.repeat(101), comentario: '', frase: '' },
    ]) {
      const r = await t.llamar('clavesSsh.crear', mala);
      expect(r.ok, JSON.stringify(mala)).toBe(false);
      expect(JSON.stringify(r)).not.toContain(FRASE);
    }
    // Con forma correcta pero datos no válidos, lo dice el núcleo como dato.
    for (const [peticion, motivo] of [
      [{ nombre: '../fuera', comentario: '', frase: '' }, 'nombre'],
      [{ nombre: 'config', comentario: '', frase: '' }, 'nombre'],
      [{ nombre: 'a', comentario: '$(id)', frase: '' }, 'comentario'],
      [{ nombre: 'a', comentario: '', frase: 'corta' }, 'frase'],
    ] as const) {
      expect((await t.llamar('clavesSsh.crear', peticion)).valor).toEqual({ ok: false, motivo });
    }
    expect(existsSync(t.ssh)).toBe(false);
  });
});
