import { existsSync, readFileSync } from 'node:fs';
import { readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  API,
  API_OTRA,
  escribirArbol,
  fotoDe,
  INI,
  montar,
  sha,
  sitio,
  versionCatalogo,
  type Montaje,
} from './php-parche-util';

const montajes: Montaje[] = [];
afterEach(async () => {
  for (const m of montajes.splice(0))
    await rm(m.base, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});
async function nuevo(o: Parameters<typeof montar>[0] = {}): Promise<Montaje> {
  const m = await montar(o);
  montajes.push(m);
  return m;
}

describe('ActualizadorPhp.plan', () => {
  it('parche más nuevo de la rama, sitios afectados y enUso', async () => {
    const m = await nuevo({ sitios: [sitio('a', '8.3'), sitio('b', '8.3'), sitio('c', '8.4')] });
    m.estado.enUso = true;
    const p = await m.actual.plan('8.3');
    expect(p).toMatchObject({
      rama: '8.3',
      actual: '8.3.14',
      nueva: '8.3.20',
      enUso: true,
      huella: 'fuerte',
      preparado: false,
      anteriorGuardado: null,
    });
    expect(p.sitiosAfectados.map((s) => s.id)).toEqual(['a', 'b']);
    expect(m.instalar).not.toHaveBeenCalled();
  });

  it('rama sin parche nuevo lanza php.parche_sin_novedad', async () => {
    const m = await nuevo();
    m.estado.versiones = [versionCatalogo('8.3.14')];
    await expect(m.actual.plan('8.3')).rejects.toMatchObject({ codigo: 'php.parche_sin_novedad' });
  });

  it('no ofrece un parche sin huella fuerte ni firma', async () => {
    const m = await nuevo();
    m.estado.versiones = [{ ...versionCatalogo(), sha256: null, huella: null }];
    await expect(m.actual.plan('8.3')).rejects.toMatchObject({ codigo: 'catalogo.sin_huella' });
    m.estado.versiones = [
      { ...versionCatalogo(), sha256: null, huella: { algoritmo: 'md5', valor: '0'.repeat(32) } },
    ];
    await expect(m.actual.plan('8.3')).rejects.toMatchObject({ codigo: 'catalogo.sin_huella' });
  });

  it('rechaza ramas con forma rara y ramas no instaladas', async () => {
    const m = await nuevo();
    for (const r of ['8.3.20', '../x', '', '8']) {
      await expect(m.actual.plan(r)).rejects.toMatchObject({ codigo: 'php.argumento_invalido' });
    }
    await expect(m.actual.plan('8.4')).rejects.toMatchObject({ codigo: 'php.rama_no_instalada' });
  });
});

describe('ActualizadorPhp.preparar', () => {
  it('copia byte a byte el php.ini antes de instalar y no lo toca', async () => {
    const m = await nuevo();
    const antes = sha(await readFile(m.rutas.phpIni('8.3')));
    const marcasAntes = await fotoDe(path.dirname(m.rutas.phpIni('8.3')));
    const r = await m.actual.preparar('8.3');
    expect(r.copiaIni).not.toBeNull();
    expect(
      r.copiaIni!.startsWith(path.join(path.dirname(m.rutas.phpIni('8.3')), 'copias-parche')),
    ).toBe(true);
    const copia = await readFile(r.copiaIni!);
    expect(Buffer.compare(copia, INI)).toBe(0);
    expect(copia.includes(0xf1)).toBe(true);
    expect(sha(await readFile(m.rutas.phpIni('8.3')))).toBe(antes);
    // Las marcas siguen ahí, intactas (solo se añadió la carpeta de respaldos).
    const despues = await fotoDe(path.dirname(m.rutas.phpIni('8.3')));
    for (const [k, v] of Object.entries(marcasAntes)) expect(despues[k]).toBe(v);
    expect(existsSync(path.join(path.dirname(m.rutas.phpIni('8.3')), 'editado-por-usuario'))).toBe(
      true,
    );
    expect(m.llamadas.indexOf('instalar')).toBeGreaterThan(-1);
  });

  it('traslada las DLL de terceros referenciadas en php.ini y ausentes en el parche', async () => {
    const m = await nuevo();
    const r = await m.actual.preparar('8.3');
    expect(r.extensionesCopiadas).toEqual(['php_xdebug.dll']);
    expect(await readFile(path.join(r.carpeta, 'ext', 'php_xdebug.dll'), 'utf8')).toBe(
      `xdebug${API}`,
    );
    // Las propias de PHP (php_curl.dll) no se copian: queda la del parche.
    expect(await readFile(path.join(r.carpeta, 'ext', 'php_curl.dll'), 'utf8')).toBe(
      `curl-nuevo${API}`,
    );
    // El original sigue en su sitio.
    expect(existsSync(path.join(m.rutas.bin('php', '8.3'), 'ext', 'php_xdebug.dll'))).toBe(true);
  });

  it('avisa si una DLL de terceros es de otra API de PHP, sin activar ni desactivar nada', async () => {
    const m = await nuevo();
    await writeFile(
      path.join(m.rutas.bin('php', '8.3'), 'ext', 'php_xdebug.dll'),
      `xdebug${API_OTRA}`,
    );
    const iniAntes = await readFile(m.rutas.phpIni('8.3'));
    const r = await m.actual.preparar('8.3');
    expect(r.avisosExtensiones).toEqual([
      { archivo: 'php_xdebug.dll', apiExtension: API_OTRA, apiPhp: API },
    ]);
    // El plan, con el parche preparado, también lo lista antes del cambio.
    const p = await m.actual.plan('8.3');
    expect(p.preparado).toBe(true);
    expect(p.avisosExtensiones).toHaveLength(1);
    expect(Buffer.compare(await readFile(m.rutas.phpIni('8.3')), iniAntes)).toBe(0);
  });

  it('con la misma API no hay aviso', async () => {
    const m = await nuevo();
    expect((await m.actual.preparar('8.3')).avisosExtensiones).toEqual([]);
  });

  it('verifica que el parche arranca con el php.ini actual', async () => {
    const m = await nuevo();
    await m.actual.preparar('8.3');
    expect(m.probarPhp).toHaveBeenCalledWith(
      m.rutas.parchePhp('8.3', '8.3.20'),
      m.rutas.phpIni('8.3'),
    );
  });

  it('si el parche no arranca, o informa otra versión, se borra y la rama queda intacta', async () => {
    const m = await nuevo();
    const antes = await fotoDe(m.rutas.bin('php', '8.3'));
    m.probarPhp.mockRejectedValueOnce(new Error('Unable to load dynamic library'));
    await expect(m.actual.preparar('8.3')).rejects.toMatchObject({
      codigo: 'php.parche_no_arranca',
    });
    expect(existsSync(m.rutas.parchePhp('8.3', '8.3.20'))).toBe(false);
    m.probarPhp.mockResolvedValueOnce('8.3.19');
    await expect(m.actual.preparar('8.3')).rejects.toMatchObject({
      codigo: 'php.parche_no_arranca',
    });
    expect(existsSync(m.rutas.parchePhp('8.3', '8.3.20'))).toBe(false);
    expect(await fotoDe(m.rutas.bin('php', '8.3'))).toEqual(antes);
  });

  it('una instalación que falla no deja nada y se propaga el error', async () => {
    const m = await nuevo();
    m.instalar.mockRejectedValueOnce(
      Object.assign(new Error('x'), { codigo: 'catalogo.huella_no_coincide' }),
    );
    await expect(m.actual.preparar('8.3')).rejects.toMatchObject({
      codigo: 'catalogo.huella_no_coincide',
    });
    expect(existsSync(m.rutas.parchePhp('8.3', '8.3.20'))).toBe(false);
  });

  it('rama sin php.ini es válido (copiaIni null) y no inventa uno', async () => {
    const m = await nuevo({ sinIni: true });
    const r = await m.actual.preparar('8.3');
    expect(r.copiaIni).toBeNull();
    expect(r.extensionesCopiadas).toEqual(['php_xdebug.dll']);
    expect(m.probarPhp).toHaveBeenCalledWith(r.carpeta, null);
    expect(existsSync(m.rutas.phpIni('8.3'))).toBe(false);
  });

  it('no detiene ni reinicia nada ni toma instantánea', async () => {
    const m = await nuevo();
    m.estado.enUso = true;
    await m.actual.preparar('8.3');
    expect(m.detenerRama).not.toHaveBeenCalled();
    expect(m.arrancarRama).not.toHaveBeenCalled();
    expect(m.instantanea).not.toHaveBeenCalled();
  });

  it('es idempotente: si ya está preparado no vuelve a descargar', async () => {
    const m = await nuevo();
    await m.actual.preparar('8.3');
    const r = await m.actual.preparar('8.3');
    expect(m.instalar).toHaveBeenCalledTimes(1);
    expect(r.nueva).toBe('8.3.20');
  });

  it('sin espacio libre suficiente: error del catálogo y no se descarga ni se copia nada', async () => {
    const m = await nuevo({ extra: { espacioLibre: async () => 100 * 1048576 } });
    await expect(m.actual.preparar('8.3')).rejects.toMatchObject({
      codigo: 'php.parche_sin_espacio',
      datos: { libres: 100 },
    });
    expect(m.instalar).not.toHaveBeenCalled();
    expect(existsSync(path.join(path.dirname(m.rutas.phpIni('8.3')), 'copias-parche'))).toBe(false);
  });

  it('la estimación de espacio incluye el zip, lo extraído y un margen', async () => {
    const lim = 40 * 1048576 + 100 * 1048576 + 256 * 1048576;
    const justo = await nuevo({ extra: { espacioLibre: async () => lim - 1 } });
    await expect(justo.actual.preparar('8.3')).rejects.toMatchObject({
      codigo: 'php.parche_sin_espacio',
    });
    const holgado = await nuevo({ extra: { espacioLibre: async () => lim + 1 } });
    await holgado.actual.preparar('8.3');
    expect(holgado.instalar).toHaveBeenCalledTimes(1);
  });

  it('un parche preparado antes y superado por otro más nuevo se borra (solo uno por delante)', async () => {
    const m = await nuevo();
    await escribirArbol(m.rutas.parchePhp('8.3', '8.3.18'), {
      'php-cgi.exe': 'VIEJO',
      '.pel-version': '8.3.18',
    });
    await m.actual.preparar('8.3');
    expect((await readdir(m.rutas.parchesPhp('8.3'))).sort()).toEqual(['8.3.20']);
  });
});

describe('A2: DLL que no están en el php.ini', () => {
  it('copia toda DLL de ext/ del actual que el zip no trae, referenciada o no (Xdebug por sitio, extensiones inactivas)', async () => {
    const m = await nuevo();
    await escribirArbol(path.join(m.rutas.bin('php', '8.3'), 'ext'), {
      'php_inactiva.dll': `inactiva${API}`,
      'php_xdebug_sitio-3.3.dll': `sitio${API}`,
      'LEEME.txt': 'no es una DLL',
    });
    const r = await m.actual.preparar('8.3');
    expect(r.extensionesCopiadas).toEqual([
      'php_inactiva.dll',
      'php_xdebug.dll',
      'php_xdebug_sitio-3.3.dll',
    ]);
    for (const f of r.extensionesCopiadas) {
      expect(existsSync(path.join(r.carpeta, 'ext', f))).toBe(true);
    }
    // Las propias de PHP que el zip ya trae no se tocan y lo que no es DLL no se copia.
    expect(await readFile(path.join(r.carpeta, 'ext', 'php_curl.dll'), 'utf8')).toBe(
      `curl-nuevo${API}`,
    );
    expect(existsSync(path.join(r.carpeta, 'ext', 'LEEME.txt'))).toBe(false);
  });

  it('también sin php.ini', async () => {
    const m = await nuevo({ sinIni: true });
    const r = await m.actual.preparar('8.3');
    expect(r.extensionesCopiadas).toContain('php_xdebug.dll');
  });

  it('el aviso de API vale para todas las DLL copiadas, no solo las del php.ini', async () => {
    const m = await nuevo();
    await escribirArbol(path.join(m.rutas.bin('php', '8.3'), 'ext'), {
      'php_inactiva.dll': `inactiva${API_OTRA}`,
    });
    const r = await m.actual.preparar('8.3');
    expect(r.avisosExtensiones).toEqual([
      { archivo: 'php_inactiva.dll', apiExtension: API_OTRA, apiPhp: API },
    ]);
    // Y el plan, con el parche ya preparado, lo sigue listando.
    expect((await m.actual.plan('8.3')).avisosExtensiones).toHaveLength(1);
  });
});

describe('A2: arrancarRama de verdad (pools de los sitios)', () => {
  it('crearArrancarRama falla si el pool de un sitio no arranca (y el cambio se deshace)', async () => {
    const { crearArrancarRama } = await import('../src/php/actualizarParche');
    const iniciar = vi.fn(async () => undefined);
    const ok = crearArrancarRama({ iniciar, erroresPools: async () => new Map() });
    await expect(ok('8.3')).resolves.toBeUndefined();
    expect(iniciar).toHaveBeenCalledWith('8.3');
    const mal = crearArrancarRama({
      iniciar,
      erroresPools: async () => new Map([['sitio-a', new Error('puerto ocupado')]]),
    });
    await expect(mal('8.3')).rejects.toMatchObject({
      codigo: 'php.sitio_no_arranco',
      datos: { sitio: 'sitio-a' },
    });
  });

  it('un cambio cuyo arrancarRama falla por un pool de sitio se deshace del todo', async () => {
    const { crearArrancarRama } = await import('../src/php/actualizarParche');
    let intento = 0;
    const m = await nuevo({
      extra: {
        arrancarRama: async (r) => {
          intento += 1;
          // El primer arranque (con el PHP nuevo) rompe un pool; el segundo (el restaurado) va bien.
          await crearArrancarRama({
            iniciar: async () => undefined,
            erroresPools: async () =>
              intento === 1 ? new Map([['s', new Error('x')]]) : new Map(),
          })(r);
        },
      },
    });
    await m.actual.preparar('8.3');
    m.estado.enUso = true;
    await expect(m.actual.cambiar('8.3', { confirmado: true })).rejects.toMatchObject({
      codigo: 'php.parche_revertido',
    });
    expect(await readFile(path.join(m.rutas.bin('php', '8.3'), 'php-cgi.exe'), 'utf8')).toBe(
      'ACTUAL',
    );
    expect(intento).toBe(2);
  });

  it('el núcleo usa crearArrancarRama con los errores de los pools', async () => {
    const src = readFileSync(path.join(__dirname, '..', 'src', 'nucleo.ts'), 'utf8');
    expect(src).toMatch(/arrancarRama:\s*crearArrancarRama\(/);
    expect(src).toContain('pools.sincronizar({ rama: r })');
  });
});

describe('M1: preparar toma el cerrojo de PHP', () => {
  it('un preparar en curso hace esperar a cambiar (misma versión, mismo cerrojo)', async () => {
    const m = await nuevo();
    await m.actual.preparar('8.3'); // 8.3.20 listo
    m.llamadas.length = 0;
    m.estado.versiones = [versionCatalogo('8.3.25')];
    let soltar: () => void = () => undefined;
    const puerta = new Promise<void>((r) => (soltar = r));
    const original = m.deps.instalador.instalar;
    m.instalar.mockImplementationOnce(async (v, o) => {
      m.llamadas.push('instalar-empieza');
      await puerta;
      await original(v, o);
      m.llamadas.push('instalar-termina');
    });
    const p = m.actual.preparar('8.3');
    // Se espera al suceso, no a un reloj: con el equipo cargado 20 ms no bastan.
    await vi.waitFor(() => expect(m.llamadas).toEqual(['instalar-empieza']), { timeout: 15_000 });
    const c = m.actual.cambiar('8.3', { confirmado: true });
    await new Promise((r) => setTimeout(r, 40));
    expect(m.llamadas).toEqual(['instalar-empieza']);
    soltar();
    await Promise.all([p, c]);
    expect(m.llamadas.indexOf('instalar-termina')).toBeLessThan(m.llamadas.indexOf('instantanea'));
  });

  it('dos preparar a la vez: la segunda ve el parche ya preparado y no descarga otra vez', async () => {
    const m = await nuevo();
    const [a, b] = await Promise.all([m.actual.preparar('8.3'), m.actual.preparar('8.3')]);
    expect(m.instalar).toHaveBeenCalledTimes(1);
    expect(a.nueva).toBe('8.3.20');
    expect(b.nueva).toBe('8.3.20');
  });
});

describe('M6: lo superado se borra solo cuando el parche nuevo ya arrancó', () => {
  it('si la prueba falla, el preparado anterior sigue ahí', async () => {
    const m = await nuevo();
    await escribirArbol(m.rutas.parchePhp('8.3', '8.3.18'), {
      'php-cgi.exe': 'VIEJO',
      '.pel-version': '8.3.18',
    });
    m.probarPhp.mockRejectedValueOnce(new Error('no arranca'));
    await expect(m.actual.preparar('8.3')).rejects.toMatchObject({
      codigo: 'php.parche_no_arranca',
    });
    expect(existsSync(m.rutas.parchePhp('8.3', '8.3.18'))).toBe(true);
    await m.actual.preparar('8.3');
    expect(existsSync(m.rutas.parchePhp('8.3', '8.3.18'))).toBe(false);
  });
});

describe('M5: carpetas huérfanas y borrados que fallan', () => {
  it('preparar purga lo que no es ni la anterior ni el preparado más nuevo', async () => {
    const m = await nuevo();
    await escribirArbol(m.rutas.parchesPhp('8.3'), {
      '8.3.1/sin-marca.txt': 'resto de una instalación cortada',
      '8.3.5/php-cgi.exe': 'x',
      '8.3.5/.pel-version': '8.3.5',
      '8.3.10/php-cgi.exe': 'anterior',
      '8.3.10/.pel-version': '8.3.10',
      'ajena/nota.txt': 'no es nuestra: no se toca',
    });
    await writeFile(
      path.join(path.dirname(m.rutas.phpIni('8.3')), 'parche.json'),
      JSON.stringify({ anterior: '8.3.10', nueva: '8.3.14' }),
    );
    await m.actual.preparar('8.3');
    expect((await readdir(m.rutas.parchesPhp('8.3'))).sort()).toEqual([
      '8.3.10',
      '8.3.20',
      'ajena',
    ]);
  });

  it('un borrado de la más antigua que falla se dice en el resultado (no es silencioso)', async () => {
    const m = await nuevo({
      extra: {
        borrar: async (ruta) => {
          if (ruta.includes('8.3.14')) throw new Error('EBUSY: bloqueado');
          await rm(ruta, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
        },
      },
    });
    await m.actual.preparar('8.3');
    await m.actual.cambiar('8.3', { confirmado: true }); // 8.3.14 pasa a «anterior»
    m.estado.versiones = [versionCatalogo('8.3.25')];
    await m.actual.preparar('8.3');
    const r = await m.actual.cambiar('8.3', { confirmado: true });
    expect(r.borrada).toBeNull();
    expect(r.noBorrada).toBe('8.3.14');
  });
});

describe('B1 y B5: preparar', () => {
  it('no poder medir el espacio libre → php.parche_espacio_ilegible', async () => {
    const m = await nuevo({
      extra: {
        espacioLibre: async () => {
          throw new Error('EPERM: statfs');
        },
      },
    });
    await expect(m.actual.preparar('8.3')).rejects.toMatchObject({
      codigo: 'php.parche_espacio_ilegible',
    });
    expect(m.instalar).not.toHaveBeenCalled();
  });

  it('guarda la huella del ejecutable del parche', async () => {
    const m = await nuevo();
    const r = await m.actual.preparar('8.3');
    const h = (await readFile(path.join(r.carpeta, '.pel-exe-sha256'), 'utf8')).trim();
    expect(h).toBe(sha(await readFile(path.join(r.carpeta, 'php-cgi.exe'))));
  });
});

describe('B2: sin huella fuerte pero con una anterior guardada', () => {
  it('el plan no lanza: sin parche nuevo que ofrecer, pero «Volver» sigue disponible', async () => {
    const m = await nuevo();
    await m.actual.preparar('8.3');
    await m.actual.cambiar('8.3', { confirmado: true }); // 8.3.14 queda guardada
    m.estado.versiones = [{ ...versionCatalogo('8.3.30'), sha256: null, huella: null }];
    const p = await m.actual.plan('8.3');
    expect(p.nueva).toBeNull();
    expect(p.anteriorGuardado).toBe('8.3.14');
  });

  it('sin anterior guardada ni parche preparado sigue lanzando catalogo.sin_huella', async () => {
    const m = await nuevo();
    m.estado.versiones = [{ ...versionCatalogo(), sha256: null, huella: null }];
    await expect(m.actual.plan('8.3')).rejects.toMatchObject({ codigo: 'catalogo.sin_huella' });
  });
});

describe('B8: la copia previa del php.ini no rota las copias del usuario', () => {
  it('con 20 copias del usuario, preparar no borra ninguna y guarda la suya aparte', async () => {
    const m = await nuevo();
    const respaldos = path.join(path.dirname(m.rutas.phpIni('8.3')), 'respaldos');
    for (let i = 0; i < 20; i++) {
      const n = String(i).padStart(2, '0');
      await escribirArbol(respaldos, {
        [`php.ini-2026-01-${n === '00' ? '01' : n}T10-00-00-000Z.txt`]: `copia ${i}`,
      });
    }
    const antes = (await readdir(respaldos)).sort();
    const r = await m.actual.preparar('8.3');
    expect((await readdir(respaldos)).sort()).toEqual(antes);
    expect(r.copiaIni).not.toBeNull();
    expect(r.copiaIni!.startsWith(respaldos)).toBe(false);
    expect(path.basename(path.dirname(r.copiaIni!))).toBe('copias-parche');
    expect(Buffer.compare(await readFile(r.copiaIni!), INI)).toBe(0);
  });

  it('de sus propias copias conserva solo las 5 últimas', async () => {
    const m = await nuevo();
    const carpeta = path.join(path.dirname(m.rutas.phpIni('8.3')), 'copias-parche');
    for (let i = 1; i <= 8; i++) {
      await escribirArbol(carpeta, { [`php.ini-2026-01-0${i}T10-00-00-000Z.txt`]: `c${i}` });
    }
    await m.actual.preparar('8.3');
    const quedan = await readdir(carpeta);
    expect(quedan).toHaveLength(5);
    expect(quedan).not.toContain('php.ini-2026-01-01T10-00-00-000Z.txt');
  });
});

describe('A2: DLL de dependencias en la raíz de PHP', () => {
  it('copia también las DLL de la raíz que el zip no trae (p. ej. las de imagick) y las lista', async () => {
    const m = await nuevo();
    await escribirArbol(m.rutas.bin('php', '8.3'), {
      'CORE_RL_MagickCore_.dll': 'dependencia de imagick',
      'LEEME.txt': 'no es una DLL',
    });
    const r = await m.actual.preparar('8.3');
    expect(r.extensionesCopiadas).toContain('CORE_RL_MagickCore_.dll');
    expect(await readFile(path.join(r.carpeta, 'CORE_RL_MagickCore_.dll'), 'utf8')).toBe(
      'dependencia de imagick',
    );
    expect(existsSync(path.join(r.carpeta, 'LEEME.txt'))).toBe(false);
    // Lo que el zip ya trae no se pisa.
    expect(await readFile(path.join(r.carpeta, 'php8.dll'), 'utf8')).toContain(API);
    const lista = JSON.parse(
      await readFile(path.join(r.carpeta, '.pel-extensiones-ajenas.json'), 'utf8'),
    );
    expect(lista.raiz).toEqual(['CORE_RL_MagickCore_.dll']);
    expect(lista.ext).toContain('php_xdebug.dll');
  });
});
