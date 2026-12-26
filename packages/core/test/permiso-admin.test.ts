/** La ventana propia que anuncia el permiso de administrador antes que la del sistema. Nada se eleva aquí. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  conPermisoExplicado,
  margenPregunta,
  permisoAceptado,
  ponerPreguntaPermiso,
  PreguntasPermiso,
  type PeticionPermiso,
} from '../src/plataforma/permisoAdmin';
import { PlataformaWindows } from '../src/plataforma/win';

afterEach(() => ponerPreguntaPermiso(null));

describe('permiso de administrador anunciado', () => {
  it('sin ventana (CLI) no hay pregunta: el sistema pide el permiso como siempre', async () => {
    expect(await permisoAceptado('hosts')).toBe(true);
    expect(margenPregunta()).toBe(0);
  });

  it('con ventana manda lo que se conteste, y un fallo es un no', async () => {
    const pregunta = vi.fn(async () => false);
    ponerPreguntaPermiso(pregunta);
    expect(await permisoAceptado('servicio')).toBe(false);
    expect(pregunta).toHaveBeenCalledWith('servicio');
    expect(margenPregunta()).toBeGreaterThan(0);
    ponerPreguntaPermiso(() => Promise.reject(new Error('x')));
    expect(await permisoAceptado('general')).toBe(false);
  });

  it('si ya se explicó en otro diálogo no se pregunta dos veces, ni después de esperar', async () => {
    const pregunta = vi.fn(async () => true);
    ponerPreguntaPermiso(pregunta);
    await conPermisoExplicado(async () => {
      await new Promise((r) => setTimeout(r, 5));
      expect(await permisoAceptado('cortafuegos')).toBe(true);
    });
    expect(pregunta).not.toHaveBeenCalled();
    await permisoAceptado('cortafuegos');
    expect(pregunta).toHaveBeenCalledTimes(1);
  });

  it('las preguntas se contestan una vez, vencen solas y se cancelan al cerrar', async () => {
    const pedidas: PeticionPermiso[] = [];
    const cerradas: string[] = [];
    const p = new PreguntasPermiso({
      pedir: (x) => pedidas.push(x),
      cerrada: (id) => cerradas.push(id),
      plazoMs: 30,
    });
    const a = p.preguntar('hosts');
    expect(p.lista()).toEqual(pedidas);
    expect(p.responder('otra', true)).toBe(false);
    expect(p.responder(pedidas[0]!.id, true)).toBe(true);
    expect(p.responder(pedidas[0]!.id, true)).toBe(false);
    expect(await a).toBe(true);
    expect(await p.preguntar('memoria')).toBe(false);
    const c = p.preguntar('proceso');
    p.cancelarTodo();
    expect(await c).toBe(false);
    expect(cerradas).toEqual(pedidas.map((x) => x.id));
    expect(p.lista()).toEqual([]);
  });

  it('Windows: con «Cancelar» ni se abre PowerShell; con «Permitir», sí', async () => {
    const ordenes: string[] = [];
    const w = new PlataformaWindows(async (cmd: string) => {
      ordenes.push(cmd);
      return { codigo: 0, stdout: '', stderr: '' };
    });
    const respuesta = { valor: false };
    const pregunta = vi.fn(async () => respuesta.valor);
    ponerPreguntaPermiso(pregunta);
    expect(await w.detenerServicioSistema('W3SVC')).toMatchObject({
      ok: false,
      motivo: 'cancelado',
    });
    expect(ordenes).toEqual([]);
    respuesta.valor = true;
    expect(await w.detenerServicioSistema('W3SVC')).toMatchObject({ ok: true });
    expect(ordenes).toHaveLength(1);
    expect(pregunta).toHaveBeenLastCalledWith('servicio');
  });
});
