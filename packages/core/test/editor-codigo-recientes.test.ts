import { mkdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { EditorCodigo } from '../src/herramientas/editorCodigo';
import { carpetaTemporal } from './temporales';

async function crear(conRecientes: boolean) {
  const raiz = realpathSync.native(await carpetaTemporal('pel-editor-rec-'));
  const datos = path.join(raiz, 'datos');
  mkdirSync(datos, { recursive: true });
  const editor = new EditorCodigo({
    carpetaCopias: () => path.join(datos, 'copias'),
    carpetasPropias: () => [datos],
    sitios: async () => [],
    ...(conRecientes ? { archivoRecientes: () => path.join(datos, 'recientes.json') } : {}),
  });
  return { raiz, editor };
}

describe('Editor de código: recientes', () => {
  it('recuerda lo abierto y lo guardado como, sin repetir y con el último primero', async () => {
    const { raiz, editor } = await crear(true);
    const a = path.join(raiz, 'a.txt');
    const b = path.join(raiz, 'b.txt');
    writeFileSync(a, 'a');
    writeFileSync(b, 'b');
    await editor.abrir(a);
    await editor.abrir(b);
    await editor.abrir(a);
    expect(await editor.recientes()).toEqual([a, b]);
    expect(await editor.esReciente(b)).toBe(true);
    expect(await editor.esReciente(path.join(raiz, 'c.txt'))).toBe(false);
    const c = path.join(raiz, 'c.txt');
    await editor.guardarComo(c, { contenido: 'c', eol: 'lf', bom: false, confirmado: true });
    expect((await editor.recientes())[0]).toBe(c);
    rmSync(b);
    expect(await editor.recientes()).toEqual([c, a]);
    await editor.olvidarReciente(a);
    expect(await editor.recientes()).toEqual([c]);
    await editor.olvidarReciente(null);
    expect(await editor.recientes()).toEqual([]);
  });

  it('sin archivo de recientes no recuerda nada ni falla', async () => {
    const { raiz, editor } = await crear(false);
    const a = path.join(raiz, 'a.txt');
    writeFileSync(a, 'a');
    await editor.abrir(a);
    expect(await editor.recientes()).toEqual([]);
  });
});
