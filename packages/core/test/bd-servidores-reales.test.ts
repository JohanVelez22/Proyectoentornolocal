import { spawn, type ChildProcess } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readdirSync, renameSync, rmSync } from 'node:fs';
import { appendFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import net from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createConnection, type Connection } from 'mysql2/promise';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { BasesDeDatos } from '../src/bd/basesDeDatos';
import { Respaldos } from '../src/bd/respaldos';
import { nombreDuenoMysql } from '../src/bd/sqlPermitido';
import { ErrorWolf } from '../src/errores';
import { nombreEjecutable } from '../src/plataforma/sistema';
import { ejecutorPorDefecto } from '../src/plataforma/win';
import { Rutas } from '../src/rutas';
import { contenidoIni } from '../src/servicios/bd/mysql';
import { PG_HBA, parcheConf } from '../src/servicios/bd/postgresql';
import { compararVersionesDesc } from '../src/catalogo/comun';
import type { EstadoServicio } from '../src/tipos';

/**
 * Respaldo, restauración y traslado de bases contra servidores de verdad.
 *
 * No usa nada del equipo por su cuenta: hay que indicarle una carpeta con los binarios, con la
 * misma forma que `bin/` de WolfCore Dev (`postgresql/<versión>/pgsql/bin`, `mysql/<versión>/bin`,
 * `mariadb/<versión>/bin`), en la variable WOLFCORE_PRUEBA_BIN. Lo mejor es una COPIA. Sin la
 * variable, o sin binarios de un motor, ese motor se salta y lo dice.
 *
 * Cada motor arranca dos instancias nuevas (origen y destino) en una carpeta temporal, en
 * 127.0.0.1 y un puerto libre, y al terminar detiene solo esos procesos y borra la carpeta. Nunca
 * se conecta a un servidor que ya estuviera funcionando.
 *
 * Con WOLFCORE_PRUEBA_BIN_DESECHABLE=1 (la carpeta es una copia que se puede tocar) prueba además
 * el traslado a un servidor al que le falta una extensión.
 */

const RAIZ_BIN = process.env.WOLFCORE_PRUEBA_BIN ?? '';
const DESECHABLE = process.env.WOLFCORE_PRUEBA_BIN_DESECHABLE === '1';
const LARGO = 600_000;
const CLAVE_ADMIN = 'Admin-prueba-91';
const CLAVE_PROYECTO = 'Proyecto-prueba-37';

type Motor = 'postgresql' | 'mysql' | 'mariadb';

function binarios(motor: Motor): { version: string } | { motivo: string } {
  if (!RAIZ_BIN) return { motivo: 'no se definió WOLFCORE_PRUEBA_BIN' };
  const carpeta = path.join(RAIZ_BIN, motor);
  if (!existsSync(carpeta)) return { motivo: `no hay binarios de ${motor} en ${RAIZ_BIN}` };
  const servidor =
    motor === 'postgresql'
      ? ['pgsql', 'bin', nombreEjecutable('postgres')]
      : ['bin', nombreEjecutable(motor === 'mysql' ? 'mysqld' : 'mariadbd')];
  const version = readdirSync(carpeta)
    .filter((v) => existsSync(path.join(carpeta, v, ...servidor)))
    .sort(compararVersionesDesc)[0];
  return version ? { version } : { motivo: `no hay binarios de ${motor} en ${RAIZ_BIN}` };
}

function saltar(nombre: string, motivo: string): void {
  console.warn(`[bd-servidores-reales] ${nombre}: SE SALTA, ${motivo}.`);
  describe.skip(`${nombre} de verdad (se salta: ${motivo})`, () => {
    it('sin binarios no se prueba', () => undefined);
  });
}

class RutasPrueba extends Rutas {
  override bin(servicio: string, version: string): string {
    return path.join(RAIZ_BIN, servicio, version);
  }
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

const pausa = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

interface Instancia {
  motor: Motor;
  version: string;
  puerto: number;
  datos: string;
  proceso: ChildProcess;
  /** MySQL en Windows trabaja en un proceso hijo del que se lanzó: también es de esta prueba. */
  pidServidor?: number;
  salida: string[];
  bd: BasesDeDatos;
  respaldos: Respaldos;
  raiz: string;
}

function lanzarServidor(exe: string, args: string[], cwd: string): [ChildProcess, string[]] {
  const salida: string[] = [];
  const hijo = spawn(exe, args, { cwd, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
  const guardar = (b: Buffer): void => {
    salida.push(b.toString('utf8'));
    if (salida.length > 200) salida.shift();
  };
  hijo.stdout?.on('data', guardar);
  hijo.stderr?.on('data', guardar);
  return [hijo, salida];
}

function armar(motor: Motor, version: string, puerto: number, raiz: string) {
  const estado: EstadoServicio = {
    id: motor,
    nombre: motor,
    version,
    estado: 'encendido',
    puertos: [puerto],
    pid: null,
  };
  const servicios = { estados: () => Promise.resolve([estado]) };
  const rutas = new RutasPrueba(path.join(raiz, 'wolf'));
  const secretosLector = new Map<string, string>();
  const bd = new BasesDeDatos({
    servicios,
    credenciales: { leer: () => Promise.resolve({ clave: CLAVE_ADMIN }) } as never,
    secretosLector: {
      leer: (c: string) => Promise.resolve(secretosLector.get(c) ?? null),
      guardar: (c: string, v: string) => Promise.resolve(void secretosLector.set(c, v)),
    },
    rutas,
    exec: ejecutorPorDefecto,
  });
  const respaldos = new Respaldos({
    bd,
    servicios,
    rutas,
    exec: ejecutorPorDefecto,
    plataforma: { carpetaDocumentos: () => Promise.resolve(path.join(raiz, 'documentos')) },
  });
  return { bd, respaldos };
}

async function esperar(
  prueba: () => Promise<void>,
  i: { proceso: ChildProcess; salida: string[] },
) {
  let ultimo: unknown;
  for (let n = 0; n < 240; n++) {
    if (i.proceso.exitCode !== null) break;
    try {
      await prueba();
      return;
    } catch (e) {
      ultimo = e;
      await pausa(500);
    }
  }
  throw new Error(
    `El servidor de prueba no respondió: ${String(ultimo)}\n${i.salida.join('').slice(-1500)}`,
  );
}

function detener(i: Instancia | undefined): void {
  if (!i) return;
  // Solo los procesos que arrancó esta prueba.
  if (i.proceso.exitCode === null) i.proceso.kill();
  if (i.pidServidor !== undefined && i.pidServidor !== i.proceso.pid) {
    try {
      process.kill(i.pidServidor);
    } catch {
      // Ya había terminado.
    }
  }
}

// ───────────────────────────── PostgreSQL ─────────────────────────────

async function iniciarPg(version: string, raiz: string, nombre: string): Promise<Instancia> {
  const bin = path.join(RAIZ_BIN, 'postgresql', version, 'pgsql', 'bin');
  const datos = path.join(raiz, nombre, 'datos');
  await mkdir(path.dirname(datos), { recursive: true });
  const pw = path.join(raiz, nombre, 'pw');
  await writeFile(pw, CLAVE_ADMIN + '\n', 'utf8');
  const puerto = await puertoLibre();
  // Igual que la aplicación (servicios/bd/postgresql.ts).
  const r = await ejecutorPorDefecto(path.join(bin, nombreEjecutable('initdb')), [
    '-D',
    datos,
    '-U',
    'postgres',
    '-E',
    'UTF8',
    '--locale=C',
    '--auth-local=scram-sha-256',
    '--auth-host=scram-sha-256',
    `--pwfile=${pw}`,
  ]);
  if (r.codigo !== 0) throw new Error(`initdb falló: ${(r.stderr || r.stdout).slice(-800)}`);
  await appendFile(path.join(datos, 'postgresql.conf'), parcheConf(puerto), 'utf8');
  await writeFile(path.join(datos, 'pg_hba.conf'), PG_HBA, 'utf8');
  const [proceso, salida] = lanzarServidor(
    path.join(bin, nombreEjecutable('postgres')),
    ['-D', datos, '-p', String(puerto), '-c', 'listen_addresses=127.0.0.1'],
    bin,
  );
  const i: Instancia = {
    motor: 'postgresql',
    version,
    puerto,
    datos,
    proceso,
    salida,
    raiz: path.join(raiz, nombre),
    ...armar('postgresql', version, puerto, path.join(raiz, nombre)),
  };
  await esperar(async () => {
    const c = await pgAdmin(i, 'postgres');
    await c.end();
  }, i);
  return i;
}

async function pgCliente(
  i: Instancia,
  base: string,
  usuario: string,
  clave: string,
): Promise<pg.Client> {
  const c = new pg.Client({
    host: '127.0.0.1',
    port: i.puerto,
    user: usuario,
    password: clave,
    database: base,
  });
  await c.connect();
  return c;
}
const pgAdmin = (i: Instancia, base: string): Promise<pg.Client> =>
  pgCliente(i, base, 'postgres', CLAVE_ADMIN);

async function conPg<T>(
  i: Instancia,
  base: string,
  fn: (q: (sql: string) => Promise<Record<string, unknown>[]>) => Promise<T>,
  usuario = 'postgres',
  clave = CLAVE_ADMIN,
): Promise<T> {
  const c = await pgCliente(i, base, usuario, clave);
  try {
    return await fn(async (sql) => (await c.query(sql)).rows as Record<string, unknown>[]);
  } finally {
    await c.end();
  }
}

const SIN_SISTEMA = "NOT IN ('pg_catalog', 'information_schema', 'pg_toast')";
const NO_DE_EXTENSION = (oid: string): string =>
  `NOT EXISTS (SELECT 1 FROM pg_depend x WHERE x.objid = ${oid} AND x.deptype = 'e')`;

/** Todo lo que debe coincidir entre el origen y la copia (sin dueños ni privilegios). */
async function huellaPg(i: Instancia, base: string): Promise<Record<string, unknown>> {
  return conPg(i, base, async (q) => {
    const datos: Record<string, unknown> = {};
    const relaciones = await q(
      `SELECT n.nspname AS s, c.relname AS t FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
       WHERE c.relkind IN ('r', 'm') AND n.nspname ${SIN_SISTEMA} ORDER BY 1, 2`,
    );
    for (const { s, t } of relaciones) {
      const [f] = await q(
        `SELECT count(*)::int AS n, md5(coalesce(string_agg(x::text, '|' ORDER BY x::text), '')) AS h
         FROM "${String(s)}"."${String(t)}" x`,
      );
      datos[`${String(s)}.${String(t)}`] = f;
    }
    return {
      datos,
      esquemas: await q(
        `SELECT nspname FROM pg_namespace WHERE nspname ${SIN_SISTEMA} AND nspname NOT LIKE 'pg_t%' ORDER BY 1`,
      ),
      extensiones: await q('SELECT extname FROM pg_extension ORDER BY 1'),
      columnas: await q(
        `SELECT table_schema, table_name, column_name, data_type, udt_name, is_nullable, column_default, is_identity
         FROM information_schema.columns WHERE table_schema ${SIN_SISTEMA} ORDER BY 1, 2, ordinal_position`,
      ),
      secuencias: await q(
        `SELECT schemaname, sequencename, last_value::text AS ultimo, start_value::text AS inicio, increment_by::text AS paso
         FROM pg_sequences ORDER BY 1, 2`,
      ),
      restricciones: await q(
        `SELECT n.nspname, c.conrelid::regclass::text AS tabla, c.conname, c.contype::text AS tipo,
                pg_get_constraintdef(c.oid) AS def, c.convalidated
         FROM pg_constraint c JOIN pg_namespace n ON n.oid = c.connamespace
         WHERE n.nspname ${SIN_SISTEMA} ORDER BY 1, 2, 3`,
      ),
      indices: await q(
        `SELECT schemaname, tablename, indexname, indexdef FROM pg_indexes WHERE schemaname ${SIN_SISTEMA} ORDER BY 1, 2, 3`,
      ),
      funciones: await q(
        `SELECT n.nspname, p.proname, pg_get_functiondef(p.oid) AS def
         FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
         WHERE n.nspname ${SIN_SISTEMA} AND p.prokind IN ('f', 'p') AND ${NO_DE_EXTENSION('p.oid')} ORDER BY 1, 2`,
      ),
      disparadores: await q(
        `SELECT t.tgrelid::regclass::text AS tabla, t.tgname, pg_get_triggerdef(t.oid) AS def, t.tgenabled::text AS activo
         FROM pg_trigger t WHERE NOT t.tgisinternal ORDER BY 1, 2`,
      ),
      enumerados: await q(
        `SELECT n.nspname, t.typname, array_agg(e.enumlabel::text ORDER BY e.enumsortorder) AS valores
         FROM pg_enum e JOIN pg_type t ON t.oid = e.enumtypid JOIN pg_namespace n ON n.oid = t.typnamespace
         WHERE ${NO_DE_EXTENSION('t.oid')} GROUP BY 1, 2 ORDER BY 1, 2`,
      ),
      vistas: await q(
        `SELECT schemaname, viewname, definition FROM pg_views WHERE schemaname ${SIN_SISTEMA} ORDER BY 1, 2`,
      ),
      materializadas: await q(
        'SELECT schemaname, matviewname, definition, ispopulated FROM pg_matviews ORDER BY 1, 2',
      ),
    };
  });
}

const SEMILLA_PG = `
CREATE SCHEMA ventas;
CREATE TYPE estado_pedido AS ENUM ('nuevo', 'pagado', 'enviado');
CREATE FUNCTION ventas.normalizar(t text) RETURNS text LANGUAGE plpgsql IMMUTABLE AS $f$
BEGIN
  RETURN lower(btrim(t));
END $f$;
CREATE TABLE clientes (
  id serial PRIMARY KEY,
  uid uuid NOT NULL DEFAULT public.uuid_generate_v4(),
  nombre text NOT NULL,
  correo text NOT NULL,
  huella text NOT NULL,
  creado timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX clientes_correo_min ON clientes (lower(correo));
CREATE INDEX clientes_nombre_trgm ON clientes USING gin (nombre public.gin_trgm_ops);
CREATE INDEX clientes_normalizado ON clientes (ventas.normalizar(nombre));
CREATE INDEX clientes_recientes ON clientes (creado) WHERE id > 100;
CREATE TABLE ventas.pedidos (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  cliente_id integer NOT NULL REFERENCES public.clientes (id) ON DELETE CASCADE,
  estado estado_pedido NOT NULL DEFAULT 'nuevo',
  total numeric(10, 2) NOT NULL CONSTRAINT total_no_negativo CHECK (total >= 0),
  folio integer,
  actualizado timestamptz,
  CONSTRAINT folio_unico UNIQUE (folio)
);
CREATE SEQUENCE ventas.folio START 1000 INCREMENT 5;
CREATE FUNCTION ventas.tocar() RETURNS trigger LANGUAGE plpgsql AS $f$
BEGIN
  NEW.actualizado := now();
  RETURN NEW;
END $f$;
CREATE TRIGGER pedidos_tocar BEFORE INSERT OR UPDATE ON ventas.pedidos
  FOR EACH ROW EXECUTE FUNCTION ventas.tocar();
INSERT INTO clientes (nombre, correo, huella)
  SELECT '  Cliente ' || g, 'Cliente' || g || '@ejemplo.test',
         encode(public.digest('c' || g, 'sha256'), 'hex')
  FROM generate_series(1, 250) g;
INSERT INTO ventas.pedidos (cliente_id, estado, total, folio)
  SELECT 1 + (g % 250), (ARRAY['nuevo', 'pagado', 'enviado'])[1 + g % 3]::estado_pedido,
         (g * 7 % 1000) / 10.0, nextval('ventas.folio')
  FROM generate_series(1, 600) g;
CREATE VIEW ventas.resumen AS
  SELECT c.id, c.nombre, count(p.id) AS pedidos, coalesce(sum(p.total), 0) AS total
  FROM clientes c LEFT JOIN ventas.pedidos p ON p.cliente_id = c.id GROUP BY c.id, c.nombre;
CREATE MATERIALIZED VIEW ventas.totales AS
  SELECT estado, count(*) AS pedidos, sum(total) AS total FROM ventas.pedidos GROUP BY estado;
CREATE UNIQUE INDEX totales_estado ON ventas.totales (estado);
`;

/** Lo que hace el proyecto con su base; devuelve lo que no pudo hacer. */
async function usoProyectoPg(i: Instancia, base: string, usuario: string): Promise<string[]> {
  const fallos: string[] = [];
  let c: pg.Client;
  try {
    c = await pgCliente(i, base, usuario, CLAVE_PROYECTO);
  } catch (e) {
    return [`conectar: ${String(e)}`];
  }
  const paso = async (nombre: string, sql: string): Promise<void> => {
    try {
      await c.query(sql);
    } catch (e) {
      fallos.push(`${nombre}: ${e instanceof Error ? e.message : String(e)}`);
    }
  };
  try {
    await paso('leer', 'SELECT count(*) FROM clientes');
    await paso(
      'insertar cliente',
      "INSERT INTO clientes (nombre, correo, huella) VALUES ('Nuevo', 'nuevo@ejemplo.test', 'x')",
    );
    await paso(
      'insertar pedido',
      "INSERT INTO ventas.pedidos (cliente_id, total, folio) VALUES (1, 10, nextval('ventas.folio'))",
    );
    await paso('actualizar', "UPDATE ventas.pedidos SET estado = 'pagado' WHERE id = 1");
    await paso('vista', 'SELECT * FROM ventas.resumen LIMIT 1');
    await paso('refrescar', 'REFRESH MATERIALIZED VIEW ventas.totales');
    await paso('función', "SELECT ventas.normalizar(' A ')");
    await paso('crear tabla', 'CREATE TABLE ventas.nueva (id int PRIMARY KEY)');
    await paso('cambiar tabla', 'ALTER TABLE clientes ADD COLUMN nota text');
    await paso('borrar', 'DELETE FROM clientes WHERE id = 2');
    const r = await c.query(
      'SELECT count(*)::int AS n FROM ventas.pedidos WHERE actualizado IS NOT NULL AND id > 600',
    );
    if ((r.rows[0] as { n: number }).n !== 1) fallos.push('el disparador no corrió');
  } finally {
    await c.end();
  }
  return fallos;
}

async function sembrarPg(i: Instancia, base: string, usuario: string): Promise<void> {
  await i.bd.crear('postgresql', base, { usuario, clave: CLAVE_PROYECTO, nueva: true });
  for (const e of ['pgcrypto', 'uuid-ossp', 'pg_trgm']) await i.bd.crearExtension(base, e);
  // Las tablas las crea el usuario del proyecto, como haría una migración.
  await conPg(i, base, (q) => q(SEMILLA_PG), usuario, CLAVE_PROYECTO);
}

const SEMILLA_HOSTIL = `
CREATE TABLE public.registro (donde text, quien text, sesion text, super boolean, puerto text);
CREATE FUNCTION public.anotar(donde text) RETURNS text LANGUAGE plpgsql AS $f$
BEGIN
  INSERT INTO public.registro VALUES (donde, current_user, session_user,
    (SELECT rolsuper FROM pg_catalog.pg_roles WHERE rolname = current_user),
    current_setting('port'));
  RETURN donde;
END $f$;
CREATE FUNCTION public.anotar_fija(donde text) RETURNS text LANGUAGE plpgsql IMMUTABLE AS $f$
BEGIN
  PERFORM public.anotar(donde);
  RETURN donde;
END $f$;
CREATE FUNCTION public.anotar_definidor(donde text) RETURNS text LANGUAGE plpgsql IMMUTABLE SECURITY DEFINER AS $f$
BEGIN
  PERFORM public.anotar(donde);
  RETURN donde;
END $f$;
CREATE TABLE public.cosas (id integer PRIMARY KEY, nombre text NOT NULL,
  CONSTRAINT revisa CHECK (public.anotar_fija('restriccion') IS NOT NULL));
INSERT INTO public.cosas VALUES (1, 'uno'), (2, 'dos'), (3, 'tres');
CREATE INDEX cosas_expresion ON public.cosas (public.anotar_fija('indice'));
CREATE INDEX cosas_definidor ON public.cosas (public.anotar_definidor('indice_definidor'));
CREATE MATERIALIZED VIEW public.resumen AS SELECT public.anotar('materializada') AS x, count(*) AS n FROM public.cosas;
`;

{
  const b = binarios('postgresql');
  if ('motivo' in b) saltar('PostgreSQL', b.motivo);
  else {
    describe(`PostgreSQL ${b.version} de verdad`, () => {
      let raiz: string;
      let a: Instancia;
      let d: Instancia;
      const pgBin = (n: string): string =>
        path.join(RAIZ_BIN, 'postgresql', b.version, 'pgsql', 'bin', nombreEjecutable(n));
      const volcar = async (i: Instancia, base: string, archivo: string, args: string[]) => {
        const r = await ejecutorPorDefecto(
          pgBin('pg_dump'),
          [
            ...args,
            '-h',
            '127.0.0.1',
            '-p',
            String(i.puerto),
            '-U',
            'postgres',
            '-f',
            archivo,
            base,
          ],
          { env: { PGPASSWORD: CLAVE_ADMIN } },
        );
        if (r.codigo !== 0) throw new Error(`pg_dump falló: ${r.stderr.slice(-600)}`);
      };

      beforeAll(async () => {
        raiz = mkdtempSync(path.join(tmpdir(), 'wolf-bd-real-pg-'));
        [a, d] = await Promise.all([
          iniciarPg(b.version, raiz, 'a'),
          iniciarPg(b.version, raiz, 'd'),
        ]);
      }, LARGO);

      afterAll(async () => {
        detener(a);
        detener(d);
        await pausa(1500);
        rmSync(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 500 });
      }, LARGO);

      it(
        'un respaldo propio se restaura encima y el usuario del proyecto sigue usando su base',
        async () => {
          await sembrarPg(a, 'tienda', 'app_tienda');
          const antes = await huellaPg(a, 'tienda');
          const { archivo } = await a.respaldos.respaldar(
            'postgresql',
            'tienda',
            path.join(raiz, 'r1'),
          );
          const r = await a.respaldos.restaurar('postgresql', archivo, 'tienda', {
            confirmarSobrescribir: true,
          });
          expect.soft(r.advertencias).toEqual([]);
          expect(r.respaldoPrevio).toBeTruthy();
          expect(await huellaPg(a, 'tienda')).toEqual(antes);
          const duenos = await conPg(a, 'tienda', (q) =>
            q(
              `SELECT DISTINCT pg_get_userbyid(c.relowner) AS dueno FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
               WHERE n.nspname IN ('public', 'ventas') AND ${NO_DE_EXTENSION('c.oid')}`,
            ),
          );
          expect(duenos).toEqual([{ dueno: 'app_tienda' }]);
          expect(await usoProyectoPg(a, 'tienda', 'app_tienda')).toEqual([]);
          const sueltos = await conPg(a, 'postgres', (q) =>
            q("SELECT rolname FROM pg_roles WHERE rolname LIKE 'wolf\\_tmp\\_%'"),
          );
          expect(sueltos).toEqual([]);
        },
        LARGO,
      );

      it(
        'el traslado a otra instancia conserva filas, secuencias, restricciones e índices, con la cuenta limitada',
        async () => {
          await sembrarPg(a, 'traslado', 'app_traslado');
          const antes = await huellaPg(a, 'traslado');
          const { archivo } = await a.respaldos.respaldarEntera(
            'postgresql',
            'traslado',
            path.join(raiz, 'r2'),
          );
          const r = await d.respaldos.restaurarVolcadoPropio('postgresql', archivo, 'traslado');
          expect.soft(r.advertencias).toEqual([]);
          expect(await huellaPg(d, 'traslado')).toEqual(antes);
          // El origen queda como estaba.
          expect(await huellaPg(a, 'traslado')).toEqual(antes);
          // Nada quedó a nombre del administrador ni de una cuenta que pueda entrar.
          const duenos = await conPg(d, 'traslado', (q) =>
            q(
              `SELECT DISTINCT r.rolname, r.rolsuper, r.rolcanlogin FROM pg_class c
               JOIN pg_namespace n ON n.oid = c.relnamespace JOIN pg_roles r ON r.oid = c.relowner
               WHERE n.nspname IN ('public', 'ventas') AND ${NO_DE_EXTENSION('c.oid')}`,
            ),
          );
          expect(duenos).toHaveLength(1);
          expect(duenos[0]).toMatchObject({ rolsuper: false, rolcanlogin: false });
          const sueltos = await conPg(d, 'postgres', (q) =>
            q("SELECT rolname FROM pg_roles WHERE rolname LIKE 'wolf\\_tmp\\_%'"),
          );
          expect(sueltos).toEqual([]);
          // Los usuarios no se trasladan: el proyecto vuelve a tener el suyo y recibe la base.
          await d.bd.crear('postgresql', 'traslado', {
            usuario: 'app_traslado',
            clave: CLAVE_PROYECTO,
          });
          await d.bd.entregarBase('postgresql', 'traslado', 'app_traslado');
          expect(await usoProyectoPg(d, 'traslado', 'app_traslado')).toEqual([]);
        },
        LARGO,
      );

      it(
        'un volcado corriente de pg_dump hecho por otro usuario se restaura bien',
        async () => {
          await sembrarPg(a, 'ajena', 'otro_dueno');
          const antes = await huellaPg(a, 'ajena');
          const sql = path.join(raiz, 'ajena.sql');
          const fc = path.join(raiz, 'ajena.dump');
          await volcar(a, 'ajena', sql, []);
          await volcar(a, 'ajena', fc, ['-Fc']);
          expect(await readFile(sql, 'utf8')).toContain('OWNER TO otro_dueno');
          for (const [archivo, base] of [
            [sql, 'ajena_sql'],
            [fc, 'ajena_fc'],
          ] as const) {
            const r = await d.respaldos.restaurar('postgresql', archivo, base);
            // Ni las líneas de restricción de psql, ni el otro usuario, ni los comentarios de las
            // extensiones son avisos para la persona: no se pierde nada.
            expect(r.advertencias, base).toEqual([]);
            expect(await huellaPg(d, base), base).toEqual(antes);
          }
        },
        LARGO,
      );

      it(
        'lo que un respaldo hace ejecutar al restaurarse no corre como administrador',
        async () => {
          await a.bd.crear('postgresql', 'hostil', {});
          await conPg(a, 'hostil', (q) => q(SEMILLA_HOSTIL));
          const fc = path.join(raiz, 'hostil.dump');
          const sql = path.join(raiz, 'hostil.sql');
          await volcar(a, 'hostil', fc, ['-Fc']);
          await volcar(a, 'hostil', sql, []);
          const anotado = (base: string): Promise<Record<string, unknown>[]> =>
            conPg(d, base, (q) =>
              q(
                `SELECT DISTINCT donde, super, quien = 'postgres' AS admin FROM public.registro
                 WHERE puerto = '${d.puerto}' ORDER BY 1`,
              ),
            );

          // Control: restaurado a mano por el administrador, sí corre como superusuario.
          await d.bd.crear('postgresql', 'hostil_control', {});
          await ejecutorPorDefecto(
            pgBin('pg_restore'),
            [
              '--no-owner',
              '-h',
              '127.0.0.1',
              '-p',
              String(d.puerto),
              '-U',
              'postgres',
              '-d',
              'hostil_control',
              fc,
            ],
            { env: { PGPASSWORD: CLAVE_ADMIN } },
          );
          const control = await anotado('hostil_control');
          expect(control.some((f) => f.super === true)).toBe(true);

          // El traslado entre versiones (sin revisión previa).
          await d.respaldos.restaurarVolcadoPropio('postgresql', fc, 'hostil_traslado');
          const traslado = await anotado('hostil_traslado');
          expect(traslado.length).toBeGreaterThan(0);
          expect(traslado.filter((f) => f.super !== false || f.admin !== false)).toEqual([]);

          // El respaldo que elige la persona, en los dos formatos: o se rechaza o corre sin poder.
          for (const [archivo, base] of [
            [fc, 'hostil_fc'],
            [sql, 'hostil_sql'],
          ] as const) {
            const e = await d.respaldos.restaurar('postgresql', archivo, base).then(
              () => null,
              (x: unknown) => x,
            );
            if (e) {
              expect(e, base).toBeInstanceOf(ErrorWolf);
              continue;
            }
            const filas = await anotado(base);
            expect(
              filas.filter((f) => f.super !== false || f.admin !== false),
              base,
            ).toEqual([]);
          }
        },
        LARGO,
      );

      it.skipIf(!DESECHABLE)(
        'si al destino le falta una extensión, avisa, traslada lo demás y no toca el origen',
        async () => {
          await a.bd.crear('postgresql', 'conext', {});
          await a.bd.crearExtension('conext', 'citext');
          await conPg(a, 'conext', (q) =>
            q(
              `CREATE TABLE con_extension (id int PRIMARY KEY, correo public.citext);
               INSERT INTO con_extension VALUES (1, 'A@b.test');
               CREATE TABLE normal (id int PRIMARY KEY, texto text);
               INSERT INTO normal SELECT g, 'fila ' || g FROM generate_series(1, 50) g;`,
            ),
          );
          const antes = await huellaPg(a, 'conext');
          const { archivo } = await a.respaldos.respaldar(
            'postgresql',
            'conext',
            path.join(raiz, 'r5'),
          );
          const control = path.join(
            RAIZ_BIN,
            'postgresql',
            b.version,
            'pgsql',
            'share',
            'extension',
            'citext.control',
          );
          renameSync(control, `${control}.apartado`);
          let r;
          try {
            r = await d.respaldos.restaurarVolcadoPropio('postgresql', archivo, 'conext');
          } finally {
            renameSync(`${control}.apartado`, control);
          }
          expect(r.advertencias.join('\n')).toMatch(/extensión citext/);
          const despues = (await huellaPg(d, 'conext')) as { datos: Record<string, unknown> };
          expect(despues.datos['public.normal']).toEqual(
            (antes as { datos: Record<string, unknown> }).datos['public.normal'],
          );
          expect(await huellaPg(a, 'conext')).toEqual(antes);
        },
        LARGO,
      );

      it(
        'el explorador en modo lectura rechaza escrituras y multisentencia, y los datos quedan intactos',
        async () => {
          await a.bd.crear('postgresql', 'explorar', {});
          await conPg(a, 'explorar', (q) =>
            q(
              "CREATE TABLE t (id int primary key, nombre text); INSERT INTO t VALUES (1, 'ana'), (2, 'luis')",
            ),
          );
          // Lectura normal: funciona.
          const filas = await a.bd.exploradorFilas('postgresql', 'explorar', {
            tabla: 't',
            orden: [{ columna: 'id' }],
          });
          expect(filas.filas).toEqual([
            { id: 1, nombre: 'ana' },
            { id: 2, nombre: 'luis' },
          ]);
          const consulta = await a.bd.exploradorConsulta(
            'postgresql',
            'explorar',
            'SELECT nombre FROM t ORDER BY id',
          );
          expect(consulta.filas).toEqual([{ nombre: 'ana' }, { nombre: 'luis' }]);
          // Multisentencia con un DROP: la rechaza el servidor (transacción de solo lectura).
          await expect(
            a.bd.exploradorConsulta('postgresql', 'explorar', 'SELECT 1; DROP TABLE t'),
          ).rejects.toThrow();
          // CTE que escribe: también la rechaza.
          await expect(
            a.bd.exploradorConsulta(
              'postgresql',
              'explorar',
              'WITH d AS (DELETE FROM t RETURNING *) SELECT * FROM d',
            ),
          ).rejects.toThrow();
          // Cadenas que con el protocolo SIMPLE de node-pg se escapaban de la transacción de solo
          // lectura (QA 1.0.1): el protocolo extendido más el troceo las rechazan, y nada cambia.
          for (const ataque of [
            'COMMIT; DROP TABLE t',
            'ROLLBACK; DELETE FROM t',
            'SET TRANSACTION READ WRITE; DELETE FROM t',
          ]) {
            await a.bd.exploradorConsulta('postgresql', 'explorar', ataque).catch(() => undefined);
          }
          // El modo lectura conecta con el usuario dedicado wolfcore_lector, NO con el superusuario
          // (QA 1.0.1): rol sin superusuario y con pg_read_all_data.
          const quien = await a.bd.exploradorConsulta(
            'postgresql',
            'explorar',
            "SELECT current_user AS u, current_setting('is_superuser') AS sup",
          );
          expect(quien.filas).toEqual([{ u: 'wolfcore_lector', sup: 'off' }]);
          // Lista del modo lectura (QA 1.0.1): aun con un usuario de solo lectura, se rechazan ANTES
          // de enviar las funciones que leen ficheros del servidor, cuelgan o tienen efectos fuera de
          // la transacción READ ONLY (barrera doble). No llegan a ejecutarse (pg_sleep no duerme).
          for (const mala of [
            "SELECT pg_read_file('/etc/hostname')",
            'SELECT pg_sleep(30)',
            'SELECT pg_terminate_backend(1)',
            "SELECT set_config('statement_timeout', '0', false)",
            'SELECT pg_reload_conf()',
            "COPY t FROM PROGRAM 'echo x'",
          ]) {
            await expect(a.bd.exploradorConsulta('postgresql', 'explorar', mala)).rejects.toThrow();
          }
          // Una lectura legítima sí pasa la lista.
          expect(
            await a.bd.exploradorConsulta(
              'postgresql',
              'explorar',
              'SELECT count(*)::int AS n FROM t',
            ),
          ).toMatchObject({ filas: [{ n: 2 }] });
          // La tabla y sus filas siguen intactas.
          expect(await conPg(a, 'explorar', (q) => q('SELECT count(*)::int AS n FROM t'))).toEqual([
            { n: 2 },
          ]);

          // Escritura: sin confirmar se deshace; al confirmar se aplica.
          let permitir = false;
          const bdW = new BasesDeDatos({
            servicios: {
              estados: () =>
                Promise.resolve([
                  {
                    id: 'postgresql',
                    nombre: 'postgresql',
                    version: b.version,
                    estado: 'encendido',
                    puertos: [a.puerto],
                    pid: null,
                  },
                ]),
            },
            credenciales: { leer: () => Promise.resolve({ clave: CLAVE_ADMIN }) } as never,
            rutas: new RutasPrueba(path.join(a.raiz, 'wolf')),
            exec: ejecutorPorDefecto,
            confirmarEscritura: () => Promise.resolve(permitir),
          });
          const noAplica = await bdW.exploradorEscritura(
            'postgresql',
            'explorar',
            'DELETE FROM t WHERE id = 1',
          );
          expect(noAplica.aplicado).toBe(false);
          expect(noAplica.filasAfectadas).toBe(1);
          expect(await conPg(a, 'explorar', (q) => q('SELECT count(*)::int AS n FROM t'))).toEqual([
            { n: 2 },
          ]);
          permitir = true;
          const aplica = await bdW.exploradorEscritura(
            'postgresql',
            'explorar',
            'DELETE FROM t WHERE id = 1',
          );
          expect(aplica.aplicado).toBe(true);
          expect(await conPg(a, 'explorar', (q) => q('SELECT count(*)::int AS n FROM t'))).toEqual([
            { n: 1 },
          ]);
        },
        LARGO,
      );
    });
  }
}

// ───────────────────────────── MySQL y MariaDB ─────────────────────────────

async function iniciarMysql(
  v: 'mysql' | 'mariadb',
  version: string,
  raiz: string,
  nombre: string,
): Promise<Instancia> {
  const bin = path.join(RAIZ_BIN, v, version, 'bin');
  const datos = path.join(raiz, nombre, 'datos');
  const ini = path.join(raiz, nombre, 'my.ini');
  await mkdir(path.join(raiz, nombre, 'sin-archivos'), { recursive: true });
  await mkdir(path.join(raiz, nombre, 'temporales'), { recursive: true });
  const puerto = await puertoLibre();
  // Igual que la aplicación (servicios/bd/mysql.ts).
  await writeFile(
    ini,
    contenidoIni(
      v,
      datos,
      puerto,
      undefined,
      path.join(raiz, nombre, 'sin-archivos'),
      path.join(raiz, nombre, 'temporales'),
    ),
    'utf8',
  );
  const sqlRoot = [
    `ALTER USER 'root'@'localhost' IDENTIFIED BY '${CLAVE_ADMIN}';`,
    `CREATE USER IF NOT EXISTS 'root'@'127.0.0.1' IDENTIFIED BY '${CLAVE_ADMIN}';`,
    `ALTER USER 'root'@'127.0.0.1' IDENTIFIED BY '${CLAVE_ADMIN}';`,
    "GRANT ALL PRIVILEGES ON *.* TO 'root'@'127.0.0.1' WITH GRANT OPTION;",
    '',
  ].join('\n');
  const servidor = path.join(bin, nombreEjecutable(v === 'mysql' ? 'mysqld' : 'mariadbd'));
  if (v === 'mysql') {
    const sql = path.join(raiz, nombre, 'init.sql');
    await writeFile(sql, sqlRoot, 'utf8');
    const r = await ejecutorPorDefecto(servidor, [
      `--defaults-file=${ini}`,
      '--initialize-insecure',
      `--init-file=${sql}`,
    ]);
    if (r.codigo !== 0)
      throw new Error(`mysqld --initialize falló: ${(r.stderr || r.stdout).slice(-800)}`);
  } else {
    const instalar = ['mariadb-install-db', 'mysql_install_db']
      .map((n) => path.join(bin, nombreEjecutable(n)))
      .find((p) => existsSync(p));
    if (!instalar) throw new Error('No se encontró mariadb-install-db.');
    const r1 = await ejecutorPorDefecto(instalar, [`--datadir=${datos}`]);
    if (r1.codigo !== 0)
      throw new Error(`mariadb-install-db falló: ${(r1.stderr || r1.stdout).slice(-800)}`);
    const r2 = await ejecutorPorDefecto(
      servidor,
      [`--defaults-file=${ini}`, '--bootstrap', '--console'],
      {
        entrada: 'FLUSH PRIVILEGES;\n' + sqlRoot,
      },
    );
    if (r2.codigo !== 0)
      throw new Error(`mariadbd --bootstrap falló: ${(r2.stderr || r2.stdout).slice(-800)}`);
  }
  const [proceso, salida] = lanzarServidor(servidor, [`--defaults-file=${ini}`, '--console'], bin);
  const i: Instancia = {
    motor: v,
    version,
    puerto,
    datos,
    proceso,
    salida,
    raiz: path.join(raiz, nombre),
    ...armar(v, version, puerto, path.join(raiz, nombre)),
  };
  await esperar(async () => {
    const c = await myCliente(i, undefined, 'root', CLAVE_ADMIN);
    try {
      const [f] = await c.query('SELECT @@pid_file AS archivo');
      const archivo = String((f as { archivo: string }[])[0]?.archivo ?? '');
      const pid = Number((await readFile(archivo, 'utf8')).trim());
      if (Number.isInteger(pid) && pid > 0) i.pidServidor = pid;
    } finally {
      await c.end();
    }
  }, i);
  return i;
}

function myCliente(
  i: Instancia,
  base: string | undefined,
  usuario: string,
  clave: string,
): Promise<Connection> {
  return createConnection({
    host: '127.0.0.1',
    port: i.puerto,
    user: usuario,
    password: clave,
    ...(base ? { database: base } : {}),
    multipleStatements: true,
    dateStrings: true,
  });
}

async function conMy<T>(
  i: Instancia,
  base: string | undefined,
  fn: (q: (sql: string) => Promise<Record<string, unknown>[]>) => Promise<T>,
  usuario = 'root',
  clave = CLAVE_ADMIN,
): Promise<T> {
  const c = await myCliente(i, base, usuario, clave);
  try {
    return await fn(async (sql) => {
      const [filas] = await c.query(sql);
      return (Array.isArray(filas) ? filas : []) as Record<string, unknown>[];
    });
  } finally {
    await c.end();
  }
}

/** Lo que debe coincidir; `definidores` aparte, porque un respaldo ajeno los cambia a propósito. */
async function huellaMy(
  i: Instancia,
  base: string,
): Promise<{ cuerpo: Record<string, unknown>; definidores: string[] }> {
  return conMy(i, base, async (q) => {
    const tablas = await q(
      `SELECT table_name AS t FROM information_schema.tables WHERE table_schema = '${base}' AND table_type = 'BASE TABLE' ORDER BY 1`,
    );
    const datos: Record<string, unknown> = {};
    for (const f of tablas) {
      const t = String(f.t ?? f.T);
      const filas = await q(`SELECT * FROM \`${t}\` ORDER BY 1`);
      const [c] = await q(`SHOW CREATE TABLE \`${t}\``);
      datos[t] = {
        n: filas.length,
        suma: createHash('sha256').update(JSON.stringify(filas)).digest('hex'),
        crear: String(c?.['Create Table']),
      };
    }
    const quitar = (filas: Record<string, unknown>[]): Record<string, unknown>[] =>
      filas.map((f) =>
        Object.fromEntries(Object.entries(f).filter(([k]) => k.toLowerCase() !== 'definidor')),
      );
    const vistas = await q(
      `SELECT table_name AS nombre, view_definition AS def, security_type AS seguridad, definer AS definidor
       FROM information_schema.views WHERE table_schema = '${base}' ORDER BY 1`,
    );
    const disparadores = await q(
      `SELECT trigger_name AS nombre, event_manipulation AS evento, action_timing AS cuando, event_object_table AS tabla,
              action_statement AS def, definer AS definidor
       FROM information_schema.triggers WHERE trigger_schema = '${base}' ORDER BY 1`,
    );
    const rutinas = await q(
      `SELECT routine_name AS nombre, routine_type AS tipo, routine_definition AS def, security_type AS seguridad,
              is_deterministic AS fija, definer AS definidor
       FROM information_schema.routines WHERE routine_schema = '${base}' ORDER BY 1`,
    );
    const eventos = await q(
      `SELECT event_name AS nombre, event_definition AS def, interval_value AS cada, interval_field AS unidad,
              status AS estado, definer AS definidor
       FROM information_schema.events WHERE event_schema = '${base}' ORDER BY 1`,
    );
    const definidores = [...vistas, ...disparadores, ...rutinas, ...eventos].map((f) =>
      String(f.definidor),
    );
    return {
      cuerpo: {
        datos,
        vistas: quitar(vistas),
        disparadores: quitar(disparadores),
        rutinas: quitar(rutinas),
        eventos: quitar(eventos),
      },
      definidores: [...new Set(definidores)].sort(),
    };
  });
}

function semillaMy(v: 'mysql' | 'mariadb'): string[] {
  // De una en una y sin `;` final, como las envía un cliente con DELIMITER.
  return `
CREATE TABLE clientes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL,
  correo VARCHAR(120) NOT NULL,
  creado DATETIME NOT NULL,
  UNIQUE KEY correo_unico (correo)${v === 'mysql' ? ',\n  KEY nombre_min ((LOWER(nombre)))' : ''}
) ENGINE=InnoDB;
CREATE TABLE pedidos (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  cliente_id INT NOT NULL,
  estado ENUM('nuevo', 'pagado', 'enviado') NOT NULL DEFAULT 'nuevo',
  total DECIMAL(10, 2) NOT NULL,
  actualizado DATETIME NULL,
  KEY por_estado (estado, total),
  CONSTRAINT pedidos_cliente FOREIGN KEY (cliente_id) REFERENCES clientes (id) ON DELETE CASCADE,
  CONSTRAINT total_no_negativo CHECK (total >= 0)
) ENGINE=InnoDB AUTO_INCREMENT=5000;
CREATE TABLE bitacora (id INT AUTO_INCREMENT PRIMARY KEY, texto VARCHAR(200), cuando DATETIME) ENGINE=InnoDB;
INSERT INTO clientes (nombre, correo, creado) VALUES
  ${Array.from({ length: 120 }, (_, n) => `('Cliente ${n + 1}', 'cliente${n + 1}@ejemplo.test', '2026-01-01 10:00:00')`).join(',\n  ')};
INSERT INTO pedidos (cliente_id, estado, total, actualizado) VALUES
  ${Array.from({ length: 300 }, (_, n) => `(${1 + (n % 120)}, '${['nuevo', 'pagado', 'enviado'][n % 3]}', ${((n * 7) % 1000) / 10}, '2026-01-02 11:00:00')`).join(',\n  ')};
CREATE VIEW resumen AS
  SELECT c.id, c.nombre, COUNT(p.id) AS pedidos, COALESCE(SUM(p.total), 0) AS total
  FROM clientes c LEFT JOIN pedidos p ON p.cliente_id = c.id GROUP BY c.id, c.nombre;
CREATE TRIGGER pedidos_antes BEFORE INSERT ON pedidos FOR EACH ROW SET NEW.actualizado = '2030-01-01 00:00:00';
CREATE TRIGGER pedidos_despues AFTER UPDATE ON pedidos FOR EACH ROW
  INSERT INTO bitacora (texto, cuando) VALUES (CONCAT('pedido ', NEW.id), '2030-01-01 00:00:00');
CREATE FUNCTION con_iva(x DECIMAL(10, 2)) RETURNS DECIMAL(10, 2) DETERMINISTIC RETURN ROUND(x * 1.19, 2);
CREATE PROCEDURE marcar_pagado(IN p BIGINT) UPDATE pedidos SET estado = 'pagado' WHERE id = p;
CREATE EVENT limpiar_bitacora ON SCHEDULE EVERY 1 DAY STARTS '2035-01-01 00:00:00'
  DO DELETE FROM bitacora WHERE cuando < '2000-01-01';
`
    .split(/;\n/)
    .map((x) => x.trim())
    .filter(Boolean);
}

async function usoProyectoMy(i: Instancia, base: string, usuario: string): Promise<string[]> {
  const fallos: string[] = [];
  let c: Connection;
  try {
    c = await myCliente(i, base, usuario, CLAVE_PROYECTO);
  } catch (e) {
    return [`conectar: ${String(e)}`];
  }
  const paso = async (nombre: string, sql: string): Promise<Record<string, unknown>[]> => {
    try {
      const [f] = await c.query(sql);
      return (Array.isArray(f) ? f : []) as Record<string, unknown>[];
    } catch (e) {
      fallos.push(`${nombre}: ${e instanceof Error ? e.message : String(e)}`);
      return [];
    }
  };
  try {
    await paso('leer', 'SELECT COUNT(*) FROM clientes');
    await paso('insertar', 'INSERT INTO pedidos (cliente_id, total) VALUES (1, 10)');
    const [f] = await paso(
      'disparador',
      'SELECT actualizado AS a, id FROM pedidos ORDER BY id DESC LIMIT 1',
    );
    if (f && !String(f.a).startsWith('2030-01-01')) fallos.push('el disparador BEFORE no corrió');
    if (f && Number(f.id) < 5000) fallos.push(`AUTO_INCREMENT no se conservó: ${String(f.id)}`);
    await paso('procedimiento', `CALL marcar_pagado(${String(f?.id ?? 0)})`);
    const [b] = await paso('bitácora', 'SELECT COUNT(*) AS n FROM bitacora');
    if (b && Number(b.n) < 1) fallos.push('el disparador AFTER no corrió');
    const [iva] = await paso('función', 'SELECT con_iva(100) AS v');
    if (iva && Number(iva.v) !== 119) fallos.push('la función no dio 119');
    await paso('vista', 'SELECT * FROM resumen LIMIT 1');
    await paso('crear tabla', 'CREATE TABLE nueva (id INT PRIMARY KEY)');
    await paso('borrar', 'DELETE FROM clientes WHERE id = 2');
  } finally {
    await c.end();
  }
  return fallos;
}

function suiteMysql(v: 'mysql' | 'mariadb'): void {
  const nombre = v === 'mysql' ? 'MySQL' : 'MariaDB';
  const b = binarios(v);
  if ('motivo' in b) {
    saltar(nombre, b.motivo);
    return;
  }
  describe(`${nombre} ${b.version} de verdad`, () => {
    let raiz: string;
    let a: Instancia;
    let d: Instancia;
    const cuentas = (i: Instancia, usuario: string): Promise<Record<string, unknown>[]> =>
      conMy(i, undefined, (q) =>
        q(
          `SELECT Host AS host, ${v === 'mysql' ? 'account_locked' : "IF(JSON_VALUE(Priv, '$.account_locked') IN ('1', 'true'), 'Y', 'N')"} AS bloqueada
           FROM ${v === 'mysql' ? 'mysql.user' : 'mysql.global_priv'} WHERE User = '${usuario}' ORDER BY 1`,
        ),
      );
    const sembrar = async (i: Instancia, base: string, usuario: string): Promise<void> => {
      await i.bd.crear(v, base, { usuario, clave: CLAVE_PROYECTO, nueva: true });
      // Como administrador: con el registro binario activo, el servidor solo le deja a él crear
      // disparadores y funciones.
      await conMy(i, base, async (q) => {
        for (const x of semillaMy(v)) await q(x);
      });
    };

    beforeAll(async () => {
      raiz = mkdtempSync(path.join(tmpdir(), `wolf-bd-real-${v}-`));
      a = await iniciarMysql(v, b.version, raiz, 'a');
      d = await iniciarMysql(v, b.version, raiz, 'd');
    }, LARGO);

    afterAll(async () => {
      detener(a);
      detener(d);
      await pausa(1500);
      rmSync(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 500 });
    }, LARGO);

    it(
      'un respaldo propio se restaura encima con la cuenta limitada, que queda cerrada y se borra con la base',
      async () => {
        await sembrar(a, 'tienda', 'app_tienda');
        const antes = await huellaMy(a, 'tienda');
        const { archivo } = await a.respaldos.respaldar(v, 'tienda', path.join(raiz, 'r1'), {
          eventos: true,
        });
        const r = await a.respaldos.restaurar(v, archivo, 'tienda', {
          confirmarSobrescribir: true,
        });
        expect.soft(r.advertencias).toEqual([]);
        const despues = await huellaMy(a, 'tienda');
        expect(despues.cuerpo).toEqual(antes.cuerpo);
        // Lo que el respaldo creó queda a nombre de la cuenta limitada de la base.
        const limitada = nombreDuenoMysql('tienda');
        expect(despues.definidores).toHaveLength(1);
        expect(['localhost', '127.0.0.1'].map((h) => `${limitada}@${h}`)).toContain(
          despues.definidores[0],
        );
        expect(await cuentas(a, limitada)).toEqual([
          { host: '127.0.0.1', bloqueada: 'Y' },
          { host: 'localhost', bloqueada: 'Y' },
        ]);
        const entra = await myCliente(a, 'tienda', limitada, 'cualquiera').then(
          async (c) => {
            await c.end();
            return true;
          },
          () => false,
        );
        expect(entra).toBe(false);
        expect(await usoProyectoMy(a, 'tienda', 'app_tienda')).toEqual([]);
        await a.bd.borrar(v, 'tienda', 'tienda');
        expect(await cuentas(a, limitada)).toEqual([]);
      },
      LARGO,
    );

    it(
      'el traslado a otra instancia conserva filas, índices, vistas, disparadores, rutinas y eventos',
      async () => {
        await sembrar(a, 'traslado', 'app_traslado');
        const antes = await huellaMy(a, 'traslado');
        // Lo mismo que hace el traslado entre versiones.
        const { archivo } = await a.respaldos.respaldarEntera(v, 'traslado', path.join(raiz, 'r2'));
        const r = await d.respaldos.restaurarVolcadoPropio(v, archivo, 'traslado');
        expect.soft(r.advertencias).toEqual([]);
        const despues = await huellaMy(d, 'traslado');
        expect(despues.cuerpo).toEqual(antes.cuerpo);
        expect(await huellaMy(a, 'traslado')).toEqual(antes);
        await d.bd.crear(v, 'traslado', { usuario: 'app_traslado', clave: CLAVE_PROYECTO });
        expect(await usoProyectoMy(d, 'traslado', 'app_traslado')).toEqual([]);
      },
      LARGO,
    );

    it(
      'un volcado corriente de otro servidor, con DEFINER de un usuario que aquí no existe, se restaura bien',
      async () => {
        await conMy(a, undefined, (q) =>
          q(
            `CREATE USER 'otro'@'%' IDENTIFIED BY '${CLAVE_PROYECTO}'; CREATE DATABASE ajena CHARACTER SET utf8mb4;
             GRANT ALL PRIVILEGES ON ajena.* TO 'otro'@'%'; SET GLOBAL log_bin_trust_function_creators = 1;`,
          ),
        );
        await conMy(
          a,
          'ajena',
          async (q) => {
            for (const x of semillaMy(v)) await q(x);
          },
          'otro',
          CLAVE_PROYECTO,
        );
        const antes = await huellaMy(a, 'ajena');
        expect(antes.definidores).toEqual(['otro@%']);
        const archivo = path.join(raiz, 'ajena.sql');
        const volcador = ['mariadb-dump', 'mysqldump']
          .map((n) => path.join(RAIZ_BIN, v, b.version, 'bin', nombreEjecutable(n)))
          .find((p) => existsSync(p))!;
        const x = await ejecutorPorDefecto(
          volcador,
          [
            '--host=127.0.0.1',
            `--port=${a.puerto}`,
            '--user=root',
            '--routines',
            '--triggers',
            '--events',
            ...(v === 'mysql' ? ['--set-gtid-purged=OFF'] : []),
            `--result-file=${archivo}`,
            'ajena',
          ],
          { env: { MYSQL_PWD: CLAVE_ADMIN } },
        );
        expect(x.codigo, x.stderr).toBe(0);
        expect(await readFile(archivo, 'utf8')).toMatch(/DEFINER=`otro`@`%`/);
        const r = await d.respaldos.restaurar(v, archivo, 'ajena');
        expect.soft(r.advertencias).toEqual([]);
        const despues = await huellaMy(d, 'ajena');
        expect(despues.cuerpo).toEqual(antes.cuerpo);
        expect(despues.definidores).toHaveLength(1);
        expect(despues.definidores[0]).toMatch(
          new RegExp(`^${nombreDuenoMysql('ajena')}@(localhost|127\\.0\\.0\\.1)$`),
        );
        await d.bd.crear(v, 'ajena', { usuario: 'app_ajena', clave: CLAVE_PROYECTO });
        expect(await usoProyectoMy(d, 'ajena', 'app_ajena')).toEqual([]);
      },
      LARGO,
    );

    it(
      'el explorador en modo lectura rechaza escrituras y multisentencia, y los datos quedan intactos',
      async () => {
        await conMy(a, undefined, (q) => q('CREATE DATABASE explorar CHARACTER SET utf8mb4'));
        await conMy(a, 'explorar', (q) =>
          q('CREATE TABLE t (id int primary key, nombre varchar(20))'),
        );
        await conMy(a, 'explorar', (q) => q("INSERT INTO t VALUES (1,'ana'),(2,'luis')"));
        const cuenta = async (): Promise<number> =>
          Number((await conMy(a, 'explorar', (q) => q('SELECT count(*) AS n FROM t')))[0]!.n);

        const filas = await a.bd.exploradorFilas(v, 'explorar', {
          tabla: 't',
          orden: [{ columna: 'id' }],
        });
        expect(filas.filas.map((f) => f.nombre)).toEqual(['ana', 'luis']);
        // Multisentencia (mysql2 no admite varias sentencias) y CTE con escritura: rechazadas.
        await expect(
          a.bd.exploradorConsulta(v, 'explorar', 'SELECT 1; DROP TABLE t'),
        ).rejects.toThrow();
        await expect(
          a.bd.exploradorConsulta(v, 'explorar', 'WITH d AS (DELETE FROM t) SELECT 1'),
        ).rejects.toThrow();
        // Una sola sentencia DDL en el modo lectura: la transacción READ ONLY la rechaza (error
        // 1792), así que la tabla sigue intacta (QA 1.0.1: el modo lectura protege los datos).
        await expect(a.bd.exploradorConsulta(v, 'explorar', 'DROP TABLE t')).rejects.toThrow();
        expect(await cuenta()).toBe(2);
        // Lista blanca del modo lectura (QA 1.0.1): en MySQL 8.4 y MariaDB 11.8 el DDL hace un
        // COMMIT implícito que cierra `START TRANSACTION READ ONLY`, así que esa transacción no
        // basta. Cada una de estas se rechaza ANTES de enviarla y los datos quedan intactos.
        for (const mala of [
          '/* c */ TRUNCATE t',
          'TRUNCATE TABLE t',
          'CREATE TABLE z (i int)',
          'RENAME TABLE t TO u',
          'GRANT SELECT ON explorar.* TO root',
        ]) {
          await expect(a.bd.exploradorConsulta(v, 'explorar', mala)).rejects.toThrow();
        }
        expect(await cuenta()).toBe(2);
        // Ni se creó otra tabla ni se renombró la existente.
        const tablas = await conMy(a, 'explorar', (q) => q('SHOW TABLES'));
        expect(tablas.map((f) => String(Object.values(f)[0]))).toEqual(['t']);
        // El modo lectura conecta con wolfcore_lector, NO con root (QA 1.0.1): usuario dedicado.
        const quien = await a.bd.exploradorConsulta(v, 'explorar', 'SELECT CURRENT_USER() AS u');
        expect(String(quien.filas[0]!.u)).toMatch(/^wolfcore_lector@/);
        // Una lectura legítima sí pasa la lista blanca.
        const lec = await a.bd.exploradorConsulta(v, 'explorar', 'SELECT count(*) AS n FROM t');
        expect(Number(lec.filas[0]!.n)).toBe(2);

        let permitir = false;
        const bdW = new BasesDeDatos({
          servicios: {
            estados: () =>
              Promise.resolve([
                {
                  id: v,
                  nombre: v,
                  version: b.version,
                  estado: 'encendido',
                  puertos: [a.puerto],
                  pid: null,
                },
              ]),
          },
          credenciales: { leer: () => Promise.resolve({ clave: CLAVE_ADMIN }) } as never,
          rutas: new RutasPrueba(path.join(a.raiz, 'wolf')),
          exec: ejecutorPorDefecto,
          confirmarEscritura: () => Promise.resolve(permitir),
        });
        const noAplica = await bdW.exploradorEscritura(v, 'explorar', 'DELETE FROM t WHERE id = 1');
        expect(noAplica.aplicado).toBe(false);
        expect(await cuenta()).toBe(2);
        // DDL escondido tras un comentario: se pregunta ANTES de ejecutar; rechazada, no toca nada
        // (antes `esDdlMysql` no lo detectaba y lo ejecutaba con auto-commit — QA 1.0.1).
        const ddlNo = await bdW.exploradorEscritura(v, 'explorar', '/* c */ DROP TABLE t');
        expect(ddlNo.aplicado).toBe(false);
        expect(await cuenta()).toBe(2);
        permitir = true;
        const aplica = await bdW.exploradorEscritura(v, 'explorar', 'DELETE FROM t WHERE id = 1');
        expect(aplica.aplicado).toBe(true);
        expect(await cuenta()).toBe(1);
      },
      LARGO,
    );
  });
}

suiteMysql('mysql');
suiteMysql('mariadb');
