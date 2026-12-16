import { describe, expect, it } from 'vitest';
import {
  crearEjecutorOcrSupervisado,
  respuestaOcrValida,
  type ProcesoOcr,
} from '../src/main/ocrSupervisor';

/** Supervisor del proceso aparte de la imagen a texto (G2d): con un proceso falso, sin Electron. */
const trabajo = {
  archivoImagen: 'C:\\t\\imagen.png',
  carpetaDatos: 'C:\\t\\datos',
  idiomas: ['spa'],
};

function procesoFalso(o: { responde?: unknown; sale?: boolean; pid?: number | undefined } = {}) {
  const estado = {
    matado: 0,
    recibido: null as unknown,
    onMessage: (() => undefined) as (m: unknown) => void,
    onExit: (() => undefined) as (c: number | null) => void,
  };
  const p: ProcesoOcr = {
    pid: 'pid' in o ? o.pid : 4242,
    postMessage: (m) => {
      estado.recibido = m;
      if (o.responde !== undefined) setImmediate(() => estado.onMessage(o.responde));
      if (o.sale) setImmediate(() => estado.onExit(1));
    },
    onMessage: (cb) => {
      estado.onMessage = cb;
    },
    onExit: (cb) => {
      estado.onExit = cb;
    },
    kill: () => {
      estado.matado++;
    },
  };
  return { p, estado };
}

const ejecutor = (p: ProcesoOcr, extra: { memoria?: number | null; limite?: number } = {}) =>
  crearEjecutorOcrSupervisado({
    lanzar: () => p,
    memoriaDe: () => extra.memoria ?? null,
    intervaloMs: 5,
    ...(extra.limite === undefined ? {} : { limiteMemoriaBytes: extra.limite }),
  });

describe('crearEjecutorOcrSupervisado', () => {
  it('manda el trabajo, devuelve la respuesta válida y mata el proceso al terminar', async () => {
    const { p, estado } = procesoFalso({ responde: { ok: true, texto: 'Hola', confianza: 90 } });
    const r = await ejecutor(p)(trabajo, { senal: new AbortController().signal, plazoMs: 5000 });
    expect(r).toEqual({ ok: true, texto: 'Hola', confianza: 90 });
    expect(estado.recibido).toEqual(trabajo);
    expect(estado.matado).toBe(1);
  });

  it('no se fía de lo que contesta el proceso: forma mala, texto enorme o sin respuesta', async () => {
    for (const mala of [
      null,
      'texto',
      { ok: true },
      { ok: true, texto: 5, confianza: 1 },
      { ok: true, texto: 'x'.repeat(1_000_001), confianza: 1 },
      { ok: true, texto: 'x', confianza: '1' },
      { ok: false },
    ]) {
      const { p } = procesoFalso({ responde: mala });
      await expect(
        ejecutor(p)(trabajo, { senal: new AbortController().signal, plazoMs: 5000 }),
        JSON.stringify(mala)?.slice(0, 30),
      ).rejects.toThrow();
    }
    const { p, estado } = procesoFalso({ sale: true });
    await expect(
      ejecutor(p)(trabajo, { senal: new AbortController().signal, plazoMs: 5000 }),
    ).rejects.toThrow(/sin contestar/);
    expect(estado.matado).toBe(1);
    expect(respuestaOcrValida({ ok: false, error: 'x' })).toBe(true);
  });

  it('el plazo y la cancelación matan solo ese proceso y rechazan con su nombre de error', async () => {
    const lento = procesoFalso();
    await expect(
      ejecutor(lento.p)(trabajo, { senal: new AbortController().signal, plazoMs: 30 }),
    ).rejects.toMatchObject({ name: 'TimeoutError' });
    expect(lento.estado.matado).toBe(1);

    const colgado = procesoFalso();
    const c = new AbortController();
    const espera = ejecutor(colgado.p)(trabajo, { senal: c.signal, plazoMs: 5000 });
    setTimeout(() => c.abort(), 20);
    await expect(espera).rejects.toMatchObject({ name: 'AbortError' });
    expect(colgado.estado.matado).toBe(1);

    // Ya cancelada: ni se lanza el proceso.
    const nunca = procesoFalso();
    const ya = new AbortController();
    ya.abort();
    let lanzado = false;
    const e = crearEjecutorOcrSupervisado({
      lanzar: () => {
        lanzado = true;
        return nunca.p;
      },
      memoriaDe: () => null,
    });
    await expect(e(trabajo, { senal: ya.signal, plazoMs: 5000 })).rejects.toMatchObject({
      name: 'AbortError',
    });
    expect(lanzado).toBe(false);
  });

  it('un proceso que pasa del tope de memoria se mata', async () => {
    const { p, estado } = procesoFalso();
    await expect(
      ejecutor(p, { memoria: 3_000_000, limite: 2_000_000 })(trabajo, {
        senal: new AbortController().signal,
        plazoMs: 5000,
      }),
    ).rejects.toThrow(/memoria/);
    expect(estado.matado).toBe(1);
    // Sin PID o sin medida no se mata a nadie.
    const sinPid = procesoFalso({
      pid: undefined,
      responde: { ok: true, texto: 'a', confianza: 1 },
    });
    await expect(
      ejecutor(sinPid.p, { memoria: 9e9, limite: 1 })(trabajo, {
        senal: new AbortController().signal,
        plazoMs: 5000,
      }),
    ).resolves.toMatchObject({ ok: true });
  });

  it('si no se puede lanzar el proceso, rechaza sin dejar nada colgado', async () => {
    const e = crearEjecutorOcrSupervisado({
      lanzar: () => {
        throw new Error('no arranca');
      },
      memoriaDe: () => null,
    });
    await expect(
      e(trabajo, { senal: new AbortController().signal, plazoMs: 5000 }),
    ).rejects.toThrow(/No se pudo iniciar/);
  });
});
