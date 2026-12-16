import { describe, expect, it } from 'vitest';
import { rutaRepresentableEnAnsi } from '../src/herramientas/rutaAnsi';
import { paginaAnsiDelSistema, paginaDeSalidaReg } from '../src/plataforma/paginaAnsiWin';
import { prepararTextoVoz } from '../src/herramientas/vozSherpa';
import type { Ejecutor } from '../src/plataforma/tipos';

/** Valida rutas y texto contra la página de códigos ANSI real del sistema (no solo Windows-1252). */

describe('rutaRepresentableEnAnsi según la página de códigos', () => {
  it('sin página, o con la 1252, es la de Europa occidental de siempre', () => {
    expect(rutaRepresentableEnAnsi('C:\\Usuarios\\José Peña\\modelos')).toBe(true);
    expect(rutaRepresentableEnAnsi('C:\\Usuarios\\José Peña', 1252)).toBe(true);
    expect(rutaRepresentableEnAnsi('C:\\Usuarios\\Łukasz', 1252)).toBe(false);
    expect(rutaRepresentableEnAnsi('C:\\Usuarios\\Иван', 1252)).toBe(false);
    expect(rutaRepresentableEnAnsi('C:\\日本語', 1252)).toBe(false);
  });

  it('1250 (Europa central): Ł vale y ñ no', () => {
    expect(rutaRepresentableEnAnsi('C:\\Łukasz', 1250)).toBe(true);
    expect(rutaRepresentableEnAnsi('C:\\Peña', 1250)).toBe(false);
    expect(rutaRepresentableEnAnsi('C:\\Иван', 1250)).toBe(false);
  });

  it('1251 (cirílico): Иван vale y ñ no', () => {
    expect(rutaRepresentableEnAnsi('C:\\Иван', 1251)).toBe(true);
    expect(rutaRepresentableEnAnsi('C:\\Peña', 1251)).toBe(false);
    expect(rutaRepresentableEnAnsi('C:\\日本語', 1251)).toBe(false);
  });

  it('932 (japonés): 日本語 y katakana valen; ñ y cirílico no', () => {
    expect(rutaRepresentableEnAnsi('C:\\日本語\\モデル', 932)).toBe(true);
    expect(rutaRepresentableEnAnsi('C:\\Peña', 932)).toBe(false);
    expect(rutaRepresentableEnAnsi('C:\\Иван', 932)).toBe(true); // el cirílico está en JIS X 0208
    expect(rutaRepresentableEnAnsi('C:\\Łukasz', 932)).toBe(false);
  });

  it('65001 (UTF-8 del sistema): todo vale salvo NUL y sustitutos sueltos', () => {
    expect(rutaRepresentableEnAnsi('C:\\日本語\\Peña\\Иван 🎤', 65001)).toBe(true);
    expect(rutaRepresentableEnAnsi('C:\\a\0b', 65001)).toBe(false);
    expect(rutaRepresentableEnAnsi('C:\\a\ud800b', 65001)).toBe(false);
  });

  it('una página desconocida conserva el comportamiento de 1252', () => {
    expect(rutaRepresentableEnAnsi('C:\\Peña', 99999)).toBe(true);
    expect(rutaRepresentableEnAnsi('C:\\日本語', 99999)).toBe(false);
  });
});

describe('página ANSI del sistema', () => {
  const REG = (v: string): string =>
    `\r\nHKEY_LOCAL_MACHINE\\SYSTEM\\CurrentControlSet\\Control\\Nls\\CodePage\r\n    ACP    REG_SZ    ${v}\r\n\r\n`;

  it('se lee de la salida de reg.exe', () => {
    expect(paginaDeSalidaReg(REG('1252'))).toBe(1252);
    expect(paginaDeSalidaReg(REG('65001'))).toBe(65001);
    expect(paginaDeSalidaReg('basura')).toBeNull();
    expect(paginaDeSalidaReg(REG('abc'))).toBeNull();
  });

  it('se pide a reg.exe de System32 por ruta absoluta y sin shell', async () => {
    const llamadas: Array<{ cmd: string; args: string[] }> = [];
    const exec: Ejecutor = async (cmd, args) => {
      llamadas.push({ cmd, args });
      return { codigo: 0, stdout: REG('932'), stderr: '' };
    };
    expect(await paginaAnsiDelSistema(exec, { SystemRoot: 'C:\\Windows' })).toBe(932);
    expect(llamadas).toHaveLength(1);
    expect(llamadas[0]!.cmd).toBe('C:\\Windows\\System32\\reg.exe');
    expect(llamadas[0]!.args).toEqual([
      'query',
      'HKLM\\SYSTEM\\CurrentControlSet\\Control\\Nls\\CodePage',
      '/v',
      'ACP',
    ]);
  });

  it('si no se puede determinar (error, código distinto de cero, salida rara), es 1252', async () => {
    const malo: Ejecutor = async () => {
      throw new Error('no hay reg');
    };
    expect(await paginaAnsiDelSistema(malo, {})).toBe(1252);
    const falla: Ejecutor = async () => ({ codigo: 1, stdout: '', stderr: 'x' });
    expect(await paginaAnsiDelSistema(falla, {})).toBe(1252);
    const rara: Ejecutor = async () => ({ codigo: 0, stdout: 'nada', stderr: '' });
    expect(await paginaAnsiDelSistema(rara, {})).toBe(1252);
  });
});

describe('prepararTextoVoz: comillas, barra invertida y yen, y la página ANSI', () => {
  it('cambia comillas dobles, barras invertidas y el yen por un espacio', () => {
    expect(prepararTextoVoz('di "hola" a\\b ¥100')).toBe('di hola a b 100');
    expect(prepararTextoVoz('"\\¥"x')).toBe('x');
  });

  it('con la página 932 conserva el japonés y quita el yen; con 1252 todo va en UTF-8', () => {
    expect(prepararTextoVoz('こんにちは ¥ ñ', 932)).toBe('こんにちは');
    // Con una página de un byte el texto llega en UTF-8 (`argumentoUtf8`): nada se pierde.
    expect(prepararTextoVoz('hola ñ 日本 Привет', 1252)).toBe('hola ñ 日本 Привет');
    expect(prepararTextoVoz('hola 日本 🎤', 65001)).toBe('hola 日本 🎤');
  });
});
