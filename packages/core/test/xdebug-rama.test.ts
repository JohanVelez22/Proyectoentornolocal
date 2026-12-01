import { describe, expect, it } from 'vitest';
import { catalogo, type ExtensionPhpCatalogo } from '../src/catalogo/catalogo';
import { ErrorWolf } from '../src/errores';
import {
  bloqueXdebugRama,
  FIN_BLOQUE_XDEBUG,
  INICIO_BLOQUE_XDEBUG,
  iniConXdebugRama,
  launchJsonXdebug,
  leerXdebugRama,
  validarAjustesXdebugRama,
  XDEBUG_RAMA_POR_DEFECTO,
  XdebugRama,
  type DepsXdebugRama,
} from '../src/php/xdebugRama';
import type { VarianteExtensionPhp } from '../src/catalogo/catalogo';

const INI = [
  '[PHP]',
  'memory_limit = 256M',
  'zend_extension=opcache',
  ';zend_extension=xdebug',
  '',
].join('\r\n');

describe('bloque de Xdebug en el php.ini de la rama', () => {
  it('encender agrega el bloque al final con zend_extension, modos, trigger, 127.0.0.1 y 9003', () => {
    const t = iniConXdebugRama(INI, true, XDEBUG_RAMA_POR_DEFECTO);
    expect(t).toContain('\r\n');
    expect(t.split('\r\n')).toEqual([
      '[PHP]',
      'memory_limit = 256M',
      'zend_extension=opcache',
      ';zend_extension=xdebug',
      '',
      INICIO_BLOQUE_XDEBUG,
      'zend_extension=xdebug',
      'xdebug.mode=debug,develop',
      'xdebug.start_with_request=trigger',
      'xdebug.client_host=127.0.0.1',
      'xdebug.client_port=9003',
      FIN_BLOQUE_XDEBUG,
      '',
    ]);
    const l = leerXdebugRama(t);
    expect(l).toEqual({ activo: true, gestionado: true, ajustes: XDEBUG_RAMA_POR_DEFECTO });
  });

  it('apagar quita el bloque y deja el archivo como estaba', () => {
    const encendido = iniConXdebugRama(INI, true, XDEBUG_RAMA_POR_DEFECTO);
    const apagado = iniConXdebugRama(encendido, false, XDEBUG_RAMA_POR_DEFECTO);
    expect(apagado).toBe(INI);
    expect(leerXdebugRama(apagado).activo).toBe(false);
  });

  it('volver a encender con otros ajustes reemplaza el bloque (nunca dos)', () => {
    const a = iniConXdebugRama(INI, true, XDEBUG_RAMA_POR_DEFECTO);
    const b = iniConXdebugRama(a, true, {
      modo: ['profile', 'debug'],
      inicio: 'yes',
      puerto: 9100,
    });
    expect(b.split(INICIO_BLOQUE_XDEBUG)).toHaveLength(2);
    expect(leerXdebugRama(b).ajustes).toEqual({
      modo: ['debug', 'profile'],
      inicio: 'yes',
      puerto: 9100,
    });
  });

  it('una línea de Xdebug escrita a mano se comenta (no se carga dos veces) y apagar la deja apagada', () => {
    const mano =
      'extension=curl\nzend_extension="C:/php/ext/php_xdebug.dll"\nxdebug.mode=coverage\n';
    expect(leerXdebugRama(mano)).toMatchObject({ activo: true, gestionado: false });
    expect(leerXdebugRama(mano).ajustes.modo).toEqual(['coverage']);
    const on = iniConXdebugRama(mano, true, XDEBUG_RAMA_POR_DEFECTO);
    expect(on).toContain(';zend_extension="C:/php/ext/php_xdebug.dll"');
    expect(on.match(/^zend_extension=/gm)).toHaveLength(1);
    const off = iniConXdebugRama(mano, false, XDEBUG_RAMA_POR_DEFECTO);
    expect(leerXdebugRama(off).activo).toBe(false);
    expect(off).toContain('extension=curl');
  });

  it('un bloque sin cierre (cortado a mano) se quita entero', () => {
    const roto = `a=1\n${INICIO_BLOQUE_XDEBUG}\nzend_extension=xdebug\n`;
    expect(iniConXdebugRama(roto, false, XDEBUG_RAMA_POR_DEFECTO)).toBe('a=1');
  });

  it('el bloque siempre escucha solo en 127.0.0.1', () => {
    expect(bloqueXdebugRama({ modo: ['debug'], inicio: 'yes', puerto: 9003 })).toContain(
      'xdebug.client_host=127.0.0.1',
    );
  });

  it('valida los ajustes que llegan de la interfaz', () => {
    expect(
      validarAjustesXdebugRama({ modo: ['develop', 'debug'], inicio: 'trigger', puerto: 9003 }),
    ).toEqual({ modo: ['debug', 'develop'], inicio: 'trigger', puerto: 9003 });
    for (const malo of [
      null,
      [],
      { modo: [], inicio: 'trigger', puerto: 9003 },
      { modo: ['debug;x'], inicio: 'trigger', puerto: 9003 },
      { modo: ['debug'], inicio: 'siempre', puerto: 9003 },
      { modo: ['debug'], inicio: 'trigger', puerto: 80 },
      { modo: ['debug'], inicio: 'trigger', puerto: 9003.5 },
      { modo: ['debug'], inicio: 'trigger', puerto: 9003, extra: 1 },
    ]) {
      expect(() => validarAjustesXdebugRama(malo)).toThrow(ErrorWolf);
    }
  });

  it('launch.json de VS Code escucha en 127.0.0.1 con el puerto elegido', () => {
    const j = JSON.parse(launchJsonXdebug('PHP 8.4', 9010)) as {
      configurations: Record<string, unknown>[];
    };
    expect(j.configurations[0]).toEqual({
      name: 'WolfCore Xdebug (PHP 8.4)',
      type: 'php',
      request: 'launch',
      port: 9010,
      hostname: '127.0.0.1',
    });
  });
});

describe('catálogo de Xdebug', () => {
  it('cada DLL de Xdebug viene de xdebug.org con su SHA-256 publicado', () => {
    const x = catalogo.extensionesPhp.filter((e) => e.nombre === 'xdebug');
    expect(x.length).toBeGreaterThan(0);
    for (const e of x) {
      expect(e.url).toMatch(
        /^https:\/\/xdebug\.org\/files\/php_xdebug-[\d.]+-\d\.\d-(nts|ts)-vs1[67]-x86_64\.dll$/,
      );
      expect(e.sha256).toMatch(/^[0-9a-f]{64}$/);
      expect(e.zend).toBe(true);
    }
  });
});

const ENTRADA: ExtensionPhpCatalogo = {
  nombre: 'xdebug',
  version: '3.5.3',
  rama: '8.4',
  variante: 'nts-vs17-x64',
  url: 'https://xdebug.org/files/php_xdebug-3.5.3-8.4-nts-vs17-x86_64.dll',
  sha256: 'a'.repeat(64),
  formato: 'archivo',
  zend: true,
};

function dobles(
  o: { dll?: boolean; variante?: VarianteExtensionPhp; catalogo?: ExtensionPhpCatalogo[] } = {},
) {
  let texto = INI;
  let dll = o.dll ?? false;
  const llamadas: string[] = [];
  const d: DepsXdebugRama = {
    ini: {
      leer: async () => texto,
      guardar: async (_r, nuevo) => {
        llamadas.push('guardar');
        texto = nuevo;
        return { respaldo: 'php.ini-x.txt' };
      },
    },
    extensiones: {
      tieneDll: () => dll,
      variante: async () => {
        llamadas.push('variante');
        return o.variante ?? 'nts-vs17-x64';
      },
      instalarArchivo: async () => {
        llamadas.push('descargar');
        dll = true;
        return { cambiada: true };
      },
    },
    catalogo: o.catalogo ?? [ENTRADA],
    encendida: () => true,
  };
  return { d, llamadas, texto: () => texto };
}

describe('XdebugRama: revisión de seguridad B3', () => {
  it('el estado lista los sitios de la rama con túnel o red local (y nada si no se sabe)', async () => {
    const { d } = dobles({ dll: true });
    const x = new XdebugRama({ ...d, expuestos: async () => ['tienda.test'] });
    expect((await x.estado('8.4')).expuestos).toEqual(['tienda.test']);
    const y = new XdebugRama({
      ...d,
      expuestos: async () => {
        throw new Error('sin túneles');
      },
    });
    expect((await y.estado('8.4')).expuestos).toEqual([]);
    expect((await new XdebugRama(d).estado('8.4')).expuestos).toEqual([]);
  });
});

describe('XdebugRama: revisión de seguridad B2', () => {
  it('con la versión en cambio de parche falla antes de tocar nada', async () => {
    const { d, llamadas } = dobles();
    const x = new XdebugRama({
      ...d,
      guardia: {
        exigir: () => {
          throw new ErrorWolf('php.parche_rama_en_cambio', 'cambio en curso');
        },
      },
    });
    await expect(x.cambiar('8.4', true, XDEBUG_RAMA_POR_DEFECTO)).rejects.toMatchObject({
      codigo: 'php.parche_rama_en_cambio',
    });
    expect(llamadas).toEqual([]);
  });

  it('el php.ini se lee después de descargar la DLL (no se pisa lo que cambió mientras tanto)', async () => {
    const { d, texto } = dobles();
    let actual = INI;
    const x = new XdebugRama({
      ...d,
      ini: {
        leer: async () => actual,
        guardar: async (r, nuevo) => {
          actual = nuevo;
          return d.ini.guardar(r, nuevo);
        },
      },
      extensiones: {
        ...d.extensiones,
        instalarArchivo: async (r, n) => {
          // Otro cambio del php.ini mientras se descargaba.
          actual = `${actual}upload_max_filesize = 64M\n`;
          return d.extensiones.instalarArchivo(r, n);
        },
      },
    });
    await x.cambiar('8.4', true, XDEBUG_RAMA_POR_DEFECTO);
    expect(texto()).toContain('upload_max_filesize = 64M');
    expect(texto()).toContain(INICIO_BLOQUE_XDEBUG);
  });

  it('dos cambios seguidos de la misma rama no se cruzan', async () => {
    const { d } = dobles({ dll: true });
    let actual = INI;
    const orden: string[] = [];
    const x = new XdebugRama({
      ...d,
      ini: {
        leer: async () => actual,
        guardar: async (_r, nuevo) => {
          orden.push(`inicio ${nuevo.includes(INICIO_BLOQUE_XDEBUG) ? 'on' : 'off'}`);
          await new Promise((r) => setTimeout(r, 20));
          actual = nuevo;
          orden.push('fin');
          return { respaldo: 'x' };
        },
      },
    });
    await Promise.all([
      x.cambiar('8.4', true, XDEBUG_RAMA_POR_DEFECTO),
      x.cambiar('8.4', false, XDEBUG_RAMA_POR_DEFECTO),
    ]);
    expect(orden).toEqual(['inicio on', 'fin', 'inicio off', 'fin']);
    expect(actual).not.toContain(INICIO_BLOQUE_XDEBUG);
  });
});

describe('XdebugRama', () => {
  it('estado: apagado, sin DLL, descargable con la versión del catálogo; consulta la compilación una vez', async () => {
    const { d, llamadas } = dobles();
    const x = new XdebugRama(d);
    const e = await x.estado('8.4');
    expect(e).toMatchObject({
      rama: '8.4',
      activo: false,
      dll: false,
      descargable: true,
      versionCatalogo: '3.5.3',
      encendida: true,
      ajustes: XDEBUG_RAMA_POR_DEFECTO,
    });
    await x.estado('8.4');
    expect(llamadas.filter((l) => l === 'variante')).toHaveLength(1);
  });

  it('encender sin DLL la descarga del catálogo y guarda el ini por IniPhp (prueba y reinicio)', async () => {
    const { d, llamadas, texto } = dobles();
    const e = await new XdebugRama(d).cambiar('8.4', true, XDEBUG_RAMA_POR_DEFECTO);
    expect(llamadas).toEqual(['variante', 'descargar', 'guardar']);
    expect(e.activo).toBe(true);
    expect(texto()).toContain(INICIO_BLOQUE_XDEBUG);
  });

  it('sin entrada con huella para la compilación: catalogo.sin_huella y no descarga ni toca el ini', async () => {
    const { d, llamadas, texto } = dobles({ variante: 'ts-vs17-x64' });
    await expect(
      new XdebugRama(d).cambiar('8.4', true, XDEBUG_RAMA_POR_DEFECTO),
    ).rejects.toMatchObject({
      codigo: 'catalogo.sin_huella',
    });
    expect(llamadas).not.toContain('descargar');
    expect(llamadas).not.toContain('guardar');
    expect(texto()).toBe(INI);
    const e = await new XdebugRama(dobles({ catalogo: [] }).d).estado('8.4');
    expect(e.descargable).toBe(false);
  });

  it('con una DLL ya presente funciona sin catálogo', async () => {
    const { d, llamadas } = dobles({ dll: true, catalogo: [] });
    const e = await new XdebugRama(d).cambiar('8.4', true, XDEBUG_RAMA_POR_DEFECTO);
    expect(e.activo).toBe(true);
    expect(llamadas).toEqual(['guardar']);
  });

  it('apagar algo ya apagado no reescribe el ini', async () => {
    const { d, llamadas } = dobles({ dll: true });
    await new XdebugRama(d).cambiar('8.4', false, XDEBUG_RAMA_POR_DEFECTO);
    expect(llamadas).not.toContain('guardar');
  });

  it('rechaza un estado que no es booleano', async () => {
    const { d } = dobles({ dll: true });
    await expect(
      new XdebugRama(d).cambiar('8.4', 'true', XDEBUG_RAMA_POR_DEFECTO),
    ).rejects.toMatchObject({
      codigo: 'php.argumento_invalido',
    });
  });
});
