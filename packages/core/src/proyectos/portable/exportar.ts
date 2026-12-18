import { randomBytes } from 'node:crypto';
import { createWriteStream } from 'node:fs';
import { mkdir, rename, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import yazl from 'yazl';
import { recopilarProyecto, type ArchivoRecopilado } from '../../copias/recopilar';
import { ErrorWolf } from '../../errores';
import { urlSinCredenciales } from '../../git/git';
import { enmascararSecretos } from '../../patronesSecretos';
import { cifrarConFrase, LlaveFrase, validarFrase } from '../../perfiles/cifrado';
import { sha256Archivo } from '../../perfiles/exportar';
import { sufijoDe } from '../../sitios/sufijos';
import { usaApache, type Sitio } from '../../tipos';
import { ejemploDeProyecto, leerArchivoEnv, NOMBRES_EJEMPLO_ENV } from './envPortable';
import {
  docrootDeTipo,
  EXTENSION_PROYECTO,
  FORMATO_PROYECTO,
  leerManifiestoProyecto,
  LIMITES_PROYECTO,
  PREFIJO_ARCHIVOS,
  VERSION_PROYECTO_PORTABLE,
  type EntradaFija,
  type LimitesProyecto,
  type ManifiestoProyecto,
} from './manifiesto';
import type {
  BaseDeProyecto,
  DepsExportarProyecto,
  OpcionesExportarProyecto,
  PedidoVistaExportar,
  ResultadoExportarProyecto,
  VistaExportarProyecto,
} from './tipos';

/**
 * Carpetas de caché, sesiones y registros que se regeneran solas: su contenido no viaja. Los
 * marcadores (`.gitignore`, `.gitkeep`, `index.html`) sí, para que la carpeta siga existiendo.
 */
const CARPETAS_REGENERABLES: readonly RegExp[] = [
  /^storage\/logs\//,
  /^storage\/framework\/(?:cache|sessions|views|testing)\//,
  /^storage\/debugbar\//,
  /^bootstrap\/cache\//,
  /^var\/(?:cache|log|logs|sessions)\//,
  /^writable\/(?:cache|logs|session|debugbar)\//,
  /^application\/(?:cache|logs)\//,
  /^wp-content\/(?:cache|upgrade)\//,
  /(?:^|\/)\.(?:cache|sass-cache|parcel-cache|turbo|nuxt|svelte-kit|angular|pytest_cache|mypy_cache|ruff_cache|phpunit\.cache|gradle)\//,
  /(?:^|\/)\.next\/cache\//,
  /(?:^|\/)(?:tmp|temp)\/cache\//,
];
const MARCADORES = new Set(['.gitignore', '.gitkeep', '.keep', 'index.html', '.htaccess']);
const ARCHIVOS_REGENERABLES =
  /(?:^|\/)(?:\.phpunit\.result\.cache|\.eslintcache|\.ds_store|thumbs\.db|npm-debug\.log|yarn-error\.log)$/;

/** ¿Es una caché o un registro que no viaja? (`rel` con `/`). */
export function esRegenerable(rel: string): boolean {
  const r = rel.toLowerCase();
  // Dentro de `.git` nada es caché del proyecto: se decide entero aparte.
  if (r === '.git' || r.startsWith('.git/')) return false;
  if (ARCHIVOS_REGENERABLES.test(r)) return true;
  if (!CARPETAS_REGENERABLES.some((p) => p.test(r))) return false;
  return !MARCADORES.has(r.slice(r.lastIndexOf('/') + 1));
}

const sinProyecto = (): ErrorWolf =>
  new ErrorWolf('proyectos.no_existe', 'El proyecto ya no existe.');

interface Recogido {
  archivos: ArchivoRecopilado[];
  bytes: number;
  excluidos: number;
}

/** Los archivos que viajan: sin dependencias, secretos, cachés ni registros. */
async function recoger(
  carpeta: string,
  o: { git: boolean; evitar: string[]; temporal?: string },
  limites: LimitesProyecto,
): Promise<Recogido> {
  let r;
  try {
    r = await recopilarProyecto(carpeta, {
      git: o.git,
      evitar: o.evitar,
      // Los topes propios se aplican después de quitar las cachés.
      maxArchivos: Number.MAX_SAFE_INTEGER,
      maxBytes: Number.MAX_SAFE_INTEGER,
      ...(o.temporal ? { temporal: o.temporal } : {}),
    });
  } catch (e) {
    if (e instanceof ErrorWolf && e.codigo === 'copias.proyecto_sin_carpeta') {
      throw new ErrorWolf('portable.sin_carpeta', 'La carpeta del proyecto no existe.');
    }
    throw e;
  }
  const archivos = r.archivos.filter((a) => !esRegenerable(a.rel));
  const bytes = archivos.reduce((n, a) => n + a.bytes, 0);
  if (archivos.some((a) => a.bytes > limites.maxBytesArchivo) || bytes > limites.maxBytes) {
    throw new ErrorWolf(
      'portable.demasiado_grande',
      'El proyecto es demasiado grande para exportarlo.',
      { maximo: `${Math.floor(limites.maxBytes / (1024 * 1024 * 1024))} GB` },
    );
  }
  // El manifiesto y las entradas fijas también cuentan.
  if (archivos.length > limites.maxEntradas - 16) {
    throw new ErrorWolf(
      'portable.demasiados_archivos',
      'El proyecto tiene demasiados archivos para exportarlo.',
      { maximo: limites.maxEntradas },
    );
  }
  return { archivos, bytes, excluidos: r.excluidos + (r.archivos.length - archivos.length) };
}

interface Reunido {
  sitio: Sitio;
  proyecto: ManifiestoProyecto['proyecto'];
  base: BaseDeProyecto | null;
  git: ManifiestoProyecto['git'];
}

const RAMA_GIT = /^[A-Za-z0-9._/-]{1,200}$/;

/** Lo que siempre viaja: datos del sitio (lista blanca), su PHP, su base y su remoto. */
async function reunir(d: DepsExportarProyecto, sitioId: string): Promise<Reunido> {
  const sitio = await d.sitio(sitioId);
  if (!sitio) throw sinProyecto();
  const det = await d.detectar(sitio.carpeta).catch(() => null);
  const php = sitio.php ? await d.php(sitio.php).catch(() => null) : null;
  const base = await d.base(sitio).catch(() => null);
  const repo = await d.git(sitio.carpeta).catch(() => null);
  // El remoto nunca lleva usuario ni token; algo con forma de secreto no viaja.
  let remoto = repo?.remoto ? urlSinCredenciales(repo.remoto) : null;
  if (remoto !== null && (enmascararSecretos(remoto) !== remoto || remoto.length > 500)) {
    remoto = null;
  }
  const rama = repo?.rama && RAMA_GIT.test(repo.rama) ? repo.rama : null;
  const proyecto: ManifiestoProyecto['proyecto'] = {
    nombre: (sitio.nombre || sitio.dominio).slice(0, 120),
    dominio: sitio.dominio,
    extension: sufijoDe(sitio.dominio),
    tipo: sitio.tipo,
    framework: det?.framework ?? null,
    php: sitio.php && /^[0-9]{1,2}\.[0-9]{1,2}$/.test(sitio.php) ? sitio.php : null,
    phpVersion: php?.version ?? null,
    extensionesPhp: (php?.extensiones ?? [])
      .filter((e) => /^[a-z0-9_]{1,40}$/i.test(e))
      .slice(0, 200)
      .sort(),
    node: (sitio.runtimes.node ?? det?.node ?? null)?.slice(0, 40) ?? null,
    servidorWeb: usaApache(sitio) ? 'apache' : 'nginx',
    docroot: sitio.raizWeb ?? docrootDeTipo(sitio.tipo),
    https: sitio.https,
    redirigirHttps: sitio.redirigirHttps,
    subdominios:
      sitio.subdominios && (sitio.subdominios.comodin || sitio.subdominios.lista.length > 0)
        ? { comodin: sitio.subdominios.comodin, lista: [...sitio.subdominios.lista] }
        : null,
    xdebug: sitio.xdebug
      ? {
          activo: sitio.xdebug.activo,
          modo: [...sitio.xdebug.modo],
          puerto: sitio.xdebug.puerto,
          inicio: sitio.xdebug.inicio,
        }
      : null,
    // Un valor con forma de secreto (una ruta con token, una clave) no viaja.
    phpIni: Object.fromEntries(
      Object.entries(sitio.phpIni ?? {})
        .filter(([k, v]) => k.length <= 80 && v.length <= 200 && enmascararSecretos(v) === v)
        .slice(0, 60),
    ),
    urlBaseVar: sitio.urlBaseVar ?? null,
    // Los comandos de los procesos no viajan; el puerto en el que escucha el proyecto, sí.
    puertoProxy:
      sitio.puertoProxy ??
      sitio.procesos.find((x) => x.proxy && x.puerto !== null)?.puerto ??
      sitio.procesos.find((x) => x.puerto !== null)?.puerto ??
      null,
    tieneComposer: det?.tieneComposer ?? false,
    tienePackageJson: det?.tienePackageJson ?? false,
  };
  return { sitio, proyecto, base, git: remoto ? { remoto, rama } : null };
}

const BYTES_MANIFIESTO = 2048;

/**
 * Vista previa de la exportación: qué entra con esas casillas y cuánto pesaría (sin comprimir).
 * Solo lee; no escribe ni vuelca nada.
 */
/** Cuántas plantillas del `.env` se nombran en la vista previa. */
const MAX_PLANTILLAS_ENV = 5;

export async function vistaExportarProyecto(
  d: DepsExportarProyecto,
  p: PedidoVistaExportar,
): Promise<VistaExportarProyecto> {
  const limites = d.limites ?? LIMITES_PROYECTO;
  const r = await reunir(d, p.sitioId);
  const conRepo = r.git === null;
  const recogido = await recoger(r.sitio.carpeta, { git: conRepo, evitar: [] }, limites);
  const repositorio = conRepo && recogido.archivos.some((a) => a.rel.startsWith('.git/'));
  const env = await leerArchivoEnv(path.join(r.sitio.carpeta, '.env'));
  const ejemplo = await ejemploDeProyecto(r.sitio.carpeta);
  const baseDisponible = r.base !== null && r.base.instancia !== null;
  let bytes = BYTES_MANIFIESTO;
  if (p.archivos) bytes += recogido.bytes;
  if (p.base && baseDisponible) bytes += r.base?.tamanoBytes ?? 0;
  if (p.env && env) bytes += Math.ceil(env.length * 1.4) + 512;
  else if (ejemplo) bytes += Buffer.byteLength(ejemplo.texto);
  return {
    proyecto: r.proyecto,
    base: r.base
      ? {
          motor: r.base.motor,
          version: r.base.version,
          nombre: r.base.nombre,
          disponible: baseDisponible,
          tamanoBytes: r.base.tamanoBytes,
        }
      : null,
    git: r.git,
    archivos: {
      total: recogido.archivos.length,
      bytes: recogido.bytes,
      excluidos: recogido.excluidos,
      repositorio,
      plantillasEnv: recogido.archivos
        .map((a) => a.rel)
        .filter((rel) => NOMBRES_EJEMPLO_ENV.includes(rel.slice(rel.lastIndexOf('/') + 1)))
        .filter((rel) => !rel.startsWith('.git/'))
        .slice(0, MAX_PLANTILLAS_ENV),
    },
    env: { existe: env !== null, ejemplo: ejemplo?.origen ?? 'ninguno' },
    bytesEstimados: bytes,
  };
}

/** Nombre de archivo sugerido: `<dominio>.wolfcore`. */
export function nombreExportacion(dominio: string): string {
  const limpio = dominio.toLowerCase().replace(/[^a-z0-9.-]+/g, '-');
  return `${limpio || 'proyecto'}${EXTENSION_PROYECTO}`;
}

/**
 * Exporta UN proyecto a un `.wolfcore`. Siempre lleva el manifiesto (sitio, PHP, servidor web,
 * motor de la base); con sus casillas, los archivos, el volcado de la base y el `.env` (este solo
 * cifrado con la contraseña del usuario: AES-256-GCM con clave de scrypt). Se escribe en un
 * temporal junto al destino y se renombra al final: o queda entero o no queda.
 */
export async function exportarProyecto(
  d: DepsExportarProyecto,
  o: OpcionesExportarProyecto,
): Promise<ResultadoExportarProyecto> {
  const limites = d.limites ?? LIMITES_PROYECTO;
  if (
    typeof o?.destino !== 'string' ||
    !path.isAbsolute(o.destino) ||
    !o.destino.toLowerCase().endsWith(EXTENSION_PROYECTO)
  ) {
    throw new ErrorWolf(
      'portable.destino_invalido',
      `Elija dónde guardar el proyecto (un archivo ${EXTENSION_PROYECTO}).`,
    );
  }
  // El .env solo viaja cifrado: sin contraseña no se empieza.
  if (o.env && (o.clave === null || o.clave === undefined || o.clave === '')) {
    throw new ErrorWolf(
      'portable.clave_requerida',
      'Para incluir el .env hace falta una contraseña: viaja cifrado.',
    );
  }
  const clave = o.clave ? validarFrase(o.clave) : null;
  const r = await reunir(d, o.sitioId);
  const avisos: ResultadoExportarProyecto['avisos'] = [];
  const tmp = d.tmp();
  await mkdir(tmp, { recursive: true });
  const stage = path.join(tmp, `proyecto-${randomBytes(6).toString('hex')}`);
  await mkdir(stage);
  const parcial = `${o.destino}.${randomBytes(4).toString('hex')}.parcial`;
  const llave = clave ? new LlaveFrase(clave) : null;
  const fijas = new Map<EntradaFija, string>();
  const huellas: Record<string, string> = {};
  const ponerFija = async (nombre: EntradaFija, origen: string): Promise<void> => {
    fijas.set(nombre, origen);
    huellas[nombre] = await sha256Archivo(origen);
  };
  try {
    // Archivos del proyecto. `.git` solo viaja si no hay remoto del que volver a clonar.
    let recogido: Recogido = { archivos: [], bytes: 0, excluidos: 0 };
    let repositorio = false;
    if (o.archivos) {
      d.progreso?.({ fase: 'archivos' });
      recogido = await recoger(
        r.sitio.carpeta,
        {
          git: r.git === null,
          // Si el destino cae dentro del proyecto, no se mete a sí mismo.
          evitar: [o.destino, parcial],
          temporal: path.join(stage, 'git'),
        },
        limites,
      );
      repositorio = r.git === null && recogido.archivos.some((a) => a.rel.startsWith('.git/'));
    }

    // Volcado de la base relacionada (opcional): cifrado si hay contraseña.
    let conBase = false;
    if (o.base) {
      if (!r.base || r.base.instancia === null) {
        avisos.push({ codigo: 'base_no_incluida' });
      } else {
        d.progreso?.({ fase: 'base' });
        const carpeta = path.join(stage, 'volcado');
        try {
          const v = await d.volcarBase(r.base.instancia, r.base.nombre, carpeta);
          const pg = r.base.motor === 'postgresql';
          const partes: [EntradaFija, string][] =
            'volcado' in v && pg
              ? [['base/volcado.dump', v.volcado]]
              : 'esquema' in v && !pg
                ? [
                    ['base/esquema.sql', v.esquema],
                    ['base/datos.sql', v.datos],
                  ]
                : [];
          if (partes.length === 0) throw new Error('formato de volcado inesperado');
          for (const [nombre, origen] of partes) {
            if ((await stat(origen)).size > limites.maxBytesBase) {
              throw new ErrorWolf('portable.demasiado_grande', 'La base es demasiado grande.', {
                maximo: `${Math.floor(limites.maxBytesBase / (1024 * 1024 * 1024))} GB`,
              });
            }
            if (llave) {
              const cifrado = path.join(stage, `${path.basename(nombre)}.cifrado`);
              await llave.cifrarArchivo(origen, cifrado);
              await ponerFija(`${nombre}.cifrado` as EntradaFija, cifrado);
            } else {
              await ponerFija(nombre, origen);
            }
          }
          conBase = true;
        } catch (e) {
          if (e instanceof ErrorWolf && e.codigo === 'portable.demasiado_grande') throw e;
          for (const k of [...fijas.keys()]) {
            if (k.startsWith('base/')) {
              fijas.delete(k);
              delete huellas[k];
            }
          }
          avisos.push({
            codigo: 'base_fallo',
            detalle: enmascararSecretos(e instanceof Error ? e.message : String(e)).slice(0, 200),
          });
        }
      }
    }

    // .env: el real solo cifrado; si no, la plantilla (o las claves sin valores).
    let env: ManifiestoProyecto['incluye']['env'] = 'ninguno';
    if (o.env && clave) {
      const datos = await leerArchivoEnv(path.join(r.sitio.carpeta, '.env'));
      if (datos) {
        const cifrado = await cifrarConFrase(datos, clave);
        datos.fill(0);
        const ruta = path.join(stage, 'env.cifrado');
        await writeFile(ruta, cifrado, { flag: 'wx' });
        await ponerFija('env/env.cifrado', ruta);
        env = 'cifrado';
      } else {
        avisos.push({ codigo: 'env_no_incluido' });
      }
    }
    if (env === 'ninguno') {
      const ejemplo = await ejemploDeProyecto(r.sitio.carpeta);
      if (ejemplo) {
        const ruta = path.join(stage, 'ejemplo.env');
        await writeFile(ruta, ejemplo.texto, { flag: 'wx' });
        await ponerFija('env/ejemplo.env', ruta);
        env = 'ejemplo';
      }
    }

    const manifiesto: ManifiestoProyecto = leerManifiestoProyecto({
      formato: FORMATO_PROYECTO,
      version: VERSION_PROYECTO_PORTABLE,
      creado: (d.reloj?.() ?? new Date()).toISOString(),
      origen: { app: d.versionApp().slice(0, 40), sistema: d.sistema.slice(0, 20) },
      proyecto: r.proyecto,
      base: r.base ? { motor: r.base.motor, version: r.base.version, nombre: r.base.nombre } : null,
      git: r.git,
      incluye: {
        archivos: o.archivos,
        repositorio,
        base: conBase,
        baseCifrada: conBase && llave !== null,
        env,
      },
      archivos: { total: recogido.archivos.length, bytes: recogido.bytes },
      huellas,
    });

    d.progreso?.({ fase: 'empaquetar' });
    const zip = new yazl.ZipFile();
    zip.addBuffer(Buffer.from(JSON.stringify(manifiesto, null, 2), 'utf8'), 'manifiesto.json');
    for (const [nombre, origen] of [...fijas].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
      // Lo cifrado no se comprime: solo gastaría tiempo.
      zip.addFile(origen, nombre, { compress: !nombre.endsWith('.cifrado') });
    }
    for (const a of recogido.archivos) zip.addFile(a.abs, `${PREFIJO_ARCHIVOS}${a.rel}`);
    zip.end();
    await mkdir(path.dirname(o.destino), { recursive: true });
    try {
      await pipeline(zip.outputStream, createWriteStream(parcial));
      await rename(parcial, o.destino);
    } catch (e) {
      await rm(parcial, { force: true }).catch(() => undefined);
      throw e;
    }
    return {
      archivo: o.destino,
      bytes: (await stat(o.destino)).size,
      incluye: manifiesto.incluye,
      archivos: manifiesto.archivos.total,
      avisos,
    };
  } finally {
    llave?.olvidar();
    await rm(stage, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 }).catch(
      () => undefined,
    );
  }
}
