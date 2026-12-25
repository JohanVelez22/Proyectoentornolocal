import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import {
  esTokenTelegram,
  finalDeClave,
  ID_PROVEEDOR_IA,
  ID_PROVEEDOR_SMTP,
  validarToken,
  validarUrlGoogleIcal,
} from '@pel/core';

/** Lo que se usa de `safeStorage` de Electron (en las pruebas, uno falso). */
export interface CifradoSeguro {
  isEncryptionAvailable(): boolean;
  encryptString(texto: string): Buffer;
  decryptString(cifrado: Buffer): string;
  /**
   * Solo en Linux: el respaldo elegido. 'basic_text' = sin llavero (cifra con una clave fija,
   * equivale a texto plano): se rechaza.
   */
  getSelectedStorageBackend?(): string;
}

/**
 * `github` (token de GitHub), `ia:<id del proveedor>` (clave de un proveedor de IA),
 * `bd:<id del sitio>` (clave del usuario propio de la base de un proyecto) o
 * `smtp:<id del proveedor>` (clave de un proveedor SMTP remoto) o `tunel:<proveedor>[:<túnel>]`
 * (credencial de un túnel, p. ej. `tunel:cloudflare-nombre:<nombre del túnel>`) o `http:<16 hex>`
 * (valor secreto del cliente HTTP de Herramientas: autenticación, cabeceras o variables) o
 * `telegram` (token del bot de Telegram, que viaja en la ruta de cada URL de su API) o
 * `whatsapp` (token de Meta), `whatsapp:waha` (clave del WAHA de este equipo) y `whatsapp:secreto`
 * (App Secret de Meta, con el que se comprueba la firma de cada mensaje) o
 * `copias:<s3-clave|s3-secreta|contrasena|nube>` (claves de S3, contraseña recordada y sesión de la nube de las copias
 * de seguridad, G3d) o `ssh:<16 hex>` (contraseña de un host de la terminal remota, solo si la
 * persona pidió recordarla) o `asciinema:<16 hex>` (install-id con el que se sube a un servidor de
 * asciinema; uno por servidor, el hex sale del origen) u `omniroute` (clave que WolfCore Dev genera
 * para el OmniRoute que arranca: la exige con `REQUIRE_API_KEY=true`) o `agenda:google` (dirección
 * secreta en formato iCal de Google Calendar, P10: quien la tiene lee el calendario) o
 * `voz:<azure|elevenlabs>` (clave de un proveedor de voz en la nube, P4a) o `virustotal` (clave de
 * la API de VirusTotal de «Revisar archivo»: solo se manda a virustotal.com).
 */
export type IdSecreto =
  | 'github'
  | 'telegram'
  | 'whatsapp'
  | 'whatsapp:waha'
  | 'whatsapp:secreto'
  | 'pgadmin:clave'
  | 'omniroute'
  | 'agenda:google'
  | 'virustotal'
  | `asciinema:${string}`
  | `ssh:${string}`
  | `ia:${string}`
  | `imagen:${'gemini' | 'openai'}`
  | `voz:${'azure' | 'elevenlabs'}`
  | `bd:${string}`
  | `lector:${string}`
  | `smtp:${string}`
  | `tunel:${string}`
  | `http:${string}`
  | `recorrido:${string}`
  | `copias:${'s3-clave' | 's3-secreta' | 'contrasena' | 'nube'}`;

/** Lo único que ve el renderer de un secreto: si hay uno y sus 4 últimos caracteres. */
export interface EstadoSecreto {
  configurada: boolean;
  final: string | null;
}

export const MENSAJE_SIN_CIFRADO =
  'El cifrado del sistema (safeStorage) no está disponible: no se pueden guardar ni leer las claves.';
export const MENSAJE_TOKEN_ILEGIBLE =
  'No se pudo descifrar la clave guardada: bórrela y vuelva a guardarla.';
const MENSAJE_ID = 'Identificador de secreto no válido.';
const MENSAJE_VALOR =
  'La clave no tiene un formato válido: sin espacios ni saltos de línea y de hasta 4096 caracteres.';

/** ASCII visible, sin espacios: así nunca puede inyectar cabeceras ni líneas de un .env. */
const VALOR_VALIDO = /^[\x21-\x7e]{1,4096}$/;
/** Las claves SMTP admiten espacios internos (p. ej. las contraseñas de aplicación de Google). */
const VALOR_SMTP = /^[\x21-\x7e]([\x20-\x7e]{0,4094}[\x21-\x7e])?$/;

/** `tunel:<proveedor>` o `tunel:<proveedor>:<túnel>`: proveedores con credencial y nombre acotado. */
const ID_TUNEL = /^(cloudflare-nombre|ngrok|expose)(?::([a-z0-9][a-z0-9-]{0,62}))?$/;

/** Ids de sitio (el slug del dominio): minúsculas, números y guiones. */
const ID_SITIO_BD = /^[a-z0-9][a-z0-9-]{0,127}$/;

/** Ids del cliente HTTP: 16 caracteres hexadecimales. */
const ID_HTTP = /^[a-f0-9]{16}$/;
/** Ids de credencial de un recorrido: `<sitio>:<recorrido>:<campo>` (sin separadores de ruta). */
const ID_RECORRIDO = /^[A-Za-z0-9][A-Za-z0-9:_-]{0,200}$/;
/** Valores del cliente HTTP (cookies, contraseñas…): UTF-8 sin saltos de línea ni NUL, hasta 16 KB. */
const MAX_BYTES_HTTP = 16 * 1024;
/** Un sustituto UTF-16 sin su pareja no es UTF-8 válido. */
const SURROGADO_SUELTO = /[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/;
const valorHttpValido = (v: string): boolean =>
  v.length > 0 &&
  !SURROGADO_SUELTO.test(v) &&
  !/[\r\n\0]/.test(v) &&
  Buffer.byteLength(v, 'utf8') <= MAX_BYTES_HTTP;

/** Ids de host de la terminal remota: 16 hex. */
const ID_HOST_SSH = /^[a-f0-9]{16}$/;
/** install-id de asciinema: un UUID (lo genera el proceso principal). */
const VALOR_ASCIINEMA = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;

/** Secretos de las copias de seguridad (G3d). */
const IDS_COPIAS = new Set(['s3-clave', 's3-secreta', 'contrasena', 'nube']);
/** Sesión de la nube de las copias: base64url del JSON de su sección de rclone (tokens largos). */
const VALOR_NUBE = /^[A-Za-z0-9_-]{8,16384}$/;
/** La contraseña de las copias: UTF-8 de 10 a 1024 caracteres, sin saltos de línea ni NUL. */
const contrasenaValida = (v: string): boolean =>
  [...v].length >= 10 && v.length <= 1024 && !SURROGADO_SUELTO.test(v) && !/[\r\n\0]/.test(v);

/** `github` → `github.bin`; `ia:openai` → `ia-openai.bin`. Lanza si el id no es válido. */
function archivoDe(id: IdSecreto): string {
  if (id === 'github') return 'github.bin';
  if (id === 'omniroute') return 'omniroute.bin';
  if (id === 'telegram') return 'telegram.bin';
  if (id === 'whatsapp') return 'whatsapp.bin';
  if (id === 'whatsapp:waha') return 'whatsapp-waha.bin';
  if (id === 'whatsapp:secreto') return 'whatsapp-secreto.bin';
  if (id === 'pgadmin:clave') return 'pgadmin-clave.bin';
  if (id === 'agenda:google') return 'agenda-google.bin';
  if (id === 'virustotal') return 'virustotal.bin';
  if (typeof id === 'string' && id.startsWith('asciinema:') && ID_HOST_SSH.test(id.slice(10))) {
    return `asciinema-${id.slice(10)}.bin`;
  }
  if (typeof id === 'string' && id.startsWith('ssh:') && ID_HOST_SSH.test(id.slice(4))) {
    return `ssh-${id.slice(4)}.bin`;
  }
  if (typeof id === 'string' && id.startsWith('ia:') && ID_PROVEEDOR_IA.test(id.slice(3))) {
    return `ia-${id.slice(3)}.bin`;
  }
  if (id === 'imagen:gemini') return 'imagen-gemini.bin';
  if (id === 'imagen:openai') return 'imagen-openai.bin';
  if (id === 'voz:azure') return 'voz-azure.bin';
  if (id === 'voz:elevenlabs') return 'voz-elevenlabs.bin';
  if (typeof id === 'string' && id.startsWith('bd:') && ID_SITIO_BD.test(id.slice(3))) {
    return `bd-${id.slice(3)}.bin`;
  }
  if (typeof id === 'string' && id.startsWith('smtp:') && ID_PROVEEDOR_SMTP.test(id.slice(5))) {
    return `smtp-${id.slice(5)}.bin`;
  }
  if (typeof id === 'string' && id.startsWith('http:') && ID_HTTP.test(id.slice(5))) {
    return `http-${id.slice(5)}.bin`;
  }
  if (typeof id === 'string' && id.startsWith('copias:') && IDS_COPIAS.has(id.slice(7))) {
    return `copias-${id.slice(7)}.bin`;
  }
  if (typeof id === 'string' && id.startsWith('recorrido:') && ID_RECORRIDO.test(id.slice(10))) {
    return `recorrido-${id.slice(10).replace(/:/g, '-')}.bin`;
  }
  if (typeof id === 'string' && id.startsWith('tunel:')) {
    const m = ID_TUNEL.exec(id.slice(6));
    if (m) return `tunel-${m[1]}${m[2] ? `-${m[2]}` : ''}.bin`;
  }
  throw new Error(MENSAJE_ID);
}

/**
 * Almacén de secretos del proceso principal: cada uno cifrado con safeStorage en
 * `etc/secretos/<id-saneado>.bin`. Nunca van al renderer, a config.json, a los registros ni a
 * los eventos; los errores nunca repiten el valor. El token de GitHub que antes vivía en
 * `etc/github.token` se sigue leyendo y pasa solo al almacén nuevo la primera vez.
 */
export class AlmacenSecretos {
  private cola: Promise<unknown> = Promise.resolve();

  constructor(
    private readonly carpeta: string,
    /** Ubicación vieja del token de GitHub (etc/github.token), para migrarlo. */
    private readonly tokenGithubViejo: string | null,
    private readonly cifrado: CifradoSeguro,
  ) {}

  /** Una escritura, migración o borrado a la vez. */
  private serializar<T>(fn: () => Promise<T>): Promise<T> {
    const r = this.cola.then(fn, fn);
    this.cola = r.catch(() => undefined);
    return r;
  }

  private exigirCifrado(): void {
    if (!this.cifrado.isEncryptionAvailable()) throw new Error(MENSAJE_SIN_CIFRADO);
    let respaldo: string | undefined;
    try {
      respaldo = this.cifrado.getSelectedStorageBackend?.();
    } catch {
      // Fuera de Linux puede no existir o fallar: no aplica.
    }
    if (respaldo === 'basic_text') throw new Error(MENSAJE_SIN_CIFRADO);
  }

  /**
   * ¿Se pueden guardar secretos? No si safeStorage no cifra o, en Linux, usa `basic_text` (sin
   * llavero). Se mira antes de crear algo que dependa de una clave guardada.
   */
  disponible(): boolean {
    try {
      this.exigirCifrado();
      return true;
    } catch {
      return false;
    }
  }

  private ruta(id: IdSecreto): string {
    return path.join(this.carpeta, archivoDe(id));
  }

  private async escribirAtomico(destino: string, datos: Buffer): Promise<void> {
    await mkdir(path.dirname(destino), { recursive: true });
    const tmp = `${destino}.${randomBytes(4).toString('hex')}.tmp`;
    try {
      await writeFile(tmp, datos, { mode: 0o600 });
      await rename(tmp, destino);
    } catch (e) {
      await rm(tmp, { force: true });
      throw e;
    }
  }

  /** Bytes cifrados del secreto, o null si no hay. */
  private async bytes(ruta: string): Promise<Buffer | null> {
    try {
      return await readFile(ruta);
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null;
      throw new Error('No se pudo leer la clave guardada.');
    }
  }

  private descifrar(datos: Buffer): string {
    this.exigirCifrado();
    try {
      return this.cifrado.decryptString(datos);
    } catch {
      throw new Error(MENSAJE_TOKEN_ILEGIBLE);
    }
  }

  /** Valida (sin repetirlo en el error) y guarda el secreto cifrado, de forma atómica. */
  async guardar(id: IdSecreto, valor: string): Promise<void> {
    const destino = this.ruta(id);
    // Los valores del cliente HTTP se guardan tal cual (sin recortar): una cookie o una contraseña
    // pueden empezar o terminar con espacios.
    // La contraseña de SSH tampoco: los espacios del principio o del final son parte de ella.
    const esHttp = id.startsWith('http:') || id.startsWith('ssh:');
    // La contraseña de las copias tampoco se recorta: un espacio al final es parte de ella.
    const esContrasena = id === 'copias:contrasena';
    // Una credencial de prueba de un recorrido se guarda tal cual (puede llevar espacios).
    const esRecorrido = id.startsWith('recorrido:');
    const v =
      typeof valor === 'string'
        ? esHttp || esContrasena || esRecorrido
          ? valor
          : valor.trim()
        : '';
    if (id === 'github') validarToken(v);
    else if (id.startsWith('asciinema:')) {
      if (!VALOR_ASCIINEMA.test(v)) throw new Error(MENSAJE_VALOR);
    } else if (id === 'telegram') {
      if (!esTokenTelegram(v)) throw new Error(MENSAJE_VALOR);
    } else if (id === 'agenda:google') {
      // Solo una dirección iCal de Google Calendar (https, sin credenciales ni parámetros).
      if (validarUrlGoogleIcal(v) !== v) throw new Error(MENSAJE_VALOR);
    } else if (esHttp || esRecorrido) {
      if (!valorHttpValido(v)) throw new Error(MENSAJE_VALOR);
    } else if (esContrasena) {
      if (!contrasenaValida(v)) throw new Error(MENSAJE_VALOR);
    } else if (id === 'copias:nube') {
      if (!VALOR_NUBE.test(v)) throw new Error(MENSAJE_VALOR);
    } else if (!(id.startsWith('smtp:') ? VALOR_SMTP : VALOR_VALIDO).test(v)) {
      throw new Error(MENSAJE_VALOR);
    }
    this.exigirCifrado();
    const datos = this.cifrado.encryptString(v);
    await this.serializar(async () => {
      await this.escribirAtomico(destino, datos);
      if (id === 'github' && this.tokenGithubViejo)
        await rm(this.tokenGithubViejo, { force: true });
    });
  }

  /** El secreto descifrado, o null si no hay ninguno guardado. */
  async leer(id: IdSecreto): Promise<string | null> {
    const ruta = this.ruta(id);
    const datos = await this.bytes(ruta);
    if (datos !== null) return this.descifrar(datos);
    if (id !== 'github' || !this.tokenGithubViejo) return null;
    return this.migrarTokenGithub(ruta, this.tokenGithubViejo);
  }

  /**
   * Pasa el token de etc/github.token al almacén nuevo: solo si se puede descifrar (si no, el
   * archivo viejo queda como estaba), primero copia los mismos bytes y después borra el viejo.
   */
  private migrarTokenGithub(ruta: string, viejo: string): Promise<string | null> {
    return this.serializar(async () => {
      const nuevo = await this.bytes(ruta);
      if (nuevo !== null) return this.descifrar(nuevo);
      const datos = await this.bytes(viejo);
      if (datos === null) return null;
      const token = this.descifrar(datos);
      await this.escribirAtomico(ruta, datos);
      await rm(viejo, { force: true });
      return token;
    });
  }

  async borrar(id: IdSecreto): Promise<void> {
    const ruta = this.ruta(id);
    await this.serializar(async () => {
      await rm(ruta, { force: true });
      if (id === 'github' && this.tokenGithubViejo)
        await rm(this.tokenGithubViejo, { force: true });
    });
  }

  /**
   * Ids de las credenciales de prueba de recorrido guardadas de un sitio
   * (`recorrido:<sitio>:_prueba:<campo>`), para que «Probar con IA» pueda referenciarlas y la
   * pestaña listarlas. Nunca devuelve valores. `_prueba` es un segmento reservado (el `slug` de un
   * nombre de recorrido nunca produce `_`), así que no colisiona con los secretos de un recorrido.
   */
  async listarPruebaRecorrido(sitioId: string): Promise<string[]> {
    const pref = `recorrido-${sitioId}-_prueba-`;
    let nombres: string[];
    try {
      nombres = await readdir(this.carpeta);
    } catch {
      return [];
    }
    const ids: string[] = [];
    for (const n of nombres)
      if (n.startsWith(pref) && n.endsWith('.bin'))
        ids.push(`recorrido:${sitioId}:_prueba:${n.slice(pref.length, -4)}`);
    return ids.sort();
  }

  /** Solo dice si hay uno guardado (nunca lo devuelve). */
  hay(id: IdSecreto): boolean {
    if (existsSync(this.ruta(id))) return true;
    return id === 'github' && !!this.tokenGithubViejo && existsSync(this.tokenGithubViejo);
  }

  /**
   * Lo que puede ver el renderer: si hay uno y sus 4 últimos caracteres. Si no se puede
   * descifrar, sigue configurado pero sin final.
   */
  async estado(id: IdSecreto): Promise<EstadoSecreto> {
    if (!this.hay(id)) return { configurada: false, final: null };
    try {
      return { configurada: true, final: finalDeClave(await this.leer(id)) };
    } catch {
      return { configurada: true, final: null };
    }
  }

  // ---- Token de GitHub (nombres que ya usa el IPC) ----

  guardarTokenGithub(token: string): Promise<void> {
    return this.guardar('github', token);
  }

  leerTokenGithub(): Promise<string | null> {
    return this.leer('github');
  }

  borrarTokenGithub(): Promise<void> {
    return this.borrar('github');
  }

  hayTokenGithub(): boolean {
    return this.hay('github');
  }
}

/** Para pruebas o si no hay safeStorage: nunca guarda ni devuelve nada. */
export const SECRETOS_NO_DISPONIBLES: Pick<
  AlmacenSecretos,
  | 'guardar'
  | 'leer'
  | 'borrar'
  | 'hay'
  | 'estado'
  | 'guardarTokenGithub'
  | 'leerTokenGithub'
  | 'borrarTokenGithub'
  | 'hayTokenGithub'
  | 'disponible'
> = {
  disponible: () => false,
  guardar: async () => {
    throw new Error(MENSAJE_SIN_CIFRADO);
  },
  leer: async () => null,
  borrar: async () => undefined,
  hay: () => false,
  estado: async () => ({ configurada: false, final: null }),
  guardarTokenGithub: async () => {
    throw new Error(MENSAJE_SIN_CIFRADO);
  },
  leerTokenGithub: async () => null,
  borrarTokenGithub: async () => undefined,
  hayTokenGithub: () => false,
};
