import { describe, expect, it } from 'vitest';
import {
  completarMysql,
  completarPg,
  inventarioMysql,
  type Consulta,
  type InventarioMysql,
  type InventarioPg,
} from '../src/bd/traslado';

/**
 * Lo que el volcado no lleva al trasladar una base a otra instancia: se compara con el origen, se
 * vuelve a crear lo que falte y se copian los usuarios con la huella de su clave. Aquí con
 * conexiones falsas; con servidores de verdad, en `nueva-rama-real.test.ts`.
 */

const NOMBRES = { origen: 'mysql@8.0', destino: 'mysql@8.4' };
const HUELLA_MYSQL = '0x244124303035240A0B0C';
const HUELLA_PG = 'SCRAM-SHA-256$4096:c2Fs$abc:def';

/** Conexión falsa: responde por el principio de la sentencia y anota todo lo que recibe. */
function falsa(
  respuestas: [RegExp, (sql: string, params: unknown[]) => Record<string, unknown>[]][],
): { q: Consulta; enviadas: string[] } {
  const enviadas: string[] = [];
  return {
    enviadas,
    q: async (sql, params = []) => {
      enviadas.push(sql);
      for (const [patron, fn] of respuestas) if (patron.test(sql)) return fn(sql, params);
      return [];
    },
  };
}

describe('traslado de una base de MySQL o MariaDB', () => {
  it('el inventario trae la definición de cada objeto y, de cada usuario, solo lo de esta base', async () => {
    const { q, enviadas } = falsa([
      [/FROM information_schema\.triggers/, () => [{ n: 'antes' }]],
      [
        /^SHOW CREATE TRIGGER/,
        () => [{ 'SQL Original Statement': 'CREATE TRIGGER antes …;', sql_mode: 'ANSI' }],
      ],
      [
        /FROM mysql\.db/,
        () => [
          { u: 'wolf_u_tienda', h: 'localhost' },
          { u: 'root', h: 'localhost' },
          { u: 'wolf_dueno_abc', h: 'localhost' },
          { u: '', h: '%' },
        ],
      ],
      [
        /^SHOW CREATE USER/,
        () => [
          {
            x: `CREATE USER \`wolf_u_tienda\`@\`localhost\` IDENTIFIED WITH 'caching_sha2_password' AS ${HUELLA_MYSQL}`,
          },
        ],
      ],
      [
        /^SHOW GRANTS/,
        () => [
          { x: 'GRANT USAGE ON *.* TO `wolf_u_tienda`@`localhost`' },
          { x: 'GRANT ALL PRIVILEGES ON `mi\\_tienda`.* TO `wolf_u_tienda`@`localhost`' },
          { x: 'GRANT SELECT ON `otra`.* TO `wolf_u_tienda`@`localhost`' },
        ],
      ],
    ]);
    const inv = await inventarioMysql(q, 'mi_tienda', 'mysql');
    expect(inv.objetos).toEqual([
      { tipo: 'disparador', nombre: 'antes', crear: 'CREATE TRIGGER antes …;', modo: 'ANSI' },
    ]);
    // Ni el administrador, ni las cuentas de WolfCore Dev, ni la anónima.
    expect(inv.usuarios.map((u) => u.usuario)).toEqual(['wolf_u_tienda']);
    expect(inv.usuarios[0]!.permisos).toEqual([
      'GRANT ALL PRIVILEGES ON `mi\\_tienda`.* TO `wolf_u_tienda`@`localhost`',
    ]);
    expect(enviadas).toContain('SET SESSION print_identified_with_as_hex = 1');
  });

  const inventario = (): InventarioMysql => ({
    motor: 'mysql',
    objetos: [
      { tipo: 'vista', nombre: 'resumen', crear: 'CREATE VIEW `resumen` AS select 1', modo: null },
      {
        tipo: 'disparador',
        nombre: 'antes',
        crear: "CREATE TRIGGER `antes` BEFORE INSERT ON `t` FOR EACH ROW SET NEW.a = 'x';",
        modo: 'ANSI',
      },
      { tipo: 'evento', nombre: 'limpiar', crear: null, modo: null },
    ],
    usuarios: [
      {
        usuario: 'wolf_u_tienda',
        host: 'localhost',
        crear: `CREATE USER \`wolf_u_tienda\`@\`localhost\` IDENTIFIED WITH 'caching_sha2_password' AS ${HUELLA_MYSQL}`,
        permisos: ['GRANT ALL PRIVILEGES ON `tienda`.* TO `wolf_u_tienda`@`localhost`'],
      },
    ],
  });

  it('vuelve a crear lo que falta (sin el `;` final), copia el usuario y avisa de lo que no pudo', async () => {
    const { q, enviadas } = falsa([
      [/FROM information_schema\.views WHERE/, () => [{ n: 'resumen' }]],
    ]);
    const r = await completarMysql(q, 'tienda', inventario(), NOMBRES);
    expect(enviadas).toContain(
      "CREATE TRIGGER `antes` BEFORE INSERT ON `t` FOR EACH ROW SET NEW.a = 'x'",
    );
    expect(enviadas.some((x) => x.startsWith('CREATE VIEW'))).toBe(false);
    expect(enviadas.filter((x) => /^(CREATE USER|GRANT)/.test(x))).toEqual([
      inventario().usuarios[0]!.crear,
      inventario().usuarios[0]!.permisos[0],
    ]);
    expect(r.recreados).toBe(1);
    expect(r.avisos).toHaveLength(2);
    expect(r.avisos[0]).toMatch(/el disparador antes.*No hay que hacer nada/);
    expect(r.avisos[1]).toMatch(
      /el evento limpiar.*sigue en mysql@8\.0.*SHOW CREATE EVENT `limpiar`/,
    );
  });

  it('un usuario que ya existe conserva su clave; uno que no se puede crear se nombra, sin su huella', async () => {
    const existe = falsa([[/FROM mysql\.user/, () => [{ n: 1 }]]]);
    await completarMysql(existe.q, 'tienda', { ...inventario(), objetos: [] }, NOMBRES);
    expect(existe.enviadas.some((x) => x.startsWith('CREATE USER'))).toBe(false);
    expect(existe.enviadas.some((x) => x.startsWith('GRANT'))).toBe(true);

    const falla = falsa([
      [
        /^CREATE USER/,
        (sql) => {
          throw new Error(`You have an error near '${sql}'`);
        },
      ],
    ]);
    const r = await completarMysql(falla.q, 'tienda', { ...inventario(), objetos: [] }, NOMBRES);
    expect(r.avisos).toHaveLength(1);
    expect(r.avisos[0]).toMatch(
      /wolf_u_tienda@localhost.*no se pudo copiar a mysql@8\.4.*CREATE USER/,
    );
    expect(r.avisos[0]).not.toContain(HUELLA_MYSQL);
  });

  it('dice qué cuenta falta cuando algo corre a nombre de una que no existe en el destino', async () => {
    const { q } = falsa([
      [/^SELECT definer/, () => [{ d: 'root@localhost' }, { d: 'ana@%' }]],
      [/FROM mysql\.user/, (_s, p) => (p[0] === 'root' ? [{ n: 1 }] : [])],
    ]);
    const r = await completarMysql(
      q,
      'tienda',
      { motor: 'mysql', objetos: [], usuarios: [] },
      NOMBRES,
    );
    expect(r.avisos).toEqual([
      expect.stringMatching(/a nombre de ana@%, que no existe en mysql@8\.4/),
    ]);
  });
});

describe('traslado de una base de PostgreSQL', () => {
  const N = { origen: 'postgresql@16', destino: 'postgresql@17' };
  const inventario = (extra: Partial<InventarioPg> = {}): InventarioPg => ({
    motor: 'postgresql',
    objetos: [
      { tipo: 'la tabla', nombre: 'public.clientes' },
      { tipo: 'el índice', nombre: 'public.clientes_min' },
    ],
    dueno: { nombre: 'wolf_u_tienda', huella: HUELLA_PG, corriente: true },
    aislada: true,
    otros: ['ana'],
    ...extra,
  });
  const acciones = (
    respuestas: [RegExp, (sql: string, params: unknown[]) => Record<string, unknown>[]][],
    objetos: Record<string, unknown>[],
  ) => {
    const admin = falsa(respuestas);
    const entregas: [string, boolean][] = [];
    return {
      admin,
      entregas,
      c: {
        admin: admin.q,
        enBase: <T>(fn: (q: Consulta) => Promise<T>) => fn(async () => objetos),
        entregar: async (usuario: string, aislar: boolean) => {
          entregas.push([usuario, aislar]);
        },
      },
    };
  };
  const todos = [
    { tipo: 'la tabla', nombre: 'public.clientes' },
    { tipo: 'el índice', nombre: 'public.clientes_min' },
  ];

  it('crea al dueño con la huella de su clave, le entrega la base y dice qué otro usuario falta', async () => {
    const a = acciones(
      [[/^SELECT format/, (_s, p) => [{ s: `CREATE ROLE x PASSWORD '${String(p[1])}'` }]]],
      todos,
    );
    const r = await completarPg(a.c, 'tienda', inventario(), N);
    // La sentencia la arma el servidor a partir de parámetros.
    expect(a.admin.enviadas.find((x) => x.startsWith('SELECT format'))).not.toContain(HUELLA_PG);
    expect(a.admin.enviadas).toContain(`CREATE ROLE x PASSWORD '${HUELLA_PG}'`);
    expect(a.entregas).toEqual([['wolf_u_tienda', true]]);
    expect(r.avisos).toEqual([
      expect.stringMatching(
        /usaba también el usuario ana, que no existe en postgresql@17.*CREATE ROLE "ana" LOGIN/,
      ),
    ]);
    expect(r.avisos.join()).not.toContain('SCRAM');
  });

  it('un dueño que ya existe conserva su clave; si es un rol con privilegios no recibe la base', async () => {
    const a = acciones(
      [[/FROM pg_roles WHERE rolname/, () => [{ super: false, priv: false }]]],
      todos,
    );
    const r = await completarPg(a.c, 'tienda', inventario({ otros: [], aislada: false }), N);
    expect(a.admin.enviadas.some((x) => x.startsWith('SELECT format'))).toBe(false);
    expect(a.entregas).toEqual([['wolf_u_tienda', false]]);
    expect(r.avisos).toEqual([]);

    const b = acciones(
      [[/FROM pg_roles WHERE rolname/, () => [{ super: true, priv: false }]]],
      todos,
    );
    const rb = await completarPg(b.c, 'tienda', inventario({ otros: [] }), N);
    expect(b.entregas).toEqual([]);
    expect(rb.avisos).toEqual([
      expect.stringMatching(/wolf_u_tienda, dueño de la base tienda, no se pudo copiar/),
    ]);
  });

  it('el administrador como dueño no se toca, y lo que no llegó se nombra', async () => {
    const a = acciones([], [todos[0]!]);
    const r = await completarPg(
      a.c,
      'tienda',
      inventario({ dueno: { nombre: 'postgres', huella: HUELLA_PG, corriente: false }, otros: [] }),
      N,
    );
    expect(a.entregas).toEqual([]);
    expect(r.avisos).toEqual([
      expect.stringMatching(
        /no se trasladó el índice public\.clientes_min\. Sigue en postgresql@16/,
      ),
    ]);
  });

  it('si no se puede crear al dueño, el aviso dice cómo y no repite la huella', async () => {
    const a = acciones(
      [
        [/^SELECT format/, (_s, p) => [{ s: `CREATE ROLE x PASSWORD '${String(p[1])}'` }]],
        [
          /^CREATE ROLE/,
          (sql) => {
            throw new Error(`error de sintaxis en ${sql}`);
          },
        ],
      ],
      todos,
    );
    const r = await completarPg(a.c, 'tienda', inventario({ otros: [] }), N);
    expect(r.avisos).toHaveLength(1);
    expect(r.avisos[0]).toMatch(
      /CREATE ROLE "wolf_u_tienda" LOGIN PASSWORD '…'.*REASSIGN OWNED BY/,
    );
    expect(r.avisos[0]).not.toContain('SCRAM');
  });
});
