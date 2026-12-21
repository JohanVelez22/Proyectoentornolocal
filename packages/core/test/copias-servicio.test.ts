import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import yazl from 'yazl';
import { createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { createHash } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EntradaAviso } from '../src/avisos/avisos';
import { escribirCopia, rutaEntradaValida, verificarCopia } from '../src/copias/archivo';
import { leerNombre, nombreCopia, sobrantes } from '../src/copias/nombres';
import { copiaPendiente, proximaFranja, ultimaFranja } from '../src/copias/programa';
import { esSecreto } from '../src/copias/recopilar';
import { ServicioCopias, type DepsCopias } from '../src/copias/servicio';
import {
  CONFIG_COPIAS_POR_DEFECTO,
  type ConfigCopias,
  type IdSecretoCopias,
  type SecretosCopias,
} from '../src/copias/tipos';
import { ErrorWolf } from '../src/errores';
import { servidorS3Falso } from './s3-falso';
import {
  codificarSeccion,
  decodificarSeccion,
  leerSeccionIni,
  validarCarpetaNube,
  type EjecutarRclone,
  type ResultadoRclone,
} from '../src/copias/nube';

/**
 * Copias de seguridad (G3d) de punta a punta con carpetas TEMPORALES: la «nube» es una carpeta
 * de la prueba o un S3 falso en 127.0.0.1. Nunca se toca una carpeta real de OneDrive/Drive/
 * Dropbox, los datos reales de WolfCore Dev ni ninguna base.
 */
const CONTRASENA = 'una contraseña larga de prueba';
const EQ = 'abcdef12';

let raiz: string;
let datos: string;
let nube: string;
let proyecto: string;
let config: ConfigCopias;
let avisos: EntradaAviso[];
let secretos: Map<IdSecretoCopias, string>;
let ahora: Date;
let volcados: { instancia: string; base: string }[];
let restauradas: { instancia: string; base: string; existe: boolean; archivos: string[] }[];
let instantaneas: string[];
let basesExistentes: Record<string, string[]>;
let deps: DepsCopias;

const codigo = async (p: Promise<unknown>): Promise<string> => {
  try {
    await p;
  } catch (e) {
    return e instanceof ErrorWolf ? e.codigo : `otro: ${String(e)}`;
  }
  return 'sin error';
};

function escribir(rel: string, contenido: string): void {
  const r = path.join(proyecto, rel);
  mkdirSync(path.dirname(r), { recursive: true });
  writeFileSync(r, contenido);
}

const almacenSecretos = (): SecretosCopias => ({
  disponible: () => true,
  leer: async (id) => secretos.get(id) ?? null,
  guardar: async (id, v) => {
    secretos.set(id, v);
  },
  borrar: async (id) => {
    secretos.delete(id);
  },
  hay: (id) => secretos.has(id),
});

beforeEach(() => {
  raiz = mkdtempSync(path.join(os.tmpdir(), 'pel-copias-'));
  datos = path.join(raiz, 'WolfCoreDev');
  nube = path.join(raiz, 'Nube');
  proyecto = path.join(raiz, 'proyectos', 'tienda');
  mkdirSync(datos, { recursive: true });
  mkdirSync(nube);
  escribir('index.php', '<?php echo "hola";');
  escribir('src/App.php', 'clase');
  escribir('.env', 'DB_PASSWORD=secreta-que-no-viaja');
  escribir('.env.production', 'APP_KEY=otra');
  escribir('.env.example', 'DB_PASSWORD=');
  escribir('node_modules/paquete/index.js', 'pesado');
  escribir('vendor/autoload.php', 'pesado');
  escribir('.git/HEAD', 'ref: refs/heads/main');
  escribir('certs/servidor.key', 'CLAVE PRIVADA');
  escribir('.ssh/id_rsa', 'CLAVE SSH');
  config = structuredClone({
    ...CONFIG_COPIAS_POR_DEFECTO,
    destino: { tipo: 'carpeta', servicio: 'otra', ruta: nube },
  });
  avisos = [];
  secretos = new Map();
  ahora = new Date(2026, 11, 1, 10, 0, 0);
  volcados = [];
  restauradas = [];
  instantaneas = [];
  basesExistentes = { 'mysql@8.4': ['tienda'] };
  deps = {
    rutas: { base: datos, tmp: () => path.join(datos, 'tmp') },
    archivoEstado: path.join(datos, 'run', 'copias.json'),
    leerConfig: async () => structuredClone(config),
    guardarConfig: async (c) => {
      config = structuredClone(c);
    },
    equipo: async () => EQ,
    versionApp: () => '0.1.0',
    sitios: async () => [{ id: 'tienda-test', nombre: 'Tienda', carpeta: proyecto }],
    basesParaExportar: async () => [{ instancia: 'mysql@8.4', base: 'tienda' }],
    baseDeProyecto: async () => ({ instancia: 'mysql@8.4', base: 'tienda' }),
    volcarBase: async (instancia, base, carpeta) => {
      volcados.push({ instancia, base });
      mkdirSync(carpeta, { recursive: true });
      writeFileSync(path.join(carpeta, 'esquema.sql'), 'CREATE TABLE t (id int);');
      writeFileSync(path.join(carpeta, 'datos.sql'), 'INSERT INTO t VALUES (1);');
      return { esquema: path.join(carpeta, 'esquema.sql'), datos: path.join(carpeta, 'datos.sql') };
    },
    exportarConfig: async (destino) => {
      writeFileSync(destino, 'PERFIL-SIN-SECRETOS');
    },
    instancias: async () => [
      { id: 'mysql@8.4', servicio: 'mysql', encendida: true },
      { id: 'postgresql@17', servicio: 'postgresql', encendida: false },
    ],
    basesDe: async (i) => basesExistentes[i] ?? [],
    instantaneaPrevia: async (i, b) => {
      instantaneas.push(`${i}/${b}`);
    },
    restaurarBase: async (instancia, archivos, base, o) => {
      restauradas.push({
        instancia,
        base,
        existe: o.existe,
        archivos: Object.values(archivos).map((a) => readFileSync(a, 'utf8')),
      });
    },
    secretos: almacenSecretos,
    avisar: (a) => avisos.push(a),
    emitir: () => undefined,
    reloj: () => ahora,
  };
});

afterEach(async () => {
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

const copiasEnNube = (): string[] =>
  readdirSync(nube)
    .filter((n) => leerNombre(n))
    .sort();

describe('qué entra en una copia', () => {
  it('nunca .env, claves ni dependencias; .git solo si se pide', async () => {
    const s = new ServicioCopias(deps);
    const r = await s.hacerCopia({ origen: 'manual' });
    expect(r.nombre).toMatch(/^wolfcore-copia-20261201-100000-abcdef12-completa\.zip$/);
    const m = await verificarCopia(path.join(nube, r.nombre));
    const rutas = m.archivos.map((a) => a.ruta).sort();
    expect(rutas).toEqual([
      'bases/mysql@8.4/tienda/datos.sql',
      'bases/mysql@8.4/tienda/esquema.sql',
      'config/perfil.wolfperfil',
      'proyectos/tienda-test/.env.example',
      'proyectos/tienda-test/index.php',
      'proyectos/tienda-test/src/App.php',
    ]);
    expect(m.proyectos).toEqual([
      { id: 'tienda-test', nombre: 'Tienda', archivos: 3, bytes: expect.any(Number) },
    ]);
    expect(m.bases).toEqual([{ instancia: 'mysql@8.4', base: 'tienda', formato: 'sql' }]);
    expect(readFileSync(path.join(nube, r.nombre)).includes('secreta-que-no-viaja')).toBe(false);
    // Con .git
    config.incluir.git = true;
    ahora = new Date(2026, 11, 1, 11, 0, 0);
    const r2 = await s.hacerCopia({ origen: 'manual' });
    const m2 = await verificarCopia(path.join(nube, r2.nombre));
    expect(m2.archivos.map((a) => a.ruta)).toContain('proyectos/tienda-test/.git/HEAD');
    // Nada a medias en tmp/
    expect(readdirSync(path.join(datos, 'tmp'))).toEqual([]);
  });

  it('con .git: sin credenciales y el config sin usuario ni token en las URL (revisión M3)', async () => {
    escribir(
      '.git/config',
      [
        '[remote "origin"]',
        '\turl = https://ana:ghp_TOKENSECRETO123@github.com/ana/tienda.git',
        '[http "https://github.com/"]',
        '\textraheader = AUTHORIZATION: basic c2VjcmV0bw==',
        '[user]',
        '\tname = Ana',
      ].join('\n'),
    );
    escribir('.git/credentials', 'https://ana:otro-token@github.com');
    escribir('.git/modules/lib/config', 'url = https://x:tok3n@gitlab.com/a.git');
    config.incluir.git = true;
    const r = await new ServicioCopias(deps).hacerCopia({ origen: 'manual' });
    const m = await verificarCopia(path.join(nube, r.nombre));
    const rutas = m.archivos.map((a) => a.ruta);
    expect(rutas).toContain('proyectos/tienda-test/.git/config');
    expect(rutas).toContain('proyectos/tienda-test/.git/modules/lib/config');
    expect(rutas).not.toContain('proyectos/tienda-test/.git/credentials');
    const destino = path.join(raiz, 'restaurado-git');
    mkdirSync(destino);
    const s = new ServicioCopias(deps);
    const v = await s.prepararRestauracion(r.nombre);
    const res = await s.restaurar({
      id: v.id,
      carpeta: destino,
      proyectos: ['tienda-test'],
      bases: [],
      config: false,
      confirmado: true,
    });
    const cfg = readFileSync(path.join(res.proyectos[0]!.carpeta, '.git', 'config'), 'utf8');
    expect(cfg).toContain('url = https://github.com/ana/tienda.git');
    expect(cfg).toContain('name = Ana');
    expect(cfg).not.toMatch(/TOKENSECRETO|extraheader|c2VjcmV0bw|ana:/);
    expect(
      readFileSync(
        path.join(res.proyectos[0]!.carpeta, '.git', 'modules', 'lib', 'config'),
        'utf8',
      ),
    ).toBe('url = https://gitlab.com/a.git');
    // El original no se tocó.
    expect(readFileSync(path.join(proyecto, '.git', 'config'), 'utf8')).toContain('TOKENSECRETO');
  });

  it('los marcadores «solo en la nube» no se descargan: se cuentan aparte (revisión, baja)', async () => {
    escribir('docs/manual.pdf', 'marcador');
    escribir('fotos/a.jpg', 'marcador');
    const marcados = new Set([
      path.join(proyecto, 'docs', 'manual.pdf'),
      path.join(proyecto, 'fotos'),
    ]);
    const leidos: string[] = [];
    const r = await new ServicioCopias({
      ...deps,
      soloNube: async () => (ruta) => {
        leidos.push(ruta);
        return marcados.has(ruta);
      },
    }).hacerCopia({ origen: 'manual' });
    expect(r.soloNube).toBe(2);
    const rutas = (await verificarCopia(path.join(nube, r.nombre))).archivos.map((a) => a.ruta);
    expect(rutas).not.toContain('proyectos/tienda-test/docs/manual.pdf');
    expect(rutas.some((x) => x.startsWith('proyectos/tienda-test/fotos/'))).toBe(false);
    expect(rutas).toContain('proyectos/tienda-test/index.php');
    expect(leidos.length).toBeGreaterThan(0);
    // Sin detector (otro sistema), nada cambia y la cuenta es 0.
    ahora = new Date(2026, 11, 1, 12, 0, 0);
    expect((await new ServicioCopias(deps).hacerCopia({ origen: 'manual' })).soloNube).toBe(0);
  });

  it('los nombres de secretos se reconocen a cualquier profundidad', () => {
    for (const [rel, n] of [
      ['.env', '.env'],
      ['a/.env.local', '.env.local'],
      ['x/id_ed25519', 'id_ed25519'],
      ['k/cert.PEM', 'cert.PEM'],
      ['app/etc/env.php', 'env.php'],
      ['wp-config.php', 'wp-config.php'],
      ['.npmrc', '.npmrc'],
    ] as const) {
      expect(esSecreto(rel, n), rel).toBe(true);
    }
    // Ampliación de la revisión (BAJA): credenciales de nube, Terraform, claves y carpetas.
    for (const n of [
      'produccion.env',
      'credentials.json',
      'service-account-prod.json',
      'mi-app-firebase-adminsdk-x1.json',
      'terraform.tfstate',
      'terraform.tfstate.backup',
      'prod.tfvars',
      '.dev.vars',
      'local.settings.json',
      'secrets.yml',
      'secrets.yaml',
      'AuthKey_ABC.p8',
      'privada.asc',
      'clave.gpg',
      '.kube',
      '.azure',
      '.gcloud',
      '.terraform',
    ]) {
      expect(esSecreto(`a/b/${n}`, n), n).toBe(true);
    }
    expect(esSecreto('sub/dir/.git-credentials', '.git-credentials')).toBe(true);
    expect(esSecreto('composer.json', 'composer.json')).toBe(false);
    expect(esSecreto('.env.example', '.env.example')).toBe(false);
    expect(esSecreto('src/env.php', 'env.php')).toBe(false);
  });

  it('copia de un solo proyecto (menú de la tarjeta) con su base', async () => {
    const s = new ServicioCopias(deps);
    const r = await s.hacerCopia({ origen: 'proyecto', sitioId: 'tienda-test' });
    expect(r.nombre).toContain('-proyecto.zip');
    const m = await verificarCopia(path.join(nube, r.nombre));
    expect(m.alcance).toBe('proyecto');
    expect(m.config).toBe(false);
    expect(m.bases).toHaveLength(1);
  });
});

describe('cifrado', () => {
  it('con contraseña: .wolfcopia; sin la correcta no se restaura', async () => {
    config.cifrar = true;
    const s = new ServicioCopias(deps);
    expect(await codigo(s.hacerCopia({ origen: 'manual' }))).toBe('copias.contrasena_requerida');
    expect(await codigo(s.hacerCopia({ origen: 'manual', contrasena: 'corta' }))).toBe(
      'copias.contrasena_debil',
    );
    const r = await s.hacerCopia({ origen: 'manual', contrasena: CONTRASENA });
    expect(r.nombre.endsWith('.wolfcopia')).toBe(true);
    const bruto = readFileSync(path.join(nube, r.nombre));
    expect(bruto.includes('index.php')).toBe(false);
    expect(bruto.includes('manifiesto')).toBe(false);
    // La contraseña no se guardó en ningún sitio.
    expect(secretos.size).toBe(0);
    expect(JSON.stringify(config)).not.toContain(CONTRASENA);
    expect(readFileSync(deps.archivoEstado, 'utf8')).not.toContain(CONTRASENA);
    expect(await codigo(s.prepararRestauracion(r.nombre, 'otra contraseña larga'))).toBe(
      'copias.contrasena_incorrecta',
    );
    expect(await codigo(s.prepararRestauracion(r.nombre))).toBe('copias.contrasena_requerida');
    const v = await s.prepararRestauracion(r.nombre, CONTRASENA);
    expect(v.cifrada).toBe(true);
    expect(v.proyectos[0]?.id).toBe('tienda-test');
    await s.descartar();
  });

  it('«recordar» la guarda en el almacén de secretos y la usa el programador', async () => {
    config.cifrar = true;
    const s = new ServicioCopias(deps);
    await s.recordarContrasena(CONTRASENA);
    expect(secretos.get('contrasena')).toBe(CONTRASENA);
    const r = await s.hacerCopia({ origen: 'programada' });
    expect(r.nombre.endsWith('.wolfcopia')).toBe(true);
    // Quitar el cifrado borra la contraseña recordada.
    await s.guardarConfig({ cifrar: false });
    expect(secretos.has('contrasena')).toBe(false);
  });
});

describe('restaurar', () => {
  it('a una carpeta nueva, con vista previa y confirmación; nunca encima de nada', async () => {
    const s = new ServicioCopias(deps);
    const r = await s.hacerCopia({ origen: 'manual' });
    const v = await s.prepararRestauracion(r.nombre);
    expect(v.bases).toEqual([
      {
        instancia: 'mysql@8.4',
        base: 'tienda',
        formato: 'sql',
        instanciaLista: true,
        existe: true,
      },
    ]);
    const destino = path.join(raiz, 'restaurado');
    mkdirSync(destino);
    const o = {
      id: v.id,
      carpeta: destino,
      proyectos: ['tienda-test'],
      bases: [{ instancia: 'mysql@8.4', base: 'tienda' }],
      config: true,
    };
    expect(await codigo(s.restaurar({ ...o, confirmado: 'true' }))).toBe('copias.confirmacion');
    expect(restauradas).toEqual([]);
    const res = await s.restaurar({ ...o, confirmado: true });
    const carpeta = res.proyectos[0]!.carpeta;
    expect(path.dirname(carpeta)).toBe(destino);
    expect(readFileSync(path.join(carpeta, 'index.php'), 'utf8')).toBe('<?php echo "hola";');
    expect(existsSync(path.join(carpeta, '.env'))).toBe(false);
    expect(readFileSync(res.config!, 'utf8')).toBe('PERFIL-SIN-SECRETOS');
    // La base existía: primero su instantánea, después la restauración acotada.
    expect(instantaneas).toEqual(['mysql@8.4/tienda']);
    expect(restauradas).toEqual([
      {
        instancia: 'mysql@8.4',
        base: 'tienda',
        existe: true,
        archivos: ['CREATE TABLE t (id int);', 'INSERT INTO t VALUES (1);'],
      },
    ]);
    // Otra vez al mismo sitio: ya existe, no se escribe nada.
    const v2 = await s.prepararRestauracion(r.nombre);
    expect(
      await codigo(
        s.restaurar({
          id: v2.id,
          carpeta: destino,
          proyectos: ['tienda-test'],
          bases: [],
          config: false,
          confirmado: true,
        }),
      ),
    ).toBe('copias.destino_existe');
    await s.descartar();
    expect(readdirSync(path.join(datos, 'tmp'))).toEqual([]);
  });

  it('durante una restauración nadie borra ni cambia la copia preparada (revisión, baja)', async () => {
    let soltar: () => void = () => undefined;
    const espera = new Promise<void>((r) => {
      soltar = r;
    });
    const s = new ServicioCopias({
      ...deps,
      restaurarBase: async (instancia, archivos, base, o) => {
        await espera;
        await deps.restaurarBase(instancia, archivos, base, o);
      },
    });
    const r = await s.hacerCopia({ origen: 'manual' });
    const v = await s.prepararRestauracion(r.nombre);
    const enCurso = s.restaurar({
      id: v.id,
      carpeta: null,
      proyectos: [],
      bases: [{ instancia: 'mysql@8.4', base: 'tienda' }],
      config: false,
      confirmado: true,
    });
    await vi.waitFor(() => expect(instantaneas).toHaveLength(1));
    await s.descartar();
    await s.limpiarTemporales();
    expect(await codigo(s.prepararRestauracion(r.nombre))).toBe('copias.en_curso');
    expect(readdirSync(path.join(datos, 'tmp')).length).toBe(1);
    soltar();
    await enCurso;
    expect(restauradas).toHaveLength(1);
    expect(readdirSync(path.join(datos, 'tmp'))).toEqual([]);
  });

  it('una base solo vuelve a su instancia de WolfCore Dev encendida', async () => {
    const s = new ServicioCopias(deps);
    deps.basesParaExportar = async () => [{ instancia: 'postgresql@17', base: 'pg' }];
    deps.volcarBase = async (_i, _b, carpeta) => {
      mkdirSync(carpeta, { recursive: true });
      writeFileSync(path.join(carpeta, 'v.dump'), 'PGDMP');
      return { volcado: path.join(carpeta, 'v.dump') };
    };
    const r = await new ServicioCopias(deps).hacerCopia({ origen: 'manual' });
    const v = await s.prepararRestauracion(r.nombre);
    expect(v.bases[0]).toMatchObject({ instancia: 'postgresql@17', instanciaLista: false });
    expect(
      await codigo(
        s.restaurar({
          id: v.id,
          carpeta: null,
          proyectos: [],
          bases: [{ instancia: 'postgresql@17', base: 'pg' }],
          config: false,
          confirmado: true,
        }),
      ),
    ).toBe('copias.instancia_apagada');
    expect(restauradas).toEqual([]);
    await s.descartar();
  });
});

describe('origen de la copia (revisión M2)', () => {
  it('con el cifrado activo, una copia sin cifrar solo se abre con su confirmación aparte', async () => {
    const s = new ServicioCopias(deps);
    const r = await s.hacerCopia({ origen: 'manual' });
    expect(r.nombre.endsWith('.zip')).toBe(true);
    config.cifrar = true;
    expect(await codigo(s.prepararRestauracion(r.nombre))).toBe('copias.sin_cifrar');
    expect(
      await codigo(
        s.prepararRestauracion(r.nombre, undefined, { aceptarSinCifrar: 'si' as never }),
      ),
    ).toBe('copias.sin_cifrar');
    const v = await s.prepararRestauracion(r.nombre, undefined, { aceptarSinCifrar: true });
    expect(v.cifrada).toBe(false);
    await s.descartar();
  });

  it('el manifiesto lleva el nombre del archivo: otro nombre (otra fecha o equipo) se rechaza', async () => {
    const s = new ServicioCopias(deps);
    const r = await s.hacerCopia({ origen: 'manual' });
    expect((await verificarCopia(path.join(nube, r.nombre))).nombre).toBe(r.nombre);
    for (const otro of [
      'wolfcore-copia-20261130-100000-abcdef12-completa.zip',
      'wolfcore-copia-20261201-100000-99999999-completa.zip',
      'wolfcore-copia-20261201-100000-abcdef12-proyecto.zip',
    ]) {
      copyFileSync(path.join(nube, r.nombre), path.join(nube, otro));
      expect(await codigo(s.prepararRestauracion(otro)), otro).toBe('copias.nombre_no_coincide');
    }
    expect(readdirSync(path.join(datos, 'tmp'))).toEqual([]);
  });
});

describe('topes de tamaño (revisión, baja)', () => {
  it('sin espacio libre no se baja ni se extrae nada', async () => {
    const r = await new ServicioCopias(deps).hacerCopia({ origen: 'manual' });
    const sinSitio = new ServicioCopias({ ...deps, espacioLibre: async () => 0 });
    expect(await codigo(sinSitio.prepararRestauracion(r.nombre))).toBe(
      'servicios.espacio_insuficiente',
    );
    // Hay sitio en la carpeta de trabajo, pero no en la de destino.
    const destino = path.join(raiz, 'lleno');
    mkdirSync(destino);
    const s = new ServicioCopias({
      ...deps,
      espacioLibre: async (ruta) => (ruta.startsWith(destino) ? 10 : 1e12),
    });
    const v = await s.prepararRestauracion(r.nombre);
    expect(
      await codigo(
        s.restaurar({
          id: v.id,
          carpeta: destino,
          proyectos: ['tienda-test'],
          bases: [],
          config: false,
          confirmado: true,
        }),
      ),
    ).toBe('servicios.espacio_insuficiente');
    expect(readdirSync(destino)).toEqual([]);
    await s.descartar();
  });

  it('una copia que pesa más que lo listado no se baja', async () => {
    const r = await new ServicioCopias(deps).hacerCopia({ origen: 'manual' });
    const { crearAlmacen } = await import('../src/copias/destinos');
    const a = await crearAlmacen(config.destino!, {
      baseDatos: datos,
      sha256: async () => '',
      credenciales: async () => null,
    });
    expect(await codigo(a.bajar(r.nombre, path.join(raiz, 'x.zip'), 10))).toBe(
      'copias.copia_danada',
    );
  });
});

describe('formato y zip-slip', () => {
  async function zipCon(
    entradas: { nombre: string; datos: string }[],
    destino: string,
  ): Promise<void> {
    const z = new yazl.ZipFile();
    const fin = pipeline(z.outputStream, createWriteStream(destino));
    for (const e of entradas) z.addBuffer(Buffer.from(e.datos), e.nombre);
    z.end();
    await fin;
  }
  const sha = (t: string): string => createHash('sha256').update(t).digest('hex');
  const manifiesto = (archivos: { ruta: string; datos: string }[]): string =>
    JSON.stringify({
      formato: 'wolfcore-copia',
      version: 1,
      nombre: 'wolfcore-copia-20261201-100000-abcdef12-completa.zip',
      fecha: '2026-12-01T10:00:00.000Z',
      app: '0.1.0',
      equipo: EQ,
      alcance: 'completa',
      proyectos: [{ id: 'p1', nombre: 'P1', archivos: 1, bytes: 1 }],
      bases: [],
      config: false,
      archivos: archivos.map((a) => ({
        ruta: a.ruta,
        bytes: a.datos.length,
        sha256: sha(a.datos),
      })),
    });

  it('rutas: sin .., sin absolutas, sin unidades y solo carpetas conocidas', () => {
    expect(rutaEntradaValida('proyectos/p1/a/b.txt')).toBe(true);
    for (const r of [
      '../x',
      'proyectos/p1/../../x',
      '/proyectos/p1/a',
      'C:/x',
      'proyectos/p1/a\\b',
      'otra/cosa',
      'proyectos/P1/a',
      'bases/i/b/otro.sql',
      'proyectos/p1/con:flujo',
      'proyectos/p1/fin.',
      'proyectos/p1/CON',
      'proyectos/p1/nul.txt',
    ]) {
      expect(rutaEntradaValida(r), r).toBe(false);
    }
  });

  it('una entrada con .. (zip-slip) o un SHA-256 que no cuadra no se extrae', async () => {
    const dir = path.join(raiz, 'zips');
    mkdirSync(dir);
    // Mismo largo que «proyectos/p1/aa/b.txt» para cambiarlo en los bytes del zip.
    const bueno = path.join(dir, 'bueno.zip');
    await zipCon(
      [
        { nombre: 'proyectos/p1/aa/b.txt', datos: 'x' },
        {
          nombre: 'manifiesto.json',
          datos: manifiesto([{ ruta: 'proyectos/p1/aa/b.txt', datos: 'x' }]),
        },
      ],
      bueno,
    );
    expect((await verificarCopia(bueno)).archivos).toHaveLength(1);
    const malo = path.join(dir, 'malo.zip');
    const bytes = readFileSync(bueno);
    const a = Buffer.from('proyectos/p1/aa/b.txt');
    const b = Buffer.from('proyectos/p1/../b.txt');
    let i = bytes.indexOf(a);
    while (i >= 0) {
      b.copy(bytes, i);
      i = bytes.indexOf(a, i + 1);
    }
    writeFileSync(malo, bytes);
    expect(await codigo(verificarCopia(malo))).toBe('copias.copia_danada');
    // Huella cambiada
    const huella = path.join(dir, 'huella.zip');
    await zipCon(
      [
        { nombre: 'proyectos/p1/aa/b.txt', datos: 'y' },
        {
          nombre: 'manifiesto.json',
          datos: manifiesto([{ ruta: 'proyectos/p1/aa/b.txt', datos: 'x' }]),
        },
      ],
      huella,
    );
    expect(await codigo(verificarCopia(huella))).toBe('copias.copia_danada');
    // Entrada que el manifiesto no declara
    const sobra = path.join(dir, 'sobra.zip');
    await zipCon(
      [
        { nombre: 'proyectos/p1/aa/b.txt', datos: 'x' },
        { nombre: 'proyectos/p1/otro.txt', datos: 'z' },
        {
          nombre: 'manifiesto.json',
          datos: manifiesto([{ ruta: 'proyectos/p1/aa/b.txt', datos: 'x' }]),
        },
      ],
      sobra,
    );
    expect(await codigo(verificarCopia(sobra))).toBe('copias.copia_danada');
  });

  it('una entrada que se infla de forma imposible (bomba de descompresión) no se acepta', async () => {
    const bomba = path.join(raiz, 'bomba.zip');
    const ceros = 'x'.repeat(20 * 1024 * 1024);
    await zipCon(
      [
        { nombre: 'proyectos/p1/ceros.txt', datos: ceros },
        {
          nombre: 'manifiesto.json',
          datos: manifiesto([{ ruta: 'proyectos/p1/ceros.txt', datos: ceros }]),
        },
      ],
      bomba,
    );
    expect(await codigo(verificarCopia(bomba))).toBe('copias.copia_danada');
  });

  it('escribirCopia rechaza rutas fuera de las carpetas conocidas', async () => {
    const f = path.join(raiz, 'f.txt');
    writeFileSync(f, 'a');
    await expect(
      escribirCopia(path.join(raiz, 'x.zip'), [{ ruta: '../fuera', abs: f }], {
        nombre: 'wolfcore-copia-20261201-100000-abcdef12-completa.zip',
        fecha: new Date().toISOString(),
        app: '',
        equipo: EQ,
        alcance: 'completa',
        proyectos: [],
        bases: [],
        config: false,
      }),
    ).rejects.toThrow();
    expect(existsSync(path.join(raiz, 'x.zip'))).toBe(false);
  });
});

describe('rotación, cerrojo y avisos', () => {
  it('conserva N propias por alcance y nunca toca las de otro equipo', async () => {
    writeFileSync(path.join(nube, 'wolfcore-copia-20261101-100000-99999999-completa.zip'), 'ajena');
    writeFileSync(path.join(nube, 'notas.txt'), 'del usuario');
    config.conservar = 2;
    const s = new ServicioCopias(deps);
    for (let h = 1; h <= 4; h++) {
      ahora = new Date(2026, 11, 1, h, 0, 0);
      await s.hacerCopia({ origen: 'manual' });
    }
    expect(copiasEnNube()).toEqual([
      'wolfcore-copia-20261101-100000-99999999-completa.zip',
      'wolfcore-copia-20261201-030000-abcdef12-completa.zip',
      'wolfcore-copia-20261201-040000-abcdef12-completa.zip',
    ]);
    expect(existsSync(path.join(nube, 'notas.txt'))).toBe(true);
    const lista = await s.listar();
    expect(lista.map((x) => x.propia)).toEqual([true, true, false]);
    expect(
      sobrantes(['wolfcore-copia-20991201-100000-abcdef12-completa.zip'], {
        equipo: EQ,
        alcance: 'completa',
        conservar: 1,
        ahora,
        recien: 'x',
      }),
    ).toEqual([]);
  });

  it('una copia a la que le faltan bases lo dice, no cuenta como correcta y no rota las completas (N10)', async () => {
    config.conservar = 1;
    const s = new ServicioCopias(deps);
    await s.hacerCopia({ origen: 'manual' });
    const completa = copiasEnNube();
    const correcta = (await s.estado()).ultimaCorrecta;
    // La instancia de PostgreSQL está apagada y el volcado de una base de MySQL falla.
    deps.inventarioBases = async () => ({
      bases: [
        { instancia: 'mysql@8.4', base: 'tienda' },
        { instancia: 'mysql@8.4', base: 'blog' },
      ],
      sinVolcar: [{ instancia: 'postgresql@17', motivo: 'apagada' }],
    });
    const volcar = deps.volcarBase;
    deps.volcarBase = async (instancia, base, carpeta) => {
      if (base === 'blog') throw new Error('tabla dañada en C:\\ruta\\secreta');
      return volcar(instancia, base, carpeta);
    };
    for (let h = 11; h <= 13; h++) {
      ahora = new Date(2026, 11, 1, h, 0, 0);
      const r = await s.hacerCopia({ origen: 'programada' });
      expect(r.faltantes).toEqual([
        { motivo: 'instancia_apagada', instancia: 'postgresql@17' },
        { motivo: 'volcado_fallo', instancia: 'mysql@8.4', base: 'blog' },
      ]);
    }
    // La completa sigue ahí; de las incompletas queda solo la última (conservar = 1).
    const quedan = copiasEnNube();
    expect(quedan).toContain(completa[0]);
    expect(quedan.filter((n) => n.includes('-parcial'))).toEqual([
      'wolfcore-copia-20261201-130000-abcdef12-completa-parcial.zip',
    ]);
    const lista = await s.listar();
    expect(lista.map((x) => x.incompleta)).toEqual([true, false]);
    // El estado guarda qué faltó (también tras reabrir) y la última correcta no avanza.
    const e = await new ServicioCopias(deps).estado();
    expect(e.ultima?.faltantes).toHaveLength(2);
    expect(e.ultimaCorrecta).toBe(correcta);
    // Aviso en la campana: cuántas, cuáles y el motivo; sin rutas ni el texto del error.
    const incompletas = avisos.filter((a) => a.codigo === 'avisos.copia_incompleta');
    expect(incompletas).toHaveLength(3);
    expect(incompletas[0]).toMatchObject({
      nivel: 'aviso',
      datos: { n: 2, lista: 'postgresql@17, blog (mysql@8.4)', motivo: 'instancia_apagada' },
      accion: { ruta: 'ajustes', foco: 'copias' },
    });
    expect(JSON.stringify(avisos)).not.toContain('secreta');
    // Una completa posterior deja atrás las incompletas.
    delete deps.inventarioBases;
    deps.volcarBase = volcar;
    ahora = new Date(2026, 11, 1, 14, 0, 0);
    const buena = await s.hacerCopia({ origen: 'manual' });
    expect(buena.faltantes).toEqual([]);
    expect(copiasEnNube()).toEqual(['wolfcore-copia-20261201-140000-abcdef12-completa.zip']);
  });

  it('si no se puede saber qué bases hay, la copia queda incompleta en vez de salir sin bases (N10)', async () => {
    deps.basesParaExportar = async () => {
      throw new Error('sin conexión');
    };
    const r = await new ServicioCopias(deps).hacerCopia({ origen: 'manual' });
    expect(r.faltantes).toEqual([{ motivo: 'inventario_fallo' }]);
    expect(r.nombre).toContain('-parcial');
  });

  it('una copia propia con fecha posterior a la recién hecha no cuenta para rotar', () => {
    const recien = `wolfcore-copia-20261201-100000-${EQ}-completa.zip`;
    const nombres = [
      `wolfcore-copia-20261201-200000-${EQ}-completa.zip`,
      recien,
      `wolfcore-copia-20261130-100000-${EQ}-completa.zip`,
    ];
    expect(
      sobrantes(nombres, { equipo: EQ, alcance: 'completa', conservar: 2, ahora, recien }),
    ).toEqual([]);
    expect(
      sobrantes(nombres, { equipo: EQ, alcance: 'completa', conservar: 1, ahora, recien }),
    ).toEqual([`wolfcore-copia-20261130-100000-${EQ}-completa.zip`]);
  });

  it('nunca dos copias a la vez', async () => {
    const s = new ServicioCopias(deps);
    const a = s.hacerCopia({ origen: 'manual' });
    expect(await codigo(s.hacerCopia({ origen: 'manual' }))).toBe('copias.en_curso');
    await a;
  });

  it('un fallo va a la campana solo con su código (sin rutas ni secretos)', async () => {
    config.destino = { tipo: 'carpeta', servicio: 'otra', ruta: path.join(raiz, 'no-existe') };
    const s = new ServicioCopias(deps);
    expect(await codigo(s.hacerCopia({ origen: 'programada' }))).toBe(
      'respaldo_nube.carpeta_invalida',
    );
    expect(avisos).toHaveLength(1);
    expect(avisos[0]).toMatchObject({
      tipo: 'copia-seguridad',
      codigo: 'avisos.copia_fallida',
      datos: { motivo: 'respaldo_nube.carpeta_invalida', origen: 'programada' },
      accion: { ruta: 'ajustes', foco: 'copias' },
    });
    expect(JSON.stringify(avisos)).not.toContain(raiz);
    const e = await s.estado();
    expect(e.ultima).toMatchObject({ ok: false, codigo: 'respaldo_nube.carpeta_invalida' });
  });

  it('la carpeta de datos de WolfCore Dev no sirve de destino', async () => {
    const s = new ServicioCopias(deps);
    expect(
      await codigo(
        s.guardarConfig({ destino: { tipo: 'carpeta', servicio: 'otra', ruta: datos } }),
      ),
    ).toBe('respaldo_nube.carpeta_invalida');
  });
});

describe('S3 de punta a punta (servidor falso en 127.0.0.1)', () => {
  it('sube, lista, rota y restaura; las claves no salen del almacén', async () => {
    const s3 = servidorS3Falso({ clave: 'CLAVEPRUEBA1', secreta: 'secreta-de-prueba-123' });
    const url = await s3.iniciar();
    try {
      const s = new ServicioCopias(deps);
      expect(
        await codigo(
          s.guardarConfig({
            destino: {
              tipo: 's3',
              endpoint: url,
              region: 'eu-test-1',
              bucket: 'copias-wc',
              prefijo: 'wc',
              estiloRuta: true,
            },
          }),
        ),
      ).toBe('sin error');
      expect(await codigo(s.probar())).toBe('copias.s3_sin_claves');
      await s.guardarClavesS3({ clave: 'CLAVEPRUEBA1', secreta: 'secreta-de-prueba-123' });
      await s.probar();
      const e = await s.estado();
      expect(e.s3).toEqual({ claveGuardada: true, secretaGuardada: true });
      expect(JSON.stringify(e)).not.toContain('secreta-de-prueba-123');
      expect(JSON.stringify(config)).not.toContain('secreta-de-prueba-123');
      const r = await s.hacerCopia({ origen: 'manual' });
      expect([...s3.objetos.keys()]).toEqual([`wc/${r.nombre}`]);
      expect((await s.listar()).map((x) => x.nombre)).toEqual([r.nombre]);
      const v = await s.prepararRestauracion(r.nombre);
      expect(v.archivos).toBe(6);
      await s.descartar();
    } finally {
      await s3.cerrar();
    }
  });
});

describe('nube con la cuenta de la persona (rclone simulado)', () => {
  /**
   * Un rclone falso: la «nube» es una carpeta de la prueba y cada orden se interpreta aquí. Nunca
   * se lanza rclone ni se abre el navegador ni se usa una cuenta real.
   */
  function rcloneFalso(o: { renovar?: boolean; fallo?: Partial<ResultadoRclone> } = {}) {
    const ordenes: string[][] = [];
    const vistos: string[] = [];
    const ej: EjecutarRclone = async (_exe, args, op) => {
      ordenes.push(args);
      const i = args.indexOf('--config');
      const conf = i >= 0 ? args[i + 1]! : '';
      const ok = (salida = ''): ResultadoRclone => ({ codigo: 0, salida, error: '' });
      if (args[0] === 'obscure')
        return ok(`ofus${Buffer.from(op.entrada ?? '').toString('hex')}\n`);
      if (args[0] === 'config' && args[1] === 'create') {
        writeFileSync(
          conf,
          `[wolf]\ntype = ${args[3]}\n${args[4]?.startsWith('scope=') ? 'scope = drive.file\n' : ''}token = {"access_token":"a1","refresh_token":"r1"}\n`,
        );
        return ok();
      }
      const texto = readFileSync(conf, 'utf8');
      vistos.push(texto);
      if (o.fallo) return { codigo: 1, salida: '', error: '', ...o.fallo };
      if (o.renovar) writeFileSync(conf, texto.replace('"a1"', '"a2"'));
      const local = (r: string): string => path.join(nube, ...r.replace(/^wolf:/, '').split('/'));
      if (args[0] === 'mkdir') {
        mkdirSync(local(args[1]!), { recursive: true });
        return ok();
      }
      if (args[0] === 'lsjson') {
        const r = local(args[1]!);
        if (!existsSync(r)) return { codigo: 3, salida: '', error: 'directory not found' };
        if (!statSync(r).isDirectory())
          return ok(JSON.stringify([{ Name: path.basename(r), Size: statSync(r).size }]));
        return ok(
          JSON.stringify(
            readdirSync(r).map((n) => ({ Name: n, Size: statSync(path.join(r, n)).size })),
          ),
        );
      }
      if (args[0] === 'copyto') {
        const [de, a] = [args[1]!, args[2]!];
        const origen = de.startsWith('wolf:') ? local(de) : de;
        const destino = a.startsWith('wolf:') ? local(a) : a;
        mkdirSync(path.dirname(destino), { recursive: true });
        copyFileSync(origen, destino);
        return ok();
      }
      if (args[0] === 'deletefile') {
        const r = local(args[1]!);
        if (!existsSync(r)) return { codigo: 4, salida: '', error: 'not found' };
        rmSync(r);
        return ok();
      }
      return { codigo: 1, salida: '', error: 'orden desconocida' };
    };
    return { ej, ordenes, vistos };
  }

  const conNube = (ej: EjecutarRclone): ServicioCopias =>
    new ServicioCopias({
      ...deps,
      nube: { ejecutable: async () => 'C:/falso/rclone.exe', ejecutar: ej },
    });

  it('Google Drive: conecta en el navegador, sube, lista, rota y restaura; la sesión no sale del almacén', async () => {
    const f = rcloneFalso();
    const s = conNube(f.ej);
    await s.guardarConfig({
      destino: { tipo: 'nube', servicio: 'google-drive', carpeta: 'Mis copias' },
    });
    expect(await codigo(s.probar())).toBe('copias.nube_sin_cuenta');
    const e = await s.conectarNube('google-drive');
    expect(e.nube.servicio).toBe('google-drive');
    // Solo acceso a lo que crea la app, no a todo el Drive.
    expect(f.ordenes.at(-1)).toContain('scope=drive.file');
    expect(JSON.stringify(e)).not.toContain('r1');
    expect(JSON.stringify(config)).not.toContain('r1');
    await s.probar();
    const r = await s.hacerCopia({ origen: 'manual' });
    expect(readdirSync(path.join(nube, 'Mis copias'))).toEqual([r.nombre]);
    expect((await s.listar()).map((x) => x.nombre)).toEqual([r.nombre]);
    const v = await s.prepararRestauracion(r.nombre);
    expect(v.archivos).toBe(6);
    await s.descartar();
    // El archivo de configuración de cada orden se borra: no queda ninguna sesión en el disco.
    expect(readdirSync(path.join(datos, 'tmp')).filter((n) => n.endsWith('.conf'))).toEqual([]);
    // Nunca se usa la configuración de rclone de la persona: siempre la propia.
    for (const a of f.ordenes) if (a[0] !== 'obscure') expect(a).toContain('--config');
  });

  it('si rclone renueva el token, se guarda el nuevo (OneDrive lo cambia en cada uso)', async () => {
    const f = rcloneFalso({ renovar: true });
    const s = conNube(f.ej);
    await s.guardarConfig({ destino: { tipo: 'nube', servicio: 'onedrive', carpeta: 'Copias' } });
    await s.conectarNube('onedrive');
    await s.probar();
    expect(decodificarSeccion(secretos.get('nube')!)?.['token']).toContain('"a2"');
  });

  it('MEGA: comprueba la cuenta antes de guardarla; la contraseña nunca va en la orden', async () => {
    const f = rcloneFalso();
    const s = conNube(f.ej);
    expect(await codigo(s.conectarNube('mega', { usuario: 'no es correo', clave: 'x' }))).toBe(
      'copias.nube_sesion',
    );
    await s.conectarNube('mega', { usuario: 'persona@ejemplo.test', clave: 'Clave Secreta 1' });
    for (const a of f.ordenes) expect(a.join(' ')).not.toContain('Clave Secreta 1');
    const seccion = decodificarSeccion(secretos.get('nube')!);
    expect(seccion).toMatchObject({ type: 'mega', user: 'persona@ejemplo.test' });
    expect(seccion?.['pass']).not.toContain('Clave');
    // Una cuenta rechazada no se guarda.
    secretos.delete('nube');
    const malo = conNube(rcloneFalso({ fallo: { error: "couldn't login: wrong password" } }).ej);
    expect(
      await codigo(malo.conectarNube('mega', { usuario: 'persona@ejemplo.test', clave: 'mala' })),
    ).toBe('copias.nube_sesion');
    expect(secretos.has('nube')).toBe(false);
  });

  it('nunca sube a otra nube: la cuenta conectada debe ser del servicio elegido', async () => {
    const s = conNube(rcloneFalso().ej);
    await s.conectarNube('dropbox');
    await s.guardarConfig({
      destino: { tipo: 'nube', servicio: 'google-drive', carpeta: 'Copias' },
    });
    expect(await codigo(s.hacerCopia({ origen: 'manual' }))).toBe('copias.nube_sin_cuenta');
    await s.desconectarNube();
    expect((await s.estado()).nube.servicio).toBeNull();
  });

  it('sin rclone instalado lo dice; errores de la nube con su código y sin su texto', async () => {
    const sin = new ServicioCopias(deps);
    await sin.guardarConfig({ destino: { tipo: 'nube', servicio: 'box', carpeta: 'Copias' } });
    expect(await codigo(sin.conectarNube('box'))).toBe('copias.nube_sin_programa');
    secretos.set('nube', codificarSeccion({ type: 'box', token: '{}' }));
    for (const [error, cod, esperado] of [
      ['oauth2: "invalid_grant"', 1, 'copias.nube_sesion'],
      [
        "googleapi: Error 403: The user's Drive storage quota has been exceeded",
        1,
        'copias.nube_sin_espacio',
      ],
      ['dial tcp: lookup www.box.com: no such host', 1, 'copias.nube_red'],
      ['algo raro', 1, 'copias.nube_fallo'],
    ] as const) {
      const s = conNube(rcloneFalso({ fallo: { error, codigo: cod } }).ej);
      expect(await codigo(s.probar())).toBe(esperado);
    }
  });

  it('nombres de carpeta y sección acotados', () => {
    for (const malo of ['', '..', '../fuera', 'a/b', 'a\\b', 'x:y', '.oculta', 'a'.repeat(101)]) {
      expect(() => validarCarpetaNube(malo)).toThrow();
    }
    expect(validarCarpetaNube('  WolfCore Dev copias (2026) ')).toBe('WolfCore Dev copias (2026)');
    expect(leerSeccionIni('[otra]\ntype = drive\n[wolf]\ntype = s3\n')).toBeNull();
    expect(leerSeccionIni('[wolf]\ntype = drive\ntoken = t\nclient_secret = x\n')).toEqual({
      type: 'drive',
      token: 't',
    });
    expect(decodificarSeccion('no válido')).toBeNull();
  });
});

describe('programador', () => {
  const p = (frecuencia: ConfigCopias['frecuencia'], hora = '13:00', dia = 1) => ({
    frecuencia,
    hora,
    dia,
  });

  it('franjas diaria y semanal', () => {
    const lunes10 = new Date(2026, 10, 30, 10, 0); // lunes 30-nov-2026
    expect(ultimaFranja(p('manual'), lunes10)).toBeNull();
    expect(ultimaFranja(p('diaria'), lunes10)).toEqual(new Date(2026, 10, 29, 13, 0));
    expect(proximaFranja(p('diaria'), lunes10)).toEqual(new Date(2026, 10, 30, 13, 0));
    expect(ultimaFranja(p('semanal', '13:00', 1), lunes10)).toEqual(new Date(2026, 10, 23, 13, 0));
    expect(proximaFranja(p('semanal', '13:00', 1), lunes10)).toEqual(new Date(2026, 10, 30, 13, 0));
  });

  it('copia al abrir si la hora pasó con la app cerrada; no antes de programarla', () => {
    const ahoraP = new Date(2026, 10, 30, 15, 0);
    const programada = new Date(2026, 10, 20, 9, 0);
    expect(copiaPendiente(p('diaria'), new Date(2026, 10, 29, 13, 5), programada, ahoraP)).toBe(
      true,
    );
    expect(copiaPendiente(p('diaria'), new Date(2026, 10, 30, 13, 1), programada, ahoraP)).toBe(
      false,
    );
    // Programada a las 14:00 de hoy: la franja de las 13:00 de hoy no cuenta.
    expect(copiaPendiente(p('diaria'), null, new Date(2026, 10, 30, 14, 0), ahoraP)).toBe(false);
  });

  it('vuelta: hace la copia pendiente y vuelve a programarse con un temporizador unref', async () => {
    config.frecuencia = 'diaria';
    config.hora = '09:00';
    const s = new ServicioCopias(deps);
    await s.vuelta();
    expect(copiasEnNube()).toHaveLength(1);
    await s.vuelta();
    expect(copiasEnNube()).toHaveLength(1);
    s.detener();
  });

  it('los nombres: equipo y alcance obligatorios', () => {
    expect(() => nombreCopia(ahora, 'nombre-pc', 'completa', false)).toThrow();
    expect(
      nombreCopia(
        ahora,
        EQ,
        'base',
        true,
        new Set([`wolfcore-copia-20261201-100000-${EQ}-base.wolfcopia`]),
      ),
    ).toBe(`wolfcore-copia-20261201-100000-${EQ}-base-2.wolfcopia`);
  });
});
