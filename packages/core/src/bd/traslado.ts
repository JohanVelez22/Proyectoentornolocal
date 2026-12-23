import {
  acotarLista,
  type AvisoTraslado,
  type ObjetoAviso,
  type TipoObjetoMysql,
  type TipoObjetoPg,
} from './avisosTraslado';
import { coincideNativa, huellaNativa } from './clavesProyecto';
import { rolDuenoDe } from './temporales';

export type { TipoObjetoMysql, TipoObjetoPg } from './avisosTraslado';

/**
 * Lo que un volcado no lleva consigo al trasladar una base a otra instancia del mismo motor (un
 * cambio de versión): los usuarios de la base y, cuando el volcado sale mal escrito, algún objeto.
 *
 * Antes de volcar se toma un inventario del origen; después de restaurar se compara con el
 * destino, se vuelve a crear lo que falte y se copian los usuarios con su clave de siempre. Viaja
 * su huella, de una conexión de administrador a la otra, y no sale en avisos, registros ni
 * argumentos de ningún programa. Solo si el destino ya no admite la huella antigua de MySQL se usa
 * la clave que el propio proyecto declara, comprobada contra esa huella (`clavesProyecto.ts`).
 *
 * Los avisos salen como dato (`AvisoTraslado`): la interfaz los escribe en su idioma y `texto`
 * conserva la frase en español.
 */

export type Consulta = (sql: string, params?: unknown[]) => Promise<Record<string, unknown>[]>;

export interface ObjetoMysql {
  tipo: TipoObjetoMysql;
  nombre: string;
  /** Sentencia que lo crea, tal como la da el servidor de origen (null si no se pudo leer). */
  crear: string | null;
  modo: string | null;
}

export interface UsuarioMysql {
  usuario: string;
  host: string;
  /** `CREATE USER …` del origen, con la huella de la clave (nunca la clave). */
  crear: string | null;
  /** Sus permisos sobre esta base, y solo sobre ella. */
  permisos: string[];
}

export interface InventarioMysql {
  motor: 'mysql' | 'mariadb';
  objetos: ObjetoMysql[];
  usuarios: UsuarioMysql[];
}

export interface ObjetoPg {
  tipo: TipoObjetoPg;
  nombre: string;
  /** Tabla del disparador o de la restricción (null en lo demás). */
  tabla: string | null;
}

export interface InventarioPg {
  motor: 'postgresql';
  objetos: ObjetoPg[];
  dueno: {
    nombre: string;
    /** Huella SCRAM de su clave (null si no tiene o no se puede usar en el destino). */
    huella: string | null;
    /** Un rol corriente que puede entrar: ni superusuario ni con atributos de administración. */
    corriente: boolean;
  } | null;
  /** Solo su dueño entra en la base (así las crea WolfCore Dev para un proyecto). */
  aislada: boolean;
  /** Otros roles que tenían objetos o permisos en la base. */
  otros: string[];
}

export type InventarioTraslado = InventarioMysql | InventarioPg;

export interface NombresTraslado {
  origen: string;
  destino: string;
}

export interface ResultadoCompletar {
  avisos: AvisoTraslado[];
  /** Objetos que el volcado no trajo y se volvieron a crear desde el origen. */
  recreados: number;
}

const texto = (v: unknown): string => (Buffer.isBuffer(v) ? v.toString('utf8') : String(v ?? ''));
const comilla = (n: string): string => '`' + n.replace(/`/g, '``') + '`';
const lista = (nombres: string[]): string => {
  const { lista: primeros, total } = acotarLista(nombres);
  return total === primeros.length
    ? primeros.join(', ')
    : `${primeros.join(', ')} y ${total - primeros.length} más`;
};

// ───────────────────────────── MySQL y MariaDB ─────────────────────────────

const PALABRA: Record<TipoObjetoMysql, string> = {
  vista: 'VIEW',
  disparador: 'TRIGGER',
  funcion: 'FUNCTION',
  procedimiento: 'PROCEDURE',
  evento: 'EVENT',
};
const NOMBRE_TIPO: Record<TipoObjetoMysql, string> = {
  vista: 'la vista',
  disparador: 'el disparador',
  funcion: 'la función',
  procedimiento: 'el procedimiento',
  evento: 'el evento',
};
const COLUMNA: Record<TipoObjetoMysql, string> = {
  vista: 'Create View',
  disparador: 'SQL Original Statement',
  funcion: 'Create Function',
  procedimiento: 'Create Procedure',
  evento: 'Create Event',
};

/** Cuentas que no son de nadie que use la base: administración, sistema y las de WolfCore Dev. */
const CUENTA_PROPIA = /^(?:root|mysql\..*|mariadb\..*|wolf_tmp_.*|wolf_dueno_.*)?$/i;

async function objetosMysql(q: Consulta, base: string): Promise<[TipoObjetoMysql, string][]> {
  const res: [TipoObjetoMysql, string][] = [];
  const nombres = async (sql: string): Promise<Record<string, unknown>[]> => q(sql, [base]);
  for (const f of await nombres(
    'SELECT table_name AS n FROM information_schema.views WHERE table_schema = ?',
  )) {
    res.push(['vista', texto(f.n)]);
  }
  for (const f of await nombres(
    'SELECT trigger_name AS n FROM information_schema.triggers WHERE trigger_schema = ?',
  )) {
    res.push(['disparador', texto(f.n)]);
  }
  for (const f of await nombres(
    'SELECT routine_name AS n, routine_type AS t FROM information_schema.routines WHERE routine_schema = ?',
  )) {
    res.push([texto(f.t).toUpperCase() === 'FUNCTION' ? 'funcion' : 'procedimiento', texto(f.n)]);
  }
  for (const f of await nombres(
    'SELECT event_name AS n FROM information_schema.events WHERE event_schema = ?',
  )) {
    res.push(['evento', texto(f.n)]);
  }
  return res;
}

const claveObjeto = (tipo: string, nombre: string, tabla: string | null = null): string =>
  `${tipo}\n${nombre.toLowerCase()}\n${tabla ?? ''}`;

/** Inventario de `base` en el servidor de origen (conexión de administrador). */
export async function inventarioMysql(
  q: Consulta,
  base: string,
  motor: 'mysql' | 'mariadb',
): Promise<InventarioMysql> {
  const objetos: ObjetoMysql[] = [];
  for (const [tipo, nombre] of await objetosMysql(q, base)) {
    let crear: string | null = null;
    let modo: string | null = null;
    try {
      const [f] = await q(`SHOW CREATE ${PALABRA[tipo]} ${comilla(base)}.${comilla(nombre)}`);
      const sql = f?.[COLUMNA[tipo]];
      crear = sql === null || sql === undefined ? null : texto(sql);
      modo = f?.sql_mode === undefined || f.sql_mode === null ? null : texto(f.sql_mode);
    } catch {
      // Se sabrá que existía; si falta en el destino, se avisa.
    }
    objetos.push({ tipo, nombre, crear, modo });
  }

  const patron = base.replace(/_/g, '\\_');
  const cuentas = await q(
    'SELECT User AS u, Host AS h FROM mysql.db WHERE Db IN (?, ?) ' +
      'UNION SELECT User, Host FROM mysql.tables_priv WHERE Db = ? ' +
      'UNION SELECT User, Host FROM mysql.procs_priv WHERE Db = ?',
    [base, patron, base, base],
  ).catch(() => []);
  // MySQL: la huella en hexadecimal, sin bytes que se pierdan al copiarla como texto.
  if (motor === 'mysql') await q('SET SESSION print_identified_with_as_hex = 1').catch(() => []);
  const sobreLaBase = [comilla(base), comilla(patron)].flatMap((b) => [
    ` ON ${b}.`,
    ` ON TABLE ${b}.`,
    ` ON PROCEDURE ${b}.`,
    ` ON FUNCTION ${b}.`,
  ]);
  const usuarios: UsuarioMysql[] = [];
  for (const c of cuentas) {
    const usuario = texto(c.u);
    const host = texto(c.h);
    if (CUENTA_PROPIA.test(usuario)) continue;
    let crear: string | null = null;
    const permisos: string[] = [];
    try {
      const [f] = await q('SHOW CREATE USER ?@?', [usuario, host]);
      const sql = texto(Object.values(f ?? {})[0]);
      if (/^CREATE USER /i.test(sql)) crear = sql;
      for (const g of await q('SHOW GRANTS FOR ?@?', [usuario, host])) {
        const linea = texto(Object.values(g)[0]);
        if (/^GRANT /i.test(linea) && sobreLaBase.some((x) => linea.includes(x))) {
          permisos.push(linea);
        }
      }
    } catch {
      // Sin su definición no se puede copiar: se avisará en el destino.
    }
    usuarios.push({ usuario, host, crear, permisos });
  }
  return { motor, objetos, usuarios };
}

/**
 * Crea la cuenta con su huella. MySQL 8.4 trae apagado `mysql_native_password` (y la 9 ya no lo
 * tiene): si por eso la rechaza y un proyecto de esta base conoce la clave, se crea con esa misma
 * clave y el método actual. Sin una clave que coincida con la huella, falla y se avisa.
 */
async function crearUsuarioMysql(
  q: Consulta,
  u: UsuarioMysql,
  clavesProyecto: () => Promise<readonly string[]>,
): Promise<void> {
  try {
    await q(u.crear!);
  } catch (e) {
    const huella = huellaNativa(u.crear);
    if (huella === null) throw e;
    const clave = (await clavesProyecto()).find((c) => coincideNativa(c, huella));
    if (clave === undefined) throw e;
    await q('CREATE USER ?@? IDENTIFIED BY ?', [u.usuario, u.host, clave]);
  }
}

/** Compara el destino con el inventario, vuelve a crear lo que falte y copia los usuarios. */
export async function completarMysql(
  q: Consulta,
  base: string,
  inv: InventarioMysql,
  n: NombresTraslado,
  clavesProyecto: () => Promise<readonly string[]> = async () => [],
): Promise<ResultadoCompletar> {
  const avisos: AvisoTraslado[] = [];
  const hay = new Set((await objetosMysql(q, base)).map(([t, x]) => claveObjeto(t, x)));
  let faltan = inv.objetos.filter((o) => !hay.has(claveObjeto(o.tipo, o.nombre)));
  const recreados: ObjetoMysql[] = [];
  if (faltan.length > 0) {
    await q(`USE ${comilla(base)}`);
    // Una vista puede depender de otra que también falta: varias pasadas.
    for (let pasada = 0; pasada < 4 && faltan.length > 0; pasada++) {
      const siguen: ObjetoMysql[] = [];
      for (const o of faltan) {
        try {
          if (o.crear === null) throw new Error('sin definición');
          if (o.modo !== null) await q('SET SESSION sql_mode = ?', [o.modo]);
          // El servidor guarda a veces el `;` con que se escribió la sentencia: aquí sobra.
          await q(o.crear.replace(/;\s*$/, ''));
          recreados.push(o);
        } catch {
          siguen.push(o);
        }
      }
      if (siguen.length === faltan.length) {
        faltan = siguen;
        break;
      }
      faltan = siguen;
    }
  }
  // El volcado de un traslado no lleva rutinas, disparadores ni eventos (ver `sinCodigo` en
  // respaldos.ts): crearlos aquí es lo normal y no se avisa. Una vista sí venía en el volcado.
  const vistas = recreados.filter((o) => o.tipo === 'vista');
  if (vistas.length > 0) {
    const { lista: objetos, total } = acotarLista(
      vistas.map((o): ObjetoAviso => ({ tipo: o.tipo, nombre: o.nombre })),
    );
    avisos.push({
      codigo: 'traslado.recreados',
      base,
      objetos,
      total,
      origen: n.origen,
      destino: n.destino,
      texto: `El volcado de ${base} no trajo bien ${lista(vistas.map((o) => `${NOMBRE_TIPO[o.tipo]} ${o.nombre}`))}: se ${vistas.length === 1 ? 'creó' : 'crearon'} de nuevo en ${n.destino} a partir de ${n.origen}. No hay que hacer nada.`,
    });
  }
  for (const o of faltan) {
    const sql = `SHOW CREATE ${PALABRA[o.tipo]} ${comilla(o.nombre)}`;
    avisos.push({
      codigo: 'traslado.objeto_no_trasladado',
      base,
      objeto: { tipo: o.tipo, nombre: o.nombre },
      origen: n.origen,
      destino: n.destino,
      sql,
      texto: `No se pudo trasladar ${NOMBRE_TIPO[o.tipo]} ${o.nombre} de la base ${base}: sigue en ${n.origen}, que no se tocó. Para recuperarlo, ejecute allí ${sql} y ejecute el resultado en la base ${base} de ${n.destino}.`,
    });
  }

  for (const u of inv.usuarios) {
    const cuenta = `${u.usuario}@${u.host}`;
    let bien = true;
    try {
      const existe = await q('SELECT 1 AS n FROM mysql.user WHERE User = ? AND Host = ?', [
        u.usuario,
        u.host,
      ]);
      if (existe.length === 0) {
        if (u.crear === null) throw new Error('sin definición');
        await crearUsuarioMysql(q, u, clavesProyecto);
      }
      for (const g of u.permisos) await q(g);
    } catch {
      // El motivo no se muestra: el servidor puede repetir en él la sentencia con la huella.
      bien = false;
    }
    if (!bien) {
      // La clave va como «…»: aquí solo hay nombres, nunca la huella.
      const sql = `CREATE USER '${u.usuario}'@'${u.host}' IDENTIFIED BY '…'; GRANT ALL PRIVILEGES ON ${comilla(base)}.* TO '${u.usuario}'@'${u.host}';`;
      avisos.push({
        codigo: 'traslado.usuario_no_copiado',
        base,
        usuario: cuenta,
        destino: n.destino,
        sql,
        texto: `El usuario ${cuenta} de la base ${base} no se pudo copiar a ${n.destino}. Créelo allí con la misma clave y dele sus permisos: ${sql}`,
      });
    }
  }

  // Lo que corre a nombre de una cuenta que aquí no existe falla al usarse: se dice cuál.
  const definidores = await q(
    'SELECT definer AS d FROM information_schema.views WHERE table_schema = ? ' +
      'UNION SELECT definer FROM information_schema.triggers WHERE trigger_schema = ? ' +
      'UNION SELECT definer FROM information_schema.routines WHERE routine_schema = ? ' +
      'UNION SELECT definer FROM information_schema.events WHERE event_schema = ?',
    [base, base, base, base],
  ).catch(() => []);
  const sinCuenta: string[] = [];
  for (const f of definidores) {
    const d = texto(f.d);
    const corte = d.lastIndexOf('@');
    if (corte <= 0) continue;
    const hay = await q('SELECT 1 AS n FROM mysql.user WHERE User = ? AND Host = ?', [
      d.slice(0, corte),
      d.slice(corte + 1),
    ]).catch(() => [{ n: 1 }]);
    if (hay.length === 0) sinCuenta.push(d);
  }
  if (sinCuenta.length > 0) {
    const { lista: cuentas, total } = acotarLista(sinCuenta);
    avisos.push({
      codigo: 'traslado.definidores_sin_cuenta',
      base,
      cuentas,
      total,
      destino: n.destino,
      texto: `En la base ${base} hay vistas, rutinas, disparadores o eventos a nombre de ${lista(sinCuenta)}, que no ${sinCuenta.length === 1 ? 'existe' : 'existen'} en ${n.destino}: fallarán al usarse. Cree allí ${sinCuenta.length === 1 ? 'esa cuenta' : 'esas cuentas'} o vuelva a crear esos objetos con otro DEFINER.`,
    });
  }
  return { avisos, recreados: vistas.length };
}

// ───────────────────────────── PostgreSQL ─────────────────────────────

const ESQUEMAS_PROPIOS =
  "n.nspname NOT IN ('pg_catalog', 'information_schema') AND n.nspname !~ '^pg_'";
const sinExtension = (oid: string, clase: string): string =>
  `NOT EXISTS (SELECT 1 FROM pg_depend x WHERE x.classid = '${clase}'::regclass AND x.objid = ${oid} AND x.deptype = 'e')`;

/**
 * Objetos de la base (sin los de las extensiones). `q` va conectada a la base, sin `search_path`.
 * `tipo` es un código (`TipoObjetoPg`), no una palabra: la frase la escribe quien muestra el aviso.
 */
const OBJETOS_PG = `
SELECT CASE c.relkind WHEN 'r' THEN 'tabla' WHEN 'p' THEN 'tabla' WHEN 'v' THEN 'vista'
         WHEN 'm' THEN 'vista_materializada' WHEN 'S' THEN 'secuencia' ELSE 'indice' END AS tipo,
       format('%I.%I', n.nspname, c.relname) AS nombre, NULL::text AS tabla
  FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
 WHERE c.relkind IN ('r', 'p', 'v', 'm', 'S', 'i') AND ${ESQUEMAS_PROPIOS} AND ${sinExtension('c.oid', 'pg_class')}
UNION ALL
SELECT 'funcion', format('%I.%I(%s)', n.nspname, p.proname, pg_get_function_identity_arguments(p.oid)), NULL
  FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
 WHERE ${ESQUEMAS_PROPIOS} AND ${sinExtension('p.oid', 'pg_proc')}
UNION ALL
SELECT 'disparador', format('%I', t.tgname), t.tgrelid::regclass::text
  FROM pg_trigger t JOIN pg_class c ON c.oid = t.tgrelid JOIN pg_namespace n ON n.oid = c.relnamespace
 WHERE NOT t.tgisinternal AND ${ESQUEMAS_PROPIOS}
UNION ALL
SELECT 'tipo', format('%I.%I', n.nspname, t.typname), NULL
  FROM pg_type t JOIN pg_namespace n ON n.oid = t.typnamespace
 WHERE t.typtype IN ('e', 'd') AND ${ESQUEMAS_PROPIOS} AND ${sinExtension('t.oid', 'pg_type')}
UNION ALL
SELECT 'restriccion', format('%I', k.conname), k.conrelid::regclass::text
  FROM pg_constraint k JOIN pg_namespace n ON n.oid = k.connamespace
 WHERE k.conrelid <> 0 AND ${ESQUEMAS_PROPIOS}
UNION ALL
SELECT 'esquema', format('%I', n.nspname), NULL FROM pg_namespace n WHERE ${ESQUEMAS_PROPIOS} AND n.nspname <> 'public'
UNION ALL
SELECT 'extension', format('%I', e.extname), NULL FROM pg_extension e WHERE e.extname <> 'plpgsql'
`;

const NOMBRE_TIPO_PG: Record<TipoObjetoPg, string> = {
  tabla: 'la tabla',
  vista: 'la vista',
  vista_materializada: 'la vista materializada',
  secuencia: 'la secuencia',
  indice: 'el índice',
  funcion: 'la función',
  disparador: 'el disparador',
  tipo: 'el tipo',
  restriccion: 'la restricción',
  esquema: 'el esquema',
  extension: 'la extensión',
};

const objetoPg = (f: Record<string, unknown>): ObjetoPg => {
  const tipo = texto(f.tipo);
  return {
    tipo: Object.hasOwn(NOMBRE_TIPO_PG, tipo) ? (tipo as TipoObjetoPg) : 'tabla',
    nombre: texto(f.nombre),
    tabla: f.tabla === null || f.tabla === undefined ? null : texto(f.tabla),
  };
};
const nombrePg = (o: ObjetoPg): string =>
  `${NOMBRE_TIPO_PG[o.tipo]} ${o.nombre}${o.tabla === null ? '' : ` en ${o.tabla}`}`;

const OTROS_ROLES_PG = `
SELECT DISTINCT r.rolname AS rol FROM pg_roles r
 WHERE NOT r.rolsuper AND r.rolname !~ '^pg_' AND (
   r.oid IN (SELECT c.relowner FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE ${ESQUEMAS_PROPIOS})
   OR r.oid IN (SELECT (aclexplode(d.datacl)).grantee FROM pg_database d WHERE d.datname = current_database())
   OR r.oid IN (SELECT (aclexplode(c.relacl)).grantee FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE ${ESQUEMAS_PROPIOS})
   OR r.oid IN (SELECT (aclexplode(n.nspacl)).grantee FROM pg_namespace n WHERE ${ESQUEMAS_PROPIOS}))
`;

const ROL_DE_WOLFCORE = /^wolf_(?:tmp|dueno)_/;
/** Nombres de rol que se pueden escribir entre comillas dobles en un aviso sin sorpresas. */
const ROL_MOSTRABLE = /^[A-Za-z_][A-Za-z0-9_$-]{0,62}$/;

export interface ConexionesPg {
  /** Conexión de administrador (catálogo compartido: roles y bases). */
  admin: Consulta;
  /** Conexión de administrador a la base, con `search_path` vacío. */
  enBase: <T>(fn: (q: Consulta) => Promise<T>) => Promise<T>;
}

/** Inventario de `base` en el servidor de origen. */
export async function inventarioPg(c: ConexionesPg, base: string): Promise<InventarioPg> {
  const [d] = await c.admin(
    'SELECT r.rolname AS nombre, r.rolsuper AS super, r.rolcanlogin AS entra, ' +
      '(r.rolcreaterole OR r.rolcreatedb OR r.rolreplication OR r.rolbypassrls) AS priv, a.rolpassword AS huella, ' +
      "NOT has_database_privilege('public', d.datname, 'CONNECT') AS aislada " +
      'FROM pg_database d JOIN pg_roles r ON r.oid = d.datdba JOIN pg_authid a ON a.oid = r.oid ' +
      'WHERE d.datname = $1',
    [base],
  );
  const { objetos, otros } = await c.enBase(async (q) => ({
    objetos: (await q(OBJETOS_PG)).map(objetoPg),
    otros: (await q(OTROS_ROLES_PG)).map((f) => texto(f.rol)),
  }));
  const nombre = d ? texto(d.nombre) : '';
  const huella = d && typeof d.huella === 'string' ? d.huella : null;
  return {
    motor: 'postgresql',
    objetos,
    dueno: d
      ? {
          nombre,
          // Solo SCRAM: es lo único que la aplicación deja usar para entrar.
          huella: huella !== null && /^SCRAM-SHA-256\$/.test(huella) ? huella : null,
          corriente:
            d.super !== true &&
            d.priv !== true &&
            d.entra === true &&
            !/^pg_/i.test(nombre) &&
            !ROL_DE_WOLFCORE.test(nombre),
        }
      : null,
    aislada: d?.aislada === true,
    otros: otros.filter((r) => r !== nombre && !ROL_DE_WOLFCORE.test(r)),
  };
}

export interface AccionesPg extends ConexionesPg {
  /** Pasa la base y lo restaurado al usuario (y, con `aislar`, la cierra a los demás). */
  entregar: (usuario: string, aislar: boolean) => Promise<void>;
}

/** Compara el destino con el inventario y devuelve la base a su dueño, con su clave de siempre. */
export async function completarPg(
  c: AccionesPg,
  base: string,
  inv: InventarioPg,
  n: NombresTraslado,
): Promise<ResultadoCompletar> {
  const avisos: AvisoTraslado[] = [];
  const clavePg = (o: ObjetoPg): string => claveObjeto(o.tipo, o.nombre, o.tabla);
  const hay = new Set(
    await c.enBase(async (q) => (await q(OBJETOS_PG)).map((f) => clavePg(objetoPg(f)))),
  );
  const faltan = inv.objetos.filter((o) => !hay.has(clavePg(o)));
  if (faltan.length > 0) {
    const { lista: objetos, total } = acotarLista(
      faltan.map((o): ObjetoAviso => ({
        tipo: o.tipo,
        nombre: o.nombre,
        ...(o.tabla === null ? {} : { tabla: o.tabla }),
      })),
    );
    avisos.push({
      codigo: 'traslado.pg_objetos_no_trasladados',
      base,
      objetos,
      total,
      origen: n.origen,
      destino: n.destino,
      texto: `En la base ${base} no se ${faltan.length === 1 ? 'trasladó' : 'trasladaron'} ${lista(faltan.map(nombrePg))}. ${faltan.length === 1 ? 'Sigue' : 'Siguen'} en ${n.origen}, que no se tocó: para recuperarlo, respalde allí la base y restáurela en ${n.destino}, o cree a mano lo que falta.`,
    });
  }

  const existe = async (rol: string): Promise<Record<string, unknown> | undefined> =>
    (
      await c.admin(
        'SELECT rolsuper AS super, (rolcreaterole OR rolcreatedb OR rolreplication OR rolbypassrls) AS priv FROM pg_roles WHERE rolname = $1',
        [rol],
      )
    )[0];
  const comoCrear = (rol: string): string =>
    ROL_MOSTRABLE.test(rol)
      ? `CREATE ROLE "${rol}" LOGIN PASSWORD '…';`
      : 'CREATE ROLE … LOGIN PASSWORD …;';

  const d = inv.dueno;
  if (d && d.corriente) {
    let bien = false;
    try {
      const ya = await existe(d.nombre);
      if (!ya) {
        if (d.huella === null) throw new Error('sin huella');
        // El servidor arma la sentencia: el nombre y la huella nunca se concatenan aquí.
        const [orden] = await c.admin(
          "SELECT format('CREATE ROLE %I LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS PASSWORD %L', $1::text, $2::text) AS s",
          [d.nombre, d.huella],
        );
        await c.admin(texto(orden?.s));
      } else if (ya.super === true || ya.priv === true) {
        throw new Error('rol con privilegios');
      }
      await c.entregar(d.nombre, inv.aislada);
      bien = true;
    } catch {
      // El motivo no se muestra: puede repetir la sentencia con la huella.
    }
    if (!bien) {
      const dueno = rolDuenoDe(base);
      const sql = `${comoCrear(d.nombre)} ALTER DATABASE "${base}" OWNER TO …;`;
      const sqlEnBase = `REASSIGN OWNED BY "${dueno}" TO …;`;
      avisos.push({
        codigo: 'traslado.pg_dueno_no_copiado',
        base,
        usuario: d.nombre,
        destino: n.destino,
        sql,
        sqlEnBase,
        texto: `El usuario ${d.nombre}, dueño de la base ${base}, no se pudo copiar a ${n.destino}: el proyecto que lo use no podrá entrar. Créelo allí con la misma clave y devuélvale la base: ${sql} y, dentro de la base, ${sqlEnBase}`,
      });
    }
  }

  const sinCopiar: string[] = [];
  for (const rol of inv.otros) {
    if (!(await existe(rol).catch(() => undefined))) sinCopiar.push(rol);
  }
  if (sinCopiar.length > 0) {
    const { lista: roles, total } = acotarLista(sinCopiar);
    const sql = comoCrear(sinCopiar[0]!);
    avisos.push({
      codigo: 'traslado.pg_roles_sin_copiar',
      base,
      roles,
      total,
      destino: n.destino,
      sql,
      texto: `La base ${base} la ${sinCopiar.length === 1 ? 'usaba también el usuario' : 'usaban también los usuarios'} ${lista(sinCopiar)}, que no ${sinCopiar.length === 1 ? 'existe' : 'existen'} en ${n.destino}: solo se copia el dueño de cada base. Para que ${sinCopiar.length === 1 ? 'vuelva' : 'vuelvan'} a entrar, ${sinCopiar.length === 1 ? 'créelo' : 'créelos'} allí con su clave (${sql}) y ${sinCopiar.length === 1 ? 'dele' : 'deles'} de nuevo sus permisos con GRANT.`,
    });
  }
  return { avisos, recreados: 0 };
}
