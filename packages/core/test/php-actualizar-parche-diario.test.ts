import { existsSync } from 'node:fs';
import { readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { escribirEstadoAtomico, type EstadoParche } from '../src/php/actualizarParche';
import { escribirArbol, montar, rutaSonda, type Montaje } from './php-parche-util';

const montajes: Montaje[] = [];
afterEach(async () => {
  for (const m of montajes.splice(0))
    await rm(m.base, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});
async function preparado(o: Parameters<typeof montar>[0] = {}): Promise<Montaje> {
  const m = await montar(o);
  montajes.push(m);
  await m.actual.preparar('8.3');
  m.llamadas.length = 0;
  return m;
}
const bin = (m: Montaje): string => m.rutas.bin('php', '8.3');
const rutaEstado = (m: Montaje): string =>
  path.join(path.dirname(m.rutas.phpIni('8.3')), 'parche.json');
const leerEstado = async (m: Montaje): Promise<EstadoParche> =>
  readFile(rutaEstado(m), 'utf8').then(
    (t) => JSON.parse(t) as EstadoParche,
    () => ({ anterior: null }),
  );
const version = (carpeta: string): Promise<string> =>
  readFile(path.join(carpeta, '.pel-version'), 'utf8').then((t) => t.trim());

describe('diario del cambio: escritura atómica', () => {
  it('escribirEstadoAtomico no deja temporales y reemplaza el contenido', async () => {
    const m = await preparado();
    const ruta = rutaEstado(m);
    await escribirEstadoAtomico(ruta, JSON.stringify({ anterior: null }));
    await escribirEstadoAtomico(ruta, JSON.stringify({ anterior: '8.3.1' }));
    expect(JSON.parse(await readFile(ruta, 'utf8'))).toEqual({ anterior: '8.3.1' });
    expect((await readdir(path.dirname(ruta))).filter((n) => n.includes('.tmp-'))).toEqual([]);
  });

  it('cambiar escribe el diario antes de cada paso con el último paso confirmado y termina sin enCurso', async () => {
    const vistos: (string | undefined)[] = [];
    const m = await preparado({
      extra: {
        escribirEstado: async (ruta, texto) => {
          const e = JSON.parse(texto) as EstadoParche;
          vistos.push(e.enCurso?.paso);
          await escribirEstadoAtomico(ruta, texto);
        },
      },
    });
    await m.actual.cambiar('8.3', { confirmado: true });
    expect(vistos).toEqual(['preparado', 'bin-a-guardada', 'destino-a-bin', 'validado', undefined]);
    const e = await leerEstado(m);
    expect(e).toMatchObject({ anterior: '8.3.14', nueva: '8.3.20' });
    expect(e.enCurso).toBeUndefined();
    expect((await readdir(path.dirname(rutaEstado(m)))).filter((n) => n.includes('.tmp-'))).toEqual(
      [],
    );
  });

  it('el diario guarda lo que decía el estado antes (para deshacer sin perder la anterior)', async () => {
    const m = await preparado();
    await escribirEstadoAtomico(
      rutaEstado(m),
      JSON.stringify({ anterior: '8.3.10', nueva: '8.3.14', fecha: 'x' }),
    );
    await escribirArbol(m.rutas.parchePhp('8.3', '8.3.10'), {
      'php-cgi.exe': 'VIEJO',
      '.pel-version': '8.3.10',
    });
    // Un cambio que falla en la prueba del PHP nuevo deja el estado como estaba.
    m.probarPhp.mockRejectedValueOnce(new Error('x'));
    await expect(m.actual.cambiar('8.3', { confirmado: true })).rejects.toBeTruthy();
    const e = await leerEstado(m);
    expect(e).toMatchObject({ anterior: '8.3.10', nueva: '8.3.14' });
    expect(e.enCurso).toBeUndefined();
  });
});

/** Reproduce el disco tal como queda si el proceso muere en ese punto del intercambio. */
async function simularCierre(
  m: Montaje,
  hasta: 'nada' | 'renombrado1' | 'renombrado2' | 'validado',
  paso: 'preparado' | 'bin-a-guardada' | 'destino-a-bin' | 'validado',
  previo: { anterior: string | null; nueva: string | null } = { anterior: null, nueva: null },
): Promise<void> {
  if (hasta !== 'nada') await rename(bin(m), m.rutas.parchePhp('8.3', '8.3.14'));
  if (hasta === 'renombrado2' || hasta === 'validado') {
    await rename(m.rutas.parchePhp('8.3', '8.3.20'), bin(m));
  }
  const estado: EstadoParche = {
    ...previo,
    enCurso: { modo: 'cambiar', de: '8.3.14', a: '8.3.20', paso, previo },
  };
  await escribirEstadoAtomico(rutaEstado(m), JSON.stringify(estado));
}

const CASOS = [
  { nombre: 'antes de mover nada (paso 0)', hasta: 'nada', paso: 'preparado', accion: 'limpiado' },
  {
    nombre: 'tras el 1.er renombrado, diario atrasado',
    hasta: 'renombrado1',
    paso: 'preparado',
    accion: 'revertido',
  },
  {
    nombre: 'tras el 1.er renombrado, diario al día',
    hasta: 'renombrado1',
    paso: 'bin-a-guardada',
    accion: 'revertido',
  },
  {
    nombre: 'tras el 2.º renombrado, diario atrasado',
    hasta: 'renombrado2',
    paso: 'bin-a-guardada',
    accion: 'revertido',
  },
  {
    nombre: 'tras el 2.º renombrado, diario al día (sin validar)',
    hasta: 'renombrado2',
    paso: 'destino-a-bin',
    accion: 'revertido',
  },
  {
    nombre: 'con el PHP nuevo ya validado (paso 3)',
    hasta: 'validado',
    paso: 'validado',
    accion: 'terminado',
  },
] as const;

describe('recuperación al arrancar tras un cierre a mitad del cambio', () => {
  for (const c of CASOS) {
    it(`cierre ${c.nombre}: la versión queda funcional y «Volver» apunta a la correcta`, async () => {
      const m = await preparado();
      await simularCierre(m, c.hasta, c.paso);
      const r = await m.actual.recuperarInterrumpidos();
      expect(r).toEqual([{ rama: '8.3', accion: c.accion, de: '8.3.14', a: '8.3.20' }]);
      // bin/php/<rama> existe con un PHP válido y sin diario pendiente.
      expect(existsSync(path.join(bin(m), 'php-cgi.exe'))).toBe(true);
      const e = await leerEstado(m);
      expect(e.enCurso).toBeUndefined();
      const p = await m.actual.plan('8.3');
      if (c.accion === 'terminado') {
        expect(await version(bin(m))).toBe('8.3.20');
        expect(p).toMatchObject({ actual: '8.3.20', anteriorGuardado: '8.3.14' });
        expect(e).toMatchObject({ anterior: '8.3.14', nueva: '8.3.20' });
        // Y volver lleva a 8.3.14, la versión que había.
        await m.actual.volver('8.3', { confirmado: true });
        expect(await version(bin(m))).toBe('8.3.14');
      } else {
        expect(await version(bin(m))).toBe('8.3.14');
        expect(await readFile(path.join(bin(m), 'php-cgi.exe'), 'utf8')).toBe('ACTUAL');
        // El parche vuelve a estar preparado y no hay «anterior» inventada.
        expect(p).toMatchObject({ actual: '8.3.14', nueva: '8.3.20', preparado: true });
        expect(p.anteriorGuardado).toBeNull();
        expect(existsSync(m.rutas.parchePhp('8.3', '8.3.14'))).toBe(false);
      }
    });
  }

  it('si se deshace, el estado previo (otra «anterior» guardada) se conserva', async () => {
    const m = await preparado();
    await escribirArbol(m.rutas.parchePhp('8.3', '8.3.10'), {
      'php-cgi.exe': 'VIEJO',
      '.pel-version': '8.3.10',
    });
    await simularCierre(m, 'renombrado2', 'destino-a-bin', { anterior: '8.3.10', nueva: '8.3.14' });
    await m.actual.recuperarInterrumpidos();
    const p = await m.actual.plan('8.3');
    expect(p.anteriorGuardado).toBe('8.3.10');
    expect(await version(bin(m))).toBe('8.3.14');
  });

  it('un cierre entre los dos renombrados deja la rama instalada otra vez (plan ya no lanza rama_no_instalada)', async () => {
    const m = await preparado();
    await simularCierre(m, 'renombrado1', 'bin-a-guardada');
    expect(existsSync(bin(m))).toBe(false);
    await expect(m.actual.plan('8.3')).rejects.toMatchObject({ codigo: 'php.rama_no_instalada' });
    await m.actual.recuperarInterrumpidos();
    await expect(m.actual.plan('8.3')).resolves.toMatchObject({ actual: '8.3.14' });
  });

  it('el cierre durante la prueba en seco deja la sonda: se devuelve a su sitio', async () => {
    const m = await preparado();
    await simularCierre(m, 'nada', 'preparado');
    await rename(bin(m), rutaSonda(m.rutas, '8.3'));
    const r = await m.actual.recuperarInterrumpidos();
    expect(r[0]?.accion).toBe('revertido');
    expect(await version(bin(m))).toBe('8.3.14');
    expect(existsSync(rutaSonda(m.rutas, '8.3'))).toBe(false);
  });

  it('sin diario, o con un parche.json ilegible, no hace nada y no lanza', async () => {
    const m = await preparado();
    expect(await m.actual.recuperarInterrumpidos()).toEqual([]);
    await writeFile(rutaEstado(m), '{ cortado');
    expect(await m.actual.recuperarInterrumpidos()).toEqual([]);
    expect(await version(bin(m))).toBe('8.3.14');
  });

  it('es idempotente: una segunda pasada no encuentra nada', async () => {
    const m = await preparado();
    await simularCierre(m, 'renombrado2', 'destino-a-bin');
    expect(await m.actual.recuperarInterrumpidos()).toHaveLength(1);
    expect(await m.actual.recuperarInterrumpidos()).toEqual([]);
  });

  it('un fallo al final del cambio (diario sin cerrar) se deshace y se recupera igual que un cierre', async () => {
    let n = 0;
    const m = await preparado({
      extra: {
        escribirEstado: async (ruta, texto) => {
          n += 1;
          // Cae todo desde el paso «validado» (incluido el estado final).
          if (n >= 4) throw new Error('disco lleno');
          await escribirEstadoAtomico(ruta, texto);
        },
      },
    });
    await expect(m.actual.cambiar('8.3', { confirmado: true })).rejects.toBeTruthy();
    expect(await version(bin(m))).toBe('8.3.14');
    await m.actual.recuperarInterrumpidos();
    expect(await version(bin(m))).toBe('8.3.14');
    expect((await leerEstado(m).catch(() => ({}) as EstadoParche)).enCurso).toBeUndefined();
  });
});

describe('el núcleo recupera antes de encender nada', () => {
  it('recuperarCambiosPhp corre antes de readoptar procesos y del arranque automático, y avisa', async () => {
    const { readFileSync } = await import('node:fs');
    const src = readFileSync(path.join(__dirname, '..', 'src', 'nucleo.ts'), 'utf8');
    const iRec = src.indexOf('await nucleo.recuperarCambiosPhp()');
    expect(iRec).toBeGreaterThan(-1);
    expect(iRec).toBeLessThan(src.indexOf('await supervisor.readoptar()'));
    expect(iRec).toBeLessThan(src.indexOf('nucleo.arranqueAutomatico = nucleo'));
    expect(src).toContain("codigo: 'avisos.php_cambio_recuperado'");
  });
});

describe('N1: un diario pendiente bloquea preparar, cambiar y volver hasta recuperarlo', () => {
  it('cambiar con un diario pendiente recupera primero y luego cambia', async () => {
    const m = await preparado();
    await simularCierre(m, 'renombrado2', 'destino-a-bin');
    const r = await m.actual.cambiar('8.3', { confirmado: true });
    expect(r.nueva).toBe('8.3.20');
    expect(await version(bin(m))).toBe('8.3.20');
    expect((await leerEstado(m)).enCurso).toBeUndefined();
  });

  it('preparar y volver con un diario pendiente también recuperan antes', async () => {
    const m = await preparado();
    await simularCierre(m, 'renombrado1', 'bin-a-guardada');
    await m.actual.preparar('8.3');
    expect(await version(bin(m))).toBe('8.3.14');
    expect((await leerEstado(m)).enCurso).toBeUndefined();
    await simularCierre(m, 'renombrado2', 'destino-a-bin');
    await expect(m.actual.volver('8.3', { confirmado: true })).rejects.toMatchObject({
      codigo: 'php.parche_sin_anterior',
    });
    expect(await version(bin(m))).toBe('8.3.14');
  });

  it('si el diario no se puede recuperar, no se toca nada y se dice php.parche_rama_en_cambio', async () => {
    const m = await preparado();
    m.instalar.mockClear();
    await simularCierre(m, 'nada', 'preparado');
    // Estado imposible: la versión de bin no es ni la de antes ni la de después.
    await writeFile(path.join(bin(m), '.pel-version'), '8.3.99');
    await expect(m.actual.cambiar('8.3', { confirmado: true })).rejects.toMatchObject({
      codigo: 'php.parche_rama_en_cambio',
    });
    await expect(m.actual.preparar('8.3')).rejects.toMatchObject({
      codigo: 'php.parche_rama_en_cambio',
    });
    expect(m.detenerRama).not.toHaveBeenCalled();
    expect(m.instalar).not.toHaveBeenCalled();
    expect((await leerEstado(m)).enCurso).toBeDefined();
  });

  it('la purga de huérfanas no borra las carpetas del diario (de y a)', async () => {
    const m = await preparado();
    // Con el diario pendiente y bin a la versión «a», la guardada «de» y «a» no se tocan.
    await simularCierre(m, 'renombrado2', 'validado');
    await m.actual.preparar('8.3').catch(() => undefined);
    expect(existsSync(m.rutas.parchePhp('8.3', '8.3.14'))).toBe(true);
  });
});

describe('N3: diario ilegible o con forma inválida', () => {
  it('un enCurso con forma inválida no se obedece y se avisa como «ilegible»', async () => {
    const m = await preparado();
    await escribirEstadoAtomico(
      rutaEstado(m),
      JSON.stringify({
        anterior: null,
        enCurso: { modo: 'borrar', de: '../x', a: 7, paso: 'xx', previo: 3 },
      }),
    );
    const r = await m.actual.recuperarInterrumpidos();
    expect(r).toEqual([{ rama: '8.3', accion: 'ilegible', de: '', a: '' }]);
    expect(await version(bin(m))).toBe('8.3.14');
    expect(existsSync(m.rutas.parchePhp('8.3', '8.3.20'))).toBe(true);
  });

  it('un parche.json cortado con bin ausente se avisa como «ilegible» en vez de repetirse en silencio', async () => {
    const m = await preparado();
    await rename(bin(m), m.rutas.parchePhp('8.3', '8.3.14'));
    await writeFile(rutaEstado(m), '{ cortado');
    const r = await m.actual.recuperarInterrumpidos();
    expect(r).toEqual([{ rama: '8.3', accion: 'ilegible', de: '', a: '' }]);
  });

  it('el aviso del núcleo para lo no recuperado tiene código propio', async () => {
    const { readFileSync } = await import('node:fs');
    const src = readFileSync(path.join(__dirname, '..', 'src', 'nucleo.ts'), 'utf8');
    expect(src).toContain("codigo: 'avisos.php_cambio_no_recuperado'");
  });
});

describe('N5: la sonda no es una versión', () => {
  it('vive fuera de bin/php y su nombre no es una clave de versión', async () => {
    const { claveValida } = await import('../src/catalogo/comun');
    const m = await preparado();
    const s = rutaSonda(m.rutas, '8.3');
    expect(claveValida(path.basename(s))).toBe(false);
    expect(path.dirname(s)).not.toBe(path.dirname(bin(m)));
  });

  it('una sonda que coexiste con bin se borra al arrancar', async () => {
    const m = await preparado();
    await escribirArbol(rutaSonda(m.rutas, '8.3'), { 'php-cgi.exe': 'resto' });
    await m.actual.recuperarInterrumpidos();
    expect(existsSync(rutaSonda(m.rutas, '8.3'))).toBe(false);
    expect(await version(bin(m))).toBe('8.3.14');
  });

  it('una sonda sin diario y con bin ausente se devuelve a su sitio', async () => {
    const m = await preparado();
    await rename(bin(m), rutaSonda(m.rutas, '8.3'));
    const r = await m.actual.recuperarInterrumpidos();
    expect(r.map((x) => x.accion)).toEqual(['revertido']);
    expect(await version(bin(m))).toBe('8.3.14');
  });
});
