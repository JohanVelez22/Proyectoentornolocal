import { existsSync } from 'node:fs';
import { mkdir, open, rm, writeFile } from 'node:fs/promises';
import { createHash, randomUUID } from 'node:crypto';
import os from 'node:os';
import path from 'node:path';
import type { DefProceso } from '../../procesos/supervisor';
import { registrarDefinicion } from '../datos';
import type { CtxServicio, DefServicio } from '../definicion';
import { nombreEjecutable, sistemaBinarios } from '../../plataforma/sistema';
import { leerAjuste, rutaAjuste, rutaLogLento } from '../../bd/consultasLentas/ajustes';

export type VarianteMysql = 'mysql' | 'mariadb';

const exe = (c: CtxServicio, nombre: string): string => path.join(c.bin, 'bin', nombre);
/** Primer ejecutable que exista en bin/ (el nombre mariadb-* gana al heredado mysql_*). */
const elegir = (c: CtxServicio, candidatos: string[]): string =>
  exe(c, candidatos.find((n) => existsSync(exe(c, n))) ?? candidatos[0]!);
const adelante = (p: string): string => p.replaceAll('\\', '/');

/** Contenido del my.ini; las rutas llevan "/" porque MySQL trata "\" como escape. */
export function contenidoIni(
  v: VarianteMysql,
  datadir: string,
  puerto: number,
  lentas?: { segundos: number; archivo: string },
  /** MariaDB: carpeta propia y vacía a la que queda limitado el SQL que toca archivos. */
  carpetaArchivos?: string,
  /**
   * Carpeta temporal propia del servidor. Sin ella usa la del sistema (%TEMP%), que cualquier
   * limpieza del equipo puede vaciar mientras una consulta tiene allí sus tablas temporales.
   */
  carpetaTemporal?: string,
  /** Linux y macOS: su propio socket y, en MariaDB, la carpeta del programa. */
  unix?: { socket: string; programa?: string },
): string {
  const lineas = [
    '[mysqld]',
    `datadir="${adelante(datadir)}"`,
    `port=${puerto}`,
    'bind-address=127.0.0.1',
    'character-set-server=utf8mb4',
    // El SQL no lee ni escribe archivos del equipo (LOAD DATA, INTO OUTFILE, LOAD_FILE): un
    // entorno de desarrollo no lo necesita y un volcado ajeno no debe poder usarlo.
    'local-infile=0',
  ];
  // MySQL admite NULL (nada); MariaDB solo una carpeta, así que se le da una propia y vacía.
  if (v === 'mysql') lineas.push('secure-file-priv=NULL');
  else if (carpetaArchivos) lineas.push(`secure-file-priv="${adelante(carpetaArchivos)}"`);
  if (v === 'mysql') lineas.push('mysqlx=OFF');
  if (carpetaTemporal) lineas.push(`tmpdir="${adelante(carpetaTemporal)}"`);
  if (unix) {
    lineas.push(`socket="${unix.socket}"`);
    if (unix.programa) lineas.push(`basedir="${unix.programa}"`);
  }
  // Consultas lentas (D45b): solo si el usuario las activó; el archivo va en la carpeta de registros.
  if (lentas) {
    lineas.push(
      'slow_query_log=1',
      `long_query_time=${lentas.segundos}`,
      `slow_query_log_file="${adelante(lentas.archivo)}"`,
    );
  }
  return lineas.join('\n') + '\n';
}

/**
 * Socket propio de cada servidor. Con el de fábrica (/tmp/mysql.sock) el segundo que se enciende no
 * arranca: MySQL y MariaDB a la vez, o el MySQL que ya tuviera el equipo. La ruta es corta porque
 * el sistema admite unos 100 caracteres.
 */
const socketPropio = (datos: string): string =>
  path.join(
    os.tmpdir(),
    `wolfcore-${createHash('sha256').update(datos).digest('hex').slice(0, 12)}.sock`,
  );

/** El my.ini va junto a los datos (no dentro: `--initialize` exige la carpeta vacía). */
function rutaIni(c: CtxServicio, v: VarianteMysql): string {
  return path.join(c.rutas.base, 'etc', v, path.basename(c.datos), 'my.ini');
}

async function escribirIni(c: CtxServicio, v: VarianteMysql): Promise<string> {
  const ini = rutaIni(c, v);
  await mkdir(path.dirname(ini), { recursive: true });
  const clave = path.basename(c.datos);
  const ajuste = await leerAjuste(rutaAjuste(c.rutas, v, clave));
  const lentas = ajuste?.activo
    ? { segundos: ajuste.segundos, archivo: rutaLogLento(c.rutas, v, clave) }
    : undefined;
  // mysqld no crea la carpeta del slow log: si falta, el registro no arranca.
  if (lentas) {
    const carpeta = path.dirname(lentas.archivo);
    await mkdir(carpeta, { recursive: true });
    // Lleva SQL con sus literales: solo el usuario la lee (también si la creó el arranque).
    await c.restringir?.(carpeta, { carpeta: true }).catch(() => false);
  }
  let carpetaArchivos: string | undefined;
  if (v === 'mariadb') {
    carpetaArchivos = path.join(path.dirname(ini), 'sin-archivos');
    await mkdir(carpetaArchivos, { recursive: true });
  }
  // Junto a su my.ini: una por versión. El servidor no la crea y sin ella no arranca.
  const carpetaTemporal = path.join(path.dirname(ini), 'temporales');
  await mkdir(carpetaTemporal, { recursive: true });
  await writeFile(
    ini,
    contenidoIni(
      v,
      c.datos,
      c.puerto,
      lentas,
      carpetaArchivos,
      carpetaTemporal,
      // El paquete de MariaDB busca lo suyo en /usr/local/mysql si no se le dice dónde está.
      sistemaBinarios() === 'win32'
        ? undefined
        : { socket: socketPropio(c.datos), ...(v === 'mariadb' ? { programa: c.bin } : {}) },
    ),
    'utf8',
  );
  return ini;
}

const sinClave = (texto: string, clave: string): string =>
  clave ? texto.split(clave).join('***') : texto;

function falla(nombre: string, c: CtxServicio, salida: string): Error {
  const detalle = sinClave(salida, c.credenciales.clave).trim().split(/\r?\n/).slice(-3).join(' ');
  return new Error(`No se pudo inicializar ${nombre}${detalle ? `: ${detalle}` : '.'}`);
}

/** root por socket/localhost y también por TCP a 127.0.0.1, sin depender de la resolución de nombres. */
function sqlRoot(clave: string): string {
  return [
    `ALTER USER 'root'@'localhost' IDENTIFIED BY '${clave}';`,
    `CREATE USER IF NOT EXISTS 'root'@'127.0.0.1' IDENTIFIED BY '${clave}';`,
    `ALTER USER 'root'@'127.0.0.1' IDENTIFIED BY '${clave}';`,
    "GRANT ALL PRIVILEGES ON *.* TO 'root'@'127.0.0.1' WITH GRANT OPTION;",
    '',
  ].join('\n');
}

export function defMysql(v: VarianteMysql): DefServicio {
  const mysql = v === 'mysql';
  const nombre = mysql ? 'MySQL' : 'MariaDB';
  const servidor = mysql ? nombreEjecutable('mysqld') : nombreEjecutable('mariadbd');

  const def: DefServicio = {
    id: v,
    nombre,
    categoria: 'bd',
    puertoPorDefecto: mysql ? 3306 : 3307,
    puertoAlternativo: mysql ? 3308 : 3309,

    async inicializar(c) {
      const ini = await escribirIni(c, v);
      await mkdir(c.rutas.tmp(), { recursive: true });
      const clave = c.credenciales.clave.replaceAll('\\', '\\\\').replaceAll("'", "\\'");
      if (mysql) {
        // La clave viaja en un archivo temporal (nunca en args): MySQL ejecuta el
        // init-file durante --initialize, cuando el usuario root ya existe.
        const sql = path.join(c.rutas.tmp(), `init-${randomUUID()}.sql`);
        try {
          // Lleva la clave de root: se crea nuevo y solo para el usuario (0600), nunca con los
          // permisos por defecto de la carpeta temporal.
          const f = await open(sql, 'wx', 0o600);
          try {
            await f.writeFile(sqlRoot(clave), 'utf8');
          } finally {
            await f.close();
          }
          const r = await c.exec(exe(c, servidor), [
            `--defaults-file=${ini}`,
            '--initialize-insecure',
            `--init-file=${sql}`,
          ]);
          if (r.codigo !== 0) throw falla(nombre, c, r.stderr || r.stdout);
        } finally {
          await rm(sql, { force: true });
        }
        return;
      }
      await mkdir(path.dirname(c.datos), { recursive: true });
      const enWindows = sistemaBinarios() === 'win32';
      // En Linux es un guion que viene en `scripts`: sin buscar el nombre del equipo en la red, sin
      // el my.cnf del sistema y sin la base de pruebas, que trae un usuario anónimo.
      const instalar = await c.exec(
        enWindows
          ? elegir(c, [
              nombreEjecutable('mariadb-install-db'),
              nombreEjecutable('mysql_install_db'),
            ])
          : path.join(c.bin, 'scripts', 'mariadb-install-db'),
        enWindows
          ? [`--datadir=${c.datos}`]
          : [
              '--no-defaults',
              `--basedir=${c.bin}`,
              `--datadir=${c.datos}`,
              '--auth-root-authentication-method=normal',
              '--skip-test-db',
              '--force',
            ],
      );
      if (instalar.codigo !== 0) throw falla(nombre, c, instalar.stderr || instalar.stdout);
      // La clave entra por la entrada estándar del servidor en modo bootstrap.
      const r = await c.exec(
        exe(c, servidor),
        [`--defaults-file=${ini}`, '--bootstrap', '--console'],
        {
          entrada:
            // El guion de Linux deja además un root sin clave con el nombre del equipo.
            (enWindows
              ? ''
              : "DELETE FROM mysql.global_priv WHERE User='root' AND Host NOT IN ('localhost', '127.0.0.1');\n") +
            'FLUSH PRIVILEGES;\n' +
            sqlRoot(clave),
        },
      );
      if (r.codigo !== 0) throw falla(nombre, c, r.stderr || r.stdout);
    },

    async proceso(c): Promise<DefProceso> {
      // Se regenera en cada arranque: el puerto puede haber cambiado.
      const ini = await escribirIni(c, v);
      return {
        id: v,
        comando: exe(c, servidor),
        args: [`--defaults-file=${ini}`, '--console'],
        cwd: c.bin,
        puerto: c.puerto,
        log: c.rutas.logs(`${v}.log`),
        reiniciar: false,
      };
    },

    async detenerLimpio(c: CtxServicio): Promise<void> {
      // La clave va por la variable de entorno del cliente: no aparece en args ni en disco.
      const r = await c.exec(
        elegir(
          c,
          mysql
            ? [nombreEjecutable('mysqladmin')]
            : [nombreEjecutable('mariadb-admin'), nombreEjecutable('mysqladmin')],
        ),
        ['--user=root', '--host=127.0.0.1', `--port=${c.puerto}`, 'shutdown'],
        { env: { MYSQL_PWD: c.credenciales.clave } },
      );
      if (r.codigo !== 0) throw new Error(`No se pudo apagar ${nombre} de forma limpia.`);
    },
  };
  return def;
}

registrarDefinicion(defMysql('mysql'));
registrarDefinicion(defMysql('mariadb'));
