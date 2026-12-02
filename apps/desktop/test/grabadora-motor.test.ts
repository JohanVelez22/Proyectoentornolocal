import { describe, expect, it, vi } from 'vitest';
import {
  MotorGrabacion,
  type EntornoMotor,
  type FlujoComponido,
  type GrabadorMedia,
} from '../src/renderer/grabadora/motor';
import type { PreparacionGrabacion, ReporteGrabadora } from '../src/shared/grabacion';

// Motor de la grabadora (G2g) con un entorno simulado: ni getDisplayMedia, ni micrófono, ni
// MediaRecorder reales. El reloj y la espera de la cuenta atrás son manuales y deterministas.

const prep = (o: Partial<PreparacionGrabacion> = {}): PreparacionGrabacion => ({
  fase: 'preparando',
  idioma: 'es',
  fps: 30,
  bitsVideo: 5_000_000,
  bitsAudio: 128_000,
  cuentaAtras: false,
  audioSistema: false,
  microfono: false,
  microfonoId: null,
  area: null,
  nombreOrigen: 'Pantalla 1',
  atajoDetener: 'Ctrl+Shift+F9',
  trozoMs: 1000,
  resolucion: 'original',
  agrandar: false,
  formato: 'webm',
  camara: null,
  ...o,
});

/** Un trozo falso: el motor solo usa `size` y `arrayBuffer`. */
const blob = (bytes: number[], retraso?: Promise<void>): Blob =>
  ({
    size: bytes.length,
    arrayBuffer: async () => {
      if (retraso) await retraso;
      return new Uint8Array(bytes).buffer;
    },
  }) as unknown as Blob;

class GrabadorFalso implements GrabadorMedia {
  iniciado: number | null = null;
  acciones: string[] = [];
  datos: (b: Blob) => void = () => undefined;
  parado: () => void = () => undefined;
  error: () => void = () => undefined;
  start(ms: number): void {
    this.iniciado = ms;
    this.acciones.push('start');
  }
  pause(): void {
    this.acciones.push('pause');
  }
  resume(): void {
    this.acciones.push('resume');
  }
  stop(): void {
    this.acciones.push('stop');
    // Como MediaRecorder: el último trozo y luego `stop`.
    queueMicrotask(() => this.parado());
  }
  alDatos(fn: (b: Blob) => void): void {
    this.datos = fn;
  }
  alParar(fn: () => void): void {
    this.parado = fn;
  }
  alError(fn: () => void): void {
    this.error = fn;
  }
}

function armar(p: PreparacionGrabacion, sobre: Partial<EntornoMotor> = {}) {
  const grabador = new GrabadorFalso();
  let reloj = 0;
  const tics: (() => void)[] = [];
  const reportes: ReporteGrabadora[] = [];
  const trozos: number[][] = [];
  const cerrado = { valor: 0 };
  let terminarFuente: () => void = () => undefined;
  const parado: string[] = [];
  const flujo: FlujoComponido = {
    cerrar: () => void cerrado.valor++,
    alTerminar: (fn) => {
      terminarFuente = fn;
    },
    crearGrabador: () => grabador,
  };
  const origen = { getTracks: () => [{ stop: () => void parado.push('origen') }] };
  const mic = { getTracks: () => [{ stop: () => void parado.push('mic') }] };
  const entorno: EntornoMotor = {
    soportaMime: () => true,
    abrirOrigen: vi.fn(async () => origen),
    abrirMicrofono: vi.fn(async () => mic),
    componer: vi.fn(async () => flujo),
    esperar: async () => undefined,
    ahora: () => reloj,
    cada: (_ms, fn) => {
      tics.push(fn);
      return () => void tics.splice(tics.indexOf(fn), 1);
    },
    ...sobre,
  };
  const motor = new MotorGrabacion(p, entorno, {
    trozo: async (b) => void trozos.push(Array.from(b)),
    reportar: async (r) => void reportes.push(r),
  });
  return {
    motor,
    grabador,
    entorno,
    reportes,
    trozos,
    cerrado,
    parado,
    avanzar: (ms: number) => {
      reloj += ms;
    },
    tic: () => tics.forEach((f) => f()),
    terminarFuente: () => terminarFuente(),
    tipos: () => reportes.map((r) => r.tipo),
  };
}

const dejarCorrer = (): Promise<void> => new Promise((r) => setTimeout(r, 0));

describe('motor de la grabadora (G2g)', () => {
  it('abre la fuente, graba con trozos de 1 s y avisa que está grabando', async () => {
    const t = armar(prep());
    await t.motor.iniciar();
    expect(t.entorno.abrirOrigen).toHaveBeenCalledWith({ fps: 30, audio: false });
    expect(t.entorno.abrirMicrofono).not.toHaveBeenCalled();
    expect(t.grabador.iniciado).toBe(1000);
    expect(t.tipos()).toEqual(['grabando']);
  });

  it('con cuenta atrás avisa 3, 2, 1 y solo entonces empieza a grabar', async () => {
    const t = armar(prep({ cuentaAtras: true }));
    await t.motor.iniciar();
    expect(t.reportes).toEqual([
      { tipo: 'cuenta', restante: 3 },
      { tipo: 'cuenta', restante: 2 },
      { tipo: 'cuenta', restante: 1 },
      { tipo: 'grabando' },
    ]);
  });

  it('cancelar durante la cuenta atrás no graba nada y termina con 0 segundos', async () => {
    const t = armar(prep({ cuentaAtras: true }), {
      esperar: async () => {
        t.motor.detener();
      },
    });
    await t.motor.iniciar();
    expect(t.grabador.acciones).toEqual([]);
    expect(t.reportes.at(-1)).toEqual({ tipo: 'terminada', segundos: 0 });
    expect(t.cerrado.valor).toBe(1);
  });

  it('manda los trozos en orden aunque uno tarde más que el siguiente', async () => {
    const t = armar(prep());
    await t.motor.iniciar();
    let soltar!: () => void;
    const lento = new Promise<void>((r) => (soltar = r));
    t.grabador.datos(blob([1, 1], lento));
    t.grabador.datos(blob([2]));
    t.grabador.datos(blob([]));
    await dejarCorrer();
    expect(t.trozos).toEqual([]);
    soltar();
    await dejarCorrer();
    expect(t.trozos).toEqual([[1, 1], [2]]);
  });

  it('detener entrega el último trozo antes de avisar que terminó', async () => {
    const t = armar(prep());
    await t.motor.iniciar();
    t.avanzar(4500);
    t.motor.detener();
    t.grabador.datos(blob([9]));
    await dejarCorrer();
    expect(t.grabador.acciones).toEqual(['start', 'stop']);
    expect(t.trozos).toEqual([[9]]);
    expect(t.reportes.at(-1)).toEqual({ tipo: 'terminada', segundos: 4.5 });
    expect(t.cerrado.valor).toBe(1);
    // Detener otra vez no hace nada.
    t.motor.detener();
    expect(t.grabador.acciones).toEqual(['start', 'stop']);
  });

  it('el tiempo no cuenta las pausas y se informa cada segundo', async () => {
    const t = armar(prep());
    await t.motor.iniciar();
    t.avanzar(2000);
    t.tic();
    expect(t.reportes.at(-1)).toEqual({ tipo: 'segundos', segundos: 2 });
    t.motor.pausar();
    t.avanzar(60_000);
    expect(t.motor.segundos()).toBe(2);
    t.motor.reanudar();
    t.avanzar(1000);
    expect(t.motor.segundos()).toBe(3);
    expect(t.grabador.acciones).toEqual(['start', 'pause', 'resume']);
    expect(t.tipos()).toEqual(['grabando', 'segundos', 'pausada', 'reanudada']);
    // Detener estando en pausa no suma el tiempo de la pausa.
    t.motor.pausar();
    t.avanzar(5000);
    t.motor.detener();
    await dejarCorrer();
    expect(t.reportes.at(-1)).toEqual({ tipo: 'terminada', segundos: 3 });
  });

  it('sin ningún tipo de vídeo admitido avisa del códec y no abre la pantalla', async () => {
    const t = armar(prep(), { soportaMime: () => false });
    await t.motor.iniciar();
    expect(t.reportes).toEqual([{ tipo: 'error', codigo: 'codec' }]);
    expect(t.entorno.abrirOrigen).not.toHaveBeenCalled();
  });

  it('distingue el permiso denegado de una fuente que ya no existe', async () => {
    const negado = armar(prep(), {
      abrirOrigen: async () => {
        throw Object.assign(new Error('x'), { name: 'NotAllowedError' });
      },
    });
    await negado.motor.iniciar();
    expect(negado.reportes).toEqual([{ tipo: 'error', codigo: 'permiso' }]);
    const sin = armar(prep(), {
      abrirOrigen: async () => {
        throw Object.assign(new Error('x'), { name: 'NotFoundError' });
      },
    });
    await sin.motor.iniciar();
    expect(sin.reportes).toEqual([{ tipo: 'error', codigo: 'sin_fuente' }]);
  });

  it('si se pidió micrófono y no se puede abrir, no graba y suelta la pantalla', async () => {
    const t = armar(prep({ microfono: true, microfonoId: 'mic-1' }), {
      abrirMicrofono: async () => {
        throw Object.assign(new Error('x'), { name: 'NotAllowedError' });
      },
    });
    await t.motor.iniciar();
    expect(t.reportes).toEqual([{ tipo: 'error', codigo: 'permiso' }]);
    expect(t.parado).toEqual(['origen']);
    expect(t.grabador.acciones).toEqual([]);
  });

  it('con micrófono pasa el dispositivo elegido y compone ambos flujos', async () => {
    const t = armar(prep({ microfono: true, microfonoId: 'mic-1', audioSistema: true }));
    await t.motor.iniciar();
    expect(t.entorno.abrirOrigen).toHaveBeenCalledWith({ fps: 30, audio: true });
    expect(t.entorno.abrirMicrofono).toHaveBeenCalledWith('mic-1');
    const args = (t.entorno.componer as ReturnType<typeof vi.fn>).mock.calls[0]![0] as {
      microfono: unknown;
    };
    expect(args.microfono).not.toBeNull();
  });

  it('si la fuente grabada desaparece (se cierra la ventana) se detiene sola', async () => {
    const t = armar(prep());
    await t.motor.iniciar();
    t.terminarFuente();
    await dejarCorrer();
    expect(t.grabador.acciones).toContain('stop');
    expect(t.reportes.at(-1)?.tipo).toBe('terminada');
  });

  it('un error del grabador se informa y suelta los flujos', async () => {
    const t = armar(prep());
    await t.motor.iniciar();
    t.grabador.error();
    await dejarCorrer();
    expect(t.reportes.at(-1)).toEqual({ tipo: 'error', codigo: 'otro' });
    expect(t.cerrado.valor).toBe(1);
  });

  it('un motor solo se inicia una vez', async () => {
    const t = armar(prep());
    await t.motor.iniciar();
    await t.motor.iniciar();
    expect(t.entorno.abrirOrigen).toHaveBeenCalledTimes(1);
  });
});

describe('motor de la grabadora: pausa, MP4 y cámara (ronda usuario)', () => {
  it('pausar y reanudar son seguros: sin efecto fuera de lugar y sin repetir la orden', async () => {
    const t = armar(prep({ cuentaAtras: true }), {
      // La cuenta atrás no avanza hasta que se suelta: se prueba pausar dentro de ella.
      esperar: () => new Promise<void>((r) => setTimeout(r, 0)),
    });
    const inicio = t.motor.iniciar();
    t.motor.pausar();
    t.motor.reanudar();
    await inicio;
    // Nada de pausar/reanudar llegó al grabador en la cuenta atrás ni antes de empezar.
    expect(t.grabador.acciones).toEqual(['start']);
    t.motor.reanudar(); // sin pausa: no hace nada
    t.motor.pausar();
    t.motor.pausar(); // dos veces: una sola pausa
    expect(t.grabador.acciones).toEqual(['start', 'pause']);
    t.motor.reanudar();
    t.motor.reanudar();
    expect(t.grabador.acciones).toEqual(['start', 'pause', 'resume']);
    expect(t.tipos().filter((x) => x === 'pausada' || x === 'reanudada')).toEqual([
      'pausada',
      'reanudada',
    ]);
    // Tras detener, pausar ya no toca el grabador.
    t.motor.detener();
    await dejarCorrer();
    t.motor.pausar();
    expect(t.grabador.acciones).toEqual(['start', 'pause', 'resume', 'stop']);
  });

  it('con MP4 graba con H.264/AAC y nunca cae a WebM con la extensión equivocada', async () => {
    let usado = '';
    const t = armar(prep({ formato: 'mp4' }), {
      soportaMime: (m) => m.startsWith('video/mp4'),
    });
    (t.entorno.componer as ReturnType<typeof vi.fn>).mockImplementation(async () => ({
      cerrar: () => undefined,
      alTerminar: () => undefined,
      crearGrabador: (mime: string) => {
        usado = mime;
        return t.grabador;
      },
    }));
    await t.motor.iniciar();
    expect(usado).toBe('video/mp4;codecs=avc1.640028,mp4a.40.2');
    const sinMp4 = armar(prep({ formato: 'mp4' }), {
      soportaMime: (m) => m.startsWith('video/webm'),
    });
    await sinMp4.motor.iniciar();
    expect(sinMp4.reportes).toEqual([{ tipo: 'error', codigo: 'codec' }]);
    expect(sinMp4.entorno.abrirOrigen).not.toHaveBeenCalled();
  });

  it('con cámara la abre y la pasa a la composición; si se niega, no graba y suelta todo', async () => {
    const cam = { getTracks: () => [{ stop: () => undefined }] };
    const abrirCamara = vi.fn(async () => cam);
    const t = armar(prep({ camara: { esquina: 'inf-der', tamano: 'pequena' } }), { abrirCamara });
    await t.motor.iniciar();
    expect(abrirCamara).toHaveBeenCalledTimes(1);
    expect((t.entorno.componer as ReturnType<typeof vi.fn>).mock.calls[0]![0].camara).toBe(cam);

    const negada = armar(prep({ camara: { esquina: 'sup-izq', tamano: 'grande' } }), {
      abrirCamara: async () => {
        throw Object.assign(new Error('no'), { name: 'NotAllowedError' });
      },
    });
    await negada.motor.iniciar();
    expect(negada.reportes).toEqual([{ tipo: 'error', codigo: 'permiso' }]);
    expect(negada.parado).toContain('origen');
    expect(negada.entorno.componer).not.toHaveBeenCalled();
  });

  it('sin cámara pedida no se abre la cámara', async () => {
    const abrirCamara = vi.fn(async () => ({}));
    const t = armar(prep(), { abrirCamara });
    await t.motor.iniciar();
    expect(abrirCamara).not.toHaveBeenCalled();
  });
});
