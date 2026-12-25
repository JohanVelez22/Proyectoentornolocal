/**
 * `leerIndice`/`leerIndiceJson` reintentan ante un fallo TRANSITORIO de la fuente (429, 5xx, fallo
 * de red o un 200 que no es JSON) y nunca ante otro 4xx. Así un parpadeo puntual de conda-forge,
 * GitHub o nodejs.org no deja el catálogo vacío. Los reintentos están acotados en número y tiempo.
 */
import { describe, expect, it, vi } from 'vitest';
import {
  type ContextoFuente,
  IndiceMalformado,
  leerIndice,
  leerIndiceJson,
  MAX_REINTENTOS_INDICE,
} from '../src/catalogo/fuentes/tipos';

const URL_INDICE = 'https://api.anaconda.org/package/conda-forge/postgresql/files';

/** Contexto de prueba: fetch de mentira y `esperar` que anota la pausa en vez de dormir. */
function ctx(
  respuestas: (() => Response | Promise<Response>)[],
  esperas: number[] = [],
): { c: ContextoFuente; llamadas: () => number } {
  let i = 0;
  const f = ((): Promise<Response> => {
    const r = respuestas[Math.min(i, respuestas.length - 1)]!;
    i++;
    return Promise.resolve(r());
  }) as unknown as typeof fetch;
  const c: ContextoFuente = {
    f,
    idCatalogo: 'win-x64',
    esperar: async (ms) => {
      esperas.push(ms);
    },
  };
  return { c, llamadas: () => i };
}

const json =
  (cuerpo: string, status = 200): (() => Response) =>
  (): Response =>
    new Response(cuerpo, { status });
const con429 =
  (retryAfter?: string): (() => Response) =>
  (): Response =>
    new Response('rate', {
      status: 429,
      ...(retryAfter ? { headers: { 'retry-after': retryAfter } } : {}),
    });

describe('leerIndice: reintento ante fallo transitorio', () => {
  it('falla una vez (500) y responde al segundo intento', async () => {
    const { c, llamadas } = ctx([json('err', 500), json('[1,2,3]')]);
    expect(await leerIndiceJson(c, URL_INDICE)).toEqual([1, 2, 3]);
    expect(llamadas()).toBe(2);
  });

  it('un fallo de red (fetch rechaza) también se reintenta', async () => {
    let i = 0;
    const c: ContextoFuente = {
      f: (() => {
        i++;
        return i === 1
          ? Promise.reject(new TypeError('fetch failed'))
          : Promise.resolve(json('[9]')());
      }) as unknown as typeof fetch,
      idCatalogo: 'win-x64',
      esperar: async () => undefined,
    };
    expect(await leerIndiceJson(c, URL_INDICE)).toEqual([9]);
    expect(i).toBe(2);
  });

  it('un 200 que no es JSON se reintenta y, si persiste, acaba en IndiceMalformado (caché/lista fija arriba)', async () => {
    const { c, llamadas } = ctx([json('esto no es json')]);
    await expect(leerIndiceJson(c, URL_INDICE)).rejects.toBeInstanceOf(IndiceMalformado);
    expect(llamadas()).toBe(MAX_REINTENTOS_INDICE + 1); // 3: un intento + dos reintentos
  });

  it('un 429 con Retry-After respeta la espera que pide el servidor (tope 5 s)', async () => {
    const esperas: number[] = [];
    const { c } = ctx([con429('2'), json('[true]')], esperas);
    expect(await leerIndiceJson(c, URL_INDICE)).toEqual([true]);
    expect(esperas).toHaveLength(1);
    expect(esperas[0]!).toBeGreaterThanOrEqual(2000);
    expect(esperas[0]!).toBeLessThan(2500); // 2 s + jitter (20 %)
  });

  it('un Retry-After enorme se recorta a 5 s', async () => {
    const esperas: number[] = [];
    const { c } = ctx([con429('600'), json('[1]')], esperas);
    expect(await leerIndiceJson(c, URL_INDICE)).toEqual([1]);
    expect(esperas[0]!).toBeGreaterThanOrEqual(5000);
    expect(esperas[0]!).toBeLessThan(6100); // 5 s (tope) + jitter
  });

  it('un 404 NO se reintenta: falla al primer intento', async () => {
    const { c, llamadas } = ctx([json('no está', 404)]);
    await expect(leerIndiceJson(c, URL_INDICE)).rejects.toThrow(/HTTP 404/);
    expect(llamadas()).toBe(1);
  });

  it('no reintenta sin límite: como mucho 3 intentos aunque el fallo persista', async () => {
    const { c, llamadas } = ctx([json('err', 503)]);
    await expect(leerIndice(c, URL_INDICE)).rejects.toThrow(/HTTP 503/);
    expect(llamadas()).toBe(MAX_REINTENTOS_INDICE + 1);
  });

  it('acota el tiempo total: con intentos que se cuelgan, no apila los plazos', async () => {
    vi.useFakeTimers();
    try {
      let llamadas = 0;
      const c: ContextoFuente = {
        f: ((_u: string, init: RequestInit) =>
          new Promise<Response>((_res, rej) => {
            llamadas++;
            init.signal?.addEventListener('abort', () =>
              rej(Object.assign(new Error('tiempo'), { name: 'TimeoutError' })),
            );
          })) as unknown as typeof fetch,
        idCatalogo: 'win-x64',
        esperar: async () => undefined,
      };
      const p = leerIndice(c, URL_INDICE).then(
        () => null,
        (e: Error) => e,
      );
      await vi.advanceTimersByTimeAsync(60_000);
      const e = await p;
      expect(e).toBeInstanceOf(Error);
      // Con plazo total 25 s y plazo por intento 15 s no caben 3 intentos completos; el número
      // queda acotado en vez de apilar 3 × 15 s.
      expect(llamadas).toBeGreaterThanOrEqual(1);
      expect(llamadas).toBeLessThanOrEqual(MAX_REINTENTOS_INDICE + 1);
    } finally {
      vi.useRealTimers();
    }
  });
});
