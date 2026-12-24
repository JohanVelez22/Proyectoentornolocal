import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import {
  carpetaExistente,
  idNoVacio,
  objetoPlano,
  servicioDelCatalogo,
  texto,
  tipoRuntime,
  urlAbrible,
  ipv4,
  urlFtpSegura,
  urlHttp,
  validarPedidoRequisitos,
} from '../src/main/validacion';

const dir = mkdtempSync(join(tmpdir(), 'pel-val-'));
const archivo = join(dir, 'a.exe');
writeFileSync(archivo, 'x');
afterAll(() => rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

describe('urlHttp', () => {
  it('acepta http y https', () => {
    expect(urlHttp('https://a.trycloudflare.com/x')).toBe('https://a.trycloudflare.com/x');
    expect(urlHttp('http://localhost')).toBe('http://localhost/');
  });
  it.each(['file:///c:/a.exe', 'javascript:alert(1)', 'ms-msdt:/x', 'nada', '', 5, null])(
    'rechaza %s',
    (v) => {
      expect(() => urlHttp(v)).toThrow();
    },
  );
});

describe('carpetaExistente', () => {
  it('acepta una carpeta', async () => {
    expect(await carpetaExistente(dir)).toBe(dir);
  });
  it('rechaza archivos, inexistentes y no-cadenas', async () => {
    await expect(carpetaExistente(archivo)).rejects.toThrow('La ruta no es una carpeta');
    await expect(carpetaExistente(join(dir, 'no'))).rejects.toThrow('La ruta no es una carpeta');
    await expect(carpetaExistente(42)).rejects.toThrow();
  });
});

describe('tipos básicos', () => {
  it('texto, id y objeto', () => {
    expect(texto('a')).toBe('a');
    expect(() => texto(1)).toThrow();
    expect(() => idNoVacio('  ')).toThrow();
    expect(idNoVacio('x')).toBe('x');
    expect(objetoPlano({ a: 1 })).toEqual({ a: 1 });
    for (const v of [null, [], 'x', new Date(), new Map()]) {
      expect(() => objetoPlano(v)).toThrow();
    }
  });
});

describe('D5: runtimes de Java, .NET, Go y Rust', () => {
  it('tipoRuntime acepta los seis y servicioDelCatalogo los cuatro instalables nuevos', () => {
    for (const t of [
      'node',
      'python',
      'java',
      'dotnet',
      'go',
      'rust',
      'bun',
      'deno',
      'zig',
      'kotlin',
      'dart',
      'ruby',
      'maven',
      'gradle',
    ]) {
      expect(tipoRuntime(t)).toBe(t);
      expect(servicioDelCatalogo(t)).toBe(t);
    }
    for (const mal of ['php', '', 'GO', 5, null, '../go']) {
      expect(() => tipoRuntime(mal)).toThrow('runtime');
    }
    expect(() => servicioDelCatalogo('cobol')).toThrow('servicio');
  });
});

describe('D7: urlFtpSegura', () => {
  it('acepta la forma exacta ftp://usuario@ip:puerto/', () => {
    expect(urlFtpSegura('ftp://u@127.0.0.1:2121/')).toBe('ftp://u@127.0.0.1:2121/');
    expect(urlFtpSegura('ftp://a%40b@192.168.1.5:21/')).toBe('ftp://a%40b@192.168.1.5:21/');
    expect(urlFtpSegura('ftp://sitio.dev_1~x-y@10.0.0.2:2121/')).toBe(
      'ftp://sitio.dev_1~x-y@10.0.0.2:2121/',
    );
  });
  it.each([
    'ftp://u:p@127.0.0.1:2121/',
    'ftp://u:@127.0.0.1:2121/',
    'file:///c:/a.exe',
    'ftp://127.0.0.1:2121/../x',
    'ftp://u@127.0.0.1:2121/../x',
    'ftp://u@127.0.0.1:2121/carpeta',
    'ftp://u@127.0.0.1:2121/?a=1',
    'ftp://u@127.0.0.1:2121/#x',
    // G1: explorer.exe separa argumentos por comas; el usuario no admite signos de argumento.
    'ftp://evil.example.com,@1.2.3.4:21/',
    'ftp://a,b@127.0.0.1:21/',
    'ftp://a;b@127.0.0.1:21/',
    'ftp://a=b@127.0.0.1:21/',
    'ftp://a&b@127.0.0.1:21/',
    'ftp://a!b@127.0.0.1:21/',
    'ftp://u@1.2.3.4:21/',
    'ftp://u@8.8.8.8:2121/',
    'ftp://u@172.32.0.1:21/',
    'ftp://u@evil.example.com:2121/',
    'ftp://u@127.0.0.1/',
    'ftp://u@999.0.0.1:2121/',
    'ftp://u@127.0.0.1:99999/',
    'ftp://@127.0.0.1:2121/',
    'http://u@127.0.0.1:2121/',
    5,
    null,
  ])('rechaza %s', (v) => {
    expect(() => urlFtpSegura(v)).toThrow();
  });
});

describe('D7: urlAbrible', () => {
  it('admite http, https y ftp seguro; nada más', () => {
    expect(urlAbrible('https://a.test/x')).toBe('https://a.test/x');
    expect(urlAbrible('ftp://u@127.0.0.1:2121/')).toBe('ftp://u@127.0.0.1:2121/');
    expect(() => urlAbrible('ftp://u:p@127.0.0.1:2121/')).toThrow();
    expect(() => urlAbrible('file:///c:/a.exe')).toThrow();
  });
});

describe('D25: ipv4', () => {
  it('acepta cuatro octetos y rechaza todo lo demás', () => {
    expect(ipv4('192.168.1.50')).toBe('192.168.1.50');
    for (const mala of [
      '',
      '192.168.1',
      '192.168.1.256',
      '1.2.3.4; x',
      ' 1.2.3.4',
      '::1',
      'a.b.c.d',
      7,
      null,
    ]) {
      expect(() => ipv4(mala), String(mala)).toThrow();
    }
  });
});

describe('requisitos de Nuevo proyecto (solo tipo, plantilla y starter kit)', () => {
  it('acepta un tipo conocido con su starter kit y una plantilla por id', () => {
    expect(validarPedidoRequisitos({ tipo: 'laravel', starterKit: 'react' })).toEqual({
      tipo: 'laravel',
      starterKit: 'react',
    });
    expect(validarPedidoRequisitos({ tipo: 'estatico', plantilla: 'mi-plantilla' })).toEqual({
      tipo: 'estatico',
      plantilla: 'mi-plantilla',
    });
  });
  it('rechaza tipos, kits, plantillas con ruta y claves que no vienen al caso', () => {
    for (const v of [
      null,
      { tipo: 'cobol' },
      { tipo: 'laravel', starterKit: 'angular' },
      { tipo: 'laravel', plantilla: '../x' },
      { tipo: 'laravel', carpeta: 'C:/x' },
    ]) {
      expect(() => validarPedidoRequisitos(v)).toThrow();
    }
  });
});

describe('rutas: red y mayúsculas (refuerzos)', () => {
  it('carpetaExistente no toca una ruta de red, salvo la elegida en un diálogo', async () => {
    const { carpetaExistente } = await import('../src/main/validacion');
    for (const r of ['\\\\equipo\\recurso', '//equipo/recurso', '\\\\?\\C:\\Windows']) {
      await expect(carpetaExistente(r)).rejects.toThrow('La ruta no es una carpeta');
    }
    // Con `red: true` se consulta (aquí no existe: el mismo error, pero tras mirar).
    await expect(
      carpetaExistente('\\\\127.0.0.1\\no-existe-wolfcore\\x', { red: true }),
    ).rejects.toThrow('La ruta no es una carpeta');
    expect(await carpetaExistente(process.cwd())).toBe(process.cwd());
  });

  it('RutasElegidas: fuera de Windows las mayúsculas distinguen; en Windows no', async () => {
    const { RutasElegidas } = await import('../src/main/validacion');
    const linux = new RutasElegidas('linux');
    linux.registrar('/home/u/Datos');
    expect(linux.tiene('/home/u/Datos')).toBe(true);
    expect(linux.tiene('/home/u/Datos/')).toBe(true);
    expect(linux.tiene('/home/u/datos')).toBe(false);
    const mac = new RutasElegidas('darwin');
    mac.registrar('/Users/u/Datos');
    expect(mac.tiene('/Users/u/DATOS')).toBe(false);
    const win = new RutasElegidas('win32');
    win.registrar('C:\\Users\\U\\Datos');
    expect(win.tiene('c:/users/u/datos/')).toBe(true);
  });
});

describe('acotado: tope de tamaño y forma de datos en la frontera', () => {
  it('deja pasar datos normales y devuelve el mismo valor', async () => {
    const { acotado } = await import('../src/main/validacion');
    const v = { url: 'http://x.test', cabeceras: [{ nombre: 'a', valor: 'b' }], n: 1, nulo: null };
    expect(acotado(v, 'petición', { caracteres: 1000 })).toBe(v);
    expect(acotado(undefined, 'id', { caracteres: 10 })).toBeUndefined();
    expect(acotado('hola', 'id', { caracteres: 4, valores: 1, niveles: 0 })).toBe('hola');
  });

  it('rechaza lo desmedido: texto, número de valores y anidación', async () => {
    const { acotado } = await import('../src/main/validacion');
    const mal = /Argumento no válido: dato/;
    expect(() => acotado('x'.repeat(11), 'dato', { caracteres: 10 })).toThrow(mal);
    expect(() =>
      acotado({ a: 'x'.repeat(6), b: 'y'.repeat(6) }, 'dato', { caracteres: 10 }),
    ).toThrow(mal);
    expect(() => acotado({ ['k'.repeat(20)]: 1 }, 'dato', { caracteres: 10 })).toThrow(mal);
    expect(() => acotado(new Array(100).fill(0), 'dato', { caracteres: 10, valores: 50 })).toThrow(
      mal,
    );
    let hondo: unknown = 1;
    for (let i = 0; i < 40; i++) hondo = [hondo];
    expect(() => acotado(hondo, 'dato', { caracteres: 10 })).toThrow(mal);
    const ciclo: Record<string, unknown> = {};
    ciclo['yo'] = ciclo;
    expect(() => acotado(ciclo, 'dato', { caracteres: 1000 })).toThrow(mal);
    expect(() => acotado({ a: 1 }, 'dato', { caracteres: 10, valores: 1, niveles: 0 })).toThrow(
      mal,
    );
  });

  it('rechaza lo que no son datos: funciones, clases, fechas, mapas', async () => {
    const { acotado } = await import('../src/main/validacion');
    for (const v of [() => 1, new Date(), new Map(), Symbol('x'), 10n, { a: new (class A {})() }]) {
      expect(() => acotado(v, 'dato', { caracteres: 1000 })).toThrow(/Argumento no válido/);
    }
  });
});

describe('explorador de datos: opciones y SQL', () => {
  it('acepta tabla, filtros, orden y página válidos', async () => {
    const { opcionesExplorador } = await import('../src/main/validacion');
    const o = opcionesExplorador({
      tabla: 'clientes',
      esquema: 'public',
      pagina: 2,
      tamano: 25,
      filtros: [{ columna: 'nombre', operador: 'contiene', valor: 'ana' }],
      orden: [{ columna: 'id', desc: true }],
    });
    expect(o.tabla).toBe('clientes');
    expect(o.filtros?.[0]).toEqual({ columna: 'nombre', operador: 'contiene', valor: 'ana' });
    expect(o.orden?.[0]).toEqual({ columna: 'id', desc: true });
  });

  it('rechaza un operador fuera de la lista y un tamaño por encima del máximo', async () => {
    const { opcionesExplorador } = await import('../src/main/validacion');
    expect(() =>
      opcionesExplorador({ tabla: 't', filtros: [{ columna: 'a', operador: 'DROP' }] }),
    ).toThrow(/Argumento no válido/);
    expect(() => opcionesExplorador({ tabla: 't', tamano: 100000 })).toThrow(/Argumento no válido/);
  });

  it('rechaza claves de más y una tabla vacía', async () => {
    const { opcionesExplorador } = await import('../src/main/validacion');
    expect(() => opcionesExplorador({ tabla: 't', otra: 1 })).toThrow(/Argumento no válido/);
    expect(() => opcionesExplorador({ tabla: '' })).toThrow(/Argumento no válido/);
  });

  it('el SQL permite saltos de línea pero no cadenas vacías ni caracteres de control', async () => {
    const { sqlExplorador } = await import('../src/main/validacion');
    expect(sqlExplorador('SELECT 1\nFROM t')).toBe('SELECT 1\nFROM t');
    expect(() => sqlExplorador('')).toThrow(/Argumento no válido/);
    expect(() => sqlExplorador('SELECT\u0000 1')).toThrow(/Argumento no válido/);
  });
});
