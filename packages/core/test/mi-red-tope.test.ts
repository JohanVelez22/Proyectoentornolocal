import { describe, expect, it } from 'vitest';
import { cuerpoAcotado, textoAcotado } from '../src/miRed/cuerpo';
import { consultarIpPublica } from '../src/miRed/ipPublica';
import { MAX_RESPUESTA_VACIA, medirVelocidad } from '../src/miRed/velocidad';

/**
 * N13: las consultas de «Mi red» esperan respuestas diminutas. Un servidor que manda de más no
 * se lee entero: se corta al pasar el tope. Sin red: las respuestas son flujos en memoria.
 */
const TROZO = 16 * 1024;

/** Un cuerpo de `total` bytes servido a trozos, que cuenta lo que de verdad se le pidió. */
function cuerpoGrande(total: number) {
  const cuenta = { servidos: 0, cancelado: false };
  const flujo = new ReadableStream<Uint8Array>(
    {
      pull(c) {
        if (cuenta.servidos >= total) return c.close();
        cuenta.servidos += TROZO;
        c.enqueue(new Uint8Array(TROZO).fill(0x20));
      },
      cancel() {
        cuenta.cancelado = true;
      },
    },
    { highWaterMark: 0 },
  );
  return { flujo, cuenta };
}

describe('lectura acotada del cuerpo', () => {
  it('devuelve el cuerpo si cabe y null, cortando la descarga, si no', async () => {
    expect(await textoAcotado(new Response('{"ip":"1.1.1.1"}'), 256)).toBe('{"ip":"1.1.1.1"}');
    expect(await cuerpoAcotado(new Response(null), 256)).toEqual(new Uint8Array(0));
    const g = cuerpoGrande(8 * 1024 * 1024);
    expect(await cuerpoAcotado(new Response(g.flujo), 1024)).toBeNull();
    expect(g.cuenta.cancelado).toBe(true);
    expect(g.cuenta.servidos).toBeLessThanOrEqual(4 * TROZO);
  });

  it('un tamaño declarado que no cabe ni se empieza a leer', async () => {
    const g = cuerpoGrande(1024 * 1024);
    const r = new Response(g.flujo, { headers: { 'content-length': String(1024 * 1024) } });
    expect(await cuerpoAcotado(r, 1024)).toBeNull();
    expect(g.cuenta.servidos).toBeLessThanOrEqual(TROZO);
  });
});

describe('IP pública: respuesta con tope (N13)', () => {
  it('una respuesta enorme no se descarga entera y no cuenta como IP', async () => {
    const g = cuerpoGrande(32 * 1024 * 1024);
    const ip = await consultarIpPublica(new AbortController().signal, {
      fetch: (async () => new Response(g.flujo)) as unknown as typeof fetch,
    });
    expect(ip).toBeNull();
    expect(g.cuenta.cancelado).toBe(true);
    expect(g.cuenta.servidos).toBeLessThanOrEqual(4 * TROZO);
  });

  it('una respuesta de error tampoco se lee', async () => {
    const g = cuerpoGrande(32 * 1024 * 1024);
    const ip = await consultarIpPublica(new AbortController().signal, {
      fetch: (async () => new Response(g.flujo, { status: 503 })) as unknown as typeof fetch,
    });
    expect(ip).toBeNull();
    expect(g.cuenta.servidos).toBeLessThanOrEqual(TROZO);
  });
});

describe('prueba de velocidad: respuestas sin datos con tope (N13)', () => {
  it('la latencia y la subida no leen enteras las respuestas que mandan de más', async () => {
    const cuentas: { servidos: number; cancelado: boolean }[] = [];
    let t = 0;
    const f = (async (url: string) => {
      t += 5;
      const u = new URL(url);
      // Bajada: lo pedido, tal cual.
      if (u.pathname === '/__down' && u.searchParams.get('bytes') !== '0') {
        return new Response(new Uint8Array(Number(u.searchParams.get('bytes'))));
      }
      // Latencia y subida: el servidor responde con mucho más de lo esperado.
      const g = cuerpoGrande(16 * 1024 * 1024);
      cuentas.push(g.cuenta);
      return new Response(g.flujo);
    }) as unknown as typeof fetch;
    const r = await medirVelocidad({
      base: 'http://127.0.0.1:1',
      fetch: f,
      ahora: () => (t += 1),
      bytesBajada: 100_000,
      bytesSubida: 100_000,
    });
    expect(r.latenciaMs).not.toBeNull();
    expect(r.bytesSubidos).toBe(100_000);
    expect(cuentas.length).toBeGreaterThan(2);
    for (const c of cuentas) {
      expect(c.cancelado).toBe(true);
      expect(c.servidos).toBeLessThanOrEqual(MAX_RESPUESTA_VACIA + 4 * TROZO);
    }
  });
});
