import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Reproduccion } from '../src/renderer/utilidades/audioVoz';
import {
  ColaLectura,
  esVozNeuronal,
  idVozNeuronal,
  MAX_PRIMER_TROZO,
  MAX_TROZO,
  PREFIJO_NEURONAL,
  trozosNeuronales,
  VOZ_NUBE,
  vozDelSistema,
  type DependenciasCola,
} from '../src/renderer/utilidades/colaLecturaNeuronal';

/** Lectura en voz alta con voz neuronal: trozos, cola con precarga, parar y respaldo. */

describe('voz neuronal elegida', () => {
  it('se reconoce por su prefijo y se extrae el id del catálogo', () => {
    expect(esVozNeuronal(`${PREFIJO_NEURONAL}kokoro-es-dora`)).toBe(true);
    expect(idVozNeuronal(`${PREFIJO_NEURONAL}kokoro-es-dora`)).toBe('kokoro-es-dora');
    expect(esVozNeuronal('Microsoft Helena')).toBe(false);
    expect(idVozNeuronal('Microsoft Helena')).toBeNull();
    expect(idVozNeuronal(PREFIJO_NEURONAL)).toBeNull();
    expect(idVozNeuronal(null)).toBeNull();
  });

  it('la voz de un proveedor no es neuronal ni del sistema', () => {
    expect(esVozNeuronal(VOZ_NUBE)).toBe(false);
    expect(idVozNeuronal(VOZ_NUBE)).toBeNull();
    expect(vozDelSistema(VOZ_NUBE)).toBeNull();
    expect(vozDelSistema(`${PREFIJO_NEURONAL}kokoro-es-dora`)).toBeNull();
    expect(vozDelSistema('Microsoft Helena')).toBe('Microsoft Helena');
    expect(vozDelSistema(null)).toBeNull();
  });
});

describe('trozosNeuronales', () => {
  it('la primera frase va sola para empezar pronto; el resto se agrupa', () => {
    const t = trozosNeuronales('Hola. Esto es una prueba. Otra frase más. Y una última.');
    expect(t[0]).toBe('Hola.');
    expect(t).toEqual(['Hola.', 'Esto es una prueba. Otra frase más. Y una última.']);
  });

  it('ningún trozo pasa del tope y no se pierde texto', () => {
    const frase = 'Una frase de largo medio que se repite varias veces para llenar. ';
    const texto = frase.repeat(30).trim();
    const t = trozosNeuronales(texto);
    expect(t[0]!.length).toBeLessThanOrEqual(MAX_PRIMER_TROZO);
    for (const x of t) expect(x.length).toBeLessThanOrEqual(MAX_TROZO);
    expect(t.length).toBeGreaterThan(2);
    expect(t.join(' ').replace(/\s+/g, ' ')).toBe(texto.replace(/\s+/g, ' '));
  });

  it('una frase larguísima sin puntos se parte por comas o espacios', () => {
    const texto = `${'palabra, '.repeat(120)}fin.`;
    const t = trozosNeuronales(texto);
    expect(t[0]!.length).toBeLessThanOrEqual(MAX_PRIMER_TROZO);
    for (const x of t) expect(x.length).toBeLessThanOrEqual(MAX_TROZO);
  });

  it('texto vacío: sin trozos', () => {
    expect(trozosNeuronales('')).toEqual([]);
    expect(trozosNeuronales('   ')).toEqual([]);
  });
});

/** Una reproducción falsa que termina cuando el test lo decide. */
function repFalsa(): Reproduccion & {
  acabar: () => void;
  detenida: boolean;
  pausada: boolean;
} {
  let resolver: () => void = () => undefined;
  const terminado = new Promise<void>((r) => (resolver = r));
  const r = {
    detenida: false,
    pausada: false,
    terminado,
    detener() {
      r.detenida = true;
      resolver();
    },
    pausar() {
      r.pausada = true;
    },
    reanudar() {
      r.pausada = false;
    },
    acabar: () => resolver(),
  };
  return r;
}

const wav = (n: number): Uint8Array => new Uint8Array([n]);
const dejar = async (): Promise<void> => {
  for (let i = 0; i < 10; i++) await Promise.resolve();
};

describe('ColaLectura', () => {
  let sintetizados: string[];
  let pendientes: { texto: string; ok: (w: Uint8Array) => void; ko: (e: Error) => void }[];
  let reproducciones: ReturnType<typeof repFalsa>[];
  let cancelaciones: number;
  let deps: DependenciasCola;

  beforeEach(() => {
    sintetizados = [];
    pendientes = [];
    reproducciones = [];
    cancelaciones = 0;
    deps = {
      sintetizar: (texto) =>
        new Promise<Uint8Array>((ok, ko) => {
          sintetizados.push(texto);
          pendientes.push({ texto, ok, ko });
        }),
      reproducir: async () => {
        const r = repFalsa();
        reproducciones.push(r);
        return r;
      },
      cancelarSintesis: () => void cancelaciones++,
    };
  });

  const avisos = (): {
    fin: number;
    fallos: string[][];
    a: Parameters<ColaLectura['empezar']>[2];
  } => {
    const x = {
      fin: 0,
      fallos: [] as string[][],
      a: {
        alTerminar: () => void x.fin++,
        alFallar: (r: string[]) => void x.fallos.push(r),
      },
    };
    return x;
  };

  it('sintetiza el primer trozo ya y el siguiente MIENTRAS suena el primero (precarga de uno)', async () => {
    const cola = new ColaLectura();
    const av = avisos();
    cola.empezar(['uno', 'dos', 'tres'], deps, av.a);
    expect(sintetizados).toEqual(['uno']);
    pendientes[0]!.ok(wav(1));
    await dejar();
    // Suena «uno» y a la vez se pide «dos»; «tres» espera a que «dos» empiece.
    expect(reproducciones).toHaveLength(1);
    expect(sintetizados).toEqual(['uno', 'dos']);
    reproducciones[0]!.acabar();
    pendientes[1]!.ok(wav(2));
    await dejar();
    expect(reproducciones).toHaveLength(2);
    expect(sintetizados).toEqual(['uno', 'dos', 'tres']);
    reproducciones[1]!.acabar();
    pendientes[2]!.ok(wav(3));
    await dejar();
    reproducciones[2]!.acabar();
    await dejar();
    expect(av.fin).toBe(1);
    expect(av.fallos).toEqual([]);
    expect(cola.activa).toBe(false);
  });

  it('nunca hay dos síntesis a la vez (el programa solo admite una)', async () => {
    const cola = new ColaLectura();
    let enCurso = 0;
    let maximo = 0;
    const d: DependenciasCola = {
      ...deps,
      sintetizar: async (t) => {
        enCurso++;
        maximo = Math.max(maximo, enCurso);
        await Promise.resolve();
        enCurso--;
        return wav(t.length);
      },
      reproducir: async () => {
        const r = repFalsa();
        queueMicrotask(() => r.acabar());
        return r;
      },
    };
    const av = avisos();
    cola.empezar(['a', 'b', 'c', 'd'], d, av.a);
    await dejar();
    await dejar();
    expect(av.fin).toBe(1);
    expect(maximo).toBe(1);
  });

  it('parar corta lo que suena, cancela la síntesis y no avisa de fin', async () => {
    const cola = new ColaLectura();
    const av = avisos();
    cola.empezar(['uno', 'dos'], deps, av.a);
    pendientes[0]!.ok(wav(1));
    await dejar();
    cola.parar(deps);
    expect(reproducciones[0]!.detenida).toBe(true);
    expect(cancelaciones).toBe(1);
    // Aunque «dos» termine de sintetizarse después, ya no suena.
    pendientes[1]!.ok(wav(2));
    await dejar();
    expect(reproducciones).toHaveLength(1);
    expect(av.fin).toBe(0);
    expect(av.fallos).toEqual([]);
    expect(cola.activa).toBe(false);
  });

  it('parar sin lectura en curso no cancela nada', () => {
    const cola = new ColaLectura();
    cola.parar(deps);
    expect(cancelaciones).toBe(0);
  });

  it('empezar otra lectura corta la anterior y cancela su síntesis', async () => {
    const cola = new ColaLectura();
    const av1 = avisos();
    cola.empezar(['uno', 'dos'], deps, av1.a);
    pendientes[0]!.ok(wav(1));
    await dejar();
    const av2 = avisos();
    cola.empezar(['otro'], deps, av2.a);
    expect(reproducciones[0]!.detenida).toBe(true);
    expect(cancelaciones).toBe(1);
    pendientes[2]!.ok(wav(9));
    await dejar();
    reproducciones[1]!.acabar();
    await dejar();
    expect(av2.fin).toBe(1);
    expect(av1.fin).toBe(0);
  });

  it('si falla una síntesis, avisa con lo que falta (desde el trozo que falló) y no sigue', async () => {
    const cola = new ColaLectura();
    const av = avisos();
    cola.empezar(['uno', 'dos', 'tres'], deps, av.a);
    pendientes[0]!.ok(wav(1));
    await dejar();
    reproducciones[0]!.acabar();
    pendientes[1]!.ko(new Error('voz_ocupada'));
    await dejar();
    expect(av.fallos).toEqual([['dos', 'tres']]);
    expect(av.fin).toBe(0);
    expect(cola.activa).toBe(false);
  });

  it('si falla ya la primera, todo el texto pasa al respaldo', async () => {
    const cola = new ColaLectura();
    const av = avisos();
    cola.empezar(['uno', 'dos'], deps, av.a);
    pendientes[0]!.ko(new Error('voz_no_instalada'));
    await dejar();
    expect(av.fallos).toEqual([['uno', 'dos']]);
  });

  it('si no se puede reproducir (sin audio), también pasa al respaldo', async () => {
    const cola = new ColaLectura();
    const av = avisos();
    const d: DependenciasCola = {
      ...deps,
      reproducir: () => Promise.reject(new Error('sin audio')),
    };
    cola.empezar(['uno', 'dos'], d, av.a);
    pendientes[0]!.ok(wav(1));
    await dejar();
    expect(av.fallos).toEqual([['uno', 'dos']]);
  });

  it('pausar y reanudar actúan sobre lo que suena; una pausa en el hueco entre trozos se respeta', async () => {
    const cola = new ColaLectura();
    const av = avisos();
    cola.empezar(['uno', 'dos'], deps, av.a);
    pendientes[0]!.ok(wav(1));
    await dejar();
    cola.pausar();
    expect(reproducciones[0]!.pausada).toBe(true);
    cola.reanudar();
    expect(reproducciones[0]!.pausada).toBe(false);
    cola.pausar();
    reproducciones[0]!.acabar();
    pendientes[1]!.ok(wav(2));
    await dejar();
    expect(reproducciones[1]!.pausada).toBe(true);
  });
});

/** El composable: voz neuronal elegida → cola; si falla, voz del sistema. */
describe('useLectura con voz neuronal', () => {
  const hablados: string[] = [];
  let sintetizar: ReturnType<typeof vi.fn>;
  let cancelar: ReturnType<typeof vi.fn>;
  let sintetizarNube: ReturnType<typeof vi.fn>;
  let cancelarNube: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    hablados.length = 0;
    vi.resetModules();
    sintetizar = vi.fn();
    cancelar = vi.fn();
    sintetizarNube = vi.fn();
    cancelarNube = vi.fn(async () => undefined);
    vi.doMock('../src/renderer/api', () => ({
      api: () => ({
        lecturaNube: { sintetizar: sintetizarNube, cancelar: cancelarNube },
        herramientas: {
          vozSintetizar: sintetizar,
          vozCancelar: cancelar,
          vozEstado: async () => ({
            motor: { instalado: true },
            voces: [
              { id: 'kokoro-es-dora', instalado: true, nivel: 'natural' },
              { id: 'es_ES-davefx-medium', instalado: false, nivel: 'media' },
            ],
          }),
        },
      }),
    }));
    vi.doMock('../src/renderer/utilidades/audioVoz', () => ({
      reproducirWav: async () => {
        const r = repFalsa();
        queueMicrotask(() => r.acabar());
        return r;
      },
    }));
    class Enunciado {
      lang = '';
      voice: unknown = null;
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(public text: string) {}
    }
    vi.stubGlobal('SpeechSynthesisUtterance', Enunciado);
    vi.stubGlobal('speechSynthesis', {
      getVoices: () => [],
      addEventListener: () => undefined,
      cancel: () => undefined,
      pause: () => undefined,
      resume: () => undefined,
      speak: (u: { text: string }) => void hablados.push(u.text),
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.doUnmock('../src/renderer/api');
    vi.doUnmock('../src/renderer/utilidades/audioVoz');
  });

  const opciones = (voz: string | null) => ({
    idioma: 'es',
    voz,
    etiquetaCodigo: 'bloque de código',
  });

  it('con una voz neuronal elegida sintetiza frase a frase y no usa speechSynthesis', async () => {
    sintetizar.mockImplementation(async () => ({ wav: new Uint8Array([1]) }));
    const { useLectura } = await import('../src/renderer/composables/useLectura');
    const l = useLectura();
    expect(
      l.leer('m1', 'Hola. Segunda frase. Tercera frase.', opciones('neuronal:kokoro-es-dora')),
    ).toBe(true);
    expect(l.estado.leyendo).toBe('m1');
    await vi.waitFor(() => expect(l.estado.leyendo).toBeNull());
    expect(sintetizar.mock.calls.map((c) => c[0])).toEqual([
      'Hola.',
      'Segunda frase. Tercera frase.',
    ]);
    expect(sintetizar.mock.calls.every((c) => c[1] === 'kokoro-es-dora' && c[2] === 1)).toBe(true);
    expect(hablados).toEqual([]);
  });

  it('si la voz neuronal ya no está instalada (la síntesis falla), lee con la voz del sistema', async () => {
    sintetizar.mockRejectedValue(new Error('herramientas.voz_no_instalada'));
    const { useLectura } = await import('../src/renderer/composables/useLectura');
    const l = useLectura();
    l.leer('m1', 'Hola. Segunda frase.', opciones('neuronal:kokoro-es-dora'));
    await vi.waitFor(() => expect(hablados.length).toBeGreaterThan(0));
    expect(hablados.join(' ')).toContain('Hola.');
    expect(hablados.join(' ')).toContain('Segunda frase.');
    expect(l.estado.conNeuronal).toBe(false);
  });

  it('sin voz neuronal elegida usa speechSynthesis como siempre', async () => {
    const { useLectura } = await import('../src/renderer/composables/useLectura');
    const l = useLectura();
    l.leer('m1', 'Hola mundo.', opciones(null));
    expect(hablados).toEqual(['Hola mundo.']);
    expect(sintetizar).not.toHaveBeenCalled();
  });

  it('parar corta la lectura neuronal y cancela la síntesis en curso', async () => {
    sintetizar.mockImplementation(() => new Promise(() => undefined));
    const { useLectura } = await import('../src/renderer/composables/useLectura');
    const l = useLectura();
    l.leer('m1', 'Hola. Otra.', opciones('neuronal:kokoro-es-dora'));
    l.parar();
    expect(l.estado.leyendo).toBeNull();
    expect(cancelar).toHaveBeenCalled();
  });

  it('con la voz de un proveedor, el texto va trozo a trozo al proceso principal (sin la clave)', async () => {
    sintetizarNube.mockImplementation(async () => ({ wav: new Uint8Array([1]) }));
    const { useLectura } = await import('../src/renderer/composables/useLectura');
    const l = useLectura();
    expect(l.leer('lobo-1', 'Hola. Segunda frase.', opciones(VOZ_NUBE))).toBe(true);
    await vi.waitFor(() => expect(l.estado.leyendo).toBeNull());
    expect(sintetizarNube.mock.calls.map((c) => c[0])).toEqual([
      { texto: 'Hola.', origen: 'zenpas' },
      { texto: 'Segunda frase.', origen: 'zenpas' },
    ]);
    expect(sintetizar).not.toHaveBeenCalled();
    expect(hablados).toEqual([]);
    l.leer('prueba-voz', 'Prueba.', opciones(VOZ_NUBE));
    await vi.waitFor(() => expect(sintetizarNube).toHaveBeenCalledTimes(3));
    expect(sintetizarNube.mock.calls[2]![0]).toEqual({ texto: 'Prueba.', origen: 'prueba' });
  });

  it('si el proveedor falla (sin aviso aceptado, sin red), lee con la voz del sistema', async () => {
    sintetizarNube.mockRejectedValue(new Error('voz.lectura_nube_sin_aceptar'));
    const { useLectura } = await import('../src/renderer/composables/useLectura');
    const l = useLectura();
    l.leer('m1', 'Hola. Segunda frase.', opciones(VOZ_NUBE));
    await vi.waitFor(() => expect(hablados.length).toBeGreaterThan(0));
    expect(hablados.join(' ')).toContain('Segunda frase.');
  });

  it('con la voz de un proveedor manda los marcadores hablados (rutas y claves) del idioma', async () => {
    sintetizarNube.mockImplementation(async () => ({ wav: new Uint8Array([1]) }));
    const { useLectura } = await import('../src/renderer/composables/useLectura');
    const l = useLectura();
    const marcadores = { ruta: 'una ruta', clave: 'una clave' };
    l.leer('chat-1', 'Hola.', { ...opciones(VOZ_NUBE), marcadores });
    await vi.waitFor(() => expect(l.estado.leyendo).toBeNull());
    expect(sintetizarNube.mock.calls[0]![0]).toEqual({
      texto: 'Hola.',
      origen: 'chat',
      marcadores,
    });
  });

  it('una respuesta que pudo salir de documentos sin confirmar se lee con la voz local', async () => {
    const { useLectura } = await import('../src/renderer/composables/useLectura');
    const l = useLectura();
    expect(l.leer('chat-1', 'Del documento.', { ...opciones(VOZ_NUBE), sinNube: true })).toBe(true);
    expect(sintetizarNube).not.toHaveBeenCalled();
    expect(hablados).toEqual(['Del documento.']);
  });

  it('parar corta la lectura con la voz del proveedor y cancela su petición', async () => {
    sintetizarNube.mockImplementation(() => new Promise(() => undefined));
    const { useLectura } = await import('../src/renderer/composables/useLectura');
    const l = useLectura();
    l.leer('m1', 'Hola. Otra.', opciones(VOZ_NUBE));
    l.parar();
    expect(l.estado.leyendo).toBeNull();
    expect(cancelarNube).toHaveBeenCalled();
  });

  it('cargarNeuronales lista solo las voces instaladas y vacía si falta el programa', async () => {
    const { useLectura } = await import('../src/renderer/composables/useLectura');
    const l = useLectura();
    await l.cargarNeuronales();
    expect(l.estado.neuronales.map((v) => v.id)).toEqual(['kokoro-es-dora']);
  });
});
