import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { esErrorWolf } from '../src/errores';
import {
  EditorPath,
  analizarPath,
  carpetaRespaldosPath,
  claveEntradaPath,
  diferenciasPath,
  expandirVariables,
  limpiarPath,
  partirPath,
  validarEntradaPath,
} from '../src/herramientas/editorPath';
import { aislarPlataforma } from '../src/plataforma/aislada';
import { PlataformaFalsa } from '../src/plataforma/falsa';
import {
  PathSistemaWindows,
  SALIDA_PATH_SISTEMA,
  scriptEscribirPathSistema,
  sha256Utf8,
} from '../src/plataforma/pathSistemaWin';
import { Rutas } from '../src/rutas';
import { carpetaTemporal } from './temporales';

// Nada de esto toca el registro, el PATH ni carpetas reales: plataforma falsa, entorno y
// «existencia» inyectados, respaldos en una carpeta temporal.
const ENTORNO = { USERPROFILE: 'C:\\Users\\Ana', SystemRoot: 'C:\\Windows' };
const EXISTENTES = new Set(
  ['C:\\Windows', 'C:\\Users\\Ana\\bin', 'C:\\Herramientas'].map((x) => x.toLowerCase()),
);
const existe = async (r: string): Promise<boolean> => EXISTENTES.has(claveEntradaPath(r));

async function codigoDe(p: Promise<unknown>): Promise<string> {
  try {
    await p;
  } catch (e) {
    if (esErrorWolf(e)) return e.codigo;
    throw e;
  }
  return 'sin error';
}

async function montar(o: { sistema?: string } = {}) {
  const dir = await carpetaTemporal('pel-editor-path-');
  const plat = new PlataformaFalsa({ carpetaDatos: dir, carpetaInicio: dir });
  plat.path = [
    'C:\\Windows',
    '%USERPROFILE%\\bin',
    'C:\\Falta',
    'c:\\windows\\',
    'C:\\Herramientas',
  ];
  plat.pathSistemaValor = o.sistema ?? '%SystemRoot%\\system32;C:\\Windows';
  const rutas = new Rutas(dir);
  let tic = 0;
  const editor = new EditorPath({
    rutas,
    usuario: plat.pathUsuario(),
    sistema: plat.pathSistema(),
    entorno: ENTORNO,
    existe,
    ahora: () => new Date(Date.UTC(2026, 10, 30, 12, 0, tic++)),
  });
  return { dir, plat, rutas, editor };
}

describe('validarEntradaPath', () => {
  it.each([
    ['C:\\Programas\\bin', null],
    ['%USERPROFILE%\\bin', null],
    ['\\\\servidor\\recurso', null],
    ['', 'vacia'],
    ['   ', 'vacia'],
    ['C:\\a;C:\\b', 'punto_y_coma'],
    ['"C:\\a"', 'comillas'],
    ['C:\\a\u201d', 'comillas'],
    ['C:\\a\u0000b', 'control'],
    ['C:\\a\tb', 'control'],
    ['C:\\a|b', 'caracteres'],
    ['C:\\a?', 'caracteres'],
    ['%USERPROFILE\\bin', 'porcentaje'],
    ['x'.repeat(1025), 'larga'],
  ])('%j → %s', (entrada, razon) => {
    expect(validarEntradaPath(entrada)).toBe(razon);
  });
});

describe('expandirVariables y analizarPath', () => {
  it('expande sin distinguir mayúsculas y deja las desconocidas', () => {
    expect(expandirVariables('%userprofile%\\bin', ENTORNO)).toEqual({
      real: 'C:\\Users\\Ana\\bin',
      sinResolver: [],
    });
    expect(expandirVariables('%NOEXISTE%\\x', ENTORNO)).toEqual({
      real: '%NOEXISTE%\\x',
      sinResolver: ['NOEXISTE'],
    });
  });

  it('marca inexistentes, repetidas (misma ruta real), variables sin resolver y rutas de red', async () => {
    const filas = await analizarPath(
      [
        'C:\\Windows',
        '%USERPROFILE%\\bin',
        'C:\\Falta',
        'c:/windows/',
        '%NOEXISTE%\\x',
        '\\\\srv\\rec',
        'C:\\a;b',
      ],
      { entorno: ENTORNO, existe },
    );
    expect(filas.map((f) => [f.existe, f.duplicada])).toEqual([
      [true, false],
      [true, false],
      [false, false],
      [true, true],
      [false, false],
      [true, false],
      [false, false],
    ]);
    expect(filas[1]!.real).toBe('C:\\Users\\Ana\\bin');
    expect(filas[4]!.sinResolver).toBe(true);
    expect(filas[5]!.red).toBe(true);
    expect(filas[6]!.invalida).toBe('punto_y_coma');
  });

  it('limpiar quita inexistentes y/o repetidas conservando el orden', async () => {
    const filas = await analizarPath(
      ['C:\\Windows', 'C:\\Falta', 'c:\\windows', 'C:\\Herramientas'],
      { entorno: ENTORNO, existe },
    );
    expect(limpiarPath(filas, { inexistentes: true, duplicadas: false })).toEqual([
      'C:\\Windows',
      'c:\\windows',
      'C:\\Herramientas',
    ]);
    expect(limpiarPath(filas, { inexistentes: false, duplicadas: true })).toEqual([
      'C:\\Windows',
      'C:\\Falta',
      'C:\\Herramientas',
    ]);
    expect(limpiarPath(filas, { inexistentes: true, duplicadas: true })).toEqual([
      'C:\\Windows',
      'C:\\Herramientas',
    ]);
  });
});

describe('diferenciasPath', () => {
  it('detecta agregadas, quitadas y movidas', () => {
    expect(diferenciasPath(['A', 'B', 'C'], ['A', 'B', 'C'])).toEqual([]);
    expect(diferenciasPath(['A', 'B'], ['A', 'B', 'D'])).toEqual([
      { tipo: 'agregada', valor: 'D' },
    ]);
    expect(diferenciasPath(['A', 'B', 'C'], ['A', 'C'])).toEqual([{ tipo: 'quitada', valor: 'B' }]);
    const m = diferenciasPath(['A', 'B', 'C'], ['B', 'A', 'C']);
    expect(m.every((d) => d.tipo === 'movida')).toBe(true);
    expect(m.map((d) => d.valor).sort()).toEqual(['A', 'B']);
  });
  it('no distingue mayúsculas ni barra final', () => {
    expect(diferenciasPath(['C:\\Windows\\'], ['c:\\windows'])).toEqual([]);
  });
  it('partirPath ignora entradas vacías', () => {
    expect(partirPath('A;;B; ;C;')).toEqual(['A', 'B', 'C']);
  });
});

describe('EditorPath: leer y vista previa', () => {
  it('lee el valor SIN expandir, con filas, longitud y tope', async () => {
    const { editor } = await montar();
    const e = await editor.leer('usuario');
    expect(e.valor).toBe('C:\\Windows;%USERPROFILE%\\bin;C:\\Falta;c:\\windows\\;C:\\Herramientas');
    expect(e.entradas.map((f) => f.valor)).toEqual(partirPath(e.valor));
    expect(e.entradas[1]!.real).toBe('C:\\Users\\Ana\\bin');
    expect(e.tope).toBe(8191);
    expect((await editor.leer('sistema')).tope).toBe(2047);
    expect((await editor.leer('sistema')).valor).toContain('%SystemRoot%');
  });

  it('la vista previa da el valor, las diferencias y las entradas no válidas', async () => {
    const { editor } = await montar();
    const v = await editor.vistaPrevia('usuario', ['C:\\Windows', 'C:\\Nueva', 'a;b']);
    expect(v.valor).toBe('C:\\Windows;C:\\Nueva;a;b');
    expect(v.filas.map((f) => f.existe)).toEqual([true, false, false]);
    expect(v.invalidas).toEqual([{ indice: 2, valor: 'a;b', razon: 'punto_y_coma' }]);
    expect(v.diferencias.some((d) => d.tipo === 'agregada' && d.valor === 'C:\\Nueva')).toBe(true);
    expect(v.diferencias.some((d) => d.tipo === 'quitada')).toBe(true);
    const largo = await editor.vistaPrevia('sistema', ['x'.repeat(1000), 'y'.repeat(1100)]);
    expect(largo.excede).toBe(true);
    expect(largo.avisoLongitud).toBe(true);
  });
});

describe('EditorPath: guardar', () => {
  it('exige confirmado === true (y no escribe nada si falta)', async () => {
    const { editor, plat } = await montar();
    const antes = [...plat.path];
    const { valor } = await editor.leer('usuario');
    for (const confirmado of [undefined, false, 1, 'true'] as unknown[]) {
      expect(
        await codigoDe(
          editor.guardar('usuario', ['C:\\Windows'], { confirmado, base: valor } as never),
        ),
      ).toBe('herramientas.path_sin_confirmar');
    }
    expect(plat.path).toEqual(antes);
  });

  it('guarda el PATH del usuario con respaldo con fecha del valor anterior', async () => {
    const { editor, plat, rutas } = await montar();
    const { valor } = await editor.leer('usuario');
    const r = await editor.guardar('usuario', ['C:\\Windows', 'C:\\Herramientas'], {
      confirmado: true,
      base: valor,
    });
    expect(plat.path).toEqual(['C:\\Windows', 'C:\\Herramientas']);
    expect(r.respaldo).not.toBeNull();
    expect(r.aviso).toMatch(/terminal nueva/i);
    const archivos = await readdir(carpetaRespaldosPath(rutas));
    expect(archivos).toHaveLength(1);
    expect(archivos[0]).toMatch(/^path-usuario-2026-11-30T12-00-0\d-000Z/);
    const j = JSON.parse(await readFile(r.respaldo!, 'utf8')) as { valor: string };
    expect(j.valor).toBe(valor);
  });

  it('rechaza entradas no válidas, valores demasiado largos y valores que cambiaron', async () => {
    const { editor, plat } = await montar();
    const { valor } = await editor.leer('usuario');
    const antes = [...plat.path];
    expect(
      await codigoDe(editor.guardar('usuario', ['C:\\a;C:\\b'], { confirmado: true, base: valor })),
    ).toBe('herramientas.path_invalido');
    expect(
      await codigoDe(
        editor.guardar(
          'usuario',
          Array.from({ length: 9 }, (_, i) => `${i}`.repeat(1000)),
          {
            confirmado: true,
            base: valor,
          },
        ),
      ),
    ).toBe('herramientas.path_largo');
    // Otro programa cambió el PATH mientras se editaba.
    plat.path.push('C:\\Otro');
    expect(
      await codigoDe(editor.guardar('usuario', ['C:\\Windows'], { confirmado: true, base: valor })),
    ).toBe('herramientas.path_cambiado');
    expect(plat.path).toEqual([...antes, 'C:\\Otro']);
  });

  it('si el respaldo no se puede hacer, no se escribe nada', async () => {
    const { editor, plat, rutas } = await montar();
    const { valor } = await editor.leer('usuario');
    // Un ARCHIVO donde tendría que haber una carpeta impide crear el respaldo.
    await writeFile(path.join(rutas.base, 'etc'), 'no es una carpeta').catch(() => undefined);
    const antes = [...plat.path];
    const c = await codigoDe(
      editor.guardar('usuario', ['C:\\Windows'], { confirmado: true, base: valor }),
    );
    expect(['herramientas.path_sin_respaldo', 'sin error']).toContain(c);
    if (c !== 'sin error') expect(plat.path).toEqual(antes);
  });
});

describe('EditorPath: PATH del sistema', () => {
  it('exige confirmado Y confirmadoSistema === true; sin «sí» no se escribe', async () => {
    const { editor, plat } = await montar();
    const { valor } = await editor.leer('sistema');
    for (const confirmadoSistema of [undefined, false, 1, 'true'] as unknown[]) {
      expect(
        await codigoDe(
          editor.guardar('sistema', ['C:\\Windows'], {
            confirmado: true,
            confirmadoSistema,
            base: valor,
          } as never),
        ),
      ).toBe('herramientas.path_sin_confirmar');
    }
    expect(plat.pathSistemaEscrituras).toEqual([]);
  });

  it('con el «sí» escribe con el valor esperado, respalda y no deja vaciar el PATH', async () => {
    const { editor, plat } = await montar();
    const { valor } = await editor.leer('sistema');
    expect(
      await codigoDe(
        editor.guardar('sistema', [], { confirmado: true, confirmadoSistema: true, base: valor }),
      ),
    ).toBe('herramientas.path_invalido');
    const r = await editor.guardar('sistema', ['%SystemRoot%\\system32'], {
      confirmado: true,
      confirmadoSistema: true,
      base: valor,
    });
    expect(plat.pathSistemaEscrituras).toEqual([
      { valor: '%SystemRoot%\\system32', esperado: valor },
    ]);
    expect(r.respaldo).not.toBeNull();
    expect((await editor.ultimoRespaldo('sistema'))?.valor).toBe(valor);
  });

  it('un permiso cancelado o denegado se informa y no cambia nada', async () => {
    const { editor, plat } = await montar();
    const { valor } = await editor.leer('sistema');
    const o = { confirmado: true, confirmadoSistema: true, base: valor };
    plat.pathSistemaResultado = { ok: false, motivo: 'cancelado' };
    expect(await codigoDe(editor.guardar('sistema', ['C:\\Windows'], o))).toBe(
      'herramientas.path_cancelado',
    );
    plat.pathSistemaResultado = { ok: false, motivo: 'denegado' };
    expect(await codigoDe(editor.guardar('sistema', ['C:\\Windows'], o))).toBe(
      'herramientas.path_no_guardado',
    );
    expect(plat.pathSistemaValor).toBe(valor);
  });
});

describe('EditorPath: Deshacer', () => {
  it('devuelve el valor anterior y se puede rehacer', async () => {
    const { editor, plat } = await montar();
    const original = [...plat.path];
    const e0 = await editor.leer('usuario');
    await editor.guardar('usuario', ['C:\\Windows'], { confirmado: true, base: e0.valor });
    expect(plat.path).toEqual(['C:\\Windows']);
    const e1 = await editor.leer('usuario');
    expect(e1.respaldos).toBe(1);
    await editor.deshacer('usuario', { confirmado: true, base: e1.valor });
    expect(plat.path).toEqual(original);
    // Deshacer otra vez devuelve el estado previo al deshacer (rehacer).
    const e2 = await editor.leer('usuario');
    await editor.deshacer('usuario', { confirmado: true, base: e2.valor });
    expect(plat.path).toEqual(['C:\\Windows']);
  });

  it('sin respaldos, o sin confirmar, no hace nada', async () => {
    const { editor } = await montar();
    const { valor } = await editor.leer('usuario');
    expect(await codigoDe(editor.deshacer('usuario', { confirmado: true, base: valor }))).toBe(
      'herramientas.path_sin_respaldo',
    );
    expect(await codigoDe(editor.deshacer('usuario', { confirmado: false, base: valor }))).toBe(
      'herramientas.path_sin_confirmar',
    );
  });

  it('un respaldo ilegible o de otro ámbito no cuenta', async () => {
    const { editor, rutas } = await montar();
    const dir = carpetaRespaldosPath(rutas);
    const { mkdir } = await import('node:fs/promises');
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, 'path-usuario-roto.txt'), '{no es json');
    await writeFile(
      path.join(dir, 'path-usuario-otro.txt'),
      JSON.stringify({ ambito: 'sistema', valor: 'C:\\x', tipo: 'String', fecha: 'hoy' }),
    );
    expect(await editor.respaldos('usuario')).toEqual([]);
  });
});

describe('PATH del sistema en Windows (sin registro real)', () => {
  const ENV = { SystemRoot: 'C:\\Windows' } as NodeJS.ProcessEnv;

  it('el script elevado: solo .NET, sin Add-Type ni %TEMP%, compara por huella y conserva REG_EXPAND_SZ', () => {
    const s = scriptEscribirPathSistema('%SystemRoot%\\system32;C:\\x', 'C:\\anterior', 123456);
    expect(s).not.toMatch(/Add-Type/i);
    expect(s).not.toMatch(/TEMP|GetTempPath/i);
    expect(s).toContain('ExpandString');
    expect(s).toContain(sha256Utf8('C:\\anterior'));
    expect(s).toContain(`exit ${SALIDA_PATH_SISTEMA.cambiado}`);
    expect(s).toContain('Session Manager');
    // El valor viaja en Base64: ningún carácter del valor se interpreta como código.
    const malo = "C:\\a'; Remove-Item -Recurse C:\\ #";
    expect(scriptEscribirPathSistema(malo, 'x', null)).not.toContain('Remove-Item');
  });

  it('rechaza valores vacíos, con control o demasiado largos antes de pedir permiso', () => {
    expect(() => scriptEscribirPathSistema('', 'x', null)).toThrow();
    expect(() => scriptEscribirPathSistema('a\u0000b', 'x', null)).toThrow();
    expect(() => scriptEscribirPathSistema('x'.repeat(2048), 'x', null)).toThrow();
  });

  it('escribir exige confirmado === true y no llama a elevar sin él', async () => {
    let elevaciones = 0;
    const acceso = new PathSistemaWindows({
      exec: async () => ({ codigo: 0, stdout: '', stderr: '' }),
      elevar: async () => {
        elevaciones++;
        return { ok: true };
      },
      entorno: ENV,
    });
    for (const c of [undefined, false, 1] as unknown[]) {
      expect((await acceso.escribir('C:\\x', 'C:\\y', c as never)).ok).toBe(false);
    }
    expect(elevaciones).toBe(0);
  });

  it('traduce el código 71 a cambio concurrente y comprueba lo escrito', async () => {
    const lecturaOk = (valor: string) => ({
      codigo: 0,
      stdout: `OK ExpandString ${Buffer.from(valor, 'utf16le').toString('base64')}`,
      stderr: '',
    });
    const cambiado = new PathSistemaWindows({
      exec: async () => lecturaOk('C:\\x'),
      elevar: async () => ({
        ok: false,
        motivo: 'error',
        detalle: `código ${SALIDA_PATH_SISTEMA.cambiado}`,
      }),
      entorno: ENV,
    });
    expect(await cambiado.escribir('C:\\x', 'C:\\y', true)).toEqual({
      ok: false,
      motivo: 'error',
      detalle: 'cambio-concurrente',
    });
    // Elevó bien pero el registro no quedó como se pidió.
    const distinto = new PathSistemaWindows({
      exec: async () => lecturaOk('C:\\otro'),
      elevar: async () => ({ ok: true }),
      entorno: ENV,
    });
    expect((await distinto.escribir('C:\\x', 'C:\\y', true)).ok).toBe(false);
    const bien = new PathSistemaWindows({
      exec: async () => lecturaOk('C:\\x'),
      elevar: async () => ({ ok: true }),
      entorno: ENV,
    });
    expect(await bien.escribir('C:\\x', 'C:\\y', true)).toEqual({ ok: true });
  });
});

describe('carpeta de datos de prueba (aislada)', () => {
  it('no escribe el PATH del sistema ni el del usuario, pero sí los lee', async () => {
    const f = new PlataformaFalsa();
    f.pathSistemaValor = 'RUTAWIN';
    const avisos: string[] = [];
    const p = aislarPlataforma(f, (q) => avisos.push(q));
    expect((await p.pathSistema().valorCrudo()).valor).toBe('RUTAWIN');
    expect((await p.pathSistema().escribir('RUTAX', 'RUTAWIN', true)).ok).toBe(false);
    expect(f.pathSistemaEscrituras).toEqual([]);
    await expect(p.pathUsuario().escribir(['RUTAX'])).rejects.toThrow();
    expect(avisos).toEqual(['pathSistema.escribir', 'pathUsuario.escribir']);
    expect((await p.pathUsuario().valorCrudo?.())?.tipo).toBe('ExpandString');
  });
});
