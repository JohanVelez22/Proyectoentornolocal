import { createHash, randomBytes } from 'node:crypto';
import { constants } from 'node:fs';
import {
  copyFile,
  mkdir,
  open,
  readdir,
  readFile,
  rename,
  rm,
  stat,
  writeFile,
} from 'node:fs/promises';
import path from 'node:path';
import { renombrarConReintentos } from './https/confianza';
import { PERFIL_HEREDADO } from './perfilUso/perfilUso';
import type { Rutas } from './rutas';
import {
  ArchivoCredencialesSchema,
  ConfigSchema,
  CredencialesSchema,
  IDS_SERVICIO_DATOS,
  SitioSchema,
  type ArchivoCredenciales,
  type ClaveCredencial,
  type Config,
  type Credenciales,
} from './tipos';

export function configPorDefecto(): Config {
  return ConfigSchema.parse({});
}

/**
 * Un config.json anterior a D21 no trae `correo.puertoSmtp`: el puerto SMTP que ya tenía Mailpit
 * pasa a ser el común (los `.env` de los proyectos siguen apuntando al mismo).
 */
export function heredarPuertoSmtp(crudo: unknown): unknown {
  if (!crudo || typeof crudo !== 'object') return crudo;
  const c = crudo as Record<string, unknown>;
  const correo = c['correo'];
  if (correo && typeof correo === 'object' && 'puertoSmtp' in correo) return crudo;
  const servicios = c['servicios'] as { datos?: { mailpit?: { puerto?: unknown } } } | undefined;
  const puerto = servicios?.datos?.mailpit?.puerto;
  if (typeof puerto !== 'number') return crudo;
  return {
    ...c,
    correo: { ...(correo && typeof correo === 'object' ? correo : {}), puertoSmtp: puerto },
  };
}

/**
 * Migración del asistente de primeros pasos: una configuración anterior que no trae
 * `ui.asistenteConfigVisto` y ya tiene sitios es de alguien que ya usaba la app, así que el
 * asistente no se le abre solo (se marca visto). Sin sitios se deja como viene: la ventana mira
 * además si hay versiones instaladas antes de abrirlo (`estadoPrimerosPasos`).
 */
export function heredarAsistenteConfig(crudo: unknown): unknown {
  if (!crudo || typeof crudo !== 'object' || Array.isArray(crudo)) return crudo;
  const c = crudo as Record<string, unknown>;
  const ui = c['ui'];
  const uiObj =
    ui && typeof ui === 'object' && !Array.isArray(ui) ? (ui as Record<string, unknown>) : null;
  if (uiObj && 'asistenteConfigVisto' in uiObj) return crudo;
  const sitios = c['sitios'];
  if (!Array.isArray(sitios) || sitios.length === 0) return crudo;
  return { ...c, ui: { ...(uiObj ?? {}), asistenteConfigVisto: true } };
}

/**
 * Migración de los perfiles de uso (P5): una configuración que ya existe y no trae
 * `ui.perfilUso` es de alguien que usaba la app antes de los perfiles; empieza en Experto para que
 * no le desaparezca nada del menú ni de Herramientas. Una instalación nueva no tiene archivo y
 * recibe el perfil por omisión del esquema (Intermedio).
 */
export function heredarPerfilUso(crudo: unknown): unknown {
  if (!crudo || typeof crudo !== 'object' || Array.isArray(crudo)) return crudo;
  const c = crudo as Record<string, unknown>;
  const ui = c['ui'];
  const uiObj =
    ui && typeof ui === 'object' && !Array.isArray(ui) ? (ui as Record<string, unknown>) : null;
  if (uiObj && 'perfilUso' in uiObj) return crudo;
  return { ...c, ui: { ...(uiObj ?? {}), perfilUso: PERFIL_HEREDADO } };
}

/** Tope de config.json: uno más grande no es una configuración (y no se lee entero). */
const MAX_BYTES_CONFIG = 16 * 1024 * 1024;
/** Temporales de las escrituras de config.json (el `.tmp` fijo de versiones anteriores aparte). */
const TEMPORAL_CONFIG = /^\.config-[\w-]+\.tmp$/;

/** Lo que `Almacen.leer` tuvo que hacer con un config.json que no se pudo cargar entero. */
export type RecuperacionConfig =
  /** No se pudo leer: se restauró `config.json.bak` (la última configuración buena). */
  | { tipo: 'restaurada' }
  /** `n` sitios con datos no válidos se apartaron; el resto se cargó. */
  | { tipo: 'sitios_apartados'; n: number }
  /** No se pudo leer y no había copia buena: valores por defecto. */
  | { tipo: 'reiniciada' };

export interface OpcionesAlmacen {
  /** Aviso visible de una recuperación (una vez por suceso). Nunca recibe contenido del archivo. */
  alRecuperar?: (r: RecuperacionConfig) => void;
}

/** Texto del archivo, o null si pasa del tope (no se lee). Lanza si no existe. */
async function leerConTope(archivo: string): Promise<string | null> {
  if ((await stat(archivo)).size > MAX_BYTES_CONFIG) return null;
  return readFile(archivo, 'utf8');
}

/**
 * Aparta los sitios que no cumplen el esquema (un `tipo` de una versión más nueva, una edición a
 * mano) para que uno solo no descarte toda la configuración.
 */
function separarSitios(crudo: unknown): { limpio: unknown; apartados: unknown[] } {
  if (!crudo || typeof crudo !== 'object' || Array.isArray(crudo))
    return { limpio: crudo, apartados: [] };
  const sitios = (crudo as Record<string, unknown>)['sitios'];
  if (!Array.isArray(sitios)) return { limpio: crudo, apartados: [] };
  const buenos: unknown[] = [];
  const apartados: unknown[] = [];
  for (const x of sitios) (SitioSchema.safeParse(x).success ? buenos : apartados).push(x);
  if (apartados.length === 0) return { limpio: crudo, apartados };
  return { limpio: { ...(crudo as Record<string, unknown>), sitios: buenos }, apartados };
}

export class Almacen {
  /** Sitios apartados ya guardados y avisados en este proceso (por la huella de su contenido). */
  private readonly apartadosVistos = new Set<string>();
  /** Recuperación en curso: las lecturas simultáneas esperan a la misma. */
  private recuperando: Promise<Config> | null = null;

  constructor(
    private readonly rutas: Rutas,
    private readonly opciones: OpcionesAlmacen = {},
  ) {}

  async leer(): Promise<Config> {
    if (this.recuperando) return structuredClone(await this.recuperando);
    const archivo = this.rutas.config();
    let texto: string | null;
    try {
      texto = await leerConTope(archivo);
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e;
      // Otra lectura lo acaba de apartar y lo está recuperando.
      if (this.recuperando) return structuredClone(await this.recuperando);
      return configPorDefecto();
    }
    const leida = texto === null ? null : await this.interpretar(texto);
    if (leida) return leida;
    this.recuperando ??= this.recuperar(archivo).finally(() => {
      this.recuperando = null;
    });
    return structuredClone(await this.recuperando);
  }

  /** La configuración del texto, con los sitios inválidos apartados; null si no es válida. */
  private async interpretar(texto: string, avisar = true): Promise<Config | null> {
    let crudo: unknown;
    try {
      crudo = heredarPerfilUso(
        heredarAsistenteConfig(heredarPuertoSmtp(JSON.parse(texto.replace(/^\uFEFF/, '')))),
      );
    } catch {
      return null;
    }
    const { limpio, apartados } = separarSitios(crudo);
    const r = ConfigSchema.safeParse(limpio);
    if (!r.success) return null;
    if (apartados.length > 0 && avisar) await this.guardarApartados(apartados);
    return r.data;
  }

  /**
   * Los sitios apartados se guardan junto a config.json (una vez por contenido) para poder
   * recuperarlos a mano; el próximo `guardar` ya no los escribe.
   */
  private async guardarApartados(apartados: unknown[]): Promise<void> {
    const texto = JSON.stringify(apartados, null, 2) + '\n';
    const huella = createHash('sha256').update(texto).digest('hex').slice(0, 12);
    if (this.apartadosVistos.has(huella)) return;
    this.apartadosVistos.add(huella);
    const destino = path.join(
      path.dirname(this.rutas.config()),
      `config.sitios-apartados-${huella}.json`,
    );
    await writeFile(destino, texto, { encoding: 'utf8', flag: 'wx' }).catch(() => undefined);
    this.avisar({ tipo: 'sitios_apartados', n: apartados.length });
  }

  /** Aparta el archivo dañado y vuelve a la última configuración buena, o a los valores por defecto. */
  private async recuperar(archivo: string): Promise<Config> {
    const fecha = new Date().toISOString().replace(/[:.]/g, '-');
    await rename(archivo, path.join(path.dirname(archivo), `config.corrupto-${fecha}.json`)).catch(
      () => undefined,
    );
    const copia = `${archivo}.bak`;
    const textoCopia = await leerConTope(copia).catch(() => null);
    const buena = textoCopia === null ? null : await this.interpretar(textoCopia);
    if (buena) {
      // Sin pisar: si otra escritura ya dejó un config.json, ese manda.
      await copyFile(copia, archivo, constants.COPYFILE_EXCL).catch(() => undefined);
      this.avisar({ tipo: 'restaurada' });
      return buena;
    }
    this.avisar({ tipo: 'reiniciada' });
    return configPorDefecto();
  }

  private avisar(r: RecuperacionConfig): void {
    try {
      this.opciones.alRecuperar?.(r);
    } catch {
      // Un fallo al avisar no cambia lo leído.
    }
  }

  /**
   * Escritura atómica: temporal único en la misma carpeta, sincronizado a disco y renombrado sobre
   * el definitivo. Antes, el config.json que había (si es válido) queda como `config.json.bak`.
   */
  async guardar(c: Config): Promise<void> {
    const valido = ConfigSchema.parse(c);
    const archivo = this.rutas.config();
    const dir = path.dirname(archivo);
    await mkdir(dir, { recursive: true });
    await this.conservarUltimaBuena(archivo);
    const tmp = path.join(dir, `.config-${process.pid}-${randomBytes(6).toString('hex')}.tmp`);
    try {
      await escribirSincronizado(tmp, JSON.stringify(valido, null, 2) + '\n');
      // En Windows un antivirus o un lector puede tener config.json abierto un instante (EPERM).
      await renombrarConReintentos(tmp, archivo);
    } catch (e) {
      await rm(tmp, { force: true }).catch(() => undefined);
      throw e;
    }
  }

  /** Copia el config.json actual a `.bak` solo si se puede cargar (nunca una copia de uno dañado). */
  private async conservarUltimaBuena(archivo: string): Promise<void> {
    try {
      const texto = await leerConTope(archivo);
      if (texto === null || !(await this.interpretar(texto, false))) return;
      const tmp = path.join(
        path.dirname(archivo),
        `.config-bak-${process.pid}-${randomBytes(6).toString('hex')}.tmp`,
      );
      try {
        await escribirSincronizado(tmp, texto);
        await renombrarConReintentos(tmp, `${archivo}.bak`);
      } catch {
        await rm(tmp, { force: true }).catch(() => undefined);
      }
    } catch {
      // Sin archivo anterior (o ilegible): no hay nada bueno que conservar.
    }
  }

  /** Al iniciar: barre los temporales que dejó una escritura cortada. Nunca lanza. */
  async preparar(): Promise<void> {
    const archivo = this.rutas.config();
    const dir = path.dirname(archivo);
    const nombres = await readdir(dir).catch(() => [] as string[]);
    for (const n of nombres) {
      if (TEMPORAL_CONFIG.test(n) || n === `${path.basename(archivo)}.tmp`) {
        await rm(path.join(dir, n), { force: true }).catch(() => undefined);
      }
    }
  }
}

/** Crea el archivo (no debe existir), escribe y sincroniza a disco antes de cerrar. */
async function escribirSincronizado(ruta: string, texto: string): Promise<void> {
  const f = await open(ruta, 'wx');
  try {
    await f.writeFile(texto, 'utf8');
    await f.sync();
  } finally {
    await f.close();
  }
}

type Encolar = <T>(fn: () => Promise<T>) => Promise<T>;

export interface OpcionesCredenciales {
  /**
   * Deja el archivo legible solo por el usuario actual (`Plataforma.restringirAlUsuario`: icacls
   * sin herencia en Windows). Se aplica al temporal vacío, antes de escribir un solo secreto, y
   * como el temporal reemplaza al archivo, la restricción viaja con él.
   */
  restringir?: (ruta: string) => Promise<boolean>;
  /** Se llama (una vez por escritura) si no se pudo restringir: los datos igual se guardaron. */
  alFallarProteccion?: () => void;
  /** Renombrado del temporal al definitivo (pruebas; por defecto, con reintentos de Windows). */
  renombrar?: (origen: string, destino: string) => Promise<void>;
}

/** Temporales de las escrituras de credenciales (el `.tmp` fijo de versiones anteriores aparte). */
const TEMPORAL_CREDENCIALES = /^\.credenciales-[\w-]+\.tmp$/;

/**
 * Credenciales de los servicios propios en etc/credenciales.json: separadas de config.json para
 * que un config corrupto o reiniciado no las pierda y para que `config.leer` (expuesto a la UI)
 * nunca las devuelva. Las escrituras son atómicas y van en la cola indicada.
 */
export class AlmacenCredenciales {
  private cola: Promise<unknown> = Promise.resolve();

  constructor(
    private readonly rutas: Rutas,
    /** Cola común con las escrituras de config.json; por defecto, una propia. */
    private readonly encolar?: Encolar,
    private readonly opciones: OpcionesCredenciales = {},
  ) {}

  private serializar<T>(fn: () => Promise<T>): Promise<T> {
    if (this.encolar) return this.encolar(fn);
    const r = this.cola.then(fn, fn);
    this.cola = r.catch(() => undefined);
    return r;
  }

  async todas(): Promise<ArchivoCredenciales> {
    const archivo = this.rutas.credenciales();
    let texto: string;
    try {
      texto = await readFile(archivo, 'utf8');
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'ENOENT') return {};
      throw e;
    }
    try {
      return ArchivoCredencialesSchema.parse(JSON.parse(texto.replace(/^\uFEFF/, '')));
    } catch {
      // Se conserva una copia para poder recuperarlas a mano.
      const fecha = new Date().toISOString().replace(/[:.]/g, '-');
      await rename(
        archivo,
        path.join(path.dirname(archivo), `credenciales.corrupto-${fecha}.json`),
      );
      return {};
    }
  }

  async leer(id: ClaveCredencial): Promise<Credenciales | null> {
    return (await this.todas())[id] ?? null;
  }

  /** Guarda (o reemplaza) la credencial de `id`. */
  guardar(id: ClaveCredencial, c: Credenciales): Promise<void> {
    return this.serializar(async () => {
      const todas = await this.todas();
      await this.escribir({ ...todas, [id]: CredencialesSchema.parse(c) });
    });
  }

  /** Quita la credencial de `id` (si no existe, no hace nada). */
  borrar(id: ClaveCredencial): Promise<void> {
    return this.serializar(async () => {
      const todas = await this.todas();
      if (!(id in todas)) return;
      delete todas[id];
      await this.escribir(todas);
    });
  }

  /** Devuelve las guardadas o guarda y devuelve las que da `crear`. */
  obtenerOCrear(id: ClaveCredencial, crear: () => Credenciales): Promise<Credenciales> {
    return this.serializar(async () => {
      const todas = await this.todas();
      const actual = todas[id];
      if (actual) return actual;
      const nueva = CredencialesSchema.parse(crear());
      await this.escribir({ ...todas, [id]: nueva });
      return nueva;
    });
  }

  /** Agrega las que falten (las ya guardadas ganan). */
  importar(datos: ArchivoCredenciales): Promise<void> {
    return this.serializar(async () => {
      const todas = await this.todas();
      const final = { ...datos, ...todas };
      if (Object.keys(final).length === Object.keys(todas).length) return;
      await this.escribir(final);
    });
  }

  /**
   * Al iniciar: barre los temporales que dejó una escritura cortada y restringe al usuario el
   * archivo que ya existía (de una versión anterior, con la ACL heredada de la carpeta). Nunca
   * lanza: si no se puede, se informa y los datos quedan como estaban.
   */
  preparar(): Promise<void> {
    return this.serializar(async () => {
      const archivo = this.rutas.credenciales();
      const dir = path.dirname(archivo);
      let nombres: string[];
      try {
        nombres = await readdir(dir);
      } catch {
        return; // sin carpeta: nada que barrer ni proteger
      }
      // Un temporal que no se deja borrar (EBUSY, EPERM, un directorio) no impide proteger el archivo.
      for (const n of nombres) {
        if (TEMPORAL_CREDENCIALES.test(n) || n === `${path.basename(archivo)}.tmp`) {
          await rm(path.join(dir, n), { force: true }).catch(() => undefined);
        }
      }
      try {
        await stat(archivo);
      } catch {
        return; // sin archivo: nada que proteger
      }
      if (!(await this.restringir(archivo))) this.opciones.alFallarProteccion?.();
    });
  }

  /**
   * Deja una copia de las credenciales (p. ej. el respaldo previo a una migración) legible solo por
   * el usuario actual. Nunca lanza: si no se puede, avisa igual que al guardar y la copia se conserva.
   */
  async proteger(ruta: string): Promise<void> {
    if (!(await this.restringir(ruta))) this.opciones.alFallarProteccion?.();
  }

  private async restringir(ruta: string): Promise<boolean> {
    try {
      return (await this.opciones.restringir?.(ruta)) ?? true;
    } catch {
      return false;
    }
  }

  /**
   * Escritura atómica: temporal único en la misma carpeta (mismo volumen, así el renombrado es
   * atómico), creado vacío y con permiso 600, restringido al usuario ANTES de escribir los
   * secretos, sincronizado a disco y renombrado sobre el definitivo. Si algo falla, el temporal se
   * borra y el archivo anterior queda intacto.
   */
  private async escribir(datos: ArchivoCredenciales): Promise<void> {
    const archivo = this.rutas.credenciales();
    const dir = path.dirname(archivo);
    await mkdir(dir, { recursive: true });
    const tmp = path.join(
      dir,
      `.credenciales-${process.pid}-${randomBytes(6).toString('hex')}.tmp`,
    );
    const texto = JSON.stringify(ArchivoCredencialesSchema.parse(datos), null, 2) + '\n';
    let protegido = false;
    try {
      const f = await open(tmp, 'wx', 0o600);
      try {
        protegido = await this.restringir(tmp);
        await f.writeFile(texto, 'utf8');
        await f.sync();
      } finally {
        await f.close();
      }
      await (this.opciones.renombrar ?? renombrarConReintentos)(tmp, archivo);
    } catch (e) {
      await rm(tmp, { force: true }).catch(() => undefined);
      throw e;
    }
    if (!protegido) this.opciones.alFallarProteccion?.();
  }
}

/**
 * Una sola vez: mueve las credenciales que una versión anterior guardó en config.json a
 * etc/credenciales.json y las quita de config.json. Si config.json no se puede leer, no lo toca.
 */
export async function migrarCredenciales(
  rutas: Rutas,
  almacen: Almacen,
  credenciales: AlmacenCredenciales,
): Promise<void> {
  let crudo: unknown;
  try {
    crudo = JSON.parse((await readFile(rutas.config(), 'utf8')).replace(/^\uFEFF/, ''));
  } catch {
    return;
  }
  if (!crudo || typeof crudo !== 'object' || !('credenciales' in crudo)) return;
  const viejas = (crudo as { credenciales: unknown }).credenciales;
  const validas: ArchivoCredenciales = {};
  if (viejas && typeof viejas === 'object') {
    for (const id of IDS_SERVICIO_DATOS) {
      const c = CredencialesSchema.safeParse((viejas as Record<string, unknown>)[id]);
      if (c.success) validas[id] = c.data;
    }
  }
  await credenciales.importar(validas);
  // ConfigSchema ya no tiene "credenciales": guardar lo deja fuera.
  await almacen.guardar(await almacen.leer());
}

/**
 * MinIO se retiró del catálogo (proyecto archivado): una sola vez, y de forma idempotente, se
 * borran sus credenciales (`minio` y `minio@…`) de etc/credenciales.json. Sus carpetas `bin/minio`
 * y `data/minio` NO se tocan: pueden ser datos del usuario.
 */
export async function retirarCredencialesMinio(credenciales: AlmacenCredenciales): Promise<void> {
  const claves = Object.keys(await credenciales.todas()).filter(
    (k) => k === 'minio' || k.startsWith('minio@'),
  );
  for (const k of claves) await credenciales.borrar(k as ClaveCredencial);
}
