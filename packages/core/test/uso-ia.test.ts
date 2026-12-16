import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  FECHA_TABLA_PRECIOS,
  PRECIOS_IA,
  costeEstimadoUsd,
  nombreBaseModelo,
  precioDeModelo,
} from '../src/ia/preciosIa';
import { crearClienteIa, type ClienteIa, type ConfigProveedorIa } from '../src/ia/proveedores';
import {
  AlmacenUsoIa,
  CABECERA_CSV_USO,
  EntradaUsoIaSchema,
  ORIGENES_USO_IA,
  celdaCsv,
  csvUso,
  envolverUsoIa,
  estimarTokens,
  resumirUso,
  type EntradaUsoIa,
  type NuevaEntradaUsoIa,
} from '../src/ia/usoIa';
import { ErrorWolf } from '../src/errores';

// Reloj inyectado en todas las pruebas: nada depende de la hora ni de la zona del equipo.
const DIA = 86_400_000;
const AHORA = Date.UTC(2026, 10, 30, 15, 0, 0); // 30 nov 2026, 15:00 UTC

const entrada = (e: Partial<EntradaUsoIa> = {}): EntradaUsoIa => ({
  t: AHORA - 1000,
  origen: 'chat',
  proveedor: 'OpenAI',
  modelo: 'gpt-4o-mini',
  local: false,
  entrada: 1000,
  salida: 500,
  estimado: false,
  ms: 800,
  ok: true,
  ...e,
});

let carpeta = '';
let archivo = '';
beforeEach(() => {
  carpeta = mkdtempSync(path.join(os.tmpdir(), 'uso-ia-'));
  archivo = path.join(carpeta, 'etc', 'uso-ia.json');
});
const creados: AlmacenUsoIa[] = [];
afterEach(async () => {
  // Las anotaciones de los clientes envueltos se guardan sin que nadie las espere: se espera aquí.
  await Promise.all(creados.splice(0).map((a) => a.vaciar()));
  rmSync(carpeta, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

let reloj = AHORA;
const nuevo = (extra: Partial<ConstructorParameters<typeof AlmacenUsoIa>[0]> = {}): AlmacenUsoIa =>
  creados[creados.push(new AlmacenUsoIa({ archivo, ahora: () => reloj, ...extra })) - 1]!;
const sinHora = (e: Partial<NuevaEntradaUsoIa> = {}): NuevaEntradaUsoIa => {
  const resto: Partial<EntradaUsoIa> = entrada(e);
  delete resto.t;
  return resto as NuevaEntradaUsoIa;
};
beforeEach(() => {
  reloj = AHORA;
});

describe('tabla de precios', () => {
  it('tiene fecha y gana el prefijo más largo', () => {
    expect(FECHA_TABLA_PRECIOS).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(precioDeModelo('gpt-4o-mini')).toEqual(PRECIOS_IA['gpt-4o-mini']);
    expect(precioDeModelo('gpt-4o-mini-2024-07-18')).toEqual(PRECIOS_IA['gpt-4o-mini']);
    expect(precioDeModelo('gpt-4o-2024-08-06')).toEqual(PRECIOS_IA['gpt-4o']);
    expect(precioDeModelo('gemini-2.5-flash-lite')).toEqual(PRECIOS_IA['gemini-2.5-flash-lite']);
    expect(precioDeModelo('claude-sonnet-4-5-20250929')).toEqual(PRECIOS_IA['claude-sonnet-4']);
  });

  it('quita el proveedor y la etiqueta, y no confunde nombres que solo empiezan igual', () => {
    expect(nombreBaseModelo('Anthropic/Claude-Sonnet-4.5:beta')).toBe('claude-sonnet-4.5');
    expect(precioDeModelo('anthropic/claude-sonnet-4.5')).toEqual(PRECIOS_IA['claude-sonnet-4']);
    expect(precioDeModelo('o10-raro')).toBeNull();
    expect(precioDeModelo('modelo-inventado')).toBeNull();
    expect(precioDeModelo('')).toBeNull();
  });

  it('familias por prefijo: lo exacto o lo más específico gana y lo que no se reconoce no tiene precio', () => {
    expect(precioDeModelo('o1-mini')).toEqual({ entrada: 1.1, salida: 4.4 });
    expect(precioDeModelo('o1-mini-2024-09-12')).toEqual({ entrada: 1.1, salida: 4.4 });
    expect(precioDeModelo('o3-pro')).toEqual({ entrada: 20, salida: 80 });
    expect(precioDeModelo('o3-pro-2025-06-10')).toEqual({ entrada: 20, salida: 80 });
    expect(precioDeModelo('o3')).toEqual(PRECIOS_IA.o3);
    expect(precioDeModelo('o1')).toEqual(PRECIOS_IA.o1);
    expect(precioDeModelo('claude-opus-4-1-20250805')).toEqual(PRECIOS_IA['claude-opus-4']);
    expect(precioDeModelo('claude-opus-4-20250514')).toEqual(PRECIOS_IA['claude-opus-4']);
    // Revisión del 2026-12-01 (página oficial de Anthropic): los modelos nuevos con su precio.
    expect(precioDeModelo('claude-opus-5-5')).toEqual({ entrada: 4, salida: 20 });
    expect(precioDeModelo('claude-opus-5')).toEqual({ entrada: 5, salida: 25 });
    expect(precioDeModelo('claude-opus-4-7')).toEqual({ entrada: 5, salida: 25 });
    expect(precioDeModelo('claude-sonnet-5-5')).toEqual({ entrada: 2, salida: 10 });
    expect(precioDeModelo('claude-sonnet-4-6')).toEqual({ entrada: 3, salida: 15 });
    expect(precioDeModelo('anthropic/claude-opus-4.5')).toEqual({ entrada: 5, salida: 25 });
    // Variantes futuras o desconocidas: no se les aplica el precio de la familia.
    expect(precioDeModelo('claude-opus-4-9')).toBeNull();
    expect(precioDeModelo('claude-sonnet-5-9')).toBeNull();
    expect(precioDeModelo('claude-opus-4-fantasma')).toBeNull();
    expect(precioDeModelo('gpt-4o-mini-realtime')).toBeNull();
    expect(precioDeModelo('gpt-5-9')).toBeNull();
    expect(precioDeModelo('o3-ultra')).toBeNull();
    expect(precioDeModelo('gemini-2.5-flash-image')).toBeNull();
    expect(
      costeEstimadoUsd({
        modelo: 'claude-opus-4-9',
        local: false,
        ok: true,
        entrada: 5,
        salida: 5,
      }),
    ).toBeNull();
  });

  it('coste: local y :free valen 0, lo fallido no se cobra, lo desconocido es null', () => {
    const base = {
      modelo: 'gpt-4o-mini',
      local: false,
      ok: true,
      entrada: 1_000_000,
      salida: 1_000_000,
    };
    expect(costeEstimadoUsd(base)).toBeCloseTo(0.15 + 0.6, 10);
    expect(costeEstimadoUsd({ ...base, local: true })).toBe(0);
    expect(costeEstimadoUsd({ ...base, modelo: 'meta/llama-3:free' })).toBe(0);
    expect(costeEstimadoUsd({ ...base, ok: false })).toBe(0);
    expect(costeEstimadoUsd({ ...base, modelo: 'raro-1' })).toBeNull();
  });
});

describe('estimación de tokens', () => {
  it('≈ 4 caracteres por token y al menos 1 si hay texto', () => {
    expect(estimarTokens(0)).toBe(0);
    expect(estimarTokens(1)).toBe(1);
    expect(estimarTokens(4)).toBe(1);
    expect(estimarTokens(5)).toBe(2);
    expect(estimarTokens(400)).toBe(100);
  });
});

describe('envolver un cliente de IA', () => {
  const PREGUNTA = 'PREGUNTA-SECRETA-que-no-debe-quedar-en-disco';
  const RESPUESTA = 'RESPUESTA-SECRETA-que-tampoco';
  const CLAVE = 'sk-falso-CENTINELA-0123456789abcdefWXYZ';

  function falso(
    r: () => Promise<{ texto: string; tokens?: { entrada: number; salida: number } }>,
  ): ClienteIa {
    return {
      modelos: vi.fn(async () => []),
      mensaje: vi.fn(r),
      chat: vi.fn(r),
    };
  }
  const montar = (cliente: ClienteIa, origen: (typeof ORIGENES_USO_IA)[number] = 'zenpas') => {
    const almacen = nuevo();
    let m = 0;
    const c = envolverUsoIa(
      cliente,
      { proveedor: 'OpenAI', local: false },
      {
        registro: almacen,
        origen,
        monotono: () => (m += 250),
      },
    );
    return { almacen, c };
  };
  const esperar = async (a: AlmacenUsoIa, n: number): Promise<EntradaUsoIa[]> => {
    await vi.waitFor(async () => expect((await a.entradas()).length).toBe(n));
    return a.entradas();
  };

  it('con tokens de la API: los guarda tal cual y no los marca como estimados', async () => {
    const { almacen, c } = montar(
      falso(async () => ({ texto: RESPUESTA, tokens: { entrada: 120, salida: 30 } })),
    );
    const r = await c.mensaje(CLAVE, 'gpt-4o-mini', PREGUNTA, { sistema: 'instrucciones' });
    expect(r.texto).toBe(RESPUESTA);
    const [e] = await esperar(almacen, 1);
    expect(e).toMatchObject({
      origen: 'zenpas',
      proveedor: 'OpenAI',
      modelo: 'gpt-4o-mini',
      local: false,
      entrada: 120,
      salida: 30,
      estimado: false,
      ms: 250,
      ok: true,
      t: AHORA,
    });
    expect(e!.codigo).toBeUndefined();
  });

  it('proveedor y modelo pasan por el enmascarado de secretos: si cambian, se guarda «?»', async () => {
    const almacen = nuevo();
    const c = envolverUsoIa(
      falso(async () => ({ texto: 'ok' })),
      { proveedor: 'Mi sk-proj-abcdefghijklmnopqrstuvwxyz0123', local: false },
      { registro: almacen, origen: 'prueba' },
    );
    await c.mensaje(null, 'sk-proj-abcdefghijklmnopqrstuvwxyz0123456789', 'hola');
    await c.mensaje(null, 'gpt-4o-mini', 'hola');
    const lista = await esperar(almacen, 2);
    expect(lista[0]).toMatchObject({ proveedor: '?', modelo: '?' });
    expect(lista[1]).toMatchObject({ proveedor: '?', modelo: 'gpt-4o-mini' });
    expect(readFileSync(archivo, 'utf8')).not.toContain('sk-proj');
  });

  it('sin tokens de la API: los estima y lo marca', async () => {
    const { almacen, c } = montar(
      falso(async () => ({ texto: 'x'.repeat(40) })),
      'telegram',
    );
    await c.mensaje(null, 'llama3.2', 'y'.repeat(80), { sistema: 'z'.repeat(20) });
    const [e] = await esperar(almacen, 1);
    expect(e).toMatchObject({
      origen: 'telegram',
      entrada: 25,
      salida: 10,
      estimado: true,
      ok: true,
    });
  });

  it('chat: suma los turnos del historial para la estimación', async () => {
    const { almacen, c } = montar(
      falso(async () => ({ texto: 'abcd' })),
      'chat',
    );
    await c.chat(null, 'm', [
      { rol: 'usuario', texto: 'a'.repeat(40) },
      { rol: 'asistente', texto: 'b'.repeat(40) },
    ]);
    const [e] = await esperar(almacen, 1);
    expect(e).toMatchObject({ origen: 'chat', entrada: 20, salida: 1, estimado: true });
  });

  it('un error se anota con SU CÓDIGO y se relanza igual; nunca el texto del error', async () => {
    const error = new ErrorWolf(
      'ia.limite',
      `Límite alcanzado con la clave ${CLAVE} y ${PREGUNTA}`,
    );
    const { almacen, c } = montar(
      falso(async () => Promise.reject(error)),
      'combo',
    );
    await expect(c.mensaje(CLAVE, 'gpt-4o', PREGUNTA)).rejects.toBe(error);
    const [e] = await esperar(almacen, 1);
    expect(e).toMatchObject({
      ok: false,
      codigo: 'ia.limite',
      entrada: 0,
      salida: 0,
      origen: 'combo',
    });
    expect(readFileSync(archivo, 'utf8')).not.toContain('CENTINELA');
  });

  it('una solicitud cancelada se anota como «cancelada»', async () => {
    const ctl = new AbortController();
    ctl.abort();
    const { almacen, c } = montar(falso(async () => Promise.reject(new Error('abortado'))));
    await expect(c.mensaje(null, 'm', 'hola', { senal: ctl.signal })).rejects.toThrow();
    const [e] = await esperar(almacen, 1);
    expect(e).toMatchObject({ ok: false, codigo: 'cancelada' });
  });

  it('NUNCA guarda preguntas, respuestas, sistema ni claves; listar modelos no se anota', async () => {
    const { almacen, c } = montar(
      falso(async () => ({ texto: RESPUESTA, tokens: { entrada: 1, salida: 1 } })),
    );
    await c.mensaje(CLAVE, 'gpt-4o', PREGUNTA, { sistema: 'SISTEMA-SECRETO' });
    await c.chat(CLAVE, 'gpt-4o', [{ rol: 'usuario', texto: PREGUNTA }]);
    await c.modelos(CLAVE);
    await esperar(almacen, 2);
    const disco = readFileSync(archivo, 'utf8');
    for (const prohibido of [PREGUNTA, RESPUESTA, 'SISTEMA-SECRETO', CLAVE, 'CENTINELA']) {
      expect(disco).not.toContain(prohibido);
    }
    expect(Object.keys(JSON.parse(disco).entradas[0]).sort()).toEqual(
      [
        'entrada',
        'estimado',
        'local',
        'modelo',
        'ms',
        'ok',
        'origen',
        'proveedor',
        'salida',
        't',
      ].sort(),
    );
  });

  it('si el disco falla, la solicitud sigue funcionando', async () => {
    const roto = new AlmacenUsoIa({
      archivo: path.join(carpeta, 'etc', 'uso-ia.json'),
      ahora: () => AHORA,
    });
    vi.spyOn(roto, 'registrar').mockRejectedValue(new Error('disco lleno'));
    const c = envolverUsoIa(
      falso(async () => ({ texto: 'ok' })),
      { proveedor: 'P', local: true },
      { registro: roto, origen: 'chat' },
    );
    await expect(c.mensaje(null, 'm', 'hola')).resolves.toMatchObject({ texto: 'ok' });
  });
});

describe('crearClienteIa con historial (de punta a punta)', () => {
  const proveedor: ConfigProveedorIa = {
    id: 'oa',
    tipo: 'openai',
    nombre: 'OpenAI',
    urlBase: null,
    modelo: 'gpt-4o-mini',
  };
  const respuesta = (tokens: boolean) =>
    new Response(
      JSON.stringify({
        choices: [{ message: { content: 'hola' } }],
        ...(tokens ? { usage: { prompt_tokens: 12, completion_tokens: 3 } } : {}),
      }),
      { status: 200, headers: { 'content-type': 'application/json' } },
    );

  it('anota el mensaje con los tokens de la API y marca local solo para un Ollama en este equipo', async () => {
    const almacen = nuevo();
    const fetchImpl = vi.fn(async () => respuesta(true));
    await crearClienteIa(proveedor, fetchImpl, {
      uso: { registro: almacen, origen: 'prueba' },
    }).mensaje('k-1234', 'gpt-4o-mini', 'hola');
    const lm: ConfigProveedorIa = {
      id: 'lm',
      tipo: 'compatible',
      nombre: 'LM Studio',
      urlBase: 'http://127.0.0.1:1234/v1',
      modelo: 'm',
    };
    await crearClienteIa(
      lm,
      vi.fn(async () => respuesta(false)),
      { uso: { registro: almacen, origen: 'zenpas' } },
    ).mensaje(null, 'mistral-7b', 'hola');
    const otro: ConfigProveedorIa = { ...lm, id: 'x', urlBase: 'https://api.ejemplo.com/v1' };
    await crearClienteIa(
      otro,
      vi.fn(async () => respuesta(false)),
      { uso: { registro: almacen, origen: 'zenpas' } },
    ).mensaje(null, 'mistral-7b', 'hola');
    await vi.waitFor(async () => expect((await almacen.entradas()).length).toBe(3));
    const [a, b, c] = await almacen.entradas();
    expect(a).toMatchObject({
      origen: 'prueba',
      local: false,
      entrada: 12,
      salida: 3,
      estimado: false,
    });
    // Un compatible en 127.0.0.1 (OmniRoute, FreeLLMAPI…) puede reenviar a la nube: no es «local».
    expect(b).toMatchObject({ proveedor: 'LM Studio', local: false, estimado: true });
    // Una dirección remota nunca cuenta como local.
    expect(c).toMatchObject({ local: false });
    // Sin precio en la tabla: «sin precio» (null), no «$0 (local)».
    expect(costeEstimadoUsd({ ...b!, modelo: 'mistral-7b' })).toBeNull();
  });

  it('solo un Ollama en este equipo es local; sin precio no es 0', async () => {
    const almacen = nuevo();
    const ollama: ConfigProveedorIa = {
      id: 'ol',
      tipo: 'ollama',
      nombre: 'Ollama',
      urlBase: 'http://127.0.0.1:11434',
      modelo: 'llama3',
    };
    await crearClienteIa(
      ollama,
      vi.fn(
        async () => new Response(JSON.stringify({ message: { content: 'hola' } }), { status: 200 }),
      ),
      { uso: { registro: almacen, origen: 'zenpas' } },
    ).mensaje(null, 'llama3', 'hola');
    await vi.waitFor(async () => expect((await almacen.entradas()).length).toBe(1));
    const [e] = await almacen.entradas();
    expect(e).toMatchObject({ local: true });
    expect(costeEstimadoUsd({ ...e!, modelo: 'llama3' })).toBe(0);
  });

  it('sin la opción `uso` no se anota nada (el cliente es el de siempre)', async () => {
    const almacen = nuevo();
    await crearClienteIa(
      proveedor,
      vi.fn(async () => respuesta(true)),
    ).mensaje('k-1234', 'gpt-4o-mini', 'hola');
    expect(await almacen.entradas()).toEqual([]);
  });
});

describe('almacén del historial de uso', () => {
  it('guarda de forma atómica y otra instancia lo lee igual', async () => {
    const a = nuevo();
    await a.registrar(sinHora());
    reloj += 1000;
    await a.registrar(sinHora({ origen: 'telegram', ok: false, codigo: 'ia.plazo' }));
    const b = nuevo();
    const lista = await b.entradas();
    expect(lista).toHaveLength(2);
    expect(lista[1]).toMatchObject({
      origen: 'telegram',
      ok: false,
      codigo: 'ia.plazo',
      t: AHORA + 1000,
    });
    expect(readdirSync(path.dirname(archivo))).toEqual(['uso-ia.json']);
    expect(JSON.parse(readFileSync(archivo, 'utf8')).version).toBe(1);
  });

  it('vaciar espera a que lo anotado sin esperar esté en disco', async () => {
    const a = nuevo();
    void a.registrar(sinHora());
    void a.registrar(sinHora({ ms: 9 }));
    await a.vaciar();
    expect(JSON.parse(readFileSync(archivo, 'utf8')).entradas).toHaveLength(2);
  });

  it('varias solicitudes a la vez no se pierden', async () => {
    const a = nuevo();
    await Promise.all(Array.from({ length: 40 }, (_, i) => a.registrar(sinHora({ ms: i }))));
    expect(await nuevo().entradas()).toHaveLength(40);
  });

  it('rota por antigüedad: lo de más de 90 días se va', async () => {
    const a = nuevo();
    await a.registrar(sinHora());
    reloj += 91 * DIA;
    await a.registrar(sinHora({ ms: 7 }));
    const lista = await nuevo().entradas();
    expect(lista).toHaveLength(1);
    expect(lista[0]!.ms).toBe(7);
  });

  it('rota por número de entradas y por tamaño (lo más viejo primero)', async () => {
    const a = nuevo({ maxEntradas: 5 });
    for (let i = 0; i < 9; i++) {
      reloj += 1000;
      await a.registrar(sinHora({ ms: i }));
    }
    expect((await nuevo({ maxEntradas: 5 }).entradas()).map((e) => e.ms)).toEqual([4, 5, 6, 7, 8]);
    const peq = nuevo({ maxBytes: 600 });
    for (let i = 0; i < 20; i++) {
      reloj += 1000;
      await peq.registrar(sinHora({ ms: i }));
    }
    const resto = await nuevo({ maxBytes: 600 }).entradas();
    expect(resto.length).toBeGreaterThan(0);
    expect(resto.length).toBeLessThan(20);
    expect(readFileSync(archivo).length).toBeLessThan(900);
    expect(resto.at(-1)!.ms).toBe(19);
  });

  it('un archivo ilegible se aparta, no se pisa; lo inválido se descarta sin perder lo demás', async () => {
    mkdirSync(path.dirname(archivo), { recursive: true });
    writeFileSync(archivo, '{no es json');
    expect(await nuevo().entradas()).toEqual([]);
    expect(readdirSync(path.dirname(archivo)).some((f) => f.startsWith('uso-ia.corrupto-'))).toBe(
      true,
    );
    writeFileSync(
      archivo,
      JSON.stringify({
        version: 1,
        entradas: [
          entrada(),
          { t: 'x' },
          entrada({ origen: 'inventado' as never }),
          entrada({ ms: 3 }),
        ],
      }),
    );
    expect((await nuevo().entradas()).map((e) => e.ms)).toEqual([800, 3]);
  });

  it('un archivo enorme (más del doble del tope) se aparta sin leerlo y se empieza vacío', async () => {
    mkdirSync(path.dirname(archivo), { recursive: true });
    const una = JSON.stringify(entrada({ t: AHORA - 1000 }));
    writeFileSync(archivo, `{"version":1,"entradas":[${Array(150_000).fill(una).join(',')}]}`);
    const a = nuevo();
    expect(await a.entradas()).toEqual([]);
    const aparte = readdirSync(path.dirname(archivo)).filter((f) =>
      f.startsWith('uso-ia.corrupto-'),
    );
    expect(aparte).toHaveLength(1);
    // Sigue funcionando y no vuelve a leer lo apartado.
    await a.registrar(sinHora());
    expect(await nuevo().entradas()).toHaveLength(1);
  });

  it('una lista de 150 000 entradas válidas bajo un tope grande se poda sin reventar', async () => {
    mkdirSync(path.dirname(archivo), { recursive: true });
    const una = JSON.stringify(entrada({ t: AHORA - 1000 }));
    writeFileSync(archivo, `{"version":1,"entradas":[${Array(150_000).fill(una).join(',')}]}`);
    const lista = await nuevo({ maxBytes: 100 * 1024 * 1024, maxEntradas: 1000 }).entradas();
    expect(lista).toHaveLength(1000);
  });

  it('si el archivo no se puede leer, el error es ia.uso_no_guardado', async () => {
    mkdirSync(archivo, { recursive: true });
    await expect(nuevo().entradas()).rejects.toMatchObject({ codigo: 'ia.uso_no_guardado' });
  });

  it('antes de reescribir un archivo de otra versión o con entradas inválidas, guarda una copia', async () => {
    const dir = path.dirname(archivo);
    mkdirSync(dir, { recursive: true });
    const copias = (): string[] =>
      readdirSync(dir).filter((f) => f.startsWith('uso-ia.descartado-'));
    // Todo válido y versión 1: no hay copia.
    writeFileSync(archivo, JSON.stringify({ version: 1, entradas: [entrada()] }));
    await nuevo().registrar(sinHora());
    expect(copias()).toEqual([]);
    // Una entrada inválida: la copia conserva el archivo original tal cual.
    const original = JSON.stringify({ version: 1, entradas: [entrada(), { t: 'x' }] });
    writeFileSync(archivo, original);
    const a = nuevo();
    await a.registrar(sinHora());
    expect(copias()).toHaveLength(1);
    expect(readFileSync(path.join(dir, copias()[0]!), 'utf8')).toBe(original);
    expect(JSON.parse(readFileSync(archivo, 'utf8')).entradas).toHaveLength(2);
    // Otra versión: también se copia (otra hora, para no pisar la anterior).
    reloj += 5000;
    const v2 = JSON.stringify({ version: 2, entradas: [entrada()] });
    writeFileSync(archivo, v2);
    await nuevo().registrar(sinHora());
    expect(copias()).toHaveLength(2);
  });

  it('borrar también quita los archivos apartados (corrupto y descartado)', async () => {
    const dir = path.dirname(archivo);
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, 'uso-ia.corrupto-2026-11-30T10-00-00-000Z.json'), '{x');
    writeFileSync(path.join(dir, 'uso-ia.descartado-2026-11-30T10-00-00-000Z.json'), '{}');
    writeFileSync(path.join(dir, 'otro.json'), '{}');
    const a = nuevo();
    await a.registrar(sinHora());
    await a.borrar();
    expect(readdirSync(dir).sort()).toEqual(['otro.json', 'uso-ia.json']);
  });

  it('borrar vacía el historial y lo dice', async () => {
    const a = nuevo();
    await a.registrar(sinHora());
    await a.registrar(sinHora());
    expect(await a.borrar()).toBe(2);
    expect(await nuevo().entradas()).toEqual([]);
  });

  it('rechaza lo que no cumple el esquema (código de error mal formado, modelo vacío)', () => {
    expect(
      EntradaUsoIaSchema.safeParse(entrada({ codigo: 'Texto con espacios y mayúsculas' })).success,
    ).toBe(false);
    expect(EntradaUsoIaSchema.safeParse(entrada({ modelo: '' })).success).toBe(false);
    expect(EntradaUsoIaSchema.safeParse(entrada({ entrada: -1 })).success).toBe(false);
    expect(EntradaUsoIaSchema.safeParse(entrada()).success).toBe(true);
  });
});

describe('resumen del uso', () => {
  const lista: EntradaUsoIa[] = [
    entrada({
      t: AHORA - 1000,
      origen: 'chat',
      modelo: 'gpt-4o-mini',
      entrada: 1_000_000,
      salida: 1_000_000,
    }),
    entrada({
      t: AHORA - 2000,
      origen: 'zenpas',
      proveedor: 'Ollama',
      modelo: 'llama3.2',
      local: true,
      entrada: 500,
      salida: 100,
      estimado: true,
    }),
    entrada({
      t: AHORA - 3000,
      origen: 'zenpas',
      proveedor: 'Raro',
      modelo: 'modelo-raro',
      entrada: 40,
      salida: 10,
    }),
    entrada({
      t: AHORA - 4000,
      origen: 'telegram',
      ok: false,
      codigo: 'ia.plazo',
      entrada: 0,
      salida: 0,
      ms: 20_000,
    }),
    entrada({ t: AHORA - 2 * DIA, origen: 'chat', ms: 1200, entrada: 200, salida: 50 }),
    entrada({ t: AHORA - 10 * DIA, origen: 'chat', entrada: 7, salida: 7 }),
    entrada({ t: AHORA - 40 * DIA, origen: 'chat', entrada: 9, salida: 9 }),
  ];

  it('totales a 7 días: cuenta, tokens, errores, estimadas, coste y sin precio', () => {
    const r = resumirUso(lista, { dias: 7, ahora: AHORA });
    expect(r.totales.solicitudes).toBe(5);
    expect(r.totales.errores).toBe(1);
    expect(r.totales.entrada).toBe(1_000_000 + 500 + 40 + 0 + 200);
    expect(r.totales.estimadas).toBe(1);
    expect(r.totales.sinPrecio).toBe(1);
    // gpt-4o-mini: 1M entrada + 1M salida = 0,75 USD; la del día anterior: 200/50 tokens, casi nada.
    expect(r.totales.costeUsd).toBeCloseTo(0.75 + (200 * 0.15 + 50 * 0.6) / 1e6, 10);
    expect(r.totales.duracionMediaMs).toBe(Math.round((800 * 3 + 1200) / 4));
    expect(r.fechaPrecios).toBe(FECHA_TABLA_PRECIOS);
    expect(r.retencionDias).toBe(90);
  });

  it('la serie trae un punto por día, también los vacíos, de más viejo a más nuevo', () => {
    const r = resumirUso(lista, { dias: 7, ahora: AHORA });
    expect(r.serie.map((p) => p.dia)).toEqual([
      '2026-11-24',
      '2026-11-25',
      '2026-11-26',
      '2026-11-27',
      '2026-11-28',
      '2026-11-29',
      '2026-11-30',
    ]);
    expect(r.serie[6]!.solicitudes).toBe(4);
    expect(r.serie[5]!.solicitudes).toBe(0);
    expect(r.serie[4]!.solicitudes).toBe(1);
    expect(resumirUso(lista, { dias: 30, ahora: AHORA }).serie).toHaveLength(30);
  });

  it('D2b: cada día se reparte por proveedor (de más a menos tokens) y 90 días entra todo', () => {
    const r = resumirUso(lista, { dias: 7, ahora: AHORA });
    const hoy = r.serie[6]!.porProveedor;
    expect(hoy.map((p) => p.proveedor)).toEqual(
      [...hoy].sort((a, b) => b.tokens - a.tokens).map((p) => p.proveedor),
    );
    expect(hoy.reduce((s, p) => s + p.solicitudes, 0)).toBe(4);
    expect(hoy.reduce((s, p) => s + p.tokens, 0)).toBe(r.serie[6]!.entrada + r.serie[6]!.salida);
    expect(hoy.find((p) => p.proveedor === 'Raro')).toMatchObject({ tokens: 50, costeUsd: 0 });
    expect(r.serie[5]!.porProveedor).toEqual([]);
    const r90 = resumirUso(lista, { dias: 90, ahora: AHORA });
    expect(r90.serie).toHaveLength(90);
    expect(r90.totales.solicitudes).toBe(7);
  });

  it('a 30 días entra la de hace 10 días y la de hace 40 no', () => {
    const r = resumirUso(lista, { dias: 30, ahora: AHORA });
    expect(r.totales.solicitudes).toBe(6);
  });

  it('el filtro por origen cambia los totales pero la lista de orígenes sigue completa', () => {
    const r = resumirUso(lista, { dias: 7, ahora: AHORA, origen: 'zenpas' });
    expect(r.totales.solicitudes).toBe(2);
    expect(r.origen).toBe('zenpas');
    expect(r.origenes).toEqual(
      [
        { origen: 'zenpas', solicitudes: 2 },
        { origen: 'chat', solicitudes: 2 },
        { origen: 'telegram', solicitudes: 1 },
      ].sort(
        (a, b) =>
          ORIGENES_USO_IA.indexOf(a.origen as never) - ORIGENES_USO_IA.indexOf(b.origen as never),
      ),
    );
  });

  it('por proveedor y modelo: local = 0, desconocido = null, orden por solicitudes', () => {
    const r = resumirUso(lista, { dias: 7, ahora: AHORA });
    const f = (m: string) => r.porModelo.find((x) => x.modelo === m)!;
    expect(f('llama3.2')).toMatchObject({ local: true, costeUsd: 0, estimadas: 1 });
    expect(f('modelo-raro').costeUsd).toBeNull();
    expect(f('gpt-4o-mini').solicitudes).toBe(3);
    expect(f('gpt-4o-mini').errores).toBe(1);
    expect(r.porModelo[0]!.modelo).toBe('gpt-4o-mini');
  });

  it('el desfase horario corta los días: a las 15:00 UTC en UTC-5 hoy aún es el 30', () => {
    const tarde = Date.UTC(2026, 10, 30, 3, 0, 0);
    expect(resumirUso([], { dias: 7, ahora: tarde }).serie.at(-1)!.dia).toBe('2026-11-30');
    expect(resumirUso([], { dias: 7, ahora: tarde, desfaseMin: -300 }).serie.at(-1)!.dia).toBe(
      '2026-11-29',
    );
  });

  it('sin datos: todo en cero y sin duración', () => {
    const r = resumirUso([], { dias: 30, ahora: AHORA });
    expect(r.totales).toMatchObject({ solicitudes: 0, costeUsd: 0, duracionMediaMs: null });
    expect(r.porModelo).toEqual([]);
  });
});

describe('exportar a CSV', () => {
  it('cabecera fija, una línea por solicitud y coste vacío si no hay precio', () => {
    const csv = csvUso([
      entrada({ t: AHORA }),
      entrada({
        t: AHORA + 1,
        modelo: 'modelo-raro',
        origen: 'telegram',
        ok: false,
        codigo: 'ia.plazo',
        entrada: 0,
        salida: 0,
      }),
    ]);
    const lineas = csv.trimEnd().split('\n');
    // BOM UTF-8 al principio (Excel abre bien los acentos) y la cabecera tal cual.
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(lineas[0]).toBe(`\uFEFF${CABECERA_CSV_USO.join(',')}`);
    expect(lineas).toHaveLength(3);
    expect(lineas[1]).toBe(
      '"2026-11-30T15:00:00.000Z","chat","OpenAI","gpt-4o-mini",1000,500,false,800,"ok","",0.000450',
    );
    // un fallo: se cuenta 0 (no se cobra), no vacío
    expect(lineas[2]).toBe(
      '"2026-11-30T15:00:00.001Z","telegram","OpenAI","modelo-raro",0,0,false,800,"error","ia.plazo",0.000000',
    );
    expect(csv).not.toContain('\r');
  });

  it('el filtro por origen aplica y las celdas no ejecutan fórmulas ni rompen la línea', () => {
    const csv = csvUso([entrada({ origen: 'chat' }), entrada({ origen: 'zenpas' })], 'zenpas');
    expect(csv.trimEnd().split('\n')).toHaveLength(2);
    // Las celdas de texto van SIEMPRE entre comillas; el apóstrofo ante =,+,-,@,tab,CR se mantiene.
    for (const c of ['=', '+', '-', '@', '\t', '\r']) expect(celdaCsv(`${c}1`)).toBe(`"'${c}1"`);
    expect(celdaCsv('x;=1+1')).toBe('"x;=1+1"');
    // P9b (B4): también con espacios o tabulador delante, salto de línea y ancho completo.
    for (const c of [' =1', '\t =1', '\n=1', '  @x', '＝1', ' ＋1', '－1', '＠x', '\nabc']) {
      expect(celdaCsv(c)).toBe(`"'${c}"`);
    }
    expect(celdaCsv('a =1')).toBe('"a =1"');
    expect(celdaCsv('=1+1')).toBe(`"'=1+1"`);
    expect(celdaCsv('abc')).toBe('"abc"');
    expect(celdaCsv(12)).toBe('12');
    expect(celdaCsv(false)).toBe('false');
    expect(celdaCsv('a,b')).toBe('"a,b"');
    expect(celdaCsv('di "hola"')).toBe('"di ""hola"""');
    const csv2 = csvUso([entrada({ proveedor: '=HYPERLINK("x")', modelo: 'a\nb' })]);
    expect(csv2.trimEnd().split('\n').length).toBe(3);
    expect(csv2).toContain(`"'=HYPERLINK(""x"")"`);
    expect(csvUso([entrada({ modelo: 'x;=1+1' })])).toContain(',"x;=1+1",');
  });
});
