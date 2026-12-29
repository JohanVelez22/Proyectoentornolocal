import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

/**
 * Deja las bases de WolfCore Dev ya configuradas en DBeaver y pgAdmin (1.0.2), para que el usuario
 * no escriba servidor, puerto, usuario ni contraseña.
 *
 * - DBeaver lee, además de `data-sources.json`, cualquier `data-sources-*.json` de su proyecto: aquí
 *   se escribe SOLO `data-sources-wolfcore.json` y su pareja de credenciales. Las conexiones del
 *   usuario no se leen ni se tocan. La contraseña queda como cuando se marca «Guardar contraseña»
 *   en DBeaver: cifrada con la clave fija del programa, así que lo que protege de verdad el archivo
 *   son sus permisos (`restringir`: solo el usuario actual).
 * - pgAdmin recibe los servidores con su propio `setup.py load-servers` y la contraseña por un
 *   `passfile` de PostgreSQL con esos mismos permisos (nunca por la línea de órdenes).
 */

/** Motor, puerto y cuenta de una base de WolfCore Dev encendida. */
export interface ConexionCliente {
  /** Id de la instancia (`postgresql@17`) o del motor. */
  id: string;
  motor: 'mysql' | 'mariadb' | 'postgresql';
  version: string;
  puerto: number;
  usuario: string;
  clave: string;
}

export const GRUPO_CLIENTES = 'WolfCore Dev';
const NOMBRE_MOTOR = { mysql: 'MySQL', mariadb: 'MariaDB', postgresql: 'PostgreSQL' } as const;

const nombreDe = (c: ConexionCliente): string => `${NOMBRE_MOTOR[c.motor]} ${c.version}`.trim();

type Objeto = Record<string, unknown>;
const esObjeto = (v: unknown): v is Objeto =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/* ───────────── DBeaver ───────────── */

/** Clave con la que DBeaver Community cifra sus credenciales locales (pública, en su código). */
const CLAVE_DBEAVER = Buffer.from('babb4a9f774ab853c96c2d653dfe544a', 'hex');

export function cifrarDbeaver(datos: Objeto, iv: Buffer = randomBytes(16)): Buffer {
  const c = createCipheriv('aes-128-cbc', CLAVE_DBEAVER, iv);
  return Buffer.concat([iv, c.update(JSON.stringify(datos), 'utf8'), c.final()]);
}

export function descifrarDbeaver(datos: Buffer): Objeto {
  const d = createDecipheriv('aes-128-cbc', CLAVE_DBEAVER, datos.subarray(0, 16));
  const texto = Buffer.concat([d.update(datos.subarray(16)), d.final()]).toString('utf8');
  const o: unknown = JSON.parse(texto);
  if (!esObjeto(o)) throw new Error('Credenciales de DBeaver no válidas');
  return o;
}

/** Carpeta del proyecto «General» de DBeaver, donde guarda sus conexiones, según el sistema. */
export function carpetaDbeaver(
  sistema: NodeJS.Platform,
  personal: string,
  entorno: NodeJS.ProcessEnv,
): string {
  const p = sistema === 'win32' ? path.win32 : path.posix;
  const datos =
    sistema === 'win32'
      ? entorno.APPDATA || p.join(personal, 'AppData', 'Roaming')
      : sistema === 'darwin'
        ? p.join(personal, 'Library')
        : entorno.XDG_DATA_HOME || p.join(personal, '.local', 'share');
  return p.join(datos, 'DBeaverData', 'workspace6', 'General', '.dbeaver');
}

export function conexionDbeaver(c: ConexionCliente): Objeto {
  const pg = c.motor === 'postgresql';
  const base = pg ? 'postgres' : '';
  const esquema = pg ? 'postgresql' : c.motor;
  return {
    provider: pg ? 'postgresql' : 'mysql',
    driver: pg ? 'postgres-jdbc' : c.motor === 'mysql' ? 'mysql8' : 'mariaDB',
    name: `${nombreDe(c)} (WolfCore Dev)`,
    'save-password': true,
    folder: GRUPO_CLIENTES,
    configuration: {
      host: '127.0.0.1',
      port: String(c.puerto),
      ...(base ? { database: base } : {}),
      url: `jdbc:${esquema}://127.0.0.1:${c.puerto}/${base}`,
      configurationType: 'MANUAL',
      type: 'dev',
      // MySQL 8 pide la clave pública del servidor; sin esto la conexión local se rechaza.
      ...(c.motor === 'mysql' ? { properties: { allowPublicKeyRetrieval: 'true' } } : {}),
      ...(pg ? { 'provider-properties': { '@dbeaver-show-non-default-db@': 'true' } } : {}),
      'auth-model': 'native',
    },
  };
}

export interface DepsClientes {
  /** Deja un archivo legible solo por el usuario actual; `false` si no pudo. */
  restringir: (ruta: string) => Promise<boolean>;
}

/** Escribe un archivo con secretos: el temporal se restringe vacío, antes de tener contenido. */
async function escribirPrivado(ruta: string, datos: string | Buffer, d: DepsClientes) {
  const tmp = `${ruta}.${randomBytes(4).toString('hex')}.tmp`;
  try {
    await writeFile(tmp, '', { mode: 0o600 });
    if (!(await d.restringir(tmp))) throw new Error('No se pudo proteger el archivo de conexión');
    await writeFile(tmp, datos);
    await rename(tmp, ruta);
  } finally {
    await rm(tmp, { force: true }).catch(() => undefined);
  }
}

/**
 * Escribe las conexiones encendidas en los archivos de WolfCore Dev dentro de DBeaver. Las de
 * instancias apagadas (`vigentes`) que ya estaban se conservan; las de instancias quitadas, no.
 * Devuelve cuántas quedaron.
 */
export async function prepararDbeaver(
  carpeta: string,
  conexiones: readonly ConexionCliente[],
  vigentes: readonly string[],
  d: DepsClientes,
): Promise<number> {
  const rFuentes = path.join(carpeta, 'data-sources-wolfcore.json');
  const rClaves = path.join(carpeta, 'credentials-config-wolfcore.json');
  let previas: Objeto = {};
  let clavesPrevias: Objeto = {};
  try {
    const o: unknown = JSON.parse(await readFile(rFuentes, 'utf8'));
    if (esObjeto(o) && esObjeto(o.connections)) previas = o.connections;
    clavesPrevias = descifrarDbeaver(await readFile(rClaves));
  } catch {
    // Primera vez, o archivos ilegibles: se rehacen con lo que está encendido.
    previas = {};
    clavesPrevias = {};
  }
  const connections: Objeto = {};
  const claves: Objeto = {};
  for (const id of vigentes) {
    const k = `wolfcore-${id}`;
    if (esObjeto(previas[k]) && clavesPrevias[k] !== undefined) {
      connections[k] = previas[k];
      claves[k] = clavesPrevias[k];
    }
  }
  for (const c of conexiones) {
    const k = `wolfcore-${c.id}`;
    // Lo que el usuario cambió en DBeaver (color, filtros…) se respeta; se renueva la dirección.
    connections[k] = { ...(esObjeto(previas[k]) ? previas[k] : {}), ...conexionDbeaver(c) };
    claves[k] = { '#connection': { user: c.usuario, password: c.clave } };
  }
  const total = Object.keys(connections).length;
  if (total === 0) return 0;
  await mkdir(carpeta, { recursive: true });
  await escribirPrivado(rClaves, cifrarDbeaver(claves), d);
  await writeFile(
    rFuentes,
    JSON.stringify({ folders: { [GRUPO_CLIENTES]: {} }, connections }, null, '\t'),
  );
  return total;
}

/* ───────────── pgAdmin ───────────── */

/** Línea de un `passfile` de PostgreSQL (`:` y `\` van escapados). */
export function lineaPgpass(c: ConexionCliente): string {
  if (/[\r\n]/.test(c.clave)) throw new Error('La contraseña no puede tener saltos de línea');
  const e = (s: string): string => s.replace(/[\\:]/g, (x) => `\\${x}`);
  return `127.0.0.1:${c.puerto}:*:${e(c.usuario)}:${e(c.clave)}`;
}

/** Servidores en el formato de `setup.py load-servers`. Nunca lleva contraseñas. */
export function servidoresPgAdmin(
  conexiones: readonly Pick<ConexionCliente, 'motor' | 'version' | 'puerto' | 'usuario'>[],
  o: { host?: string; passfile?: string } = {},
): string {
  const Servers: Objeto = {};
  conexiones
    .filter((c) => c.motor === 'postgresql')
    .forEach((c, i) => {
      Servers[String(i + 1)] = {
        Name: `PostgreSQL ${c.version}`.trim(),
        Group: GRUPO_CLIENTES,
        Host: o.host ?? '127.0.0.1',
        Port: c.puerto,
        MaintenanceDB: 'postgres',
        Username: c.usuario,
        ConnectionParameters: {
          sslmode: 'prefer',
          connect_timeout: 10,
          ...(o.passfile ? { passfile: o.passfile } : {}),
        },
      };
    });
  return JSON.stringify({ Servers }, null, 2);
}

/** Lo que hace falta para llamar al `setup.py` de una instalación de pgAdmin. */
export interface HerramientasPgAdmin {
  python: string;
  setup: string;
  /** Carpeta con las bibliotecas de PostgreSQL que necesita (Windows). */
  bibliotecas: string | null;
}

/** Python y `setup.py` que acompañan a un ejecutable de pgAdmin, según el sistema. */
export function herramientasPgAdmin(sistema: NodeJS.Platform, exe: string): HerramientasPgAdmin {
  if (sistema === 'win32') {
    const p = path.win32;
    const runtime = p.dirname(exe);
    const raiz = p.dirname(runtime);
    return {
      python: p.join(raiz, 'python', 'python.exe'),
      setup: p.join(raiz, 'web', 'setup.py'),
      bibliotecas: runtime,
    };
  }
  const p = path.posix;
  if (sistema === 'darwin') {
    const contenido = p.dirname(p.dirname(exe));
    return {
      python: p.join(contenido, 'Frameworks/Python.framework/Versions/Current/bin/python3'),
      setup: p.join(contenido, 'Resources/web/setup.py'),
      bibliotecas: null,
    };
  }
  return {
    python: '/usr/pgadmin4/venv/bin/python3',
    setup: '/usr/pgadmin4/web/setup.py',
    bibliotecas: null,
  };
}

export interface DepsPgAdminServidores extends DepsClientes {
  /** Carpeta propia para el `passfile` y la lista de servidores ya registrados. */
  carpeta: string;
  /** Corre `python setup.py …`; devuelve el código de salida. */
  correr: (args: string[]) => Promise<number>;
}

/** Cuenta única de pgAdmin en modo escritorio. */
const CUENTA_ESCRITORIO = 'pgadmin4@pgadmin.org';

/**
 * Registra en pgAdmin los PostgreSQL encendidos que aún no se le dieron (por id y puerto) y deja al
 * día el `passfile`. Si el usuario borra uno en pgAdmin, no se le vuelve a poner. Devuelve cuántos
 * se añadieron.
 */
export async function registrarEnPgAdmin(
  conexiones: readonly ConexionCliente[],
  d: DepsPgAdminServidores,
): Promise<number> {
  const pg = conexiones.filter((c) => c.motor === 'postgresql');
  if (!pg.length) return 0;
  await mkdir(d.carpeta, { recursive: true });
  const passfile = path.join(d.carpeta, 'pgadmin-pgpass.conf');
  const registro = path.join(d.carpeta, 'pgadmin-servidores.json');
  const leido: unknown = await readFile(registro, 'utf8')
    .then((t) => JSON.parse(t) as unknown)
    .catch(() => null);
  const hechos: Objeto = esObjeto(leido) ? leido : {};
  // Las claves de servidores apagados se conservan: siguen registrados en pgAdmin.
  const anteriores = (await readFile(passfile, 'utf8').catch(() => ''))
    .split('\n')
    .filter((l) => l && !pg.some((c) => l.startsWith(`127.0.0.1:${c.puerto}:`)));
  await escribirPrivado(passfile, [...anteriores, ...pg.map(lineaPgpass), ''].join('\n'), d);
  const nuevos = pg.filter((c) => hechos[c.id] !== c.puerto);
  if (!nuevos.length) return 0;
  const lista = path.join(d.carpeta, 'pgadmin-nuevos.json');
  await writeFile(lista, servidoresPgAdmin(nuevos, { passfile }));
  try {
    // `setup-db` crea la configuración la primera vez y no cambia nada si ya existe.
    for (const args of [['setup-db'], ['load-servers', lista, '--user', CUENTA_ESCRITORIO]]) {
      const codigo = await d.correr(args);
      if (codigo !== 0) throw new Error(`pgAdmin no aceptó ${args[0]} (código ${codigo})`);
    }
  } finally {
    await rm(lista, { force: true }).catch(() => undefined);
  }
  for (const c of nuevos) hechos[c.id] = c.puerto;
  await writeFile(registro, JSON.stringify(hechos));
  return nuevos.length;
}
