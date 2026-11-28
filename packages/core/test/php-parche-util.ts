import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readdir, readFile, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { vi } from 'vitest';
import type { VersionDisponible } from '../src/catalogo/catalogo';
import { CerrojosServicio } from '../src/catalogo/cerrojo';
import { ActualizadorPhp, type DepsActualizadorPhp } from '../src/php/actualizarParche';
import { Rutas } from '../src/rutas';
import type { Sitio } from '../src/tipos';

// Utilidades de las pruebas del actualizador de parches de PHP. Todo en una carpeta temporal y con
// instalador, catálogo y procesos falsos: nunca el PHP real ni %LOCALAPPDATA%\WolfCoreDev.

export const API = 'API20230831,NTS,VS16';
export const API_OTRA = 'API20220829,NTS,VS16';

/** php.ini en cp1252 (la «ñ» es el byte 0xF1, no UTF-8) con una extensión de terceros. */
export const INI = Buffer.concat([
  Buffer.from('; configuración del usuario: ', 'latin1'),
  Buffer.from([0xf1]),
  Buffer.from(
    '\nextension_dir = "C:/algo/bin/php/8.3/ext"\nextension=curl\nzend_extension=php_xdebug.dll\n',
    'latin1',
  ),
]);

export const sha = (b: Buffer | string): string => createHash('sha256').update(b).digest('hex');

export const versionCatalogo = (version = '8.3.20'): VersionDisponible => ({
  servicio: 'php',
  version,
  rama: '8.3',
  url: `https://windows.php.net/downloads/releases/php-${version}.zip`,
  sha256: 'a'.repeat(64),
  huella: { algoritmo: 'sha256', valor: 'a'.repeat(64) },
  formato: 'zip',
});

export function sitio(id: string, php: string | null): Sitio {
  return { id, nombre: `Sitio ${id}`, php } as unknown as Sitio;
}

export interface Montaje {
  rutas: Rutas;
  base: string;
  actual: ActualizadorPhp;
  deps: DepsActualizadorPhp;
  llamadas: string[];
  instalar: ReturnType<typeof vi.fn>;
  probarPhp: ReturnType<typeof vi.fn>;
  detenerRama: ReturnType<typeof vi.fn>;
  arrancarRama: ReturnType<typeof vi.fn>;
  instantanea: ReturnType<typeof vi.fn>;
  procesosVivos: ReturnType<typeof vi.fn>;
  ramaEnUso: ReturnType<typeof vi.fn>;
  estado: { versiones: VersionDisponible[]; enUso: boolean; vivos: number[] };
}

/** Escribe un árbol de archivos (ruta relativa → contenido) bajo `raiz`. */
export async function escribirArbol(
  raiz: string,
  archivos: Record<string, string | Buffer>,
): Promise<void> {
  for (const [rel, contenido] of Object.entries(archivos)) {
    const ruta = path.join(raiz, rel);
    await mkdir(path.dirname(ruta), { recursive: true });
    await writeFile(ruta, contenido);
  }
}

/** Lista recursiva (rutas relativas con `/`) con el contenido de cada archivo: para comparar. */
export async function fotoDe(raiz: string): Promise<Record<string, string>> {
  const res: Record<string, string> = {};
  const pendientes = ['.'];
  while (pendientes.length) {
    const rel = pendientes.pop()!;
    for (const e of await readdir(path.join(raiz, rel), { withFileTypes: true }).catch(() => [])) {
      const r = path.join(rel, e.name);
      if (e.isDirectory()) pendientes.push(r);
      else res[r.split(path.sep).join('/')] = sha(await readFile(path.join(raiz, r)));
    }
  }
  return res;
}

export async function montar(
  o: {
    sinIni?: boolean;
    extra?: Partial<DepsActualizadorPhp>;
    sitios?: Sitio[];
    conMarcas?: boolean;
  } = {},
): Promise<Montaje> {
  const base = await mkdtemp(path.join(os.tmpdir(), 'pel-parche-'));
  const rutas = new Rutas(base);
  await rutas.asegurar();
  const bin = rutas.bin('php', '8.3');
  await escribirArbol(bin, {
    'php-cgi.exe': 'ACTUAL',
    '.pel-version': '8.3.14',
    'php8.dll': `xx${API}xx`,
    'ext/php_curl.dll': `curl-viejo${API}`,
    'ext/php_xdebug.dll': `xdebug${API}`,
    'ext/php_gd.dll': `gd${API}`,
  });
  if (!o.sinIni) {
    await mkdir(path.dirname(rutas.phpIni('8.3')), { recursive: true });
    await writeFile(rutas.phpIni('8.3'), INI);
    if (o.conMarcas !== false) {
      await escribirArbol(path.dirname(rutas.phpIni('8.3')), {
        'editado-por-usuario': '',
        'generado.sha256': 'b'.repeat(64),
      });
    }
  }
  const llamadas: string[] = [];
  const estado = { versiones: [versionCatalogo()], enUso: false, vivos: [] as number[] };
  const instalar = vi.fn(async (v: VersionDisponible, op?: { carpetaApartada?: string }) => {
    llamadas.push('instalar');
    const carpeta = op?.carpetaApartada ?? '';
    await escribirArbol(carpeta, {
      'php-cgi.exe': `NUEVO-${v.version}`,
      '.pel-version': v.version,
      'php8.dll': `yy${API}yy`,
      'ext/php_curl.dll': `curl-nuevo${API}`,
      'ext/php_gd.dll': `gd${API}`,
    });
  });
  const probarPhp = vi.fn(async (carpeta: string) => {
    llamadas.push('probarPhp');
    return (await readFile(path.join(carpeta, '.pel-version'), 'utf8')).trim();
  });
  const detenerRama = vi.fn(async () => {
    llamadas.push('detenerRama');
  });
  const arrancarRama = vi.fn(async () => {
    llamadas.push('arrancarRama');
  });
  const instantanea = vi.fn(async () => {
    llamadas.push('instantanea');
  });
  const procesosVivos = vi.fn(async () => estado.vivos);
  const ramaEnUso = vi.fn(async () => estado.enUso);
  const deps: DepsActualizadorPhp = {
    rutas,
    instalador: {
      instalar: instalar as unknown as DepsActualizadorPhp['instalador']['instalar'],
      versionInstalada: async (_s: string, clave: string) => {
        const m = await readFile(path.join(rutas.bin('php', clave), '.pel-version'), 'utf8').catch(
          () => null,
        );
        return m?.trim() ?? clave;
      },
    },
    catalogo: {
      listar: async () => ({ versiones: estado.versiones, origen: 'vivo', fecha: null }),
    },
    sitios: async () => o.sitios ?? [sitio('a', '8.3'), sitio('b', '8.3'), sitio('c', '8.4')],
    ramaEnUso,
    detenerRama,
    arrancarRama,
    procesosVivos,
    instantanea,
    probarPhp,
    cerrojos: new CerrojosServicio(),
    ahora: () => new Date('2026-11-28T10:00:00.000Z'),
    espacioLibre: async () => 50 * 1024 ** 3,
    esperar: async () => undefined,
    intentosRenombrar: 5,
    ...o.extra,
  };
  return {
    rutas,
    base,
    actual: new ActualizadorPhp(deps),
    deps,
    llamadas,
    instalar,
    probarPhp,
    detenerRama,
    arrancarRama,
    instantanea,
    procesosVivos,
    ramaEnUso,
    estado,
  };
}

/** Donde la prueba en seco deja la carpeta mientras dura (nombre que no es una versión). */
export const rutaSonda = (rutas: Rutas, rama: string): string =>
  path.join(path.dirname(rutas.parchesPhp(rama)), `.probe-${rama}`);
