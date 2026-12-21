import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { listaFija } from '../src/catalogo/vivo';
import { urlIndice, urlOficial } from '../src/catalogo/comun';
import type { VersionDisponible } from '../src/catalogo/catalogo';
import {
  BASE_CONDA,
  bytesPorBajar,
  compiladorDeRubyMac,
  instalarConda,
  interpretarUrlConda,
  MICROMAMBA,
  urlMicromamba,
  type EjecutarMicromamba,
} from '../src/catalogo/conda';
import { fuenteConda } from '../src/catalogo/fuentes/conda';
import { interpretarArchivoNgrok } from '../src/catalogo/fuentes/ngrok';
import { FUENTES_UNIX } from '../src/catalogo/fuentes/unix';
import { contenidoFpm } from '../src/php/fpm';

const H = 'a'.repeat(64);
const H2 = 'b'.repeat(64);
const HOY = new Date('2026-12-21T12:00:00Z');

const archivo = (
  basename: string,
  version: string,
  build: string,
  o: Partial<{ n: number; sha256: string | null; labels: string[]; depends: string[] }> = {},
): unknown => ({
  basename,
  version,
  sha256: o.sha256 === undefined ? H : o.sha256,
  size: 100,
  labels: o.labels ?? ['main'],
  attrs: {
    subdir: basename.split('/')[0],
    build,
    build_number: o.n ?? 0,
    depends: o.depends ?? [],
  },
});
const responder = (cuerpo: unknown): typeof fetch =>
  (async () => new Response(JSON.stringify(cuerpo))) as unknown as typeof fetch;

describe('Catálogo de Linux y macOS', () => {
  it('de conda-forge se queda la compilación más nueva para el sistema y descarta lo que no sirve', async () => {
    const f = fuenteConda({ servicio: 'nginx', paquete: 'nginx', vigentes: 1 });
    const lista = await f.listar({
      idCatalogo: 'linux-x64',
      ahora: HOY,
      f: responder([
        archivo('linux-64/nginx-1.31.1-h1_0.conda', '1.31.1', 'h1_0'),
        archivo('linux-64/nginx-1.31.1-h2_1.conda', '1.31.1', 'h2_1', { n: 1, sha256: H2 }),
        archivo('linux-64/nginx-1.30.2-h1_0.conda', '1.30.2', 'h1_0'),
        archivo('osx-64/nginx-1.31.2-h1_0.conda', '1.31.2', 'h1_0'),
        archivo('linux-64/nginx-1.31.3-h1_0.conda', '1.31.3', 'h1_0', { labels: ['broken'] }),
        archivo('linux-64/nginx-1.31.4-h1_0.conda', '1.31.4', 'h1_0', { sha256: null }),
        archivo('linux-64/nginx-1.31.5-cuda_0.conda', '1.31.5', 'cuda_0'),
        archivo('linux-64/nginx-1.31.6-h1_0.tar.bz2', '1.31.6', 'h1_0'),
        archivo('linux-64/otro-1.31.7-h1_0.conda', '1.31.7', 'h1_0'),
        archivo('noarch/nginx-1.31.8-h1_0.conda', '1.31.8', 'h1_0', { depends: ['__win'] }),
      ]),
    });
    expect(lista.map((v) => [v.version, v.sha256, v.soporte])).toEqual([
      ['1.31.1', H2, 'actual'],
      ['1.30.2', H, 'fin'],
    ]);
    expect(lista[0]!.url).toBe(`${BASE_CONDA}linux-64/nginx-1.31.1-h2_1.conda`);
    expect(urlOficial(lista[0]!.url)).toBe(true);
    expect(await f.listar({ idCatalogo: 'win-x64', f: responder([]) })).toEqual([]);
  });

  it('una rama LTS antigua sigue con soporte aunque haya otras más nuevas (MySQL 8.4, Java 17)', async () => {
    const de = async (s: 'mysql' | 'java', paquete: string, versiones: string[]) =>
      (
        await FUENTES_UNIX[s]!.listar({
          idCatalogo: 'linux-x64',
          ahora: HOY,
          f: responder(
            versiones.map((v) => archivo(`linux-64/${paquete}-${v}-h1_0.conda`, v, 'h1_0')),
          ),
        })
      ).map((v) => [v.version, v.soporte, v.finSoporte]);
    expect(
      await de('mysql', 'mysql-server', ['9.7.4', '9.6.0', '9.5.0', '9.3.0', '8.4.2']),
    ).toEqual([
      ['9.7.4', 'actual', null],
      ['9.6.0', 'actual', null],
      ['9.5.0', 'actual', null],
      ['9.3.0', 'fin', null],
      ['8.4.2', 'lts', '2032-04-30'],
    ]);
    expect(
      await de('java', 'openjdk', ['26.0.1', '25.0.2', '24.0.2', '23.0.2', '17.0.17']),
    ).toEqual([
      ['26.0.1', 'actual', null],
      ['25.0.2', 'lts', null],
      ['24.0.2', 'fin', null],
      ['23.0.2', 'fin', null],
      ['17.0.17', 'lts', null],
    ]);
  });

  it('solo se admite el canal conda-forge', () => {
    expect(urlOficial('https://conda.anaconda.org/otro/linux-64/x-1-0.conda')).toBe(false);
    expect(urlIndice('https://api.anaconda.org/package/otro/nginx/files')).toBe(false);
    expect(urlIndice('https://api.anaconda.org/package/conda-forge/nginx/files')).toBe(true);
    expect(interpretarUrlConda(`${BASE_CONDA}linux-64/../x-1.0-0.conda`)).toBeNull();
    expect(interpretarUrlConda(`${BASE_CONDA}linux-64/oh-my-posh-30.9.0-h_0.conda`)).toEqual({
      subdir: 'linux-64',
      nombre: 'oh-my-posh',
      version: '30.9.0',
      build: 'h_0',
    });
    for (const m of Object.values(MICROMAMBA)) expect(urlOficial(urlMicromamba(m))).toBe(true);
  });

  it('de la lista fija solo quedan los paquetes que valen para cualquier sistema', () => {
    expect(listaFija('nginx', 'linux-x64')).toEqual([]);
    expect(listaFija('composer', 'mac-arm64')).toEqual(listaFija('composer'));
  });

  it('ngrok: el paquete de cada sistema', () => {
    const html = (s: string): string =>
      `<a href="https://bin.equinox.io/a/abc/ngrok-v3-3.40.1-${s}">x</a> SHA256: ${H}`;
    expect(urlOficial(/href="([^"]+)"/.exec(html('linux-arm64.tar.gz'))![1]!)).toBe(true);
    expect(() => interpretarArchivoNgrok(html('linux-arm64.tar.gz'), 'win-x64')).toThrow();
  });

  it('cada programa del catálogo de Unix responde a su propio servicio', () => {
    for (const [s, f] of Object.entries(FUENTES_UNIX)) expect(f.servicio, s).toBe(s);
  });

  it('php-fpm solo escucha en este equipo', () => {
    const c = contenidoFpm(9084);
    expect(c).toContain('listen = 127.0.0.1:9084');
    expect(c).toContain('listen.allowed_clients = 127.0.0.1');
  });
});

describe('Instalar con micromamba', () => {
  let base: string;
  beforeEach(() => {
    base = mkdtempSync(path.join(os.tmpdir(), 'wc-conda-'));
  });
  afterEach(() => rmSync(base, { recursive: true, force: true }));

  const v = {
    servicio: 'postgresql',
    version: '18.7',
    url: `${BASE_CONDA}linux-64/postgresql-18.7-h_0.conda`,
    sha256: H,
    formato: 'conda',
  } as VersionDisponible;

  const opciones = (ejecutar: EjecutarMicromamba) => ({
    v,
    micromamba: '/m',
    stage: path.join(base, 'stage'),
    destino: '/datos/bin/postgresql/18.7',
    cache: path.join(base, 'cache'),
    entorno: { CONDARC: '/ajeno', HTTPS_PROXY: 'http://p' },
    alAvanzar: () => undefined,
    ejecutar,
  });

  it('pide la compilación exacta, sin la configuración del usuario, y comprueba su huella', async () => {
    const llamadas: { args: string[]; env: Record<string, string> }[] = [];
    const hacer =
      (sha256: string): EjecutarMicromamba =>
      async (_e, args, o) => {
        llamadas.push({ args, env: o.env });
        // Sin pgvector para esta versión: la primera prueba no encaja.
        if (args.includes('pgvector')) return { codigo: 1, stdout: '', stderr: 'no' };
        if (!args.includes('--dry-run')) {
          const meta = path.join(base, 'stage', 'conda-meta');
          mkdirSync(meta, { recursive: true });
          writeFileSync(path.join(meta, 'postgresql-18.7-h_0.json'), JSON.stringify({ sha256 }));
        }
        return { codigo: 0, stdout: '{}', stderr: '' };
      };
    expect(await instalarConda(opciones(hacer(H)))).toBe(path.join(base, 'stage'));
    expect(llamadas).toHaveLength(3);
    const final = llamadas[2]!;
    expect(final.args).toContain('postgresql=18.7=h_0');
    expect(final.args).toEqual(expect.arrayContaining(['--no-rc', '--override-channels']));
    expect(final.args[final.args.indexOf('--relocate-prefix') + 1]).toBe(
      '/datos/bin/postgresql/18.7',
    );
    expect(final.env.CONDARC).toBeUndefined();
    expect(final.env.HTTPS_PROXY).toBe('http://p');
    await expect(instalarConda(opciones(hacer(H2)))).rejects.toMatchObject({
      codigo: 'catalogo.huella_no_coincide',
    });
  });

  it('suma lo que falta por bajar', () => {
    expect(bytesPorBajar('{"actions":{"FETCH":[{"size":5},{"size":7},{}]}}')).toBe(12);
    expect(bytesPorBajar('roto')).toBe(0);
  });

  it('los datos de PHP tienen la forma esperada', () => {
    const d = JSON.parse(
      readFileSync(new URL('../src/catalogo/phpUnix.json', import.meta.url), 'utf8'),
    ) as { etiqueta: string };
    expect(d.etiqueta).toMatch(/^php-unix-\d+$/);
  });
});

describe('Ruby en macOS', () => {
  it('deja junto a ruby el compilador de Apple con el nombre que Ruby busca', async () => {
    const raiz = mkdtempSync(path.join(os.tmpdir(), 'wolf-ruby-'));
    const conf = path.join(raiz, 'lib', 'ruby', '4.0.0', 'arm64-darwin20');
    mkdirSync(conf, { recursive: true });
    mkdirSync(path.join(raiz, 'bin'));
    writeFileSync(
      path.join(conf, 'rbconfig.rb'),
      'CONFIG["CC_WRAPPER"] = ""\nCONFIG["CC"] = "arm64-apple-darwin20.0.0-clang"\n',
    );
    await compiladorDeRubyMac(raiz);
    const leer = (n: string): string =>
      readFileSync(path.join(raiz, 'bin', `arm64-apple-darwin20.0.0-${n}`), 'utf8');
    expect(leer('clang')).toBe('#!/bin/sh\nexec /usr/bin/clang "$@"\n');
    expect(leer('clang-cpp')).toContain('/usr/bin/clang -E "$@"');
    rmSync(raiz, { recursive: true, force: true });
  });
});
