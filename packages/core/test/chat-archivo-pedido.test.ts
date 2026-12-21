import { describe, expect, it } from 'vitest';
import {
  archivosPedidos,
  nombrarBloquePedido,
  recordatorioArchivos,
} from '../src/chat/archivoPedido';
import { cabeceraCodigo } from '../src/chat/archivos';

const PETICION = 'crea un archivo txt con el nombre prueba ia.txt y el contenido con hola mundo';

describe('nombre de archivo que pide la persona', () => {
  it.each([
    [PETICION, ['prueba ia.txt']],
    ['Créame un txt llamado "mis notas.txt" que diga hola', ['mis notas.txt']],
    ['haz una página index.html y un estilos.css', ['index.html', 'estilos.css']],
    ['create a file named hello world.py that prints hi', ['hello world.py']],
    ['erstelle eine Datei namens notiz.md', ['notiz.md']],
    ['genera src/app.js con un servidor', ['src/app.js']],
  ])('%s', (texto, nombres) => {
    expect(archivosPedidos(texto)).toEqual(nombres);
  });

  it('una pregunta, un número o una ruta peligrosa no son un archivo pedido', () => {
    expect(archivosPedidos('¿qué hace index.html?')).toEqual([]);
    expect(archivosPedidos('crea un resumen de la versión 3.5 etc.')).toEqual([]);
    expect(archivosPedidos('crea ../../secreto.txt')).toEqual([]);
    expect(archivosPedidos('crea C:/Windows/algo.ini')).toEqual([]);
    expect(archivosPedidos(undefined)).toEqual([]);
  });

  it('se lo recuerda al modelo separando nombre y contenido', () => {
    expect(recordatorioArchivos(PETICION)).toContain('```txt prueba ia.txt');
    expect(recordatorioArchivos('hola')).toBeNull();
  });

  it('el bloque sin nombre lo toma, y el nombre escrito dentro del contenido se quita', () => {
    expect(nombrarBloquePedido(PETICION, [{ codigo: 'hola mundo' }])).toEqual({
      archivo: 'prueba ia.txt',
      codigo: 'hola mundo',
    });
    expect(
      nombrarBloquePedido(PETICION, [{ codigo: 'prueba ia.txt\n\nhola mundo', lenguaje: 'txt' }]),
    ).toEqual({ archivo: 'prueba ia.txt', codigo: 'hola mundo' });
  });

  it('no adivina: varios bloques, otro nombre o una orden de terminal quedan como están', () => {
    expect(nombrarBloquePedido(PETICION, [{ codigo: 'a' }, { codigo: 'b' }])).toBeNull();
    expect(nombrarBloquePedido(PETICION, [{ codigo: 'a', archivo: 'otro.txt' }])).toBeNull();
    expect(
      nombrarBloquePedido(PETICION, [{ codigo: 'echo hola > a.txt', lenguaje: 'bash' }]),
    ).toBeNull();
  });

  it('la cabecera que solo trae el nombre (con espacios) también vale', () => {
    expect(cabeceraCodigo('prueba ia.txt')).toEqual({ lenguaje: 'txt', archivo: 'prueba ia.txt' });
    expect(cabeceraCodigo('index.html')).toEqual({ lenguaje: 'html', archivo: 'index.html' });
    expect(cabeceraCodigo('txt prueba ia.txt')).toEqual({
      lenguaje: 'txt',
      archivo: 'prueba ia.txt',
    });
    expect(cabeceraCodigo('node.js').archivo).toBeNull();
    expect(cabeceraCodigo('js').archivo).toBeNull();
  });
});
