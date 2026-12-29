import { createHash, randomBytes, type Hash } from 'node:crypto';
import { createReadStream, existsSync } from 'node:fs';
import {
  copyFile,
  mkdir,
  open,
  lstat,
  readdir,
  readFile,
  readlink,
  rename,
  rm,
  stat,
  writeFile,
  type FileHandle,
} from 'node:fs/promises';
import path from 'node:path';
import { extraerZip } from './zip';
import { extraer7z } from './extraer7z';
import { extraerDmg } from './extraerDmg';
import type { Eventos, EventosNucleo } from '../eventos';
import type { Rutas } from '../rutas';
import type { ProgresoInstalacion } from '../tipos';
import { ErrorWolf } from '../errores';
import { ejecutorPorDefecto, rutaMsiexecSistema, rutaTarSistema } from '../plataforma/win';
import { idCatalogoActual, sistemaBinarios } from '../plataforma/sistema';
import { renombrarConReintentos } from '../https/confianza';
import { catalogo, ejecutableDe, huellaDeEntrada, type VersionDisponible } from './catalogo';
import {
  crearEnlaces,
  ENLACES_UNIX,
  hacerEjecutable,
  instalarConda,
  MICROMAMBA,
  urlMicromamba,
  VERSION_MICROMAMBA,
} from './conda';
import { CerrojosServicio } from './cerrojo';
import { claveValida, RAMA_VALIDA, rutaRelativaSegura, urlOficial } from './comun';
import { espejoSeguro, type ResolverHost } from './espejo';
import { extraerMsi, localizarRaiz, type EjecutarMsiexec } from './extraerMsi';
import {
  fuenteFirmaDe,
  huellaDe,
  huellaFuerte,
  type AlgoritmoHuella,
  type FuenteFirma,
  type Huella,
} from './huellas';
import { sumaDe } from './fuentes/tipos';
import {
  claveMinisignDe,
  hashMinisign,
  leerMinisig,
  MAX_MINISIG_BYTES,
  verificarMinisign,
  type FirmaMinisign,
} from './minisign';
import { anillo as anilloFijado } from './pgp/anillos';
import { cotaFirma, VIGENCIA_FIJADA, type VigenciaAnillo } from './pgp/cotas';
import type { ClavePublica } from './pgp/paquetes';
import {
  esResultado,
  iniciarVerificacion,
  verificarFirmaSeparada,
  type FalloFirma,
} from './pgp/verificar';
import { leerAcotadoBytes, pedirConSaltos } from './red';
import { InstaladorRust } from '../runtimes/rust';
import type { Ejecutor, PlataformaCompleta } from '../plataforma/tipos';

/** Intentos al mover la carpeta extraída a `bin/` (≈ 30 s con la espera creciente). */
const INTENTOS_RENOMBRAR = 150;

export interface OpcionesInstalador {
  /** Corta la descarga si no llegan bytes durante este tiempo. Por defecto 60000. */
  tiempoSinDatosMs?: number;
  /** Esperas entre reintentos de descarga (ms); su largo es el número de reintentos. */
  esperasReintentoMs?: number[];
  /** Inyectable para pruebas. */
  renombrar?: (de: string, a: string) => Promise<void>;
  /** Ejecuta rustup (Rust se instala con él, no con un zip). Por defecto, el de Windows. */
  exec?: Ejecutor;
  /** Para limpiar la entrada de desinstalación que deja rustup-init (solo Rust). */
  plataforma?: Pick<PlataformaCompleta, 'limpiarEntradaRustup'>;
  /** Aviso al usuario (código de `avisos.*`) por algo que el instalador no tocó. */
  alAvisar?: (codigo: 'avisos.rustup_entrada_ajena') => void;
  /** Anillos PGP (solo pruebas). Por defecto, los fijados en la app (`catalogo/claves`). */
  anillos?: (fuente: FuenteFirma) => readonly ClavePublica[];
  /** Reloj para el vencimiento de firmas y claves (solo pruebas). */
  ahora?: () => Date;
  /** FECHA_ANILLO y versiones conocidas (solo pruebas). Por defecto, `claves/vigencia.json`. */
  vigencia?: VigenciaAnillo;
  /** Clave minisign de un servicio (solo pruebas). Por defecto, la fijada (Zig). */
  claveMinisign?: (servicio: string) => string | null;
  /** Solo pruebas: criterio de «ruta absoluta» de la extracción del .msi. */
  esAbsolutaMsi?: (r: string) => boolean;
  /** Resolución de nombres de los saltos a espejos (solo pruebas). */
  resolverHost?: ResolverHost;
  /** `msiexec.exe` con el que se extraen los `.msi` (solo pruebas). Por defecto, el de System32. */
  rutaMsiexec?: string;
  /** Quién ejecuta `msiexec` (solo pruebas: un doble que no toca el sistema). */
  ejecutarMsiexec?: EjecutarMsiexec;
  /** tar.exe con el que se extraen los `.7z` (solo pruebas). Por defecto, el de System32. */
  rutaTar?: string;
  /** Cerrojo por servicio compartido con los servicios de datos y la limpieza de versiones. */
  cerrojos?: CerrojosServicio;
}

/** Tamaño máximo de una firma separada (una real pesa menos de 1 KB). */
const MAX_FIRMA_BYTES = 64 * 1024;
/** Tamaño máximo de `SHASUMS256.txt` (el de Node pesa unos 4 KB). */
const MAX_SUMAS_BYTES = 512 * 1024;
/** Plazo para bajar una firma o una lista de sumas. */
const PLAZO_FIRMA_MS = 30_000;
/** Respuestas de "no existe": la fuente no publicó la firma. */
const NO_PUBLICADO = new Set([403, 404, 410]);

const MENSAJE_FIRMA: Record<FalloFirma['codigo'], string> = {
  'catalogo.firma_invalida': 'La firma PGP de la descarga no es válida',
  'catalogo.firma_no_soportada': 'La firma PGP de la descarga usa un formato no soportado',
  'catalogo.clave_desconocida': 'La firma PGP es de una clave que no está en el anillo fijado',
  'catalogo.firma_vencida': 'La firma PGP o su clave están vencidas',
  'catalogo.reloj_atrasado': 'La firma PGP tiene fecha futura: revise la fecha y hora del equipo',
};

/** Error con código de una firma que no pasó (con servicio y versión para el texto). */
function errorFirma(v: VersionDisponible, r: FalloFirma): ErrorWolf {
  return new ErrorWolf(
    r.codigo,
    `${MENSAJE_FIRMA[r.codigo]} (${v.servicio} ${v.version}): ${r.detalle.slice(0, 160)}`,
    { servicio: v.servicio, version: v.version },
  );
}

function errorMinisign(v: VersionDisponible, detalle: string): ErrorWolf {
  return new ErrorWolf(
    'catalogo.firma_invalida',
    `La firma minisign no es válida (${v.servicio} ${v.version}): ${detalle.slice(0, 160)}`,
    { servicio: v.servicio, version: v.version },
  );
}

export interface OpcionesInstalar {
  /**
   * El usuario confirmó en un diálogo instalar sin huella fuerte (sin huella o solo MD5). Nunca
   * lo pasa un camino automático.
   */
  confirmarSinHuella?: true;
  /**
   * La instalación forma parte de una operación que ya tomó su propia instantánea del entorno
   * (importar un perfil): no toma otra. Solo afecta a esta llamada.
   */
  sinInstantaneaEntorno?: true;
  /** Cancela la instalación (Rust corta rustup; un `.msi`, la extracción con msiexec). */
  senal?: AbortSignal;
  /**
   * Solo PHP: instala el parche en esta carpeta (dentro de `bin/php-parches/<rama>`) en vez de en
   * `bin/php/<rama>`. No mira ni reemplaza la rama instalada y no toma instantánea del entorno:
   * los sitios siguen con la versión actual hasta que se cambie a este parche (ver
   * `ActualizadorPhp`).
   */
  carpetaApartada?: string;
  /**
   * Reparar: descarga y verifica otra vez aunque ya figure instalado (sin esto, instalar algo
   * instalado termina enseguida sin tocar nada).
   */
  reinstalar?: true;
  /**
   * Con `reinstalar`: cambia solo esta subcarpeta de la instalación (ruta relativa con `/`) y deja
   * el resto intacto. Sirve para reparar pgAdmin sin apagar PostgreSQL.
   */
  soloCarpeta?: string;
}

const MARCA = '.pel-version';
/**
 * SHA-256 del ejecutable ya extraído (junto a `.pel-version`): quien lo lanza lo comprueba antes
 * (`integridadEjecutable`) y no usa un binario cambiado después de instalarlo. Solo en los
 * programas que la aplicación lanza ella misma como túnel.
 */
const MARCA_EXE = '.pel-exe-sha256';
const CON_HUELLA_DE_EXE: ReadonlySet<string> = new Set([
  'ngrok',
  'cloudflared',
  'realesrgan',
  // Copias en la nube: se comprueba antes de cada subida o descarga.
  'rclone',
  'ohmyposh',
  // Temas de Oh My Posh (G2t): el perfil los carga, así que se comprueban antes de escribirlo.
  'ohmyposhtemas',
  // LibreOffice (G1d): se comprueba `program/soffice.exe` antes de lanzarlo.
  'libreoffice',
  // Imagen a texto, texto a voz y voz a texto (G2d): el archivo que se carga o se lanza.
  'ocrdatos',
  'whispercpp',
  'whispermodelos',
  'sherpatts',
  'vocessherpa',
]);
/**
 * Paquetes con más archivos que el ejecutable (DLL, modelos) que también se lanzan o se cargan:
 * se guarda el SHA-256 de TODA la carpeta y se verifica antes de usarlos. Un archivo extra (una
 * DLL plantada junto al ejecutable) o uno cambiado o ausente cuenta como alterado.
 */
const CON_MANIFIESTO: ReadonlySet<string> = new Set([
  'realesrgan',
  'ohmyposhtemas',
  // Programas de voz (G2d): traen DLL que se cargan junto al ejecutable.
  'whispercpp',
  'sherpatts',
  // Cada voz trae su `espeak-ng-data` y sus `tokens.txt`: se cargan, así que se vigilan todos.
  'vocessherpa',
]);
/**
 * Paquetes cuya carpeta con el ejecutable no se conoce de antemano (el zip de whisper.cpp lo trae
 * dentro de `Release/`): tras extraer se busca `ejecutable` (hasta 6 niveles) y se guarda solo esa
 * carpeta, la misma búsqueda que hace el MSI de LibreOffice.
 */
const CON_RAIZ_BUSCADA: ReadonlySet<string> = new Set(['whispercpp', 'sherpatts', 'vocessherpa']);
const MARCA_MANIFIESTO = '.pel-manifiesto.json';
const MARCAS = new Set([MARCA, MARCA_EXE, MARCA_MANIFIESTO]);

/**
 * Firma barata de una carpeta: ruta relativa, tamaño y fecha de modificación de TODOS sus archivos
 * (marcas incluidas). Si cualquiera cambia, la firma cambia. null si no se puede leer.
 */
async function firmaDeCarpeta(raiz: string): Promise<string | null> {
  const entradas = await readdir(raiz, { recursive: true, withFileTypes: true }).catch(() => null);
  if (!entradas) return null;
  const filas: string[] = [];
  for (const e of entradas) {
    if (e.isDirectory()) continue;
    const ruta = path.join(e.parentPath, e.name);
    const st = await lstat(ruta).catch(() => null);
    if (!st) return null;
    filas.push(`${path.relative(raiz, ruta)}|${st.size}|${Math.floor(st.mtimeMs)}`);
  }
  return filas.sort().join('\n');
}

/** Ruta relativa (con `/`) → SHA-256 de cada archivo de la carpeta, sin las marcas de instalación. */
async function manifiestoDeCarpeta(raiz: string): Promise<Record<string, string> | null> {
  const res: Record<string, string> = {};
  const entradas = await readdir(raiz, { recursive: true, withFileTypes: true }).catch(() => null);
  if (!entradas) return null;
  for (const e of entradas) {
    const ruta = path.join(e.parentPath, e.name);
    const rel = path.relative(raiz, ruta).split(path.sep).join('/');
    if (e.isDirectory()) continue;
    // Enlaces y otros tipos no son archivos del paquete: no se aceptan.
    if (e.isSymbolicLink() && sistemaBinarios() !== 'win32') {
      // Linux y macOS: se anota a dónde apunta; cambiarlo cuenta como alterado.
      res[rel] = `enlace:${await readlink(ruta).catch(() => '')}`;
      continue;
    }
    if (!e.isFile()) return null;
    if (MARCAS.has(rel)) continue;
    res[rel] = await sha256DeArchivo(ruta);
  }
  return res;
}

/** Estado del ejecutable instalado frente a la huella que se guardó al instalarlo. */
export type IntegridadEjecutable = 'ok' | 'alterado' | 'ausente';

const sha256DeArchivo = async (ruta: string): Promise<string> => {
  const hash = createHash('sha256');
  for await (const trozo of createReadStream(ruta)) hash.update(trozo as Buffer);
  return hash.digest('hex');
};

const huellaDeArchivo = async (ruta: string, algoritmo: string): Promise<string> => {
  const hash = createHash(algoritmo);
  for await (const trozo of createReadStream(ruta)) hash.update(trozo as Buffer);
  return hash.digest('hex');
};

/** Rechaza versiones que no vienen del catálogo oficial o que escaparían de bin/<servicio>. */
export function validarVersion(v: VersionDisponible, clave: string): void {
  if (ejecutableDe(v.servicio) === undefined) {
    throw new Error(`Servicio no instalable: ${String(v.servicio)}`);
  }
  if (v.ejecutable !== undefined && !rutaRelativaSegura(v.ejecutable)) {
    throw new Error(`Ejecutable no válido: ${String(v.ejecutable)}`);
  }
  if (v.subcarpeta !== undefined && !rutaRelativaSegura(v.subcarpeta)) {
    throw new Error(`Subcarpeta no válida: ${String(v.subcarpeta)}`);
  }
  if (typeof v.url !== 'string' || !urlOficial(v.url)) {
    throw new Error('La descarga debe ser https y de un sitio oficial');
  }
  if (!claveValida(clave)) {
    throw new Error(`Versión no válida: ${String(clave)}`);
  }
}
const MSG_HASH = 'La descarga no coincide con la huella publicada';

/**
 * Huella con la que se verifica la descarga: la publicada; si no es fuerte y la lista fija tiene
 * esa misma versión con la misma URL, su SHA-256.
 */
function huellaParaInstalar(v: VersionDisponible): Huella | null {
  const propia = huellaDe(v);
  if (huellaFuerte(propia)) return propia;
  const tabla = catalogo as unknown as Record<
    string,
    { version: string; url: string; sha256?: string; sha512?: string }[] | undefined
  >;
  const fija = (Object.hasOwn(tabla, v.servicio) ? tabla[v.servicio] : undefined)?.find(
    (e) => e.version === v.version && e.url === v.url,
  );
  return fija ? huellaDeEntrada(fija) : propia;
}

export class Instalador {
  /** Cerrojo por servicio: mover una versión a `bin/` y desinstalar no se cruzan con la limpieza. */
  readonly cerrojos: CerrojosServicio;

  constructor(
    private readonly rutas: Rutas,
    private readonly eventos: Eventos<EventosNucleo>,
    private readonly f: typeof fetch = fetch,
    private readonly opciones: OpcionesInstalador = {},
  ) {
    this.cerrojos = opciones.cerrojos ?? new CerrojosServicio();
  }

  /** Carpeta de instalación: PHP usa la rama, el resto la versión completa. */
  private clave(v: Pick<VersionDisponible, 'servicio' | 'version' | 'rama'>): string {
    return v.servicio === 'php' ? (v.rama ?? v.version) : v.version;
  }

  private instaladorRust: InstaladorRust | null = null;

  /** Rust no es un zip: lo instala rustup dentro de la carpeta de datos (ver `InstaladorRust`). */
  private get rust(): InstaladorRust {
    this.instaladorRust ??= new InstaladorRust(
      this.rutas,
      this.eventos,
      this.opciones.exec ?? ejecutorPorDefecto,
      {
        f: this.f,
        ...(this.opciones.plataforma ? { plataforma: this.opciones.plataforma } : {}),
        ...(this.opciones.alAvisar ? { alAvisar: this.opciones.alAvisar } : {}),
      },
    );
    return this.instaladorRust;
  }

  async instalado(servicio: string, version: string): Promise<boolean> {
    if (servicio === 'rust') return (await this.rust.instalados()).includes(version);
    const exe = ejecutableDe(servicio, version);
    if (!exe) return false;
    return existsSync(path.join(this.rutas.bin(servicio, version), exe));
  }

  /**
   * ¿El ejecutable instalado sigue siendo el que se verificó? `ausente` si falta el archivo;
   * `alterado` si su SHA-256 ya no es el de la marca; `ok` si coincide. Una instalación hecha
   * antes de que existiera la marca no se puede comprobar y se da por buena.
   */
  async integridadEjecutable(
    servicio: string,
    version: string,
    o: { sinCache?: boolean } = {},
  ): Promise<IntegridadEjecutable> {
    const exe = ejecutableDe(servicio, version);
    if (!exe || !claveValida(version)) return 'ausente';
    const carpeta = this.rutas.bin(servicio, version);
    const ruta = path.join(carpeta, exe);
    if (!existsSync(ruta)) return 'ausente';
    if (!CON_HUELLA_DE_EXE.has(servicio)) return 'ok';
    // Rehashear decenas de MB en cada consulta es caro: el resultado se recuerda durante la sesión
    // mientras el tamaño y la fecha de todos los archivos sigan igual.
    const firma = await firmaDeCarpeta(carpeta);
    const previo = this.cacheIntegridad.get(carpeta);
    // `sinCache`: antes de escribir algo que lo ejecutará (el perfil), se rehashea siempre.
    if (o.sinCache !== true && firma !== null && previo?.firma === firma) return previo.resultado;
    const resultado = await this.comprobarIntegridad(servicio, carpeta, ruta);
    if (firma !== null) this.cacheIntegridad.set(carpeta, { firma, resultado });
    else this.cacheIntegridad.delete(carpeta);
    return resultado;
  }

  private readonly cacheIntegridad = new Map<
    string,
    { firma: string; resultado: IntegridadEjecutable }
  >();

  private async comprobarIntegridad(
    servicio: string,
    carpeta: string,
    ruta: string,
  ): Promise<IntegridadEjecutable> {
    const esperada = (await readFile(path.join(carpeta, MARCA_EXE), 'utf8').catch(() => null))
      ?.trim()
      .toLowerCase();
    // Sin marca no se puede comprobar: en los paquetes con manifiesto eso es una carpeta tocada.
    if (!esperada) return CON_MANIFIESTO.has(servicio) ? 'alterado' : 'ok';
    const actual = await sha256DeArchivo(ruta).catch(() => null);
    if (actual !== esperada) return 'alterado';
    if (CON_MANIFIESTO.has(servicio)) {
      let guardado: Record<string, string>;
      try {
        const crudo: unknown = JSON.parse(
          await readFile(path.join(carpeta, MARCA_MANIFIESTO), 'utf8'),
        );
        // Debe ser un objeto plano de rutas a textos: null, arreglos y números son una carpeta tocada.
        if (
          crudo === null ||
          typeof crudo !== 'object' ||
          Array.isArray(crudo) ||
          Object.values(crudo).some((v) => typeof v !== 'string')
        ) {
          return 'alterado';
        }
        guardado = crudo as Record<string, string>;
      } catch {
        return 'alterado';
      }
      const real = await manifiestoDeCarpeta(carpeta);
      if (!real) return 'alterado';
      const a = Object.keys(guardado).sort();
      const b = Object.keys(real).sort();
      if (a.length !== b.length || a.some((k, i) => k !== b[i] || guardado[k] !== real[k])) {
        return 'alterado';
      }
    }
    return 'ok';
  }

  async instalados(servicio: string): Promise<string[]> {
    if (servicio === 'rust') return this.rust.instalados();
    const dir = path.dirname(this.rutas.bin(servicio, '_'));
    let nombres: string[];
    try {
      nombres = await readdir(dir);
    } catch {
      return [];
    }
    const res: string[] = [];
    for (const n of nombres) if (await this.instalado(servicio, n)) res.push(n);
    return res.sort();
  }

  /**
   * Versión instalada en `bin/<servicio>/<clave>`: la de la marca que deja la instalación (en PHP
   * la carpeta es la rama y la marca, el parche); sin marca, la clave.
   */
  async versionInstalada(servicio: string, clave: string): Promise<string> {
    if (!ejecutableDe(servicio) || !claveValida(clave)) return clave;
    const marca = await readFile(path.join(this.rutas.bin(servicio, clave), MARCA), 'utf8').catch(
      () => null,
    );
    const v = marca?.trim() ?? '';
    return claveValida(v) ? v : clave;
  }

  private enUso: ((servicio: string, version: string) => Promise<string | null>) | null = null;

  /**
   * Quién usa una versión de un servicio de datos (la instancia, o null). Lo conecta el núcleo
   * con `ServiciosDatos.versionEnUso`.
   */
  fijarVerificadorEnUso(fn: (servicio: string, version: string) => Promise<string | null>): void {
    this.enUso = fn;
  }

  private antesDeInstalar: ((servicio: string) => Promise<void>) | null = null;

  /**
   * Se llama antes de instalar una versión nueva (no si ya estaba instalada). El núcleo lo
   * conecta con `ServiciosDatos.prepararInstalacion`: un servicio de datos con su instancia
   * implícita la fija en config.json antes de que la versión nueva cambie cuál es "la activa".
   */
  fijarAntesDeInstalar(fn: (servicio: string) => Promise<void>): void {
    this.antesDeInstalar = fn;
  }

  private antesDeActualizar: ((servicio: 'php' | 'nginx') => Promise<void>) | null = null;

  /**
   * Se llama antes de **reemplazar** una versión de PHP o Nginx que ya está instalada (un parche
   * nuevo de la misma rama), con lo anterior todavía en su sitio y antes de descargar nada. El
   * núcleo lo conecta con la instantánea del entorno (D27): si lanza, no se reemplaza nada.
   */
  fijarAntesDeActualizar(fn: (servicio: 'php' | 'nginx') => Promise<void>): void {
    this.antesDeActualizar = fn;
  }

  /**
   * Quita solo los binarios de bin/<servicio>/<version>: nunca toca `data/`. Una versión que usa
   * alguna instancia se rechaza (`instalador.version_en_uso`).
   */
  async desinstalar(servicio: string, version: string): Promise<void> {
    if (!/^[\w.-]{1,64}$/.test(version) || version.includes('..')) {
      throw new ErrorWolf('catalogo.version_no_encontrada', `Versión no válida: ${version}`, {
        servicio,
        version,
      });
    }
    if (servicio === 'rust') {
      await this.rust.desinstalar(version);
      return;
    }
    await this.cerrojos.con(servicio, async () => {
      const instancia = this.enUso ? await this.enUso(servicio, version) : null;
      if (instancia) {
        throw new ErrorWolf(
          'instalador.version_en_uso',
          `No se puede desinstalar ${servicio} ${version}: la usa la instancia ${instancia}.`,
          { servicio, version, instancia },
        );
      }
      await rm(this.rutas.bin(servicio, version), { recursive: true, force: true });
      if (servicio === 'php' && RAMA_VALIDA.test(version)) {
        // Los parches guardados al lado y el diario de esa versión no sobreviven a desinstalarla.
        await rm(this.rutas.parchesPhp(version), { recursive: true, force: true });
        // Una sonda de renombrado suelta y las copias del php.ini que hizo la actualización.
        await rm(path.join(path.dirname(this.rutas.parchesPhp(version)), `.probe-${version}`), {
          recursive: true,
          force: true,
        });
        await rm(path.join(path.dirname(this.rutas.phpIni(version)), 'copias-parche'), {
          recursive: true,
          force: true,
        });
        await rm(path.join(path.dirname(this.rutas.phpIni(version)), 'parche.json'), {
          force: true,
        });
      }
    });
  }

  private emitir(
    v: VersionDisponible,
    fase: ProgresoInstalacion['fase'],
    porcentaje: number,
    mensaje?: string,
  ): void {
    this.eventos.emit('instalacion:progreso', {
      servicio: v.servicio,
      version: v.version,
      fase,
      porcentaje,
      ...(mensaje ? { mensaje } : {}),
    });
  }

  /** ¿Un programa con huella guardada cambió después de instalarlo? Entonces instalar lo repone. */
  private async alterado(servicio: string, clave: string): Promise<boolean> {
    if (!CON_HUELLA_DE_EXE.has(servicio)) return false;
    return (await this.integridadEjecutable(servicio, clave, { sinCache: true })) === 'alterado';
  }

  async instalar(v: VersionDisponible, o: OpcionesInstalar = {}): Promise<void> {
    const clave = this.clave(v);
    validarVersion(v, clave);
    // «soloCarpeta» solo vale al reinstalar y debe ser una ruta relativa segura dentro del paquete.
    // Se valida con rutaRelativaSegura (igual en Windows, Linux y macOS), no con path.isAbsolute,
    // que depende del sistema: en Linux dejaba pasar «C:/x» y el fallo salía luego como «no contiene
    // C:/x». Rechaza absolutas, letra de unidad, UNC/«\» inicial, «..», vacío y NUL.
    if (
      o.soloCarpeta !== undefined &&
      (o.reinstalar !== true || !rutaRelativaSegura(o.soloCarpeta))
    ) {
      throw new Error('Carpeta no válida para reparar');
    }
    if (v.servicio === 'rust')
      return this.rust.instalar(v.version, {
        ...(o.confirmarSinHuella ? { confirmarSinHuella: true as const } : {}),
        ...(o.senal ? { senal: o.senal } : {}),
      });
    const apartado = o.carpetaApartada !== undefined;
    if (apartado) this.validarCarpetaApartada(v, clave, o.carpetaApartada!);
    const destino = apartado ? o.carpetaApartada! : this.rutas.bin(v.servicio, clave);
    if (apartado) {
      // Idempotente: el parche ya está listo (misma marca) en su carpeta.
      const marca = await readFile(path.join(destino, MARCA), 'utf8').catch(() => null);
      const exeApartado = ejecutableDe(v.servicio);
      if (
        marca?.trim() === v.version &&
        exeApartado &&
        existsSync(path.join(destino, exeApartado))
      ) {
        this.emitir(v, 'listo', 100);
        return;
      }
    } else if (
      o.reinstalar !== true &&
      (await this.instalado(v.servicio, clave)) &&
      !(await this.alterado(v.servicio, clave))
    ) {
      // Idempotente, salvo que PHP traiga un parche distinto al instalado.
      const actual = await readFile(path.join(destino, MARCA), 'utf8').catch(() => null);
      if (v.servicio !== 'php' || actual === null || actual === v.version) {
        this.emitir(v, 'listo', 100);
        return;
      }
    }
    // Firma PGP (D10): si la fuente la publica, se baja y se comprueba lo que se pueda **antes**
    // de descargar el paquete. Falla cerrado: sin firma, o con una que no valida, no se instala
    // (la confirmación "sin huella" no lo salta).
    let huella = huellaParaInstalar(v);
    const fuenteFirma = fuenteFirmaDe(v);
    let firma: Uint8Array | null = null;
    let noAntesDe: Date | undefined;
    if (fuenteFirma) {
      try {
        // Cota de fecha de la firma (FECHA_ANILLO para versiones posteriores a las fijadas, y la
        // publicación de la fuente): sin ella, una clave ya vencida podría firmar con fecha vieja.
        const cota = cotaFirma(fuenteFirma, v, this.opciones.vigencia ?? VIGENCIA_FIJADA);
        if (!cota.ok) {
          throw new ErrorWolf(
            'catalogo.firma_invalida',
            `No se puede acotar la firma de ${v.servicio} ${v.version}: ${cota.detalle}`,
            { servicio: v.servicio, version: v.version },
          );
        }
        noAntesDe = cota.noAntesDe;
        if (fuenteFirma === 'node') {
          huella = await this.huellaFirmadaNode(v, huella, noAntesDe);
        } else {
          firma = await this.bajarPequeno(v, `${v.url}.asc`, MAX_FIRMA_BYTES, 'la firma');
          const previa = iniciarVerificacion({
            firma,
            anillo: this.anilloDe(fuenteFirma),
            ahora: this.ahora(),
            tipos: [0x00],
          });
          if (esResultado(previa)) throw errorFirma(v, previa);
        }
      } catch (e) {
        this.emitir(v, 'error', 0, e instanceof Error ? e.message : String(e));
        throw e;
      }
    }
    // Firma minisign (Zig): también se baja y se interpreta antes de descargar el zip; falla cerrado.
    const claveMini = this.opciones.claveMinisign
      ? this.opciones.claveMinisign(v.servicio)
      : claveMinisignDe(v);
    let minisig: FirmaMinisign | null = null;
    if (claveMini) {
      try {
        const bytes = await this.bajarPequeno(
          v,
          `${v.url}.minisig`,
          MAX_MINISIG_BYTES,
          'la firma minisign',
        );
        const f = leerMinisig(bytes);
        if ('ok' in f) throw errorMinisign(v, f.detalle);
        minisig = f;
      } catch (e) {
        this.emitir(v, 'error', 0, e instanceof Error ? e.message : String(e));
        throw e;
      }
    }
    // Una descarga que sigue redirecciones a espejos de otros hosts SOLO vale con huella fuerte: es
    // lo que impide que un espejo cambie lo que se instala. Ni la confirmación «sin huella» lo salta.
    if (v.espejos === true && !huellaFuerte(huella)) {
      const e = new ErrorWolf(
        'catalogo.sin_huella',
        'No hay huella publicada para verificar la descarga',
        { servicio: v.servicio, version: v.version },
      );
      this.emitir(v, 'error', 0, e.message);
      throw e;
    }
    // Antes de descargar nada: sin huella fuerte ni firma, solo con la confirmación del usuario.
    const verificable = huellaFuerte(huella) || firma !== null || minisig !== null;
    if (verificable || o.confirmarSinHuella === true) {
      await this.antesDeInstalar?.(v.servicio);
    }
    if (!verificable && o.confirmarSinHuella !== true) {
      const e = huella
        ? new ErrorWolf(
            'catalogo.huella_debil',
            `${v.servicio} ${v.version} solo tiene una huella ${huella.algoritmo.toUpperCase()} (débil): hay que confirmar la instalación`,
            { servicio: v.servicio, version: v.version },
          )
        : new ErrorWolf(
            'catalogo.sin_huella',
            'No hay huella publicada para verificar la descarga',
            { servicio: v.servicio, version: v.version },
          );
      this.emitir(v, 'error', 0, e.message);
      throw e;
    }

    // Un reemplazo (no una instalación nueva) de PHP o Nginx: antes, la instantánea del entorno.
    if (
      (v.servicio === 'php' || v.servicio === 'nginx') &&
      !o.sinInstantaneaEntorno &&
      !apartado &&
      (await this.instalado(v.servicio, clave))
    ) {
      try {
        await this.antesDeActualizar?.(v.servicio);
      } catch (e) {
        this.emitir(v, 'error', 0, e instanceof Error ? e.message : String(e));
        throw e;
      }
    }

    const exe = v.ejecutable ?? (ejecutableDe(v.servicio) as string);
    const id = `${v.servicio}-${v.version}-${randomBytes(4).toString('hex')}`;
    const tmp = this.rutas.tmp();
    const archivo = path.join(tmp, `${id}.${v.formato}`);
    const stage = path.join(tmp, id);
    const previo = path.join(tmp, `${id}-previo`);
    let reemplazado = false;
    let conservarPrevio = false;
    // Un antivirus suele tener abiertos un rato los archivos recién extraídos (EPERM/EBUSY al
    // mover la carpeta): se reintenta con espera creciente durante unos 30 s.
    const renombrarUna = this.opciones.renombrar ?? rename;
    const renombrar = (de: string, a: string): Promise<void> =>
      renombrarConReintentos(de, a, renombrarUna, INTENTOS_RENOMBRAR);
    try {
      await mkdir(tmp, { recursive: true });
      const conda = v.formato === 'conda';
      if (!conda) await this.descargar(v, archivo, huella?.algoritmo ?? 'sha256', o.senal);
      this.emitir(v, 'verificando', 100);
      // La huella se calcula sobre el archivo ya cerrado, que es lo que se va a extraer (no sobre
      // lo que pasó por la red). Sin huella (confirmado por el usuario) no hay con qué comparar;
      // con MD5 se compara igual.
      if (
        huella &&
        !conda &&
        (await huellaDeArchivo(archivo, huella.algoritmo)) !== huella.valor.toLowerCase()
      ) {
        throw new ErrorWolf('catalogo.huella_no_coincide', MSG_HASH);
      }
      if (firma && fuenteFirma) {
        await this.verificarArchivo(v, fuenteFirma, firma, archivo, noAntesDe);
      }
      if (minisig && claveMini) await this.verificarArchivoMinisign(v, claveMini, minisig, archivo);

      this.emitir(v, 'extrayendo', 100);
      await mkdir(stage, { recursive: true });
      let origen = stage;
      if (conda) {
        origen = await this.armarConda(v, archivo, stage, destino, o.senal);
      } else if (v.formato === 'zip') {
        await extraerZip(archivo, stage);
        if (v.subcarpeta) origen = path.join(stage, v.subcarpeta);
        else if (CON_RAIZ_BUSCADA.has(v.servicio))
          origen = (await localizarRaiz(stage, exe)) ?? stage;
      } else if (v.formato === 'msi') {
        await extraerMsi(this.opciones.rutaMsiexec ?? rutaMsiexecSistema(), archivo, stage, {
          ...(this.opciones.ejecutarMsiexec ? { ejecutar: this.opciones.ejecutarMsiexec } : {}),
          ...(o.senal ? { senal: o.senal } : {}),
          ...(this.opciones.esAbsolutaMsi ? { esAbsoluta: this.opciones.esAbsolutaMsi } : {}),
        });
        // La imagen administrativa trae la estructura del instalador: se guarda solo la carpeta
        // del programa (la que contiene `program/soffice.exe`).
        origen = (await localizarRaiz(stage, exe)) ?? stage;
      } else if (v.formato === '7z' || v.formato === 'tgz' || v.formato === 'tbz2') {
        // `tar` del sistema (bsdtar) lee también `.tgz` y `.tar.bz2`: las mismas defensas que con `.7z`.
        await extraer7z(
          this.opciones.exec ?? ejecutorPorDefecto,
          this.opciones.rutaTar ?? rutaTarSistema(),
          archivo,
          stage,
          { formato: v.formato },
        );
        if (v.subcarpeta) origen = path.join(stage, v.subcarpeta);
        else if (CON_RAIZ_BUSCADA.has(v.servicio))
          origen = (await localizarRaiz(stage, exe)) ?? stage;
      } else if (v.formato === 'dmg') {
        // macOS: se monta el .dmg y se copia su DBeaver.app al stage (que queda como `origen`).
        await extraerDmg(this.opciones.exec ?? ejecutorPorDefecto, archivo, stage);
      } else {
        // 'exe' y 'archivo': el archivo se copia tal cual con el nombre de `ejecutable`.
        await mkdir(path.dirname(path.join(stage, exe)), { recursive: true });
        await copyFile(archivo, path.join(stage, exe));
      }
      if (sistemaBinarios() !== 'win32') {
        if (!conda) await crearEnlaces(origen, ENLACES_UNIX[v.servicio] ?? []);
        if (v.formato !== 'archivo' && existsSync(path.join(origen, exe)))
          await hacerEjecutable(path.join(origen, exe));
      }
      if (!(await stat(origen).catch(() => null))?.isDirectory()) {
        throw new Error('El paquete descargado no tiene la estructura esperada');
      }
      if (!existsSync(path.join(origen, exe))) {
        throw new Error(`El paquete descargado no contiene ${exe}`);
      }
      await writeFile(path.join(origen, MARCA), v.version);
      if (CON_HUELLA_DE_EXE.has(v.servicio)) {
        await writeFile(
          path.join(origen, MARCA_EXE),
          await sha256DeArchivo(path.join(origen, exe)),
        );
      }
      if (CON_MANIFIESTO.has(v.servicio)) {
        const m = await manifiestoDeCarpeta(origen);
        if (!m)
          throw new Error('El paquete descargado contiene enlaces u otros tipos no admitidos');
        await writeFile(path.join(origen, MARCA_MANIFIESTO), JSON.stringify(m));
      }

      // Mover la versión a su sitio es lo único que se cruza con la limpieza y el arranque de los
      // servicios: va con el cerrojo del servicio (la descarga, no).
      await this.cerrojos.con(v.servicio, async () => {
        const nuevo = o.soloCarpeta ? path.join(origen, o.soloCarpeta) : origen;
        const final = o.soloCarpeta ? path.join(destino, o.soloCarpeta) : destino;
        if (!existsSync(nuevo)) {
          throw new Error(`El paquete descargado no contiene ${o.soloCarpeta}`);
        }
        await mkdir(path.dirname(final), { recursive: true });
        if (existsSync(final)) {
          await renombrar(final, previo);
          reemplazado = true;
        }
        try {
          await renombrar(nuevo, final);
        } catch (e) {
          if (reemplazado) {
            const restaurado = await renombrar(previo, final).then(
              () => true,
              () => false,
            );
            if (restaurado) reemplazado = false;
            else conservarPrevio = true;
            const detalle = e instanceof Error ? e.message : String(e);
            throw new Error(
              restaurado
                ? `No se pudo reemplazar ${v.servicio} ${clave}; se restauró la versión anterior: ${detalle}`
                : `No se pudo reemplazar ${v.servicio} ${clave} y tampoco restaurar la anterior (copia en ${previo}): ${detalle}`,
            );
          }
          // Una instalación concurrente ganó: se da por instalada.
          if (!apartado && (await this.instalado(v.servicio, clave))) return;
          throw e;
        }
      });
      this.emitir(v, 'listo', 100);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      this.emitir(v, 'error', 0, msg);
      throw e;
    } finally {
      await rm(archivo, { force: true }).catch(() => undefined);
      await rm(stage, { recursive: true, force: true }).catch(() => undefined);
      if (reemplazado && !conservarPrevio)
        await rm(previo, { recursive: true, force: true }).catch(() => undefined);
    }
  }

  /** conda-forge (Linux y macOS): baja y comprueba `micromamba` y arma el programa en `stage`. */
  private async armarConda(
    v: VersionDisponible,
    archivo: string,
    stage: string,
    destino: string,
    senal?: AbortSignal,
  ): Promise<string> {
    const m = MICROMAMBA[idCatalogoActual()];
    if (!m) {
      throw new ErrorWolf('catalogo.extraccion_fallo', 'Este paquete no es para este sistema');
    }
    const exe = path.join(this.rutas.base, 'cache', 'conda', `micromamba-${VERSION_MICROMAMBA}`);
    const bueno = async (r: string): Promise<boolean> =>
      (await sha256DeArchivo(r).catch(() => null)) === m.sha256;
    // Se comprueba siempre antes de lanzarlo, también si ya estaba bajado.
    if (!(await bueno(exe))) {
      await mkdir(path.dirname(exe), { recursive: true });
      await this.descargar({ ...v, url: urlMicromamba(m) }, archivo, 'sha256', senal);
      if (!(await bueno(archivo))) throw new ErrorWolf('catalogo.huella_no_coincide', MSG_HASH);
      await copyFile(archivo, exe);
      await hacerEjecutable(exe);
    }
    this.emitir(v, 'descargando', 0);
    return instalarConda({
      v,
      micromamba: exe,
      stage,
      destino,
      cache: path.join(this.rutas.base, 'cache', 'conda'),
      entorno: process.env,
      alAvanzar: (pct) => this.emitir(v, 'descargando', pct),
      ...(senal ? { senal } : {}),
    });
  }

  /** La carpeta apartada solo vale para PHP y dentro de `bin/php-parches/<rama>`, sin `..`. */
  private validarCarpetaApartada(v: VersionDisponible, rama: string, carpeta: string): void {
    const invalido = (): ErrorWolf =>
      new ErrorWolf(
        'php.parche_destino_invalido',
        'La carpeta de destino de la actualización de PHP no es válida; no se instaló nada.',
      );
    if (v.servicio !== 'php' || typeof carpeta !== 'string' || carpeta === '') throw invalido();
    if (carpeta.split(/[\\/]/).includes('..')) throw invalido();
    let raiz: string;
    try {
      raiz = path.resolve(this.rutas.parchesPhp(rama));
    } catch {
      throw invalido();
    }
    const destino = path.resolve(carpeta);
    if (!destino.startsWith(raiz + path.sep) || destino === raiz) throw invalido();
  }

  private anilloDe(fuente: FuenteFirma): readonly ClavePublica[] {
    return this.opciones.anillos ? this.opciones.anillos(fuente) : anilloFijado(fuente);
  }

  private ahora(): Date {
    return this.opciones.ahora ? this.opciones.ahora() : new Date();
  }

  /**
   * Baja un archivo pequeño de la fuente (firma o lista de sumas), con plazo, tamaño acotado y
   * cada redirección dentro de `HOSTS_PERMITIDOS`. Si la fuente responde que no existe, la firma
   * no está publicada: `catalogo.firma_invalida`.
   */
  private async bajarPequeno(
    v: VersionDisponible,
    url: string,
    maxBytes: number,
    que: string,
  ): Promise<Uint8Array> {
    const res = await pedirConSaltos(
      this.f,
      url,
      { signal: AbortSignal.timeout(PLAZO_FIRMA_MS) },
      urlOficial,
    );
    if (!res.ok) {
      await res.body?.cancel().catch(() => undefined);
      if (NO_PUBLICADO.has(res.status)) {
        throw new ErrorWolf(
          'catalogo.firma_invalida',
          `La fuente no publicó ${que} de ${v.servicio} ${v.version}: no se instala sin verificarla`,
          { servicio: v.servicio, version: v.version },
        );
      }
      throw new Error(`No se pudo bajar ${que} de ${v.servicio} ${v.version} (HTTP ${res.status})`);
    }
    return leerAcotadoBytes(res, maxBytes);
  }

  /**
   * Node: `SHASUMS256.txt` firmado con `SHASUMS256.txt.sig`. La suma del zip sale de la lista
   * **después** de verificar la firma; si el catálogo traía otra, la descarga se rechaza.
   */
  private async huellaFirmadaNode(
    v: VersionDisponible,
    listada: Huella | null,
    noAntesDe: Date | undefined,
  ): Promise<Huella> {
    const base = new URL('.', v.url).toString();
    const sumas = await this.bajarPequeno(
      v,
      `${base}SHASUMS256.txt`,
      MAX_SUMAS_BYTES,
      'SHASUMS256.txt',
    );
    const firma = await this.bajarPequeno(
      v,
      `${base}SHASUMS256.txt.sig`,
      MAX_FIRMA_BYTES,
      'la firma',
    );
    const r = verificarFirmaSeparada({
      datos: sumas,
      firma,
      anillo: this.anilloDe('node'),
      ahora: this.ahora(),
      // La lista de sumas es texto: se admite también la firma de texto canónico.
      tipos: [0x00, 0x01],
      ...(noAntesDe ? { noAntesDe } : {}),
    });
    if (!r.ok) throw errorFirma(v, r);
    const archivo = decodeURIComponent(new URL(v.url).pathname.split('/').pop() ?? '');
    const valor = sumaDe(Buffer.from(sumas).toString('utf8'), archivo);
    if (!valor) {
      throw new ErrorWolf(
        'catalogo.firma_invalida',
        `La lista firmada de ${v.servicio} ${v.version} no incluye ${archivo}`,
        { servicio: v.servicio, version: v.version },
      );
    }
    if (listada?.algoritmo === 'sha256' && listada.valor.toLowerCase() !== valor) {
      throw new ErrorWolf('catalogo.huella_no_coincide', MSG_HASH);
    }
    return { algoritmo: 'sha256', valor };
  }

  /** Verifica la firma separada sobre el archivo descargado, leyéndolo en trozos. */
  private async verificarArchivo(
    v: VersionDisponible,
    fuente: FuenteFirma,
    firma: Uint8Array,
    archivo: string,
    noAntesDe: Date | undefined,
  ): Promise<void> {
    // Un zip o un phar solo se firman en binario (0x00).
    const ver = iniciarVerificacion({
      firma,
      anillo: this.anilloDe(fuente),
      ahora: this.ahora(),
      tipos: [0x00],
      ...(noAntesDe ? { noAntesDe } : {}),
    });
    if (esResultado(ver)) throw errorFirma(v, ver);
    for await (const trozo of createReadStream(archivo)) ver.actualizar(trozo as Buffer);
    const r = ver.terminar();
    if (!r.ok) throw errorFirma(v, r);
    if (fuente === 'composer') await this.comprobarVersionPhar(v, archivo);
  }

  /** Verifica la firma minisign sobre el archivo descargado (BLAKE2b-512 leído en trozos). */
  private async verificarArchivoMinisign(
    v: VersionDisponible,
    clave: string,
    firma: FirmaMinisign,
    archivo: string,
  ): Promise<void> {
    const hash = hashMinisign();
    for await (const trozo of createReadStream(archivo)) hash.update(trozo as Buffer);
    const nombre = decodeURIComponent(new URL(v.url).pathname.split('/').pop() ?? '');
    const r = verificarMinisign({ clave, firma, digest: hash.digest(), nombreArchivo: nombre });
    if (!r.ok) throw errorMinisign(v, r.detalle);
  }

  /**
   * La firma de Composer cubre el phar, pero no dice qué versión es: un phar viejo bien firmado
   * podría servirse en lugar del pedido. El phar compilado lleva `const VERSION = '<v>'` (clase
   * `Composer\Composer`; comprobado en los phar reales de 2.0.3, 2.2.33 y 2.11.2): si no está
   * la versión pedida, no se instala.
   */
  private async comprobarVersionPhar(v: VersionDisponible, archivo: string): Promise<void> {
    const buscado = Buffer.from(`const VERSION = '${v.version}'`, 'latin1');
    let cola = Buffer.alloc(0);
    for await (const trozo of createReadStream(archivo)) {
      const bloque = Buffer.concat([cola, trozo as Buffer]);
      if (bloque.includes(buscado)) return;
      cola = bloque.subarray(Math.max(0, bloque.length - buscado.length + 1));
    }
    throw new ErrorWolf(
      'catalogo.firma_invalida',
      `El phar firmado no es Composer ${v.version}: no se instala`,
      { servicio: v.servicio, version: v.version },
    );
  }

  /**
   * Descarga en streaming a `archivo` y devuelve la huella calculada con `algoritmo`. Los fallos pasajeros (red
   * cortada, sin datos, HTTP 408/429/5xx) se reintentan con espera creciente: si ya llegaron
   * bytes se pide el resto con `Range` y, si el servidor responde 206 desde ese byte, se sigue
   * (el hash continúa); si responde 200 se empieza de nuevo. La huella se verifica siempre al
   * final sobre el archivo completo.
   */
  private async descargar(
    v: VersionDisponible,
    archivo: string,
    algoritmo: AlgoritmoHuella,
    senal?: AbortSignal,
  ): Promise<string> {
    const esperas = this.opciones.esperasReintentoMs ?? ESPERAS_REINTENTO_MS;
    const estado: EstadoDescarga = {
      algoritmo,
      hash: createHash(algoritmo),
      recibido: 0,
      total: 0,
      ultimo: 0,
    };
    const fh = await open(archivo, 'w');
    try {
      this.emitir(v, 'descargando', 0);
      for (let intento = 0; ; intento++) {
        try {
          await this.descargarIntento(v, fh, estado, senal);
          return estado.hash.digest('hex');
        } catch (e) {
          // Cancelada por el usuario: no se reintenta.
          if (senal?.aborted) throw new ErrorWolf('conversor.cancelado', 'Instalación cancelada.');
          if (!esPasajero(e) || intento >= esperas.length) throw e;
          await new Promise((r) => setTimeout(r, esperas[intento]));
        }
      }
    } finally {
      await fh.close();
    }
  }

  /** Un intento: desde cero o, si ya hay bytes, desde `estado.recibido` con `Range`. */
  private async descargarIntento(
    v: VersionDisponible,
    fh: FileHandle,
    estado: EstadoDescarga,
    senal?: AbortSignal,
  ): Promise<void> {
    const limite = this.opciones.tiempoSinDatosMs ?? 60000;
    const ctl = new AbortController();
    // La cancelación corta aunque la lectura esté colgada (no depende de que fetch respete la señal).
    const cancelada = new Promise<never>((_, rechazar) => {
      const f = (): void => {
        ctl.abort();
        rechazar(new ErrorWolf('conversor.cancelado', 'Instalación cancelada.'));
      };
      if (senal?.aborted) f();
      else senal?.addEventListener('abort', f, { once: true });
    });
    cancelada.catch(() => undefined);
    // Un temporizador por llamada: uno compartido lo limpiaría el `finally` de la anterior.
    const conLimite = <T>(p: Promise<T>): Promise<T> =>
      new Promise<T>((resolve, reject) => {
        const temporizador = setTimeout(() => {
          const e = new ErrorPasajero(
            `La descarga se detuvo: sin datos durante ${Math.round(limite / 1000)} s`,
          );
          ctl.abort(e);
          reject(e);
        }, limite);
        Promise.race([p, cancelada])
          .then(resolve, reject)
          .finally(() => clearTimeout(temporizador));
      });

    const desde = estado.recibido;
    // Redirecciones a mano: cada salto https y en HOSTS_PERMITIDOS, o se corta antes de pedirlo.
    const res = await conLimite(
      pedirConSaltos(
        this.f,
        v.url,
        {
          signal: ctl.signal,
          ...(desde > 0 ? { headers: { Range: `bytes=${desde}-` } } : {}),
        },
        // Con `espejos` los saltos pueden ir a otro host, pero nunca a una IP ni a un host interno.
        async (u) =>
          urlOficial(u) ||
          (v.espejos === true && (await espejoSeguro(u, this.opciones.resolverHost))),
      ),
    );
    if (!res.ok || !res.body) {
      const msg = `No se pudo descargar ${v.servicio} ${v.version} (HTTP ${res.status})`;
      await res.body?.cancel().catch(() => undefined);
      throw ESTADOS_PASAJEROS.has(res.status) ? new ErrorPasajero(msg) : new Error(msg);
    }
    const inicioRango = /^bytes\s+(\d+)-/i.exec(res.headers.get('content-range') ?? '')?.[1];
    if (desde > 0 && !(res.status === 206 && Number(inicioRango) === desde)) {
      // El servidor no reanuda (o reanuda desde otro byte): se empieza de nuevo.
      estado.hash = createHash(estado.algoritmo);
      estado.recibido = 0;
      estado.ultimo = 0;
      await fh.truncate(0);
    }
    // Tope de tamaño: el oficial si está fijado; si no, uno general. Se corta por lo anunciado y por lo recibido.
    const tope = v.bytes ?? TOPE_DESCARGA_GENERAL;
    const excedido = (): ErrorWolf =>
      new ErrorWolf(
        'catalogo.respuesta_grande',
        `La descarga de ${v.servicio} ${v.version} pasa del tamaño esperado`,
        { maximo: tope },
      );
    const largo = Number(res.headers.get('content-length') ?? 0);
    if (largo > 0 && estado.recibido + largo > tope) {
      await res.body.cancel().catch(() => undefined);
      throw excedido();
    }
    const totalRango = Number(/\/(\d+)\s*$/.exec(res.headers.get('content-range') ?? '')?.[1]);
    if (totalRango > 0) estado.total = totalRango;
    else if (largo > 0) estado.total = estado.recibido + largo;

    const lector = res.body.getReader();
    try {
      for (;;) {
        const { done, value: trozo } = await conLimite(lector.read());
        if (done) break;
        let escrito = 0;
        while (escrito < trozo.length) {
          const { bytesWritten } = await fh.write(
            trozo,
            escrito,
            trozo.length - escrito,
            estado.recibido + escrito,
          );
          escrito += bytesWritten;
        }
        estado.hash.update(trozo);
        estado.recibido += trozo.length;
        if (estado.recibido > tope) throw excedido();
        if (estado.total > 0) {
          const pct = Math.min(99, Math.floor((estado.recibido / estado.total) * 100));
          if (pct > estado.ultimo) {
            estado.ultimo = pct;
            this.emitir(v, 'descargando', pct);
          }
        }
      }
    } finally {
      await lector.cancel().catch(() => undefined);
    }
    if (estado.total > 0 && estado.recibido < estado.total) {
      throw new ErrorPasajero(
        `La descarga terminó incompleta (${estado.recibido} de ${estado.total} bytes)`,
      );
    }
  }
}

/** Tope de descarga cuando la entrada no fija su tamaño (2 GiB). */
const TOPE_DESCARGA_GENERAL = 2 * 1024 ** 3;

/** Esperas entre intentos (ms): 3 reintentos tras el primer intento. */
const ESPERAS_REINTENTO_MS = [2000, 5000, 15000];
/** Respuestas HTTP que vale la pena reintentar. */
const ESTADOS_PASAJEROS = new Set([408, 425, 429, 500, 502, 503, 504]);

class ErrorPasajero extends Error {}

interface EstadoDescarga {
  algoritmo: AlgoritmoHuella;
  hash: Hash;
  recibido: number;
  total: number;
  ultimo: number;
}

/** Fallos de red o de servidor que pueden pasar solos; la huella, una ruta o un 404, no. */
function esPasajero(e: unknown): boolean {
  if (e instanceof ErrorPasajero) return true;
  if (e instanceof TypeError) return true; // fetch failed, terminated (undici)
  const codigo = String((e as { code?: unknown; cause?: { code?: unknown } } | null)?.code ?? '');
  const causa = String((e as { cause?: { code?: unknown } } | null)?.cause?.code ?? '');
  return /^(ECONNRESET|ECONNREFUSED|ETIMEDOUT|EPIPE|EAI_AGAIN|ENOTFOUND|UND_ERR_\w+)$/.test(
    codigo || causa,
  );
}
