import { createHash, randomBytes } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { lstat, mkdir, readdir, readFile, rename, rm, statfs, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { EntradaAviso } from '../avisos/avisos';
import { ErrorWolf } from '../errores';
import { LARGO_MINIMO_FRASE, LlaveFrase } from '../perfiles/cifrado';
import type { InventarioBases, VolcadosBase } from '../perfiles/tipos';
import { comprobarCarpetaNube } from '../respaldoNube/respaldoNube';
import {
  escribirCopia,
  extraerCopia,
  RUTA_CONFIG,
  verificarCopia,
  type EntradaArchivo,
} from './archivo';
import { crearAlmacen, type Almacen } from './destinos';
import {
  datosAvisoFaltantes,
  leerFaltantes,
  MAX_FALTANTES,
  type FaltanteRespaldo,
} from './faltantes';
import { itemsDeNombres, leerNombre, nombreCopia, sello, sobrantes } from './nombres';
import { copiaPendiente, HORA_VALIDA, proximaFranja } from './programa';
import {
  ClienteRclone,
  codificarSeccion,
  decodificarSeccion,
  errorDeRclone,
  NUBE_CON_NAVEGADOR,
  TIPO_RCLONE,
  validarDestinoNube,
  type DepsNube,
  type EjecutarRclone,
  type SeccionNube,
} from './nube';
import { recopilarProyecto } from './recopilar';
import { validarCredencial, validarDestinoS3, type OpcionesClienteS3 } from './s3';
import {
  FRECUENCIAS_COPIA,
  LIMITES_CONSERVAR,
  SERVICIOS_CARPETA,
  SERVICIOS_NUBE_DIRECTA,
  type ServicioNubeDirecta,
  type AlcanceCopia,
  type BaseManifiesto,
  type ConfigCopias,
  type DestinoCopias,
  type EstadoCopias,
  type ItemCopia,
  type ManifiestoCopia,
  type OpcionesRestaurarCopia,
  type OrigenCopia,
  type ProyectoManifiesto,
  type ResultadoCopia,
  type ResultadoRestaurarCopia,
  type ResultadoUltimaCopia,
  type SecretosCopias,
  type VistaPreviaRestaurar,
} from './tipos';

/**
 * Copias de seguridad (G3d): una copia por archivo (zip con manifiesto y SHA-256, cifrado con
 * AES-256-GCM y clave de scrypt si hay contraseña) en una carpeta sincronizada o en S3.
 *
 * - Nunca dos copias a la vez (cerrojo); el programador vive dentro de la app con un temporizador
 *   `unref` que se para al cerrar, y una franja que pasó con la app cerrada se copia al abrir.
 * - Las bases solo se vuelcan de instancias de WolfCore Dev encendidas (nunca de un servidor ajeno)
 *   y solo se restauran en ellas, tras confirmación y con su instantánea previa.
 * - Restaurar nunca escribe encima de nada: los proyectos van a carpetas nuevas.
 * - Los fallos van a la campana (y de ahí a Telegram si está configurado) solo con su código.
 */

export interface DepsCopias {
  rutas: { base: string; tmp(): string };
  /** `run/copias.json`: última copia, intentos del programador (sin secretos). */
  archivoEstado: string;
  leerConfig(): Promise<ConfigCopias>;
  guardarConfig(c: ConfigCopias): Promise<void>;
  /** Id anónimo y estable de este equipo (8 hexadecimales). */
  equipo(): Promise<string>;
  versionApp(): string;
  sitios(): Promise<{ id: string; nombre: string; carpeta: string }[]>;
  /** Bases (no del sistema) de las instancias de WolfCore Dev encendidas. */
  basesParaExportar(): Promise<{ instancia: string; base: string }[]>;
  /** Lo mismo, más las instancias de las que ahora no se puede volcar nada (apagadas o sin respuesta). */
  inventarioBases?(): Promise<InventarioBases>;
  /** Base del proyecto en una instancia de WolfCore Dev encendida (o null). */
  baseDeProyecto(sitioId: string): Promise<{ instancia: string; base: string } | null>;
  volcarBase(instancia: string, base: string, carpeta: string): Promise<VolcadosBase>;
  /** Exporta la configuración sin secretos (un `.wolfperfil` sin bases ni CA) a `destino`. */
  exportarConfig(destino: string): Promise<void>;
  /** Instancias SQL de WolfCore Dev (id `servicio@clave`) y si están encendidas. */
  instancias(): Promise<{ id: string; servicio: string; encendida: boolean }[]>;
  basesDe(instancia: string): Promise<string[]>;
  instantaneaPrevia(instancia: string, base: string): Promise<void>;
  restaurarBase(
    instancia: string,
    archivos: VolcadosBase,
    base: string,
    o: { existe: boolean },
  ): Promise<void>;
  secretos(): SecretosCopias | null;
  avisar(a: EntradaAviso): void;
  emitir(e: EstadoCopias): void;
  reloj?: () => Date;
  /** Detector de marcadores «solo en la nube» (plataforma); null o ausente si no hay. */
  soloNube?: () => Promise<((ruta: string) => boolean) | null>;
  /** Bytes libres en la unidad de `ruta` (por omisión `statfs`; pruebas). */
  espacioLibre?: (ruta: string) => Promise<number>;
  opcionesS3?: OpcionesClienteS3;
  /** rclone del catálogo (copias en la nube con la cuenta de la persona). */
  nube?: {
    /** Ruta de rclone instalado y sin cambios; lanza `copias.nube_sin_programa` si no. */
    ejecutable(): Promise<string>;
    ejecutar?: EjecutarRclone;
    alNacer?: (pid: number) => void;
  };
  limites?: { maxArchivos: number; maxBytes: number };
}

interface EstadoArchivo {
  ultima: ResultadoUltimaCopia | null;
  ultimaCorrecta: string | null;
  /** Último intento del programador (ISO). */
  intento: string | null;
  /** Desde cuándo rige el programa actual (ISO). */
  desde: string | null;
}

const ESTADO_VACIO: EstadoArchivo = {
  ultima: null,
  ultimaCorrecta: null,
  intento: null,
  desde: null,
};

const LIMITES = { maxArchivos: 500_000, maxBytes: 100 * 1024 * 1024 * 1024 };
const PREFIJO_TMP = 'copias-';
/** Primera mirada del programador tras abrir (no compite con el arranque de los servicios). */
const ESPERA_INICIAL_MS = 60_000;
const ESPERA_MAXIMA_MS = 30 * 60_000;
const ESPERA_MINIMA_MS = 30_000;
const LARGO_MAXIMO_CONTRASENA = 1024;
/** Margen sobre el tamaño listado al bajar una copia y al pedir espacio libre. */
const MARGEN_DESCARGA = 1024 * 1024;

async function espacioLibreReal(ruta: string): Promise<number> {
  const s = await statfs(ruta);
  return Number(s.bavail) * Number(s.bsize);
}

const esIso = (v: unknown): v is string => typeof v === 'string' && !Number.isNaN(Date.parse(v));
const quitar = (r: string): Promise<void> =>
  rm(r, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 }).catch(() => undefined);

/** Código del catálogo de un error (nunca su texto): lo que va al estado, la campana y Telegram. */
function codigoDe(e: unknown): string {
  return e instanceof ErrorWolf ? e.codigo : 'copias.fallo';
}

async function huellas(archivo: string): Promise<{ sha256: string; md5: string }> {
  const s = createHash('sha256');
  const m = createHash('md5');
  for await (const t of createReadStream(archivo)) {
    s.update(t as Buffer);
    m.update(t as Buffer);
  }
  return { sha256: s.digest('hex'), md5: m.digest('hex') };
}
const sha256 = async (a: string): Promise<string> => (await huellas(a)).sha256;

export function validarContrasena(v: unknown): string {
  if (typeof v !== 'string' || v.length > LARGO_MAXIMO_CONTRASENA || /[\r\n\0]/.test(v)) {
    throw new ErrorWolf('copias.contrasena_debil', 'La contraseña no es válida.', {
      minimo: LARGO_MINIMO_FRASE,
    });
  }
  if ([...v].length < LARGO_MINIMO_FRASE) {
    throw new ErrorWolf(
      'copias.contrasena_debil',
      `La contraseña debe tener al menos ${LARGO_MINIMO_FRASE} caracteres.`,
      { minimo: LARGO_MINIMO_FRASE },
    );
  }
  return v;
}

interface Preparada {
  id: string;
  dir: string;
  zip: string;
  nombre: string;
  manifiesto: ManifiestoCopia;
}

export interface OpcionesCopia {
  origen: OrigenCopia;
  /** Solo este proyecto (menú de la tarjeta). */
  sitioId?: string;
  /** Solo esta base (diálogo Respaldar). */
  base?: { instancia: string; base: string };
  /** Contraseña de esta vez (si no se recordó). Nunca se guarda aquí. */
  contrasena?: string;
}

export class ServicioCopias {
  private enCurso = false;
  private temporizador: NodeJS.Timeout | null = null;
  private detenido = false;
  private preparada: Preparada | null = null;
  /** Hay una restauración en marcha: nadie puede borrar ni cambiar la copia preparada. */
  private restaurando = false;
  private colaEstado: Promise<unknown> = Promise.resolve();

  constructor(private readonly d: DepsCopias) {}

  private ahora(): Date {
    return this.d.reloj?.() ?? new Date();
  }

  /* ───────────── Estado ───────────── */

  private async leerEstado(): Promise<EstadoArchivo> {
    try {
      const o = JSON.parse(await readFile(this.d.archivoEstado, 'utf8')) as Record<string, unknown>;
      const u = o['ultima'] as Record<string, unknown> | null;
      const ultima: ResultadoUltimaCopia | null =
        u && typeof u === 'object' && esIso(u['fecha']) && typeof u['ok'] === 'boolean'
          ? {
              fecha: u['fecha'],
              ok: u['ok'],
              origen: (['manual', 'programada', 'proyecto', 'respaldar'] as const).includes(
                u['origen'] as OrigenCopia,
              )
                ? (u['origen'] as OrigenCopia)
                : 'manual',
              alcance: (['completa', 'proyecto', 'base'] as const).includes(
                u['alcance'] as AlcanceCopia,
              )
                ? (u['alcance'] as AlcanceCopia)
                : 'completa',
              nombre:
                typeof u['nombre'] === 'string' && leerNombre(u['nombre']) ? u['nombre'] : null,
              bytes: typeof u['bytes'] === 'number' ? u['bytes'] : null,
              codigo:
                typeof u['codigo'] === 'string' && /^[a-z_]+\.[a-z0-9_]+$/.test(u['codigo'])
                  ? u['codigo']
                  : null,
              faltantes: leerFaltantes(u['faltantes']),
            }
          : null;
      return {
        ultima,
        ultimaCorrecta: esIso(o['ultimaCorrecta']) ? o['ultimaCorrecta'] : null,
        intento: esIso(o['intento']) ? o['intento'] : null,
        desde: esIso(o['desde']) ? o['desde'] : null,
      };
    } catch {
      return { ...ESTADO_VACIO };
    }
  }

  /** Cambia el estado guardado (una escritura a la vez, atómica). */
  private cambiarEstado(f: (e: EstadoArchivo) => void): Promise<void> {
    const r = this.colaEstado.then(async () => {
      const e = await this.leerEstado();
      f(e);
      await mkdir(path.dirname(this.d.archivoEstado), { recursive: true });
      const tmp = `${this.d.archivoEstado}.${randomBytes(4).toString('hex')}.tmp`;
      await writeFile(tmp, JSON.stringify(e, null, 2), 'utf8');
      await rename(tmp, this.d.archivoEstado).catch(async (x: unknown) => {
        await rm(tmp, { force: true });
        throw x;
      });
    });
    this.colaEstado = r.catch(() => undefined);
    return r;
  }

  async estado(): Promise<EstadoCopias> {
    const config = await this.d.leerConfig();
    const e = await this.leerEstado();
    const s = this.d.secretos();
    return {
      config,
      s3: { claveGuardada: !!s?.hay('s3-clave'), secretaGuardada: !!s?.hay('s3-secreta') },
      nube: { servicio: await this.servicioConectado() },
      contrasenaRecordada: !!s?.hay('contrasena'),
      secretosDisponibles: !!s?.disponible(),
      enCurso: this.enCurso,
      ultima: e.ultima,
      ultimaCorrecta: e.ultimaCorrecta,
      proxima:
        config.destino === null
          ? null
          : (proximaFranja(config, this.ahora())?.toISOString() ?? null),
    };
  }

  private async avisarEstado(): Promise<void> {
    try {
      this.d.emitir(await this.estado());
    } catch {
      // sin estado no se avisa
    }
  }

  /* ───────────── Configuración y secretos ───────────── */

  /** Valida un destino (la carpeta debe existir y no ser la de datos; S3 con HTTPS). */
  async validarDestino(destino: unknown): Promise<DestinoCopias> {
    const x = destino as Partial<DestinoCopias> | null;
    if (x?.tipo === 'carpeta') {
      const servicio = SERVICIOS_CARPETA.includes(x.servicio as never) ? x.servicio! : 'otra';
      const ruta = await comprobarCarpetaNube(x.ruta, this.d.rutas.base);
      return { tipo: 'carpeta', servicio, ruta };
    }
    if (x?.tipo === 's3') return validarDestinoS3(x);
    if (x?.tipo === 'nube') return validarDestinoNube(x);
    throw new ErrorWolf('copias.sin_destino', 'Elija dónde guardar las copias.');
  }

  /** Guarda los cambios (validados aquí también). Cambiar el programa reinicia su «desde». */
  async guardarConfig(cambios: Partial<ConfigCopias>): Promise<EstadoCopias> {
    const previa = await this.d.leerConfig();
    const c: ConfigCopias = { ...previa, incluir: { ...previa.incluir } };
    if (cambios.destino !== undefined) {
      c.destino = cambios.destino === null ? null : await this.validarDestino(cambios.destino);
    }
    if (cambios.incluir !== undefined) {
      for (const k of ['proyectos', 'git', 'bases', 'config'] as const) {
        const v = cambios.incluir[k];
        if (typeof v === 'boolean') c.incluir[k] = v;
      }
    }
    if (cambios.frecuencia !== undefined && FRECUENCIAS_COPIA.includes(cambios.frecuencia)) {
      c.frecuencia = cambios.frecuencia;
    }
    if (cambios.hora !== undefined && HORA_VALIDA.test(cambios.hora)) c.hora = cambios.hora;
    if (
      cambios.dia !== undefined &&
      Number.isInteger(cambios.dia) &&
      cambios.dia >= 0 &&
      cambios.dia <= 6
    ) {
      c.dia = cambios.dia;
    }
    if (cambios.conservar !== undefined && Number.isInteger(cambios.conservar)) {
      c.conservar = Math.min(
        LIMITES_CONSERVAR.maximo,
        Math.max(LIMITES_CONSERVAR.minimo, cambios.conservar),
      );
    }
    if (typeof cambios.cifrar === 'boolean') c.cifrar = cambios.cifrar;
    await this.d.guardarConfig(c);
    if (c.frecuencia !== previa.frecuencia || c.hora !== previa.hora || c.dia !== previa.dia) {
      const desde = this.ahora().toISOString();
      await this.cambiarEstado((e) => {
        e.desde = desde;
      });
    }
    // Sin cifrado, una contraseña recordada no sirve para nada: se borra.
    if (!c.cifrar && previa.cifrar)
      await this.d
        .secretos()
        ?.borrar('contrasena')
        .catch(() => undefined);
    const r = await this.estado();
    this.d.emitir(r);
    return r;
  }

  private secretos(): SecretosCopias {
    const s = this.d.secretos();
    if (!s || !s.disponible()) {
      throw new ErrorWolf(
        'copias.sin_cifrado_sistema',
        'No se pueden guardar claves en este equipo.',
      );
    }
    return s;
  }

  async guardarClavesS3(o: { clave?: string; secreta?: string }): Promise<void> {
    const s = this.secretos();
    if (o.clave !== undefined) await s.guardar('s3-clave', validarCredencial(o.clave, 'clave'));
    if (o.secreta !== undefined)
      await s.guardar('s3-secreta', validarCredencial(o.secreta, 'secreta'));
    await this.avisarEstado();
  }

  async borrarClavesS3(): Promise<void> {
    const s = this.d.secretos();
    await s?.borrar('s3-clave');
    await s?.borrar('s3-secreta');
    await this.avisarEstado();
  }

  /** «Recordar» la contraseña: cifrada en el almacén de secretos del sistema. */
  async recordarContrasena(valor: string): Promise<void> {
    await this.secretos().guardar('contrasena', validarContrasena(valor));
    await this.avisarEstado();
  }

  async olvidarContrasena(): Promise<void> {
    await this.d.secretos()?.borrar('contrasena');
    await this.avisarEstado();
  }

  /* ───────────── Nube con la cuenta de la persona (rclone) ───────────── */

  private async seccionNube(): Promise<SeccionNube | null> {
    const s = this.d.secretos();
    if (!s?.hay('nube')) return null;
    try {
      return decodificarSeccion(await s.leer('nube'));
    } catch {
      throw new ErrorWolf('copias.clave_ilegible', 'No se pudo leer la sesión de la nube.');
    }
  }

  /** Qué servicio tiene la cuenta conectada (sin leer la sesión si no hay ninguna). */
  private async servicioConectado(): Promise<ServicioNubeDirecta | null> {
    const seccion = await this.seccionNube().catch(() => null);
    if (!seccion) return null;
    return SERVICIOS_NUBE_DIRECTA.find((x) => TIPO_RCLONE[x] === seccion['type']) ?? null;
  }

  private depsNube(): DepsNube | undefined {
    const n = this.d.nube;
    if (!n) return undefined;
    return {
      ejecutable: () => n.ejecutable(),
      leerSeccion: () => this.seccionNube(),
      guardarSeccion: async (x) => {
        await this.secretos().guardar('nube', codificarSeccion(x));
      },
      tmp: () => this.d.rutas.tmp(),
      ...(n.ejecutar ? { ejecutar: n.ejecutar } : {}),
      ...(n.alNacer ? { alNacer: n.alNacer } : {}),
    };
  }

  private conectando: AbortController | null = null;

  /**
   * Conecta la cuenta de la nube. Google Drive, OneDrive, Dropbox, pCloud y Box: inicio de sesión
   * en el navegador (página oficial del servicio). MEGA: usuario y contraseña, que se comprueban
   * antes de guardarlos. Sustituye a la cuenta que hubiera.
   */
  async conectarNube(
    servicio: unknown,
    credenciales?: { usuario: string; clave: string },
  ): Promise<EstadoCopias> {
    if (!SERVICIOS_NUBE_DIRECTA.includes(servicio as ServicioNubeDirecta)) {
      throw new ErrorWolf('copias.sin_destino', 'Elija dónde guardar las copias.');
    }
    const sv = servicio as ServicioNubeDirecta;
    const deps = this.depsNube();
    if (!deps) throw new ErrorWolf('copias.nube_sin_programa', 'Falta el programa de la nube.');
    const almacen = this.secretos();
    if (this.conectando) throw new ErrorWolf('copias.en_curso', 'Ya se está conectando.');
    const control = new AbortController();
    this.conectando = control;
    try {
      const cliente = new ClienteRclone(deps);
      let seccion: SeccionNube;
      if (NUBE_CON_NAVEGADOR.has(sv)) {
        seccion = await cliente.conectarConNavegador(sv, control.signal);
      } else {
        const usuario = credenciales?.usuario.trim() ?? '';
        const clave = credenciales?.clave ?? '';
        if (!/^[^\s@]{1,128}@[^\s@]{1,125}$/.test(usuario) || !clave || clave.length > 256) {
          throw new ErrorWolf(
            'copias.nube_sesion',
            'Escriba el correo y la contraseña de la cuenta.',
          );
        }
        seccion = await cliente.seccionConClave(sv, usuario, clave);
        // Se comprueba la cuenta ANTES de guardarla: un dato mal escrito no queda guardado.
        const prueba = new ClienteRclone({
          ...deps,
          leerSeccion: async () => seccion,
          guardarSeccion: async (x) => {
            seccion = x;
          },
        });
        const r = await prueba.orden(
          ['lsjson', 'wolf:', '--dirs-only', '--max-depth', '1'],
          60_000,
          control.signal,
        );
        if (r.codigo !== 0) {
          throw errorDeRclone(r);
        }
      }
      await almacen.guardar('nube', codificarSeccion(seccion));
    } finally {
      this.conectando = null;
    }
    const r = await this.estado();
    this.d.emitir(r);
    return r;
  }

  /** Corta un inicio de sesión en curso (cierra el rclone que espera al navegador). */
  cancelarConexionNube(): void {
    this.conectando?.abort();
  }

  /** Olvida la sesión de la nube de este equipo (las copias de la nube no se tocan). */
  async desconectarNube(): Promise<EstadoCopias> {
    await this.d.secretos()?.borrar('nube');
    const r = await this.estado();
    this.d.emitir(r);
    return r;
  }

  private async almacen(destino: DestinoCopias): Promise<Almacen> {
    const nube = this.depsNube();
    return crearAlmacen(destino, {
      ...(nube ? { nube } : {}),
      baseDatos: this.d.rutas.base,
      sha256,
      credenciales: async () => {
        const s = this.d.secretos();
        if (!s) return null;
        let clave: string | null;
        let secreta: string | null;
        try {
          [clave, secreta] = await Promise.all([s.leer('s3-clave'), s.leer('s3-secreta')]);
        } catch {
          throw new ErrorWolf('copias.clave_ilegible', 'No se pudieron leer las claves guardadas.');
        }
        return clave && secreta ? { clave, secreta } : null;
      },
      ...(this.d.opcionesS3 ? { opcionesS3: this.d.opcionesS3 } : {}),
    });
  }

  /** «Probar conexión»: el destino dado (aún sin guardar) o el guardado. */
  async probar(destino?: unknown): Promise<void> {
    const d =
      destino === undefined
        ? (await this.d.leerConfig()).destino
        : await this.validarDestino(destino);
    if (!d) throw new ErrorWolf('copias.sin_destino', 'Elija dónde guardar las copias.');
    await (await this.almacen(d)).probar();
  }

  async listar(): Promise<ItemCopia[]> {
    const c = await this.d.leerConfig();
    if (!c.destino) return [];
    const lista = await (await this.almacen(c.destino)).listar();
    return itemsDeNombres(lista, await this.d.equipo());
  }

  /* ───────────── Hacer una copia ───────────── */

  private async contrasena(c: ConfigCopias, dada: string | undefined): Promise<string | null> {
    if (!c.cifrar) return null;
    if (dada !== undefined) return validarContrasena(dada);
    let guardada: string | null = null;
    try {
      guardada = (await this.d.secretos()?.leer('contrasena')) ?? null;
    } catch {
      throw new ErrorWolf('copias.clave_ilegible', 'No se pudo leer la contraseña recordada.');
    }
    if (!guardada) {
      throw new ErrorWolf('copias.contrasena_requerida', 'Escriba la contraseña de las copias.');
    }
    return guardada;
  }

  private async trabajo(): Promise<string> {
    await mkdir(this.d.rutas.tmp(), { recursive: true });
    const dir = path.join(this.d.rutas.tmp(), `${PREFIJO_TMP}${randomBytes(6).toString('hex')}`);
    await mkdir(dir);
    return dir;
  }

  /** Hace una copia y la sube. Lanza el error del catálogo si falla (y lo apunta y avisa). */
  async hacerCopia(o: OpcionesCopia): Promise<ResultadoCopia> {
    if (this.enCurso) throw new ErrorWolf('copias.en_curso', 'Ya hay una copia en curso.');
    this.enCurso = true;
    const alcance: AlcanceCopia = o.sitioId ? 'proyecto' : o.base ? 'base' : 'completa';
    const fecha = this.ahora();
    await this.avisarEstado();
    let dir: string | null = null;
    try {
      const c = await this.d.leerConfig();
      if (!c.destino) throw new ErrorWolf('copias.sin_destino', 'Elija dónde guardar las copias.');
      const contrasena = await this.contrasena(c, o.contrasena);
      const almacen = await this.almacen(c.destino);
      dir = await this.trabajo();
      const { entradas, proyectos, bases, config, omitidos, faltantes, soloNube } =
        await this.reunir(c, o, dir);
      // Una copia a la que le falta algo de lo pedido lo lleva en el nombre y no cuenta como
      // correcta.
      const incompleta = faltantes.length > 0;
      if (entradas.length === 0) {
        throw new ErrorWolf('copias.nada_que_copiar', 'No hay nada que copiar con lo elegido.');
      }
      const equipo = await this.d.equipo();
      // El nombre va dentro del manifiesto: al restaurar se comprueba que el archivo es ese.
      const existentes = await almacen.listar();
      const nombre = nombreCopia(
        fecha,
        equipo,
        alcance,
        contrasena !== null,
        new Set(existentes.map((x) => x.nombre)),
        incompleta,
      );
      const zip = path.join(dir, 'copia.zip');
      await escribirCopia(zip, entradas, {
        nombre,
        fecha: fecha.toISOString(),
        app: this.d.versionApp(),
        equipo,
        alcance,
        proyectos,
        bases,
        config,
      });
      let final = zip;
      if (contrasena) {
        final = path.join(dir, 'copia.wolfcopia');
        const llave = new LlaveFrase(contrasena);
        try {
          await llave.cifrarArchivo(zip, final);
        } finally {
          llave.olvidar();
        }
        await rm(zip, { force: true });
      }
      const h = await huellas(final);
      const bytes = (await lstat(final)).size;
      await almacen.subir(final, nombre, h);
      // Rotación: solo tras subir, solo las propias de este alcance y nunca la recién hecha.
      const nombres = [...existentes.map((x) => x.nombre), nombre];
      let borradas = 0;
      for (const viejo of sobrantes(nombres, {
        equipo,
        alcance,
        conservar: c.conservar,
        ahora: fecha,
        recien: nombre,
      })) {
        await almacen.borrar(viejo).then(
          () => borradas++,
          () => undefined,
        );
      }
      const propias = nombres.filter((n) => {
        const l = leerNombre(n);
        return l && l.equipo === equipo && l.alcance === alcance;
      }).length;
      await this.cambiarEstado((e) => {
        e.ultima = {
          fecha: fecha.toISOString(),
          ok: true,
          origen: o.origen,
          alcance,
          nombre,
          bytes,
          codigo: null,
          faltantes: faltantes.slice(0, MAX_FALTANTES),
        };
        if (!incompleta) e.ultimaCorrecta = fecha.toISOString();
      });
      if (incompleta) {
        // Qué faltó y por qué: la ventana lo detalla y dice cómo resolverlo.
        this.d.avisar({
          nivel: 'aviso',
          tipo: 'copia-seguridad',
          codigo: 'avisos.copia_incompleta',
          datos: { ...datosAvisoFaltantes(faltantes), fuente: `copia:${nombre}` },
          accion: { ruta: 'ajustes', foco: 'copias' },
        });
      }
      return {
        nombre,
        bytes,
        copias: propias - borradas,
        borradas,
        omitidos,
        faltantes,
        soloNube,
      };
    } catch (e) {
      const codigo = codigoDe(e);
      await this.cambiarEstado((x) => {
        x.ultima = {
          fecha: fecha.toISOString(),
          ok: false,
          origen: o.origen,
          alcance,
          nombre: null,
          bytes: null,
          codigo,
          faltantes: [],
        };
      }).catch(() => undefined);
      // Solo el código y el origen: nunca rutas, nombres de bases ni el texto del error.
      this.d.avisar({
        nivel: 'error',
        tipo: 'copia-seguridad',
        codigo: 'avisos.copia_fallida',
        datos: { motivo: codigo, origen: o.origen },
        accion: { ruta: 'ajustes', foco: 'copias' },
      });
      throw e instanceof ErrorWolf
        ? e
        : new ErrorWolf('copias.fallo', 'No se pudo hacer la copia.', undefined, { cause: e });
    } finally {
      if (dir) await quitar(dir);
      this.enCurso = false;
      await this.avisarEstado();
    }
  }

  /** Reúne lo que entra en la copia (proyectos, volcados y configuración) en `dir`. */
  private async reunir(
    c: ConfigCopias,
    o: OpcionesCopia,
    dir: string,
  ): Promise<{
    entradas: EntradaArchivo[];
    proyectos: ProyectoManifiesto[];
    bases: BaseManifiesto[];
    config: boolean;
    omitidos: string[];
    faltantes: FaltanteRespaldo[];
    soloNube: number;
  }> {
    const limites = this.d.limites ?? LIMITES;
    const entradas: EntradaArchivo[] = [];
    const proyectos: ProyectoManifiesto[] = [];
    const bases: BaseManifiesto[] = [];
    const omitidos: string[] = [];
    const faltantes: FaltanteRespaldo[] = [];
    let soloNube = 0;
    const completa = !o.sitioId && !o.base;
    const evitar = [this.d.rutas.base];
    if (c.destino?.tipo === 'carpeta') evitar.push(c.destino.ruta);

    // Proyectos
    if (o.sitioId || (completa && c.incluir.proyectos)) {
      const sitios = (await this.d.sitios()).filter((s) => !o.sitioId || s.id === o.sitioId);
      if (o.sitioId && sitios.length === 0) {
        throw new ErrorWolf('copias.proyecto_sin_carpeta', 'La carpeta del proyecto no existe.');
      }
      let total = 0;
      const detector = (await this.d.soloNube?.().catch(() => null)) ?? null;
      for (const s of sitios) {
        if (!/^[a-z0-9][a-z0-9-]{0,127}$/.test(s.id)) continue;
        try {
          const r = await recopilarProyecto(s.carpeta, {
            git: c.incluir.git,
            temporal: path.join(dir, 'git', s.id),
            soloNube: detector,
            evitar,
            maxArchivos: limites.maxArchivos - entradas.length,
            maxBytes: limites.maxBytes - total,
          });
          total += r.bytes;
          soloNube += r.soloNube;
          for (const a of r.archivos)
            entradas.push({ ruta: `proyectos/${s.id}/${a.rel}`, abs: a.abs });
          proyectos.push({
            id: s.id,
            nombre: (s.nombre || s.id).slice(0, 200),
            archivos: r.archivos.length,
            bytes: r.bytes,
          });
        } catch (e) {
          if (o.sitioId || (e instanceof ErrorWolf && e.codigo === 'copias.demasiado_grande'))
            throw e;
          omitidos.push(`proyecto:${s.id}`);
          faltantes.push({ motivo: 'proyecto_ilegible', proyecto: s.id });
        }
      }
    }

    // Bases (solo de instancias de WolfCore Dev encendidas)
    let paraVolcar: { instancia: string; base: string }[] = [];
    if (o.base) paraVolcar = [o.base];
    else if (o.sitioId && c.incluir.bases) {
      const b = await this.d.baseDeProyecto(o.sitioId).catch(() => null);
      if (b) paraVolcar = [b];
    } else if (completa && c.incluir.bases) {
      // Lo que no se puede volcar (instancia apagada, lista que no llega) se apunta: no se calla.
      try {
        const inventario = this.d.inventarioBases
          ? await this.d.inventarioBases()
          : { bases: await this.d.basesParaExportar(), sinVolcar: [] };
        paraVolcar = inventario.bases;
        for (const s of inventario.sinVolcar) {
          omitidos.push(`instancia:${s.instancia}`);
          faltantes.push({
            motivo: s.motivo === 'sin_lista' ? 'sin_lista' : 'instancia_apagada',
            instancia: s.instancia,
          });
        }
      } catch {
        omitidos.push('bases');
        faltantes.push({ motivo: 'inventario_fallo' });
      }
    }
    let n = 0;
    for (const b of paraVolcar) {
      const carpeta = path.join(dir, 'bases', String(n++));
      try {
        const v = await this.d.volcarBase(b.instancia, b.base, carpeta);
        const raiz = `bases/${b.instancia}/${b.base}`;
        if ('volcado' in v) {
          entradas.push({ ruta: `${raiz}/volcado.dump`, abs: v.volcado });
          bases.push({ ...b, formato: 'dump' });
        } else {
          entradas.push({ ruta: `${raiz}/esquema.sql`, abs: v.esquema });
          entradas.push({ ruta: `${raiz}/datos.sql`, abs: v.datos });
          bases.push({ ...b, formato: 'sql' });
        }
      } catch (e) {
        if (o.base) throw e;
        omitidos.push(`base:${b.instancia}/${b.base}`);
        faltantes.push({ motivo: 'volcado_fallo', instancia: b.instancia, base: b.base });
      }
    }

    // Configuración sin secretos
    let config = false;
    if (completa && c.incluir.config) {
      const perfil = path.join(dir, 'perfil.wolfperfil');
      try {
        await this.d.exportarConfig(perfil);
        entradas.push({ ruta: RUTA_CONFIG, abs: perfil });
        config = true;
      } catch {
        omitidos.push('config');
        faltantes.push({ motivo: 'config_fallo' });
      }
    }
    return { entradas, proyectos, bases, config, omitidos, faltantes, soloNube };
  }

  /* ───────────── Restaurar ───────────── */

  /**
   * Baja (o copia) la copia a una carpeta de trabajo, la descifra si hace falta, la verifica
   * entera (rutas y SHA-256 del manifiesto) y devuelve lo que se puede restaurar. Nada se extrae.
   */
  async prepararRestauracion(
    nombre: string,
    contrasenaDada?: string,
    o: { aceptarSinCifrar?: boolean } = {},
  ): Promise<VistaPreviaRestaurar> {
    const leido = leerNombre(nombre);
    if (!leido) throw new ErrorWolf('copias.no_encontrada', 'La copia no existe.');
    const c = await this.d.leerConfig();
    if (!c.destino) throw new ErrorWolf('copias.sin_destino', 'Elija dónde guardar las copias.');
    // Con el cifrado activo, una copia sin cifrar pudo dejarla cualquiera que escriba en el
    // destino: solo se abre con una confirmación aparte y explícita.
    if (c.cifrar && !leido.cifrada && o.aceptarSinCifrar !== true) {
      throw new ErrorWolf(
        'copias.sin_cifrar',
        'Esta copia no está cifrada: no se puede comprobar su origen.',
      );
    }
    if (this.restaurando) {
      throw new ErrorWolf('copias.en_curso', 'Hay una restauración en curso.');
    }
    await this.descartar();
    const dir = await this.trabajo();
    try {
      const almacen = await this.almacen(c.destino);
      const bajada = path.join(dir, 'bajada');
      // Tope: el tamaño que dio el listado (más un margen); hace falta espacio para bajarla y
      // descifrarla en la carpeta de trabajo.
      const item = (await almacen.listar()).find((x) => x.nombre === nombre);
      if (!item) throw new ErrorWolf('copias.no_encontrada', 'La copia no existe.');
      await this.exigirEspacio(dir, item.bytes * 2);
      await almacen.bajar(nombre, bajada, item.bytes + MARGEN_DESCARGA);
      let zip = bajada;
      if (leido.cifrada) {
        let contrasena = contrasenaDada;
        if (contrasena === undefined) {
          contrasena =
            (await this.d
              .secretos()
              ?.leer('contrasena')
              .catch(() => null)) ?? undefined;
        }
        if (!contrasena) {
          throw new ErrorWolf(
            'copias.contrasena_requerida',
            'Escriba la contraseña de las copias.',
          );
        }
        zip = path.join(dir, 'copia.zip');
        const llave = new LlaveFrase(contrasena);
        try {
          await llave.descifrarArchivo(bajada, zip, LIMITES.maxBytes + 64 * 1024 * 1024);
        } catch (e) {
          if (e instanceof ErrorWolf && e.codigo === 'perfiles.danado') {
            throw new ErrorWolf('copias.copia_danada', 'La copia está dañada o fue modificada.');
          }
          // Sin la contraseña correcta (o con el archivo cambiado: GCM no los distingue) no se restaura.
          throw new ErrorWolf('copias.contrasena_incorrecta', 'La contraseña no es correcta.');
        } finally {
          llave.olvidar();
        }
        await rm(bajada, { force: true });
      }
      const m = await verificarCopia(zip);
      // El manifiesto debe describir ESTE archivo: nombre, fecha, alcance y equipo.
      if (
        m.nombre !== nombre ||
        m.equipo !== leido.equipo ||
        m.alcance !== leido.alcance ||
        sello(new Date(m.fecha)) !== sello(leido.fecha)
      ) {
        throw new ErrorWolf(
          'copias.nombre_no_coincide',
          'La copia no corresponde al archivo: no se restaura.',
        );
      }
      const id = randomBytes(8).toString('hex');
      this.preparada = { id, dir, zip, nombre, manifiesto: m };
      return await this.vistaPrevia(this.preparada, leido.cifrada);
    } catch (e) {
      await quitar(dir);
      throw e;
    }
  }

  private async vistaPrevia(p: Preparada, cifrada: boolean): Promise<VistaPreviaRestaurar> {
    const m = p.manifiesto;
    const sitios = new Set((await this.d.sitios()).map((s) => s.id));
    const instancias = await this.d.instancias().catch(() => []);
    const bases: VistaPreviaRestaurar['bases'] = [];
    for (const b of m.bases) {
      const inst = instancias.find((i) => i.id === b.instancia);
      const lista = inst?.encendida ? await this.d.basesDe(b.instancia).catch(() => []) : [];
      bases.push({ ...b, instanciaLista: !!inst?.encendida, existe: lista.includes(b.base) });
    }
    return {
      id: p.id,
      nombre: p.nombre,
      fecha: m.fecha,
      alcance: m.alcance,
      cifrada,
      proyectos: m.proyectos.map((x) => ({ ...x, existeSitio: sitios.has(x.id) })),
      bases,
      config: m.config,
      archivos: m.archivos.length,
      bytes: m.archivos.reduce((s, a) => s + a.bytes, 0),
    };
  }

  /**
   * Restaura lo elegido de la copia preparada. `confirmado` debe ser exactamente `true`. Los
   * proyectos y la configuración van a carpetas y archivos NUEVOS dentro de `carpeta` (si ya
   * existen, no se toca nada); las bases solo en su instancia de WolfCore Dev, encendida, con
   * instantánea previa si la base ya existía.
   */
  async restaurar(o: OpcionesRestaurarCopia): Promise<ResultadoRestaurarCopia> {
    if (this.restaurando) {
      throw new ErrorWolf('copias.en_curso', 'Hay una restauración en curso.');
    }
    this.restaurando = true;
    try {
      return await this.restaurarConCerrojo(o);
    } finally {
      this.restaurando = false;
    }
  }

  private async restaurarConCerrojo(o: OpcionesRestaurarCopia): Promise<ResultadoRestaurarCopia> {
    if (o.confirmado !== true) {
      throw new ErrorWolf('copias.confirmacion', 'Confirme la restauración.');
    }
    const p = this.preparada;
    if (!p || p.id !== o.id) throw new ErrorWolf('copias.no_preparada', 'Vuelva a abrir la copia.');
    const m = p.manifiesto;
    const proyectos = m.proyectos.filter((x) => o.proyectos.includes(x.id));
    const bases = m.bases.filter((x) =>
      o.bases.some((b) => b.instancia === x.instancia && b.base === x.base),
    );
    if (
      proyectos.length !== o.proyectos.length ||
      bases.length !== o.bases.length ||
      (o.config && !m.config)
    ) {
      throw new ErrorWolf('copias.no_preparada', 'Vuelva a abrir la copia.');
    }
    if (proyectos.length === 0 && bases.length === 0 && !o.config) {
      throw new ErrorWolf('copias.nada_que_restaurar', 'Elija qué restaurar.');
    }
    const necesitaCarpeta = proyectos.length > 0 || o.config;
    let carpeta: string | null = null;
    if (necesitaCarpeta) {
      if (typeof o.carpeta !== 'string' || !path.isAbsolute(o.carpeta)) {
        throw new ErrorWolf('copias.sin_carpeta', 'Elija la carpeta donde restaurar.');
      }
      const info = await lstat(o.carpeta).catch(() => null);
      if (!info?.isDirectory() || info.isSymbolicLink()) {
        throw new ErrorWolf('copias.sin_carpeta', 'Elija la carpeta donde restaurar.');
      }
      carpeta = o.carpeta;
    }
    // Las instancias se comprueban ANTES de extraer nada.
    const instancias = bases.length ? await this.d.instancias() : [];
    for (const b of bases) {
      const inst = instancias.find((i) => i.id === b.instancia);
      if (!inst?.encendida) {
        throw new ErrorWolf('copias.instancia_apagada', 'Encienda la instancia de la base.', {
          instancia: b.instancia,
        });
      }
      const pg = inst.servicio === 'postgresql';
      if ((b.formato === 'dump') !== pg) {
        throw new ErrorWolf('copias.instancia_incompatible', 'La base es de otro motor.', {
          instancia: b.instancia,
        });
      }
    }
    // Destinos nuevos: si alguno ya existe, no se escribe nada.
    const marca = sello(new Date(m.fecha));
    const destinos = new Map<string, string>();
    for (const x of proyectos) destinos.set(x.id, path.join(carpeta!, `${x.id}-${marca}`));
    const archivoConfig = o.config
      ? path.join(carpeta!, `wolfcore-config-${marca}.wolfperfil`)
      : null;
    for (const r of [...destinos.values(), ...(archivoConfig ? [archivoConfig] : [])]) {
      if (
        await lstat(r).then(
          () => true,
          () => false,
        )
      ) {
        throw new ErrorWolf('copias.destino_existe', 'Ya existe una carpeta con ese nombre.');
      }
    }
    const temporalBases = path.join(p.dir, 'bases');
    // Antes de extraer: hay sitio para lo que dice el manifiesto.
    const bytesDe = (pre: (r: string) => boolean): number =>
      m.archivos.filter((a) => pre(a.ruta)).reduce((t, a) => t + a.bytes, 0);
    const aCarpeta = bytesDe(
      (r) =>
        (r === 'config/perfil.wolfperfil' && o.config) ||
        proyectos.some((x) => r.startsWith(`proyectos/${x.id}/`)),
    );
    if (carpeta && aCarpeta > 0) await this.exigirEspacio(carpeta, aCarpeta);
    const aBases = bytesDe((r) =>
      bases.some((b) => r.startsWith(`bases/${b.instancia}/${b.base}/`)),
    );
    if (aBases > 0) await this.exigirEspacio(p.dir, aBases);
    const creados: string[] = [];
    try {
      // Proyectos y configuración van a `carpeta`; los volcados, a la carpeta de trabajo.
      if (carpeta) {
        await extraerCopia(p.zip, m, carpeta, (ruta) => {
          if (ruta === 'config/perfil.wolfperfil') return archivoConfig;
          const t = ruta.split('/');
          if (t[0] !== 'proyectos') return null;
          const destino = destinos.get(t[1]!);
          if (!destino) return null;
          if (!creados.includes(destino)) creados.push(destino);
          return path.join(destino, ...t.slice(2));
        });
      }
      if (bases.length) {
        await extraerCopia(p.zip, m, temporalBases, (ruta) => {
          const t = ruta.split('/');
          if (t[0] !== 'bases') return null;
          const elegida = bases.some((b) => b.instancia === t[1] && b.base === t[2]);
          return elegida ? path.join(temporalBases, t[1]!, t[2]!, t[3]!) : null;
        });
      }
    } catch (e) {
      // Lo que se llegó a crear en esta restauración se quita (eran carpetas nuevas).
      for (const r of creados) await quitar(r);
      if (archivoConfig) await rm(archivoConfig, { force: true }).catch(() => undefined);
      throw e;
    }
    const hechas: { instancia: string; base: string }[] = [];
    for (const b of bases) {
      const raiz = path.join(temporalBases, b.instancia, b.base);
      const archivos: VolcadosBase =
        b.formato === 'dump'
          ? { volcado: path.join(raiz, 'volcado.dump') }
          : { esquema: path.join(raiz, 'esquema.sql'), datos: path.join(raiz, 'datos.sql') };
      const existe = (await this.d.basesDe(b.instancia)).includes(b.base);
      if (existe) await this.d.instantaneaPrevia(b.instancia, b.base);
      await this.d.restaurarBase(b.instancia, archivos, b.base, { existe });
      hechas.push({ instancia: b.instancia, base: b.base });
    }
    await this.borrarPreparada();
    return {
      proyectos: proyectos.map((x) => ({ id: x.id, carpeta: destinos.get(x.id)! })),
      bases: hechas,
      config: archivoConfig,
    };
  }

  /** Lanza el error del catálogo si en la unidad de `ruta` no caben `bytes` (con margen). */
  private async exigirEspacio(ruta: string, bytes: number): Promise<void> {
    const libres = await (this.d.espacioLibre ?? espacioLibreReal)(ruta).catch(() => Infinity);
    const necesarios = bytes + MARGEN_DESCARGA;
    if (libres < necesarios) {
      const mb = (n: number): number => Math.ceil(n / (1024 * 1024));
      throw new ErrorWolf('servicios.espacio_insuficiente', 'No hay espacio suficiente.', {
        necesarios: mb(necesarios),
        libres: mb(libres),
      });
    }
  }

  /** Borra la copia preparada (descargada y descifrada) de la carpeta de trabajo. */
  async descartar(): Promise<void> {
    // Durante una restauración la copia preparada es suya: no se borra por debajo.
    if (this.restaurando) return;
    await this.borrarPreparada();
  }

  private async borrarPreparada(): Promise<void> {
    const p = this.preparada;
    this.preparada = null;
    if (p) await quitar(p.dir);
  }

  /** Al cerrar o abrir: nada de copias a medias queda en `tmp/`. */
  async limpiarTemporales(): Promise<void> {
    await this.descartar();
    const enUso = this.restaurando ? this.preparada?.dir : undefined;
    for (const n of await readdir(this.d.rutas.tmp()).catch(() => [] as string[])) {
      const r = path.join(this.d.rutas.tmp(), n);
      if (n.startsWith(PREFIJO_TMP) && r !== enUso) await quitar(r);
      // Un archivo de sesión de la nube que quedó por un cierre brusco (se limpia al abrir y al cerrar).
      else if (/^nube-[0-9a-f]{16}\.conf$/.test(n) && !this.conectando) await quitar(r);
    }
  }

  /* ───────────── Programador ───────────── */

  /** Arranca el programador (una vez). Mira al minuto de abrir y luego a cada franja. */
  iniciar(): void {
    if (this.temporizador || this.detenido) return;
    this.programar(ESPERA_INICIAL_MS);
  }

  /** Para el programador (al cerrar la app). Una copia en curso termina sola. */
  detener(): void {
    this.detenido = true;
    if (this.temporizador) clearTimeout(this.temporizador);
    this.temporizador = null;
  }

  private programar(ms: number): void {
    if (this.detenido) return;
    this.temporizador = setTimeout(() => void this.vuelta(), ms);
    this.temporizador.unref();
  }

  /** Una vuelta: si toca, copia; después vuelve a mirar en la próxima franja (o a los 30 min). */
  async vuelta(): Promise<void> {
    this.temporizador = null;
    if (this.detenido) return;
    let espera = ESPERA_MAXIMA_MS;
    try {
      const c = await this.d.leerConfig();
      const e = await this.leerEstado();
      const ahora = this.ahora();
      if (
        c.destino &&
        !this.enCurso &&
        copiaPendiente(
          c,
          e.intento ? new Date(e.intento) : null,
          e.desde ? new Date(e.desde) : null,
          ahora,
        )
      ) {
        await this.cambiarEstado((x) => {
          x.intento = ahora.toISOString();
        });
        await this.hacerCopia({ origen: 'programada' }).catch(() => undefined);
      }
      const proxima = proximaFranja(c, this.ahora());
      if (proxima) espera = proxima.getTime() - this.ahora().getTime() + 1000;
    } catch {
      // se vuelve a mirar más tarde
    } finally {
      this.programar(Math.min(ESPERA_MAXIMA_MS, Math.max(ESPERA_MINIMA_MS, espera)));
    }
  }
}
