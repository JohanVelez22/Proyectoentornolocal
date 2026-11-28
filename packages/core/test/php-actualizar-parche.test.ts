import { existsSync } from 'node:fs';
import { readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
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
  for (const m of montajes.splice(0)) await rm(m.base, { recursive: true, force: true });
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
      r.copiaIni!.startsWith(path.join(path.dirname(m.rutas.phpIni('8.3')), 'respaldos')),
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
    expect(r.extensionesCopiadas).toEqual([]);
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
    expect(existsSync(path.join(path.dirname(m.rutas.phpIni('8.3')), 'respaldos'))).toBe(false);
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
