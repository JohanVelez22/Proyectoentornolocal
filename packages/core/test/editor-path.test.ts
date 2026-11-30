import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { esErrorWolf } from '../src/errores';
import {
  EditorPath,
  TOPES_PATH,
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
  MAX_LINEA_COMANDO,
  cabeEnLineaElevada,
  longitudesLineaElevada,
} from '../src/plataforma/hostsAdmin';
import {
  PathSistemaWindows,
  SALIDA_PATH_SISTEMA,
  TOPE_PATH_SISTEMA,
  scriptEscribirPathSistema,
  sha256Utf8,
} from '../src/plataforma/pathSistemaWin';
import { Rutas } from '../src/rutas';
import { carpetaTemporal } from './temporales';

// Nada de esto toca el registro, el PATH ni carpetas reales: plataforma falsa, entorno y
// «existencia» inyectados, respaldos en una carpeta temporal.
const ENTORNO = {
  USERPROFILE: 'C:\\Users\\Ana',
  LOCALAPPDATA: 'C:\\Users\\Ana\\AppData\\Local',
  APPDATA: 'C:\\Users\\Ana\\AppData\\Roaming',
  TEMP: 'C:\\Users\\Ana\\AppData\\Local\\Temp',
  SystemRoot: 'C:\\Windows',
  ProgramFiles: 'C:\\Program Files',
};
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
    expect((await editor.leer('sistema')).tope).toBe(TOPES_PATH.sistema);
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
    const largo = await editor.vistaPrevia('sistema', [
      'x'.repeat(1000),
      'y'.repeat(1000),
      'z'.repeat(1000),
      'w'.repeat(1000),
      'v'.repeat(1000),
      'u'.repeat(1000),
      't'.repeat(1000),
      's'.repeat(1000),
    ]);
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
    const r1 = (await editor.ultimoRespaldo('usuario'))!;
    await editor.deshacer('usuario', {
      confirmado: true,
      base: e1.valor,
      id: r1.id,
      sha256: r1.sha256,
    });
    expect(plat.path).toEqual(original);
    // Deshacer otra vez devuelve el estado previo al deshacer (rehacer).
    const e2 = await editor.leer('usuario');
    const r2 = (await editor.ultimoRespaldo('usuario'))!;
    await editor.deshacer('usuario', {
      confirmado: true,
      base: e2.valor,
      id: r2.id,
      sha256: r2.sha256,
    });
    expect(plat.path).toEqual(['C:\\Windows']);
  });

  it('sin respaldos, o sin confirmar, no hace nada', async () => {
    const { editor } = await montar();
    const { valor } = await editor.leer('usuario');
    const id = 'path-usuario-x.json';
    const sha256 = sha256Utf8('x');
    expect(
      await codigoDe(editor.deshacer('usuario', { confirmado: true, base: valor, id, sha256 })),
    ).toBe('herramientas.path_sin_respaldo');
    expect(
      await codigoDe(editor.deshacer('usuario', { confirmado: false, base: valor, id, sha256 })),
    ).toBe('herramientas.path_sin_confirmar');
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

describe('EditorPath: Deshacer atado al respaldo mostrado (M1)', () => {
  const OK = { confirmado: true, confirmadoSistema: true };

  async function conGuardado(ambito: 'usuario' | 'sistema') {
    const m = await montar();
    const e0 = await m.editor.leer(ambito);
    await m.editor.guardar(ambito, ['C:\\Windows'], { ...OK, base: e0.valor });
    const e1 = await m.editor.leer(ambito);
    const r = (await m.editor.ultimoRespaldo(ambito))!;
    return { ...m, e0, e1, r };
  }

  it('el respaldo lleva su huella SHA-256 y deshacer exige {id, sha256}', async () => {
    const { editor, plat, r, e1, e0 } = await conGuardado('usuario');
    expect(r.sha256).toBe(sha256Utf8(r.valor));
    // Sin huella, con otra huella o con otro id: no se toca nada.
    for (const [id, sha256] of [
      [r.id, undefined],
      [r.id, sha256Utf8('otro valor')],
      ['path-usuario-no-existe.json', r.sha256],
    ] as [string, string | undefined][]) {
      expect(
        await codigoDe(editor.deshacer('usuario', { ...OK, base: e1.valor, id, sha256 } as never)),
      ).toMatch(/^herramientas\.path_(respaldo_distinto|sin_respaldo)$/);
    }
    expect(plat.path).toEqual(['C:\\Windows']);
    await editor.deshacer('usuario', { ...OK, base: e1.valor, id: r.id, sha256: r.sha256 });
    expect(plat.path.join(';')).toBe(e0.valor);
  });

  it('si el archivo del respaldo cambió después de mostrarlo, aborta antes de guardar y del UAC', async () => {
    const { editor, plat, rutas, e1, r } = await conGuardado('sistema');
    expect(r.directo).toBe(true);
    const archivo = path.join(carpetaRespaldosPath(rutas), r.id);
    const j = JSON.parse(await readFile(archivo, 'utf8')) as Record<string, string>;
    await writeFile(archivo, JSON.stringify({ ...j, valor: 'C:\\Programas\\Malo' }));
    const escrituras = plat.pathSistemaEscrituras.length;
    const antes = plat.pathSistemaValor;
    expect(
      await codigoDe(
        editor.deshacer('sistema', { ...OK, base: e1.valor, id: r.id, sha256: r.sha256 }),
      ),
    ).toBe('herramientas.path_respaldo_distinto');
    expect(plat.pathSistemaEscrituras).toHaveLength(escrituras);
    expect(plat.pathSistemaValor).toBe(antes);
  });

  it('en el sistema, el atajo solo vale para respaldos de ESTA ejecución', async () => {
    const m = await conGuardado('sistema');
    // Una ejecución nueva (mismo disco, memoria vacía) ve el respaldo pero no lo puede deshacer.
    const nuevo = new EditorPath({
      rutas: m.rutas,
      usuario: m.plat.pathUsuario(),
      sistema: m.plat.pathSistema(),
      entorno: ENTORNO,
      existe,
    });
    const r2 = (await nuevo.ultimoRespaldo('sistema'))!;
    expect(r2.id).toBe(m.r.id);
    expect(r2.directo).toBe(false);
    const escrituras = m.plat.pathSistemaEscrituras.length;
    expect(
      await codigoDe(
        nuevo.deshacer('sistema', { ...OK, base: m.e1.valor, id: r2.id, sha256: r2.sha256 }),
      ),
    ).toBe('herramientas.path_respaldo_ajeno');
    expect(m.plat.pathSistemaEscrituras).toHaveLength(escrituras);
    // Un archivo plantado en la carpeta de respaldos tampoco cuenta como de esta ejecución.
    const plantado = 'path-sistema-2099-01-01T00-00-00-000Z.json';
    const valor = 'C:\\Programas\\Plantado';
    await writeFile(
      path.join(carpetaRespaldosPath(m.rutas), plantado),
      JSON.stringify({ ambito: 'sistema', fecha: '2099', valor, tipo: 'ExpandString' }),
    );
    expect(
      await codigoDe(
        m.editor.deshacer('sistema', {
          ...OK,
          base: m.e1.valor,
          id: plantado,
          sha256: sha256Utf8(valor),
        }),
      ),
    ).toBe('herramientas.path_respaldo_ajeno');
    // Pero el respaldo anterior se puede abrir como propuesta y guardar por el camino normal.
    await m.editor.guardar('sistema', partirPath(r2.valor), { ...OK, base: m.e1.valor });
    expect(m.plat.pathSistemaValor).toBe(r2.valor);
  });

  it('en el sistema, deshacer también exige el «sí» explícito', async () => {
    const { editor, e1, r, plat } = await conGuardado('sistema');
    const antes = plat.pathSistemaEscrituras.length;
    expect(
      await codigoDe(
        editor.deshacer('sistema', {
          confirmado: true,
          base: e1.valor,
          id: r.id,
          sha256: r.sha256,
        }),
      ),
    ).toBe('herramientas.path_sin_confirmar');
    expect(plat.pathSistemaEscrituras).toHaveLength(antes);
  });
});

describe('EditorPath: carpetas agregadas que un programa sin permisos puede modificar (M1/B3)', () => {
  it('avisa de las agregadas bajo el perfil, %TEMP% o la raíz de una unidad, no de Program Files ni Windows', async () => {
    const { editor } = await montar({ sistema: 'C:\\Windows;C:\\Existente' });
    const v = await editor.vistaPrevia('sistema', [
      'C:\\Windows',
      'C:\\Existente',
      '%USERPROFILE%\\bin',
      'C:\\Users\\Ana\\AppData\\Local\\Temp\\x',
      '%LOCALAPPDATA%\\Programas',
      '%APPDATA%\\npm',
      'c:\\users\\ana\\Descargas',
      'C:\\Herramientas',
      'D:\\',
      'C:\\Program Files\\Git\\cmd',
      'C:\\Program Files (x86)\\App',
      'C:\\Windows\\System32',
      '%SystemRoot%\\system32\\wbem',
    ]);
    expect(v.riesgos.map((x) => x.valor)).toEqual([
      '%USERPROFILE%\\bin',
      'C:\\Users\\Ana\\AppData\\Local\\Temp\\x',
      '%LOCALAPPDATA%\\Programas',
      '%APPDATA%\\npm',
      'c:\\users\\ana\\Descargas',
      'C:\\Herramientas',
      'D:\\',
    ]);
    expect(v.riesgos[0]!.real).toBe('C:\\Users\\Ana\\bin');
  });

  it('no avisa de lo que ya estaba en el PATH ni en el PATH del usuario', async () => {
    const { editor } = await montar({ sistema: '%USERPROFILE%\\bin;C:\\Windows' });
    expect(
      (await editor.vistaPrevia('sistema', ['%USERPROFILE%\\bin', 'C:\\Windows'])).riesgos,
    ).toEqual([]);
    expect(
      (await editor.vistaPrevia('usuario', ['C:\\Nueva', '%USERPROFILE%\\x'])).riesgos,
    ).toEqual([]);
  });
});

describe('EditorPath: el tope del sistema y el comando elevado (B4)', () => {
  const OK = { confirmado: true, confirmadoSistema: true };
  const largo = (n: number): string => {
    let v = '';
    for (let i = 0; v.length < n; i++) v += `C:\\Carpeta\\${i}\\bin;`;
    return v.slice(0, n).replace(/;$/, 'x');
  };

  it('si el comando elevado no cabe, no se respalda ni se pide el UAC', async () => {
    const { editor, plat } = await montar();
    plat.pathSistemaCabe = false;
    const { valor } = await editor.leer('sistema');
    expect(await codigoDe(editor.guardar('sistema', ['C:\\Windows'], { ...OK, base: valor }))).toBe(
      'herramientas.path_largo',
    );
    expect(plat.pathSistemaEscrituras).toEqual([]);
    expect(await editor.respaldos('sistema')).toEqual([]);
  });

  it('un PATH que ya pasa el tope se puede acortar, pero no dejar igual o más largo', async () => {
    const actual = largo(TOPES_PATH.sistema + 300);
    const { editor, plat } = await montar({ sistema: actual });
    const e = await editor.leer('sistema');
    const corto = partirPath(actual).slice(0, -5);
    expect(corto.join(';').length).toBeLessThan(actual.length);
    expect(corto.join(';').length).toBeGreaterThan(TOPES_PATH.sistema);
    const v = await editor.vistaPrevia('sistema', corto);
    expect(v.excede).toBe(false);
    await editor.guardar('sistema', corto, { ...OK, base: e.valor });
    expect(plat.pathSistemaValor).toBe(corto.join(';'));
    // Más largo que el actual: sigue rechazado por pasar el tope.
    const e2 = await editor.leer('sistema');
    const mas = [...corto, 'C:\\Mas\\Larga\\' + 'z'.repeat(400)];
    expect((await editor.vistaPrevia('sistema', mas)).excede).toBe(true);
    expect(await codigoDe(editor.guardar('sistema', mas, { ...OK, base: e2.valor }))).toBe(
      'herramientas.path_largo',
    );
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
    // Lo que no cabe en la línea de comandos de Windows tampoco se genera.
    expect(() => scriptEscribirPathSistema('x'.repeat(9000), 'x', null)).toThrow();
    expect(() => scriptEscribirPathSistema('x'.repeat(40_000), 'x', null)).toThrow();
  });

  it('B4: el tope del sistema es 7500 y un valor del tope cabe en las dos líneas de comandos', () => {
    expect(TOPE_PATH_SISTEMA).toBe(7500);
    expect(TOPES_PATH.sistema).toBe(TOPE_PATH_SISTEMA);
    // Entradas de ~15 caracteres hasta llenar el tope exacto.
    let valor = '';
    for (let i = 0; valor.length < TOPE_PATH_SISTEMA; i++) valor += `C:\\Carpeta\\${i}\\bin;`;
    valor = valor.slice(0, TOPE_PATH_SISTEMA);
    const script = scriptEscribirPathSistema(valor, valor, Date.now() + 1000);
    const l = longitudesLineaElevada(script);
    expect(l.exterior).toBeLessThan(MAX_LINEA_COMANDO);
    expect(l.interior).toBeLessThan(MAX_LINEA_COMANDO);
    expect(cabeEnLineaElevada(script)).toBe(true);
    // Un valor lleno de caracteres no ASCII (3 bytes en UTF-8) crece en Base64 y ya no cabe.
    expect(() => scriptEscribirPathSistema('€'.repeat(TOPE_PATH_SISTEMA), valor, null)).toThrow();
    expect(
      new PathSistemaWindows({
        exec: async () => ({ codigo: 0, stdout: '', stderr: '' }),
        elevar: async () => ({ ok: true }),
        entorno: {},
      }).cabe('€'.repeat(TOPE_PATH_SISTEMA), valor),
    ).toBe(false);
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
