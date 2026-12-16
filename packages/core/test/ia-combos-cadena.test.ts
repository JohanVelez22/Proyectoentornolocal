import { describe, expect, it, vi } from 'vitest';
import type { ErrorWolf } from '../src/errores';
import { GestorIa, TEXTO_PRUEBA_IA } from '../src/ia/gestorIa';
import { ConfigSchema, type Config } from '../src/tipos';

const CLAVE_A = 'sk-falso-CENTINELA-aaaa-0000000000abcd';
const CLAVE_B = 'sk-falso-CENTINELA-bbbb-0000000000abcd';
const CLAVE_C = 'sk-falso-CENTINELA-cccc-0000000000abcd';
const CLAVES = { pa: CLAVE_A, pb: CLAVE_B, pc: CLAVE_C };

const prov = (id: string, modelo: string | null = 'modelo-' + id) => ({
  id,
  tipo: 'openai',
  nombre: `Prov ${id.toUpperCase()}`,
  urlBase: `https://${id}.proveedor.test/v1`,
  modelo,
});

type Guion = Record<string, 'ok' | '429' | '402' | '500' | 'red' | 'colgado'>;

/** fetch falso por proveedor (el host dice cuál). Cuenta las llamadas. */
function montar(
  guion: Guion,
  o: {
    proveedores?: ReturnType<typeof prov>[];
    plazoMs?: number;
    topeMs?: number;
    paso?: number;
  } = {},
) {
  const llamadas: string[] = [];
  let reloj = 0;
  const fetchFalso = vi.fn(async (url: string, init: RequestInit) => {
    const id = new URL(url).hostname.split('.')[0]!;
    llamadas.push(id);
    if (o.paso) reloj += o.paso;
    switch (guion[id]) {
      case 'ok':
        return new Response(
          JSON.stringify({ choices: [{ message: { content: `hola de ${id}` } }] }),
          {
            status: 200,
          },
        );
      case '429':
        return new Response('{"error":{"message":"rate limit"}}', { status: 429 });
      case '402':
        return new Response('{"error":{"code":"insufficient_quota"}}', { status: 429 });
      case '500':
        return new Response('boom', { status: 503 });
      case 'red':
        throw new TypeError('fetch failed');
      default:
        // «colgado»: no responde hasta que el plazo aborta la petición.
        return new Promise<Response>((_res, rej) => {
          init.signal?.addEventListener('abort', () =>
            rej(new DOMException('abortado', 'AbortError')),
          );
        });
    }
  });
  let config: Config = ConfigSchema.parse({
    ia: { proveedores: o.proveedores ?? [prov('pa'), prov('pb'), prov('pc')] },
  });
  const gestor = new GestorIa({
    leerConfig: async () => config,
    modificarConfig: async (fn) => {
      const copia = structuredClone(config);
      fn(copia);
      config = ConfigSchema.parse(copia);
    },
    versionado: async () => false,
    carpetaRespaldos: () => 'no-se-usa',
    fetch: fetchFalso as never,
    ahora: () => reloj,
    ...(o.plazoMs ? { plazoMs: o.plazoMs } : {}),
    ...(o.topeMs ? { topeMs: o.topeMs } : {}),
  });
  return { gestor, llamadas, fetchFalso };
}

const codigo = async (p: Promise<unknown>): Promise<string | undefined> => {
  try {
    await p;
  } catch (e) {
    return (e as ErrorWolf).codigo;
  }
  return undefined;
};

async function combo(gestor: GestorIa, respaldos: string[] = ['pb', 'pc']): Promise<string> {
  const lista = await gestor.guardarCombo({
    nombre: 'Cadena',
    proveedorId: 'pa',
    modelo: 'modelo-pa',
    agente: null,
    respaldos,
  });
  return lista[lista.length - 1]!.id;
}

describe('combos: cadena de proveedores de respaldo', () => {
  it('el principal responde: un solo intento y sin aviso de respaldo', async () => {
    const { gestor, llamadas } = montar({ pa: 'ok', pb: 'ok', pc: 'ok' });
    const id = await combo(gestor);
    const r = await gestor.probarCombo(id, CLAVES, { confirmado: true });
    expect(r).toMatchObject({
      ok: true,
      proveedorId: 'pa',
      nombre: 'Prov PA',
      huboRespaldo: false,
    });
    expect(r.texto).toBe('hola de pa');
    expect(r.intentos.map((i) => i.resultado)).toEqual(['ok']);
    expect(llamadas).toEqual(['pa']);
  });

  it.each([
    ['cuota (429)', '429', 'limite'],
    ['saldo agotado', '402', 'sin_saldo'],
    ['error del servidor (5xx)', '500', 'error'],
    ['red caída', 'red', 'sin_red'],
  ] as const)(
    'falla por %s: pasa al siguiente y avisa quién respondió',
    async (_n, modo, esperado) => {
      const { gestor, llamadas } = montar({ pa: modo, pb: 'ok', pc: 'ok' });
      const id = await combo(gestor);
      const r = await gestor.probarCombo(id, CLAVES, { confirmado: true });
      expect(r).toMatchObject({
        ok: true,
        proveedorId: 'pb',
        nombre: 'Prov PB',
        huboRespaldo: true,
      });
      expect(r.intentos.map((i) => [i.proveedorId, i.resultado])).toEqual([
        ['pa', esperado],
        ['pb', 'ok'],
      ]);
      expect(llamadas).toEqual(['pa', 'pb']);
    },
  );

  it('falla por tiempo: pasa al siguiente', async () => {
    const { gestor } = montar({ pa: 'colgado', pb: 'ok', pc: 'ok' }, { plazoMs: 40 });
    const id = await combo(gestor);
    const r = await gestor.probarCombo(id, CLAVES, { confirmado: true });
    expect(r.intentos.map((i) => i.resultado)).toEqual(['plazo', 'ok']);
    expect(r.proveedorId).toBe('pb');
  });

  it('un solo intento por proveedor: si todos fallan hay tantas llamadas como proveedores', async () => {
    const { gestor, llamadas } = montar({ pa: '429', pb: '500', pc: 'red' });
    const id = await combo(gestor);
    const r = await gestor.probarCombo(id, CLAVES, { confirmado: true });
    expect(r).toMatchObject({ ok: false, proveedorId: null, texto: null, huboRespaldo: true });
    expect(r.intentos.map((i) => i.resultado)).toEqual(['limite', 'error', 'sin_red']);
    expect(llamadas).toEqual(['pa', 'pb', 'pc']);
  });

  it('el tope total de tiempo corta la cadena: lo que falta queda como «tope»', async () => {
    // Cada llamada gasta 30 s del reloj; el tope es de 45 s.
    const { gestor, llamadas } = montar(
      { pa: '429', pb: '429', pc: 'ok' },
      { paso: 30_000, topeMs: 45_000 },
    );
    const id = await combo(gestor);
    const r = await gestor.probarCombo(id, CLAVES, { confirmado: true });
    expect(r.ok).toBe(false);
    expect(r.intentos.map((i) => i.resultado)).toEqual(['limite', 'limite', 'tope']);
    expect(llamadas).toEqual(['pa', 'pb']);
  });

  it('sin clave guardada no se llama al proveedor y se pasa al siguiente', async () => {
    const { gestor, llamadas } = montar({ pa: 'ok', pb: 'ok', pc: 'ok' });
    const id = await combo(gestor);
    const r = await gestor.probarCombo(
      id,
      { pa: null, pb: CLAVE_B, pc: CLAVE_C },
      { confirmado: true },
    );
    expect(r.intentos.map((i) => i.resultado)).toEqual(['sin_clave', 'ok']);
    expect(llamadas).toEqual(['pb']);
  });

  it('un respaldo sin modelo propio no se llama', async () => {
    const { gestor, llamadas } = montar(
      { pa: '429', pb: 'ok', pc: 'ok' },
      { proveedores: [prov('pa'), prov('pb', null), prov('pc')] },
    );
    const id = await combo(gestor);
    const r = await gestor.probarCombo(id, CLAVES, { confirmado: true });
    expect(r.intentos.map((i) => [i.proveedorId, i.resultado])).toEqual([
      ['pa', 'limite'],
      ['pb', 'sin_modelo'],
      ['pc', 'ok'],
    ]);
    expect(llamadas).toEqual(['pa', 'pc']);
  });

  it('el texto que sale es el fijo de prueba y ninguna clave aparece en el resultado', async () => {
    const { gestor, fetchFalso } = montar({ pa: '429', pb: 'ok', pc: 'ok' });
    const id = await combo(gestor);
    const r = await gestor.probarCombo(id, CLAVES, { confirmado: true });
    expect(JSON.stringify(r)).not.toMatch(/CENTINELA/);
    for (const [, init] of fetchFalso.mock.calls) {
      expect(String(init.body)).toContain(TEXTO_PRUEBA_IA);
    }
  });

  it('cada proveedor usa SU clave (nunca la del vecino)', async () => {
    const { gestor, fetchFalso } = montar({ pa: '429', pb: 'ok', pc: 'ok' });
    const id = await combo(gestor);
    await gestor.probarCombo(id, CLAVES, { confirmado: true });
    const auth = fetchFalso.mock.calls.map(([, init]) =>
      JSON.stringify((init.headers as Record<string, string>)['authorization'] ?? ''),
    );
    expect(auth[0]).toContain(CLAVE_A);
    expect(auth[1]).toContain(CLAVE_B);
    expect(auth[1]).not.toContain(CLAVE_A);
  });

  it('un texto con un secreto no sale a la nube (ia.combo_datos_sensibles)', async () => {
    const { gestor, fetchFalso } = montar({ pa: 'ok', pb: 'ok', pc: 'ok' });
    const id = await combo(gestor);
    for (const texto of [
      'mi clave es sk-abcdefgh12345678',
      'DB_PASSWORD=hunter2',
      'Bearer abc.def.ghi',
    ]) {
      expect(await codigo(gestor.probarCombo(id, CLAVES, { confirmado: true, texto }))).toBe(
        'ia.combo_datos_sensibles',
      );
    }
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it('sin confirmado === true no se envía nada', async () => {
    const { gestor, fetchFalso } = montar({ pa: 'ok', pb: 'ok', pc: 'ok' });
    const id = await combo(gestor);
    expect(await codigo(gestor.probarCombo(id, CLAVES, { confirmado: false as never }))).toBe(
      'ia.combo_sin_confirmar',
    );
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it('un proveedor de la cadena borrado después se anota como error y la cadena sigue', async () => {
    const { gestor } = montar({ pa: 'ok', pb: 'ok', pc: 'ok' });
    const id = await combo(gestor);
    await gestor.borrarProveedor('pa');
    const r = await gestor.probarCombo(id, CLAVES, { confirmado: true });
    expect(r.intentos.map((i) => [i.proveedorId, i.resultado])).toEqual([
      ['pa', 'error'],
      ['pb', 'ok'],
    ]);
  });
});

describe('combos: validación de la cadena', () => {
  it.each([
    ['proveedor inexistente', ['nada']],
    ['repetido', ['pb', 'pb']],
    ['el principal en los respaldos', ['pa']],
    ['más de 3 respaldos', ['pb', 'pc', 'pd', 'pe']],
  ])('no guarda un combo con %s', async (_n, respaldos) => {
    const { gestor } = montar(
      { pa: 'ok' },
      { proveedores: ['pa', 'pb', 'pc', 'pd', 'pe'].map((i) => prov(i)) },
    );
    expect(
      await codigo(
        gestor.guardarCombo({
          nombre: 'x',
          proveedorId: 'pa',
          modelo: null,
          agente: null,
          respaldos,
        }),
      ),
    ).toMatch(/^ia.(combo_invalido|proveedor_no_existe)$/);
    expect(await gestor.combos()).toEqual([]);
  });

  it('un combo guardado antes de F4 (sin respaldos) se lee con la lista vacía', () => {
    const c = ConfigSchema.parse({
      ia: {
        proveedores: [prov('pa')],
        combos: [{ id: 'viejo', nombre: 'Viejo', proveedorId: 'pa', modelo: null, agente: null }],
      },
    });
    expect(c.ia.combos[0]!.respaldos).toEqual([]);
  });
});
