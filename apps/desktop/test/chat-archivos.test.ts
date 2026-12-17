import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
  existsSync,
} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  archivosGuardarChat,
  documentoDeRespuesta,
  escribirArchivosChat,
  respuestaGuardarChat,
} from '../src/main/chatArchivos';
import { archivosDeRespuesta, tituloDeRespuesta } from '../src/renderer/utilidades/chatMarkdown';

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(path.join(os.tmpdir(), 'chat-archivos-'));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe('Guardar los archivos de una respuesta', () => {
  it('los escribe en su carpeta y no pisa nada', async () => {
    const raiz = path.join(dir, 'destino');
    mkdirSync(raiz);
    writeFileSync(path.join(raiz, 'index.html'), 'lo mío');
    const r = await escribirArchivosChat(raiz, [
      { nombre: 'index.html', contenido: 'nuevo' },
      { nombre: 'css/estilo.css', contenido: 'a{}' },
    ]);
    expect(r).toEqual(['index (2).html', 'css/estilo.css']);
    expect(readFileSync(path.join(raiz, 'index.html'), 'utf8')).toBe('lo mío');
    expect(readFileSync(path.join(raiz, 'index (2).html'), 'utf8')).toBe('nuevo');
    expect(readFileSync(path.join(raiz, 'css', 'estilo.css'), 'utf8')).toBe('a{}');
  });

  it('una carpeta enlazada hacia fuera se rechaza sin crear nada al otro lado', async () => {
    const raiz = path.join(dir, 'destino');
    const fuera = path.join(dir, 'fuera');
    mkdirSync(raiz);
    mkdirSync(fuera);
    symlinkSync(fuera, path.join(raiz, 'css'), 'junction');
    await expect(
      escribirArchivosChat(raiz, [{ nombre: 'css/otra/x.css', contenido: 'a' }]),
    ).rejects.toMatchObject({ codigo: 'chat.nombre_archivo' });
    expect(existsSync(path.join(fuera, 'otra'))).toBe(false);
  });

  it('valida lo que llega de la ventana', () => {
    expect(() => archivosGuardarChat([{ nombre: '../x', contenido: '' }])).toThrow();
    expect(() => archivosGuardarChat([])).toThrow();
    expect(() => archivosGuardarChat([{ nombre: 'a.txt', contenido: 1 }])).toThrow();
    expect(() => respuestaGuardarChat('x', 'exe', '')).toThrow();
    expect(respuestaGuardarChat('x', 'pdf', 'Mi: informe/2026?').nombre).toBe('Mi informe 2026');
    expect(respuestaGuardarChat('x', 'pdf', '///').nombre).toBe('chat');
  });

  it('convierte en una carpeta temporal que se borra', async () => {
    let origen = '';
    const b = await documentoDeRespuesta(
      '| A | B |\n|--|--|\n| 1 | 2 |',
      'xlsx',
      async (o, a, d) => {
        origen = o;
        expect(a).toBe('xlsx');
        writeFileSync(d, readFileSync(o));
        return { destino: d };
      },
    );
    expect(b.toString()).toBe('A,B\r\n1,2\r\n');
    expect(existsSync(origen)).toBe(false);
  });
});

describe('Los archivos que trae una respuesta', () => {
  it('se reconocen por su nombre, también dentro de listas, y vale la última versión', () => {
    const md =
      '# Mi página\n\n```html index.html\n<p>1</p>\n```\n\n1. Estilo:\n\n   ```css estilo.css\n   a{}\n   ```\n\n```html index.html\n<p>2</p>\n```\n\n```js\nsuelto\n```';
    expect(archivosDeRespuesta(md)).toEqual([
      { nombre: 'index.html', contenido: '<p>2</p>' },
      { nombre: 'estilo.css', contenido: 'a{}' },
    ]);
    expect(tituloDeRespuesta(md)).toBe('Mi página');
  });
});
