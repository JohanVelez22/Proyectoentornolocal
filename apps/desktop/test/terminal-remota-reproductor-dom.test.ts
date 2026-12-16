// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ReproductorCast from '../src/renderer/componentes/herramientas/terminalRemota/ReproductorCast.vue';
import {
  LIMITE_SILENCIO,
  MotorReproduccion,
  lineaDeTiempo,
  type EventoCast,
  type RelojReproductor,
} from '../src/renderer/utilidades/reproductorCast';
import {
  formatoTiempo,
  lineasDePegado,
  nombreCast,
  pegadoPideConfirmacion,
  pilaFuente,
  temaXterm,
} from '../src/renderer/utilidades/terminalRemota';

/** xterm necesita canvas y medidas reales: en la prueba es un doble que anota lo que recibe. */
const escrituras: string[] = [];
const reinicios: string[] = [];
vi.mock('@xterm/xterm', () => ({
  Terminal: class {
    options: Record<string, unknown> = {};
    cols = 80;
    rows = 24;
    element: HTMLElement | undefined;
    constructor(o: { cols?: number; rows?: number }) {
      this.cols = o.cols ?? 80;
      this.rows = o.rows ?? 24;
    }
    open(el: HTMLElement): void {
      this.element = document.createElement('div');
      el.appendChild(this.element);
    }
    write(t: string): void {
      escrituras.push(t);
    }
    reset(): void {
      reinicios.push('reset');
      escrituras.length = 0;
    }
    resize(c: number, f: number): void {
      this.cols = c;
      this.rows = f;
    }
    dispose(): void {}
  },
}));

/** Reloj falso: el tiempo solo avanza cuando la prueba lo dice. */
function relojFalso(): RelojReproductor & { avanzar(ms: number): void } {
  let ahora = 0;
  let siguiente = 1;
  const pendientes = new Map<number, { cuando: number; fn: () => void }>();
  return {
    ahora: () => ahora,
    programar(fn, ms) {
      const id = siguiente++;
      pendientes.set(id, { cuando: ahora + ms, fn });
      return id;
    },
    cancelar(h) {
      pendientes.delete(h as number);
    },
    avanzar(ms) {
      const fin = ahora + ms;
      for (;;) {
        const proximo = [...pendientes.entries()]
          .filter(([, p]) => p.cuando <= fin)
          .sort((a, b) => a[1].cuando - b[1].cuando)[0];
        if (!proximo) break;
        pendientes.delete(proximo[0]);
        ahora = proximo[1].cuando;
        proximo[1].fn();
      }
      ahora = fin;
    },
  };
}

const EVENTOS: EventoCast[] = [
  [0.5, 'o', 'uno '],
  [1, 'o', 'dos '],
  [1.5, 'r', '100x30'],
  [11, 'o', 'tras un silencio'],
];

function salidaFalsa() {
  const s = {
    texto: '',
    tamanos: [] as string[],
    reiniciar: vi.fn((c: number, f: number) => {
      s.texto = '';
      s.tamanos.push(`${c}x${f}`);
    }),
    escribir: vi.fn((t: string) => {
      s.texto += t;
    }),
    redimensionar: vi.fn((c: number, f: number) => {
      s.tamanos.push(`${c}x${f}`);
    }),
  };
  return s;
}

describe('motor del reproductor .cast', () => {
  it('línea de tiempo: con «saltar silencios» un hueco largo se acorta al límite', () => {
    expect(lineaDeTiempo(EVENTOS, false)).toEqual([0.5, 1, 1.5, 11]);
    expect(lineaDeTiempo(EVENTOS, true)).toEqual([0.5, 1, 1.5, 1.5 + LIMITE_SILENCIO]);
  });

  it('reproduce a su ritmo, pausa y sigue donde estaba', () => {
    const reloj = relojFalso();
    const s = salidaFalsa();
    const m = new MotorReproduccion({ columnas: 80, filas: 24, eventos: EVENTOS }, s, reloj, false);
    expect(m.duracion).toBe(11);
    m.reproducir();
    reloj.avanzar(600);
    expect(s.texto).toBe('uno ');
    reloj.avanzar(500);
    expect(s.texto).toBe('uno dos ');
    m.pausar();
    reloj.avanzar(20_000);
    expect(s.texto).toBe('uno dos ');
    expect(m.posicion).toBeCloseTo(1.1, 5);
    m.reproducir();
    reloj.avanzar(500);
    expect(s.tamanos.at(-1)).toBe('100x30');
    reloj.avanzar(9_500);
    expect(s.texto).toBe('uno dos tras un silencio');
    expect(m.reproduciendo).toBe(false);
    expect(m.posicion).toBe(11);
  });

  it('velocidad 4× y saltar silencios: llega antes al final', () => {
    const reloj = relojFalso();
    const s = salidaFalsa();
    const m = new MotorReproduccion({ columnas: 80, filas: 24, eventos: EVENTOS }, s, reloj, true);
    m.fijarVelocidad(4);
    m.reproducir();
    // 3,5 s de línea de tiempo a 4× son 875 ms.
    reloj.avanzar(880);
    expect(s.texto).toBe('uno dos tras un silencio');
    expect(m.terminado).toBe(true);
  });

  it('ir a un punto repinta desde el principio hasta ahí', () => {
    const reloj = relojFalso();
    const s = salidaFalsa();
    const m = new MotorReproduccion({ columnas: 80, filas: 24, eventos: EVENTOS }, s, reloj, false);
    m.ir(1.2);
    expect(s.texto).toBe('uno dos ');
    expect(s.reiniciar).toHaveBeenCalledTimes(2);
    m.ir(0.1);
    expect(s.texto).toBe('');
    m.ir(99);
    expect(s.texto).toBe('uno dos tras un silencio');
    expect(m.posicion).toBe(11);
  });

  it('cambiar «saltar silencios» conserva el punto de la grabación', () => {
    const reloj = relojFalso();
    const s = salidaFalsa();
    const m = new MotorReproduccion({ columnas: 80, filas: 24, eventos: EVENTOS }, s, reloj, false);
    m.ir(1.5);
    m.fijarSaltarSilencios(true);
    expect(m.duracion).toBe(3.5);
    expect(m.posicion).toBe(1.5);
    m.fijarVelocidad(0);
    expect(m.velocidad).toBe(1);
  });
});

describe('auxiliares de la terminal remota', () => {
  it('pegados de varias líneas', () => {
    expect(pegadoPideConfirmacion('ls -la')).toBe(false);
    expect(pegadoPideConfirmacion('ls\nrm -rf x')).toBe(true);
    expect(lineasDePegado('a\r\nb\nc\n')).toBe(3);
    expect(lineasDePegado('')).toBe(0);
  });

  it('nombre del .cast, fuente y tiempos', () => {
    expect(nombreCast('srv.ejemplo.com', new Date(2026, 11, 2, 9, 5))).toBe(
      'wolfcore-srv.ejemplo.com-20261202-0905.cast',
    );
    expect(nombreCast('../../etc', new Date(2026, 0, 1, 0, 0))).toBe(
      'wolfcore-..-..-etc-20260101-0000.cast',
    );
    expect(pilaFuente('CaskaydiaCove Nerd Font')).toMatch(/^'CaskaydiaCove Nerd Font', 'Cascadia/);
    expect(pilaFuente("x'; }")).not.toContain('x');
    expect(formatoTiempo(65)).toBe('1:05');
    expect(formatoTiempo(3725)).toBe('1:02:05');
    expect(temaXterm(true).background).not.toBe(temaXterm(false).background);
  });
});

describe('reproductor en la ventana (DOM, tiempos falsos)', () => {
  const montados: { app: App; el: HTMLElement }[] = [];
  beforeEach(() => {
    escrituras.length = 0;
  });
  afterEach(() => {
    for (const { app, el } of montados.splice(0)) {
      app.unmount();
      el.remove();
    }
    vi.useRealTimers();
    document.body.replaceChildren();
  });

  async function montar() {
    const api = {
      terminalRemota: {
        elegirCast: vi.fn(async () => 'C:\\grabaciones\\demo.cast'),
        abrirCast: vi.fn(async () => ({
          version: 2,
          columnas: 80,
          filas: 24,
          titulo: 'Demo',
          duracion: 11,
          eventos: EVENTOS,
        })),
      },
    };
    (window as unknown as { entorno: unknown }).entorno = api;
    const el = document.createElement('div');
    document.body.appendChild(el);
    const app = createApp({
      render: () =>
        h(NNotificationProvider, null, () =>
          h(NMessageProvider, null, () => h(NDialogProvider, null, () => h(ReproductorCast))),
        ),
    });
    app.mount(el);
    montados.push({ app, el });
    return { el, api };
  }

  const esperar = async (): Promise<void> => {
    for (let i = 0; i < 5; i++) {
      await Promise.resolve();
      await nextTick();
    }
  };

  it('abre un .cast, lo reproduce con el reloj falso y pausa', async () => {
    const { el, api } = await montar();
    // El reloj falso, después de montar (la carga del componente usa temporizadores reales).
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
    expect(el.textContent).toContain('Abra una grabación .cast');
    (el.querySelector('[data-testid="tr-abrir-cast"]') as HTMLButtonElement).click();
    await esperar();
    expect(api.terminalRemota.abrirCast).toHaveBeenCalledWith('C:\\grabaciones\\demo.cast');
    expect(el.textContent).toContain('Demo');
    expect(el.textContent).toContain('80×24');
    const tiempo = (): string =>
      el.querySelector('[data-testid="tr-tiempo"]')?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
    // Con «saltar silencios» (por omisión) dura 3,5 s.
    expect(tiempo()).toBe('0:00 / 0:03');

    const play = el.querySelector('[data-testid="tr-play"]') as HTMLButtonElement;
    play.click();
    await esperar();
    expect(play.textContent).toContain('Pausa');
    vi.advanceTimersByTime(1200);
    await esperar();
    expect(escrituras.join('')).toBe('uno dos ');
    expect(tiempo()).toBe('0:01 / 0:03');

    play.click();
    await esperar();
    vi.advanceTimersByTime(10_000);
    await esperar();
    expect(escrituras.join('')).toBe('uno dos ');

    play.click();
    vi.advanceTimersByTime(5_000);
    await esperar();
    expect(escrituras.join('')).toBe('uno dos tras un silencio');
    expect(tiempo()).toBe('0:03 / 0:03');
    expect(play.textContent).toContain('Reproducir');
  }, 30_000);
});
