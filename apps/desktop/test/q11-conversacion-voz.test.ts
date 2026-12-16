import { describe, expect, it, vi, type Mock } from 'vitest';
import {
  ConversacionVoz,
  type EstadoHablar,
  type MotivoParada,
  type RespuestaHablar,
} from '../src/renderer/utilidades/conversacionVoz';
import type { Hablante } from '../src/renderer/utilidades/hablanteVoz';

const esperar = async (n = 4) => {
  for (let i = 0; i < n; i++) await new Promise((r) => setTimeout(r, 0));
};

interface MicFalso {
  alNivel: (n: number) => void;
  terminar: Mock<() => Promise<Uint8Array>>;
  cancelar: Mock<() => void>;
  wav: Uint8Array;
}

/** Voz falsa: «suena» al recibir la primera frase y termina cuando la prueba lo dice. */
class HablanteFalso implements Hablante {
  alSonar?: () => void;
  dichas: string[] = [];
  sonando = false;
  parado = false;
  private fin: () => void = () => undefined;
  private readonly prometida = new Promise<void>((r) => (this.fin = r));
  constructor(private readonly auto: boolean) {}
  decir(f: string): void {
    this.dichas.push(f);
    if (!this.sonando) {
      this.sonando = true;
      this.alSonar?.();
    }
  }
  terminar(): Promise<void> {
    if (this.auto) {
      this.sonando = false;
      this.fin();
    }
    return this.prometida;
  }
  acabar(): void {
    this.sonando = false;
    this.fin();
  }
  parar(): void {
    this.parado = true;
    this.sonando = false;
    this.fin();
  }
}

function montar(o: { manosLibres?: boolean; hablanteAuto?: boolean; micFalla?: boolean } = {}) {
  let reloj = 0;
  const mics: MicFalso[] = [];
  const estados: EstadoHablar[] = [];
  const paradas: [MotivoParada, string | undefined][] = [];
  const hablantes: HablanteFalso[] = [];
  let respuesta: (alTexto: (t: string) => void) => Promise<RespuestaHablar> = async (alTexto) => {
    alTexto('Hola. Qué');
    return { tipo: 'ok', texto: 'Hola. Qué tal.' };
  };
  const deps = {
    ahora: () => reloj,
    abrirMicrofono: vi.fn(async (alNivel: (n: number) => void) => {
      if (o.micFalla) throw new Error('sin micrófono');
      const wav = new Uint8Array([mics.length + 1]);
      const m: MicFalso = {
        alNivel,
        wav,
        terminar: vi.fn(async () => wav),
        cancelar: vi.fn(),
      };
      mics.push(m);
      return m;
    }),
    transcribir: vi.fn<(wav: Uint8Array) => Promise<string>>(async () => '¿Qué hora es?'),
    cancelarTranscripcion: vi.fn(),
    responder: vi.fn((_texto: string, alTexto: (t: string) => void) => respuesta(alTexto)),
    detenerRespuesta: vi.fn(),
    crearHablante: () => {
      const h = new HablanteFalso(o.hablanteAuto ?? true);
      hablantes.push(h);
      return h;
    },
  };
  const conv = new ConversacionVoz(
    deps,
    {
      alCambiar: (e) => estados.push(e),
      alDetener: (m, d) => paradas.push([m, d]),
    },
    { manosLibres: o.manosLibres ?? true, etiquetaCodigo: 'código' },
  );
  /** Nivel constante en el micrófono `i` durante `ms` (pasos de 50 ms). */
  const nivel = (i: number, valor: number, ms: number): void => {
    for (let t = 0; t < ms; t += 50) {
      reloj += 50;
      mics[i]!.alNivel(valor);
    }
  };
  /** Una frase dicha al micrófono `i`: voz y luego silencio. */
  const frase = async (i: number, ms = 800): Promise<void> => {
    nivel(i, 0.001, 200);
    nivel(i, 0.15, ms);
    nivel(i, 0.001, 1400);
    await esperar();
  };
  return {
    conv,
    deps,
    mics,
    estados,
    paradas,
    hablantes,
    nivel,
    frase,
    fijarRespuesta: (f: typeof respuesta) => (respuesta = f),
  };
}

describe('Modo Hablar: máquina de estados (Q11)', () => {
  it('una vuelta completa con manos libres: escucha, transcribe, piensa, habla y vuelve a escuchar', async () => {
    const m = montar();
    await m.conv.iniciar();
    expect(m.conv.estado).toBe('escuchando');
    await m.frase(0);
    expect(m.deps.transcribir).toHaveBeenCalledWith(m.mics[0]!.wav);
    expect(m.deps.responder).toHaveBeenCalledWith('¿Qué hora es?', expect.any(Function));
    expect(m.hablantes[0]!.dichas).toEqual(['Hola.', 'Qué tal.']);
    expect(m.estados).toEqual([
      'escuchando',
      'transcribiendo',
      'pensando',
      'hablando',
      'escuchando',
    ]);
    // El micrófono de vigilancia se soltó y hay uno nuevo para la siguiente pregunta.
    expect(m.mics).toHaveLength(3);
    expect(m.mics[1]!.cancelar).toHaveBeenCalled();
    expect(m.conv.estado).toBe('escuchando');
  });

  it('sin manos libres termina tras una vuelta', async () => {
    const m = montar({ manosLibres: false });
    await m.conv.iniciar();
    await m.frase(0);
    expect(m.conv.estado).toBe('inactivo');
    expect(m.paradas).toEqual([['vuelta', undefined]]);
    for (const mic of m.mics.slice(1)) expect(mic.cancelar).toHaveBeenCalled();
  });

  it('barge-in: si la persona habla claro mientras el asistente habla, se le corta y se la escucha', async () => {
    const m = montar({ hablanteAuto: false });
    await m.conv.iniciar();
    await m.frase(0);
    expect(m.conv.estado).toBe('hablando');
    const h = m.hablantes[0]!;
    // Eco del altavoz a nivel medio: no interrumpe.
    m.nivel(1, 0.05, 1500);
    expect(m.conv.estado).toBe('hablando');
    // La persona habla claro y sostenido: interrumpe.
    m.nivel(1, 0.2, 500);
    expect(h.parado).toBe(true);
    expect(m.deps.detenerRespuesta).toHaveBeenCalledTimes(1);
    expect(m.conv.estado).toBe('escuchando');
    // Lo que dijo se grabó con el mismo micrófono (no se pierde el principio).
    m.deps.transcribir.mockResolvedValueOnce('Otra cosa');
    m.nivel(1, 0.001, 1400);
    await esperar();
    expect(m.deps.transcribir).toHaveBeenLastCalledWith(m.mics[1]!.wav);
    expect(m.deps.responder).toHaveBeenLastCalledWith('Otra cosa', expect.any(Function));
  });

  it('lo vacío o muy corto no se envía: se avisa y se vuelve a escuchar', async () => {
    const m = montar();
    const noEntendido = vi.fn();
    (m.conv as unknown as { avisos: { alNoEntendido?: () => void } }).avisos.alNoEntendido =
      noEntendido;
    m.deps.transcribir.mockResolvedValueOnce('   ');
    await m.conv.iniciar();
    await m.frase(0);
    expect(noEntendido).toHaveBeenCalledTimes(1);
    expect(m.deps.responder).not.toHaveBeenCalled();
    expect(m.conv.estado).toBe('escuchando');
  });

  it('un aviso fijo (regla del Chat) se dice y el modo se detiene con su texto', async () => {
    const m = montar();
    m.fijarRespuesta(async () => ({ tipo: 'aviso', texto: 'Fuera de las normas.' }));
    await m.conv.iniciar();
    await m.frase(0);
    expect(m.hablantes[0]!.dichas).toEqual(['Fuera de las normas.']);
    expect(m.paradas).toEqual([['aviso', 'Fuera de las normas.']]);
    expect(m.conv.estado).toBe('inactivo');
  });

  it('una pausa (falta una decisión en pantalla) o un error detienen el modo sin decir nada', async () => {
    const a = montar();
    a.fijarRespuesta(async () => ({ tipo: 'pausa' }));
    await a.conv.iniciar();
    await a.frase(0);
    expect(a.paradas).toEqual([['pausa', undefined]]);
    expect(a.hablantes[0]!.dichas).toEqual([]);
    const b = montar();
    b.fijarRespuesta(async () => ({ tipo: 'error', texto: 'Sin modelo' }));
    await b.conv.iniciar();
    await b.frase(0);
    expect(b.paradas).toEqual([['error', 'Sin modelo']]);
  });

  it('parar mientras piensa corta la respuesta, la voz y el micrófono; lo que llegue después no cuenta', async () => {
    const m = montar();
    let resolver: (r: RespuestaHablar) => void = () => undefined;
    m.fijarRespuesta(() => new Promise((r) => (resolver = r)));
    await m.conv.iniciar();
    await m.frase(0);
    expect(m.conv.estado).toBe('pensando');
    m.conv.detener();
    expect(m.deps.detenerRespuesta).toHaveBeenCalledTimes(1);
    expect(m.hablantes[0]!.parado).toBe(true);
    expect(m.mics[1]!.cancelar).toHaveBeenCalled();
    resolver({ tipo: 'ok', texto: 'Tarde.' });
    await esperar();
    expect(m.conv.estado).toBe('inactivo');
    expect(m.hablantes[0]!.dichas).toEqual([]);
    expect(m.paradas).toEqual([['usuario', undefined]]);
  });

  it('parar mientras transcribe cancela la transcripción', async () => {
    const m = montar();
    m.deps.transcribir.mockImplementationOnce(() => new Promise(() => undefined));
    await m.conv.iniciar();
    await m.frase(0);
    expect(m.conv.estado).toBe('transcribiendo');
    m.conv.detener();
    expect(m.deps.cancelarTranscripcion).toHaveBeenCalled();
  });

  it('sin micrófono se detiene con su motivo; sin voz en un buen rato también', async () => {
    const a = montar({ micFalla: true });
    await a.conv.iniciar();
    expect(a.paradas).toEqual([['microfono', undefined]]);
    const b = montar();
    await b.conv.iniciar();
    b.nivel(0, 0.001, 16_000);
    expect(b.paradas).toEqual([['silencio', undefined]]);
    expect(b.mics[0]!.cancelar).toHaveBeenCalled();
  });

  it('los niveles de un micrófono ya soltado no mueven nada', async () => {
    const m = montar({ manosLibres: false });
    await m.conv.iniciar();
    await m.frase(0);
    const antes = [...m.estados];
    m.nivel(0, 0.3, 2000);
    m.nivel(1, 0.3, 2000);
    await esperar();
    expect(m.estados).toEqual(antes);
  });
});

describe('Hablar: un micrófono lento no se queda abierto (fuga del MediaStream)', () => {
  /** getUserMedia lento: cada micrófono pedido se abre cuando la prueba lo suelta. */
  function montarLento() {
    let reloj = 0;
    const abiertos: { cancelado: boolean; alNivel: (n: number) => void }[] = [];
    const pendientes: (() => void)[] = [];
    const conv = new ConversacionVoz(
      {
        ahora: () => reloj,
        abrirMicrofono: (alNivel) =>
          new Promise((r) => {
            const est = { cancelado: false, alNivel };
            abiertos.push(est);
            pendientes.push(() =>
              r({
                // Terminar también cierra el micrófono (para y suelta las pistas).
                terminar: async () => {
                  est.cancelado = true;
                  return new Uint8Array([1]);
                },
                cancelar: () => {
                  est.cancelado = true;
                },
              }),
            );
          }),
        transcribir: async () => '¿Qué hora es?',
        // Respuesta inmediata: termina antes de que se abra el micrófono de vigilancia.
        responder: async () => ({ tipo: 'ok', texto: 'Las tres.' }),
        detenerRespuesta: () => undefined,
        crearHablante: () => new HablanteFalso(true),
      },
      { alCambiar: () => undefined },
      { manosLibres: true, etiquetaCodigo: 'código', minEnunciadoMs: 0 },
    );
    const soltarTodos = async (): Promise<void> => {
      while (pendientes.length) {
        pendientes.shift()!();
        await esperar();
      }
    };
    const frase = async (i: number): Promise<void> => {
      for (let k = 0; k < 60; k++) {
        reloj += 50;
        abiertos[i]!.alNivel(k < 4 ? 0.001 : k < 20 ? 0.15 : 0.001);
      }
      await esperar(10);
    };
    return { conv, abiertos, pendientes, soltarTodos, frase };
  }

  it('con manos libres y la respuesta antes que el micrófono de vigilancia, al parar no queda ninguno abierto', async () => {
    const l = montarLento();
    const p = l.conv.iniciar();
    l.pendientes.shift()!();
    await p;
    await l.frase(0);
    // El de vigilancia sigue pendiente y la vuelta ya pidió otro para escuchar.
    expect(l.abiertos.length).toBeGreaterThanOrEqual(2);
    await l.soltarTodos();
    l.conv.detener();
    await l.soltarTodos();
    expect(l.abiertos.map((a) => a.cancelado)).toEqual(l.abiertos.map(() => true));
  });

  it('un micrófono que se abre cuando ya hay otro activo se suelta enseguida', async () => {
    const l = montarLento();
    const p = l.conv.iniciar();
    l.pendientes.shift()!();
    await p;
    await l.frase(0);
    await l.soltarTodos();
    // Sigue escuchando con uno solo: todos los demás ya se soltaron sin esperar a parar.
    expect(l.conv.estado).toBe('escuchando');
    expect(l.abiertos.filter((a) => !a.cancelado)).toHaveLength(1);
    l.conv.detener();
    expect(l.abiertos.every((a) => a.cancelado)).toBe(true);
  });
});
