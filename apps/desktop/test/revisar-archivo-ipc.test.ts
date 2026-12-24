import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { RevisarArchivo, type FetchVirusTotal } from '@pel/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { registrarIpc, type IpcMainLike, type NucleoIpc, type VentanaLike } from '../src/main/ipc';
import type { SecretosIpc } from '../src/main/ipc';

/**
 * Revisar archivo: el IPC con el servicio real sobre una carpeta temporal. El antivirus y
 * VirusTotal son falsos: nunca se ejecuta MpCmdRun ni clamscan ni se habla con internet.
 */
type Manejador = (evento: unknown, ...args: unknown[]) => unknown;
type Respuesta = { ok: boolean; valor?: unknown; error?: { mensaje?: string } };

const temporales: string[] = [];
afterEach(async () => {
  for (const t of temporales.splice(0)) await fs.rm(t, { recursive: true, force: true });
});

const CLAVE = 'f'.repeat(64);

function secretosEnMemoria(): SecretosIpc & { datos: Map<string, string> } {
  const datos = new Map<string, string>();
  return {
    datos,
    guardar: vi.fn(async (id: string, v: string) => void datos.set(id, v)),
    leer: vi.fn(async (id: string) => datos.get(id) ?? null),
    borrar: vi.fn(async (id: string) => void datos.delete(id)),
    hay: (id: string) => datos.has(id),
    estado: vi.fn(async (id: string) => {
      const v = datos.get(id);
      return { configurada: v !== undefined, final: v ? v.slice(-4) : null };
    }),
    disponible: () => true,
    guardarTokenGithub: vi.fn(),
    leerTokenGithub: vi.fn(),
    borrarTokenGithub: vi.fn(),
    hayTokenGithub: () => false,
  } as unknown as SecretosIpc & { datos: Map<string, string> };
}

async function preparar(
  o: { fetch?: FetchVirusTotal; elegido?: string | null; aceptaSubida?: boolean } = {},
) {
  const base = await fs.mkdtemp(path.join(os.tmpdir(), 'wolfcore-revisar-ipc-'));
  temporales.push(base);
  const canales = new Map<string, Manejador>();
  const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn as Manejador) };
  const escanear = vi.fn<
    (archivo: string) => Promise<{ motor: 'clamav'; codigo: number; salida: string }>
  >(async () => ({ motor: 'clamav', codigo: 0, salida: '' }));
  const papelera = vi.fn(async () => true);
  const pedidos: { url: string; init: RequestInit }[] = [];
  const revisarArchivo = new RevisarArchivo({
    escaner: () => ({ disponible: true, motor: 'clamav', ejecutable: '/usr/bin/clamscan' }),
    escanear,
    papelera,
    origen: async () => null,
    fetchImpl:
      o.fetch ??
      (async (url, init) => {
        pedidos.push({ url, init });
        return new Response(JSON.stringify({ error: {} }), { status: 404 });
      }),
  });
  const nucleo = {
    eventos: { on: () => () => undefined },
    revisarArchivo,
  } as unknown as NucleoIpc;
  const ventana: VentanaLike = { isDestroyed: () => false, webContents: { send: () => undefined } };
  const abrirUrl = vi.fn(async () => undefined);
  const mostrarEnCarpeta = vi.fn();
  const elegirArchivo = vi.fn(async () => o.elegido ?? null);
  const sistema = {
    elegirCarpeta: vi.fn(async () => null),
    elegirArchivo,
    abrirUrl,
    abrirGrabadora: vi.fn(),
    abrirCarpeta: vi.fn(),
    abrirRecursoRed: vi.fn(async () => undefined),
    copiar: vi.fn(),
    version: vi.fn(async () => '1'),
    guardarArchivo: vi.fn(async () => null),
    elegirArchivos: vi.fn(async () => []),
    ...(o.aceptaSubida === undefined
      ? {}
      : { confirmarSubidaVirusTotal: vi.fn(async () => o.aceptaSubida === true) }),
  };
  const secretos = secretosEnMemoria();
  registrarIpc(nucleo, ipcMain, ventana, sistema, undefined, undefined, {
    secretos,
    mostrarEnCarpeta,
  });
  const llamar = (c: string, ...a: unknown[]) =>
    canales.get(`entorno:${c}`)!({}, ...a) as Promise<Respuesta>;
  return {
    llamar,
    base,
    escanear,
    papelera,
    abrirUrl,
    mostrarEnCarpeta,
    secretos,
    pedidos,
    sistema,
  };
}

describe('Revisar archivo: IPC', () => {
  it('el arrastre: solo archivos regulares con ruta absoluta; después todo va por id', async () => {
    const { llamar, base, escanear, mostrarEnCarpeta, abrirUrl } = await preparar();
    const f = path.join(base, 'a.txt');
    await fs.writeFile(f, 'texto normal');
    const r = await llamar('revisarArchivo.soltado', f);
    expect(r.ok).toBe(true);
    const v = r.valor as { ok: true; archivo: { id: string; sha256: string; ruta: string } };
    expect(v.ok).toBe(true);
    // El archivo lleva su ruta para enseñársela a la persona; las acciones siguen yendo por id.
    expect(v.archivo.ruta).toBe(f);
    // Una carpeta no es un archivo.
    const c = await llamar('revisarArchivo.soltado', base);
    expect(c.valor).toEqual({ ok: false, motivo: 'noEsArchivo' });
    // Antivirus por id: su respuesta no incluye la ruta (va por id).
    const av = await llamar('revisarArchivo.antivirus', v.archivo.id);
    expect(av.valor).toEqual({ estado: 'limpio', motor: 'clamav' });
    expect(JSON.stringify(av.valor)).not.toContain(base);
    expect(escanear.mock.calls[0]![0]).toBe(f);
    // Abrir carpeta y ver en VirusTotal: la ruta y la dirección las pone el proceso principal.
    await llamar('revisarArchivo.abrirCarpeta', v.archivo.id);
    expect(mostrarEnCarpeta).toHaveBeenCalledWith(f);
    await llamar('revisarArchivo.verEnVirusTotal', v.archivo.id);
    expect(abrirUrl).toHaveBeenCalledWith(
      `https://www.virustotal.com/gui/file/${v.archivo.sha256}`,
    );
  });

  it('el diálogo cancelado devuelve null', async () => {
    const { llamar } = await preparar({ elegido: null });
    expect((await llamar('revisarArchivo.elegir')).valor).toBeNull();
  });

  it('la clave se guarda en el almacén, nunca vuelve y solo viaja en la cabecera', async () => {
    const { llamar, base, secretos, pedidos } = await preparar();
    const mala = await llamar('revisarArchivo.guardarClave', 'con espacios no');
    expect(mala.valor).toEqual({ ok: false, motivo: 'formato' });
    const g = await llamar('revisarArchivo.guardarClave', CLAVE);
    expect(g.valor).toEqual({ ok: true, clave: { configurada: true, final: 'ffff' } });
    expect(secretos.datos.get('virustotal')).toBe(CLAVE);
    const estado = await llamar('revisarArchivo.estado');
    expect(JSON.stringify(estado)).not.toContain(CLAVE);
    const f = path.join(base, 'b.bin');
    await fs.writeFile(f, 'x');
    const r = (await llamar('revisarArchivo.soltado', f)).valor as { archivo: { id: string } };
    const vt = await llamar('revisarArchivo.virusTotal', r.archivo.id);
    expect(vt.valor).toEqual({ ok: true, conocido: false });
    expect((pedidos[0]!.init.headers as Record<string, string>)['x-apikey']).toBe(CLAVE);
    expect(JSON.stringify(vt)).not.toContain(CLAVE);
    const b = await llamar('revisarArchivo.borrarClave');
    expect(b.valor).toEqual({ configurada: false, final: null });
    const sin = await llamar('revisarArchivo.virusTotal', r.archivo.id);
    expect(sin.valor).toEqual({ ok: false, motivo: 'sinClave' });
  });

  it('subir y papelera exigen confirmado === true', async () => {
    const { llamar, base, papelera, pedidos } = await preparar();
    await llamar('revisarArchivo.guardarClave', CLAVE);
    const f = path.join(base, 'c.txt');
    await fs.writeFile(f, 'x');
    const r = (await llamar('revisarArchivo.soltado', f)).valor as { archivo: { id: string } };
    expect((await llamar('revisarArchivo.subir', r.archivo.id, 'true')).valor).toEqual({
      ok: false,
      motivo: 'sinConfirmar',
    });
    expect(pedidos).toHaveLength(0);
    expect((await llamar('revisarArchivo.papelera', r.archivo.id, 1)).valor).toEqual({
      ok: false,
      motivo: 'sinConfirmar',
    });
    expect(papelera).not.toHaveBeenCalled();
    expect((await llamar('revisarArchivo.papelera', r.archivo.id, true)).valor).toEqual({
      ok: true,
    });
    expect(papelera).toHaveBeenCalledWith(f);
  });

  it('subir pide además el diálogo nativo: sin él o rechazado, no sale nada', async () => {
    for (const aceptaSubida of [undefined, false]) {
      const { llamar, base, pedidos } = await preparar({ aceptaSubida });
      await llamar('revisarArchivo.guardarClave', CLAVE);
      const f = path.join(base, 'd.txt');
      await fs.writeFile(f, 'x');
      const r = (await llamar('revisarArchivo.soltado', f)).valor as { archivo: { id: string } };
      expect((await llamar('revisarArchivo.subir', r.archivo.id, true)).valor).toEqual({
        ok: false,
        motivo: 'cancelado',
      });
      expect(pedidos).toHaveLength(0);
    }
  });

  it('subir: con el diálogo nativo aceptado, se sube y el diálogo nombra el archivo', async () => {
    const { llamar, base, pedidos, sistema } = await preparar({ aceptaSubida: true });
    await llamar('revisarArchivo.guardarClave', CLAVE);
    const f = path.join(base, 'informe.txt');
    await fs.writeFile(f, 'x');
    const r = (await llamar('revisarArchivo.soltado', f)).valor as { archivo: { id: string } };
    await llamar('revisarArchivo.subir', r.archivo.id, true);
    expect(sistema.confirmarSubidaVirusTotal).toHaveBeenCalledWith('informe.txt');
    expect(pedidos.length).toBeGreaterThan(0);
  });
});
