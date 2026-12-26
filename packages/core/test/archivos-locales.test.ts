/**
 * Servicio de archivos locales (panel izquierdo del gestor de dos paneles). Usa un directorio
 * temporal REAL (fuera del proyecto) y unas dependencias de plataforma simuladas: nunca toca
 * unidades, papelera ni datos reales.
 */
import { mkdir, mkdtemp, rm, stat, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import * as path from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import {
  nombreLocalValido,
  rutaLocalValida,
  ServicioArchivosLocales,
} from '../src/archivosLocales/servicio';
import type { UnidadDisco } from '../src/plataforma/tipos';

let raiz = '';
let enPapelera: string[] = [];
let papeleraOk = true;
let unidades: UnidadDisco[] = [];

function servicio(): ServicioArchivosLocales {
  return new ServicioArchivosLocales({
    unidadesLocales: async () => unidades.map((u) => ({ ...u })),
    aPapelera: async (r) => {
      if (!papeleraOk) return false;
      enPapelera.push(r);
      await rm(r, { recursive: true, force: true });
      return true;
    },
    inicio: () => raiz,
  });
}

beforeEach(async () => {
  raiz = await mkdtemp(path.join(tmpdir(), 'wolf-archivos-'));
  enPapelera = [];
  papeleraOk = true;
  unidades = [];
});

afterEach(async () => {
  await rm(raiz, { recursive: true, force: true });
});

describe('validación de nombres y rutas', () => {
  it('acepta nombres normales y rechaza los peligrosos', () => {
    expect(nombreLocalValido('informe.txt')).toBe(true);
    expect(nombreLocalValido('Carpeta de fotos')).toBe(true);
    expect(nombreLocalValido('')).toBe(false);
    expect(nombreLocalValido('.')).toBe(false);
    expect(nombreLocalValido('..')).toBe(false);
    expect(nombreLocalValido('a/b')).toBe(false);
    expect(nombreLocalValido('a\\b')).toBe(false);
    expect(nombreLocalValido('c:on')).toBe(false);
    expect(nombreLocalValido('fin ')).toBe(false);
    expect(nombreLocalValido('fin.')).toBe(false);
    expect(nombreLocalValido('salto\nlinea')).toBe(false);
    expect(nombreLocalValido('a'.repeat(256))).toBe(false);
  });

  it('rechaza los nombres de dispositivo reservados de Windows (con o sin extensión)', () => {
    for (const n of ['con', 'CON', 'Nul', 'nul.txt', 'aux', 'prn', 'com1', 'COM9', 'lpt1', 'LPT9'])
      expect(nombreLocalValido(n), n).toBe(false);
    // No son reservados: un prefijo más largo o un número fuera de rango sí valen.
    for (const n of ['console', 'com0', 'com10', 'lpt0', 'nulo'])
      expect(nombreLocalValido(n), n).toBe(true);
  });

  it('solo acepta rutas absolutas y acotadas', () => {
    expect(rutaLocalValida(raiz)).toBe(true);
    expect(rutaLocalValida('relativa/cosa')).toBe(false);
    expect(rutaLocalValida('')).toBe(false);
    expect(rutaLocalValida('con\u0000nulo')).toBe(false);
    expect(rutaLocalValida(42)).toBe(false);
  });

  it('rechaza rutas de red (UNC) y de dispositivo', () => {
    // Abrir un recurso de red desde el panel local filtraría el hash NTLM: solo por el panel SMB.
    expect(rutaLocalValida('\\\\1.2.3.4\\x')).toBe(false);
    expect(rutaLocalValida('\\\\servidor\\recurso')).toBe(false);
    expect(rutaLocalValida('//servidor/recurso')).toBe(false);
    expect(rutaLocalValida('\\\\?\\C:\\Windows')).toBe(false);
    expect(rutaLocalValida('\\\\.\\PhysicalDrive0')).toBe(false);
  });
});

describe('listar', () => {
  it('lista carpetas primero y luego archivos, con tamaño y fecha', async () => {
    await mkdir(path.join(raiz, 'zeta'));
    await mkdir(path.join(raiz, 'alfa'));
    await writeFile(path.join(raiz, 'nota.txt'), 'hola');
    const c = await servicio().listar(raiz);
    expect(c.entradas.map((e) => e.nombre)).toEqual(['alfa', 'zeta', 'nota.txt']);
    const nota = c.entradas.find((e) => e.nombre === 'nota.txt')!;
    expect(nota.carpeta).toBe(false);
    expect(nota.bytes).toBe(4);
    expect(nota.modificado).toBeTypeOf('number');
    const alfa = c.entradas.find((e) => e.nombre === 'alfa')!;
    expect(alfa.carpeta).toBe(true);
    expect(alfa.bytes).toBeNull();
  });

  it('sin ruta usa la carpeta de inicio', async () => {
    await writeFile(path.join(raiz, 'inicio.txt'), 'x');
    const c = await servicio().listar(null);
    expect(c.ruta).toBe(path.resolve(raiz));
    expect(c.entradas.some((e) => e.nombre === 'inicio.txt')).toBe(true);
  });

  it('marca la carpeta superior y la deja en null en la raíz del disco', async () => {
    const sub = path.join(raiz, 'sub');
    await mkdir(sub);
    const c = await servicio().listar(sub);
    expect(c.superior).toBe(path.resolve(raiz));
    // La raíz del sistema de archivos no tiene superior.
    const rc = await servicio().listar(path.parse(raiz).root);
    expect(rc.superior).toBeNull();
  });

  it('un enlace a carpeta se ve como carpeta; uno roto, como archivo', async () => {
    await mkdir(path.join(raiz, 'destino'));
    try {
      await symlink(path.join(raiz, 'destino'), path.join(raiz, 'atajo'), 'dir');
      await symlink(path.join(raiz, 'noexiste'), path.join(raiz, 'roto'));
    } catch {
      // Sin permiso para enlaces simbólicos (Windows sin modo desarrollador): se omite.
      return;
    }
    const c = await servicio().listar(raiz);
    const atajo = c.entradas.find((e) => e.nombre === 'atajo')!;
    expect(atajo.enlace).toBe(true);
    expect(atajo.carpeta).toBe(true);
    const roto = c.entradas.find((e) => e.nombre === 'roto')!;
    expect(roto.enlace).toBe(true);
    expect(roto.carpeta).toBe(false);
  });

  it('rechaza una ruta que no es carpeta o que no existe', async () => {
    await writeFile(path.join(raiz, 'archivo.txt'), 'x');
    await expect(servicio().listar(path.join(raiz, 'archivo.txt'))).rejects.toThrow();
    await expect(servicio().listar(path.join(raiz, 'fantasma'))).rejects.toThrow();
    await expect(servicio().listar('relativa')).rejects.toThrow();
  });
});

describe('unidades', () => {
  it('devuelve lo que da la plataforma', async () => {
    unidades = [{ ruta: 'C:\\', etiqueta: 'Sistema', tipo: 'fijo', total: 100, libre: 40 }];
    const u = await servicio().unidades();
    expect(u).toHaveLength(1);
    expect(u[0]!.ruta).toBe('C:\\');
  });
});

describe('crear carpeta', () => {
  it('crea una carpeta nueva', async () => {
    await servicio().crearCarpeta(raiz, 'nueva');
    expect((await stat(path.join(raiz, 'nueva'))).isDirectory()).toBe(true);
  });

  it('falla si ya existe algo con ese nombre', async () => {
    await mkdir(path.join(raiz, 'ya'));
    await expect(servicio().crearCarpeta(raiz, 'ya')).rejects.toThrow();
  });

  it('rechaza nombres con separadores', async () => {
    await expect(servicio().crearCarpeta(raiz, 'a/b')).rejects.toThrow();
    await expect(servicio().crearCarpeta(raiz, '..')).rejects.toThrow();
  });
});

describe('renombrar', () => {
  it('renombra un archivo', async () => {
    await writeFile(path.join(raiz, 'viejo.txt'), 'x');
    await servicio().renombrar(path.join(raiz, 'viejo.txt'), 'nuevo.txt');
    expect((await stat(path.join(raiz, 'nuevo.txt'))).isFile()).toBe(true);
    await expect(stat(path.join(raiz, 'viejo.txt'))).rejects.toThrow();
  });

  it('falla si el destino ya existe', async () => {
    await writeFile(path.join(raiz, 'a.txt'), 'x');
    await writeFile(path.join(raiz, 'b.txt'), 'y');
    await expect(servicio().renombrar(path.join(raiz, 'a.txt'), 'b.txt')).rejects.toThrow();
  });

  it('permite cambiar solo las mayúsculas del mismo archivo', async () => {
    // En Windows `a.txt` y `A.txt` son la misma entrada: cambiar la caja no es un choque.
    await writeFile(path.join(raiz, 'a.txt'), 'x');
    await expect(servicio().renombrar(path.join(raiz, 'a.txt'), 'A.txt')).resolves.toBeUndefined();
  });
});

describe('borrar', () => {
  it('exige confirmación y envía a la papelera', async () => {
    const f = path.join(raiz, 'borrable.txt');
    await writeFile(f, 'x');
    await expect(servicio().borrar(f, false)).rejects.toThrow();
    expect(enPapelera).toHaveLength(0);
    await servicio().borrar(f, true);
    expect(enPapelera).toEqual([f]);
    await expect(stat(f)).rejects.toThrow();
  });

  it('si la papelera falla, avisa y no da por hecho el borrado', async () => {
    const f = path.join(raiz, 'resistente.txt');
    await writeFile(f, 'x');
    papeleraOk = false;
    await expect(servicio().borrar(f, true)).rejects.toThrow();
    expect((await stat(f)).isFile()).toBe(true);
  });

  it('rechaza borrar algo que ya no existe', async () => {
    await expect(servicio().borrar(path.join(raiz, 'fantasma'), true)).rejects.toThrow();
  });
});
