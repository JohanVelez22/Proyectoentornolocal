import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { load } from 'js-yaml';
import { afterAll, describe, expect, it, vi } from 'vitest';
import {
  crearMotorElectron,
  urlPermitida,
  type AutoUpdaterMinimo,
} from '../src/main/actualizadorElectron';
import {
  PREFIJO_DESCARGAS,
  REPO_PUBLICO_RELEASES,
  URL_ISSUES_NUEVO,
  URL_RELEASES,
  urlDescargaVersion,
} from '../src/main/repoPublico';
import { firmar, generarPar } from '../../../scripts/lib/clavePublicacion.mjs';

const FRASE = 'una frase larga de prueba 123';
const par = generarPar(FRASE);
const otro = generarPar(FRASE);
const CONTENIDO = Buffer.from('instalador de prueba, no es un ejecutable real');
const sha512 = (b: Buffer): string => createHash('sha512').update(b).digest('base64');
const SHA = sha512(CONTENIDO);
const NOMBRE = 'WolfCore-Dev-Setup-0.3.1.exe';
const YML = `version: 0.3.1\nfiles:\n  - url: ${NOMBRE}\n    sha512: ${SHA}\n    size: ${CONTENIDO.length}\npath: ${NOMBRE}\nsha512: ${SHA}\nreleaseDate: '2026-11-29T00:00:00.000Z'\n`;
const BASE_URL = `https://github.com/${REPO_PUBLICO_RELEASES.owner}/${REPO_PUBLICO_RELEASES.repo}/releases/download/v0.3.1`;

const dirs: string[] = [];
afterAll(() => {
  for (const d of dirs)
    rmSync(d, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

interface Opciones {
  notas?: unknown;
  /** Campos de `updateInfo` que sustituyen a los que saldrían de `latest.yml` (el atacante). */
  info?: Record<string, unknown>;
  descargaFalla?: Error;
  /** Lo que "descarga" electron-updater: contenido y nombre del archivo, o ninguno. */
  contenido?: Buffer;
  nombreDescargado?: string;
  sinArchivos?: boolean;
}

function falso(o: Opciones = {}) {
  const llamadas: string[] = [];
  const feed: unknown[] = [];
  const oyentes = new Map<string, (p: never) => void>();
  const carpeta = mkdtempSync(path.join(os.tmpdir(), 'pel-act-'));
  dirs.push(carpeta);
  const descargado = path.join(carpeta, o.nombreDescargado ?? NOMBRE);
  const a = {
    autoDownload: true,
    autoInstallOnAppQuit: true,
    allowDowngrade: true,
    allowPrerelease: true,
    disableWebInstaller: false,
    logger: null as unknown,
    llamadas,
    feed,
    oyentes,
    descargado,
    setFeedURL: (f: unknown) => {
      feed.push(f);
    },
    checkForUpdates: async () => {
      llamadas.push('comprobar');
      return {
        updateInfo: {
          ...(load(YML) as Record<string, unknown>),
          tag: 'v0.3.1',
          releaseNotes: o.notas ?? null,
          ...o.info,
        } as unknown as { version: string },
      };
    },
    downloadUpdate: async () => {
      llamadas.push('descargar');
      oyentes.get('download-progress')?.({ percent: 55.4 } as never);
      if (o.descargaFalla) throw o.descargaFalla;
      if (o.sinArchivos) return [];
      writeFileSync(descargado, o.contenido ?? CONTENIDO);
      return [descargado];
    },
    quitAndInstall: (...args: unknown[]) => {
      llamadas.push(`instalar:${JSON.stringify(args)}`);
    },
    on: (e: string, f: (p: never) => void) => {
      oyentes.set(e, f);
      return a;
    },
    off: (e: string) => {
      oyentes.delete(e);
      return a;
    },
  };
  return a as unknown as AutoUpdaterMinimo & typeof a;
}

type Mapa = Record<string, string | { cuerpo: string; url?: string; estado?: number }>;

/** `fetch` falso: responde por URL exacta; cualquier otra es un 404. */
function fetchDe(mapa: Mapa): typeof fetch & { pedidas: string[] } {
  const pedidas: string[] = [];
  const f = (async (url: string | URL) => {
    const u = String(url);
    pedidas.push(u);
    const r = mapa[u];
    if (r === undefined) return new Response('no', { status: 404 });
    const {
      cuerpo,
      url: final,
      estado,
    } = typeof r === 'string' ? { cuerpo: r, url: undefined, estado: 200 } : { estado: 200, ...r };
    const resp = new Response(cuerpo, { status: estado });
    Object.defineProperty(resp, 'url', { value: final ?? u });
    return resp;
  }) as unknown as typeof fetch & { pedidas: string[] };
  f.pedidas = pedidas;
  return f;
}

const firmaBuena = (yml = YML): string => firmar(Buffer.from(yml), par.privadaPem, FRASE);
const publicaciones = (yml = YML, firma = firmaBuena(yml)): Mapa => ({
  [`${BASE_URL}/latest.yml`]: yml,
  [`${BASE_URL}/latest.yml.sig`]: firma,
});

function motor(
  a: AutoUpdaterMinimo,
  f: typeof fetch = fetchDe(publicaciones()),
  clave = par.publicaBase64,
) {
  return crearMotorElectron(a, () => undefined, {
    clavePublica: clave,
    fetch: f,
    indice: 'latest.yml',
  });
}

describe('crearMotorElectron: configuración segura', () => {
  it('apaga la descarga y la instalación automáticas, los downgrades y los prerelease', () => {
    const a = falso();
    motor(a);
    expect(a.autoDownload).toBe(false);
    expect(a.autoInstallOnAppQuit).toBe(false);
    expect(a.allowDowngrade).toBe(false);
    expect(a.allowPrerelease).toBe(false);
    expect(a.disableWebInstaller).toBe(true);
  });

  it('solo habla con el repositorio fijo de GitHub y sin token', () => {
    const a = falso();
    motor(a);
    expect(a.feed).toEqual([{ provider: 'github', ...REPO_PUBLICO_RELEASES }]);
    const f = a.feed[0] as Record<string, unknown>;
    expect(f).not.toHaveProperty('token');
    expect(f).not.toHaveProperty('private');
  });

  it('el repositorio coincide con el `publish` de electron-builder.yml y no hay token', () => {
    const yml = readFileSync(path.join(__dirname, '..', 'electron-builder.yml'), 'utf8');
    expect(yml).toMatch(/^publish:\s*$/m);
    expect(yml).toMatch(/^\s+provider:\s*github\s*$/m);
    expect(yml).toMatch(new RegExp(`^\\s+owner:\\s*${REPO_PUBLICO_RELEASES.owner}\\s*$`, 'm'));
    expect(yml).toMatch(new RegExp(`^\\s+repo:\\s*${REPO_PUBLICO_RELEASES.repo}\\s*$`, 'm'));
    expect(yml).not.toMatch(/^\s*token:/im);
  });

  it('ningún script de empaquetado publica por su cuenta y electron-builder está fijo', () => {
    const pkg = JSON.parse(readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8')) as {
      scripts: Record<string, string>;
      devDependencies: Record<string, string>;
    };
    const dist = Object.entries(pkg.scripts).filter(([, v]) => v.includes('electron-builder'));
    expect(dist.map(([k]) => k).sort()).toEqual([
      'dist',
      'dist:dir',
      'dist:linux',
      'dist:mac',
      'dist:win',
    ]);
    for (const [k, v] of dist) expect(v, k).toContain('--publish never');
    expect(pkg.devDependencies['electron-builder']).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it('el certificado de código está documentado (publisherName) pero sin activar', () => {
    const yml = readFileSync(path.join(__dirname, '..', 'electron-builder.yml'), 'utf8');
    expect(yml).toContain('publisherName');
    expect(yml).not.toMatch(/^\s+publisherName:/m);
  });

  it('la página de versiones es una URL https fija del repositorio', () => {
    expect(URL_RELEASES).toBe(
      `https://github.com/${REPO_PUBLICO_RELEASES.owner}/${REPO_PUBLICO_RELEASES.repo}/releases`,
    );
  });

  it('todo sale de la misma constante y el repositorio de código ya no aparece', () => {
    const { owner, repo } = REPO_PUBLICO_RELEASES;
    expect(URL_RELEASES).toBe(`https://github.com/${owner}/${repo}/releases`);
    expect(URL_ISSUES_NUEVO).toBe(`https://github.com/${owner}/${repo}/issues/new/choose`);
    expect(PREFIJO_DESCARGAS).toBe(`/${owner}/${repo}/releases/download/`);
    expect(urlDescargaVersion('1.2.3')).toBe(
      `https://github.com/${owner}/${repo}/releases/download/v1.2.3`,
    );
    // El dueño y el nombre del repositorio solo se escriben en `repoPublico.ts`.
    const raiz = path.join(__dirname, '..', 'src');
    const fuentes: string[] = [];
    const recorrer = (d: string): void => {
      for (const e of readdirSync(d, { withFileTypes: true })) {
        const r = path.join(d, e.name);
        if (e.isDirectory()) recorrer(r);
        else if (/\.(ts|vue|mjs)$/.test(e.name)) fuentes.push(r);
      }
    };
    recorrer(raiz);
    const propios = path.join('main', 'repoPublico.ts');
    for (const f of fuentes) {
      const txt = readFileSync(f, 'utf8');
      if (!f.endsWith(propios)) expect(txt, f).not.toContain(owner);
      expect(txt, f).not.toMatch(/Proyectoentornolocal\//);
    }
    // El actualizador no menciona el repositorio de código ni escribe URLs de GitHub a mano.
    const act = readFileSync(path.join(raiz, 'main', 'actualizadorElectron.ts'), 'utf8');
    expect(act).not.toContain('Proyectoentornolocal');
    expect(act).not.toContain('https://github.com/');
  });

  it('el registro del motor enmascara secretos', () => {
    const lineas: string[] = [];
    const a = falso();
    crearMotorElectron(a, (t) => lineas.push(t), { clavePublica: par.publicaBase64 });
    const logger = a.logger as { info(m: unknown): void; error(m: unknown): void };
    logger.info('bajando con ghp_abcdefghijklmnopqrstuvwxyz0123456789');
    logger.error(new Error('Bearer abcdefghijklmnopqrstuvwxyz0123456789ABCDEF falló'));
    expect(lineas.join('\n')).not.toContain('ghp_abcdef');
    expect(lineas.length).toBe(2);
  });
});

describe('urlPermitida: solo relativas o https de GitHub', () => {
  const RELEASE = `https://github.com/${REPO_PUBLICO_RELEASES.owner}/${REPO_PUBLICO_RELEASES.repo}/releases/download`;

  it('acepta relativas y los hosts de GitHub', () => {
    for (const u of [
      'WolfCore-Dev-Setup-0.3.1.exe',
      'sub/carpeta/instalador.exe',
      `${RELEASE}/v1/x.exe`,
      'https://objects.githubusercontent.com/github-production-release-asset/x?X-Amz=1',
      'https://release-assets.githubusercontent.com/github-production-release-asset/x',
    ]) {
      expect(urlPermitida(u), u).toBe(true);
    }
  });

  it('rechaza http, otros hosts, protocolo relativo, esquemas raros y rutas con ..', () => {
    for (const u of [
      'http://github.com/x.exe',
      'https://evil.test/x.exe',
      'https://github.com.evil.test/x.exe',
      'https://githubusercontent.com/x.exe',
      'https://user@github.com@evil.test/x.exe',
      '//evil.test/x.exe',
      '\\\\servidor\\share\\x.exe',
      'file:///C:/x.exe',
      'ftp://github.com/x.exe',
      '../fuera.exe',
      'a/../../fuera.exe',
      '',
    ]) {
      expect(urlPermitida(u), u).toBe(false);
    }
    expect(urlPermitida(42 as never)).toBe(false);
  });

  it('en github.com solo la ruta de las descargas del repositorio fijo', () => {
    for (const u of [
      'https://github.com/otro/repo/releases/download/v1/x.exe',
      `https://github.com/${REPO_PUBLICO_RELEASES.owner}/otro/releases/download/v1/x.exe`,
      `https://github.com/${REPO_PUBLICO_RELEASES.owner}/${REPO_PUBLICO_RELEASES.repo}/raw/main/x.exe`,
      `https://github.com/${REPO_PUBLICO_RELEASES.owner}/${REPO_PUBLICO_RELEASES.repo}/releases/tag/v1`,
      'https://github.com/',
      `https://github.com/${REPO_PUBLICO_RELEASES.owner}/${REPO_PUBLICO_RELEASES.repo}.evil/releases/download/v1/x.exe`,
    ]) {
      expect(urlPermitida(u), u).toBe(false);
    }
  });

  it('rechaza puerto explícito, % en la ruta (incluidos %2e y %2E) y la ruta con ..', () => {
    for (const u of [
      `https://github.com:444/${REPO_PUBLICO_RELEASES.owner}/${REPO_PUBLICO_RELEASES.repo}/releases/download/v1/x.exe`,
      'https://objects.githubusercontent.com:8443/x',
      `${RELEASE}/v1/%2e%2e/x.exe`,
      `${RELEASE}/v1/%2E%2E/x.exe`,
      `${RELEASE}/v1/x%2fy.exe`,
      `${RELEASE}/v1/${'%'}41.exe`,
      'https://objects.githubusercontent.com/a/%2e%2e/b',
      'WolfCore%2e%2e/x.exe',
      'a/%2e%2e/b.exe',
      `${RELEASE}/v1/../../../evil/x.exe`,
    ]) {
      expect(urlPermitida(u), u).toBe(false);
    }
  });
});

describe('crearMotorElectron: comprobar', () => {
  it('devuelve la versión y las notas sin etiquetas HTML', async () => {
    const m = motor(falso({ notas: '<h2>Novedades</h2><p>Mejoras</p>' }));
    expect(await m.comprobar()).toEqual({ version: '0.3.1', notas: 'NovedadesMejoras' });
  });

  it('notas en lista se unen; sin notas es null', async () => {
    const lista = motor(falso({ notas: [{ note: 'Uno' }, { note: null }, { note: 'Dos' }] }));
    expect((await lista.comprobar())?.notas).toBe('Uno\n\nDos');
    expect((await motor(falso()).comprobar())?.notas).toBeNull();
  });

  it('si el updater no devuelve resultado, no hay versión', async () => {
    const a = falso();
    a.checkForUpdates = (async () => null) as never;
    expect(await motor(a).comprobar()).toBeNull();
  });

  it('una release con la URL de un archivo fuera de GitHub se rechaza con su código', async () => {
    for (const url of ['https://evil.test/x.exe', 'http://github.com/x.exe', '//evil.test/x.exe']) {
      const a = falso({ info: { files: [{ url, sha512: SHA }] } });
      await expect(motor(a).comprobar(), url).rejects.toMatchObject({
        codigo: 'actualizador.url_no_permitida',
      });
    }
  });

  it('una sola URL mala entre varias basta para rechazar, y una lista rara también', async () => {
    const mala = falso({
      info: { files: [{ url: 'bien.exe', sha512: SHA }, { url: 'https://evil.test/a' }] },
    });
    await expect(motor(mala).comprobar()).rejects.toMatchObject({
      codigo: 'actualizador.url_no_permitida',
    });
    const rara = falso({ info: { files: 'no es una lista' } });
    await expect(motor(rara).comprobar()).rejects.toMatchObject({
      codigo: 'actualizador.url_no_permitida',
    });
  });
});

describe('crearMotorElectron: descargar con firma Ed25519', () => {
  it('sin clave configurada no consulta ni descarga nada', async () => {
    const a = falso();
    const f = fetchDe(publicaciones());
    const m = motor(a, f, '');
    await expect(m.descargar(() => undefined)).rejects.toMatchObject({
      codigo: 'actualizador.sin_clave',
    });
    expect(f.pedidas).toEqual([]);
    expect(a.llamadas).not.toContain('descargar');
  });

  it('con latest.yml firmado por la clave correcta descarga, verifica el archivo y reenvía el progreso', async () => {
    const a = falso();
    const m = motor(a);
    const progreso = vi.fn();
    await m.comprobar();
    await m.descargar(progreso);
    expect(a.llamadas).toEqual(['comprobar', 'descargar']);
    expect(progreso).toHaveBeenCalledWith(55.4);
    expect(a.oyentes.size).toBe(0);
    expect(existsSync(a.descargado)).toBe(true);
  });

  it('pide latest.yml y latest.yml.sig solo a la release del repositorio fijo', async () => {
    const f = fetchDe(publicaciones());
    const m = motor(falso(), f);
    await m.comprobar();
    await m.descargar(() => undefined);
    expect([...f.pedidas].sort()).toEqual([`${BASE_URL}/latest.yml`, `${BASE_URL}/latest.yml.sig`]);
  });

  const rechazada = async (mapa: Mapa, o: Opciones = {}, clave = par.publicaBase64) => {
    const a = falso(o);
    const m = motor(a, fetchDe(mapa), clave);
    await m.comprobar();
    await expect(m.descargar(() => undefined)).rejects.toMatchObject({
      codigo: 'actualizador.firma_invalida',
    });
    // Nada se descarga si la firma no cuadra.
    expect(a.llamadas).not.toContain('descargar');
    expect(a.oyentes.size).toBe(0);
  };

  it('firma de otra clave: rechazada', async () => {
    const mala = firmar(Buffer.from(YML), otro.privadaPem, FRASE);
    await rechazada(publicaciones(YML, mala));
  });

  it('latest.yml alterado después de firmar: rechazada', async () => {
    await rechazada(
      publicaciones(YML.replace(`size: ${CONTENIDO.length}`, 'size: 1'), firmaBuena()),
    );
  });

  it('firma ausente (404) o vacía: rechazada', async () => {
    await rechazada({ [`${BASE_URL}/latest.yml`]: YML });
    await rechazada(publicaciones(YML, ''));
  });

  it('latest.yml firmado pero de otra versión (reemplazo por una release vieja): rechazada', async () => {
    await rechazada(publicaciones(YML.replace('version: 0.3.1', 'version: 0.2.0')));
  });

  it('una respuesta que acaba en un host fuera de GitHub (redirección): rechazada', async () => {
    await rechazada({
      [`${BASE_URL}/latest.yml`]: { cuerpo: YML, url: 'https://evil.test/latest.yml' },
      [`${BASE_URL}/latest.yml.sig`]: firmaBuena(),
    });
  });

  it('un latest.yml enorme (> 1 MiB) se rechaza sin firmarlo', async () => {
    await rechazada(publicaciones(`${YML}${'#'.repeat(1024 * 1024 + 10)}\n`));
  });

  describe('lo firmado queda atado a lo que se instala (N1)', () => {
    it('ataque: otra release con versión legítima, un archivo con solo sha2 y el legítimo detrás', async () => {
      await rechazada(publicaciones(), {
        info: {
          files: [
            { url: 'evil.exe', sha2: 'AAAA' },
            { url: NOMBRE, sha512: SHA, size: CONTENIDO.length },
          ],
        },
      });
    });

    it('un archivo extra con sha512 propio (segundo archivo que electron-updater podría elegir): rechazada', async () => {
      await rechazada(publicaciones(), {
        info: {
          files: [
            { url: 'evil.exe', sha512: 'ZXZpbA==', size: 1 },
            { url: NOMBRE, sha512: SHA, size: CONTENIDO.length },
          ],
        },
      });
    });

    it('la etiqueta del feed no es v<versión> (otra release marcada como latest): rechazada', async () => {
      await rechazada(publicaciones(), { info: { tag: 'v9.9.9' } });
      await rechazada(publicaciones(), { info: { tag: 'v0.3.1-evil' } });
      await rechazada(publicaciones(), { info: { tag: undefined } });
      await rechazada(publicaciones(), { info: { tag: '0.3.1' } });
    });

    it('path, sha512 de primer nivel o packages divergentes del firmado: rechazada', async () => {
      await rechazada(publicaciones(), { info: { path: 'evil.exe' } });
      await rechazada(publicaciones(), { info: { sha512: 'ZXZpbA==' } });
      await rechazada(publicaciones(), { info: { packages: { x64: { path: 'evil.exe' } } } });
    });

    it('size distinto entre lo que ve el updater y lo firmado: rechazada', async () => {
      await rechazada(publicaciones(), {
        info: { files: [{ url: NOMBRE, sha512: SHA, size: CONTENIDO.length + 1 }] },
      });
    });

    it('un latest.yml firmado con una entrada solo con sha2 (sin sha512) se rechaza aunque coincida', async () => {
      const yml = `version: 0.3.1\nfiles:\n  - url: ${NOMBRE}\n    sha2: AAAA\n    size: 1\npath: ${NOMBRE}\n`;
      await rechazada(publicaciones(yml), {
        info: { ...(load(yml) as Record<string, unknown>), tag: 'v0.3.1' },
      });
    });

    it('un latest.yml firmado que no se puede leer como YAML se rechaza', async () => {
      await rechazada(publicaciones('version: [sin cerrar\n'));
    });

    it('archivo descargado alterado: no pasa, se borra y el oyente se suelta', async () => {
      const a = falso({ contenido: Buffer.from('otro contenido, no el firmado') });
      const m = motor(a);
      await m.comprobar();
      await expect(m.descargar(() => undefined)).rejects.toMatchObject({
        codigo: 'actualizador.firma_invalida',
      });
      expect(a.llamadas).toContain('descargar');
      expect(existsSync(a.descargado)).toBe(false);
      expect(a.oyentes.size).toBe(0);
    });

    it('archivo descargado con un nombre que no está en el latest.yml firmado: no pasa y se borra', async () => {
      const a = falso({ nombreDescargado: 'otro-instalador.exe' });
      const m = motor(a);
      await m.comprobar();
      await expect(m.descargar(() => undefined)).rejects.toMatchObject({
        codigo: 'actualizador.firma_invalida',
      });
      expect(existsSync(a.descargado)).toBe(false);
    });

    it('si electron-updater no devuelve ningún archivo, no se da por buena', async () => {
      const a = falso({ sinArchivos: true });
      const m = motor(a);
      await m.comprobar();
      await expect(m.descargar(() => undefined)).rejects.toMatchObject({
        codigo: 'actualizador.firma_invalida',
      });
    });
  });

  it('descargar sin comprobar antes es un error y suelta el oyente aunque falle la descarga', async () => {
    const a = falso({ descargaFalla: new Error('sha512 checksum mismatch') });
    const m = motor(a);
    await expect(m.descargar(() => undefined)).rejects.toMatchObject({
      codigo: 'actualizador.sin_actualizacion',
    });
    await m.comprobar();
    await expect(m.descargar(() => undefined)).rejects.toThrow();
    expect(a.oyentes.size).toBe(0);
  });
});

describe('crearMotorElectron: instalar', () => {
  it('llama a quitAndInstall en silencio (sin asistente) y reabriendo la app', async () => {
    const a = falso();
    const m = motor(a);
    await m.comprobar();
    await m.descargar(() => undefined);
    await m.instalar();
    expect(a.llamadas).toEqual(['comprobar', 'descargar', 'instalar:[true,true]']);
  });

  it('si el instalador cambió después de verificarlo, no se ejecuta y se borra', async () => {
    const a = falso();
    const m = motor(a);
    await m.comprobar();
    await m.descargar(() => undefined);
    writeFileSync(a.descargado, 'otro programa con el mismo nombre');
    await expect(m.instalar()).rejects.toMatchObject({ codigo: 'actualizador.firma_invalida' });
    expect(a.llamadas.some((l) => l.startsWith('instalar'))).toBe(false);
    expect(existsSync(a.descargado)).toBe(false);
    // Y sin nada verificado tampoco se instala.
    await expect(m.instalar()).rejects.toMatchObject({ codigo: 'actualizador.firma_invalida' });
    await expect(motor(falso()).instalar()).rejects.toMatchObject({
      codigo: 'actualizador.firma_invalida',
    });
    expect(a.llamadas.some((l) => l.startsWith('instalar'))).toBe(false);
  });
});
