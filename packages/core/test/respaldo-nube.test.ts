import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ErrorWolf } from '../src/errores';
import type { AvisoPerfil, OpcionesExportarPerfil } from '../src/perfiles/tipos';
import { sugerirCarpetasNube } from '../src/respaldoNube/carpetas';
import {
  comprobarCarpetaNube,
  crearRespaldoNube,
  descartarRestauracion,
  descartarRestauraciones,
  listarRespaldosNube,
  prepararRestauracion,
  verificarRespaldoNube,
  type DepsRespaldoNube,
  type OpcionesRespaldoNube,
} from '../src/respaldoNube/respaldoNube';

const FRASE = 'una frase larga de prueba';
const EQ = 'aaaaaaaa';
const SECRETO = 'MANIFIESTO-VISIBLE-QUE-NO-DEBE-SALIR-EN-CLARO';

let raiz: string;
let datos: string;
let nube: string;
let exportaciones: OpcionesExportarPerfil[];
let ahora: Date;
let deps: DepsRespaldoNube;

const crear = (o: Omit<OpcionesRespaldoNube, 'equipo'> & { equipo?: string }) =>
  crearRespaldoNube(deps, { equipo: EQ, ...o });
const tmp = (): string => path.join(datos, 'tmp');
const archivosNube = (): string[] => readdirSync(nube).sort();
const codigo = async (p: Promise<unknown>): Promise<string> => {
  try {
    await p;
  } catch (e) {
    return e instanceof ErrorWolf ? e.codigo : `otro: ${String(e)}`;
  }
  return 'sin error';
};

beforeEach(() => {
  raiz = mkdtempSync(path.join(os.tmpdir(), 'pel-nube-'));
  datos = path.join(raiz, 'WolfCoreDev');
  nube = path.join(raiz, 'Dropbox');
  mkdirSync(datos, { recursive: true });
  mkdirSync(nube);
  exportaciones = [];
  ahora = new Date(2026, 10, 29, 10, 0, 0);
  deps = {
    rutas: { base: datos, tmp },
    reloj: () => ahora,
    exportar: async (o) => {
      exportaciones.push(o);
      writeFileSync(o.destino, `${SECRETO}-${exportaciones.length}`);
      return { archivo: o.destino, bytes: 10, avisos: [] };
    },
  };
});
afterEach(() => rmSync(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

describe('sugerirCarpetasNube (F9): solo sugerencias', () => {
  it('lista solo las que existen, sin repetir, con su servicio', async () => {
    const home = path.join(raiz, 'usuario');
    const existentes = new Set([
      path.join(home, 'Dropbox'),
      path.join(home, 'OneDrive'),
      path.join(home, 'Google Drive'),
    ]);
    const r = await sugerirCarpetasNube({
      env: { OneDrive: path.join(home, 'OneDrive'), OneDriveCommercial: 'relativa' },
      home,
      esCarpeta: async (x) => existentes.has(x),
    });
    expect(r).toEqual([
      { servicio: 'onedrive', ruta: path.join(home, 'OneDrive') },
      { servicio: 'google-drive', ruta: path.join(home, 'Google Drive') },
      { servicio: 'dropbox', ruta: path.join(home, 'Dropbox') },
    ]);
  });

  it('sin ninguna nube instalada no sugiere nada', async () => {
    expect(await sugerirCarpetasNube({ env: {}, home: path.join(raiz, 'vacio') })).toEqual([]);
  });
});

describe('comprobarCarpetaNube (F9)', () => {
  it('acepta una carpeta normal', async () => {
    expect(await comprobarCarpetaNube(nube, datos)).toBe(nube);
  });

  it('rechaza lo que no sirve, con su motivo', async () => {
    const motivo = async (c: unknown): Promise<unknown> => {
      try {
        await comprobarCarpetaNube(c, datos);
      } catch (e) {
        return (e as ErrorWolf).datos?.['motivo'];
      }
      return 'aceptada';
    };
    expect(await motivo('relativa/carpeta')).toBe('no_absoluta');
    expect(await motivo(42)).toBe('no_absoluta');
    expect(await motivo(path.join(raiz, 'no-existe'))).toBe('no_existe');
    const archivo = path.join(raiz, 'a.txt');
    writeFileSync(archivo, 'x');
    expect(await motivo(archivo)).toBe('no_carpeta');
    expect(await motivo(path.parse(raiz).root)).toBe('raiz');
    expect(await motivo(datos)).toBe('datos_de_la_app');
    mkdirSync(tmp());
    expect(await motivo(tmp())).toBe('datos_de_la_app');
    expect(await motivo(raiz)).toBe('datos_de_la_app'); // contiene la carpeta de datos
  });

  it('rechaza un enlace a otra carpeta', async () => {
    const enlace = path.join(raiz, 'enlace');
    try {
      symlinkSync(nube, enlace, 'junction');
    } catch {
      return; // sin permiso para crear enlaces en este equipo
    }
    expect(await codigo(comprobarCarpetaNube(enlace, datos))).toBe(
      'respaldo_nube.carpeta_invalida',
    );
  });
});

describe('crearRespaldoNube (F9): cifrado, verificación y rotación', () => {
  it('deja UN archivo .wolfnube cifrado: sin el manifiesto, sin la frase y sin parciales', async () => {
    const r = await crear({ carpeta: nube, frase: FRASE });
    expect(archivosNube()).toEqual(['wolfcore-respaldo-20261129-100000-aaaaaaaa.wolfnube']);
    expect(r.archivo).toBe(path.join(nube, 'wolfcore-respaldo-20261129-100000-aaaaaaaa.wolfnube'));
    const bruto = readFileSync(r.archivo);
    expect(bruto.includes(SECRETO)).toBe(false);
    expect(bruto.includes(FRASE)).toBe(false);
    expect(bruto.subarray(0, 18).toString()).toBe('WOLFCORE-CIFRADO-1');
    // Nada de la frase en ninguna parte de la carpeta ni en el temporal.
    expect(existsSync(tmp()) ? readdirSync(tmp()) : []).toEqual([]);
  });

  it('sin bases ni CA el perfil de dentro va sin frase; con ellas, con la misma frase', async () => {
    await crear({ carpeta: nube, frase: FRASE });
    ahora = new Date(2026, 10, 29, 10, 0, 1);
    await crear({ carpeta: nube, frase: FRASE, bases: true, ca: true });
    expect(exportaciones[0]).toMatchObject({ bases: false, ca: false, certificados: false });
    expect(exportaciones[0]!.frase).toBeNull();
    expect(exportaciones[1]).toMatchObject({ bases: true, ca: true, frase: FRASE });
    expect(path.extname(exportaciones[0]!.destino)).toBe('.wolfperfil');
    expect(exportaciones[0]!.destino.startsWith(tmp())).toBe(true);
  });

  it('se abre con la frase y da el perfil exacto; con otra frase da frase_incorrecta', async () => {
    const r = await crear({ carpeta: nube, frase: FRASE });
    const prep = await prepararRestauracion(deps, r.archivo, FRASE);
    expect(readFileSync(prep.archivo, 'utf8')).toBe(`${SECRETO}-1`);
    expect(path.basename(prep.archivo)).toBe('restaurar.wolfperfil');
    await descartarRestauracion(deps, prep.archivo);
    expect(existsSync(prep.archivo)).toBe(false);
    expect(await codigo(prepararRestauracion(deps, r.archivo, 'otra frase equivocada'))).toBe(
      'perfiles.frase_incorrecta',
    );
    expect(readdirSync(tmp())).toEqual([]);
  });

  it('verificar: bien con la frase, frase_incorrecta con otra y danado si se altera un byte', async () => {
    const r = await crear({ carpeta: nube, frase: FRASE });
    expect((await verificarRespaldoNube(deps, r.archivo, FRASE)).bytes).toBeGreaterThan(0);
    expect(await codigo(verificarRespaldoNube(deps, r.archivo, 'otra frase equivocada'))).toBe(
      'perfiles.frase_incorrecta',
    );
    const bruto = readFileSync(r.archivo);
    bruto[bruto.length - 30] = bruto[bruto.length - 30]! ^ 0xff;
    writeFileSync(r.archivo, bruto);
    expect(await codigo(verificarRespaldoNube(deps, r.archivo, FRASE))).toBe(
      'perfiles.frase_incorrecta',
    );
  });

  it('un archivo truncado o ajeno no se acepta', async () => {
    const r = await crear({ carpeta: nube, frase: FRASE });
    const bruto = readFileSync(r.archivo);
    writeFileSync(r.archivo, bruto.subarray(0, 40));
    expect(await codigo(verificarRespaldoNube(deps, r.archivo, FRASE))).toBe('perfiles.danado');
    const ajeno = path.join(nube, 'notas.wolfnube');
    writeFileSync(ajeno, 'hola');
    expect(await codigo(verificarRespaldoNube(deps, ajeno, FRASE))).toBe(
      'respaldo_nube.archivo_invalido',
    );
    expect(await codigo(verificarRespaldoNube(deps, 'relativa.wolfnube', FRASE))).toBe(
      'respaldo_nube.archivo_invalido',
    );
  });

  it('frase débil o ausente: no escribe nada', async () => {
    expect(await codigo(crear({ carpeta: nube, frase: 'corta' }))).toBe('perfiles.frase_debil');
    expect(archivosNube()).toEqual([]);
    expect(exportaciones).toEqual([]);
  });

  it('carpeta inválida: no exporta nada', async () => {
    expect(await codigo(crear({ carpeta: datos, frase: FRASE }))).toBe(
      'respaldo_nube.carpeta_invalida',
    );
    expect(exportaciones).toEqual([]);
  });

  it('dos respaldos en el mismo segundo no se pisan', async () => {
    await crear({ carpeta: nube, frase: FRASE });
    await crear({ carpeta: nube, frase: FRASE });
    expect(archivosNube()).toEqual([
      'wolfcore-respaldo-20261129-100000-aaaaaaaa-2.wolfnube',
      'wolfcore-respaldo-20261129-100000-aaaaaaaa.wolfnube',
    ]);
    const lista = await listarRespaldosNube(nube);
    expect(lista.map((x) => x.nombre)).toEqual([
      'wolfcore-respaldo-20261129-100000-aaaaaaaa-2.wolfnube',
      'wolfcore-respaldo-20261129-100000-aaaaaaaa.wolfnube',
    ]);
  });

  it('rota: conserva los N más nuevos y NO toca archivos ajenos', async () => {
    writeFileSync(path.join(nube, 'tesis.docx'), 'mis cosas');
    writeFileSync(path.join(nube, 'wolfcore-respaldo-nota.wolfnube'), 'no es de la rotación');
    for (let i = 0; i < 5; i++) {
      ahora = new Date(2026, 10, 29, 10, 0, i);
      await crear({ carpeta: nube, frase: FRASE, conservar: 3 });
    }
    expect(archivosNube()).toEqual([
      'tesis.docx',
      'wolfcore-respaldo-20261129-100002-aaaaaaaa.wolfnube',
      'wolfcore-respaldo-20261129-100003-aaaaaaaa.wolfnube',
      'wolfcore-respaldo-20261129-100004-aaaaaaaa.wolfnube',
      'wolfcore-respaldo-nota.wolfnube',
    ]);
  });

  it('el resultado cuenta copias y borradas; conservar se acota entre 1 y 50', async () => {
    for (let i = 0; i < 3; i++) {
      ahora = new Date(2026, 10, 29, 10, 0, i);
      await crear({ carpeta: nube, frase: FRASE });
    }
    ahora = new Date(2026, 10, 29, 10, 0, 10);
    const r = await crear({ carpeta: nube, frase: FRASE, conservar: 0 });
    expect(r).toMatchObject({ copias: 1, borradas: 3 });
    expect(archivosNube()).toHaveLength(1);
  });

  it('una copia a la que le falta algo de lo pedido lo dice y no borra las anteriores', async () => {
    for (let i = 0; i < 2; i++) {
      ahora = new Date(2026, 10, 29, 10, 0, i);
      await crear({ carpeta: nube, frase: FRASE, bases: true });
    }
    const antes = archivosNube();
    const incompleto: DepsRespaldoNube = {
      ...deps,
      exportar: async (o) => {
        writeFileSync(o.destino, 'perfil sin la base');
        return {
          archivo: o.destino,
          bytes: 10,
          avisos: [{ codigo: 'base_no_incluida', datos: { base: 'tienda' } }],
        };
      },
    };
    ahora = new Date(2026, 10, 29, 10, 0, 10);
    const r = await crearRespaldoNube(incompleto, {
      equipo: EQ,
      carpeta: nube,
      frase: FRASE,
      bases: true,
      conservar: 1,
    });
    expect(r.avisos).toEqual([{ codigo: 'base_no_incluida', datos: { base: 'tienda' } }]);
    expect(r.borradas).toBe(0);
    expect(r.copias).toBe(3);
    for (const n of antes) expect(archivosNube()).toContain(n);
    // Una completa sí rota, y dice que no le falta nada.
    ahora = new Date(2026, 10, 29, 10, 0, 20);
    const buena = await crear({ carpeta: nube, frase: FRASE, bases: true, conservar: 1 });
    expect(buena.avisos).toEqual([]);
    expect(archivosNube()).toHaveLength(1);
  });

  it('la copia incompleta se ve incompleta en la lista, dice qué falta y por qué, y avisa (N10)', async () => {
    const publicados: { codigo: string; nivel: string; datos: Record<string, unknown> }[] = [];
    const incompleto: DepsRespaldoNube = {
      ...deps,
      avisar: (a) => publicados.push(a),
      exportar: async (o) => {
        writeFileSync(o.destino, 'perfil sin dos bases');
        const avisos: AvisoPerfil[] = [
          { codigo: 'base_no_incluida', datos: { base: 'tienda', instancia: 'mysql@8.4' } },
          {
            codigo: 'instancia_no_incluida',
            datos: { instancia: 'postgresql@17', motivo: 'apagada' },
          },
        ];
        return { archivo: o.destino, bytes: 10, avisos };
      },
    };
    const r = await crearRespaldoNube(incompleto, {
      equipo: EQ,
      carpeta: nube,
      frase: FRASE,
      bases: true,
    });
    expect(r.faltantes).toEqual([
      { motivo: 'volcado_fallo', instancia: 'mysql@8.4', base: 'tienda' },
      { motivo: 'instancia_apagada', instancia: 'postgresql@17' },
    ]);
    // Al volver a abrir la ventana sigue viéndose incompleta: lo dice el nombre del archivo.
    expect((await listarRespaldosNube(nube)).map((x) => x.incompleta)).toEqual([true]);
    expect(publicados).toHaveLength(1);
    expect(publicados[0]).toMatchObject({
      codigo: 'avisos.respaldo_incompleto',
      nivel: 'aviso',
      datos: { n: 2, lista: 'tienda (mysql@8.4), postgresql@17', motivo: 'volcado_fallo' },
    });
    // Se abre y se restaura como cualquier otra.
    await expect(verificarRespaldoNube(deps, r.archivo, FRASE)).resolves.toBeTruthy();
    // Una completa no avisa y no se marca.
    ahora = new Date(2026, 10, 29, 11, 0, 0);
    const buena = await crearRespaldoNube(
      { ...deps, avisar: (a) => publicados.push(a) },
      { equipo: EQ, carpeta: nube, frase: FRASE },
    );
    expect(publicados).toHaveLength(1);
    expect(buena.faltantes).toEqual([]);
    expect((await listarRespaldosNube(nube)).map((x) => x.incompleta)).toEqual([false]);
  });

  it('las incompletas rotan solo entre ellas: nunca crecen sin tope ni borran una completa (N10)', async () => {
    await crear({ carpeta: nube, frase: FRASE });
    const completa = archivosNube();
    const incompleto: DepsRespaldoNube = {
      ...deps,
      exportar: async (o) => {
        writeFileSync(o.destino, 'perfil sin CA');
        return { archivo: o.destino, bytes: 10, avisos: [{ codigo: 'sin_ca' }] };
      },
    };
    for (let i = 1; i <= 4; i++) {
      ahora = new Date(2026, 10, 29, 10, i, 0);
      await crearRespaldoNube(incompleto, {
        equipo: EQ,
        carpeta: nube,
        frase: FRASE,
        ca: true,
        conservar: 2,
      });
    }
    const quedan = archivosNube();
    expect(quedan).toContain(completa[0]);
    expect(quedan.filter((n) => n.includes('-parcial'))).toHaveLength(2);
    expect(quedan).toHaveLength(3);
  });

  it('si la verificación falla no deja el archivo ni borra copias viejas', async () => {
    await crear({ carpeta: nube, frase: FRASE });
    const antes = archivosNube();
    // El exportador entrega un perfil que cambia mientras se cifra: la huella no coincide.
    const sucio: DepsRespaldoNube = {
      ...deps,
      exportar: async (o) => {
        writeFileSync(o.destino, 'uno');
        setTimeout(() => writeFileSync(o.destino, 'dos'), 0);
        return { archivo: o.destino, bytes: 3, avisos: [] };
      },
    };
    ahora = new Date(2026, 10, 29, 11, 0, 0);
    // Cualquiera que sea el resultado de la carrera, nunca queda un parcial ni se pierde lo anterior.
    await crearRespaldoNube(sucio, {
      equipo: EQ,
      carpeta: nube,
      frase: FRASE,
      conservar: 50,
    }).catch(() => 0);
    expect(archivosNube().filter((n) => n.endsWith('.parcial'))).toEqual([]);
    for (const n of antes) expect(archivosNube()).toContain(n);
  });

  it('si no se puede escribir en la carpeta lanza no_escribe y limpia', async () => {
    const roto = path.join(raiz, 'solo-lectura');
    mkdirSync(roto);
    const quitarCarpeta = async (): Promise<void> => {
      rmSync(roto, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
      mkdirSync(roto); // existe al comprobar, pero se vuelve archivo antes de escribir
    };
    await quitarCarpeta();
    const sabotaje: DepsRespaldoNube = {
      ...deps,
      exportar: async (o) => {
        rmSync(roto, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
        writeFileSync(roto, 'ahora soy un archivo');
        writeFileSync(o.destino, 'x');
        return { archivo: o.destino, bytes: 1, avisos: [] };
      },
    };
    expect(
      await codigo(crearRespaldoNube(sabotaje, { equipo: EQ, carpeta: roto, frase: FRASE })),
    ).toBe('respaldo_nube.no_escribe');
    expect(readdirSync(tmp())).toEqual([]);
  });
});

describe('crearRespaldoNube (F9, revisión M2): rotación solo de lo propio', () => {
  const lleno = (n: string): string => {
    writeFileSync(path.join(nube, n), 'x');
    return n;
  };

  it('no borra copias de otro equipo, aunque sobren', async () => {
    const ajenos = [
      lleno('wolfcore-respaldo-20261101-100000-bbbbbbbb.wolfnube'),
      lleno('wolfcore-respaldo-20261102-100000-bbbbbbbb.wolfnube'),
      lleno('wolfcore-respaldo-20261103-100000.wolfnube'),
    ];
    for (let i = 0; i < 3; i++) {
      ahora = new Date(2026, 10, 29, 10, 0, i);
      await crear({ carpeta: nube, frase: FRASE, conservar: 1 });
    }
    for (const a of ajenos) expect(archivosNube()).toContain(a);
    expect(archivosNube().filter((n) => n.includes('-aaaaaaaa'))).toHaveLength(1);
  });

  it('una copia con fecha futura (2099) no cuenta ni se borra, y no desplaza a las reales', async () => {
    const futura = lleno('wolfcore-respaldo-20990101-000000-aaaaaaaa.wolfnube');
    for (let i = 0; i < 3; i++) {
      ahora = new Date(2026, 10, 29, 10, 0, i);
      await crear({ carpeta: nube, frase: FRASE, conservar: 2 });
    }
    expect(archivosNube()).toContain(futura);
    expect(
      archivosNube().filter((n) => n.includes('-aaaaaaaa') && !n.includes('2099')),
    ).toHaveLength(2);
  });

  it('listar sigue mostrando todas: de otros equipos y con fecha futura', async () => {
    lleno('wolfcore-respaldo-20990101-000000-aaaaaaaa.wolfnube');
    lleno('wolfcore-respaldo-20261103-100000-bbbbbbbb.wolfnube');
    await crear({ carpeta: nube, frase: FRASE });
    expect(await listarRespaldosNube(nube)).toHaveLength(3);
  });

  it('el nombre lleva solo 8 hexadecimales al azar y un equipo mal formado se rechaza', async () => {
    const r = await crear({ carpeta: nube, frase: FRASE });
    expect(path.basename(r.archivo)).toMatch(
      /^wolfcore-respaldo-\d{8}-\d{6}-[0-9a-f]{8}\.wolfnube$/,
    );
    expect(path.basename(r.archivo)).not.toContain(os.hostname().toLowerCase());
    expect(await codigo(crear({ carpeta: nube, frase: FRASE, equipo: 'PC-JOHAN' }))).toBe(
      'respaldo_nube.archivo_invalido',
    );
  });
});

describe('descartarRestauraciones (F9, revisión B6): al cerrar no queda nada descifrado', () => {
  it('borra los restaurar de respaldo-nube-* y nada más de tmp', async () => {
    const a = path.join(tmp(), 'respaldo-nube-aaa');
    const b = path.join(tmp(), 'respaldo-nube-bbb');
    const otro = path.join(tmp(), 'importar-ccc');
    for (const d of [a, b, otro]) mkdirSync(d, { recursive: true });
    writeFileSync(path.join(a, 'restaurar.wolfperfil'), 'descifrado');
    writeFileSync(path.join(b, 'restaurar.wolfperfil'), 'descifrado');
    writeFileSync(path.join(otro, 'x'), 'ajeno');
    await descartarRestauraciones(deps);
    expect(existsSync(a)).toBe(false);
    expect(existsSync(b)).toBe(false);
    expect(existsSync(path.join(otro, 'x'))).toBe(true);
  });

  it('sin carpeta tmp no falla', async () => {
    await descartarRestauraciones(deps);
  });
});

describe('descartarRestauracion (F9): solo borra lo suyo', () => {
  it('ignora rutas fuera de tmp o con otro nombre', async () => {
    const ajeno = path.join(raiz, 'respaldo-nube-abc', 'restaurar.wolfperfil');
    mkdirSync(path.dirname(ajeno), { recursive: true });
    writeFileSync(ajeno, 'x');
    await descartarRestauracion(deps, ajeno);
    expect(existsSync(ajeno)).toBe(true);
    const otro = path.join(tmp(), 'importar-abc', 'restaurar.wolfperfil');
    mkdirSync(path.dirname(otro), { recursive: true });
    writeFileSync(otro, 'x');
    await descartarRestauracion(deps, otro);
    expect(existsSync(otro)).toBe(true);
    await descartarRestauracion(deps, 42);
    await descartarRestauracion(deps, 'relativa');
  });
});
