import { describe, expect, it, vi } from 'vitest';
import { GestorIa } from '../src/ia/gestorIa';
import { ComboIaSchema } from '../src/ia/proveedores';
import { SaludIa, ordenarCadena } from '../src/ia/saludIa';
import { ConfigSchema, type Config } from '../src/tipos';

const prov = (id: string) => ({
  id,
  tipo: 'openai',
  nombre: `Prov ${id.toUpperCase()}`,
  urlBase: `https://${id}.proveedor.test/v1`,
  modelo: `modelo-${id}`,
});
const CLAVES = {
  pa: 'sk-falso-aaaa-0000000000abcd',
  pb: 'sk-falso-bbbb-0000000000abcd',
  pc: 'sk-falso-cccc-0000000000abcd',
};

function salud(muestras: Record<string, [boolean, number][]>): SaludIa {
  const s = new SaludIa();
  for (const [id, lista] of Object.entries(muestras)) {
    lista.forEach(([ok, ms], i) => s.registrar(id, { ok, latenciaMs: ms, en: i }));
  }
  return s;
}

describe('salud de los proveedores (G2j)', () => {
  it('sin datos, sano, lento y fallando', () => {
    const s = salud({
      sano: [
        [true, 300],
        [true, 500],
      ],
      lento: [
        [true, 6000],
        [true, 5000],
      ],
      malo: [
        [true, 200],
        [false, 20000],
        [false, 20000],
      ],
    });
    expect(s.estado('nuevo').estado).toBe('sin-datos');
    expect(s.estado('sano')).toMatchObject({ estado: 'sano', latenciaMs: 400, muestras: 2 });
    expect(s.estado('lento').estado).toBe('lento');
    expect(s.estado('malo')).toMatchObject({
      estado: 'fallando',
      fallosSeguidos: 2,
      latenciaMs: 200,
    });
  });
  it('un solo fallo tras aciertos no lo marca como fallando; recuerda solo las últimas 10', () => {
    const s = salud({
      a: [
        [true, 100],
        [false, 100],
      ],
    });
    expect(s.estado('a').estado).toBe('sano');
    for (let i = 0; i < 30; i++) s.registrar('a', { ok: true, latenciaMs: 10, en: 100 + i });
    expect(s.estado('a').muestras).toBe(10);
  });
});

describe('orden de la cadena según la estrategia (G2j)', () => {
  const cadena = ['pa', 'pb', 'pc'];
  it('prioridad: el orden de siempre', () => {
    expect(ordenarCadena('prioridad', cadena, (id) => salud({}).estado(id), 7)).toEqual(cadena);
  });
  it('rápida: por latencia medida; sin medir después; los que fallan, al final', () => {
    const s = salud({ pa: [[true, 900]], pb: [[true, 200]] });
    expect(ordenarCadena('rapida', cadena, (id) => s.estado(id), 0)).toEqual(['pb', 'pa', 'pc']);
    const s2 = salud({
      pa: [[true, 900]],
      pb: [
        [false, 1],
        [false, 1],
      ],
      pc: [[true, 100]],
    });
    expect(ordenarCadena('rapida', cadena, (id) => s2.estado(id), 0)).toEqual(['pc', 'pa', 'pb']);
  });
  it('rápida sin ninguna medida deja el orden configurado', () => {
    expect(ordenarCadena('rapida', cadena, (id) => salud({}).estado(id), 0)).toEqual(cadena);
  });
  it('rotación: cada vuelta empieza por uno distinto y da la vuelta', () => {
    const e = (v: number) => ordenarCadena('rotacion', cadena, (id) => salud({}).estado(id), v);
    expect(e(0)).toEqual(['pa', 'pb', 'pc']);
    expect(e(1)).toEqual(['pb', 'pc', 'pa']);
    expect(e(2)).toEqual(['pc', 'pa', 'pb']);
    expect(e(3)).toEqual(['pa', 'pb', 'pc']);
  });
});

describe('el esquema del combo guarda la estrategia y los tiempos (G2j)', () => {
  const base = {
    id: 'c1',
    nombre: 'C',
    proveedorId: 'pa',
    modelo: null,
    agente: null,
    respaldos: ['pb'],
  };
  it('por omisión: prioridad, 20 s por proveedor y 45 s en total', () => {
    expect(ComboIaSchema.parse(base)).toMatchObject({
      estrategia: 'prioridad',
      plazoSeg: 20,
      topeSeg: 45,
    });
  });
  it('acota los tiempos y rechaza estrategias desconocidas', () => {
    expect(ComboIaSchema.safeParse({ ...base, plazoSeg: 2 }).success).toBe(false);
    expect(ComboIaSchema.safeParse({ ...base, plazoSeg: 61 }).success).toBe(false);
    expect(ComboIaSchema.safeParse({ ...base, topeSeg: 400 }).success).toBe(false);
    expect(ComboIaSchema.safeParse({ ...base, estrategia: 'aleatoria' }).success).toBe(false);
    expect(
      ComboIaSchema.safeParse({ ...base, estrategia: 'rapida', plazoSeg: 5, topeSeg: 30 }).success,
    ).toBe(true);
  });
});

function montar(guion: Record<string, 'ok' | 'colgado'>, salud?: SaludIa) {
  const llamadas: string[] = [];
  let reloj = 0;
  const fetchFalso = vi.fn(async (url: string, init: RequestInit) => {
    const id = new URL(url).hostname.split('.')[0]!;
    llamadas.push(id);
    reloj += 100;
    if (guion[id] === 'ok') {
      return new Response(
        JSON.stringify({ choices: [{ message: { content: `hola de ${id}` } }] }),
        { status: 200 },
      );
    }
    return new Promise<Response>((_res, rej) => {
      init.signal?.addEventListener('abort', () => rej(new DOMException('abortado', 'AbortError')));
    });
  });
  let config: Config = ConfigSchema.parse({
    ia: { proveedores: [prov('pa'), prov('pb'), prov('pc')] },
  });
  const gestor = new GestorIa({
    leerConfig: async () => config,
    modificarConfig: async (fn) => {
      const c = structuredClone(config);
      fn(c);
      config = ConfigSchema.parse(c);
    },
    versionado: async () => false,
    carpetaRespaldos: () => 'no-se-usa',
    fetch: fetchFalso as never,
    ahora: () => reloj,
    plazoMs: 30,
    ...(salud ? { salud } : {}),
  });
  return { gestor, llamadas };
}

async function crear(
  gestor: GestorIa,
  estrategia: 'prioridad' | 'rapida' | 'rotacion',
): Promise<string> {
  const l = await gestor.guardarCombo({
    nombre: 'Cadena',
    proveedorId: 'pa',
    modelo: null,
    agente: null,
    respaldos: ['pb', 'pc'],
    estrategia,
  });
  return l[l.length - 1]!.id;
}

describe('probarCombo con estrategias (G2j)', () => {
  it('rápida: prueba primero al más rápido medido', async () => {
    const s = salud({ pa: [[true, 900]], pb: [[true, 100]], pc: [[true, 500]] });
    const { gestor, llamadas } = montar({ pa: 'ok', pb: 'ok', pc: 'ok' }, s);
    const id = await crear(gestor, 'rapida');
    const r = await gestor.probarCombo(id, CLAVES, { confirmado: true });
    expect(llamadas).toEqual(['pb']);
    expect(r.proveedorId).toBe('pb');
    expect(r.huboRespaldo).toBe(false);
  });
  it('respaldo por cuelgue: el que no responde en el plazo cede al siguiente', async () => {
    const { gestor, llamadas } = montar({ pa: 'colgado', pb: 'ok', pc: 'ok' });
    const id = await crear(gestor, 'prioridad');
    const r = await gestor.probarCombo(id, CLAVES, { confirmado: true });
    expect(llamadas).toEqual(['pa', 'pb']);
    expect(r.intentos[0]!.resultado).toBe('plazo');
    expect(r.proveedorId).toBe('pb');
    expect(r.huboRespaldo).toBe(true);
  });
  it('rotación: cada prueba empieza por un proveedor distinto', async () => {
    const { gestor, llamadas } = montar({ pa: 'ok', pb: 'ok', pc: 'ok' });
    const id = await crear(gestor, 'rotacion');
    for (let i = 0; i < 4; i++) await gestor.probarCombo(id, CLAVES, { confirmado: true });
    expect(llamadas).toEqual(['pa', 'pb', 'pc', 'pa']);
  });
  it('lo medido queda en la salud del proveedor y un fallo cuenta', async () => {
    const s = new SaludIa();
    const { gestor } = montar({ pa: 'colgado', pb: 'ok', pc: 'ok' }, s);
    const id = await crear(gestor, 'prioridad');
    await gestor.probarCombo(id, CLAVES, { confirmado: true });
    expect(s.estado('pb').estado).toBe('sano');
    expect(s.estado('pa').fallosSeguidos).toBe(1);
    const todos = await gestor.salud();
    expect(todos.map((x) => x.proveedorId)).toEqual(['pa', 'pb', 'pc']);
  });
});

describe('cadena de un combo para un uso real (Chat, G3c)', () => {
  it('rotación: cada pedido empieza por uno distinto; la prueba de combo comparte la vuelta', async () => {
    const { gestor } = montar({ pa: 'ok', pb: 'ok', pc: 'ok' });
    const id = await crear(gestor, 'rotacion');
    const orden = async (): Promise<string[]> => (await gestor.cadenaDeCombo(id)).ids;
    expect(await orden()).toEqual(['pa', 'pb', 'pc']);
    expect(await orden()).toEqual(['pb', 'pc', 'pa']);
    expect(await orden()).toEqual(['pc', 'pa', 'pb']);
  });

  it('rápida: lo que se anota con registrarMuestra cambia el orden', async () => {
    const { gestor } = montar({ pa: 'ok', pb: 'ok', pc: 'ok' });
    const id = await crear(gestor, 'rapida');
    gestor.registrarMuestra('pa', true, 900);
    gestor.registrarMuestra('pc', true, 100);
    gestor.registrarMuestra('pb', false, 50);
    gestor.registrarMuestra('pb', false, 50);
    expect((await gestor.cadenaDeCombo(id)).ids).toEqual(['pc', 'pa', 'pb']);
  });

  it('un combo que no existe es ia.combo_no_existe', async () => {
    const { gestor } = montar({});
    await expect(gestor.cadenaDeCombo('no-existe')).rejects.toMatchObject({
      codigo: 'ia.combo_no_existe',
    });
  });
});
