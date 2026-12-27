import { beforeEach, describe, expect, it, vi } from 'vitest';

// Fake de node:fs/promises: un árbol en memoria indexado por la ruta exacta (UNC como texto).
interface Nodo {
  dir: boolean;
  size?: number;
  hijos?: string[];
}
let arbol: Map<string, Nodo>;
let denegado: Set<string>;

const info = (n: Nodo) => ({
  isDirectory: () => n.dir,
  isSymbolicLink: () => false,
  isFile: () => !n.dir,
  size: n.size ?? 0,
  mtimeMs: 1000,
});
const fallo = (code: string) => Object.assign(new Error(code), { code });

vi.mock('node:fs/promises', () => ({
  stat: vi.fn(async (p: string) => {
    if (denegado.has(p)) throw fallo('EACCES');
    const n = arbol.get(p);
    if (!n) throw fallo('ENOENT');
    return info(n);
  }),
  lstat: vi.fn(async (p: string) => {
    if (denegado.has(p)) throw fallo('EACCES');
    const n = arbol.get(p);
    if (!n) throw fallo('ENOENT');
    return info(n);
  }),
  readdir: vi.fn(async (p: string) => {
    if (denegado.has(p)) throw fallo('EACCES');
    const n = arbol.get(p);
    if (!n) throw fallo('ENOENT');
    return (n.hijos ?? []).map((name) => ({ name }));
  }),
  mkdir: vi.fn(async (p: string) => {
    arbol.set(p, { dir: true, hijos: [] });
  }),
  rename: vi.fn(async (a: string, b: string) => {
    const n = arbol.get(a);
    if (!n) throw fallo('ENOENT');
    arbol.delete(a);
    arbol.set(b, n);
  }),
}));

import { readdir, stat } from 'node:fs/promises';

import {
  fijarConfirmadorRecursoRed,
  partirUnc,
  unirUnc,
  ServicioArchivosRed,
  type DatosConfirmarRed,
} from '../src/archivosRed/servicio';
import { ErrorWolf } from '../src/errores';

const conCodigo = (c: string) => expect.objectContaining({ codigo: c });

describe('recursos de red SMB: validación de la ruta UNC (formato cerrado)', () => {
  it('acepta host/IP, recurso y subcarpetas, y normaliza las barras', () => {
    expect(partirUnc('\\\\servidor\\compartido')).toEqual({
      host: 'servidor',
      recurso: 'compartido',
      sub: [],
    });
    expect(partirUnc('\\\\192.168.1.5\\datos\\a\\b')).toEqual({
      host: '192.168.1.5',
      recurso: 'datos',
      sub: ['a', 'b'],
    });
    // Barras normales también valen y se normalizan a «\».
    expect(partirUnc('//equipo.local/pub')).toEqual({
      host: 'equipo.local',
      recurso: 'pub',
      sub: [],
    });
  });

  it('rechaza dispositivo, saltos de carpeta, ADS, host raro y rutas no UNC', () => {
    for (const malo of [
      'C:\\Users\\yo', // no es UNC
      '\\\\?\\C:\\x', // ruta de dispositivo
      '\\\\.\\PhysicalDrive0', // ruta de dispositivo
      '\\\\servidor', // falta el recurso
      '\\\\servidor\\..\\otro', // salto de carpeta
      '\\\\servidor\\comp\\..\\secreto',
      '\\\\servidor\\comp:flujo', // ADS
      '\\\\ser vidor\\comp', // host inválido
      '\\\\servidor\\\\comp', // segmento vacío
      '\\\\servidor\\nul', // nombre reservado
      '', // vacío
    ]) {
      expect(partirUnc(malo), malo).toBeNull();
    }
  });

  it('unirUnc reconstruye la ruta canónica', () => {
    expect(unirUnc({ host: 'srv', recurso: 'c', sub: ['x', 'y'] })).toBe('\\\\srv\\c\\x\\y');
  });
});

describe('recursos de red SMB: navegación con fs falso (sin recurso real)', () => {
  let svc: ServicioArchivosRed;
  beforeEach(async () => {
    vi.clearAllMocks();
    denegado = new Set();
    arbol = new Map<string, Nodo>([
      ['\\\\srv\\pub', { dir: true, hijos: ['carpeta', 'informe.pdf'] }],
      ['\\\\srv\\pub\\carpeta', { dir: true, hijos: [] }],
      ['\\\\srv\\pub\\informe.pdf', { dir: false, size: 2048 }],
    ]);
    // La persona ya añadió los recursos usados en estas pruebas (confirmación nativa = sí).
    fijarConfirmadorRecursoRed(async () => true);
    svc = new ServicioArchivosRed();
    await svc.agregar('\\\\srv\\pub');
    await svc.agregar('\\\\srv\\privado');
  });

  it('lista el recurso con carpetas primero; la raíz no tiene «superior»', async () => {
    const c = await svc.listar('\\\\srv\\pub');
    expect(c.ruta).toBe('\\\\srv\\pub');
    expect(c.superior).toBeNull();
    expect(c.entradas.map((e) => e.nombre)).toEqual(['carpeta', 'informe.pdf']);
    expect(c.entradas[0]!.carpeta).toBe(true);
  });

  it('en una subcarpeta, «superior» vuelve a la carpeta de arriba (nunca por encima del recurso)', async () => {
    const c = await svc.listar('\\\\srv\\pub\\carpeta');
    expect(c.superior).toBe('\\\\srv\\pub');
  });

  it('un recurso sin acceso se explica como que Windows aún no entró', async () => {
    denegado.add('\\\\srv\\privado');
    arbol.set('\\\\srv\\privado', { dir: true, hijos: [] });
    await expect(svc.listar('\\\\srv\\privado')).rejects.toEqual(conCodigo('red.sin_acceso'));
  });

  it('crear carpeta: falla si ya existe; renombrar la raíz no se permite', async () => {
    await expect(svc.crearCarpeta('\\\\srv\\pub', 'carpeta')).rejects.toEqual(
      conCodigo('red.ya_existe'),
    );
    await svc.crearCarpeta('\\\\srv\\pub', 'nueva');
    expect(arbol.has('\\\\srv\\pub\\nueva')).toBe(true);
    await expect(svc.renombrar('\\\\srv\\pub', 'otro')).rejects.toEqual(
      conCodigo('red.nombre_invalido'),
    );
  });

  it('rechaza rutas no UNC y nombres inválidos', async () => {
    await expect(svc.listar('C:\\Users\\yo')).rejects.toEqual(conCodigo('red.ruta_invalida'));
    await expect(svc.crearCarpeta('\\\\srv\\pub', '..')).rejects.toEqual(
      conCodigo('red.nombre_invalido'),
    );
    expect(ErrorWolf).toBeTruthy();
  });
});

describe('recursos de red SMB: lista blanca (barrera anti-fuga del hash NTLM)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    denegado = new Set();
    arbol = new Map<string, Nodo>([['\\\\srv\\pub', { dir: true, hijos: [] }]]);
  });

  it('listar un recurso NO añadido da red.no_agregado y no toca el fs', async () => {
    fijarConfirmadorRecursoRed(async () => true); // aunque haya confirmador, no se ha añadido nada
    const svc = new ServicioArchivosRed();
    await expect(svc.listar('\\\\203.0.113.5\\x')).rejects.toEqual(conCodigo('red.no_agregado'));
    await expect(svc.crearCarpeta('\\\\203.0.113.5\\x', 'y')).rejects.toEqual(
      conCodigo('red.no_agregado'),
    );
    await expect(svc.renombrar('\\\\203.0.113.5\\x\\a', 'b')).rejects.toEqual(
      conCodigo('red.no_agregado'),
    );
    expect(() => svc.rutaParaConectar('\\\\203.0.113.5\\x')).toThrow();
    expect(stat).not.toHaveBeenCalled();
    expect(readdir).not.toHaveBeenCalled();
  });

  it('agregar con el confirmador en «no» no guarda nada', async () => {
    fijarConfirmadorRecursoRed(async () => false);
    const svc = new ServicioArchivosRed();
    expect(await svc.agregar('\\\\srv\\pub')).toBeNull();
    expect(svc.agregados()).toEqual([]);
    await expect(svc.listar('\\\\srv\\pub')).rejects.toEqual(conCodigo('red.no_agregado'));
    expect(stat).not.toHaveBeenCalled();
  });

  it('sin confirmador inyectado, agregar falla cerrado', async () => {
    fijarConfirmadorRecursoRed(null);
    const svc = new ServicioArchivosRed();
    await expect(svc.agregar('\\\\srv\\pub')).rejects.toEqual(conCodigo('red.sin_confirmar'));
    expect(svc.agregados()).toEqual([]);
  });

  it('agregar con «sí» guarda la raíz y habilita listar; quitar la retira', async () => {
    fijarConfirmadorRecursoRed(async () => true);
    const svc = new ServicioArchivosRed();
    expect(await svc.agregar('\\\\srv\\pub\\sub')).toBe('\\\\srv\\pub'); // guarda la RAÍZ
    expect(svc.agregados()).toEqual(['\\\\srv\\pub']);
    const c = await svc.listar('\\\\srv\\pub');
    expect(c.ruta).toBe('\\\\srv\\pub');
    svc.quitar('\\\\srv\\pub');
    expect(svc.agregados()).toEqual([]);
    await expect(svc.listar('\\\\srv\\pub')).rejects.toEqual(conCodigo('red.no_agregado'));
  });

  it('avisa de IP pública y no de la privada en el diálogo de confirmación', async () => {
    const vistos: DatosConfirmarRed[] = [];
    fijarConfirmadorRecursoRed(async (d) => {
      vistos.push(d);
      return true;
    });
    const svc = new ServicioArchivosRed();
    await svc.agregar('\\\\203.0.113.5\\x'); // IP pública
    await svc.agregar('\\\\192.168.1.9\\y'); // privada (RFC1918)
    await svc.agregar('\\\\equipo.local\\z'); // nombre: no es IP → no se marca pública
    expect(vistos.map((v) => v.publica)).toEqual([true, false, false]);
  });
});
