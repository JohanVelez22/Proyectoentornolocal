import { existsSync, mkdirSync, realpathSync, symlinkSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { PlataformaFalsa } from '../src/plataforma/falsa';
import type { NavegadorLimpieza, RutasCategoriaLimpieza } from '../src/plataforma/tipos';
import {
  CONCURRENCIA_ANALISIS,
  VIGENCIA_NAVEGADORES_MS,
  LimpiezaDisco,
  type AvanceAnalisisLimpieza,
  type ResumenCategoria,
} from '../src/sistema/limpiezaDisco';
import { carpetaTemporal } from './temporales';

// Análisis rápido de «Limpiar disco»: categorías a la vez, carpetas y entradas por lotes, resultados
// por categoría según terminan. Todo sobre un árbol sintético en una carpeta temporal (nunca el TEMP
// real). La seguridad (enlaces, rutas vetadas) tiene que ser la de siempre.
const DIA = 24 * 3_600_000;
/** Un año por delante: todo lo creado ahora cuenta como viejo para la regla de edad de TEMP. */
const T0 = Date.now() + 365 * DIA;
const PLAZO = 120_000;

/** Árbol de `carpetas` × `subcarpetas` carpetas con `archivos` archivos de 10 bytes cada una. */
function arbol(raiz: string, carpetas: number, subcarpetas: number, archivos: number): number {
  let n = 0;
  for (let i = 0; i < carpetas; i++) {
    for (let j = 0; j < subcarpetas; j++) {
      const dir = path.join(raiz, `c${i}`, `s${j}`);
      mkdirSync(dir, { recursive: true });
      for (let k = 0; k < archivos; k++) {
        writeFileSync(path.join(dir, `f${k}.tmp`), Buffer.alloc(10, 1));
        n++;
      }
    }
  }
  return n;
}

async function montar(opciones: {
  carpetas?: number;
  subcarpetas?: number;
  archivos?: number;
  concurrencia?: Partial<typeof CONCURRENCIA_ANALISIS>;
  avance?: (a: AvanceAnalisisLimpieza) => void;
  navegadoresAbiertos?: () => Promise<NavegadorLimpieza[]>;
}) {
  const raiz = await carpetaTemporal('pel-limpieza-rapida-');
  const p = (...t: string[]): string => path.join(raiz, ...t);
  const datos = p('WolfCoreDev');
  mkdirSync(datos, { recursive: true });
  const total = arbol(
    p('usuario', 'Temp'),
    opciones.carpetas ?? 6,
    opciones.subcarpetas ?? 5,
    opciones.archivos ?? 10,
  );
  const cachesDe = (n: string): string => p('usuario', n, 'Default', 'Cache');
  for (const n of ['chrome', 'edge', 'brave', 'firefox']) {
    arbol(cachesDe(n), 2, 2, 5);
  }
  const rutas: RutasCategoriaLimpieza[] = [
    { categoria: 'temp', rutas: [p('usuario', 'Temp')], requiereAdmin: false },
    {
      categoria: 'cache-chrome',
      rutas: [cachesDe('chrome')],
      requiereAdmin: false,
      navegador: 'chrome',
    },
    { categoria: 'cache-edge', rutas: [cachesDe('edge')], requiereAdmin: false, navegador: 'edge' },
    {
      categoria: 'cache-brave',
      rutas: [cachesDe('brave')],
      requiereAdmin: false,
      navegador: 'brave',
    },
    {
      categoria: 'cache-firefox',
      rutas: [cachesDe('firefox')],
      requiereAdmin: false,
      navegador: 'firefox',
    },
  ];
  const falsa = new PlataformaFalsa();
  falsa.limpieza = rutas;
  if (opciones.navegadoresAbiertos) {
    falsa.navegadoresAbiertos = opciones.navegadoresAbiertos;
  }
  const crear = (
    extra: ConstructorParameters<typeof LimpiezaDisco>[0] extends infer D ? Partial<D> : never = {},
  ) => {
    const l = new LimpiezaDisco({
      plataforma: falsa,
      carpetaDatos: () => datos,
      rutasVetadas: async () => [],
      carpetaRegistro: () => path.join(datos, 'logs', 'limpieza'),
      ahora: () => T0,
      avanceAnalisis: opciones.avance,
      concurrencia: opciones.concurrencia,
      ...extra,
    });
    l.fijarConfirmador(async () => true);
    return l;
  };
  return { raiz, p, l: crear(), crear, total, falsa };
}

const resumen = (r: ResumenCategoria[]): unknown =>
  r.map((c) => [c.categoria, c.archivos, c.bytes, c.bloqueada, c.truncado, c.carpetas]);

describe('análisis rápido de Limpiar disco', () => {
  it(
    'da el mismo resultado en secuencial y en concurrente, y se mide cuánto tarda cada uno',
    async () => {
      const { crear, total } = await montar({ carpetas: 12, subcarpetas: 10, archivos: 25 });
      const secuencial = crear({ concurrencia: { categorias: 1, carpetas: 1, entradas: 1 } });
      const concurrente = crear({});
      const a = performance.now();
      const rSec = await secuencial.analizar();
      const msSec = performance.now() - a;
      const b = performance.now();
      const rConc = await concurrente.analizar();
      const msConc = performance.now() - b;
      expect(resumen(rConc)).toEqual(resumen(rSec));
      const temp = rConc.find((c) => c.categoria === 'temp')!;
      expect(temp.archivos).toBe(total);
      expect(temp.bytes).toBe(total * 10);
      // Los tiempos no se exigen (dependen de la máquina): quedan en la salida para compararlos.
      console.log(
        `[limpieza-rapida] ${total} archivos en TEMP: secuencial ${Math.round(msSec)} ms, ` +
          `concurrente ${Math.round(msConc)} ms`,
      );
    },
    PLAZO,
  );

  it('cada categoría se avisa al terminar, con el avance, y el resultado conserva el orden pedido', async () => {
    const avances: AvanceAnalisisLimpieza[] = [];
    const { l } = await montar({ avance: (a) => avances.push(a) });
    const r = await l.analizar(['cache-chrome', 'temp', 'cache-edge']);
    expect(r.map((c) => c.categoria)).toEqual(['cache-chrome', 'temp', 'cache-edge']);
    expect(avances).toHaveLength(3);
    expect(avances.map((a) => a.hechas)).toEqual([1, 2, 3]);
    expect(avances.every((a) => a.total === 3)).toBe(true);
    // Lo que se avisó es el mismo resumen que se devuelve.
    for (const a of avances) {
      const final = r.find((c) => c.categoria === a.resumen.categoria)!;
      expect(a.resumen).toEqual(final);
    }
    expect(avances.some((a) => a.resumen.categoria === 'temp' && a.resumen.archivos > 0)).toBe(
      true,
    );
  });

  it('analiza varias categorías a la vez, con tope', async () => {
    let dentro = 0;
    let maximo = 0;
    const { crear } = await montar({
      navegadoresAbiertos: async () => {
        dentro++;
        maximo = Math.max(maximo, dentro);
        await new Promise((r) => setTimeout(r, 25));
        dentro--;
        return [];
      },
      concurrencia: { categorias: 2 },
    });
    // Un reloj que salta más que la vigencia de la consulta de navegadores: cada categoría
    // vuelve a consultar y sirve de sonda de cuántas corren a la vez.
    let t = 0;
    const l = crear({
      reloj: () => (t += VIGENCIA_NAVEGADORES_MS + 1),
      limites: { msAnalisisPorCategoria: Number.MAX_SAFE_INTEGER },
    });
    await l.analizar(['cache-chrome', 'cache-edge', 'cache-brave', 'cache-firefox']);
    expect(maximo).toBe(2);
    // Con el valor por defecto (4) caben las cuatro a la vez.
    expect(CONCURRENCIA_ANALISIS.categorias).toBe(4);
  });

  it('con un navegador abierto sigue bloqueando su categoría aunque se analice en paralelo', async () => {
    const { l } = await montar({ navegadoresAbiertos: async () => ['chrome'] });
    const r = await l.analizar(['cache-chrome', 'cache-edge']);
    expect(r.find((c) => c.categoria === 'cache-chrome')!.bloqueada).toBe('navegador-abierto');
    expect(r.find((c) => c.categoria === 'cache-edge')!.bloqueada).toBeNull();
  });

  it('cancelar corta el análisis y devuelve solo lo terminado', async () => {
    const { l } = await montar({ carpetas: 20, subcarpetas: 10, archivos: 5 });
    const promesa = l.analizar(['temp']);
    setTimeout(() => l.cancelar(), 0);
    const r = await promesa;
    expect(r.length).toBeLessThanOrEqual(1);
    // El siguiente análisis ya no está cancelado ni ocupado.
    expect((await l.analizar(['cache-chrome'])).length).toBe(1);
  });

  it('el tope de concurrencia nunca baja de 1 y no cambia el resultado', async () => {
    const a = await montar({ concurrencia: { categorias: 0, carpetas: -3, entradas: 0 } });
    const b = await montar({});
    // Cada montaje vive en su propia carpeta temporal: se quita su raíz (en Windows, Linux y macOS).
    // La raíz puede llegar con su nombre corto (Windows 8.3) o real (macOS /private/var): se quitan
    // todas sus formas.
    const sinRaiz = (texto: string, raiz: string): string =>
      [realpathSync.native(raiz), realpathSync(raiz), raiz]
        .map((r) => JSON.stringify(r).slice(1, -1))
        .reduce((t, r) => t.split(r).join('<raiz>'), texto);
    expect(sinRaiz(JSON.stringify(resumen(await a.l.analizar())), a.raiz)).toBe(
      sinRaiz(JSON.stringify(resumen(await b.l.analizar())), b.raiz),
    );
  });
});

describe('análisis rápido: la seguridad no cambia', () => {
  it('no sigue un enlace ni una unión dentro de TEMP, aunque se lea en paralelo', async (ctx) => {
    const { l, p } = await montar({ carpetas: 3, subcarpetas: 3, archivos: 4 });
    const fuera = p('fuera');
    mkdirSync(fuera, { recursive: true });
    for (let i = 0; i < 30; i++)
      writeFileSync(path.join(fuera, `centinela${i}.txt`), Buffer.alloc(1000));
    try {
      symlinkSync(fuera, p('usuario', 'Temp', 'c1', 'enlace'), 'junction');
    } catch {
      ctx.skip();
      return;
    }
    const [temp] = await l.analizar(['temp']);
    expect(temp!.archivos).toBe(3 * 3 * 4);
    expect(temp!.bytes).toBe(3 * 3 * 4 * 10);
  });

  it('una subcarpeta vetada dentro de TEMP marca la categoría como ruta vetada', async () => {
    const { crear, p } = await montar({ carpetas: 2, subcarpetas: 2, archivos: 2 });
    const l = crear({ rutasVetadas: async () => [p('usuario', 'Temp', 'c0', 's0')] });
    const [temp] = await l.analizar(['temp']);
    expect(temp!.bloqueada).toBe('ruta-vetada');
    expect(temp!.archivos).toBe(0);
    expect(temp!.carpetas).toEqual([]);
  });

  it.runIf(process.platform === 'win32')(
    'una ruta vetada escrita en forma corta 8.3 sigue protegiendo la carpeta larga (falla cerrada)',
    async (ctx) => {
      const { crear, p } = await montar({ carpetas: 1, subcarpetas: 1, archivos: 2 });
      const larga = p('usuario', 'Temp', 'c0', 'Carpeta protegida larga');
      mkdirSync(larga, { recursive: true });
      writeFileSync(path.join(larga, 'dato.bin'), Buffer.alloc(100));
      // `cmd` necesita las comillas tal cual: sin argumentos literales, Node las escaparía.
      const corta = String(
        spawnSync('cmd.exe', ['/d', '/c', `for %I in ("${larga}") do @echo %~sI`], {
          encoding: 'utf8',
          windowsVerbatimArguments: true,
        }).stdout ?? '',
      ).trim();
      if (!corta || corta.toLowerCase() === larga.toLowerCase()) {
        ctx.skip(); // nombres 8.3 desactivados en este volumen
        return;
      }
      const l = crear({ rutasVetadas: async () => [corta] });
      const [temp] = await l.analizar(['temp']);
      expect(temp!.bloqueada).toBe('ruta-vetada');
      expect(temp!.archivos).toBe(0);
    },
  );

  it('no cuenta archivos .env ni los de FlyEnv/PhpWebStudy', async () => {
    const { l, p } = await montar({ carpetas: 1, subcarpetas: 1, archivos: 3 });
    const dir = p('usuario', 'Temp', 'c0', 's0');
    writeFileSync(path.join(dir, '.env'), 'SECRETO=1');
    writeFileSync(path.join(dir, 'app.env'), 'SECRETO=2');
    mkdirSync(path.join(dir, 'FlyEnv'), { recursive: true });
    writeFileSync(path.join(dir, 'FlyEnv', 'x.bin'), Buffer.alloc(500));
    const [temp] = await l.analizar(['temp']);
    expect(temp!.archivos).toBe(3);
    expect(temp!.bytes).toBe(30);
  });

  it('el análisis solo lee: no borra nada ni crea registros', async () => {
    const { l, p, total } = await montar({ carpetas: 2, subcarpetas: 2, archivos: 3 });
    await l.analizar();
    const [temp] = await l.analizar(['temp']);
    expect(temp!.archivos).toBe(total);
    expect(existsSync(p('WolfCoreDev', 'logs'))).toBe(false);
  });
});
