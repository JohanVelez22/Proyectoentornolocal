import { createHash, randomUUID } from 'node:crypto';
import { createReadStream, existsSync } from 'node:fs';
import {
  copyFile,
  mkdir,
  readdir,
  readFile,
  rename,
  rm,
  statfs,
  writeFile,
} from 'node:fs/promises';
import path from 'node:path';
import { ejecutableDe, type VersionDisponible } from '../catalogo/catalogo';
import { compararVersionesDesc, claveValida, RAMA_VALIDA } from '../catalogo/comun';
import { huellaDe, huellaFuerte } from '../catalogo/huellas';
import type { CerrojosServicio } from '../catalogo/cerrojo';
import type { Instalador } from '../catalogo/instalador';
import type { CatalogoVivo } from '../catalogo/vivo';
import { ErrorWolf } from '../errores';
import { renombrarConReintentos } from '../https/confianza';
import type { Rutas } from '../rutas';
import type { Sitio } from '../tipos';
import { resolverReal } from '../plataforma/rutaReal';
import { nombreBibliotecaPhp, nombreEjecutable } from '../plataforma/sistema';
import type { Ejecutor, ProcesoUsuario } from '../plataforma/tipos';
import { copiaConFecha } from '../herramientas/copiaConFecha';
import { ARGS_PRUEBA_INI, ARGS_PRUEBA_INI_SITIO, salidaConFallos } from './ini';
import { medirCarpeta } from '../servicios/actualizar';
import type { GuardiaCambioPhp } from './guardiaCambio';

/**
 * Actualización de un parche de PHP sin romper los sitios (F1, idea 10).
 *
 * Una rama de PHP vive en `bin/php/<rama>` y los sitios guardan la rama, no el parche. Por eso un
 * parche nuevo no se instala en `bin/php/` (eso lo reemplazaría): se **prepara al lado**, en
 * `bin/php-parches/<rama>/<parche>`, fuera de cualquier lista de versiones. Los sitios siguen con
 * la actual hasta que el usuario confirma el cambio (`cambiar`), que intercambia las carpetas y
 * guarda la anterior para «Volver a la versión anterior» (`volver`).
 *
 * Nunca se toca el `php.ini` (ni sus marcas): se copia byte a byte antes de preparar, y las DLL de
 * terceros (Xdebug…) referenciadas en él pasan a la carpeta del parche. No se activa ni se
 * desactiva ninguna extensión por cuenta propia.
 */

export interface SitioAfectado {
  id: string;
  nombre: string;
}

/** Una DLL de terceros compilada para otra API de PHP que la del parche. */
export interface AvisoExtensionPhp {
  archivo: string;
  /** Cadena de compilación de la DLL, p. ej. `API20230831,NTS,VS16`. */
  apiExtension: string;
  /** La del PHP al que se cambia. */
  apiPhp: string;
}

export interface PlanParchePhp {
  rama: string;
  actual: string;
  /** Parche al que se puede cambiar; null si ya está al día y solo cabe volver al anterior. */
  nueva: string | null;
  sitiosAfectados: SitioAfectado[];
  /** Hay procesos de PHP de esa rama encendidos (se detendrán y se volverán a encender). */
  enUso: boolean;
  huella: 'fuerte' | 'firmada';
  /** Ya hay un parche listo en `bin/php-parches/<rama>/<nueva>`. */
  preparado: boolean;
  /** Parche previo disponible para «Volver». */
  anteriorGuardado: string | null;
  /** Al cambiar se borra esta copia más antigua (solo se conserva UNA versión anterior). */
  anteriorSeBorrara: string | null;
  /** DLL de terceros que no coinciden con la API del parche (solo con el parche preparado). */
  avisosExtensiones: AvisoExtensionPhp[];
}

export interface ParchePreparado {
  rama: string;
  nueva: string;
  carpeta: string;
  /** Ruta de la copia con fecha del php.ini (null si la rama no tenía php.ini). */
  copiaIni: string | null;
  /** DLL de terceros trasladadas a la carpeta nueva. */
  extensionesCopiadas: string[];
  avisosExtensiones: AvisoExtensionPhp[];
}

export interface ResultadoCambioParche {
  rama: string;
  anterior: string;
  nueva: string;
  /** Había procesos encendidos y se volvieron a encender. */
  reiniciado: boolean;
  /** Versión más antigua que se borró para conservar solo una anterior (null si ninguna). */
  borrada: string | null;
  /** La versión más antigua que NO se pudo borrar (queda ocupando disco): se avisa en la interfaz. */
  noBorrada: string | null;
}

export interface DepsActualizadorPhp {
  rutas: Rutas;
  instalador: Pick<Instalador, 'instalar' | 'versionInstalada'>;
  catalogo: Pick<CatalogoVivo, 'listar'>;
  sitios: () => Promise<Sitio[]>;
  /** ¿Hay procesos propios de PHP de esa rama encendidos (servicio y pools de sitios)? */
  ramaEnUso: (rama: string) => Promise<boolean>;
  detenerRama: (rama: string) => Promise<void>;
  arrancarRama: (rama: string) => Promise<void>;
  /**
   * PIDs de los `php.exe`/`php-cgi.exe` vivos que se ejecutan desde `bin/php/<rama>` (los propios
   * y los de proyectos). Se pregunta tras detener la rama: si queda alguno, no se cambia nada.
   */
  procesosVivos: (rama: string) => Promise<number[]>;
  /** Instantánea del entorno (D27) antes de cambiar. */
  instantanea: () => Promise<void>;
  /** Versión que informa `php -v` con esa carpeta y ese ini (null = sin ini). Lanza si no arranca. */
  probarPhp: (carpeta: string, ini: string | null) => Promise<string>;
  cerrojos: CerrojosServicio;
  ahora?: () => Date;
  renombrar?: (de: string, a: string) => Promise<void>;
  /** Espera entre reintentos de un renombrado bloqueado (pruebas). */
  esperar?: (ms: number) => Promise<void>;
  intentosRenombrar?: number;
  /** Intentos del primer renombrado (bin → guardada): pocos, porque un bloqueo ahí es un php vivo. */
  intentosPrimerRenombrado?: number;
  espacioLibre?: (carpeta: string) => Promise<number>;
  escribirEstado?: (ruta: string, texto: string) => Promise<void>;
  /** Marca «versión en cambio» (encender, apagar, ini y extensiones fallan rápido mientras dura). */
  guardia?: GuardiaCambioPhp;
  /** Borra una carpeta guardada (pruebas: inyectar un fallo). */
  borrar?: (ruta: string) => Promise<void>;
}

/** Ejecutable de PHP que instala el catálogo (el nombre sale de la capa de plataforma). */
const EXE_PHP = ejecutableDe('php') ?? nombreEjecutable('php-cgi');
const MARCA = '.pel-version';
/** Lista de las DLL que `preparar` trasladó al parche desde la versión instalada. */
const MARCA_AJENAS = '.pel-extensiones-ajenas.json';
/** SHA-256 del ejecutable del parche, guardado al prepararlo y reverificado antes de cambiar. */
const MARCA_EXE = '.pel-exe-sha256';
/** Copias del php.ini que `preparar` conserva (aparte de las 20 del usuario). */
const MAX_COPIAS_PARCHE = 5;
const TRANSITORIOS = new Set(['EPERM', 'EACCES', 'EBUSY']);
const esTransitorio = (e: unknown): boolean =>
  TRANSITORIOS.has((e as NodeJS.ErrnoException | null)?.code ?? '');

const sha256DeArchivo = async (ruta: string): Promise<string> => {
  const hash = createHash('sha256');
  for await (const trozo of createReadStream(ruta)) hash.update(trozo as Buffer);
  return hash.digest('hex');
};
/** Tamaño estimado del zip de PHP para Windows. */
export const ZIP_ESTIMADO_BYTES = 40 * 1024 * 1024;
/** Si no se puede medir la carpeta actual, lo que ocupa un PHP extraído. */
export const EXTRAIDO_ESTIMADO_BYTES = 160 * 1024 * 1024;
/** Margen libre que debe quedar tras preparar. */
export const MARGEN_ESPACIO_BYTES = 256 * 1024 * 1024;

const mb = (bytes: number): number => Math.ceil(bytes / 1048576);
/** "8.3.20" de la versión que informa PHP o del catálogo. */
const numerica = (v: string): string => /^\d+\.\d+\.\d+/.exec(v)?.[0] ?? v;
/** `a` es más nuevo que `b`. */
const masNueva = (a: string, b: string): boolean => compararVersionesDesc(a, b) < 0;

const espacioLibreReal = async (carpeta: string): Promise<number> => {
  const s = await statfs(carpeta);
  return s.bavail * s.bsize;
};

/** Cadena de compilación (`API20230831,NTS,VS16`) que lleva una DLL o ejecutable de PHP, o null. */
export async function apiDeBinario(ruta: string): Promise<string | null> {
  let datos: Buffer;
  try {
    datos = await readFile(ruta);
  } catch {
    return null;
  }
  const m = /API4?(\d{8}),(?:NTS|TS)(?:,[A-Z0-9]+)?/.exec(datos.toString('latin1'));
  return m ? m[0].replace(/^API4/, 'API') : null;
}

/**
 * `probarPhp` real: ejecuta `php -v` con el ejecutable de la carpeta (ruta absoluta, sin shell) y,
 * con ini, `-c <ini>` con los avisos de arranque por stderr. Devuelve la versión que informa;
 * lanza si no arranca, si el ini da avisos de arranque (una DLL que no carga) o si no hay versión.
 */
export function crearProbarPhp(
  exec: Ejecutor,
  ejecutable: string,
): DepsActualizadorPhp['probarPhp'] {
  return async (carpeta, ini) => {
    // Con ini, `extension_dir` va forzado al ext/ de ESTA carpeta (después de -c, así pisa lo que
    // diga el archivo, aunque lo tenga absoluto hacia otra versión).
    const args =
      ini === null
        ? ['-v']
        : [
            '-c',
            ini,
            ...ARGS_PRUEBA_INI,
            ...ARGS_PRUEBA_INI_SITIO,
            '-d',
            `extension_dir=${path.join(carpeta, 'ext')}`,
            '-v',
          ];
    const res = await exec(path.join(carpeta, ejecutable), args, {
      timeoutMs: 20000,
      cwd: carpeta,
    });
    const salida = `${res.stderr}\n${res.stdout}`.trim();
    const version = /^PHP (\d+\.\d+\.\d+)/m.exec(res.stdout)?.[1];
    if (res.codigo !== 0 || salidaConFallos(salida) || !version) {
      const lineas = salida.split(/\r?\n/).filter((x) => x.trim() !== '');
      const fallos = lineas.filter((l) => salidaConFallos(l));
      throw new Error((fallos[0] ?? lineas[0] ?? `código ${res.codigo}`).slice(0, 200));
    }
    return version;
  };
}

/**
 * `arrancarRama` del actualizador: enciende la versión y, además, exige que respondan los PHP
 * propios de los sitios afectados. `Servicios.iniciarRama` se traga esos fallos (la rama ya
 * responde), pero para un cambio de versión un pool que no arranca es motivo de deshacerlo todo.
 */
export function crearArrancarRama(d: {
  iniciar: (rama: string) => Promise<void>;
  erroresPools: (rama: string) => Promise<Map<string, unknown>>;
}): (rama: string) => Promise<void> {
  return async (rama) => {
    await d.iniciar(rama);
    const errores = await d.erroresPools(rama);
    const primero = [...errores.keys()][0];
    if (primero !== undefined) {
      throw new ErrorWolf(
        'php.sitio_no_arranco',
        `El PHP propio del sitio ${primero} no arrancó con el cambio.`,
        { sitio: primero },
      );
    }
  };
}

const NOMBRES_PHP = new Set(
  ['php', 'php-cgi', 'php-win', 'php-fpm'].map((n) => nombreEjecutable(n)),
);
const normalizarRuta = (r: string): string => path.resolve(r).replace(/\\/g, '/').toLowerCase();

/**
 * PIDs de procesos `php.exe`/`php-cgi.exe` que corren desde `carpeta` (por ruta de ejecutable,
 * nunca por nombre solo, y por ruta real). Un php sin ruta legible cuenta: no se sabe de dónde es.
 */
export async function procesosPhpDeCarpeta(
  procesos: ProcesoUsuario[],
  carpeta: string,
): Promise<number[]> {
  // Ambos lados por su ruta real: una unión, un enlace o un nombre 8.3 no esconden un php vivo.
  const real = async (r: string): Promise<string> => normalizarRuta((await resolverReal(r)) ?? r);
  const raiz = (await real(carpeta)) + '/';
  const res: number[] = [];
  for (const p of procesos) {
    if (!NOMBRES_PHP.has(p.nombre.toLowerCase())) continue;
    if (p.ruta === null || (await real(p.ruta)).startsWith(raiz)) res.push(p.pid);
  }
  return res;
}

/**
 * Escritura atómica (archivo temporal y renombrado): un cierre a mitad no deja un `parche.json`
 * cortado. Es lo que usa el diario del cambio.
 */
export async function escribirEstadoAtomico(ruta: string, texto: string): Promise<void> {
  await mkdir(path.dirname(ruta), { recursive: true });
  const tmp = `${ruta}.tmp-${randomUUID().slice(0, 8)}`;
  try {
    await writeFile(tmp, texto, 'utf8');
    await renombrarConReintentos(tmp, ruta, rename, 20);
  } catch (e) {
    await rm(tmp, { force: true }).catch(() => undefined);
    throw e;
  }
}

const borrarCarpeta = (ruta: string): Promise<void> => rm(ruta, { recursive: true, force: true });

/** Último paso confirmado del intercambio (el diario se escribe antes de cada paso siguiente). */
export type PasoDiario = 'preparado' | 'bin-a-guardada' | 'destino-a-bin' | 'validado';

export interface EnCursoPhp {
  modo: 'cambiar' | 'volver';
  /** Versión que estaba en `bin/php/<rama>` al empezar. */
  de: string;
  /** Versión a la que se cambia. */
  a: string;
  paso: PasoDiario;
  /** Lo que decía el estado antes de empezar (para volver a ello si se deshace). */
  previo: { anterior: string | null; nueva: string | null };
}

export interface EstadoParche {
  anterior: string | null;
  nueva?: string | null;
  fecha?: string;
  enCurso?: EnCursoPhp;
}

/** Qué hizo la recuperación del arranque con un cambio que se interrumpió. */
export interface RecuperacionPhp {
  rama: string;
  accion: 'revertido' | 'terminado' | 'limpiado' | 'fallido' | 'ilegible';
  de: string;
  a: string;
}

const PASOS_DIARIO: readonly string[] = [
  'preparado',
  'bin-a-guardada',
  'destino-a-bin',
  'validado',
];
const versionOpcional = (v: unknown): v is string | null =>
  v === null || (typeof v === 'string' && claveValida(v));

/** La forma COMPLETA del diario; cualquier otra cosa no se obedece. */
function validarEnCurso(x: unknown): EnCursoPhp | null {
  if (x === null || typeof x !== 'object') return null;
  const o = x as Record<string, unknown>;
  const previo = o['previo'];
  if (previo === null || typeof previo !== 'object') return null;
  const p = previo as Record<string, unknown>;
  if (
    (o['modo'] !== 'cambiar' && o['modo'] !== 'volver') ||
    typeof o['de'] !== 'string' ||
    !claveValida(o['de']) ||
    typeof o['a'] !== 'string' ||
    !claveValida(o['a']) ||
    typeof o['paso'] !== 'string' ||
    !PASOS_DIARIO.includes(o['paso']) ||
    !versionOpcional(p['anterior']) ||
    !versionOpcional(p['nueva'])
  ) {
    return null;
  }
  return {
    modo: o['modo'],
    de: o['de'],
    a: o['a'],
    paso: o['paso'] as PasoDiario,
    previo: { anterior: p['anterior'], nueva: p['nueva'] },
  };
}

export class ActualizadorPhp {
  constructor(private readonly d: DepsActualizadorPhp) {}

  /** Carpeta de un parche; un nombre que no es una versión es un error del catálogo, no un `Error`. */
  protected rutaParche(rama: string, version: string): string {
    try {
      return this.d.rutas.parchePhp(rama, version);
    } catch {
      throw new ErrorWolf(
        'php.parche_destino_invalido',
        'La carpeta de la actualización de PHP no es válida; no se instaló nada.',
      );
    }
  }

  /**
   * Dónde deja la carpeta la prueba en seco de renombrado: fuera de `bin/php/` (que lista las
   * versiones instaladas) y con un nombre que no es una versión.
   */
  protected rutaSonda(rama: string): string {
    return path.join(path.dirname(this.d.rutas.parchesPhp(rama)), `.probe-${rama}`);
  }

  /**
   * Un diario pendiente (cierre a mitad de un cambio) se recupera ANTES de preparar, cambiar o
   * volver. Si no se puede recuperar, no se toca nada: `php.parche_rama_en_cambio`.
   */
  protected async exigirSinDiario(rama: string): Promise<void> {
    const bruto = await this.leerEstadoBruto(rama);
    const sonda = this.rutaSonda(rama);
    const hay = bruto.estado?.enCurso;
    if (bruto.ilegible && bruto.conEnCurso) {
      throw new ErrorWolf(
        'php.parche_rama_en_cambio',
        `Hay un cambio de PHP ${rama} sin terminar y su diario no se puede leer.`,
        { rama },
      );
    }
    let accion: RecuperacionPhp['accion'] | null = null;
    try {
      if (hay) accion = (await this.recuperarRama(rama, bruto.estado!, hay)).accion;
      else if (existsSync(sonda)) accion = (await this.recuperarSonda(rama)).accion;
    } catch {
      accion = 'fallido';
    }
    if (accion === 'fallido') {
      throw new ErrorWolf(
        'php.parche_rama_en_cambio',
        `Hay un cambio de PHP ${rama} sin terminar que no se pudo recuperar.`,
        { rama },
      );
    }
  }

  protected rutaEstado(rama: string): string {
    return path.join(path.dirname(this.d.rutas.phpIni(rama)), 'parche.json');
  }

  protected validarRama(rama: unknown): asserts rama is string {
    if (typeof rama !== 'string' || !RAMA_VALIDA.test(rama) || !rama.includes('.')) {
      throw new ErrorWolf('php.argumento_invalido', 'Versión de PHP no válida.', { campo: 'rama' });
    }
  }

  /** Reverifica el parche preparado: su ejecutable debe seguir siendo el que se probó al prepararlo. */
  private async verificarPreparado(rama: string, version: string): Promise<void> {
    const carpeta = this.rutaParche(rama, version);
    const esperado = (await readFile(path.join(carpeta, MARCA_EXE), 'utf8').catch(() => ''))
      .trim()
      .toLowerCase();
    const actual = await sha256DeArchivo(path.join(carpeta, EXE_PHP)).catch(() => null);
    if (esperado === '' || actual !== esperado) {
      // Alterado (o sin huella): no se usa; hay que prepararlo otra vez.
      await (this.d.borrar ?? borrarCarpeta)(carpeta).catch(() => undefined);
      throw new ErrorWolf(
        'php.parche_no_preparado',
        `El parche preparado de PHP ${rama} no coincide con lo que se probó: prepárelo otra vez.`,
        { rama },
      );
    }
  }

  /** Parches guardados al lado con su marca y su ejecutable intactos. */
  protected async guardados(rama: string): Promise<string[]> {
    const dir = this.d.rutas.parchesPhp(rama);
    const nombres = await readdir(dir).catch(() => [] as string[]);
    const res: string[] = [];
    for (const n of nombres) {
      if (!claveValida(n)) continue;
      const carpeta = path.join(dir, n);
      const marca = await readFile(path.join(carpeta, MARCA), 'utf8').catch(() => null);
      if (marca?.trim() === n && existsSync(path.join(carpeta, EXE_PHP))) res.push(n);
    }
    return res.sort(compararVersionesDesc);
  }

  /** Lo guardado por un cambio anterior (`parche.json`): el parche previo, si sigue ahí. */
  protected async anteriorDe(rama: string, guardados: string[]): Promise<string | null> {
    // Siempre del diario (`parche.json`), y solo si esa carpeta sigue ahí con su marca de versión
    // intacta (`guardados`): nunca se deduce por el orden de las carpetas.
    const a = (await this.leerEstado(rama))?.anterior;
    return typeof a === 'string' && guardados.includes(a) ? a : null;
  }

  /** `parche.json` de la rama, o null si no existe o no se puede leer. */
  protected async leerEstado(rama: string): Promise<EstadoParche | null> {
    return (await this.leerEstadoBruto(rama)).estado;
  }

  /**
   * Como `leerEstado`, y además dice si el diario es de fiar: `ilegible` si el JSON está cortado o
   * si trae un `enCurso` con la forma incompleta o inválida (que entonces no se obedece).
   */
  protected async leerEstadoBruto(
    rama: string,
  ): Promise<{ estado: EstadoParche | null; ilegible: boolean; conEnCurso: boolean }> {
    const texto = await readFile(this.rutaEstado(rama), 'utf8').catch(() => null);
    if (texto === null) return { estado: null, ilegible: false, conEnCurso: false };
    let e: unknown;
    try {
      e = JSON.parse(texto);
    } catch {
      return { estado: null, ilegible: true, conEnCurso: false };
    }
    if (e === null || typeof e !== 'object') {
      return { estado: null, ilegible: true, conEnCurso: false };
    }
    const o = e as Record<string, unknown>;
    const crudo = o['enCurso'];
    const conEnCurso = crudo !== undefined;
    const enCurso = conEnCurso ? validarEnCurso(crudo) : null;
    return {
      estado: {
        anterior: typeof o['anterior'] === 'string' ? o['anterior'] : null,
        nueva: typeof o['nueva'] === 'string' ? o['nueva'] : null,
        ...(typeof o['fecha'] === 'string' ? { fecha: o['fecha'] } : {}),
        ...(enCurso ? { enCurso } : {}),
      },
      ilegible: conEnCurso && enCurso === null,
      conEnCurso,
    };
  }

  /** Escribe `parche.json` de forma atómica. */
  protected escribirEstado(rama: string, estado: EstadoParche): Promise<void> {
    return (this.d.escribirEstado ?? escribirEstadoAtomico)(
      this.rutaEstado(rama),
      JSON.stringify(estado),
    );
  }

  private async versionCatalogo(rama: string, actual: string): Promise<VersionDisponible | null> {
    let lista: VersionDisponible[];
    try {
      lista = (await this.d.catalogo.listar('php', { rama })).versiones;
    } catch {
      return null;
    }
    const v = lista.find((x) => x.rama === rama || x.rama === undefined);
    return v && masNueva(numerica(v.version), numerica(actual)) ? v : null;
  }

  private async avisosDe(rama: string, nueva: string): Promise<AvisoExtensionPhp[]> {
    const carpeta = this.rutaParche(rama, nueva);
    const apiPhp =
      (await apiDeBinario(path.join(carpeta, nombreBibliotecaPhp()))) ??
      (await apiDeBinario(path.join(carpeta, EXE_PHP)));
    if (apiPhp === null) return [];
    // Todas las DLL que se trasladaron al parche (referenciadas o no en el php.ini).
    let ajenas: string[] = [];
    try {
      const l: unknown = JSON.parse(await readFile(path.join(carpeta, MARCA_AJENAS), 'utf8'));
      const ext = Array.isArray(l) ? l : (l as { ext?: unknown } | null)?.ext;
      if (Array.isArray(ext)) ajenas = ext.filter((x): x is string => typeof x === 'string');
    } catch {
      return [];
    }
    const avisos: AvisoExtensionPhp[] = [];
    for (const archivo of ajenas) {
      if (archivo !== path.basename(archivo)) continue;
      const api = await apiDeBinario(path.join(carpeta, 'ext', archivo));
      if (api !== null && api !== apiPhp) avisos.push({ archivo, apiExtension: api, apiPhp });
    }
    return avisos;
  }

  async plan(rama: string): Promise<PlanParchePhp> {
    this.validarRama(rama);
    const exe = path.join(this.d.rutas.bin('php', rama), EXE_PHP);
    if (!existsSync(exe)) {
      throw new ErrorWolf('php.rama_no_instalada', `PHP ${rama} no está instalado.`, { rama });
    }
    const actual = await this.d.instalador.versionInstalada('php', rama);
    const guardados = await this.guardados(rama);
    const anteriorGuardado = await this.anteriorDe(rama, guardados);
    const preparados = guardados.filter((g) => g !== anteriorGuardado && masNueva(g, actual));
    const catalogo = await this.versionCatalogo(rama, actual);

    let nueva: string | null = null;
    let preparado = false;
    const huella: PlanParchePhp['huella'] = 'fuerte';
    // Sin huella fuerte no se ofrece el parche; pero si hay algo más que hacer (volver a la anterior
    // o usar uno ya preparado) el plan no se rompe por eso.
    const fuerte = catalogo !== null && huellaFuerte(huellaDe(catalogo));
    if (catalogo && !fuerte && anteriorGuardado === null && !preparados[0]) {
      throw new ErrorWolf(
        'catalogo.sin_huella',
        'No hay huella publicada para verificar la descarga',
        { servicio: 'php', version: catalogo.version },
      );
    }
    if (catalogo && fuerte) {
      const local = preparados.find((g) => numerica(g) === numerica(catalogo.version));
      nueva = local ?? numerica(catalogo.version);
      preparado = local !== undefined;
    } else if (preparados[0]) {
      nueva = preparados[0];
      preparado = true;
    }
    if (nueva === null && anteriorGuardado === null) {
      throw new ErrorWolf('php.parche_sin_novedad', `PHP ${rama} ya está al día.`, { rama });
    }

    const sitios = (await this.d.sitios()).filter((s) => s.php === rama);
    // Al cambiar, la actual pasa a ser «la anterior»: la que había se borra.
    const anteriorSeBorrara = anteriorGuardado !== null && nueva !== null ? anteriorGuardado : null;
    return {
      rama,
      actual,
      nueva,
      sitiosAfectados: sitios.map((s) => ({ id: s.id, nombre: s.nombre })),
      enUso: await this.d.ramaEnUso(rama),
      huella,
      preparado,
      anteriorGuardado,
      anteriorSeBorrara,
      avisosExtensiones: preparado && nueva !== null ? await this.avisosDe(rama, nueva) : [],
    };
  }

  /**
   * Descarga el parche y lo deja al lado. Va entero bajo el cerrojo de PHP (el mismo que el cambio
   * y la vuelta atrás): no se puede preparar mientras se cambia, ni dos preparar a la vez.
   */
  preparar(rama: string): Promise<ParchePreparado> {
    return this.d.cerrojos.con('php', () => this.prepararBajoCerrojo(rama));
  }

  /** Copia con fecha del php.ini en `etc/php/<rama>/copias-parche/` (solo se conservan las últimas). */
  private async copiaPropiaIni(rama: string, bytes: Buffer, ahora: Date): Promise<string> {
    const carpeta = path.join(path.dirname(this.d.rutas.phpIni(rama)), 'copias-parche');
    const ruta = await copiaConFecha(carpeta, 'php.ini', bytes, ahora);
    const propias = (await readdir(carpeta).catch(() => [] as string[]))
      .filter((n) => /^php\.ini-.*\.txt$/.test(n))
      .sort((a, b) => b.localeCompare(a));
    for (const vieja of propias.slice(MAX_COPIAS_PARCHE)) {
      if (path.join(carpeta, vieja) === ruta) continue;
      await rm(path.join(carpeta, vieja), { force: true }).catch(() => undefined);
    }
    return ruta;
  }

  /** Borra, sin lanzar, las carpetas de `bin/php-parches/<rama>` que no están en `conservar`. */
  protected async purgarHuerfanas(rama: string, conservar: ReadonlySet<string>): Promise<void> {
    const dir = this.d.rutas.parchesPhp(rama);
    for (const n of await readdir(dir).catch(() => [] as string[])) {
      // Solo carpetas con nombre de versión (las nuestras); lo demás no se toca.
      if (!claveValida(n) || conservar.has(n)) continue;
      await (this.d.borrar ?? borrarCarpeta)(path.join(dir, n)).catch(() => undefined);
    }
  }

  private async prepararBajoCerrojo(rama: string): Promise<ParchePreparado> {
    this.validarRama(rama);
    await this.exigirSinDiario(rama);
    const plan = await this.plan(rama);
    if (plan.nueva === null) {
      throw new ErrorWolf('php.parche_sin_novedad', `PHP ${rama} ya está al día.`, { rama });
    }
    const nueva = plan.nueva;
    const carpeta = this.rutaParche(rama, nueva);
    if (plan.preparado) {
      return {
        rama,
        nueva,
        carpeta,
        copiaIni: null,
        extensionesCopiadas: [],
        avisosExtensiones: plan.avisosExtensiones,
      };
    }
    const version = await this.versionCatalogo(rama, plan.actual);
    if (!version) {
      throw new ErrorWolf('php.parche_sin_novedad', `PHP ${rama} ya está al día.`, { rama });
    }

    // Espacio: el zip, lo extraído y un margen, antes de tocar nada.
    const actualBin = this.d.rutas.bin('php', rama);
    const extraido = await medirCarpeta(actualBin).then(
      (m) => m.bytes,
      () => EXTRAIDO_ESTIMADO_BYTES,
    );
    const necesarios =
      ZIP_ESTIMADO_BYTES + Math.max(extraido, 100 * 1048576) + MARGEN_ESPACIO_BYTES;
    const base = path.join(this.d.rutas.base, 'bin');
    await mkdir(base, { recursive: true });
    let libres: number;
    try {
      libres = await (this.d.espacioLibre ?? espacioLibreReal)(base);
    } catch {
      throw new ErrorWolf(
        'php.parche_espacio_ilegible',
        'No se pudo comprobar el espacio libre en el disco.',
      );
    }
    if (libres < necesarios) {
      throw new ErrorWolf(
        'php.parche_sin_espacio',
        `No hay espacio para preparar PHP ${nueva}: hacen falta ≈${mb(necesarios)} MB y quedan ${Math.floor(libres / 1048576)} MB.`,
        { necesarios: mb(necesarios), libres: Math.floor(libres / 1048576) },
      );
    }

    // Copia previa del php.ini (bytes tal cual: sin decodificar ni regenerar) y de sus marcas.
    const rutaIni = this.d.rutas.phpIni(rama);
    const bytesIni = await readFile(rutaIni).catch(() => null);
    // Copia PROPIA del parche (no la rotación de 20 de `respaldos/`, que son las del usuario).
    const copia =
      bytesIni === null
        ? null
        : await this.copiaPropiaIni(rama, bytesIni, (this.d.ahora ?? (() => new Date()))());

    try {
      await this.d.instalador.instalar(version, { carpetaApartada: carpeta });
      const copiadas = await this.trasladarDll(rama, carpeta);
      const informada = await this.d
        .probarPhp(carpeta, bytesIni === null ? null : rutaIni)
        .catch((e: unknown) => {
          throw new ErrorWolf(
            'php.parche_no_arranca',
            `El parche ${nueva} de PHP ${rama} no arranca: ${e instanceof Error ? e.message : String(e)}`,
            { rama },
          );
        });
      if (numerica(informada) !== numerica(nueva)) {
        throw new ErrorWolf(
          'php.parche_no_arranca',
          `El parche de PHP ${rama} informa ${informada} en vez de ${nueva}.`,
          { rama },
        );
      }
      await writeFile(
        path.join(carpeta, MARCA_EXE),
        await sha256DeArchivo(path.join(carpeta, EXE_PHP)),
        'utf8',
      );
      // Solo ahora, con el parche nuevo ya arrancado, se borra lo que quedó superado o a medias:
      // se conserva la versión anterior y este parche, nada más (una sola por delante).
      const enCurso = (await this.leerEstado(rama))?.enCurso;
      await this.purgarHuerfanas(
        rama,
        new Set([
          nueva,
          ...(plan.anteriorGuardado ? [plan.anteriorGuardado] : []),
          ...(enCurso ? [enCurso.de, enCurso.a] : []),
        ]),
      );
      return {
        rama,
        nueva,
        carpeta,
        copiaIni: copia,
        extensionesCopiadas: copiadas,
        avisosExtensiones: await this.avisosDe(rama, nueva),
      };
    } catch (e) {
      await rm(carpeta, { recursive: true, force: true }).catch(() => undefined);
      throw e;
    }
  }

  /**
   * Pasa al parche TODA DLL de `ext/` de la versión actual que el zip no trae: las de terceros
   * (Xdebug, también el de un sitio con su propio PHP) y las extensiones del catálogo aunque estén
   * inactivas. El php.ini no decide qué se copia. Deja la lista en `.pel-extensiones-ajenas.json`
   * para avisar de las que no coinciden con la API del PHP nuevo.
   */
  private async trasladarDll(rama: string, carpeta: string): Promise<string[]> {
    const origen = path.join(this.d.rutas.bin('php', rama), 'ext');
    const destino = path.join(carpeta, 'ext');
    const copiadas: string[] = [];
    const enParche = new Set(
      (await readdir(destino).catch(() => [] as string[])).map((n) => n.toLowerCase()),
    );
    await mkdir(destino, { recursive: true });
    const presentes = (await readdir(origen).catch(() => [] as string[])).sort();
    for (const archivo of presentes) {
      if (!/\.(dll|so)$/i.test(archivo) || enParche.has(archivo.toLowerCase())) continue;
      await copyFile(path.join(origen, archivo), path.join(destino, archivo));
      copiadas.push(archivo);
    }
    // Dependencias en la raíz de PHP que el zip no trae (p. ej. las CORE_RL_* de imagick).
    const raizOrigen = this.d.rutas.bin('php', rama);
    const enRaiz = new Set(
      (await readdir(carpeta).catch(() => [] as string[])).map((n) => n.toLowerCase()),
    );
    const raiz: string[] = [];
    for (const archivo of (await readdir(raizOrigen).catch(() => [] as string[])).sort()) {
      if (!/\.dll$/i.test(archivo) || enRaiz.has(archivo.toLowerCase())) continue;
      await copyFile(path.join(raizOrigen, archivo), path.join(carpeta, archivo));
      raiz.push(archivo);
    }
    await writeFile(
      path.join(carpeta, MARCA_AJENAS),
      JSON.stringify({ ext: copiadas, raiz }),
      'utf8',
    );
    return [...copiadas, ...raiz];
  }

  /**
   * Cambia la rama al parche preparado (confirmado === true). La anterior queda guardada en
   * `bin/php-parches/<rama>/<anterior>` para `volver`; solo se conserva UNA (la más antigua se
   * borra al terminar bien). Si algo falla se deshace todo y la rama sigue como antes.
   */
  cambiar(rama: string, o: { confirmado: boolean }): Promise<ResultadoCambioParche> {
    return this.intercambiar(rama, 'cambiar', o);
  }

  /** «Volver a la versión anterior»: el mismo intercambio al revés (confirmado === true). */
  volver(rama: string, o: { confirmado: boolean }): Promise<ResultadoCambioParche> {
    return this.intercambiar(rama, 'volver', o);
  }

  private async intercambiar(
    rama: string,
    modo: 'cambiar' | 'volver',
    o: { confirmado: boolean } | undefined,
  ): Promise<ResultadoCambioParche> {
    // Sin la confirmación explícita no se toca nada (ni se detienen procesos).
    if (o?.confirmado !== true) {
      throw new ErrorWolf(
        'php.parche_sin_confirmar',
        'Falta la confirmación del cambio de PHP; no se tocó nada.',
      );
    }
    this.validarRama(rama);
    return this.d.cerrojos.con('php', () => {
      const hacer = (): Promise<ResultadoCambioParche> => this.intercambiarBajoCerrojo(rama, modo);
      return this.d.guardia ? this.d.guardia.durante(rama, hacer) : hacer();
    });
  }

  private async intercambiarBajoCerrojo(
    rama: string,
    modo: 'cambiar' | 'volver',
  ): Promise<ResultadoCambioParche> {
    const { rutas } = this.d;
    await this.exigirSinDiario(rama);
    const actual = await this.d.instalador.versionInstalada('php', rama);
    const guardados = await this.guardados(rama);
    const anterior = await this.anteriorDe(rama, guardados);
    let destino: string;
    if (modo === 'cambiar') {
      const preparados = guardados.filter((g) => g !== anterior && masNueva(g, actual));
      if (!preparados[0]) {
        throw new ErrorWolf('php.parche_no_preparado', `No hay parche preparado de PHP ${rama}.`, {
          rama,
        });
      }
      destino = preparados[0];
    } else {
      if (anterior === null) {
        throw new ErrorWolf('php.parche_sin_anterior', `PHP ${rama} no tiene versión anterior.`, {
          rama,
        });
      }
      destino = anterior;
    }
    const carpetaBin = rutas.bin('php', rama);
    const carpetaDestino = this.rutaParche(rama, destino);
    const carpetaGuardada = this.rutaParche(rama, actual);
    if (existsSync(carpetaGuardada)) {
      // Ya hay otra carpeta con la versión actual: no se pisa nada.
      throw new ErrorWolf(
        'php.parche_revertido',
        `Ya existe ${carpetaGuardada}; no se cambió nada.`,
        {
          rama,
        },
      );
    }

    if (modo === 'cambiar') await this.verificarPreparado(rama, destino);
    const habiaProcesos = await this.d.ramaEnUso(rama);
    await this.d.instantanea();

    // 1) Detener la rama y comprobar que no queda ningún php vivo (tampoco de proyectos).
    let detenida = false;
    const reanudar = async (): Promise<void> => {
      if (habiaProcesos && detenida) await this.d.arrancarRama(rama);
    };
    try {
      if (habiaProcesos) {
        detenida = true;
        await this.d.detenerRama(rama);
      }
      let vivos: number[];
      try {
        vivos = await this.d.procesosVivos(rama);
      } catch {
        throw new ErrorWolf(
          'php.parche_procesos_ilegibles',
          'No se pudo comprobar si hay procesos de PHP en marcha; no se cambió nada.',
        );
      }
      if (vivos.length > 0) {
        throw new ErrorWolf(
          'php.parche_en_uso',
          `Quedan procesos de PHP ${rama} en marcha; no se cambió nada.`,
          { rama },
        );
      }
    } catch (e) {
      await reanudar().catch(() => undefined);
      if (e instanceof ErrorWolf) throw e;
      throw new ErrorWolf('php.parche_revertido', 'No se pudo detener PHP; no se cambió nada.', {
        rama,
      });
    }

    // 2) Intercambiar las carpetas. El diario (`parche.json` con `enCurso`) se escribe de forma
    // atómica antes de CADA paso, con el último paso confirmado: si el proceso muere a mitad, el
    // arranque lo termina o lo deshace (`recuperarInterrumpidos`).
    const deshacer: (() => Promise<void>)[] = [];
    let arranqueIntentado = false;
    let sondaFuera = false;
    const sonda = this.rutaSonda(rama);
    const mover = (de: string, a: string): Promise<void> =>
      renombrarConReintentos(
        de,
        a,
        this.d.renombrar ?? rename,
        this.d.intentosRenombrar ?? 150,
        this.d.esperar,
      );
    const rutaIni = existsSync(rutas.phpIni(rama)) ? rutas.phpIni(rama) : null;
    const estadoPrevio = await this.leerEstado(rama);
    const previo = { anterior: estadoPrevio?.anterior ?? null, nueva: estadoPrevio?.nueva ?? null };
    const diario = (paso: PasoDiario): Promise<void> =>
      this.escribirEstado(rama, {
        ...previo,
        ...(estadoPrevio?.fecha ? { fecha: estadoPrevio.fecha } : {}),
        enCurso: { modo, de: actual, a: destino, paso, previo },
      });
    try {
      await mkdir(rutas.parchesPhp(rama), { recursive: true });
      await diario('preparado');
      // Prueba en seco, sin reintentos: bin → bin.probe → bin. Un proceso que la tenga abierta
      // (elevado, de otro usuario, un antivirus) hace fallar el renombrado aquí, antes de mover nada.
      const una = this.d.renombrar ?? rename;
      try {
        await una(carpetaBin, sonda);
      } catch {
        throw new ErrorWolf(
          'php.parche_en_uso',
          `Algo tiene bloqueada la carpeta de PHP ${rama}; no se cambió nada.`,
          { rama },
        );
      }
      sondaFuera = true;
      await mover(sonda, carpetaBin);
      sondaFuera = false;
      // Primer renombrado real: con pocos reintentos; un bloqueo que persiste es un php vivo.
      try {
        await renombrarConReintentos(
          carpetaBin,
          carpetaGuardada,
          this.d.renombrar ?? rename,
          Math.min(this.d.intentosRenombrar ?? 150, this.d.intentosPrimerRenombrado ?? 6),
          this.d.esperar,
        );
      } catch (e) {
        if (esTransitorio(e)) {
          throw new ErrorWolf(
            'php.parche_en_uso',
            `Algo tiene bloqueada la carpeta de PHP ${rama}; no se cambió nada.`,
            { rama },
          );
        }
        throw e;
      }
      deshacer.push(() => mover(carpetaGuardada, carpetaBin));
      await diario('bin-a-guardada');
      await mover(carpetaDestino, carpetaBin);
      deshacer.push(() => mover(carpetaBin, carpetaDestino));
      await diario('destino-a-bin');
      const informada = await this.d.probarPhp(carpetaBin, rutaIni).catch((e: unknown) => {
        throw new ErrorWolf(
          'php.parche_no_arranca',
          `PHP ${destino} no arranca: ${e instanceof Error ? e.message : String(e)}`,
          { rama },
        );
      });
      if (numerica(informada) !== numerica(destino)) {
        throw new ErrorWolf(
          'php.parche_no_arranca',
          `PHP ${rama} informa ${informada} en vez de ${destino}.`,
          { rama },
        );
      }
      await diario('validado');
      if (habiaProcesos) {
        arranqueIntentado = true;
        await this.d.arrancarRama(rama);
      }
      await this.escribirEstado(rama, {
        anterior: modo === 'cambiar' ? actual : null,
        nueva: destino,
        fecha: (this.d.ahora ?? (() => new Date()))().toISOString(),
      });
    } catch (e) {
      let fallos = sondaFuera ? 1 : 0;
      if (arranqueIntentado) await this.d.detenerRama(rama).catch(() => undefined);
      for (const paso of deshacer.reverse()) {
        await paso().catch(() => {
          fallos += 1;
        });
      }
      if (habiaProcesos) {
        await this.d.arrancarRama(rama).catch(() => {
          fallos += 1;
        });
      }
      if (fallos > 0) {
        // El diario se queda: el próximo arranque termina de deshacerlo.
        throw new ErrorWolf(
          'php.parche_no_revertido',
          `No se pudo cambiar PHP ${rama} ni volver atrás del todo: ${e instanceof Error ? e.message : String(e)}`,
          { rama },
        );
      }
      // Deshecho del todo: el diario ya no hace falta (si no se puede borrar, la recuperación lo limpia).
      if (estadoPrevio === null) {
        await rm(this.rutaEstado(rama), { force: true }).catch(() => undefined);
      } else {
        await this.escribirEstado(rama, {
          ...previo,
          ...(estadoPrevio.fecha ? { fecha: estadoPrevio.fecha } : {}),
        }).catch(() => undefined);
      }
      if (
        e instanceof ErrorWolf &&
        (e.codigo === 'php.parche_no_arranca' || e.codigo === 'php.parche_en_uso')
      ) {
        throw e;
      }
      throw new ErrorWolf(
        'php.parche_revertido',
        `No se pudo cambiar PHP ${rama}; se deshizo todo: ${e instanceof Error ? e.message : String(e)}`,
        { rama },
      );
    }

    // 3) Solo se conserva UNA versión anterior: al cambiar, se borra la más antigua. Si no se
    // puede (un archivo bloqueado) no se calla: queda en el resultado.
    let borrada: string | null = null;
    let noBorrada: string | null = null;
    if (modo === 'cambiar' && anterior !== null && anterior !== actual) {
      await (this.d.borrar ?? borrarCarpeta)(this.rutaParche(rama, anterior)).then(
        () => {
          borrada = anterior;
        },
        () => {
          noBorrada = anterior;
        },
      );
    }
    return {
      rama,
      anterior: actual,
      nueva: destino,
      reiniciado: habiaProcesos,
      borrada,
      noBorrada,
    };
  }
  /**
   * Al arrancar el núcleo, ANTES de encender ningún PHP (autoarranque, «Iniciar todo», procesos de
   * proyecto): si un cambio quedó a medias (diario `enCurso` en `parche.json`), lo termina si el
   * PHP nuevo ya estaba validado y, si no, lo deshace. Decide por el último paso confirmado y por
   * lo que hay de verdad en disco (la marca de versión de `bin/php/<versión>`), no por
   * suposiciones. Una sonda de renombrado suelta se devuelve a su sitio (o se borra si bin ya
   * está). Un diario que no se puede leer, o con la forma inválida, se avisa como `ilegible`.
   * Devuelve lo que hizo en cada versión para avisar al usuario.
   */
  recuperarInterrumpidos(): Promise<RecuperacionPhp[]> {
    return this.d.cerrojos.con('php', async () => {
      const raiz = path.dirname(path.dirname(this.d.rutas.phpIni('_')));
      const parches = path.dirname(this.d.rutas.parchesPhp('0.0'));
      const ramas = new Set<string>();
      for (const n of await readdir(raiz).catch(() => [] as string[])) {
        if (RAMA_VALIDA.test(n) && n.includes('.')) ramas.add(n);
      }
      for (const n of await readdir(parches).catch(() => [] as string[])) {
        const m = /^\.probe-(\d{1,4}\.\d{1,4})$/.exec(n);
        if (m) ramas.add(m[1]!);
      }
      const res: RecuperacionPhp[] = [];
      for (const rama of [...ramas].sort()) {
        const bruto = await this.leerEstadoBruto(rama);
        const enCurso = bruto.estado?.enCurso;
        const sinDatos = { rama, de: '', a: '' };
        try {
          if (enCurso) {
            res.push(await this.recuperarRama(rama, bruto.estado!, enCurso));
          } else if (bruto.ilegible && bruto.conEnCurso) {
            // Un diario con la forma inválida no se obedece: se avisa, no se adivina.
            res.push({ ...sinDatos, accion: 'ilegible' });
          } else if (existsSync(this.rutaSonda(rama))) {
            res.push(await this.recuperarSonda(rama));
          } else if (bruto.ilegible && !existsSync(this.d.rutas.bin('php', rama))) {
            // parche.json cortado y la versión no está: algo se interrumpió y no se puede leer.
            res.push({ ...sinDatos, accion: 'ilegible' });
          }
        } catch {
          // Se deja el diario para el próximo arranque.
          res.push({ rama, accion: 'fallido', de: enCurso?.de ?? '', a: enCurso?.a ?? '' });
        }
      }
      return res;
    });
  }

  /** Una sonda sin diario: se devuelve a bin si falta; si bin existe, la sonda sobra y se borra. */
  private async recuperarSonda(rama: string): Promise<RecuperacionPhp> {
    const carpetaBin = this.d.rutas.bin('php', rama);
    const sonda = this.rutaSonda(rama);
    const base = { rama, de: '', a: '' };
    if (existsSync(carpetaBin)) {
      await (this.d.borrar ?? borrarCarpeta)(sonda);
      return { ...base, accion: 'limpiado' };
    }
    await this.moverSinPerder(sonda, carpetaBin);
    return { ...base, accion: 'revertido' };
  }

  private moverSinPerder(de: string, a: string): Promise<void> {
    return renombrarConReintentos(
      de,
      a,
      this.d.renombrar ?? rename,
      this.d.intentosRenombrar ?? 150,
      this.d.esperar,
    );
  }

  private async recuperarRama(
    rama: string,
    estado: EstadoParche,
    e: EnCursoPhp,
  ): Promise<RecuperacionPhp> {
    const { rutas } = this.d;
    const carpetaBin = rutas.bin('php', rama);
    const guardada = this.rutaParche(rama, e.de);
    const destino = this.rutaParche(rama, e.a);
    const sonda = this.rutaSonda(rama);
    const mover = (de: string, a: string): Promise<void> => this.moverSinPerder(de, a);
    const resultado = (accion: RecuperacionPhp['accion']): RecuperacionPhp => ({
      rama,
      accion,
      de: e.de,
      a: e.a,
    });
    /** El diario ya no hace falta: el estado vuelve a lo que era antes de empezar. */
    const dejarComoAntes = async (): Promise<void> => {
      if (e.previo.anterior === null && e.previo.nueva === null && !estado.fecha) {
        await rm(this.rutaEstado(rama), { force: true });
      } else {
        await this.escribirEstado(rama, {
          ...e.previo,
          ...(estado.fecha ? { fecha: estado.fecha } : {}),
        });
      }
    };

    // Un cierre durante la prueba en seco de renombrado deja la carpeta como sonda.
    const desdeSonda = existsSync(sonda) && !existsSync(carpetaBin);
    if (desdeSonda) await mover(sonda, carpetaBin);
    else if (existsSync(sonda)) await (this.d.borrar ?? borrarCarpeta)(sonda);

    if (!existsSync(carpetaBin)) {
      // Entre los dos renombrados: la versión que había está guardada al lado.
      if (!existsSync(guardada)) return resultado('fallido');
      await mover(guardada, carpetaBin);
      await dejarComoAntes();
      return resultado('revertido');
    }
    const version = await this.d.instalador.versionInstalada('php', rama);
    if (version === e.de) {
      // No llegó a moverse nada (o ya estaba deshecho).
      await dejarComoAntes();
      return resultado(desdeSonda ? 'revertido' : 'limpiado');
    }
    if (version !== e.a) return resultado('fallido');
    if (e.paso === 'validado') {
      // El PHP nuevo ya había arrancado bien: se da el cambio por hecho.
      await this.escribirEstado(rama, {
        anterior: e.modo === 'cambiar' ? e.de : null,
        nueva: e.a,
        fecha: (this.d.ahora ?? (() => new Date()))().toISOString(),
      });
      if (e.modo === 'cambiar' && e.previo.anterior && e.previo.anterior !== e.de) {
        await rm(this.rutaParche(rama, e.previo.anterior), { recursive: true, force: true }).catch(
          () => undefined,
        );
      }
      return resultado('terminado');
    }
    // El PHP nuevo estaba activo sin validar: se vuelve a la versión que había.
    if (!existsSync(guardada) || existsSync(destino)) return resultado('fallido');
    await mover(carpetaBin, destino);
    await mover(guardada, carpetaBin);
    await dejarComoAntes();
    return resultado('revertido');
  }
}
