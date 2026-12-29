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
    esperarConexion: vi.fn(async () => true),
    sesionesPutty: vi.fn(async () => [] as { rutaClave: string | null }[]),
    abrirEscritorio: vi.fn(async () => ({ cliente: 'mstsc', contrasena: 'puesta' })),
    bajarArchivo: vi.fn(async (_id: string, _r: string, destino: string) => ({ ruta: destino })),
    subirArchivo: vi.fn(async () => ({ nombre: 'web.zip' })),
    borrarArchivo: vi.fn(async () => undefined),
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
    elegirArchivos: vi.fn(async () => ['C:\\envios\\web.zip']),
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
    // Se guarda cuando el servidor la aceptó (esperarConexion), no antes.
    await vi.waitFor(() => expect(secretos.get(`ssh:${HOST.id}`)).toBe('una clave'));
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
    ).rejects.toMatchObject({ codigo: 'ssh.clave_no_elegida' });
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
    // Una ruta elegida para otra cosa (abrir o guardar otro archivo) no vale como grabación.
    s.elegidas.registrar('C:\\docs\\clave.pem', 'abrir');
    s.elegidas.registrar('C:\\docs\\informe.txt', 'guardar');
    for (const ajena of ['C:\\docs\\clave.pem', 'C:\\docs\\informe.txt']) {
      expect(() => M['terminalRemota.abrirCast'](n, s, ajena)).toThrow(/diálogo/);
      expect(() => M['terminalRemota.revisarCast'](n, s, ajena)).toThrow(/diálogo/);
      await expect(
        M['terminalRemota.subirAsciinema'](n, s, ajena, { visibilidad: 'unlisted' }, true),
      ).rejects.toThrow(/diálogo/);
    }
    // La que se elige en el diálogo de grabaciones, sí.
    (s.elegirArchivo as ReturnType<typeof vi.fn>).mockResolvedValueOnce('C:\\g\\otra.cast');
    await M['terminalRemota.elegirCast'](n, s);
    await M['terminalRemota.abrirCast'](n, s, 'C:\\g\\otra.cast');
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
    const clave = [...secretos.keys()].find((k) => k.startsWith('asciinema:'))!;
    expect(clave).toMatch(/^asciinema:[a-f0-9]{16}$/);
    const id = secretos.get(clave)!;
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
    expect(secretos.get(clave)).toBe(id);
    // Otro servidor, otro install-id: el de asciinema.org nunca viaja a otro sitio.
    await M['terminalRemota.subirAsciinema'](
      n,
      s,
      ruta,
      { visibilidad: 'unlisted', servidor: 'https://cast.ejemplo.com' },
      true,
    );
    const otro = (tr.subirAsciinema.mock.calls.at(-1) as unknown[])[2] as string;
    expect(otro).not.toBe(id);
    expect(secretos.size).toBe(2);

    const v = await M['terminalRemota.vincularAsciinema'](n, s, null, true);
    expect(v).toBeUndefined();
    expect(s.abrirUrl).toHaveBeenCalledWith(`https://asciinema.org/connect/${id}`);
    await expect(M['terminalRemota.vincularAsciinema'](n, s, null, false)).rejects.toThrow();
    // Sin cifrado del sistema no se crea ni se usa ningún install-id.
    (s.secretos.disponible as ReturnType<typeof vi.fn>).mockReturnValue(false);
    await expect(
      M['terminalRemota.subirAsciinema'](n, s, ruta, { visibilidad: 'unlisted' }, true),
    ).rejects.toMatchObject({ codigo: 'secretos.sin_cifrado' });
  });

  it('la contraseña recordada nunca va a otro servidor, puerto o usuario', async () => {
    const { n, s, tr, secretos } = banco();
    secretos.set(`ssh:${HOST.id}`, 'secreta-del-host');
    for (const cambio of [
      { host: 'atacante.ejemplo.com' },
      { puerto: 2222 },
      { usuario: 'root' },
      { protocolo: 'telnet' },
    ]) {
      await expect(
        M['terminalRemota.conectar'](n, s, conexion(cambio), { usarGuardada: true }),
        JSON.stringify(cambio),
      ).rejects.toMatchObject({ codigo: 'ssh.contrasena_no_coincide' });
    }
    // Sin host guardado tampoco.
    await expect(
      M['terminalRemota.conectar'](n, s, conexion({ hostId: null }), { usarGuardada: true }),
    ).rejects.toMatchObject({ codigo: 'ssh.contrasena_no_coincide' });
    expect(tr.conectar).not.toHaveBeenCalled();
    expect(s.secretos.leer).not.toHaveBeenCalled();
    // Recordar una contraseña escrita para otro destino tampoco se acepta.
    await expect(
      M['terminalRemota.conectar'](n, s, conexion({ host: 'otro.ejemplo.com' }), {
        contrasena: 'nueva',
        recordar: true,
      }),
    ).rejects.toMatchObject({ codigo: 'ssh.contrasena_no_coincide' });
    expect(secretos.get(`ssh:${HOST.id}`)).toBe('secreta-del-host');
    // Con el mismo destino (mayúsculas aparte) sí, y el destino sale del host guardado.
    await M['terminalRemota.conectar'](n, s, conexion({ host: 'SRV.ejemplo.com' }), {
      usarGuardada: true,
    });
    expect(tr.conectar).toHaveBeenLastCalledWith(
      expect.objectContaining({ host: 'srv.ejemplo.com', puerto: 22, usuario: 'ana' }),
      { contrasena: 'secreta-del-host', frase: null },
    );
  });

  it('«recordar» solo guarda la contraseña si la autenticación fue correcta', async () => {
    const { n, s, tr, secretos } = banco();
    tr.esperarConexion.mockResolvedValueOnce(false);
    await M['terminalRemota.conectar'](n, s, conexion(), { contrasena: 'mala', recordar: true });
    await new Promise((r) => setTimeout(r, 20));
    expect(secretos.size).toBe(0);
    expect(tr.guardarHost).not.toHaveBeenCalled();
  });

  it('guardar un host: «recordar» no lo decide la ventana y cambiar el destino borra la contraseña', async () => {
    const { n, s, tr, secretos } = banco();
    tr.hosts.mockResolvedValue([{ ...HOST, recordarContrasena: true }]);
    secretos.set(`ssh:${HOST.id}`, 'secreta');
    await M['terminalRemota.guardarHost'](n, s, { ...HOST, nombre: 'Renombrado' });
    expect(tr.guardarHost).toHaveBeenLastCalledWith(
      expect.objectContaining({ recordarContrasena: true }),
    );
    expect(secretos.has(`ssh:${HOST.id}`)).toBe(true);
    await M['terminalRemota.guardarHost'](n, s, { ...HOST, host: 'otro.ejemplo.com' });
    expect(tr.guardarHost).toHaveBeenLastCalledWith(
      expect.objectContaining({ recordarContrasena: false }),
    );
    expect(secretos.has(`ssh:${HOST.id}`)).toBe(false);
    // Un host nuevo no puede nacer con «recordar» aunque la ventana lo pida.
    await M['terminalRemota.guardarHost'](n, s, { ...HOST, id: null, recordarContrasena: true });
    expect(tr.guardarHost).toHaveBeenLastCalledWith(
      expect.objectContaining({ recordarContrasena: false }),
    );
  });

  it('guardar un host: la ruta de la clave sale del diálogo, del host o de PuTTY (nunca UNC)', async () => {
    const { n, s, tr } = banco();
    const conClave = (rutaClave: string) => ({ ...HOST, auth: 'clave', rutaClave });
    await expect(
      M['terminalRemota.guardarHost'](n, s, conClave('C:\\Windows\\System32\\config\\SAM')),
    ).rejects.toMatchObject({ codigo: 'ssh.clave_no_elegida' });
    await expect(
      M['terminalRemota.guardarHost'](n, s, conClave('\\\\atacante\\recurso\\id')),
    ).rejects.toMatchObject({ codigo: 'ssh.clave_no_elegida' });
    expect(tr.guardarHost).not.toHaveBeenCalled();
    // Elegida en el diálogo.
    const elegida = (await M['terminalRemota.elegirClave'](n, s)) as string;
    await M['terminalRemota.guardarHost'](n, s, conClave(elegida));
    // La que ya tenía el host.
    tr.hosts.mockResolvedValueOnce([{ ...HOST, auth: 'clave', rutaClave: 'D:\\claves\\vieja' }]);
    await M['terminalRemota.guardarHost'](n, s, conClave('D:\\claves\\vieja'));
    // La que trajo la importación de PuTTY (leída en el proceso principal).
    tr.sesionesPutty.mockResolvedValueOnce([{ rutaClave: 'E:\\putty\\ana.ppk' }]);
    await (M['terminalRemota.sesionesPutty'] as (n: unknown, s: unknown) => Promise<unknown>)(n, s);
    await M['terminalRemota.guardarHost'](n, s, { ...conClave('E:\\putty\\ana.ppk'), id: null });
    expect(tr.guardarHost).toHaveBeenCalledTimes(3);
    // Una UNC elegida en el diálogo tampoco.
    s.elegidas.registrar('\\\\srv\\c\\id', 'abrir');
    await expect(
      M['terminalRemota.conectar'](
        n,
        s,
        conexion({ auth: 'clave', rutaClave: '\\\\srv\\c\\id' }),
        {},
      ),
    ).rejects.toMatchObject({ codigo: 'ssh.clave_no_elegida' });
  });
});

describe('la ventana corta las sesiones al recargarse o caer', () => {
  it('did-navigate y render-process-gone llaman a cerrarSesionesTerminal', async () => {
    const { readFileSync } = await import('node:fs');
    const { join } = await import('node:path');
    const fuente = readFileSync(join(__dirname, '../src/main/index.ts'), 'utf8');
    for (const evento of ['did-navigate', 'render-process-gone']) {
      const i = fuente.indexOf(`v.webContents.on('${evento}'`);
      expect(i, evento).toBeGreaterThan(0);
      const cuerpo = fuente.slice(i, fuente.indexOf('});', i));
      expect(cuerpo, evento).toContain('cerrarSesionesTerminal()');
    }
  });
});

describe('IPC del escritorio remoto y de los archivos del servidor', () => {
  const RDP: HostGuardado = {
    ...HOST,
    protocolo: 'rdp',
    puerto: 3389,
    usuario: 'Administrador',
    pantalla: 'completa',
  };
  const datos = (o: Record<string, unknown> = {}) => ({
    host: RDP.host,
    puerto: 3389,
    usuario: 'Administrador',
    pantalla: 'completa',
    administrar: false,
    hostId: RDP.id,
    ...o,
  });

  it('recuerda la contraseña cifrada y solo la usa contra ese mismo servidor', async () => {
    const { n, s, tr, secretos } = banco();
    tr.host.mockResolvedValue({ ...RDP });
    const r = await M['terminalRemota.abrirEscritorio'](n, s, datos(), {
      contrasena: 'una clave',
      recordar: true,
    });
    expect(JSON.stringify(r)).not.toContain('una clave');
    expect(secretos.get(`ssh:${RDP.id}`)).toBe('una clave');
    await M['terminalRemota.abrirEscritorio'](n, s, datos(), { usarGuardada: true });
    expect(tr.abrirEscritorio).toHaveBeenLastCalledWith(expect.anything(), 'una clave');
    tr.abrirEscritorio.mockClear();
    await expect(
      M['terminalRemota.abrirEscritorio'](n, s, datos({ host: 'otro.ejemplo.com' }), {
        usarGuardada: true,
      }),
    ).rejects.toMatchObject({ codigo: 'ssh.contrasena_no_coincide' });
    expect(tr.abrirEscritorio).not.toHaveBeenCalled();
  });

  it('si el escritorio no se abre, la contraseña no se guarda', async () => {
    const { n, s, tr, secretos } = banco();
    tr.host.mockResolvedValue({ ...RDP });
    tr.abrirEscritorio.mockRejectedValueOnce(new Error('no'));
    await expect(
      M['terminalRemota.abrirEscritorio'](n, s, datos(), { contrasena: 'x', recordar: true }),
    ).rejects.toThrow();
    expect(secretos.size).toBe(0);
  });

  it('solo sube lo elegido en el diálogo, y baja donde diga «Guardar como»', async () => {
    const { n, s, tr } = banco();
    expect(() =>
      M['terminalRemota.subirArchivo'](n, s, ID_SESION, 'C:\\privado\\clave.txt', '/', false),
    ).toThrow();
    const [ruta] = await M['terminalRemota.elegirSubida'](n, s);
    await M['terminalRemota.subirArchivo'](n, s, ID_SESION, ruta, '/var/www', false);
    expect(tr.subirArchivo).toHaveBeenCalledWith(ID_SESION, ruta, '/var/www', false);
    // Un nombre del servidor no puede salirse de la carpeta ni usar caracteres de Windows.
    await M['terminalRemota.bajarArchivo'](n, s, ID_SESION, '/a/..\\..\\x:y?.txt');
    expect(s.guardarArchivo).toHaveBeenLastCalledWith('.._.._x_y_.txt');
    (s.guardarArchivo as ReturnType<typeof vi.fn>).mockResolvedValueOnce(null);
    expect(await M['terminalRemota.bajarArchivo'](n, s, ID_SESION, '/a/b')).toBeNull();
    expect(() => M['terminalRemota.borrarArchivo'](n, s, ID_SESION, '/a', undefined)).toThrow();
  });
});
