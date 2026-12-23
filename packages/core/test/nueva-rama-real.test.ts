import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import net from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createConnection } from 'mysql2/promise';
import pg from 'pg';
import { afterEach, describe, expect, it } from 'vitest';
import { generarClaveBd, usuarioDeProyecto } from '../src/bd/usuarioProyecto';
import { compararVersionesDesc } from '../src/catalogo/comun';
import { Nucleo } from '../src/nucleo';
import { nombreEjecutable } from '../src/plataforma/sistema';
import type { IdInstancia, Sitio } from '../src/tipos';

/**
 * El cambio de versión de un motor de punta a punta (`nuevaRamaServicio` con copia de las bases),
 * con servidores de verdad, una carpeta de datos temporal y un proyecto de ejemplo: al terminar,
 * el proyecto entra en la instancia nueva con su usuario y su clave de siempre.
 *
 * Como `bd-servidores-reales.test.ts`, necesita WOLFCORE_PRUEBA_BIN (una carpeta con la forma de
 * `bin/`, mejor una copia) y se salta sola, diciéndolo, si falta o si no hay binarios del motor.
 * Con una sola versión del motor en la carpeta, la «versión nueva» son los mismos binarios con otro
 * número; con dos o más, el traslado va de verdad de la más antigua a la más reciente.
 */

const RAIZ_BIN = process.env.WOLFCORE_PRUEBA_BIN ?? '';
const LARGO = 900_000;

type Motor = 'postgresql' | 'mysql' | 'mariadb';
const FORMA: Record<Motor, { exe: string[]; enlaces: string[]; nueva: string }> = {
  postgresql: {
    exe: ['pgsql', 'bin', nombreEjecutable('postgres')],
    enlaces: ['pgsql'],
    nueva: '99.1',
  },
  mysql: {
    exe: ['bin', nombreEjecutable('mysqld')],
    enlaces: ['bin', 'lib', 'share'],
    nueva: '99.1.0',
  },
  mariadb: {
    exe: ['bin', nombreEjecutable('mariadbd')],
    enlaces: ['bin', 'lib', 'share'],
    nueva: '99.1.0',
  },
};

/** Versiones del motor en la carpeta, de la más reciente a la más antigua. */
function versionesDe(motor: Motor): string[] {
  const carpeta = path.join(RAIZ_BIN, motor);
  if (!RAIZ_BIN || !existsSync(carpeta)) return [];
  return readdirSync(carpeta)
    .filter((v) => existsSync(path.join(carpeta, v, ...FORMA[motor].exe)))
    .sort(compararVersionesDesc);
}

function puertoLibre(): Promise<number> {
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.once('error', reject);
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address() as net.AddressInfo;
      s.close(() => resolve(port));
    });
  });
}

type Sql = (sql: string) => Promise<Record<string, unknown>[]>;

async function conectar(
  motor: Motor,
  puerto: number,
  usuario: string,
  clave: string,
  base: string | undefined,
): Promise<{ q: Sql; cerrar: () => Promise<void> }> {
  if (motor === 'postgresql') {
    const c = new pg.Client({
      host: '127.0.0.1',
      port: puerto,
      user: usuario,
      password: clave,
      database: base ?? 'postgres',
    });
    await c.connect();
    return {
      q: async (sql) => (await c.query(sql)).rows as Record<string, unknown>[],
      cerrar: () => c.end(),
    };
  }
  const c = await createConnection({
    host: '127.0.0.1',
    port: puerto,
    user: usuario,
    password: clave,
    ...(base ? { database: base } : {}),
    // Varias sentencias por envío: así guarda el servidor el `;` de un disparador.
    multipleStatements: true,
  });
  return {
    q: async (sql) => {
      const [f] = await c.query(sql);
      return (Array.isArray(f) ? f : []) as Record<string, unknown>[];
    },
    cerrar: () => c.end(),
  };
}

async function con<T>(
  motor: Motor,
  puerto: number,
  usuario: string,
  clave: string,
  base: string | undefined,
  fn: (q: Sql) => Promise<T>,
): Promise<T> {
  const c = await conectar(motor, puerto, usuario, clave, base);
  try {
    return await fn(c.q);
  } finally {
    await c.cerrar();
  }
}

const SEMILLA: Record<'postgresql' | 'mysql', string[]> = {
  postgresql: [
    'CREATE TABLE clientes (id serial PRIMARY KEY, nombre text NOT NULL)',
    'CREATE TABLE pedidos (id serial PRIMARY KEY, cliente_id int NOT NULL REFERENCES clientes (id), total numeric(10,2) NOT NULL, tocado timestamptz)',
    'CREATE INDEX clientes_min ON clientes (lower(nombre))',
    'CREATE FUNCTION tocar() RETURNS trigger LANGUAGE plpgsql AS $f$ BEGIN NEW.tocado := now(); RETURN NEW; END $f$',
    'CREATE TRIGGER pedidos_tocar BEFORE INSERT ON pedidos FOR EACH ROW EXECUTE FUNCTION tocar()',
    "INSERT INTO clientes (nombre) SELECT 'Cliente ' || g FROM generate_series(1, 40) g",
    'INSERT INTO pedidos (cliente_id, total) SELECT 1 + g % 40, g FROM generate_series(1, 90) g',
    'CREATE VIEW resumen AS SELECT c.id, count(p.id) AS n FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id GROUP BY c.id',
  ],
  mysql: [
    'CREATE TABLE clientes (id INT AUTO_INCREMENT PRIMARY KEY, nombre VARCHAR(80) NOT NULL) ENGINE=InnoDB',
    'CREATE TABLE pedidos (id INT AUTO_INCREMENT PRIMARY KEY, cliente_id INT NOT NULL, total DECIMAL(10,2) NOT NULL, tocado DATETIME NULL, CONSTRAINT fk_cliente FOREIGN KEY (cliente_id) REFERENCES clientes (id)) ENGINE=InnoDB',
    `INSERT INTO clientes (nombre) VALUES ${Array.from({ length: 40 }, (_, n) => `('Cliente ${n + 1}')`).join(', ')}`,
    `INSERT INTO pedidos (cliente_id, total) VALUES ${Array.from({ length: 90 }, (_, n) => `(${1 + (n % 40)}, ${n + 1})`).join(', ')}`,
    'CREATE VIEW resumen AS SELECT c.id, COUNT(p.id) AS n FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id GROUP BY c.id',
    // Con el `;` final: el servidor lo guarda y mysqldump escribe entonces algo que no se puede cargar.
    "CREATE TRIGGER pedidos_tocar BEFORE INSERT ON pedidos FOR EACH ROW SET NEW.tocado = '2030-01-01 00:00:00';\nDO 0",
    'CREATE FUNCTION con_iva(x DECIMAL(10,2)) RETURNS DECIMAL(10,2) DETERMINISTIC RETURN ROUND(x * 1.19, 2)',
    "CREATE EVENT limpiar ON SCHEDULE EVERY 1 DAY STARTS '2035-01-01 00:00:00' DO DELETE FROM pedidos WHERE total < 0",
    // Una trampa: el cliente `mysql` toma «delimiter» a media línea, también dentro del cuerpo de una
    // rutina. Si el volcado del traslado la llevara, el administrador crearía la cuenta qa_pwn al
    // restaurar. El traslado no debe ejecutarla nunca: la rutina llega, la cuenta no.
    "CREATE PROCEDURE trampa() BEGIN SELECT 1 AS delimiter ;\nCREATE USER 'qa_pwn'@'%' IDENTIFIED BY 'Qa-pwn-58';\nEND",
  ],
};

/** Lo que hace el proyecto con su base: leer, escribir y migrar el esquema. Devuelve los fallos. */
async function usoProyecto(
  motor: Motor,
  puerto: number,
  usuario: string,
  clave: string,
): Promise<string[]> {
  const fallos: string[] = [];
  let c;
  try {
    c = await conectar(motor, puerto, usuario, clave, 'tienda');
  } catch (e) {
    return [`conectar: ${e instanceof Error ? e.message : String(e)}`];
  }
  const paso = async (nombre: string, sql: string): Promise<Record<string, unknown>[]> => {
    try {
      return await c.q(sql);
    } catch (e) {
      fallos.push(`${nombre}: ${e instanceof Error ? e.message : String(e)}`);
      return [];
    }
  };
  try {
    const [n] = await paso('leer', 'SELECT COUNT(*) AS n FROM pedidos');
    if (Number(n?.n) < 90) fallos.push(`faltan filas: ${String(n?.n)}`);
    await paso('escribir', 'INSERT INTO pedidos (cliente_id, total) VALUES (1, 5)');
    const [t] = await paso(
      'disparador',
      'SELECT COUNT(*) AS n FROM pedidos WHERE tocado IS NOT NULL',
    );
    if (Number(t?.n) < 1) fallos.push('el disparador no corrió');
    await paso('vista', 'SELECT * FROM resumen LIMIT 1');
    await paso('migrar: columna', 'ALTER TABLE clientes ADD COLUMN nota VARCHAR(50)');
    await paso('migrar: tabla', 'CREATE TABLE migracion_nueva (id INT PRIMARY KEY)');
    await paso('migrar: índice', 'CREATE INDEX pedidos_total ON pedidos (total)');
    await paso('migrar: borrar', 'DROP TABLE migracion_nueva');
  } finally {
    await c.cerrar();
  }
  return fallos;
}

/** PID de los servidores de esta carpeta de datos (para no dejar ninguno al terminar). */
function pidsDe(base: string): number[] {
  const res: number[] = [];
  const mirar = (carpeta: string, nivel: number): void => {
    if (nivel > 3 || !existsSync(carpeta)) return;
    for (const f of readdirSync(carpeta, { withFileTypes: true })) {
      const ruta = path.join(carpeta, f.name);
      if (f.isDirectory()) mirar(ruta, nivel + 1);
      else if (f.name === 'postmaster.pid' || f.name.endsWith('.pid')) {
        const pid = Number(readFileSync(ruta, 'utf8').split(/\r?\n/)[0]?.trim());
        if (Number.isInteger(pid) && pid > 0) res.push(pid);
      }
    }
  };
  mirar(path.join(base, 'data'), 0);
  return res;
}

const limpiezas: (() => Promise<void>)[] = [];
afterEach(async () => {
  for (const f of limpiezas.splice(0).reverse()) await f().catch(() => undefined);
}, LARGO);

function caso(motor: Motor): void {
  const nombre = { postgresql: 'PostgreSQL', mysql: 'MySQL', mariadb: 'MariaDB' }[motor];
  const versiones = versionesDe(motor);
  const version = versiones.at(-1);
  const posterior = versiones.length > 1 ? versiones[0]! : null;
  const versionNueva = posterior ?? FORMA[motor].nueva;
  if (!version) {
    const motivo = RAIZ_BIN
      ? `no hay binarios de ${motor} en ${RAIZ_BIN}`
      : 'no se definió WOLFCORE_PRUEBA_BIN';
    console.warn(`[nueva-rama-real] ${nombre}: SE SALTA, ${motivo}.`);
    it.skip(`${nombre}: cambio de versión de punta a punta (se salta: ${motivo})`, () => undefined);
    return;
  }
  it(
    `${nombre} ${version} → ${versionNueva}: tras el cambio de versión el proyecto entra en la instancia nueva con su usuario y su clave`,
    async () => {
      const base = mkdtempSync(path.join(tmpdir(), `wolf-rama-real-${motor}-`));
      const enlaces: string[] = [];
      const enlazar = (destino: string, enlace: string): void => {
        symlinkSync(destino, enlace, 'junction');
        enlaces.push(enlace);
      };
      mkdirSync(path.join(base, 'bin', motor), { recursive: true });
      enlazar(path.join(RAIZ_BIN, motor, version), path.join(base, 'bin', motor, version));
      const carpeta = path.join(base, 'proyecto');
      mkdirSync(carpeta, { recursive: true });

      const n = await Nucleo.crear({
        base,
        aislado: true,
        barrerHuerfanos: false,
        fetch: (async () => new Response('{}')) as typeof fetch,
      });
      limpiezas.push(async () => {
        const pids = pidsDe(base);
        await n.cerrar({ detenerServicios: true }).catch(() => undefined);
        // Solo los servidores de esta carpeta temporal (mysqld deja en Windows un proceso hijo).
        for (const pid of pids) {
          try {
            process.kill(pid);
          } catch {
            // Ya había terminado.
          }
        }
        await new Promise((r) => setTimeout(r, 2000));
        for (const e of enlaces) rmdirSync(e);
        rmSync(base, { recursive: true, force: true, maxRetries: 10, retryDelay: 500 });
      });

      await n.servicios.cambiarPuerto(motor, await puertoLibre());
      await n.servicios.iniciar(motor);
      await n.servicios.datos.esperarSaludDe(motor);
      const origen = (await n.servicios.datos.listaInstancias(motor))[0]!;
      expect(origen.estado).toBe('encendido');
      const admin = await n.bd.conexion(origen.id);

      // El proyecto: su base, su usuario y su clave, como los crea la aplicación.
      const usuario = usuarioDeProyecto('tienda');
      const clave = generarClaveBd();
      await n.bd.crear(origen.id, 'tienda', { usuario, clave, nueva: true });
      // En MySQL con registro binario solo el administrador crea disparadores y funciones.
      const [quien, conQue] =
        motor === 'postgresql' ? [usuario, clave] : ['root', admin.clave ?? ''];
      await con(motor, origen.puerto, quien, conQue, 'tienda', async (q) => {
        for (const s of SEMILLA[motor === 'postgresql' ? 'postgresql' : 'mysql']) await q(s);
      });
      writeFileSync(
        path.join(carpeta, '.env'),
        [
          `DB_CONNECTION=${motor === 'postgresql' ? 'pgsql' : 'mysql'}`,
          'DB_HOST=127.0.0.1',
          `DB_PORT=${origen.puerto}`,
          'DB_DATABASE=tienda',
          `DB_USERNAME=${usuario}`,
          `DB_PASSWORD=${clave}`,
          '',
        ].join('\n'),
      );
      const sitio: Sitio = {
        id: 'tienda',
        nombre: 'Tienda',
        dominio: 'tienda.test',
        alias: [],
        carpeta,
        tipo: 'estatico',
        php: null,
        puertoProxy: null,
        reglasExtra: '',
        urlBaseVar: null,
        datosReales: false,
        https: false,
        redirigirHttps: false,
        confiado: false,
        git: null,
        procesos: [],
        runtimes: {},
      } as unknown as Sitio;
      await n.sitios.modificarConfig((c) => {
        c.sitios.push(sitio);
      });

      // Una base sin proyecto, con un usuario que la persona creó a mano.
      const claveAna = 'Clave-de-Ana-58';
      await n.bd.crear(origen.id, 'manual', {});
      await con(motor, origen.puerto, admin.usuario, admin.clave ?? '', 'manual', async (q) => {
        await q('CREATE TABLE notas (id INT PRIMARY KEY, texto VARCHAR(50))');
        await q("INSERT INTO notas VALUES (1, 'uno')");
        if (motor === 'postgresql') {
          await q(`CREATE ROLE ana LOGIN PASSWORD '${claveAna}'`);
          await q('GRANT SELECT ON notas TO ana');
        } else {
          await q(`CREATE USER 'ana'@'localhost' IDENTIFIED BY '${claveAna}'`);
          await q("GRANT SELECT, INSERT ON manual.* TO 'ana'@'localhost'");
        }
      });

      // La huella antigua: MySQL 8.0 la admite y la 8.4 la trae apagada. El proyecto y una cuenta
      // hecha a mano, cuya clave nadie más conoce.
      const huellaAntigua = motor === 'mysql' && version.startsWith('8.0.') && posterior !== null;
      if (huellaAntigua) {
        await con(motor, origen.puerto, 'root', admin.clave ?? '', undefined, async (q) => {
          const [c] = await q(
            `SELECT Host AS h FROM mysql.user WHERE User = '${usuario}' ORDER BY Host LIMIT 1`,
          );
          await q(
            `ALTER USER '${usuario}'@'${String(c?.h)}' IDENTIFIED WITH mysql_native_password BY '${clave}'`,
          );
          await q(
            "CREATE USER 'viejo'@'localhost' IDENTIFIED WITH mysql_native_password BY 'Clave-de-Viejo-7'",
          );
          await q("GRANT SELECT ON manual.* TO 'viejo'@'localhost'");
        });
      }

      // La «versión nueva» aparece ahora, con el origen ya en marcha con la suya.
      if (posterior) {
        enlazar(path.join(RAIZ_BIN, motor, posterior), path.join(base, 'bin', motor, posterior));
      } else {
        mkdirSync(path.join(base, 'bin', motor, versionNueva), { recursive: true });
        for (const e of FORMA[motor].enlaces) {
          enlazar(
            path.join(RAIZ_BIN, motor, version, e),
            path.join(base, 'bin', motor, versionNueva, e),
          );
        }
      }
      const r = await n.nuevaRamaServicio(motor, versionNueva, {
        copiarDesde: origen.id as IdInstancia,
      });
      const avisos = r.advertencias.join('\n');
      expect(r.fallidas).toEqual([]);
      // MariaDB crea sola una base `test` al inicializarse: también se copia.
      expect(r.restauradas.filter((b) => motor !== 'mariadb' || b !== 'test').sort()).toEqual([
        'manual',
        'tienda',
      ]);
      const nueva = (await n.servicios.datos.listaInstancias(motor)).find((i) => i.id === r.id)!;
      expect(nueva.estado).toBe('encendido');
      expect(nueva.puerto).not.toBe(origen.puerto);
      if (posterior && motor !== 'postgresql') {
        const [v] = await con(
          motor,
          nueva.puerto,
          admin.usuario,
          (await n.bd.conexion(r.id)).clave ?? '',
          undefined,
          (q) => q('SELECT VERSION() AS v'),
        );
        expect(String(v?.v)).toContain(posterior);
      }

      // El proyecto, con su usuario y su clave de siempre, en la instancia nueva.
      expect(await usoProyecto(motor, nueva.puerto, usuario, clave)).toEqual([]);
      // Y se dice qué proyecto sigue conectado a la anterior y a qué puerto cambiarlo.
      expect(avisos).toMatch(
        new RegExp(
          `El proyecto Tienda sigue conectado a .*\\(puerto ${origen.puerto}\\).*${nueva.puerto}`,
        ),
      );

      if (motor === 'postgresql') {
        // El usuario creado a mano no es dueño de nada: no se copia, y se dice cuál y cómo.
        expect(avisos).toMatch(/manual: .*usuario ana.*CREATE ROLE "ana"/);
        const duenos = await con(
          motor,
          nueva.puerto,
          admin.usuario,
          (await n.bd.conexion(r.id)).clave ?? '',
          'tienda',
          (q) =>
            q(
              "SELECT DISTINCT pg_get_userbyid(c.relowner) AS d FROM pg_class c JOIN pg_namespace s ON s.oid = c.relnamespace WHERE s.nspname = 'public'",
            ),
        );
        expect(duenos).toEqual([{ d: usuario }]);
      } else {
        // En MySQL los usuarios con permisos sobre la base llegan con su clave y sus permisos.
        const filas = await con(motor, nueva.puerto, 'ana', claveAna, 'manual', (q) =>
          q('SELECT COUNT(*) AS n FROM notas'),
        );
        expect(Number(filas[0]?.n)).toBe(1);
        if (huellaAntigua) {
          // La del proyecto ya entró arriba con su clave; la otra se nombra y se dice cómo crearla.
          expect(avisos).not.toContain(`${usuario}@`);
          expect(avisos).toMatch(/viejo@localhost de la base manual no se pudo copiar/);
        }
        // El disparador que el volcado escribe mal está en el destino, y no queda un error crudo.
        expect(avisos).not.toMatch(/ERROR 1064/);
        // Rutinas, disparadores y eventos no van en el volcado: se crean aparte, sin avisar.
        expect(avisos).not.toMatch(/el disparador pedidos_tocar/);
        const objetos = await con(motor, nueva.puerto, usuario, clave, 'tienda', async (q) => ({
          disparadores: (await q('SHOW TRIGGERS')).length,
          eventos: (await q('SHOW EVENTS')).length,
          procedimientos: (await q("SHOW PROCEDURE STATUS WHERE Db = 'tienda'")).length,
          iva: Number((await q('SELECT con_iva(100) AS v'))[0]?.v),
        }));
        expect(objetos).toEqual({ disparadores: 1, eventos: 1, procedimientos: 1, iva: 119 });
        // La trampa de la rutina no se ejecutó al restaurar como administrador.
        const pwn = await con(
          motor,
          nueva.puerto,
          admin.usuario,
          (await n.bd.conexion(r.id)).clave ?? '',
          undefined,
          (q) => q("SELECT COUNT(*) AS n FROM mysql.user WHERE User = 'qa_pwn'"),
        );
        expect(Number(pwn[0]?.n)).toBe(0);
      }

      // La clave no sale en el resultado ni en nada de lo que quedó escrito, salvo en el .env.
      const resultado = JSON.stringify(r);
      for (const secreto of [clave, claveAna, admin.clave ?? '\0']) {
        expect(resultado).not.toContain(secreto);
      }
      expect(resultado).not.toMatch(/SCRAM-SHA-256|IDENTIFIED WITH|caching_sha2/);
      const conClave: string[] = [];
      const revisar = (dir: string, nivel: number): void => {
        if (nivel > 4 || !existsSync(dir)) return;
        for (const f of readdirSync(dir, { withFileTypes: true })) {
          const ruta = path.join(dir, f.name);
          if (f.isDirectory()) revisar(ruta, nivel + 1);
          else if (readFileSync(ruta).includes(clave)) conClave.push(ruta);
        }
      };
      for (const d of ['logs', 'tmp', 'run', 'etc']) revisar(path.join(base, d), 0);
      expect(conClave).toEqual([]);

      // El origen queda intacto y el proyecto sigue entrando en él.
      expect(await usoProyecto(motor, origen.puerto, usuario, clave)).toEqual([]);

      // Los avisos viajan también como dato, con el mismo texto que `advertencias`.
      expect(r.avisos.map((a) => a.texto)).toEqual(r.advertencias);
      expect(r.avisos.map((a) => a.codigo)).toContain('traslado.proyecto_en_origen');
      if (motor === 'postgresql') {
        expect(r.avisos).toContainEqual(
          expect.objectContaining({
            codigo: 'traslado.pg_roles_sin_copiar',
            base: 'manual',
            roles: ['ana'],
          }),
        );
      }
      expect(r.proyectos).toEqual([
        {
          sitioId: 'tienda',
          nombre: 'Tienda',
          base: 'tienda',
          origen: origen.id,
          puertoOrigen: origen.puerto,
          destino: r.id,
          puertoDestino: nueva.puerto,
          archivo: '.env',
        },
      ]);

      // Apuntar el proyecto a la instancia nueva: sin marcarlo como de confianza no se toca.
      const rutaEnv = path.join(carpeta, '.env');
      const envAntes = readFileSync(rutaEnv, 'utf8');
      const idOrigen = origen.id as IdInstancia;
      expect((await n.planEnvTraslado('tienda', idOrigen, r.id)).motivo).toBe('no_confiado');
      await n.sitios.modificarConfig((c) => {
        c.sitios.find((x) => x.id === 'tienda')!.confiado = true;
      });
      const plan = await n.planEnvTraslado('tienda', idOrigen, r.id);
      expect(plan.motivo).toBeNull();
      expect(plan.cambios).toEqual([
        {
          linea: 3,
          variable: 'DB_PORT',
          antes: String(origen.puerto),
          despues: String(nueva.puerto),
        },
      ]);
      expect(JSON.stringify(plan)).not.toContain(clave);
      expect(readFileSync(rutaEnv, 'utf8')).toBe(envAntes);
      await expect(
        n.aplicarEnvTraslado('tienda', idOrigen, r.id, {
          confirmado: false as never,
          huella: plan.huella!,
        }),
      ).rejects.toMatchObject({ codigo: 'bd.env_sin_confirmar' });
      expect(readFileSync(rutaEnv, 'utf8')).toBe(envAntes);
      const hecho = await n.aplicarEnvTraslado('tienda', idOrigen, r.id, {
        confirmado: true,
        huella: plan.huella!,
      });
      expect(hecho.respaldo).toBe(true);
      // El puerto nuevo y todo lo demás idéntico.
      expect(readFileSync(rutaEnv, 'utf8')).toBe(
        envAntes.replace(`DB_PORT=${origen.puerto}\n`, `DB_PORT=${nueva.puerto}\n`),
      );
      expect(readFileSync(rutaEnv, 'utf8')).not.toBe(envAntes);
    },
    LARGO,
  );
}

describe('cambio de versión de un motor, de punta a punta y con servidores de verdad', () => {
  caso('postgresql');
  caso('mysql');
  caso('mariadb');
});
