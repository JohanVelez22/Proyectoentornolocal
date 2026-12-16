import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  realpathSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ErrorWolf } from '../src/errores';
import { codificarWindows1252, EditorCodigo } from '../src/herramientas/editorCodigo';
import { carpetaTemporal } from './temporales';

const CLAVE_FALSA =
  '-----BEGIN RSA PRIVATE KEY-----\nFALSA-SOLO-PARA-PRUEBAS\n-----END RSA PRIVATE KEY-----\n';

async function escenario() {
  const raiz = realpathSync.native(await carpetaTemporal('pel-editor-p7-'));
  const datos = path.join(raiz, 'WolfCoreDatos');
  const proyecto = path.join(raiz, 'proyecto');
  mkdirSync(datos, { recursive: true });
  mkdirSync(proyecto, { recursive: true });
  let reloj = Date.UTC(2026, 11, 5, 12, 0, 0);
  const editor = new EditorCodigo({
    carpetaCopias: () => path.join(datos, 'editor-copias'),
    carpetasPropias: () => [datos],
    sitios: async () => [],
    ahora: () => (reloj += 1000),
  });
  const codigo = async (p: Promise<unknown>): Promise<string> => {
    try {
      await p;
    } catch (e) {
      expect(e).toBeInstanceOf(ErrorWolf);
      return (e as ErrorWolf).codigo;
    }
    return 'sin-error';
  };
  return { datos, proyecto, editor, codigo };
}

describe('Editor de código: codificación ANSI (Windows-1252)', () => {
  it('un archivo ANSI se rechaza por omisión y se abre y guarda como ANSI si se pide', async () => {
    const { editor, proyecto, codigo } = await escenario();
    const ruta = path.join(proyecto, 'viejo.txt');
    // «Año €» en Windows-1252: ñ = F1, € = 80
    writeFileSync(ruta, Buffer.from([0x41, 0xf1, 0x6f, 0x20, 0x80, 0x0d, 0x0a]));
    expect(await codigo(editor.abrir(ruta))).toBe('editor.codificacion');
    const r = await editor.abrir(ruta, { codificacion: 'windows-1252' });
    if (r.estado !== 'abierto') throw new Error('no se abrió');
    expect(r.archivo.contenido).toBe('Año €\n');
    expect(r.archivo.codificacion).toBe('windows-1252');
    expect(r.archivo.eol).toBe('crlf');
    await editor.guardar(ruta, {
      contenido: 'Año € ok\n',
      huella: r.archivo.huella,
      eol: 'crlf',
      bom: false,
      codificacion: 'windows-1252',
      confirmado: true,
    });
    expect([...readFileSync(ruta)]).toEqual([
      0x41, 0xf1, 0x6f, 0x20, 0x80, 0x20, 0x6f, 0x6b, 0x0d, 0x0a,
    ]);
  });

  it('no guarda en ANSI lo que ANSI no puede representar (nada se pierde en silencio)', async () => {
    const { editor, proyecto, codigo } = await escenario();
    const ruta = path.join(proyecto, 'a.txt');
    writeFileSync(ruta, 'hola');
    const r = await editor.abrir(ruta);
    if (r.estado !== 'abierto') throw new Error('no se abrió');
    expect(
      await codigo(
        editor.guardar(ruta, {
          contenido: '日本語',
          huella: r.archivo.huella,
          eol: 'lf',
          bom: false,
          codificacion: 'windows-1252',
          confirmado: true,
        }),
      ),
    ).toBe('editor.codificacion_no_representable');
    expect(readFileSync(ruta, 'utf8')).toBe('hola');
  });

  it('convierte UTF-8 con BOM, sin BOM y ANSI entre sí; el BOM se conserva o se quita', async () => {
    const { editor, proyecto } = await escenario();
    const ruta = path.join(proyecto, 'b.txt');
    writeFileSync(ruta, '﻿café\n');
    const r = await editor.abrir(ruta);
    if (r.estado !== 'abierto') throw new Error('no se abrió');
    expect(r.archivo.bom).toBe(true);
    expect(r.archivo.codificacion).toBe('utf8');
    const g = await editor.guardar(ruta, {
      contenido: 'café\n',
      huella: r.archivo.huella,
      eol: 'lf',
      bom: false,
      confirmado: true,
    });
    expect(readFileSync(ruta)[0]).not.toBe(0xef);
    expect(g.copia).toBeTruthy();
  });

  it('la tabla de Windows-1252 cubre 0x80–0x9F y rechaza lo que no existe', () => {
    expect([...(codificarWindows1252('€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ') as Buffer)]).toEqual([
      0x80, 0x82, 0x83, 0x84, 0x85, 0x86, 0x87, 0x88, 0x89, 0x8a, 0x8b, 0x8c, 0x8e, 0x91, 0x92,
      0x93, 0x94, 0x95, 0x96, 0x97, 0x98, 0x99, 0x9a, 0x9b, 0x9c, 0x9e, 0x9f,
    ]);
    expect(codificarWindows1252('😀')).toBeNull();
  });
});

describe('Editor de código: guardar como', () => {
  const base = (contenido: string) =>
    ({
      contenido,
      eol: 'lf' as const,
      bom: false,
      confirmado: true as const,
    }) satisfies Parameters<EditorCodigo['guardarComo']>[1];

  it('crea un archivo nuevo, devuelve su huella y deja guardar encima después', async () => {
    const { editor, proyecto } = await escenario();
    const destino = path.join(proyecto, 'nuevo.json');
    const r = await editor.guardarComo(destino, base('{"a":1}\n'));
    expect(r.copia).toBeNull();
    expect(r.nombre).toBe('nuevo.json');
    expect(readFileSync(destino, 'utf8')).toBe('{"a":1}\n');
    expect(r.huella).not.toBeNull();
    const g = await editor.guardar(destino, {
      contenido: '{"a":2}\n',
      huella: r.huella!,
      eol: 'lf',
      bom: false,
      confirmado: true,
    });
    expect(g.huella).not.toBeNull();
  });

  it('aplica CRLF y BOM pedidos', async () => {
    const { editor, proyecto } = await escenario();
    const destino = path.join(proyecto, 'x.bat');
    await editor.guardarComo(destino, { ...base('echo a\necho b\n'), eol: 'crlf', bom: true });
    expect(readFileSync(destino).toString('latin1')).toBe('ï»¿echo a\r\necho b\r\n');
  });

  it('un destino existente exige confirmar y deja copia previa', async () => {
    const { editor, proyecto, codigo, datos } = await escenario();
    const destino = path.join(proyecto, 'n.md');
    writeFileSync(destino, 'viejo');
    expect(await codigo(editor.guardarComo(destino, base('nuevo')))).toBe('editor.destino_existe');
    expect(readFileSync(destino, 'utf8')).toBe('viejo');
    const r = await editor.guardarComo(destino, { ...base('nuevo'), sobrescribirExistente: true });
    expect(r.copia?.startsWith(path.join(datos, 'editor-copias'))).toBe(true);
    expect(readFileSync(r.copia!, 'utf8')).toBe('viejo');
    expect(readFileSync(destino, 'utf8')).toBe('nuevo');
  });

  it('rechaza .env, la carpeta de datos, carpetas inexistentes y nombres inválidos', async () => {
    const { editor, proyecto, codigo, datos } = await escenario();
    expect(await codigo(editor.guardarComo(path.join(proyecto, '.env'), base('A=1')))).toBe(
      'editor.archivo_env',
    );
    expect(await codigo(editor.guardarComo(path.join(proyecto, '.env.example'), base('A=1')))).toBe(
      'editor.archivo_env',
    );
    expect(await codigo(editor.guardarComo(path.join(proyecto, 'prod.env'), base('A=1')))).toBe(
      'editor.archivo_env',
    );
    expect(await codigo(editor.guardarComo(path.join(datos, 'a.txt'), base('x')))).toBe(
      'editor.ruta_vetada',
    );
    expect(await codigo(editor.guardarComo(path.join(proyecto, 'no', 'a.txt'), base('x')))).toBe(
      'editor.no_existe',
    );
    // Las rutas UNC (`\\servidor\recurso`) solo existen en Windows: en Linux y macOS es un nombre
    // raro sin carpeta y se rechaza por otro motivo.
    if (process.platform === 'win32') {
      expect(await codigo(editor.guardarComo('\\\\srv\\r\\a.txt', base('x')))).toBe(
        'editor.ruta_invalida',
      );
    } else {
      expect(await codigo(editor.guardarComo('\\\\srv\\r\\a.txt', base('x')))).not.toBe(
        'sin-error',
      );
    }
    expect(await codigo(editor.guardarComo(path.join(proyecto, 'a?.txt'), base('x')))).toBe(
      'editor.extension_invalida',
    );
    expect(existsSync(path.join(proyecto, '.env'))).toBe(false);
    expect(readdirSync(proyecto)).toEqual([]);
  });

  it('un contenido o un nombre con forma de secreto exige la confirmación reforzada', async () => {
    const { editor, proyecto, codigo } = await escenario();
    const destino = path.join(proyecto, 'clave.pem');
    expect(await codigo(editor.guardarComo(destino, base(CLAVE_FALSA)))).toBe(
      'editor.confirmacion_reforzada',
    );
    expect(existsSync(destino)).toBe(false);
    await editor.guardarComo(destino, { ...base(CLAVE_FALSA), confirmadoRiesgo: true });
    expect(existsSync(destino)).toBe(true);
  });

  it('exige confirmado y texto válido, sin NUL, y respeta el tope de tamaño', async () => {
    const { editor, proyecto, codigo } = await escenario();
    const d = path.join(proyecto, 'a.txt');
    expect(
      await codigo(editor.guardarComo(d, { ...base('x'), confirmado: false as unknown as true })),
    ).toBe('editor.sin_confirmar');
    expect(await codigo(editor.guardarComo(d, base('a\0b')))).toBe('editor.binario');
    expect(await codigo(editor.guardarComo(d, base('x'.repeat(2 * 1024 * 1024 + 1))))).toBe(
      'editor.demasiado_grande',
    );
    expect(
      await codigo(editor.guardarComo(d, { ...base('x'), eol: 'mixto' as unknown as 'lf' })),
    ).toBe('editor.contenido_invalido');
  });
});
