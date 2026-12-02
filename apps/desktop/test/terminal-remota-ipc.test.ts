import type { HostGuardado, Nucleo } from '@pel/core';
import { describe, expect, it, vi } from 'vitest';
import {
  MANEJADORES_TERMINAL_REMOTA as M,
  type ContextoTerminalRemota,
} from '../src/main/terminalRemotaIpc';
import { RutasElegidas } from '../src/main/validacion';

const HOST: HostGuardado = {
  id: '0123456789abcdef',
  nombre: 'Servidor',
  protocolo: 'ssh',
  host: 'srv.ejemplo.com',
  puerto: 22,
  usuario: 'ana',
  auth: 'contrasena',
  rutaClave: null,
  agente: 'openssh',
  recordarContrasena: false,
  keepalive: true,
};
const ID_SESION = 'a'.repeat(32);

function banco() {
  const secretos = new Map<string, string>();
  const tr = {
    host: vi.fn(async () => ({ ...HOST })),
    hosts: vi.fn(async () => [{ ...HOST }]),
    guardarHost: vi.fn(async (h: HostGuardado) => h),
    borrarHost: vi.fn(async () => undefined),
    conectar: vi.fn(async () => ({ id: ID_SESION })),
    guardarGrabacion: vi.fn(async (_id: string, destino: string) => ({
      ruta: destino.replace('.cast', ' (1).cast'),
    })),
    abrirCast: vi.fn(async () => ({ eventos: [] })),
    subirAsciinema: vi.fn(async () => ({ url: 'https://asciinema.org/a/x' })),
    servidorAsciinema: vi.fn(async () => 'https://asciinema.org'),
    escribir: vi.fn(),
    olvidarHuella: vi.fn(async () => true),
  };
  const n = { terminalRemota: tr } as unknown as Nucleo;
  const s: ContextoTerminalRemota = {
    elegidas: new RutasElegidas(),
    secretos: {
      guardar: vi.fn(async (id: string, v: string) => void secretos.set(id, v)),
      leer: vi.fn(async (id: string) => secretos.get(id) ?? null),
      borrar: vi.fn(async (id: string) => void secretos.delete(id)),
      hay: vi.fn((id: string) => secretos.has(id)),
      disponible: vi.fn(() => true),
    } as unknown as ContextoTerminalRemota['secretos'],
    elegirArchivo: vi.fn(async () => 'C:\\claves\\id_ed25519'),
    guardarArchivo: vi.fn(async (nombre?: string) => `C:\\grabaciones\\${nombre}`),
    abrirUrl: vi.fn(async () => undefined),
    version: vi.fn(async () => '1.0.0'),
  };
  return { n, s, tr, secretos };
}

const conexion = (o: Record<string, unknown> = {}) => ({
  protocolo: 'ssh',
  host: 'srv.ejemplo.com',
  puerto: 22,
  usuario: 'ana',
  auth: 'contrasena',
  columnas: 80,
  filas: 24,
  hostId: HOST.id,
  ...o,
});

describe('IPC de la terminal remota', () => {
  it('la contraseña recordada solo se lee con usarGuardada y solo se guarda con recordar', async () => {
    const { n, s, tr, secretos } = banco();
    await M['terminalRemota.conectar'](n, s, conexion(), { contrasena: 'una clave' });
    expect(secretos.size).toBe(0);
    expect(tr.conectar).toHaveBeenLastCalledWith(expect.anything(), {
      contrasena: 'una clave',
      frase: null,
    });

    const r = await M['terminalRemota.conectar'](n, s, conexion(), {
      contrasena: 'una clave',
      recordar: true,
    });
    expect(r).toEqual({ id: ID_SESION });
    expect(secretos.get(`ssh:${HOST.id}`)).toBe('una clave');
    expect(tr.guardarHost).toHaveBeenCalledWith(
      expect.objectContaining({ recordarContrasena: true }),
    );

    await M['terminalRemota.conectar'](n, s, conexion(), { usarGuardada: true });
    expect(tr.conectar).toHaveBeenLastCalledWith(expect.anything(), {
      contrasena: 'una clave',
      frase: null,
    });
    expect(await M['terminalRemota.hayContrasena'](n, s, HOST.id)).toBe(true);
    await M['terminalRemota.olvidarContrasena'](n, s, HOST.id);
    expect(secretos.size).toBe(0);
  });

  it('la clave privada tiene que salir del diálogo o del host guardado', async () => {
    const { n, s, tr } = banco();
    await expect(
      M['terminalRemota.conectar'](
        n,
        s,
        conexion({ auth: 'clave', rutaClave: 'C:\\otra\\clave' }),
        {},
      ),
    ).rejects.toThrow(/diálogo/);
    expect(tr.conectar).not.toHaveBeenCalled();
    const elegida = await M['terminalRemota.elegirClave'](n, s);
    await M['terminalRemota.conectar'](n, s, conexion({ auth: 'clave', rutaClave: elegida }), {});
    expect(tr.conectar).toHaveBeenCalledTimes(1);
    tr.host.mockResolvedValueOnce({ ...HOST, auth: 'clave', rutaClave: 'D:\\guardada\\id' });
    await M['terminalRemota.conectar'](
      n,
      s,
      conexion({ auth: 'clave', rutaClave: 'D:\\guardada\\id' }),
      {},
    );
    expect(tr.conectar).toHaveBeenCalledTimes(2);
  });

  it('valida ids, tamaños y confirmaciones', async () => {
    const { n, s, tr } = banco();
    expect(() => M['terminalRemota.escribir'](n, s, '../x', 'ls')).toThrow();
    expect(() => M['terminalRemota.escribir'](n, s, ID_SESION, 'x'.repeat(70_000))).toThrow();
    M['terminalRemota.escribir'](n, s, ID_SESION, 'ls');
    expect(tr.escribir).toHaveBeenCalledWith(ID_SESION, 'ls');
    await expect(M['terminalRemota.conectar'](n, s, conexion({ puerto: 0 }), {})).rejects.toThrow();
    await expect(
      M['terminalRemota.conectar'](n, s, conexion({ protocolo: 'rdp' }), {}),
    ).rejects.toThrow();
    expect(() => M['terminalRemota.olvidarHuella'](n, s, 'srv', 22, 'si')).toThrow();
    await expect(M['terminalRemota.borrarHost'](n, s, HOST.id, false)).rejects.toThrow();
    expect(tr.borrarHost).not.toHaveBeenCalled();
  });

  it('guardar la grabación usa el diálogo y registra la ruta final para reproducirla o subirla', async () => {
    const { n, s, tr } = banco();
    const r = await M['terminalRemota.guardarGrabacion'](n, s, ID_SESION, 'demo.cast');
    expect(r).toEqual({ ruta: 'C:\\grabaciones\\demo (1).cast' });
    await M['terminalRemota.abrirCast'](n, s, 'C:\\grabaciones\\demo (1).cast');
    expect(tr.abrirCast).toHaveBeenCalled();
    expect(() => M['terminalRemota.abrirCast'](n, s, 'C:\\otra\\x.cast')).toThrow(/diálogo/);
    (s.guardarArchivo as ReturnType<typeof vi.fn>).mockResolvedValueOnce(null);
    expect(await M['terminalRemota.guardarGrabacion'](n, s, ID_SESION, 'x.cast')).toBeNull();
  });

  it('asciinema: el install-id se crea una vez, cifrado, y nunca vuelve a la ventana', async () => {
    const { n, s, tr, secretos } = banco();
    await M['terminalRemota.guardarGrabacion'](n, s, ID_SESION, 'demo.cast');
    const ruta = 'C:\\grabaciones\\demo (1).cast';
    await expect(
      M['terminalRemota.subirAsciinema'](n, s, ruta, { visibilidad: 'unlisted' }, undefined),
    ).rejects.toThrow();
    expect(secretos.size).toBe(0);
    const r = await M['terminalRemota.subirAsciinema'](
      n,
      s,
      ruta,
      { titulo: 'Demo', visibilidad: 'unlisted' },
      true,
    );
    expect(r).toEqual({ url: 'https://asciinema.org/a/x' });
    const id = secretos.get('asciinema')!;
    expect(id).toMatch(/^[a-f0-9-]{36}$/);
    expect(JSON.stringify(r)).not.toContain(id);
    expect(tr.subirAsciinema).toHaveBeenCalledWith(
      ruta,
      expect.objectContaining({ titulo: 'Demo', visibilidad: 'unlisted' }),
      id,
      true,
      '1.0.0',
    );
    await M['terminalRemota.subirAsciinema'](n, s, ruta, { visibilidad: 'public' }, true);
    expect(secretos.get('asciinema')).toBe(id);

    const v = await M['terminalRemota.vincularAsciinema'](n, s, null, true);
    expect(v).toBeUndefined();
    expect(s.abrirUrl).toHaveBeenCalledWith(`https://asciinema.org/connect/${id}`);
    await expect(M['terminalRemota.vincularAsciinema'](n, s, null, false)).rejects.toThrow();
  });
});
