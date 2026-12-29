import {
  existsSync,
  mkdirSync,
  realpathSync,
  symlinkSync,
  utimesSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PlataformaFalsa } from '../src/plataforma/falsa';
import { PlataformaWindows } from '../src/plataforma/win';
import type { NavegadorLimpieza, RutasCategoriaLimpieza } from '../src/plataforma/tipos';
import {
  LimpiezaDisco,
  LOTE_LECTURA,
  VIGENCIA_NAVEGADORES_MS,
  type AvanceAnalisisLimpieza,
  type DepsLimpiezaDisco,
} from '../src/sistema/limpiezaDisco';
import { carpetaTemporal } from './temporales';

/**
 * «Limpiar disco se queda pensando mucho y no funciona correctamente»: cada causa encontrada tiene
 * aquí su prueba, siempre sobre un árbol sintético en una carpeta temporal (nunca el TEMP, los
 * navegadores ni la carpeta de datos reales).
 */

// Fallos de lectura simulados (EPERM / EBUSY) sin tocar permisos reales del sistema.
const fallos = vi.hoisted(() => ({
  abrir: null as ((ruta: string) => string | null) | null,
  lstat: null as ((ruta: string) => string | null) | null,
}));
vi.mock('node:fs/promises', async (original) => {
  const real = await original<typeof import('node:fs/promises')>();
  const error = (codigo: string): Error => Object.assign(new Error(codigo), { code: codigo });
  return {
    ...real,
    opendir: ((ruta: string, ...resto: unknown[]) => {
      const c = fallos.abrir?.(String(ruta));
      if (c) return Promise.reject(error(c));
      return (real.opendir as (...a: unknown[]) => unknown)(ruta, ...resto);
    }) as typeof real.opendir,
    lstat: ((ruta: string, ...resto: unknown[]) => {
      const c = fallos.lstat?.(String(ruta));
      if (c) return Promise.reject(error(c));
      return (real.lstat as (...a: unknown[]) => unknown)(ruta, ...resto);
    }) as typeof real.lstat,
  };
});
afterEach(() => {
  fallos.abrir = null;
  fallos.lstat = null;
});

const HORA = 3_600_000;
/** Un año por delante: todo lo creado ahora cuenta como viejo para la regla de edad de TEMP. */
const T0 = Date.now() + 365 * 24 * HORA;

function archivo(ruta: string, bytes = 10): string {
  mkdirSync(path.dirname(ruta), { recursive: true });
  writeFileSync(ruta, Buffer.alloc(bytes, 3));
  const t = new Date(T0 - 100 * HORA);
  utimesSync(ruta, t, t);
  return ruta;
}

function arbol(raiz: string, carpetas: number, archivos: number): string[] {
  const res: string[] = [];
  for (let i = 0; i < carpetas; i++)
    for (let k = 0; k < archivos; k++) res.push(archivo(path.join(raiz, `c${i}`, `f${k}.tmp`)));
  return res;
}

async function montar(navegadores?: () => Promise<NavegadorLimpieza[]>) {
  // Ruta real: en los runners de Windows (RUNNER~1) y macOS (/var → /private/var) la temporal es un alias,
  // y la limpieza compara con la ruta resuelta.
  const raiz = realpathSync.native(await carpetaTemporal('pel-limpieza-lenta-'));
  const p = (...t: string[]): string => path.join(raiz, ...t);
  const datos = p('WolfCoreDev');
  mkdirSync(datos, { recursive: true });
  const temp = p('usuario', 'Temp');
  mkdirSync(temp, { recursive: true });
  // Chrome con tres perfiles y tres cachés por perfil: nueve raíces.
  const cachesChrome: string[] = [];
  for (const perfil of ['Default', 'Profile 1', 'Profile 2'])
    for (const c of ['Cache', 'Code Cache', 'GPUCache']) {
      const dir = p('usuario', 'Chrome', perfil, c);
      archivo(path.join(dir, 'datos'));
      cachesChrome.push(dir);
    }
  const cacheDe = (n: string): string => {
    const dir = p('usuario', n, 'Default', 'Cache');
    archivo(path.join(dir, 'datos'));
    return dir;
  };
  const rutas: RutasCategoriaLimpieza[] = [
    { categoria: 'temp', rutas: [temp], requiereAdmin: false },
    { categoria: 'cache-chrome', rutas: cachesChrome, requiereAdmin: false, navegador: 'chrome' },
    { categoria: 'cache-edge', rutas: [cacheDe('edge')], requiereAdmin: false, navegador: 'edge' },
    {
      categoria: 'cache-brave',
      rutas: [cacheDe('brave')],
      requiereAdmin: false,
      navegador: 'brave',
    },
    {
      categoria: 'cache-firefox',
      rutas: [cacheDe('firefox')],
      requiereAdmin: false,
      navegador: 'firefox',
    },
  ];
  const falsa = new PlataformaFalsa();
  falsa.limpieza = rutas;
  let consultas = 0;
  falsa.navegadoresAbiertos = async () => {
    consultas++;
    return navegadores ? navegadores() : [];
  };
  let lecturasRutas = 0;
  const rutasOriginal = falsa.rutasLimpieza.bind(falsa);
  falsa.rutasLimpieza = async () => {
    lecturasRutas++;
    return rutasOriginal();
  };
  const crear = (extra: Partial<DepsLimpiezaDisco> = {}): LimpiezaDisco => {
    const l = new LimpiezaDisco({
      plataforma: falsa,
      carpetaDatos: () => datos,
      rutasVetadas: async () => [],
      carpetaRegistro: () => path.join(datos, 'logs', 'limpieza'),
      ahora: () => T0,
      ...extra,
    });
    l.fijarConfirmador(async () => true);
    return l;
  };
  return {
    p,
    temp,
    crear,
    falsa,
    consultas: () => consultas,
    lecturasRutas: () => lecturasRutas,
  };
}

describe('Limpiar disco: consultas lentas que se repetían', () => {
  it('el análisis consulta los navegadores abiertos UNA vez para las cuatro cachés', async () => {
    const m = await montar();
    await m.crear().analizar();
    expect(m.consultas()).toBe(1);
  });

  it('la limpieza no repite la consulta por cada carpeta de caché (nueve raíces de Chrome)', async () => {
    const m = await montar();
    const l = m.crear();
    await l.analizar(['cache-chrome']);
    const antes = m.consultas();
    const r = await l.limpiar(['cache-chrome'], true);
    expect(r.archivos).toBe(9);
    // Antes: una por la categoría y otra por cada una de las nueve raíces (10 consultas de
    // varios segundos cada una en Windows).
    expect(m.consultas() - antes).toBe(1);
  });

  it('pasada la vigencia se vuelve a consultar (un navegador abierto a mitad se detecta)', async () => {
    let abiertos: NavegadorLimpieza[] = [];
    const m = await montar(async () => abiertos);
    let t = 0;
    const l = m.crear({ reloj: () => t });
    await l.analizar(['cache-chrome']);
    abiertos = ['chrome'];
    // Dentro de la vigencia la respuesta es la misma consulta; pasada, se repite.
    t += VIGENCIA_NAVEGADORES_MS + 1;
    const r = await l.limpiar(['cache-chrome'], true);
    expect(r.categorias[0]!.bloqueada).toBe('navegador-abierto');
    expect(r.archivos).toBe(0);
  });

  it('las rutas de las categorías se leen una vez por ejecución, no una por categoría', async () => {
    const m = await montar();
    await m.crear().analizar();
    expect(m.lecturasRutas()).toBe(1);
  });
});

describe('Windows: comprobar navegadores abiertos es una sola llamada ligera', () => {
  it('usa tasklist de System32 (no la tabla de procesos de PowerShell) y reconoce los cuatro', async () => {
    const llamadas: string[] = [];
    const salida = [
      '"System","4","Services","0","8 KB"',
      '"chrome.exe","100","Console","1","90.000 KB"',
      '"MSEDGE.EXE","200","Console","1","90.000 KB"',
      '"notepad.exe","300","Console","1","9.000 KB"',
    ].join('\r\n');
    const w = new PlataformaWindows(
      async (exe, args) => {
        llamadas.push(`${exe} ${args.join(' ')}`);
        return { codigo: 0, stdout: salida, stderr: '' };
      },
      () => true,
      { entorno: { SystemRoot: 'C:\\Windows' } },
    );
    expect((await w.navegadoresAbiertos()).sort()).toEqual(['chrome', 'edge']);
    expect(llamadas).toHaveLength(1);
    expect(llamadas[0]!.toLowerCase()).toContain('system32');
    expect(llamadas[0]!.toLowerCase()).toContain('tasklist.exe /fo csv /nh');
  });

  it('si tasklist falla o no devuelve nada, falla (la caché se tratará como abierta)', async () => {
    for (const r of [
      { codigo: 1, stdout: '', stderr: 'error' },
      { codigo: 0, stdout: '', stderr: '' },
    ]) {
      const w = new PlataformaWindows(
        async () => r,
        () => true,
        {
          entorno: { SystemRoot: 'C:\\Windows' },
        },
      );
      await expect(w.navegadoresAbiertos()).rejects.toThrow();
    }
  });
});

describe('Limpiar disco: topes para no quedarse pensando', () => {
  it('el análisis se corta en el tope de entradas recorridas y lo marca como incompleto', async () => {
    const m = await montar();
    arbol(m.temp, 30, 20);
    const [temp] = await m.crear({ limites: { entradasPorCategoria: 100 } }).analizar(['temp']);
    expect(temp!.truncado).toBe(true);
    expect(temp!.archivos).toBeGreaterThan(0);
    expect(temp!.archivos).toBeLessThan(600);
  });

  it('el análisis se corta en el tope de tiempo de la categoría', async () => {
    const m = await montar();
    arbol(m.temp, 20, 5);
    let t = 0;
    const l = m.crear({
      reloj: () => (t += 1_000),
      limites: { msAnalisisPorCategoria: 5_000 },
    });
    const [temp] = await l.analizar(['temp']);
    expect(temp!.truncado).toBe(true);
    expect(temp!.archivos).toBeLessThan(100);
  });

  it('con un análisis cortado, limpiar sigue funcionando (y solo dentro de la raíz)', async () => {
    const m = await montar();
    const todos = arbol(m.temp, 10, 10);
    const centinela = archivo(m.p('usuario', 'centinela.txt'));
    const l = m.crear({ limites: { entradasPorCategoria: 30 } });
    const [temp] = await l.analizar(['temp']);
    expect(temp!.truncado).toBe(true);
    const r = await l.limpiar(['temp'], true);
    expect(r.categorias[0]!.cortada).toBe(true);
    expect(r.truncado).toBe(true);
    expect(r.archivos).toBeGreaterThan(0);
    expect(r.archivos).toBeLessThan(todos.length);
    expect(existsSync(centinela)).toBe(true);
  });

  it('una categoría cortada en la limpieza no impide limpiar las siguientes', async () => {
    const m = await montar();
    arbol(m.temp, 10, 10);
    const l = m.crear({ limites: { entradasPorCategoria: 30 } });
    await l.analizar(['temp', 'cache-edge']);
    const r = await l.limpiar(['temp', 'cache-edge'], true);
    expect(r.categorias.map((c) => [c.categoria, c.cortada])).toEqual([
      ['temp', true],
      ['cache-edge', false],
    ]);
    expect(r.categorias[1]!.archivos).toBe(1);
  });

  it('una unión que apunta a una carpeta de más arriba (ciclo) no se sigue ni cuelga', async (ctx) => {
    const m = await montar();
    const archivos = arbol(m.temp, 2, 3);
    try {
      symlinkSync(m.temp, path.join(m.temp, 'c0', 'bucle'), 'junction');
      symlinkSync(m.p('usuario'), path.join(m.temp, 'c1', 'arriba'), 'junction');
    } catch {
      ctx.skip();
      return;
    }
    const l = m.crear();
    const [temp] = await l.analizar(['temp']);
    expect(temp!.truncado).toBe(false);
    expect(temp!.archivos).toBe(archivos.length);
    const r = await l.limpiar(['temp'], true);
    expect(r.archivos).toBe(archivos.length);
    // Lo de fuera de TEMP, al que llevaba la unión, sigue ahí.
    for (const c of m.falsa.limpieza.find((x) => x.categoria === 'cache-edge')!.rutas)
      expect(existsSync(path.join(c, 'datos'))).toBe(true);
  });
});

describe('Limpiar disco: una sola carpeta con muchísimos elementos', () => {
  it('se lee por lotes: al llegar al tope vale lo contado, en vez de leerla entera antes de contar', async () => {
    const m = await montar();
    arbol(m.temp, 1, LOTE_LECTURA * 2 + 100);
    const [temp] = await m
      .crear({ limites: { entradasPorCategoria: LOTE_LECTURA + 50 } })
      .analizar(['temp']);
    expect(temp!.truncado).toBe(true);
    expect(temp!.archivos).toBe(LOTE_LECTURA);
  });

  it('varios lotes cuentan todo una vez y la limpieza los borra todos', async () => {
    const m = await montar();
    const total = LOTE_LECTURA * 2 + 7;
    arbol(m.temp, 1, total);
    const l = m.crear();
    const [temp] = await l.analizar(['temp']);
    expect(temp).toMatchObject({ archivos: total, truncado: false });
    const r = await l.limpiar(['temp'], true);
    expect(r.archivos).toBe(total);
    expect(existsSync(path.join(m.temp, 'c0'))).toBe(false);
  });
});

describe('Limpiar disco: análisis breve (panel de la cabecera)', () => {
  it('al llegar a su tope conserva lo contado y se puede limpiar; el normal llega al final', async () => {
    const m = await montar();
    arbol(m.temp, 40, 3);
    let t = 0;
    const l = m.crear({
      reloj: () => (t += 10),
      limites: { msAnalisisBreve: 900, msAnalisisPorCategoria: 1e9 },
    });
    const [breve] = await l.analizar(['temp'], { breve: true });
    expect(breve!.truncado).toBe(true);
    expect(breve!.archivos).toBeGreaterThan(0);
    expect(breve!.archivos).toBeLessThan(120);
    const [normal] = await l.analizar(['temp']);
    expect(normal).toMatchObject({ truncado: false, archivos: 120 });
    await l.analizar(['temp'], { breve: true });
    expect((await l.limpiar(['temp'], true)).archivos).toBeGreaterThan(0);
  });
});

describe('Limpiar disco: permisos y archivos en uso', () => {
  it('una carpeta sin permiso (EPERM) y un archivo en uso (EBUSY) se saltan y se cuentan', async () => {
    const m = await montar();
    const buenos = arbol(m.temp, 2, 3);
    archivo(path.join(m.temp, 'cerrada', 'secreto.tmp'));
    const ocupado = archivo(path.join(m.temp, 'c0', 'enuso.tmp'));
    fallos.abrir = (r) => (r.endsWith('cerrada') ? 'EPERM' : null);
    fallos.lstat = (r) => (r === ocupado ? 'EBUSY' : null);
    const [temp] = await m.crear().analizar(['temp']);
    expect(temp!.bloqueada).toBeNull();
    expect(temp!.archivos).toBe(buenos.length);
    expect(temp!.ilegibles).toBe(2);
  });

  it('un archivo que desaparece mientras se analiza no cuenta como ilegible', async () => {
    const m = await montar();
    arbol(m.temp, 1, 2);
    const ido = path.join(m.temp, 'c0', 'f0.tmp');
    fallos.lstat = (r) => (r === ido ? 'ENOENT' : null);
    const [temp] = await m.crear().analizar(['temp']);
    expect(temp!.ilegibles).toBe(0);
    expect(temp!.archivos).toBe(1);
  });
});

describe('Limpiar disco: avance y cancelación', () => {
  it('una categoría larga avisa de su avance mientras se analiza (enCurso)', async () => {
    const m = await montar();
    arbol(m.temp, 40, 3);
    const avances: AvanceAnalisisLimpieza[] = [];
    let t = 0;
    const l = m.crear({
      reloj: () => (t += 100),
      limites: { msAnalisisPorCategoria: Number.MAX_SAFE_INTEGER },
      avanceAnalisis: (a) => avances.push(a),
    });
    await l.analizar(['temp']);
    const enCurso = avances.filter((a) => a.enCurso === true);
    expect(enCurso.length).toBeGreaterThan(0);
    expect(enCurso.every((a) => a.hechas === 0 && a.resumen.categoria === 'temp')).toBe(true);
    // El último aviso es el final, sin la marca, con el total.
    const ultimo = avances.at(-1)!;
    expect(ultimo.enCurso).toBeUndefined();
    expect(ultimo.resumen.archivos).toBe(120);
    expect(Math.max(...enCurso.map((a) => a.resumen.archivos))).toBeLessThanOrEqual(120);
  });

  it('cancelar mientras se consultan los navegadores no sigue analizando después', async () => {
    let soltar: () => void = () => undefined;
    const m = await montar(() => new Promise((r) => (soltar = () => r([]))));
    const l = m.crear();
    const promesa = l.analizar(['cache-chrome']);
    await vi.waitFor(() => expect(m.consultas()).toBe(1));
    l.cancelar();
    soltar();
    expect(await promesa).toEqual([]);
  });
});
