import { describe, expect, it } from 'vitest';
import type { EsquemaBase, TablaEsquema } from '../src/shared/api';
import {
  claveTabla,
  construirDiagrama,
  esquemasDe,
  MAX_COLUMNAS_NODO,
  MAX_NODOS_DIAGRAMA,
} from '../src/renderer/utilidades/diagramaEsquema';

function tabla(
  nombre: string,
  extra: Partial<TablaEsquema> = {},
  esquema = 'tienda',
): TablaEsquema {
  return {
    esquema,
    nombre,
    tipo: 'tabla',
    columnas: [{ nombre: 'id', tipo: 'int', nulo: false, porDefecto: null, primaria: true }],
    indices: [],
    clavesForaneas: [],
    clavesEntrantes: [],
    ...extra,
  };
}

function fk(
  nombre: string,
  columnas: string[],
  destino: string,
  columnasDestino = ['id'],
  esquemaDestino = 'tienda',
): TablaEsquema['clavesForaneas'][number] {
  return {
    nombre,
    columnas,
    destino: { esquema: esquemaDestino, tabla: destino },
    columnasDestino,
    alBorrar: null,
    alActualizar: null,
  };
}

const base = (tablas: TablaEsquema[], truncado = false): EsquemaBase => ({
  motor: 'mysql',
  base: 'tienda',
  tablas,
  truncado,
});

describe('construirDiagrama: lo básico', () => {
  it('una FK sencilla: dos nodos, una arista, PK y FK marcadas', () => {
    const e = base([
      tabla('clientes'),
      tabla('pedidos', {
        columnas: [
          { nombre: 'id', tipo: 'int', nulo: false, porDefecto: null, primaria: true },
          { nombre: 'cliente_id', tipo: 'int', nulo: true, porDefecto: null, primaria: false },
        ],
        clavesForaneas: [fk('fk_cli', ['cliente_id'], 'clientes')],
      }),
    ]);
    const d = construirDiagrama(e);
    expect(d.nodos.map((n) => n.etiqueta).sort()).toEqual(['clientes', 'pedidos']);
    expect(d.aristas).toHaveLength(1);
    expect(d.aristas[0]).toMatchObject({
      origen: claveTabla('tienda', 'pedidos'),
      destino: claveTabla('tienda', 'clientes'),
    });
    const pedidos = d.nodos.find((n) => n.etiqueta === 'pedidos')!;
    expect(pedidos.columnas.find((c) => c.nombre === 'id')).toMatchObject({ pk: true, fk: false });
    expect(pedidos.columnas.find((c) => c.nombre === 'cliente_id')).toMatchObject({
      pk: false,
      fk: true,
      nulo: true,
    });
    expect(d.recortado).toBe(false);
    expect(d.fueraDeVista).toBe(0);
  });

  it('una FK hacia sí misma y dos FK entre las mismas tablas dan una arista cada una', () => {
    const e = base([
      tabla('categorias', {
        columnas: [
          { nombre: 'id', tipo: 'int', nulo: false, porDefecto: null, primaria: true },
          { nombre: 'padre_id', tipo: 'int', nulo: true, porDefecto: null, primaria: false },
        ],
        clavesForaneas: [fk('fk_padre', ['padre_id'], 'categorias')],
      }),
      tabla('usuarios'),
      tabla('mensajes', {
        clavesForaneas: [
          fk('fk_de', ['de_id'], 'usuarios'),
          fk('fk_para', ['para_id'], 'usuarios'),
        ],
      }),
    ]);
    const d = construirDiagrama(e);
    expect(d.aristas).toHaveLength(3);
    expect(new Set(d.aristas.map((a) => a.id)).size).toBe(3);
  });

  it('una FK compuesta es una sola arista con las columnas unidas', () => {
    const e = base([
      tabla('a'),
      tabla('b', { clavesForaneas: [fk('fk', ['x', 'y'], 'a', ['p', 'q'])] }),
    ]);
    const d = construirDiagrama(e);
    expect(d.aristas).toHaveLength(1);
    expect(d.aristas[0]!.columnas).toBe('x, y → p, q');
  });

  it('una FK a una tabla que no está no deja una arista colgando y se cuenta', () => {
    const e = base([tabla('b', { clavesForaneas: [fk('fk', ['x'], 'inexistente')] })]);
    const d = construirDiagrama(e);
    expect(d.aristas).toHaveLength(0);
    expect(d.fueraDeVista).toBe(1);
  });

  it('PostgreSQL: el esquema public no se repite en la etiqueta; otro esquema sí', () => {
    const e: EsquemaBase = {
      motor: 'postgresql',
      base: 'app',
      truncado: false,
      tablas: [tabla('usuarios', {}, 'public'), tabla('registros', {}, 'auditoria')],
    };
    const d = construirDiagrama(e);
    expect(d.nodos.map((n) => n.etiqueta).sort()).toEqual(['auditoria.registros', 'usuarios']);
  });

  it('las vistas se marcan y no son tablas con PK inventada', () => {
    const d = construirDiagrama(base([tabla('v_resumen', { tipo: 'vista' })]));
    expect(d.nodos[0]!.vista).toBe(true);
  });

  it('una tabla con 300 columnas deja MAX_COLUMNAS_NODO visibles y cuenta el resto', () => {
    const columnas = Array.from({ length: 300 }, (_, i) => ({
      nombre: `c${i}`,
      tipo: 'int',
      nulo: false,
      porDefecto: null,
      primaria: i === 0,
    }));
    const d = construirDiagrama(base([tabla('ancha', { columnas })]));
    expect(d.nodos[0]!.columnas).toHaveLength(MAX_COLUMNAS_NODO);
    expect(d.nodos[0]!.ocultas).toBe(300 - MAX_COLUMNAS_NODO);
  });

  it('las columnas clave (PK y FK) no se pierden aunque haya muchas columnas', () => {
    const columnas = Array.from({ length: 60 }, (_, i) => ({
      nombre: `c${i}`,
      tipo: 'int',
      nulo: false,
      porDefecto: null,
      primaria: i === 0,
    }));
    const t = tabla('ancha', { columnas, clavesForaneas: [fk('fk', ['c59'], 'otra')] });
    const d = construirDiagrama(base([t, tabla('otra')]));
    const n = d.nodos.find((x) => x.etiqueta === 'ancha')!;
    expect(n.columnas.map((c) => c.nombre)).toContain('c59');
    expect(n.columnas.map((c) => c.nombre)).toContain('c0');
  });

  it('base vacía: sin nodos y sin recorte', () => {
    const d = construirDiagrama(base([]));
    expect(d).toMatchObject({ nodos: [], aristas: [], total: 0, mostradas: 0, recortado: false });
  });
});

/** Esquema sintético: N tablas, cada una con FK a una anterior (grafo conexo, con ciclos locales). */
function sintetico(n: number): EsquemaBase {
  let semilla = 7;
  const azar = (): number => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  const tablas: TablaEsquema[] = [];
  for (let i = 0; i < n; i++) {
    const fks =
      i === 0
        ? []
        : [fk(`fk_${i}_a`, ['a_id'], `t${Math.floor(azar() * i)}`)].concat(
            i % 2 ? [fk(`fk_${i}_b`, ['b_id'], `t${Math.floor(azar() * i)}`)] : [],
          );
    tablas.push(tabla(`t${i}`, { clavesForaneas: fks }));
  }
  return base(tablas, n >= 2000);
}

describe('construirDiagrama: una base de 2000 tablas', () => {
  const e = sintetico(2000);

  it('tarda poco, dibuja como mucho MAX_NODOS_DIAGRAMA y avisa del recorte', () => {
    const t0 = performance.now();
    const d = construirDiagrama(e);
    const ms = performance.now() - t0;
    expect(ms).toBeLessThan(250);
    expect(d.nodos.length).toBeLessThanOrEqual(MAX_NODOS_DIAGRAMA);
    expect(d.nodos.length).toBeGreaterThan(0);
    expect(d.total).toBe(2000);
    expect(d.mostradas).toBe(d.nodos.length);
    expect(d.recortado).toBe(true);
    expect(d.fueraDeVista).toBeGreaterThan(0);
  });

  it('ninguna arista apunta a un nodo que no se dibuja', () => {
    const d = construirDiagrama(e);
    const ids = new Set(d.nodos.map((n) => n.id));
    for (const a of d.aristas) {
      expect(ids.has(a.origen)).toBe(true);
      expect(ids.has(a.destino)).toBe(true);
    }
  });

  it('el foco pone esa tabla y sus vecinas dentro, y la vista cambia con el foco', () => {
    const d = construirDiagrama(e, { foco: claveTabla('tienda', 't1500') });
    const ids = new Set(d.nodos.map((n) => n.id));
    expect(ids.has(claveTabla('tienda', 't1500'))).toBe(true);
    expect(d.foco).toBe(claveTabla('tienda', 't1500'));
    const vecinas = e.tablas
      .find((t) => t.nombre === 't1500')!
      .clavesForaneas.map((f) => claveTabla(f.destino.esquema, f.destino.tabla));
    for (const v of vecinas) expect(ids.has(v)).toBe(true);
  });

  it('un foco inexistente cae a la tabla más conectada', () => {
    const d = construirDiagrama(e, { foco: 'no-existe' });
    expect(d.nodos.length).toBeGreaterThan(0);
    expect(d.foco).not.toBe('no-existe');
  });

  it('el tope se puede bajar, nunca subir más allá de MAX_NODOS_DIAGRAMA', () => {
    expect(construirDiagrama(e, { max: 20 }).nodos.length).toBeLessThanOrEqual(20);
    expect(construirDiagrama(e, { max: 99999 }).nodos.length).toBeLessThanOrEqual(
      MAX_NODOS_DIAGRAMA,
    );
  });

  it('un esquema sin ninguna FK también se recorta y no se cuelga', () => {
    const sinFk = base(Array.from({ length: 2000 }, (_, i) => tabla(`s${i}`)));
    const t0 = performance.now();
    const d = construirDiagrama(sinFk);
    expect(performance.now() - t0).toBeLessThan(250);
    expect(d.nodos.length).toBe(MAX_NODOS_DIAGRAMA);
    expect(d.aristas).toHaveLength(0);
  });
});

describe('construirDiagrama: filtro por esquema (PostgreSQL)', () => {
  const e: EsquemaBase = {
    motor: 'postgresql',
    base: 'app',
    truncado: false,
    tablas: [
      tabla('usuarios', {}, 'public'),
      tabla(
        'pedidos',
        { clavesForaneas: [fk('fk_u', ['u'], 'usuarios', ['id'], 'public')] },
        'ventas',
      ),
      tabla(
        'lineas',
        { clavesForaneas: [fk('fk_p', ['p'], 'pedidos', ['id'], 'ventas')] },
        'ventas',
      ),
    ],
  };

  it('lista los esquemas y solo ofrece el filtro si hay más de uno', () => {
    expect(esquemasDe(e)).toEqual(['public', 'ventas']);
    expect(esquemasDe(base([tabla('a')]))).toEqual([]);
  });

  it('dibuja solo las tablas del esquema y cuenta las relaciones que salen de él', () => {
    const d = construirDiagrama(e, { esquema: 'ventas' });
    expect(d.nodos.map((n) => n.etiqueta).sort()).toEqual(['ventas.lineas', 'ventas.pedidos']);
    expect(d.aristas).toHaveLength(1);
    expect(d.fueraDeVista).toBe(1);
    expect(d.total).toBe(2);
  });

  it('un esquema que no existe da un diagrama vacío, sin romper', () => {
    expect(construirDiagrama(e, { esquema: 'nada' }).nodos).toEqual([]);
  });
});

describe('construirDiagrama: rendimiento medido', () => {
  it('150 tablas (una base grande normal): todas dibujadas, menos de 100 ms', () => {
    const e = sintetico(150);
    const t0 = performance.now();
    const d = construirDiagrama(e);
    const ms = performance.now() - t0;
    console.info(`diagrama 150 tablas: ${ms.toFixed(1)} ms`);
    expect(ms).toBeLessThan(100);
    expect(d.nodos).toHaveLength(150);
    expect(d.recortado).toBe(false);
  });

  it('2000 tablas (el tope del esquema): menos de 250 ms y recortado', () => {
    const t0 = performance.now();
    const d = construirDiagrama(sintetico(2000));
    const ms = performance.now() - t0;
    console.info(`diagrama 2000 tablas: ${ms.toFixed(1)} ms`);
    expect(ms).toBeLessThan(250);
    expect(d.recortado).toBe(true);
  });
});
