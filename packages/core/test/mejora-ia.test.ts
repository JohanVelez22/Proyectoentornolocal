import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { InfoEquipo } from '../src/equipo/tipos';
import {
  MejoraIa,
  estimarSegundos,
  muestraPng,
  tileSegunVram,
  type LanzarProceso,
  type ProcesoMejora,
} from '../src/herramientas/mejoraIa';
import { dimensionesImagen } from '../src/herramientas/imagenes';

const GIB = 1024 ** 3;
const EXE = path.join(tmpdir(), 'wolf-mejora-falso', 'realesrgan-ncnn-vulkan.exe');

/** PNG con solo cabecera: basta para las comprobaciones de tamaño. */
function pngFalso(ancho: number, alto: number): Uint8Array {
  const b = new Uint8Array(40);
  b.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
  const v = new DataView(b.buffer);
  v.setUint32(16, ancho);
  v.setUint32(20, alto);
  return b;
}

const equipo = (gpus: InfoEquipo['gpus']): InfoEquipo =>
  ({ gpus, ramBytes: 16 * GIB, cpuNucleos: 8 }) as unknown as InfoEquipo;

const GPU_BUENA = [{ nombre: 'GPU grande', vramBytes: 8 * GIB, origenVram: 'nvidia-smi' as const }];

interface Doble {
  lanzar: LanzarProceso;
  llamadas: { exe: string; args: string[]; opciones: { cwd: string; windowsHide: true } }[];
  hijo: { pid: number; kill: ReturnType<typeof vi.fn> } | null;
}

/**
 * Doble del programa: al lanzarse escribe `-o` (un PNG de factor×) y sale con `codigo`.
 * `cuelga`: nunca sale (hasta que lo matan).
 */
function doble(
  o: { codigo?: number; cuelga?: boolean; sinSalida?: boolean; retardoMs?: number } = {},
): Doble {
  const d: Doble = { lanzar: null as never, llamadas: [], hijo: null };
  d.lanzar = (exe, args, opciones) => {
    d.llamadas.push({ exe, args, opciones });
    const oyentes: Record<string, ((...a: unknown[]) => void)[]> = {};
    const salir = (c: number | null, senal: string | null = null): void =>
      (oyentes['exit'] ?? []).forEach((f) => f(c, senal));
    // Un proceso muerto no sigue escribiendo: tras `kill` el doble deja de leer y escribir (antes
    // seguía y, con la carpeta ya borrada, soltaba un ENOENT sin manejar al azar).
    let muerto = false;
    const hijo = {
      pid: 4242,
      kill: vi.fn(() => {
        muerto = true;
        setTimeout(() => salir(null, 'SIGTERM'), 0);
        return true;
      }),
      once(ev: string, f: (...a: unknown[]) => void) {
        (oyentes[ev] ??= []).push(f);
        return hijo;
      },
    };
    d.hijo = hijo;
    if (!o.cuelga) {
      setTimeout(async () => {
        if (muerto) return;
        try {
          if (!o.sinSalida) {
            const s = Number(args[args.indexOf('-s') + 1]);
            const entrada = dimensionesImagen(
              new Uint8Array(await readFile(args[args.indexOf('-i') + 1]!)),
            )!;
            if (muerto) return;
            await writeFile(
              args[args.indexOf('-o') + 1]!,
              pngFalso(entrada.ancho * s, entrada.alto * s),
            );
          }
        } catch (e) {
          // Solo se tolera el fallo de un proceso al que ya se mató; cualquier otro se ve.
          if (!muerto) throw e;
          return;
        }
        if (!muerto) salir(o.codigo ?? 0);
      }, o.retardoMs ?? 1);
    }
    return hijo as unknown as ProcesoMejora;
  };
  return d;
}

let carpeta: string;
beforeEach(async () => {
  carpeta = await mkdtemp(path.join(tmpdir(), 'wolf-mejora-'));
  await mkdir(path.dirname(EXE), { recursive: true });
});
afterEach(() => rm(carpeta, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

function armar(d: Doble, sobre: Partial<ConstructorParameters<typeof MejoraIa>[0]> = {}): MejoraIa {
  return new MejoraIa({
    rutaBinario: async () => EXE,
    equipo: async () => equipo(GPU_BUENA),
    hayVulkan: async () => true,
    carpetaTemporal: () => mkdtemp(path.join(carpeta, 'tmp-')),
    lanzar: d.lanzar,
    ...sobre,
  });
}

describe('tileSegunVram', () => {
  it.each([
    [16 * GIB, false, 512],
    [8 * GIB, false, 400],
    [4 * GIB, false, 256],
    [2 * GIB, false, 128],
    [1 * GIB, false, 64],
    [null, false, 100],
    [16 * GIB, true, 100],
  ])('VRAM %s integrada=%s -> tile %s', (vram, integrada, tile) => {
    expect(tileSegunVram(vram, integrada)).toBe(tile);
  });
});

describe('MejoraIa.estado', () => {
  it('sin el programa instalado: método clásico y aviso', async () => {
    const m = armar(doble(), { rutaBinario: async () => null });
    expect(await m.estado()).toMatchObject({
      instalada: false,
      instalable: false,
      motor: 'clasico',
      aviso: 'no-instalada',
    });
  });
  it('sin Vulkan: método clásico y aviso honesto', async () => {
    const m = armar(doble(), { hayVulkan: async () => false });
    expect(await m.estado()).toMatchObject({ instalada: true, motor: 'clasico', aviso: 'sin-gpu' });
  });
  it('sin ninguna GPU: método clásico', async () => {
    const m = armar(doble(), { equipo: async () => equipo([]) });
    expect(await m.estado()).toMatchObject({ motor: 'clasico', aviso: 'sin-gpu' });
  });
  it('con GPU y Vulkan: IA con el tile de su VRAM; elige la GPU con más VRAM', async () => {
    const m = armar(doble(), {
      equipo: async () =>
        equipo([
          { nombre: 'integrada', vramBytes: 1 * GIB, origenVram: 'wmi', integrada: true },
          { nombre: 'dedicada', vramBytes: 6 * GIB, origenVram: 'nvidia-smi' },
        ]),
    });
    expect(await m.estado()).toMatchObject({
      motor: 'ia',
      aviso: null,
      gpu: { nombre: 'dedicada', vramBytes: 6 * GIB },
      // No se sabe cuál es el dispositivo 0: se usa el tile más prudente de todas.
      tile: 100,
    });
  });
  it('con varias GPU dedicadas, el tile es el de la que menos VRAM tiene', async () => {
    const gpus = [
      { nombre: 'a', vramBytes: 8 * GIB, origenVram: 'nvidia-smi' as const },
      { nombre: 'b', vramBytes: 2 * GIB, origenVram: 'nvidia-smi' as const },
    ];
    const m = armar(doble(), { equipo: async () => equipo(gpus) });
    expect((await m.estado()).tile).toBe(128);
    const d = doble();
    await armar(d, { equipo: async () => equipo(gpus) }).mejorar({
      bytes: pngFalso(10, 10),
      factor: 2,
      modo: 'foto',
    });
    expect(d.llamadas[0]!.args[d.llamadas[0]!.args.indexOf('-t') + 1]).toBe('128');
  });
  it('una GPU integrada o de VRAM desconocida usa el tile prudente', async () => {
    const m = armar(doble(), {
      equipo: async () =>
        equipo([{ nombre: 'x', vramBytes: null, origenVram: null, integrada: true }]),
    });
    expect(await m.estado()).toMatchObject({ motor: 'ia', tile: 100 });
  });
  it('un programa alterado desde que se instaló no se usa', async () => {
    const m = armar(doble(), { integridad: async () => 'alterado' });
    expect(await m.estado()).toMatchObject({ motor: 'clasico', aviso: 'alterada' });
  });
});

describe('MejoraIa.mejorar', () => {
  it('lanza el programa por ruta absoluta con argumentos fijos y devuelve el PNG ampliado', async () => {
    const d = doble();
    const m = armar(d);
    const r = await m.mejorar({ bytes: pngFalso(100, 50), factor: 4, modo: 'foto' });
    expect(r.motor).toBe('ia');
    expect(dimensionesImagen(r.bytes)).toMatchObject({ ancho: 400, alto: 200 });
    expect(d.llamadas).toHaveLength(1);
    const { exe, args, opciones } = d.llamadas[0]!;
    expect(exe).toBe(EXE);
    expect(path.isAbsolute(exe)).toBe(true);
    expect(opciones.windowsHide).toBe(true);
    const sin = (k: string): string => args[args.indexOf(k) + 1]!;
    expect(sin('-n')).toBe('realesrgan-x4plus');
    expect(sin('-s')).toBe('4');
    expect(sin('-t')).toBe('400');
    expect(sin('-g')).toBe('0');
    expect(sin('-f')).toBe('png');
    expect(path.isAbsolute(sin('-i'))).toBe(true);
    expect(path.isAbsolute(sin('-o'))).toBe(true);
    expect(path.isAbsolute(sin('-m'))).toBe(true);
    // Solo las banderas fijas y rutas propias: nada de texto del usuario ni de la imagen.
    expect(args.filter((a) => a.startsWith('-'))).toEqual([
      '-i',
      '-o',
      '-m',
      '-n',
      '-s',
      '-t',
      '-g',
      '-f',
    ]);
  });

  it('modelo según el modo y el factor', async () => {
    for (const [factor, modo, modelo] of [
      [4, 'dibujo', 'realesrgan-x4plus-anime'],
      [2, 'foto', 'realesr-animevideov3'],
      [2, 'dibujo', 'realesr-animevideov3'],
    ] as const) {
      const d = doble();
      await armar(d).mejorar({ bytes: pngFalso(100, 50), factor, modo });
      expect(d.llamadas[0]!.args[d.llamadas[0]!.args.indexOf('-n') + 1]).toBe(modelo);
    }
  });

  it('no deja nada en la carpeta temporal, salga bien o mal', async () => {
    await armar(doble()).mejorar({ bytes: pngFalso(100, 50), factor: 2, modo: 'foto' });
    await expect(
      armar(doble({ codigo: 3 })).mejorar({ bytes: pngFalso(100, 50), factor: 2, modo: 'foto' }),
    ).rejects.toMatchObject({ codigo: 'herramientas.mejora_fallo' });
    expect(await readdir(carpeta)).toEqual([]);
  });

  it('error del catálogo si no hay programa o no hay GPU, sin lanzar nada', async () => {
    const d = doble();
    await expect(
      armar(d, { rutaBinario: async () => null }).mejorar({
        bytes: pngFalso(10, 10),
        factor: 2,
        modo: 'foto',
      }),
    ).rejects.toMatchObject({ codigo: 'herramientas.mejora_no_instalada' });
    await expect(
      armar(d, { hayVulkan: async () => false }).mejorar({
        bytes: pngFalso(10, 10),
        factor: 2,
        modo: 'foto',
      }),
    ).rejects.toMatchObject({ codigo: 'herramientas.mejora_sin_gpu' });
    await expect(
      armar(d, { integridad: async () => 'alterado' }).mejorar({
        bytes: pngFalso(10, 10),
        factor: 2,
        modo: 'foto',
      }),
    ).rejects.toMatchObject({ codigo: 'herramientas.mejora_fallo' });
    expect(d.llamadas).toEqual([]);
  });

  it('rechaza antes de lanzar lo que no es PNG/JPEG/WebP o saldría demasiado grande', async () => {
    const d = doble();
    const m = armar(d);
    await expect(
      m.mejorar({ bytes: new Uint8Array([1, 2, 3]), factor: 2, modo: 'foto' }),
    ).rejects.toMatchObject({ codigo: 'herramientas.imagen_tipo' });
    // ×4 de 5000×1000 son 80 Mpx: pasa de los 64 Mpx permitidos.
    await expect(
      m.mejorar({ bytes: pngFalso(5000, 1000), factor: 4, modo: 'foto' }),
    ).rejects.toMatchObject({ codigo: 'herramientas.mejora_entrada_grande' });
    // ×4 de 3200 px de lado son 12 800 px: pasa del lado máximo.
    await expect(
      m.mejorar({ bytes: pngFalso(3200, 10), factor: 4, modo: 'foto' }),
    ).rejects.toMatchObject({ codigo: 'herramientas.mejora_entrada_grande' });
    expect(d.llamadas).toEqual([]);
  });

  it('un código de salida distinto de 0 o sin archivo de salida es un fallo', async () => {
    await expect(
      armar(doble({ codigo: 1 })).mejorar({ bytes: pngFalso(10, 10), factor: 2, modo: 'foto' }),
    ).rejects.toMatchObject({ codigo: 'herramientas.mejora_fallo' });
    await expect(
      armar(doble({ sinSalida: true })).mejorar({
        bytes: pngFalso(10, 10),
        factor: 2,
        modo: 'foto',
      }),
    ).rejects.toMatchObject({ codigo: 'herramientas.mejora_fallo' });
  });

  it('con tope de tiempo: mata solo ese proceso y avisa', async () => {
    const d = doble({ cuelga: true });
    const matar = vi.spyOn(process, 'kill');
    await expect(
      armar(d, { plazoMs: 30 }).mejorar({ bytes: pngFalso(10, 10), factor: 2, modo: 'foto' }),
    ).rejects.toMatchObject({ codigo: 'herramientas.mejora_plazo' });
    expect(d.hijo!.kill).toHaveBeenCalledTimes(1);
    expect(matar).not.toHaveBeenCalled();
    matar.mockRestore();
    expect(await readdir(carpeta)).toEqual([]);
  });

  it('cancelable: mata solo ese proceso y limpia', async () => {
    const d = doble({ cuelga: true });
    const c = new AbortController();
    const p = armar(d).mejorar({
      bytes: pngFalso(10, 10),
      factor: 2,
      modo: 'foto',
      senal: c.signal,
    });
    await new Promise((r) => setTimeout(r, 10));
    c.abort();
    await expect(p).rejects.toMatchObject({ codigo: 'herramientas.mejora_cancelada' });
    expect(d.hijo!.kill).toHaveBeenCalledTimes(1);
    expect(await readdir(carpeta)).toEqual([]);
  });

  it('una señal ya cancelada ni lanza el programa', async () => {
    const d = doble();
    const c = new AbortController();
    c.abort();
    await expect(
      armar(d).mejorar({ bytes: pngFalso(10, 10), factor: 2, modo: 'foto', senal: c.signal }),
    ).rejects.toMatchObject({ codigo: 'herramientas.mejora_cancelada' });
    expect(d.llamadas).toEqual([]);
  });

  it('solo una mejora a la vez', async () => {
    const d = doble({ retardoMs: 30 });
    const m = armar(d);
    const primera = m.mejorar({ bytes: pngFalso(10, 10), factor: 2, modo: 'foto' });
    await expect(
      m.mejorar({ bytes: pngFalso(10, 10), factor: 2, modo: 'foto' }),
    ).rejects.toMatchObject({ codigo: 'herramientas.mejora_ocupada' });
    await primera;
    // Terminada la primera, la siguiente vuelve a poder.
    await m.mejorar({ bytes: pngFalso(10, 10), factor: 2, modo: 'foto' });
  });

  it('no se puede cancelar lo que ya terminó (no mata nada)', async () => {
    const d = doble();
    const c = new AbortController();
    await armar(d).mejorar({ bytes: pngFalso(10, 10), factor: 2, modo: 'foto', senal: c.signal });
    c.abort();
    expect(d.hijo!.kill).not.toHaveBeenCalled();
  });
});

describe('cancelación propia (M1, M2)', () => {
  it('una segunda llamada rechazada por ocupada no quita la cancelación de la primera', async () => {
    const d = doble({ cuelga: true });
    const m = armar(d);
    const primera = m.mejorar({ bytes: pngFalso(10, 10), factor: 2, modo: 'foto' });
    primera.catch(() => undefined);
    await new Promise((r) => setTimeout(r, 10));
    await expect(
      m.mejorar({ bytes: pngFalso(10, 10), factor: 2, modo: 'foto' }),
    ).rejects.toMatchObject({ codigo: 'herramientas.mejora_ocupada' });
    m.cancelar();
    await expect(primera).rejects.toMatchObject({ codigo: 'herramientas.mejora_cancelada' });
    expect(d.hijo!.kill).toHaveBeenCalledTimes(1);
  });

  it('cancelar sin nada en curso no hace nada', () => {
    expect(() => armar(doble()).cancelar()).not.toThrow();
  });

  it('la calibración de estimar se puede cancelar y no deja la mejora bloqueada', async () => {
    const d = doble({ cuelga: true });
    const m = armar(d);
    const e = m.estimar({ ancho: 100, alto: 100, factor: 2 });
    await new Promise((r) => setTimeout(r, 20));
    m.cancelar();
    expect(await e).toEqual({ calibrada: false, segundos: null });
    expect(d.hijo!.kill).toHaveBeenCalledTimes(1);
    const d2 = doble();
    await armar(d2).mejorar({ bytes: pngFalso(10, 10), factor: 2, modo: 'foto' });
  });

  it('cancelar con un proceso en marcha no deja errores sin manejar (ENOENT al azar)', async () => {
    const sueltos: unknown[] = [];
    const oir = (e: unknown): void => void sueltos.push(e);
    process.on('unhandledRejection', oir);
    try {
      for (let i = 0; i < 15; i++) {
        const d = doble({ retardoMs: 0 });
        const c = new AbortController();
        const p = armar(d).mejorar({
          bytes: pngFalso(10, 10),
          factor: 2,
          modo: 'foto',
          senal: c.signal,
        });
        // Se cancela justo cuando el proceso falso empieza a leer y escribir.
        setTimeout(() => c.abort(), i % 3);
        await p.catch(() => undefined);
      }
      await new Promise((res) => setTimeout(res, 150));
    } finally {
      process.off('unhandledRejection', oir);
    }
    expect(sueltos).toEqual([]);
  });

  it('cancelar entre dos muestras de la calibración no lanza la segunda (N2)', async () => {
    const d = doble();

    let llamadas = 0;
    const m: MejoraIa = armar(d, {
      ahora: () => {
        // La 2.ª lectura del reloj es el fin de la primera muestra: no hay proceso que abortar.
        if (++llamadas === 2) m.cancelar();
        return llamadas * 100;
      },
    });
    expect(await m.estimar({ ancho: 100, alto: 100, factor: 2 })).toEqual({
      calibrada: false,
      segundos: null,
    });
    expect(d.llamadas).toHaveLength(1);
    // Una cancelación anterior no estropea la medición siguiente.
    const d2 = doble();
    const m2 = armar(d2);
    m2.cancelar();
    expect((await m2.estimar({ ancho: 100, alto: 100, factor: 2 })).calibrada).toBe(true);
  });

  it('la calibración tiene su propio plazo corto', async () => {
    const d = doble({ cuelga: true });
    const m = armar(d, { plazoCalibracionMs: 30, plazoMs: 60_000 });
    expect(await m.estimar({ ancho: 100, alto: 100, factor: 2 })).toEqual({
      calibrada: false,
      segundos: null,
    });
    expect(d.hijo!.kill).toHaveBeenCalledTimes(1);
  });
});

describe('estimación de tiempo', () => {
  it('escala por megapíxeles de salida y por factor', () => {
    const cal = { msPorMpxSalida: 500, fijoMs: 1000 };
    // 1 Mpx ×2 = 4 Mpx de salida: 1000 + 4×500 = 3 s.
    expect(estimarSegundos(cal, 1000, 1000, 2)).toBeCloseTo(3);
    // ×4 = 16 Mpx de salida: 1000 + 16×500 = 9 s.
    expect(estimarSegundos(cal, 1000, 1000, 4)).toBeCloseTo(9);
    // El doble de megapíxeles de entrada, el doble de variable.
    expect(estimarSegundos(cal, 2000, 1000, 2)).toBeCloseTo(1 + 8 * 0.5);
  });

  it('calibra con el programa sobre una muestra y la reutiliza', async () => {
    let t = 0;
    const d = doble({ retardoMs: 1 });
    const m = armar(d, {
      ahora: () => {
        t += 2000; // cada medición dura «2 s»
        return t;
      },
    });
    const a = await m.estimar({ ancho: 1000, alto: 1000, factor: 2 });
    expect(a.calibrada).toBe(true);
    expect(a.segundos).toBeGreaterThan(0);
    const antes = d.llamadas.length;
    await m.estimar({ ancho: 500, alto: 500, factor: 2 });
    expect(d.llamadas.length).toBe(antes);
  });

  it('sin motor de IA no hay estimación de IA', async () => {
    const m = armar(doble(), { rutaBinario: async () => null });
    expect(await m.estimar({ ancho: 100, alto: 100, factor: 2 })).toEqual({
      calibrada: false,
      segundos: null,
    });
  });
});

describe('muestraPng', () => {
  it('es un PNG con las dimensiones pedidas y sin nada del usuario', () => {
    const b = muestraPng(64);
    expect(dimensionesImagen(b)).toMatchObject({ tipo: 'png', ancho: 64, alto: 64 });
    expect(existsSync(EXE)).toBe(false);
  });
});
