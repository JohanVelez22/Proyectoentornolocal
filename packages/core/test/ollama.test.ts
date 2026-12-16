import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { AvanceCapas, ClienteOllama, SUGERIDOS } from '../src/ia/ollama';
import type { ProgresoIa } from '../src/eventos';
import { carpetaTemporal } from './temporales';

type Resp = {
  ok: boolean;
  status: number;
  json(): Promise<unknown>;
  body?: ReadableStream<Uint8Array> | null;
};

const json = (datos: unknown, status = 200): Resp => ({
  ok: status < 400,
  status,
  json: async () => datos,
});

function flujo(trozos: (string | Uint8Array)[]): Resp {
  const enc = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    start(c) {
      for (const t of trozos) c.enqueue(typeof t === 'string' ? enc.encode(t) : t);
      c.close();
    },
  });
  return { ok: true, status: 200, json: async () => ({}), body };
}

function cliente(fetchFalso: (url: string, init?: RequestInit) => Promise<Resp>, extra = {}) {
  const eventos: ProgresoIa[] = [];
  const c = new ClienteOllama({
    base: () => 'http://127.0.0.1:11434',
    modelosDir: () => '/no/existe',
    emitir: (e) => eventos.push(e),
    fetch: fetchFalso as never,
    ...extra,
  });
  return { c, eventos };
}

describe('ClienteOllama', () => {
  it('parsea /api/tags', async () => {
    const { c } = cliente(async (url) => {
      expect(url).toBe('http://127.0.0.1:11434/api/tags');
      return json({
        models: [{ name: 'llama3.2:latest', size: 2000, modified_at: '2026-01-01T00:00:00Z' }],
      });
    });
    expect(await c.modelos()).toEqual([
      { nombre: 'llama3.2:latest', tamanoBytes: 2000, modificado: '2026-01-01T00:00:00Z' },
    ]);
  });

  it('servicio apagado: mensaje claro', async () => {
    const { c } = cliente(async () => {
      throw new TypeError('fetch failed');
    });
    await expect(c.modelos()).rejects.toThrow('Encienda Ollama para usar la IA local');
  });

  it('rechaza nombres inválidos sin llamar a la red', async () => {
    let llamadas = 0;
    const { c } = cliente(async () => {
      llamadas++;
      return json({});
    });
    for (const malo of ['', '../x', 'a b', '-x', 'a;b']) {
      await expect(c.descargar(malo)).rejects.toThrow('Nombre de modelo no válido');
    }
    await expect(c.borrar('a b')).rejects.toThrow('Nombre de modelo no válido');
    await expect(c.probar('a b', 'hola')).rejects.toThrow('Nombre de modelo no válido');
    expect(llamadas).toBe(0);
  });

  it('descarga con NDJSON partido entre chunks y UTF-8 multibyte', async () => {
    const enc = new TextEncoder();
    const l1 = '{"status":"pulling ñ","completed":10,"total":100}\n';
    const l2 = '{"status":"pulling manifest","completed":100,"total":100}\n';
    const l3 = '{"status":"success"}\n';
    const todo = enc.encode(l1 + l2 + l3);
    const corte = enc.encode(l1.slice(0, 18)).length + 0; // corta dentro de la línea
    const eñe = todo.indexOf(0xc3) + 1; // parte la ñ en dos bytes
    const { c, eventos } = cliente(async (url, init) => {
      expect(url).toBe('http://127.0.0.1:11434/api/pull');
      expect(JSON.parse(String(init?.body))).toEqual({ model: 'llama3.2', stream: true });
      return flujo([
        todo.slice(0, corte),
        todo.slice(corte, eñe),
        todo.slice(eñe, eñe + 30),
        todo.slice(eñe + 30),
      ]);
    });
    await c.descargar('llama3.2');
    expect(eventos[0]).toMatchObject({
      modelo: 'llama3.2',
      estado: 'pulling ñ',
      completado: 10,
      total: 100,
    });
    expect(eventos.at(-1)).toMatchObject({
      modelo: 'llama3.2',
      estado: 'success',
      completado: 0,
      total: 0,
    });
  });

  it('limita el progreso pero emite el estado final', async () => {
    const lineas = Array.from(
      { length: 50 },
      (_, i) => `{"status":"p","completed":${i},"total":100}\n`,
    );
    lineas.push('{"status":"success"}\n');
    const { c, eventos } = cliente(async () => flujo(lineas), { ahora: () => 1000 });
    await c.descargar('mistral');
    expect(eventos.length).toBeLessThan(5);
    expect(eventos.at(-1)?.estado).toBe('success');
  });

  it('una línea {"error"} se vuelve un error en español', async () => {
    const { c } = cliente(async () =>
      flujo(['{"error":"pull model manifest: file does not exist"}\n']),
    );
    await expect(c.descargar('nada')).rejects.toThrow(
      'Ollama no pudo descargar nada: pull model manifest: file does not exist',
    );
  });

  it('cancelarDescarga aborta con código cancelado', async () => {
    const { c } = cliente(
      (_url, init) =>
        new Promise<Resp>((_res, rej) => {
          init?.signal?.addEventListener('abort', () =>
            rej(new DOMException('abort', 'AbortError')),
          );
        }),
    );
    const p = c.descargar('llama3.2');
    const asercion = expect(p).rejects.toMatchObject({
      codigo: 'cancelado',
      message: 'Descarga cancelada',
    });
    expect(c.cancelarDescarga('llama3.2')).toBe(true);
    await asercion;
    expect(c.cancelarDescarga('llama3.2')).toBe(false);
  });

  it('borrar usa DELETE /api/delete', async () => {
    const { c } = cliente(async (url, init) => {
      expect(url).toBe('http://127.0.0.1:11434/api/delete');
      expect(init?.method).toBe('DELETE');
      expect(JSON.parse(String(init?.body))).toEqual({ model: 'mistral' });
      return json({});
    });
    await c.borrar('mistral');
  });

  it('borrar acepta un 200 con el cuerpo vacío (Ollama 0.40)', async () => {
    const { c } = cliente(async () => ({
      ok: true,
      status: 200,
      json: async () => {
        throw new SyntaxError('Unexpected end of JSON input');
      },
    }));
    await expect(c.borrar('mistral')).resolves.toBeUndefined();
  });

  it('borrar sigue fallando con un error real de Ollama', async () => {
    const { c } = cliente(async () => json({ error: 'model not found' }, 404));
    await expect(c.borrar('mistral')).rejects.toThrow('model not found');
  });

  it('probar devuelve la respuesta con stream:false', async () => {
    const { c } = cliente(async (url, init) => {
      expect(url).toBe('http://127.0.0.1:11434/api/generate');
      expect(JSON.parse(String(init?.body))).toEqual({
        model: 'mistral',
        prompt: 'hola',
        stream: false,
      });
      return json({ response: 'Hola, mundo' });
    });
    expect(await c.probar('mistral', 'hola')).toBe('Hola, mundo');
  });

  it('espacioUsado suma recursivamente y tolera carpeta ausente', async () => {
    const dir = await carpetaTemporal('pel-ollama-');
    mkdirSync(path.join(dir, 'blobs', 'x'), { recursive: true });
    writeFileSync(path.join(dir, 'a'), Buffer.alloc(100));
    writeFileSync(path.join(dir, 'blobs', 'x', 'b'), Buffer.alloc(250));
    const { c } = cliente(async () => json({}), { modelosDir: () => dir });
    expect(await c.espacioUsado()).toBe(350);
    const { c: c2 } = cliente(async () => json({}), { modelosDir: () => path.join(dir, 'nada') });
    expect(await c2.espacioUsado()).toBe(0);
  });

  it('un flujo truncado sin success es un error', async () => {
    const { c } = cliente(async () => flujo(['{"status":"pulling","completed":1,"total":9}\n']));
    await expect(c.descargar('llama3.2')).rejects.toThrow(
      'Se interrumpió la descarga de llama3.2; inténtelo de nuevo.',
    );
  });

  it('cancela el lector cuando llega una línea de error', async () => {
    let cancelado = false;
    const enc = new TextEncoder();
    const body = new ReadableStream<Uint8Array>({
      start(c) {
        c.enqueue(enc.encode('{"error":"boom"}\n'));
      },
      cancel() {
        cancelado = true;
      },
    });
    const { c } = cliente(async () => ({ ok: true, status: 200, json: async () => ({}), body }));
    await expect(c.descargar('llama3.2')).rejects.toThrow('boom');
    expect(cancelado).toBe(true);
  });

  it('pull con error HTTP muestra el detalle', async () => {
    const { c } = cliente(async () => json({ error: 'sin espacio' }, 500));
    await expect(c.descargar('llama3.2')).rejects.toThrow(
      'Ollama no pudo descargar llama3.2 (error 500): sin espacio.',
    );
  });

  it('no permite dos descargas del mismo modelo con otra capitalización', async () => {
    const { c } = cliente(() => new Promise<Resp>(() => {}));
    void c.descargar('Llama3.2').catch(() => {});
    await expect(c.descargar('llama3.2')).rejects.toThrow('Ya se está descargando');
    expect(c.cancelarDescarga('LLAMA3.2')).toBe(true);
  });

  it('constantes', () => {
    expect(SUGERIDOS).toEqual(['llama3.2', 'qwen2.5-coder', 'mistral', 'nomic-embed-text']);
  });
});

describe('ClienteOllama.infoDescarga (tamaño y espacio libre antes de descargar)', () => {
  const manifiesto = {
    config: { size: 500 },
    layers: [{ size: 2_000_000_000 }, { size: 1_000 }, { size: 400 }],
  };

  it('suma el manifiesto del registro y da el espacio libre del disco de los modelos', async () => {
    const urls: string[] = [];
    const { c } = cliente(
      async (url) => {
        urls.push(url);
        return json(manifiesto);
      },
      { registro: () => 'http://127.0.0.1:1', espacioLibre: async () => 5_000_000_000 },
    );
    const r = await c.infoDescarga('llama3.2');
    expect(urls).toEqual(['http://127.0.0.1:1/v2/library/llama3.2/manifests/latest']);
    expect(r).toEqual({ tamanoBytes: 2_000_001_900, libreBytes: 5_000_000_000 });
  });

  it('entiende usuario/modelo:etiqueta', async () => {
    const urls: string[] = [];
    const { c } = cliente(
      async (url) => {
        urls.push(url);
        return json(manifiesto);
      },
      { registro: () => 'http://127.0.0.1:1', espacioLibre: async () => 1 },
    );
    await c.infoDescarga('qwen/qwen2.5:0.5b');
    expect(urls).toEqual(['http://127.0.0.1:1/v2/qwen/qwen2.5/manifests/0.5b']);
  });

  it('sin red o con respuesta rara: tamaño null, y el espacio libre se da igual', async () => {
    for (const f of [
      async () => {
        throw new TypeError('fetch failed');
      },
      async () => json({}, 404),
      async () => json({ layers: 'x' }),
    ]) {
      const { c } = cliente(f as never, { espacioLibre: async () => 7 });
      expect(await c.infoDescarga('mistral')).toEqual({ tamanoBytes: null, libreBytes: 7 });
    }
  });

  it('si no se puede medir el espacio libre, libreBytes es null; el nombre se valida', async () => {
    const { c } = cliente(async () => json(manifiesto), {
      espacioLibre: async () => {
        throw new Error('sin statfs');
      },
    });
    expect((await c.infoDescarga('llama3.2')).libreBytes).toBeNull();
    await expect(c.infoDescarga('../x')).rejects.toThrow('Nombre de modelo no válido');
  });

  it('los tramos . y .. del nombre se rechazan sin consultar el registro (D39, M4)', async () => {
    const urls: string[] = [];
    const { c } = cliente(
      async (url) => {
        urls.push(url);
        return json(manifiesto);
      },
      { registro: () => 'http://127.0.0.1:1', espacioLibre: async () => 1 },
    );
    for (const malo of ['a/..', 'a/.', './a', 'a/..:latest', 'a/../b']) {
      await expect(c.infoDescarga(malo), malo).rejects.toThrow('Nombre de modelo no válido');
    }
    expect(urls).toEqual([]);
  });

  it('cada tramo de la ruta del registro va codificado', async () => {
    const urls: string[] = [];
    const { c } = cliente(
      async (url) => {
        urls.push(url);
        return json(manifiesto);
      },
      { registro: () => 'http://127.0.0.1:1', espacioLibre: async () => 1 },
    );
    await c.infoDescarga('qwen/qwen2.5:0.5b');
    expect(urls[0]).toBe(
      `http://127.0.0.1:1/v2/${encodeURIComponent('qwen')}/${encodeURIComponent('qwen2.5')}/manifests/${encodeURIComponent('0.5b')}`,
    );
  });

  it('no llama a /api/pull ni descarga nada', async () => {
    const urls: string[] = [];
    const { c } = cliente(
      async (url) => {
        urls.push(url);
        return json(manifiesto);
      },
      { espacioLibre: async () => 1 },
    );
    await c.infoDescarga('llama3.2');
    expect(urls.some((u) => u.includes('/api/'))).toBe(false);
  });
});

describe('progreso general, velocidad y tiempos por fase (G0)', () => {
  /** Un flujo que entrega cada línea cuando el reloj falso avanza, como Ollama de verdad. */
  function conReloj(lineas: { dt: number; texto: string }[]) {
    let ahora = 1_000_000;
    const enc = new TextEncoder();
    // El reloj avanza cuando el cliente lee cada línea, como llegarían de la red.
    const body = {
      getReader: () => ({
        read: async () => {
          const l = lineas.shift();
          if (!l) return { done: true, value: undefined };
          ahora += l.dt;
          return { done: false, value: enc.encode(l.texto + String.fromCharCode(10)) };
        },
        cancel: async () => undefined,
        releaseLock: () => undefined,
      }),
      cancel: async () => undefined,
    } as unknown as ReadableStream<Uint8Array>;
    return {
      ahora: () => ahora,
      resp: { ok: true, status: 200, json: async () => ({}), body } as Resp,
    };
  }

  it('suma las capas: el total del modelo, no el de la capa que se baja', async () => {
    const r = conReloj([
      { dt: 50, texto: '{"status":"pulling manifest"}' },
      {
        dt: 200,
        texto: '{"status":"pulling aaa","digest":"sha256:aaa","total":1000,"completed":0}',
      },
      {
        dt: 1000,
        texto: '{"status":"pulling aaa","digest":"sha256:aaa","total":1000,"completed":1000}',
      },
      {
        dt: 1000,
        texto: '{"status":"pulling bbb","digest":"sha256:bbb","total":3000,"completed":1000}',
      },
      { dt: 10, texto: '{"status":"success"}' },
    ]);
    const { c, eventos } = cliente(async () => r.resp, { ahora: r.ahora });
    await c.descargar('llama3.2');
    const ultimaCapa = eventos.filter((e) => e.estado === 'pulling bbb').at(-1)!;
    expect(ultimaCapa.total).toBe(3000);
    expect(ultimaCapa.general).toMatchObject({ completado: 2000, total: 4000 });
  });

  it('calcula velocidad y tiempo restante con las muestras de los últimos segundos', async () => {
    const r = conReloj([
      {
        dt: 0,
        texto: '{"status":"pulling aaa","digest":"sha256:aaa","total":10000,"completed":0}',
      },
      {
        dt: 1000,
        texto: '{"status":"pulling aaa","digest":"sha256:aaa","total":10000,"completed":1000}',
      },
      {
        dt: 1000,
        texto: '{"status":"pulling aaa","digest":"sha256:aaa","total":10000,"completed":2000}',
      },
      { dt: 0, texto: '{"status":"success"}' },
    ]);
    const { c, eventos } = cliente(async () => r.resp, { ahora: r.ahora });
    await c.descargar('llama3.2');
    const medio = eventos.filter((e) => e.estado === 'pulling aaa').at(-1)!;
    expect(medio.general?.bytesPorSegundo).toBe(1000);
    expect(medio.general?.segundosRestantes).toBe(8);
  });

  it('el evento final trae cuánto tardó cada fase (de dónde viene la lentitud)', async () => {
    const r = conReloj([
      { dt: 300, texto: '{"status":"pulling manifest"}' },
      { dt: 100, texto: '{"status":"pulling aaa","digest":"sha256:aaa","total":10,"completed":1}' },
      {
        dt: 4000,
        texto: '{"status":"pulling aaa","digest":"sha256:aaa","total":10,"completed":10}',
      },
      { dt: 50, texto: '{"status":"verifying sha256 digest"}' },
      { dt: 700, texto: '{"status":"writing manifest"}' },
      { dt: 20, texto: '{"status":"success"}' },
    ]);
    const { c, eventos } = cliente(async () => r.resp, { ahora: r.ahora });
    await c.descargar('llama3.2');
    const fin = eventos.at(-1)!;
    expect(fin.estado).toBe('success');
    expect(fin.tiemposMs).toMatchObject({
      primerDato: 300,
      manifiesto: 400,
      descarga: 4050,
      verificacion: 700,
      escritura: 20,
      total: 5170,
    });
  });
});

describe('AvanceCapas acotado (G0)', () => {
  it('no guarda más de 64 capas aunque Ollama anuncie cientos', () => {
    const a = new AvanceCapas();
    for (let i = 0; i < 300; i++) a.anotar(`sha256:${i}`, 1, 10);
    expect(a.capasGuardadas).toBeLessThanOrEqual(64);
    expect(a.general(1000).total).toBe(640);
  });

  it('anotar es barato: solo general() añade muestras de velocidad', () => {
    const a = new AvanceCapas();
    for (let i = 0; i < 5000; i++) a.anotar('x', i, 10_000);
    expect(a.muestrasGuardadas).toBe(0);
    a.general(1000);
    expect(a.muestrasGuardadas).toBe(1);
  });
});
