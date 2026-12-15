import { createHash } from 'node:crypto';
import { existsSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { VersionDisponible } from '../src/catalogo/catalogo';
import { Instalador } from '../src/catalogo/instalador';
import { Eventos, type EventosNucleo } from '../src/eventos';
import { Rutas } from '../src/rutas';
import { zip } from './zip-prueba';

// Todo con carpeta temporal, `fetch` falso y zips generados en memoria: nunca el PHP real.

const sha = (b: Buffer): string => createHash('sha256').update(b).digest('hex');

function fetchDe(cuerpo: Buffer, cortarEn?: number): typeof fetch {
  return (() => {
    const mitad = cortarEn ?? cuerpo.length;
    const stream = new ReadableStream<Uint8Array>({
      start(c) {
        c.enqueue(cuerpo.subarray(0, mitad));
        if (cortarEn !== undefined) c.error(new Error('conexión cortada'));
        else c.close();
      },
    });
    return Promise.resolve(
      new Response(stream, { headers: { 'content-length': String(cuerpo.length) } }),
    );
  }) as unknown as typeof fetch;
}

let base: string;
let rutas: Rutas;
let eventos: Eventos<EventosNucleo>;

beforeEach(async () => {
  base = await mkdtemp(path.join(os.tmpdir(), 'pel-apartado-'));
  rutas = new Rutas(base);
  await rutas.asegurar();
  eventos = new Eventos<EventosNucleo>();
});
afterEach(() => rm(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

const zipNuevo = zip({ 'php-cgi.exe': 'NUEVO', 'php.ini-development': 'ini' });
const vPhp = (z: Buffer, extra: Partial<VersionDisponible> = {}): VersionDisponible => ({
  servicio: 'php',
  version: '8.3.20',
  rama: '8.3',
  url: 'https://windows.php.net/downloads/releases/php-8.3.20.zip',
  sha256: sha(z),
  huella: { algoritmo: 'sha256', valor: sha(z) },
  formato: 'zip',
  ...extra,
});

async function sembrarActual(): Promise<void> {
  const dir = rutas.bin('php', '8.3');
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, 'php-cgi.exe'), 'ACTUAL');
  await writeFile(path.join(dir, '.pel-version'), '8.3.14');
}
const leerActual = (): Promise<string> =>
  readFile(path.join(rutas.bin('php', '8.3'), 'php-cgi.exe'), 'utf8');

describe('Instalador: parche de PHP al lado (carpetaApartada)', () => {
  it('instala el parche en la carpeta apartada y no toca bin/php/<rama>', async () => {
    await sembrarActual();
    const inst = new Instalador(rutas, eventos, fetchDe(zipNuevo));
    const carpeta = rutas.parchePhp('8.3', '8.3.20');
    await inst.instalar(vPhp(zipNuevo), { carpetaApartada: carpeta });
    expect(await leerActual()).toBe('ACTUAL');
    expect(await readFile(path.join(rutas.bin('php', '8.3'), '.pel-version'), 'utf8')).toBe(
      '8.3.14',
    );
    expect(await readFile(path.join(carpeta, 'php-cgi.exe'), 'utf8')).toBe('NUEVO');
    expect(await readFile(path.join(carpeta, '.pel-version'), 'utf8')).toBe('8.3.20');
    expect(await readdir(rutas.tmp())).toEqual([]);
  });

  it('no llama a antesDeActualizar al instalar apartado', async () => {
    await sembrarActual();
    const inst = new Instalador(rutas, eventos, fetchDe(zipNuevo));
    const antes = vi.fn(async () => undefined);
    inst.fijarAntesDeActualizar(antes);
    await inst.instalar(vPhp(zipNuevo), { carpetaApartada: rutas.parchePhp('8.3', '8.3.20') });
    expect(antes).not.toHaveBeenCalled();
  });

  it('es idempotente: si el parche ya está preparado no vuelve a descargar', async () => {
    const carpeta = rutas.parchePhp('8.3', '8.3.20');
    await new Instalador(rutas, eventos, fetchDe(zipNuevo)).instalar(vPhp(zipNuevo), {
      carpetaApartada: carpeta,
    });
    const f = vi.fn(() => {
      throw new Error('no debía descargar');
    });
    await new Instalador(rutas, eventos, f as unknown as typeof fetch).instalar(vPhp(zipNuevo), {
      carpetaApartada: carpeta,
    });
    expect(f).not.toHaveBeenCalled();
  });

  it('rechaza una carpetaApartada fuera de bin/php-parches/<rama> o con ..', async () => {
    const f = vi.fn(fetchDe(zipNuevo));
    const inst = new Instalador(rutas, eventos, f as unknown as typeof fetch);
    const malas = [
      rutas.bin('php', '8.3'),
      path.join(rutas.base, 'bin', 'php-parches', '8.4', '8.3.20'),
      path.join(rutas.parchesPhp('8.3'), '..', '..', 'php', '8.3'),
      path.join(rutas.parchesPhp('8.3'), '8.3.20', '..', '..', '..', 'x'),
      rutas.parchesPhp('8.3'),
      os.tmpdir(),
      '',
    ];
    for (const carpetaApartada of malas) {
      await expect(inst.instalar(vPhp(zipNuevo), { carpetaApartada })).rejects.toMatchObject({
        codigo: 'php.parche_destino_invalido',
      });
    }
    expect(f).not.toHaveBeenCalled();
  });

  it('rechaza carpetaApartada con un servicio que no es php', async () => {
    const f = vi.fn(fetchDe(zipNuevo));
    const inst = new Instalador(rutas, eventos, f as unknown as typeof fetch);
    const v: VersionDisponible = {
      servicio: 'mailpit',
      version: '1.28.0',
      url: 'https://github.com/axllent/mailpit/releases/download/v1.28.0/mailpit.zip',
      sha256: sha(zipNuevo),
      formato: 'zip',
    };
    await expect(
      inst.instalar(v, { carpetaApartada: path.join(rutas.parchesPhp('8.3'), '1.28.0') }),
    ).rejects.toMatchObject({ codigo: 'php.parche_destino_invalido' });
    expect(f).not.toHaveBeenCalled();
  });

  it('descarga cortada: bin/php/<rama> intacto y sin carpeta de preparación', async () => {
    await sembrarActual();
    const inst = new Instalador(rutas, eventos, fetchDe(zipNuevo, Math.floor(zipNuevo.length / 2)));
    await expect(
      inst.instalar(vPhp(zipNuevo), { carpetaApartada: rutas.parchePhp('8.3', '8.3.20') }),
    ).rejects.toThrow();
    expect(await leerActual()).toBe('ACTUAL');
    expect(existsSync(rutas.parchePhp('8.3', '8.3.20'))).toBe(false);
    expect(await readdir(rutas.tmp())).toEqual([]);
  });

  it('la huella se comprueba sobre el archivo que se va a extraer, no sobre lo que llegó por la red', async () => {
    await sembrarActual();
    const inst = new Instalador(rutas, eventos, fetchDe(zipNuevo));
    // Otro programa cambia el archivo descargado justo antes de la verificación.
    const otro = Buffer.concat([zipNuevo, Buffer.from('añadido')]);
    let cambiados = 0;
    const off = eventos.on('instalacion:progreso', (p) => {
      if (p.fase !== 'verificando') return;
      for (const n of readdirSync(rutas.tmp(), { recursive: true })) {
        const ruta = path.join(rutas.tmp(), String(n));
        if (statSync(ruta).isFile() && statSync(ruta).size === zipNuevo.length) {
          writeFileSync(ruta, otro);
          cambiados++;
        }
      }
    });
    try {
      await expect(
        inst.instalar(vPhp(zipNuevo), { carpetaApartada: rutas.parchePhp('8.3', '8.3.20') }),
      ).rejects.toMatchObject({ codigo: 'catalogo.huella_no_coincide' });
    } finally {
      off();
    }
    expect(cambiados).toBe(1);
    expect(await leerActual()).toBe('ACTUAL');
    expect(existsSync(rutas.parchePhp('8.3', '8.3.20'))).toBe(false);
  });

  it('zip truncado con huella correcta del original: no instala nada', async () => {
    await sembrarActual();
    const cortado = zipNuevo.subarray(0, Math.floor(zipNuevo.length / 2));
    const inst = new Instalador(rutas, eventos, fetchDe(cortado));
    await expect(
      inst.instalar(vPhp(zipNuevo), { carpetaApartada: rutas.parchePhp('8.3', '8.3.20') }),
    ).rejects.toMatchObject({ codigo: 'catalogo.huella_no_coincide' });
    expect(await leerActual()).toBe('ACTUAL');
    expect(existsSync(rutas.parchePhp('8.3', '8.3.20'))).toBe(false);
  });

  it('huella que no coincide: error catalogo.huella_no_coincide y nada instalado', async () => {
    await sembrarActual();
    const inst = new Instalador(rutas, eventos, fetchDe(zipNuevo));
    const v = vPhp(zipNuevo, {
      sha256: 'f'.repeat(64),
      huella: { algoritmo: 'sha256', valor: 'f'.repeat(64) },
    });
    await expect(
      inst.instalar(v, { carpetaApartada: rutas.parchePhp('8.3', '8.3.20') }),
    ).rejects.toMatchObject({ codigo: 'catalogo.huella_no_coincide' });
    expect(await leerActual()).toBe('ACTUAL');
    expect(existsSync(rutas.parchePhp('8.3', '8.3.20'))).toBe(false);
    expect(await readdir(rutas.tmp())).toEqual([]);
  });

  it('sin huella fuerte ni firma: no instala (catalogo.sin_huella o huella_debil)', async () => {
    const f = vi.fn(fetchDe(zipNuevo));
    const inst = new Instalador(rutas, eventos, f as unknown as typeof fetch);
    const sin = vPhp(zipNuevo, { sha256: null, huella: null });
    await expect(
      inst.instalar(sin, { carpetaApartada: rutas.parchePhp('8.3', '8.3.20') }),
    ).rejects.toMatchObject({ codigo: 'catalogo.sin_huella' });
    const md5 = vPhp(zipNuevo, {
      sha256: null,
      huella: { algoritmo: 'md5', valor: createHash('md5').update(zipNuevo).digest('hex') },
    });
    await expect(
      inst.instalar(md5, { carpetaApartada: rutas.parchePhp('8.3', '8.3.20') }),
    ).rejects.toMatchObject({ codigo: 'catalogo.huella_debil' });
    expect(f).not.toHaveBeenCalled();
    expect(existsSync(rutas.parchePhp('8.3', '8.3.20'))).toBe(false);
  });
});

describe('B7: la subcarpeta del paquete', () => {
  it('rechaza una subcarpeta con .., absoluta o vacía antes de descargar', async () => {
    const f = vi.fn(fetchDe(zipNuevo));
    const inst = new Instalador(rutas, eventos, f as unknown as typeof fetch);
    for (const subcarpeta of ['../fuera', 'a/../../b', '/abs', 'C:\\x', 'a//b', '']) {
      await expect(inst.instalar(vPhp(zipNuevo, { subcarpeta }))).rejects.toThrow(
        'Subcarpeta no válida',
      );
    }
    expect(f).not.toHaveBeenCalled();
  });
});

describe('B6: desinstalar una versión de PHP limpia lo suyo', () => {
  it('borra bin/php-parches/<versión> y el parche.json además de bin/php/<versión>', async () => {
    await sembrarActual();
    await mkdir(rutas.parchePhp('8.3', '8.3.20'), { recursive: true });
    await writeFile(path.join(rutas.parchePhp('8.3', '8.3.20'), 'php-cgi.exe'), 'x');
    await mkdir(rutas.parchePhp('8.4', '8.4.1'), { recursive: true });
    const estado = path.join(path.dirname(rutas.phpIni('8.3')), 'parche.json');
    await mkdir(path.dirname(estado), { recursive: true });
    await writeFile(estado, '{"anterior":null}');
    const sonda = path.join(path.dirname(rutas.parchesPhp('8.3')), '.probe-8.3');
    await mkdir(sonda, { recursive: true });
    const copias = path.join(path.dirname(rutas.phpIni('8.3')), 'copias-parche');
    await mkdir(copias, { recursive: true });
    const inst = new Instalador(rutas, eventos, fetchDe(zipNuevo));
    await inst.desinstalar('php', '8.3');
    expect(existsSync(sonda)).toBe(false);
    expect(existsSync(copias)).toBe(false);
    expect(existsSync(rutas.bin('php', '8.3'))).toBe(false);
    expect(existsSync(rutas.parchesPhp('8.3'))).toBe(false);
    expect(existsSync(estado)).toBe(false);
    // Otra versión no se toca.
    expect(existsSync(rutas.parchePhp('8.4', '8.4.1'))).toBe(true);
  });
});
