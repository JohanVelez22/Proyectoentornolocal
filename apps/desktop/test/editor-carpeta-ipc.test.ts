import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { registrarIpc, type IpcMainLike, type NucleoIpc, type VentanaLike } from '../src/main/ipc';
import { MAX_ENTRADAS_CARPETA } from '../src/main/editorCarpeta';
import { RutasElegidas } from '../src/main/validacion';
import { IDIOMAS } from '../src/shared/idiomas';
import { filtrarArchivos, migasDe, tipoDeArchivo } from '../src/renderer/utilidades/editorArbol';

/**
 * Árbol de archivos del editor de código: solo se lista y se abre lo que está DENTRO de una carpeta
 * abierta con su diálogo (o la de un proyecto), sin seguir enlaces que saquen de ella, y con tope.
 */
const base = mkdtempSync(join(tmpdir(), 'pel-editor-arbol-'));
const raiz = join(base, 'proyecto');
const fuera = join(base, 'fuera');
mkdirSync(join(raiz, 'src', 'componentes'), { recursive: true });
mkdirSync(join(raiz, 'node_modules', 'paquete'), { recursive: true });
mkdirSync(join(raiz, 'muchos'));
mkdirSync(fuera);
writeFileSync(join(raiz, 'README.md'), '# hola');
writeFileSync(join(raiz, 'src', 'index.ts'), 'export {}');
writeFileSync(join(raiz, 'src', 'componentes', 'Boton.vue'), '<template />');
writeFileSync(join(raiz, 'node_modules', 'paquete', 'index.js'), '');
writeFileSync(join(fuera, 'secreto.txt'), 'x');
for (let i = 0; i < MAX_ENTRADAS_CARPETA + 5; i++)
  writeFileSync(join(raiz, 'muchos', `f${i}.txt`), '');
// Una unión (Windows) o enlace (Linux, macOS) que apunta fuera de la carpeta.
let conEnlace = true;
try {
  symlinkSync(fuera, join(raiz, 'enlace'), process.platform === 'win32' ? 'junction' : 'dir');
} catch {
  conEnlace = false;
}
afterAll(() => rmSync(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

type Manejador = (evento: unknown, ...args: unknown[]) => unknown;
type Respuesta = { ok: boolean; valor?: unknown; error?: { codigo?: string } };

function preparar() {
  const canales = new Map<string, Manejador>();
  const ipcMain: IpcMainLike = { handle: (canal, fn) => void canales.set(canal, fn as Manejador) };
  const nucleo = {
    eventos: { on: () => () => undefined },
    sitios: { listar: vi.fn(async () => [{ id: 's1', carpeta: raiz }]) },
    abrirArchivoEditor: vi.fn(async () => ({ estado: 'confirmar', nombre: 'x', riesgos: [] })),
  } as unknown as NucleoIpc;
  const ventana: VentanaLike = { isDestroyed: () => false, webContents: { send: () => undefined } };
  const sistema = {
    elegirCarpeta: vi.fn(async () => raiz),
    elegirArchivo: vi.fn(async () => null),
    abrirUrl: vi.fn(),
    abrirGrabadora: vi.fn(),
    abrirCarpeta: vi.fn(),
    copiar: vi.fn(),
    version: vi.fn(async () => '1'),
    guardarArchivo: vi.fn(async () => null),
    elegirArchivos: vi.fn(async () => []),
  };
  const elegidas = new RutasElegidas();
  registrarIpc(nucleo, ipcMain, ventana, sistema, undefined, elegidas, {});
  const llamar = async (ruta: string, ...a: unknown[]): Promise<Respuesta> =>
    (await canales.get(`entorno:${ruta}`)!({}, ...a)) as Respuesta;
  return { llamar, nucleo, elegidas };
}

const valor = <T>(r: Respuesta): T => {
  expect(r.ok, JSON.stringify(r.error)).toBe(true);
  return r.valor as T;
};
type Lista = {
  entradas: { nombre: string; ruta: string; esCarpeta: boolean }[];
  truncado: boolean;
  ocultas: number;
};

describe('editorCodigo.listar: árbol de una carpeta abierta', () => {
  it('sin abrir la carpeta no se lista nada (ni con una ruta relativa)', async () => {
    const t = preparar();
    expect(await t.llamar('editorCodigo.listar', raiz)).toMatchObject({
      ok: false,
      error: { codigo: 'editor.carpeta_no_elegida' },
    });
    expect((await t.llamar('editorCodigo.listar', 'proyecto/src')).ok).toBe(false);
    expect((await t.llamar('editorCodigo.listar', 42)).ok).toBe(false);
  });

  it('un nivel, carpetas primero, sin node_modules salvo que se pida', async () => {
    const t = preparar();
    expect(valor(await t.llamar('editorCodigo.elegirCarpeta'))).toBe(raiz);
    const l = valor<Lista>(await t.llamar('editorCodigo.listar', raiz));
    const nombres = l.entradas.map((e) => e.nombre);
    expect(nombres).toEqual(['muchos', 'src', 'README.md']);
    expect(l.ocultas).toBe(1);
    expect(l.entradas[1]).toEqual({ nombre: 'src', ruta: join(raiz, 'src'), esCarpeta: true });
    // Una subcarpeta también vale (está dentro).
    const sub = valor<Lista>(await t.llamar('editorCodigo.listar', join(raiz, 'src')));
    expect(sub.entradas.map((e) => e.nombre)).toEqual(['componentes', 'index.ts']);
    const todas = valor<Lista>(await t.llamar('editorCodigo.listar', raiz, true));
    expect(todas.entradas.map((e) => e.nombre)).toContain('node_modules');
    expect(todas.ocultas).toBe(0);
  });

  it('una carpeta con demasiadas entradas se corta en el tope y lo avisa', async () => {
    const t = preparar();
    await t.llamar('editorCodigo.elegirCarpeta');
    const l = valor<Lista>(await t.llamar('editorCodigo.listar', join(raiz, 'muchos')));
    expect(l.entradas).toHaveLength(MAX_ENTRADAS_CARPETA);
    expect(l.truncado).toBe(true);
  });

  it('nada fuera de la carpeta: ni una hermana ni lo que hay detrás de un enlace', async () => {
    const t = preparar();
    await t.llamar('editorCodigo.elegirCarpeta');
    expect(await t.llamar('editorCodigo.listar', fuera)).toMatchObject({
      ok: false,
      error: { codigo: 'editor.carpeta_no_elegida' },
    });
    expect((await t.llamar('editorCodigo.listar', join(raiz, '..', 'fuera'))).ok).toBe(false);
    if (!conEnlace) return;
    const l = valor<Lista>(await t.llamar('editorCodigo.listar', raiz));
    expect(l.entradas.map((e) => e.nombre)).not.toContain('enlace');
    expect(await t.llamar('editorCodigo.listar', join(raiz, 'enlace'))).toMatchObject({
      ok: false,
      error: { codigo: 'editor.fuera_de_carpeta' },
    });
    expect(
      await t.llamar('editorCodigo.abrirDeCarpeta', join(raiz, 'enlace', 'secreto.txt')),
    ).toMatchObject({ ok: false, error: { codigo: 'editor.fuera_de_carpeta' } });
  });

  it('un archivo del árbol se puede abrir; antes de autorizarlo, `abrir` no llega al núcleo', async () => {
    const t = preparar();
    const archivo = join(raiz, 'src', 'index.ts');
    expect((await t.llamar('editorCodigo.abrir', archivo, {})).ok).toBe(false);
    expect(t.nucleo.abrirArchivoEditor).not.toHaveBeenCalled();
    // Sin la carpeta abierta tampoco se autoriza.
    expect((await t.llamar('editorCodigo.abrirDeCarpeta', archivo)).ok).toBe(false);
    await t.llamar('editorCodigo.elegirCarpeta');
    expect(valor(await t.llamar('editorCodigo.abrirDeCarpeta', archivo))).toBe(archivo);
    expect((await t.llamar('editorCodigo.abrir', archivo, {})).ok).toBe(true);
    expect(t.nucleo.abrirArchivoEditor).toHaveBeenCalledOnce();
    // Una carpeta no es un archivo.
    expect(await t.llamar('editorCodigo.abrirDeCarpeta', join(raiz, 'src'))).toMatchObject({
      ok: false,
      error: { codigo: 'editor.no_regular' },
    });
  });

  it('la carpeta de un proyecto la saca el proceso principal de su configuración', async () => {
    const t = preparar();
    expect((await t.llamar('editorCodigo.carpetaProyecto', 'no-existe')).ok).toBe(false);
    expect(valor(await t.llamar('editorCodigo.carpetaProyecto', 's1'))).toBe(raiz);
    expect(t.elegidas.tiene(raiz, 'editorCarpeta')).toBe(true);
    expect((await t.llamar('editorCodigo.listar', join(raiz, 'src'))).ok).toBe(true);
  });

  it('indexar (Ctrl+P) devuelve rutas relativas con / y sin node_modules', async () => {
    const t = preparar();
    await t.llamar('editorCodigo.elegirCarpeta');
    const i = valor<{ archivos: string[]; separador: string; truncado: boolean }>(
      await t.llamar('editorCodigo.indexar', raiz),
    );
    expect(i.archivos).toContain('src/componentes/Boton.vue');
    expect(i.archivos).toContain('README.md');
    expect(i.archivos.some((a) => a.startsWith('node_modules/'))).toBe(false);
    expect(i.archivos.some((a) => a.includes('secreto'))).toBe(false);
  });
});

describe('RutasElegidas.ancestroElegido', () => {
  // `resolve` es el del sistema que corre la prueba: las rutas C:\ solo valen en Windows.
  it.runIf(process.platform !== 'win32')('igual con rutas de Linux y Mac', () => {
    const e = new RutasElegidas('linux');
    e.registrar('/dev/web', 'editorCarpeta');
    expect(e.ancestroElegido('/dev/web/src/a.ts', 'editorCarpeta')).toBe('/dev/web');
    expect(e.ancestroElegido('/dev/web2/a.ts', 'editorCarpeta')).toBeNull();
    expect(e.ancestroElegido('/dev/web/a.ts', 'editor')).toBeNull();
  });

  it.runIf(process.platform === 'win32')(
    'encuentra la carpeta abierta más cercana y no confunde prefijos de nombre',
    () => {
      const e = new RutasElegidas('win32');
      e.registrar('C:\\dev\\web', 'editorCarpeta');
      expect(e.ancestroElegido('c:\\DEV\\web\\src\\a.ts', 'editorCarpeta')).toBe('c:\\dev\\web');
      expect(e.ancestroElegido('C:\\dev\\web2\\a.ts', 'editorCarpeta')).toBeNull();
      expect(e.ancestroElegido('C:\\dev\\web\\a.ts', 'editor')).toBeNull();
    },
  );
});

describe('utilidades del árbol del editor', () => {
  it('icono por tipo, con candado para .env y claves', () => {
    expect(tipoDeArchivo('App.vue')).toBe('vue');
    expect(tipoDeArchivo('index.TS')).toBe('ts');
    expect(tipoDeArchivo('.env.local')).toBe('bloqueado');
    expect(tipoDeArchivo('Dockerfile')).toBe('docker');
    expect(tipoDeArchivo('LICENSE')).toBe('otro');
  });

  it('migas desde la carpeta abierta, o las últimas partes si está fuera', () => {
    expect(migasDe('C:\\dev\\web\\src\\a.ts', 'C:\\dev\\web')).toEqual(['web', 'src', 'a.ts']);
    expect(migasDe('/home/u/web/a.ts', '/home/u/web/')).toEqual(['web', 'a.ts']);
    expect(migasDe('D:\\x\\y\\z\\w\\v.txt', 'C:\\dev')).toEqual(
      ['x', 'y', 'z', 'w', 'v.txt'].slice(-4),
    );
  });

  it('Ctrl+P: el nombre exacto va primero y las letras deben ir en orden', () => {
    const archivos = ['src/componentes/Boton.vue', 'src/boton-viejo/index.ts', 'docs/b-o-t.md'];
    expect(filtrarArchivos('boton.vue', archivos)[0]?.relativa).toBe('src/componentes/Boton.vue');
    expect(filtrarArchivos('btn', archivos).map((c) => c.relativa)).toContain(
      'src/componentes/Boton.vue',
    );
    expect(filtrarArchivos('zzz', archivos)).toEqual([]);
  });
});

describe('textos del explorador del editor en los 16 idiomas', () => {
  it('todas las claves existen y no están vacías', async () => {
    const { es } = await import('../src/renderer/i18n/es');
    const claves = Object.keys(es.editorCodigoExt.ide);
    // Los idiomas parciales toman del inglés lo que no tienen: no traen su propio archivo.
    const completos = IDIOMAS.filter((i) => !('parcial' in i && i.parcial));
    expect(completos).toHaveLength(16);
    for (const { id } of completos) {
      const m = (await import(`../src/renderer/i18n/editores/${id}.ts`)) as Record<
        string,
        { codigo: { ide: Record<string, unknown> }; codigos: Record<string, string> }
      >;
      const d = Object.values(m)[0]!;
      expect(Object.keys(d.codigo.ide).sort(), id).toEqual([...claves].sort());
      for (const [k, v] of Object.entries(d.codigo.ide)) {
        const texto = typeof v === 'function' ? (v as (n: number) => string)(3) : v;
        expect(texto, `${id}:${k}`).toBeTruthy();
      }
      expect(d.codigos['editor.carpeta_ilegible'], id).toContain('{codigo}');
    }
  });
});
