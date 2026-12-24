import { describe, expect, it, vi } from 'vitest';
import { CORREO_PGADMIN } from '@pel/core';
import { PgAdminContenedor, type DepsPgAdminContenedor } from '../src/main/pgadminContenedor';

type EstadoCont = { corriendo: boolean; puerto: number | null };

function montar(o: {
  motores?: { motor: string; responde: boolean; ruta: string | null }[];
  estadoCont?: EstadoCont;
  claveGuardada?: string | null;
}) {
  const arrancado: { puerto: number; rutaEnv: string }[] = [];
  const detenido: string[] = [];
  const guardado: Record<string, string> = {};
  const envEscrito: { ruta: string; contenido: string }[] = [];
  const envBorrado: string[] = [];
  const contenedores = {
    motores: vi.fn(async () => o.motores ?? [{ motor: 'podman', responde: true, ruta: '/podman' }]),
    estadoPgAdminContenedor: vi.fn(async () => o.estadoCont ?? { corriendo: false, puerto: null }),
    arrancarPgAdmin: vi.fn(async (_m: string, opc: { puerto: number; rutaEnv: string }) => {
      arrancado.push(opc);
    }),
    detenerPgAdmin: vi.fn(async (m: string) => {
      detenido.push(m);
    }),
  };
  const secretos = {
    leer: vi.fn(async () => o.claveGuardada ?? null),
    guardar: vi.fn(async (id: string, v: string) => {
      guardado[id] = v;
    }),
  };
  const deps: DepsPgAdminContenedor = {
    contenedores: contenedores as never,
    secretos: secretos as never,
    rutaEnv: '/datos/run/pgadmin.env',
    puertoLibre: async () => 5050,
    escribirEnv: async (ruta, contenido) => {
      envEscrito.push({ ruta, contenido });
    },
    borrarEnv: async (ruta) => {
      envBorrado.push(ruta);
    },
    generarClave: () => 'CLAVE-GENERADA',
  };
  return {
    svc: new PgAdminContenedor(deps),
    contenedores,
    secretos,
    arrancado,
    detenido,
    guardado,
    envEscrito,
    envBorrado,
  };
}

describe('PgAdminContenedor (proceso principal)', () => {
  it('sin motor no ofrece contenedor', async () => {
    const { svc } = montar({ motores: [] });
    expect(await svc.estado()).toEqual({
      motor: null,
      corriendo: false,
      url: null,
      version: expect.any(String),
    });
  });

  it('con el contenedor corriendo da su URL de 127.0.0.1', async () => {
    const { svc } = montar({ estadoCont: { corriendo: true, puerto: 5050 } });
    const e = await svc.estado();
    expect(e.motor).toBe('podman');
    expect(e.corriendo).toBe(true);
    expect(e.url).toBe('http://127.0.0.1:5050');
  });

  it('abrir genera la clave, la guarda, escribe el env 0600, arranca y BORRA el env', async () => {
    const { svc, arrancado, guardado, envEscrito, envBorrado, secretos } = montar({});
    const cred = await svc.abrir();
    expect(cred).toEqual({
      url: 'http://127.0.0.1:5050',
      correo: CORREO_PGADMIN,
      clave: 'CLAVE-GENERADA',
    });
    expect(guardado['pgadmin:clave']).toBe('CLAVE-GENERADA');
    expect(secretos.guardar).toHaveBeenCalledTimes(1);
    expect(envEscrito).toHaveLength(1);
    expect(envEscrito[0]!.contenido).toContain('PGADMIN_DEFAULT_PASSWORD=CLAVE-GENERADA');
    expect(arrancado).toEqual([{ puerto: 5050, rutaEnv: '/datos/run/pgadmin.env' }]);
    // El fichero con la clave se borra tras arrancar.
    expect(envBorrado).toEqual(['/datos/run/pgadmin.env']);
  });

  it('abrir reutiliza la clave del almacén (no guarda otra)', async () => {
    const { svc, envEscrito, secretos } = montar({ claveGuardada: 'YA-EXISTE' });
    const cred = await svc.abrir();
    expect(cred.clave).toBe('YA-EXISTE');
    expect(secretos.guardar).not.toHaveBeenCalled();
    expect(envEscrito[0]!.contenido).toContain('PGADMIN_DEFAULT_PASSWORD=YA-EXISTE');
  });

  it('si ya corre, abrir devuelve su URL sin arrancar otra vez ni reescribir el env', async () => {
    const { svc, arrancado, envEscrito } = montar({
      claveGuardada: 'K',
      estadoCont: { corriendo: true, puerto: 6000 },
    });
    const cred = await svc.abrir();
    expect(cred.url).toBe('http://127.0.0.1:6000');
    expect(arrancado).toHaveLength(0);
    expect(envEscrito).toHaveLength(0);
  });

  it('sin motor, abrir falla y no toca nada', async () => {
    const { svc, arrancado } = montar({ motores: [] });
    await expect(svc.abrir()).rejects.toThrow();
    expect(arrancado).toHaveLength(0);
  });

  it('detener para el contenedor en el motor disponible', async () => {
    const { svc, detenido } = montar({ estadoCont: { corriendo: true, puerto: 5050 } });
    await svc.detener();
    expect(detenido).toEqual(['podman']);
  });
});
