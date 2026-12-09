import { describe, expect, it, vi } from 'vitest';
import {
  crearDetectorVoz,
  nivelRms,
  OPCIONES_DETECTOR_VOZ,
} from '../src/renderer/utilidades/detectorVoz';
import { FrasesFlujo, prefijoCompleto } from '../src/renderer/utilidades/frasesFlujo';
import {
  HablanteNeuronal,
  HablanteSistema,
  HablanteSoloTexto,
  type Hablante,
} from '../src/renderer/utilidades/hablanteVoz';
import type { Reproduccion } from '../src/renderer/utilidades/audioVoz';

/** Avanza un detector con un nivel constante durante `ms`, en pasos de 50 ms. */
function durante(
  d: ReturnType<typeof crearDetectorVoz>,
  desde: number,
  ms: number,
  nivel: number,
  eco = false,
): { t: number; eventos: string[] } {
  const eventos: string[] = [];
  let t = desde;
  for (; t < desde + ms; t += 50) {
    const e = d.paso(nivel, t, eco);
    if (e) eventos.push(e);
  }
  return { t, eventos };
}

describe('Detector de voz por nivel (Q11)', () => {
  it('nivel RMS: silencio 0, onda llena ≈ 0,707, vacío 0', () => {
    expect(nivelRms(new Float32Array(64))).toBe(0);
    const seno = Float32Array.from({ length: 1000 }, (_, i) => Math.sin((i / 1000) * Math.PI * 20));
    expect(nivelRms(seno)).toBeCloseTo(Math.SQRT1_2, 2);
    expect(nivelRms([])).toBe(0);
  });

  it('valores por omisión sensatos: 60 s de tope, ~1,2 s de silencio y umbral de eco más alto', () => {
    expect(OPCIONES_DETECTOR_VOZ.maxEnunciadoMs).toBe(60_000);
    expect(OPCIONES_DETECTOR_VOZ.silencioFinMs).toBeGreaterThanOrEqual(800);
    expect(OPCIONES_DETECTOR_VOZ.silencioFinMs).toBeLessThanOrEqual(2000);
    expect(OPCIONES_DETECTOR_VOZ.umbralEco).toBeGreaterThan(OPCIONES_DETECTOR_VOZ.umbralVoz);
  });

  it('voz → silencio: avisa «voz» y luego «fin» tras el silencio', () => {
    const d = crearDetectorVoz();
    d.reiniciar(0);
    const a = durante(d, 0, 500, 0.001);
    expect(a.eventos).toEqual([]);
    const b = durante(d, a.t, 1500, 0.1);
    expect(b.eventos).toEqual(['voz']);
    expect(d.hablando).toBe(true);
    const c = durante(d, b.t, 1500, 0.001);
    expect(c.eventos).toEqual(['fin']);
    // Una vez terminado no avisa más hasta reiniciar.
    expect(durante(d, c.t, 2000, 0.2).eventos).toEqual([]);
  });

  it('un golpe corto no cuenta como voz; una pausa corta no cierra el enunciado', () => {
    const d = crearDetectorVoz();
    d.reiniciar(0);
    expect(durante(d, 0, 100, 0.3).eventos).toEqual([]);
    expect(durante(d, 100, 300, 0.001).eventos).toEqual([]);
    const v = durante(d, 400, 400, 0.1);
    expect(v.eventos).toEqual(['voz']);
    expect(durante(d, v.t, 600, 0.001).eventos).toEqual([]);
    expect(durante(d, v.t + 600, 500, 0.1).eventos).toEqual([]);
  });

  it('el tope de un enunciado lo corta aunque siga hablando', () => {
    const d = crearDetectorVoz({ maxEnunciadoMs: 2000 });
    d.reiniciar(0);
    expect(durante(d, 0, 5000, 0.1).eventos).toEqual(['voz', 'tope']);
  });

  it('sin voz durante un buen rato: «sin-voz»', () => {
    const d = crearDetectorVoz({ sinVozMs: 3000 });
    d.reiniciar(0);
    expect(durante(d, 0, 4000, 0.001).eventos).toEqual(['sin-voz']);
  });

  it('mientras suena el asistente (eco), un nivel medio no interrumpe; uno claro y sostenido sí', () => {
    const d = crearDetectorVoz();
    d.reiniciar(0);
    expect(durante(d, 0, 2000, 0.05, true).eventos).toEqual([]);
    expect(durante(d, 2000, 300, 0.2, true).eventos).toEqual([]);
    expect(durante(d, 2300, 200, 0.2, true).eventos).toEqual(['voz']);
  });

  it('el umbral sube con el ruido de fondo (un ventilador no es voz)', () => {
    const d = crearDetectorVoz({ sinVozMs: 60_000 });
    d.reiniciar(0);
    durante(d, 0, 5000, 0.012);
    expect(d.umbral()).toBeGreaterThan(0.03);
    expect(durante(d, 5000, 1000, 0.025).eventos).toEqual([]);
  });

  it('niveles raros (NaN, negativos, > 1) no rompen nada', () => {
    const d = crearDetectorVoz();
    d.reiniciar(0);
    for (const n of [Number.NaN, -1, Number.POSITIVE_INFINITY, 5])
      expect(() => d.paso(n, 10)).not.toThrow();
  });
});

describe('Frases mientras llega la respuesta (Q11)', () => {
  it('entrega solo frases completas y nuevas, y lo último al cerrar', () => {
    const f = new FrasesFlujo('bloque de código');
    expect(f.agregar('Hola')).toEqual([]);
    expect(f.agregar('Hola, ¿qué tal? Bien')).toEqual(['Hola, ¿qué tal?']);
    expect(f.agregar('Hola, ¿qué tal? Bien, gracias. Y')).toEqual(['Bien, gracias.']);
    expect(f.cerrar('Hola, ¿qué tal? Bien, gracias. Y usted')).toEqual(['Y usted.']);
    expect(f.cerrar('Hola, ¿qué tal? Bien, gracias. Y usted')).toEqual([]);
  });

  it('no lee un bloque de código a medias; al cerrarse dice su etiqueta', () => {
    const f = new FrasesFlujo('bloque de código');
    expect(f.agregar('Mire esto:\n```js\nconst a = 1;\n')).toEqual(['Mire esto:']);
    expect(f.agregar('Mire esto:\n```js\nconst a = 1;\n```\nListo. ')).toEqual([
      'bloque de código.',
      'Listo.',
    ]);
  });

  it('quita el razonamiento <think> (cerrado o aún abierto) y el Markdown', () => {
    const f = new FrasesFlujo('código');
    expect(f.agregar('<think>pienso. mucho. ')).toEqual([]);
    expect(f.agregar('<think>pienso.</think>**Claro.** Va ')).toEqual(['Claro.']);
    expect(f.cerrar('<think>pienso.</think>**Claro.** Va [enlace](https://x.y)')).toEqual([
      'Va enlace.',
    ]);
  });

  it('el prefijo completo acaba en un final de frase seguido de espacio o en un salto', () => {
    expect(prefijoCompleto('Vale 3.5 es')).toBe('');
    expect(prefijoCompleto('Uno. Dos')).toBe('Uno.');
    expect(prefijoCompleto('- uno\n- dos')).toBe('- uno\n');
  });
});

/** Una reproducción falsa que termina cuando la prueba quiere. */
function reproduccionFalsa(): Reproduccion & { acabar(): void; detenida: boolean } {
  let fin: () => void = () => undefined;
  const r = {
    detenida: false,
    terminado: new Promise<void>((res) => (fin = res)),
    acabar: () => fin(),
    detener: () => {
      r.detenida = true;
      fin();
    },
  };
  return r;
}
const esperar = () => new Promise((r) => setTimeout(r, 0));

describe('Voces del modo Hablar (Q11)', () => {
  it('neuronal: dice en orden, adelanta la síntesis de la siguiente y avisa al empezar a sonar', async () => {
    const sintetizadas: string[] = [];
    const reps: ReturnType<typeof reproduccionFalsa>[] = [];
    const h = new HablanteNeuronal({
      sintetizar: async (t) => {
        sintetizadas.push(t);
        return new Uint8Array([t.length]);
      },
      reproducir: async () => {
        const r = reproduccionFalsa();
        reps.push(r);
        return r;
      },
      cancelarSintesis: vi.fn(),
    });
    const alSonar = vi.fn();
    h.alSonar = alSonar;
    h.decir('Uno.');
    await esperar();
    expect(alSonar).toHaveBeenCalledTimes(1);
    expect(h.sonando).toBe(true);
    h.decir('Dos.');
    await esperar();
    expect(sintetizadas).toEqual(['Uno.', 'Dos.']);
    let terminado = false;
    void h.terminar().then(() => (terminado = true));
    reps[0]!.acabar();
    await esperar();
    await esperar();
    expect(reps).toHaveLength(2);
    expect(terminado).toBe(false);
    reps[1]!.acabar();
    await esperar();
    await esperar();
    expect(terminado).toBe(true);
    expect(alSonar).toHaveBeenCalledTimes(1);
  });

  it('neuronal: parar corta lo que suena, cancela la síntesis y cumple terminar', async () => {
    const reps: ReturnType<typeof reproduccionFalsa>[] = [];
    const cancelar = vi.fn();
    const h = new HablanteNeuronal({
      sintetizar: async () => new Uint8Array([1]),
      reproducir: async () => {
        const r = reproduccionFalsa();
        reps.push(r);
        return r;
      },
      cancelarSintesis: cancelar,
    });
    h.decir('Uno.');
    h.decir('Dos.');
    await esperar();
    const fin = h.terminar();
    h.parar();
    await fin;
    expect(reps[0]!.detenida).toBe(true);
    expect(cancelar).toHaveBeenCalled();
    expect(h.sonando).toBe(false);
  });

  it('neuronal: si la síntesis falla, el resto pasa al respaldo (voz del sistema o solo texto)', async () => {
    const dichas: string[] = [];
    const respaldo: Hablante = {
      sonando: false,
      decir: (f) => void dichas.push(f),
      terminar: () => Promise.resolve(),
      parar: () => undefined,
    };
    const h = new HablanteNeuronal({
      sintetizar: async () => {
        throw new Error('sin voz');
      },
      reproducir: async () => reproduccionFalsa(),
      cancelarSintesis: () => undefined,
      respaldo: () => respaldo,
    });
    h.decir('Uno.');
    await esperar();
    h.decir('Dos.');
    await h.terminar();
    expect(dichas).toEqual(['Uno.', 'Dos.']);
  });

  it('del sistema: un enunciado por frase y termina al acabar el último', async () => {
    const enunciados: { texto: string; onstart?: () => void; onend?: () => void }[] = [];
    const sintesis = {
      speaking: true,
      speak: (u: SpeechSynthesisUtterance) => void enunciados.push(u as never),
      cancel: vi.fn(),
    };
    const h = new HablanteSistema({
      sintesis,
      crearEnunciado: (texto) => ({ texto }) as unknown as SpeechSynthesisUtterance,
    });
    const alSonar = vi.fn();
    h.alSonar = alSonar;
    h.decir('Hola.');
    h.decir('Adiós.');
    enunciados[0]!.onstart!();
    expect(alSonar).toHaveBeenCalledTimes(1);
    let listo = false;
    void h.terminar().then(() => (listo = true));
    enunciados[0]!.onend!();
    await esperar();
    expect(listo).toBe(false);
    enunciados[1]!.onend!();
    await esperar();
    expect(listo).toBe(true);
    h.parar();
    expect(sintesis.cancel).toHaveBeenCalled();
  });

  it('solo texto: no suena y termina enseguida', async () => {
    const h = new HablanteSoloTexto();
    h.decir('x');
    expect(h.sonando).toBe(false);
    await expect(h.terminar()).resolves.toBeUndefined();
  });
});
