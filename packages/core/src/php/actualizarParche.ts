import { existsSync } from 'node:fs';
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
import { nombreEjecutable } from '../plataforma/sistema';
import type { Ejecutor, ProcesoUsuario } from '../plataforma/tipos';
import { ARGS_PRUEBA_INI, ARGS_PRUEBA_INI_SITIO, copiaIni, salidaConFallos } from './ini';
import { extensionesActivas } from './extensiones';
import { medirCarpeta } from '../servicios/actualizar';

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
  espacioLibre?: (carpeta: string) => Promise<number>;
  escribirEstado?: (ruta: string, texto: string) => Promise<void>;
}

/** Ejecutable de PHP que instala el catálogo (el nombre sale de la capa de plataforma). */
const EXE_PHP = ejecutableDe('php') ?? nombreEjecutable('php-cgi');
const MARCA = '.pel-version';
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
    const args =
      ini === null ? ['-v'] : ['-c', ini, ...ARGS_PRUEBA_INI, ...ARGS_PRUEBA_INI_SITIO, '-v'];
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

const NOMBRES_PHP = new Set(['php', 'php-cgi', 'php-win'].map((n) => nombreEjecutable(n)));
const normalizarRuta = (r: string): string => path.resolve(r).replace(/\\/g, '/').toLowerCase();

/**
 * PIDs de procesos `php.exe`/`php-cgi.exe` que corren desde `carpeta` (por ruta de ejecutable,
 * nunca por nombre solo). Un php sin ruta legible cuenta: no se sabe de dónde es.
 */
export function procesosPhpDeCarpeta(procesos: ProcesoUsuario[], carpeta: string): number[] {
  const raiz = normalizarRuta(carpeta) + '/';
  return procesos
    .filter((p) => NOMBRES_PHP.has(p.nombre.toLowerCase()))
    .filter((p) => p.ruta === null || normalizarRuta(p.ruta).startsWith(raiz))
    .map((p) => p.pid);
}

const escribirEstadoReal = async (ruta: string, texto: string): Promise<void> => {
  await mkdir(path.dirname(ruta), { recursive: true });
  await writeFile(ruta, texto, 'utf8');
};

export class ActualizadorPhp {
  constructor(private readonly d: DepsActualizadorPhp) {}

  protected rutaEstado(rama: string): string {
    return path.join(path.dirname(this.d.rutas.phpIni(rama)), 'parche.json');
  }

  protected validarRama(rama: unknown): asserts rama is string {
    if (typeof rama !== 'string' || !RAMA_VALIDA.test(rama) || !rama.includes('.')) {
      throw new ErrorWolf('php.argumento_invalido', 'Versión de PHP no válida.', { campo: 'rama' });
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
    const texto = await readFile(this.rutaEstado(rama), 'utf8').catch(() => null);
    if (texto === null) return null;
    try {
      const a: unknown = (JSON.parse(texto) as { anterior?: unknown }).anterior;
      return typeof a === 'string' && guardados.includes(a) ? a : null;
    } catch {
      return null;
    }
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
    const carpeta = this.d.rutas.parchePhp(rama, nueva);
    const apiPhp =
      (await apiDeBinario(path.join(carpeta, 'php8.dll'))) ??
      (await apiDeBinario(path.join(carpeta, EXE_PHP)));
    if (apiPhp === null) return [];
    const ini = await readFile(this.d.rutas.phpIni(rama), 'latin1').catch(() => null);
    if (ini === null) return [];
    const avisos: AvisoExtensionPhp[] = [];
    for (const archivo of await this.dllsReferenciadas(ini, path.join(carpeta, 'ext'))) {
      const api = await apiDeBinario(path.join(carpeta, 'ext', archivo));
      if (api !== null && api !== apiPhp) {
        avisos.push({ archivo, apiExtension: api, apiPhp });
      }
    }
    return avisos;
  }

  /** DLL de `dirExt` que referencia el php.ini (por nombre de extensión o por nombre de archivo). */
  private async dllsReferenciadas(ini: string, dirExt: string): Promise<string[]> {
    const presentes = await readdir(dirExt).catch(() => [] as string[]);
    const minusculas = new Map(presentes.map((n) => [n.toLowerCase(), n]));
    const res = new Set<string>();
    for (const nombre of extensionesActivas(ini).keys()) {
      for (const cand of [`php_${nombre}.dll`, `${nombre}.dll`]) {
        const real = minusculas.get(cand);
        if (real) res.add(real);
      }
    }
    // Por nombre de archivo literal (p. ej. php_xdebug-3.3.2-8.3-nts-vs16-x86_64.dll).
    for (const l of ini.split(/\r?\n/)) {
      const m = /^\s*(?:zend_)?extension\s*=\s*"?([^";\r\n]*)/.exec(l);
      const base = m?.[1]?.trim().split(/[\\/]/).pop()?.toLowerCase();
      const real = base ? minusculas.get(base.endsWith('.dll') ? base : `${base}.dll`) : undefined;
      if (real) res.add(real);
    }
    return [...res].sort();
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
    if (catalogo) {
      const h = huellaDe(catalogo);
      if (!huellaFuerte(h)) {
        throw new ErrorWolf(
          'catalogo.sin_huella',
          'No hay huella publicada para verificar la descarga',
          { servicio: 'php', version: catalogo.version },
        );
      }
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

  async preparar(rama: string): Promise<ParchePreparado> {
    const plan = await this.plan(rama);
    if (plan.nueva === null) {
      throw new ErrorWolf('php.parche_sin_novedad', `PHP ${rama} ya está al día.`, { rama });
    }
    const nueva = plan.nueva;
    const carpeta = this.d.rutas.parchePhp(rama, nueva);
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
    const libres = await (this.d.espacioLibre ?? espacioLibreReal)(base);
    if (libres < necesarios) {
      throw new ErrorWolf(
        'php.parche_sin_espacio',
        `No hay espacio para preparar PHP ${nueva}: hacen falta ≈${mb(necesarios)} MB y quedan ${Math.floor(libres / 1048576)} MB.`,
        { necesarios: mb(necesarios), libres: Math.floor(libres / 1048576) },
      );
    }

    // Un parche preparado antes y ya superado por este no sirve: solo se guarda uno por delante.
    for (const g of await this.guardados(rama)) {
      if (g !== plan.anteriorGuardado && g !== nueva && masNueva(g, plan.actual)) {
        await rm(this.d.rutas.parchePhp(rama, g), { recursive: true, force: true });
      }
    }

    // Copia previa del php.ini (bytes tal cual: sin decodificar ni regenerar) y de sus marcas.
    const rutaIni = this.d.rutas.phpIni(rama);
    const bytesIni = await readFile(rutaIni).catch(() => null);
    const copia =
      bytesIni === null
        ? null
        : await copiaIni(this.d.rutas, rama, bytesIni, (this.d.ahora ?? (() => new Date()))());

    try {
      await this.d.instalador.instalar(version, { carpetaApartada: carpeta });
      const copiadas = bytesIni === null ? [] : await this.trasladarDll(rama, carpeta, bytesIni);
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

  /** Pasa a la carpeta del parche las DLL de terceros del php.ini que el zip no trae. */
  private async trasladarDll(rama: string, carpeta: string, bytesIni: Buffer): Promise<string[]> {
    const origen = path.join(this.d.rutas.bin('php', rama), 'ext');
    const destino = path.join(carpeta, 'ext');
    const ini = bytesIni.toString('latin1');
    const copiadas: string[] = [];
    const enParche = new Set(
      (await readdir(destino).catch(() => [] as string[])).map((n) => n.toLowerCase()),
    );
    await mkdir(destino, { recursive: true });
    for (const archivo of await this.dllsReferenciadas(ini, origen)) {
      if (enParche.has(archivo.toLowerCase())) continue;
      await copyFile(path.join(origen, archivo), path.join(destino, archivo));
      copiadas.push(archivo);
    }
    return copiadas;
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
    return this.d.cerrojos.con('php', () => this.intercambiarBajoCerrojo(rama, modo));
  }

  private async intercambiarBajoCerrojo(
    rama: string,
    modo: 'cambiar' | 'volver',
  ): Promise<ResultadoCambioParche> {
    const { rutas } = this.d;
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
    const carpetaDestino = rutas.parchePhp(rama, destino);
    const carpetaGuardada = rutas.parchePhp(rama, actual);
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
      if ((await this.d.procesosVivos(rama)).length > 0) {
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

    // 2) Intercambiar las carpetas, con la deshecha lista en una pila.
    const deshacer: (() => Promise<void>)[] = [];
    let arranqueIntentado = false;
    const mover = (de: string, a: string): Promise<void> =>
      renombrarConReintentos(
        de,
        a,
        this.d.renombrar ?? rename,
        this.d.intentosRenombrar ?? 150,
        this.d.esperar,
      );
    const rutaIni = existsSync(rutas.phpIni(rama)) ? rutas.phpIni(rama) : null;
    try {
      await mkdir(rutas.parchesPhp(rama), { recursive: true });
      await mover(carpetaBin, carpetaGuardada);
      deshacer.push(() => mover(carpetaGuardada, carpetaBin));
      await mover(carpetaDestino, carpetaBin);
      deshacer.push(() => mover(carpetaBin, carpetaDestino));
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
      if (habiaProcesos) {
        arranqueIntentado = true;
        await this.d.arrancarRama(rama);
      }
      const nuevoAnterior = modo === 'cambiar' ? actual : null;
      await (this.d.escribirEstado ?? escribirEstadoReal)(
        this.rutaEstado(rama),
        JSON.stringify({
          anterior: nuevoAnterior,
          nueva: destino,
          fecha: (this.d.ahora ?? (() => new Date()))().toISOString(),
        }),
      );
    } catch (e) {
      let fallos = 0;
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
        throw new ErrorWolf(
          'php.parche_no_revertido',
          `No se pudo cambiar PHP ${rama} ni volver atrás del todo: ${e instanceof Error ? e.message : String(e)}`,
          { rama },
        );
      }
      if (e instanceof ErrorWolf && e.codigo === 'php.parche_no_arranca') throw e;
      throw new ErrorWolf(
        'php.parche_revertido',
        `No se pudo cambiar PHP ${rama}; se deshizo todo: ${e instanceof Error ? e.message : String(e)}`,
        { rama },
      );
    }

    // 3) Solo se conserva UNA versión anterior: al cambiar, se borra la más antigua.
    let borrada: string | null = null;
    if (modo === 'cambiar' && anterior !== null && anterior !== actual) {
      await rm(rutas.parchePhp(rama, anterior), { recursive: true, force: true }).then(
        () => {
          borrada = anterior;
        },
        () => undefined,
      );
    }
    return { rama, anterior: actual, nueva: destino, reiniciado: habiaProcesos, borrada };
  }
}
