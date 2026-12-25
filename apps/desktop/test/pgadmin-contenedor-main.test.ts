import { describe, expect, it, vi } from 'vitest';
import { CORREO_PGADMIN, NOMBRE_PGADMIN } from '@pel/core';
import { PgAdminContenedor, type DepsPgAdminContenedor } from '../src/main/pgadminContenedor';

type EstadoCont = { corriendo: boolean; puerto: number | null };

function montar(o: {
  motores?: { motor: string; responde: boolean; ruta: string | null }[];
  estadoCont?: EstadoCont;
  claveGuardada?: string | null;
  /** ¿Existe ya el volumen de pgAdmin (configuración inicializada)? */
  volumenPresente?: boolean;
  /** Qué responde el diálogo nativo de confirmación de «Restablecer» (por omisión, confirma). */
  confirmar?: boolean;
  /** No inyectar la confirmación (simula un cableado incompleto: debe fallar cerrado). */
  sinConfirmar?: boolean;
}) {
  const arrancado: { puerto: number; rutaEnv: string }[] = [];
  const detenido: string[] = [];
  const quitado: string[] = [];
  const guardado: Record<string, string> = {};
  const envEscrito: { ruta: string; contenido: string }[] = [];
  const envBorrado: string[] = [];
  const confirmaciones: number[] = [];
  let volumen = o.volumenPresente ?? false;
  const contenedores = {
    motores: vi.fn(async () => o.motores ?? [{ motor: 'podman', responde: true, ruta: '/podman' }]),
    estadoPgAdminContenedor: vi.fn(async () => o.estadoCont ?? { corriendo: false, puerto: null }),
    volumenes: vi.fn(async () => (volumen ? [{ nombre: NOMBRE_PGADMIN }] : [])),
    arrancarPgAdmin: vi.fn(async (_m: string, opc: { puerto: number; rutaEnv: string }) => {
      arrancado.push(opc);
      volumen = true; // arrancar crea el volumen si no existía
    }),
    detenerPgAdmin: vi.fn(async (m: string) => {
      detenido.push(m);
    }),
    quitarPgAdmin: vi.fn(async (m: string, confirmado: true) => {
      expect(confirmado).toBe(true);
      quitado.push(m);
      volumen = false; // borra el contenedor y su volumen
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
    sistema: 'linux',
    puertoLibre: async () => 5050,
    escribirEnv: async (ruta, contenido) => {
      envEscrito.push({ ruta, contenido });
    },
    borrarEnv: async (ruta) => {
      envBorrado.push(ruta);
    },
    generarClave: () => 'CLAVE-GENERADA',
    ...(o.sinConfirmar
      ? {}
      : {
          confirmarRestablecer: async () => {
            confirmaciones.push(1);
            return o.confirmar ?? true;
          },
        }),
  };
  return {
    svc: new PgAdminContenedor(deps),
    contenedores,
    secretos,
    arrancado,
    detenido,
    quitado,
    guardado,
    envEscrito,
    envBorrado,
    confirmaciones,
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
      clavePerdida: false,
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
    expect(arrancado).toEqual([
      // Linux: con la red del equipo llega al PostgreSQL de 127.0.0.1.
      { puerto: 5050, rutaEnv: '/datos/run/pgadmin.env', redDelEquipo: true },
    ]);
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

  // QA 1.0.1: pgAdmin solo aplica PGADMIN_DEFAULT_PASSWORD al CREAR el volumen. Si se pierde la
  // clave del almacén pero el volumen sigue, una clave nueva no entraría: hay que restablecer.
  it('clavePerdida: sin clave en el almacén pero con el volumen ya creado', async () => {
    const { svc } = montar({ claveGuardada: null, volumenPresente: true });
    const e = await svc.estado();
    expect(e.clavePerdida).toBe(true);
  });

  it('no es clavePerdida si hay clave, o si no hay volumen todavía', async () => {
    expect(
      (await montar({ claveGuardada: 'K', volumenPresente: true }).svc.estado()).clavePerdida,
    ).toBe(false);
    expect(
      (await montar({ claveGuardada: null, volumenPresente: false }).svc.estado()).clavePerdida,
    ).toBe(false);
  });

  it('abrir con la clave perdida NO muestra una clave que no sirve: falla pidiendo restablecer', async () => {
    const { svc, arrancado } = montar({ claveGuardada: null, volumenPresente: true });
    await expect(svc.abrir()).rejects.toThrow();
    expect(arrancado).toHaveLength(0);
  });

  it('restablecer (clave perdida y confirmado) borra el contenedor y su volumen y arranca con una clave nueva', async () => {
    const { svc, quitado, arrancado, guardado, confirmaciones } = montar({
      claveGuardada: null,
      volumenPresente: true,
    });
    const cred = await svc.restablecer();
    expect(confirmaciones).toHaveLength(1);
    expect(quitado).toEqual(['podman']);
    expect(cred).not.toBeNull();
    expect(cred?.clave).toBe('CLAVE-GENERADA');
    expect(guardado['pgadmin:clave']).toBe('CLAVE-GENERADA');
    expect(arrancado).toHaveLength(1);
    expect(cred?.url).toBe('http://127.0.0.1:5050');
  });

  it('sin motor, restablecer falla y no borra nada', async () => {
    const { svc, quitado } = montar({ motores: [] });
    await expect(svc.restablecer()).rejects.toThrow();
    expect(quitado).toHaveLength(0);
  });

  // QA 1.0.1: no borra el volumen (conexiones y ajustes guardados) salvo que de verdad se haya
  // perdido la clave, y solo tras confirmar en el diálogo nativo.
  it('con la clave presente, restablecer NO borra el volumen y falla (no hace falta)', async () => {
    const { svc, quitado, confirmaciones } = montar({
      claveGuardada: 'LA-TENGO',
      volumenPresente: true,
    });
    await expect(svc.restablecer()).rejects.toMatchObject({
      codigo: 'bd.pgadmin_restablecer_innecesario',
    });
    expect(quitado).toHaveLength(0);
    expect(confirmaciones).toHaveLength(0); // ni siquiera se pregunta
  });

  it('a prueba de fallos: sin confirmación inyectada, restablecer NO borra el volumen y devuelve null', async () => {
    const { svc, quitado, arrancado } = montar({
      claveGuardada: null,
      volumenPresente: true,
      sinConfirmar: true,
    });
    const cred = await svc.restablecer();
    expect(cred).toBeNull();
    expect(quitado).toHaveLength(0);
    expect(arrancado).toHaveLength(0);
  });

  it('si se cancela el diálogo nativo, restablecer NO borra el volumen y devuelve null', async () => {
    const { svc, quitado, arrancado, confirmaciones } = montar({
      claveGuardada: null,
      volumenPresente: true,
      confirmar: false,
    });
    const cred = await svc.restablecer();
    expect(cred).toBeNull();
    expect(confirmaciones).toHaveLength(1);
    expect(quitado).toHaveLength(0);
    expect(arrancado).toHaveLength(0);
  });
});
