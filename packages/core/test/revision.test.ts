import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { analizarVisita } from '../src/revision/analizar';
import { formaDe, normalizar, puedeCambiarAlgo } from '../src/revision/enlaces';
import { agrupar, contarResueltos, recorrerProyecto } from '../src/revision/motor';
import { RevisionSitios } from '../src/revision/revision';
import {
  ResultadoRevisionSchema,
  type DomPagina,
  type NavegadorRevision,
  type OpcionesRevision,
  type VisitaPagina,
} from '../src/revision/tipos';
import type { Sitio } from '../src/tipos';

const O = 'http://demo.test';
const dom = (x: Partial<DomPagina> = {}): DomPagina => ({
  titulo: 'Demo',
  idioma: 'es',
  viewport: true,
  texto: 'Hola',
  largoTexto: 4,
  medios: 0,
  encabezado: 'Hola',
  enlaces: [],
  imagenesRotas: [],
  imagenesSinTexto: [],
  sinNombre: [],
  inseguros: [],
  pideClave: false,
  pesados: [],
  bytes: 1000,
  ...x,
});
const visita = (url: string, x: Partial<VisitaPagina> = {}): VisitaPagina => ({
  urlFinal: url,
  codigo: 200,
  fallo: null,
  saleFuera: false,
  ms: 100,
  certificadoInvalido: false,
  consola: [],
  recursos: [],
  enviosCortados: false,
  dom: dom(),
  desborde: null,
  ...x,
});
const OPC: OpcionesRevision = { maxPaginas: 30, externos: false, conSesion: false };

/** Un proyecto de mentira: rutas → lo que vería el navegador. */
function navegador(
  paginas: Record<string, Partial<VisitaPagina>>,
  consultas: Record<string, { codigo: number; texto?: string }> = {},
): NavegadorRevision & { visitadas: string[]; consultadas: string[] } {
  const visitadas: string[] = [];
  const consultadas: string[] = [];
  return {
    visitadas,
    consultadas,
    pedirSesion: vi.fn(async () => undefined),
    visitar: async (url) => {
      const r = url.startsWith(O) ? url.slice(O.length) : url;
      visitadas.push(r);
      return visita(url, paginas[r] ?? { codigo: 404 });
    },
    consultar: async (url) => {
      const r = url.startsWith(O) ? url.slice(O.length) : url;
      consultadas.push(r);
      const c = consultas[r];
      return { codigo: c?.codigo ?? 404, texto: c?.texto ?? '', fallo: null };
    },
    cerrar: vi.fn(async () => undefined),
  };
}
const correr = (n: NavegadorRevision, o: Partial<OpcionesRevision> = {}, senal?: AbortSignal) =>
  recorrerProyecto({
    url: `${O}/`,
    opciones: { ...OPC, ...o },
    navegador: n,
    senal: senal ?? new AbortController().signal,
    alAvance: () => undefined,
  });
const con = (...enlaces: string[]): Partial<VisitaPagina> => ({
  dom: dom({ enlaces: enlaces.map((e) => (e.startsWith('http') ? e : O + e)) }),
});

describe('enlaces de la revisión', () => {
  it('no abre nada que pueda borrar, enviar o cerrar la sesión', () => {
    for (const r of [
      '/logout',
      '/cerrar-sesion',
      '/log-out',
      '/productos/5/eliminar',
      '/productos/delete/5',
      '/admin?action=borrar&id=3',
      '/deleteUser/4',
      '/anular.php?id=1',
      '/Eliminaci%C3%B3n/../borrar',
      '/usuarios/3/activar',
    ])
      expect(puedeCambiarAlgo(O + r), r).toBe(true);
  });
  it('una palabra que solo se parece no estorba', () => {
    for (const r of ['/importante', '/contacto', '/productos/5', '/salidas', '/pagina', '/payload'])
      expect(puedeCambiarAlgo(O + r), r).toBe(false);
  });
  it('la misma página escrita de dos formas es una', () => {
    expect(normalizar('/a/#x', O)).toBe(`${O}/a`);
    expect(normalizar('#/ruta', `${O}/`)).toBe(`${O}/#/ruta`);
    for (const x of ['mailto:a@b.c', 'javascript:1', 'tel:1', 'http://u:p@demo.test/'])
      expect(normalizar(x, O)).toBeNull();
  });
  it('reconoce páginas de la misma forma', () => {
    expect(formaDe(`${O}/p/15?x=1`)).toBe(formaDe(`${O}/p/16?x=2`));
    expect(formaDe(`${O}/p/15`)).not.toBe(formaDe(`${O}/q/15`));
  });
});

describe('recorrerProyecto', () => {
  it('visita lo enlazado, dice dónde está cada enlace roto y no toca lo peligroso', async () => {
    const n = navegador({
      '/': con('/a', '/no-existe', '/logout', 'https://otro.com/x'),
      '/a': con('/', '/no-existe'),
    });
    const r = await correr(n);
    expect(n.visitadas.sort()).toEqual(['/', '/a', '/no-existe']);
    expect(r.paginas.map((p) => p.ruta)).toEqual(['/', '/a']);
    expect(r.hallazgos).toEqual([
      {
        tipo: 'enlace_roto',
        nivel: 'grave',
        total: 2,
        casos: [
          { pagina: '/', detalle: '/no-existe · 404' },
          { pagina: '/a', detalle: '/no-existe · 404' },
        ],
      },
    ]);
    expect(r.omitidos).toEqual(['/logout']);
    expect(n.consultadas.some((c) => c.includes('otro.com'))).toBe(false);
    expect(ResultadoRevisionSchema.safeParse(r).success).toBe(true);
  });

  it('con 200 productos visita unos pocos y comprueba el resto sin abrirlos', async () => {
    const ids = Array.from({ length: 200 }, (_, i) => `/p/${i + 1}`);
    const n = navegador(
      { '/': con(...ids), ...Object.fromEntries(ids.map((i) => [i, {}])) },
      Object.fromEntries(ids.map((i) => [i, { codigo: 200 }])),
    );
    const r = await correr(n);
    expect(n.visitadas.length).toBeLessThanOrEqual(5);
    expect(n.consultadas.length).toBeLessThanOrEqual(160);
    expect(r.hallazgos).toEqual([]);
  });

  it('respeta el tope de páginas y dice cuántas faltaron', async () => {
    const rutas = 'abcdefghijklmnop'.split('').map((x) => `/${x}`);
    const n = navegador(
      { '/': con(...rutas), ...Object.fromEntries(rutas.map((x) => [x, {}])) },
      Object.fromEntries(rutas.map((x) => [x, { codigo: 200 }])),
    );
    const r = await correr(n, { maxPaginas: 10 });
    expect(r.paginas).toHaveLength(10);
    expect(r.pendientes).toBe(7);
  });

  it('sin portada no hay nada que recorrer', async () => {
    const r = await correr(
      navegador({ '/': { fallo: 'ERR_CONNECTION_REFUSED', codigo: null, dom: null } }),
    );
    expect(r.estado).toBe('no_abre');
    expect(r.hallazgos[0]).toMatchObject({
      tipo: 'no_abre',
      casos: [{ pagina: '/', detalle: 'ERR_CONNECTION_REFUSED' }],
    });
  });

  it('si la portada lleva a otro sitio lo dice, y de http a https sigue en el mismo proyecto', async () => {
    const fuera = await correr(
      navegador({ '/': { saleFuera: true, urlFinal: 'https://otro.com/', dom: null } }),
    );
    expect(fuera).toMatchObject({
      estado: 'no_abre',
      hallazgos: [{ tipo: 'no_abre', casos: [{ detalle: '→ https://otro.com/' }] }],
    });
    const S = 'https://demo.test';
    const n = navegador({
      '/': { urlFinal: `${S}/`, dom: dom({ enlaces: [`${S}/a`] }) },
      [`${S}/a`]: {},
    });
    const r = await correr(n);
    expect(r.url).toBe(`${S}/`);
    expect(r.paginas.map((p) => p.ruta)).toEqual(['/', '/a']);
  });

  it('una página privada no es un enlace roto: se cuenta y se revisa la de entrada una vez', async () => {
    const login = { urlFinal: `${O}/login`, dom: dom({ pideClave: true }) };
    const n = navegador({
      '/': con('/panel', '/perfil'),
      '/panel': login,
      '/perfil': login,
      '/login': { dom: dom({ pideClave: true, titulo: '' }) },
    });
    const r = await correr(n);
    expect(r.pidenSesion).toBe(2);
    expect(r.hallazgos.map((h) => h.tipo)).toEqual(['sin_titulo']);
    expect(n.visitadas.filter((x) => x === '/login')).toHaveLength(1);
  });

  it('solo llama lenta a la que también lo es al repetir', async () => {
    let veces = 0;
    const n = navegador({});
    n.visitar = async (url) => visita(url, { ms: veces++ === 0 ? 9000 : 200 });
    expect((await correr(n)).hallazgos).toEqual([]);
    n.visitar = async (url) => visita(url, { ms: 4000 });
    expect((await correr(n)).hallazgos[0]).toMatchObject({
      tipo: 'lenta',
      casos: [{ detalle: '4.0 s' }],
    });
  });

  it('avisa de un .env a la vista sin copiar su contenido, y no de una aplicación que contesta a todo', async () => {
    const clave = 'DB_PASSWORD=supersecreta';
    const r = await correr(
      navegador(
        { '/': {} },
        {
          '/.env': { codigo: 200, texto: `APP_NAME=x\n${clave}` },
          '/.git/HEAD': { codigo: 200, texto: '<!doctype html><title>Demo</title>' },
        },
      ),
    );
    expect(r.hallazgos).toEqual([
      { tipo: 'archivo_expuesto', nivel: 'grave', total: 1, casos: [{ pagina: '/.env' }] },
    ]);
    expect(JSON.stringify(r)).not.toContain('supersecreta');
  });

  it('comprueba otros sitios solo si se pide, y un 403 de ellos no es un enlace roto', async () => {
    const p = { '/': con('https://a.com/x', 'https://b.com/y') };
    const c = { 'https://a.com/x': { codigo: 404 }, 'https://b.com/y': { codigo: 403 } };
    expect((await correr(navegador(p, c))).hallazgos).toEqual([]);
    const r = await correr(navegador(p, c), { externos: true });
    expect(r.hallazgos).toMatchObject([{ tipo: 'externo_roto', total: 1 }]);
  });

  it('se detiene al pedirlo', async () => {
    const ctl = new AbortController();
    const n = navegador({ '/': con('/a', '/b'), '/a': {}, '/b': {} });
    const visitar = n.visitar;
    n.visitar = async (u, s) => {
      if (u.endsWith('/a')) ctl.abort();
      return visitar(u, s);
    };
    const r = await correr(n, {}, ctl.signal);
    expect(r.estado).toBe('cancelada');
    expect(n.visitadas).not.toContain('/b');
    expect(n.consultadas).toEqual([]);
  });

  it('pide la sesión antes de visitar nada', async () => {
    const n = navegador({ '/': {} });
    n.pedirSesion = vi.fn(async () => {
      expect(n.visitadas).toEqual([]);
    });
    await correr(n, { conSesion: true });
    expect(n.pedirSesion).toHaveBeenCalledOnce();
  });
});

describe('analizarVisita', () => {
  const tipos = (x: Partial<VisitaPagina>): string[] =>
    analizarVisita(visita(`${O}/x`, x), '/x', O).map((h) => h.tipo);

  it('de un error 500 dice el motivo y nada más', () => {
    const r = analizarVisita(
      visita(`${O}/x`, {
        codigo: 500,
        dom: dom({
          titulo: '',
          viewport: false,
          texto: 'Illuminate\nSQLSTATE[HY000] [2002] Connection refused (Connection: mysql)\n#1 …',
        }),
      }),
      '/x',
      O,
    );
    expect(r).toEqual([
      {
        tipo: 'error_servidor',
        pagina: '/x',
        detalle: '500 · SQLSTATE[HY000] [2002] Connection refused (Connection: mysql)',
      },
    ]);
  });

  it('ve los avisos de PHP impresos en la página', () => {
    const t = 'Warning: Undefined variable $x in C:\\p\\a.php on line 12';
    expect(tipos({ dom: dom({ texto: `Hola ${t}` }) })).toEqual(['error_visible']);
    expect(tipos({ dom: dom({ texto: 'Warning: the floor is wet' }) })).toEqual([]);
  });

  it('reconoce cada problema de la página', () => {
    expect(
      tipos({
        consola: ['Uncaught TypeError: x is not a function'],
        recursos: [
          { url: `${O}/app.css`, tipo: 'stylesheet', codigo: 404, fallo: null },
          { url: `${O}/a.png`, tipo: 'image', codigo: 404, fallo: null },
        ],
        desborde: { px: 120, elementos: ['table.lista'] },
        dom: dom({
          titulo: ' ',
          idioma: '',
          viewport: false,
          largoTexto: 0,
          imagenesRotas: [`${O}/a.png`],
          imagenesSinTexto: [`${O}/b.png`],
          sinNombre: ['input#q'],
          inseguros: ['http://x.com/a.js'],
          pesados: [{ url: `${O}/g.jpg`, bytes: 3_000_000 }],
        }),
      }),
    ).toEqual([
      'pagina_vacia',
      'recurso_falta',
      'imagen_rota',
      'error_js',
      'movil_desborda',
      'movil_sin_ajuste',
      'contenido_mixto',
      'pesada',
      'sin_titulo',
      'sin_idioma',
      'imagen_sin_texto',
      'sin_nombre',
    ]);
  });

  it('no culpa a la página de lo que cortó la propia revisión ni de un favicon', () => {
    expect(
      tipos({
        enviosCortados: true,
        consola: ['Uncaught (in promise) TypeError: Failed to fetch', 'Failed to load resource: x'],
        recursos: [
          { url: `${O}/favicon.ico`, tipo: 'other', codigo: 404, fallo: null },
          { url: `${O}/api/yo`, tipo: 'xhr', codigo: 401, fallo: null },
        ],
      }),
    ).toEqual([]);
  });
});

describe('agrupar y comparar', () => {
  it('lo que falta en la plantilla común es un solo arreglo', () => {
    const r = agrupar(
      ['/', '/a', '/b'].map((pagina) => ({
        tipo: 'recurso_falta' as const,
        pagina,
        detalle: '/app.css · 404',
      })),
    );
    expect(r).toMatchObject([{ total: 1, casos: [{ pagina: '/' }] }]);
  });

  it('cuenta como arreglado solo lo que se volvió a mirar', async () => {
    const roto = { '/': con('/a', '/b'), '/a': { dom: dom({ titulo: '' }) }, '/b': {} };
    const antes = await correr(navegador(roto));
    const bien = await correr(navegador({ ...roto, '/a': {} }));
    expect(contarResueltos(antes, bien)).toBe(1);
    const sinMirar = await correr(navegador({ '/': {} }));
    expect(contarResueltos(antes, sinMirar)).toBe(0);
    expect(contarResueltos(null, bien)).toBeNull();
    expect(contarResueltos(antes, { ...bien, conSesion: true })).toBeNull();
  });
});

describe('RevisionSitios', () => {
  let base: string;
  beforeEach(() => {
    base = mkdtempSync(path.join(os.tmpdir(), 'pel-revision-'));
  });
  afterEach(() => rmSync(base, { recursive: true, force: true }));
  const crear = (n: NavegadorRevision | null) => {
    const emitidos: string[] = [];
    const s = new RevisionSitios({
      rutas: { resultadoRevision: (id) => path.join(base, 'run', `${id}.json`) },
      leerSitios: async () => [{ id: 's1', dominio: 'demo.test' } as Sitio],
      urlDe: async () => `${O}/`,
      secretos: async () => ['clavesupersecreta'],
      emitir: (e) => emitidos.push(e.tipo),
    });
    if (n) s.fijarNavegador(() => n);
    return { s, emitidos };
  };

  it('guarda el resultado sin los secretos del proyecto y cierra el navegador', async () => {
    const n = navegador({ '/': { consola: ['fallo con clavesupersecreta'] } });
    const { s, emitidos } = crear(n);
    await s.iniciar('s1', OPC);
    const { ultimo, enCurso } = await s.estado('s1');
    expect(enCurso).toBeNull();
    expect(ultimo?.hallazgos[0]?.casos[0]?.detalle).toBe('fallo con ••••');
    expect(n.cerrar).toHaveBeenCalledOnce();
    expect(emitidos.at(-1)).toBe('fin');
  });

  it('va una a la vez; detenerla no borra la última completa', async () => {
    const n = navegador({ '/': {} });
    const { s } = crear(n);
    const primera = await s.iniciar('s1', OPC);
    let soltar!: () => void;
    n.visitar = (url) => new Promise((r) => (soltar = () => r(visita(url))));
    const otra = s.iniciar('s1', OPC);
    await vi.waitFor(() => expect(soltar).toBeTypeOf('function'));
    await expect(s.iniciar('s1', OPC)).rejects.toMatchObject({ codigo: 'revision.en_curso' });
    expect(s.cancelar('otro')).toBe(false);
    expect(s.cancelar('s1')).toBe(true);
    soltar();
    expect((await otra).estado).toBe('cancelada');
    expect((await s.ultimo('s1'))?.inicio).toBe(primera.inicio);
  });

  it('rechaza opciones, proyectos y momentos que no valen', async () => {
    const { s } = crear(null);
    await expect(s.iniciar('s1', { ...OPC, maxPaginas: 5000 })).rejects.toMatchObject({
      codigo: 'revision.opcion_invalida',
    });
    await expect(s.iniciar('nada', OPC)).rejects.toMatchObject({ codigo: 'proyectos.no_existe' });
    await expect(s.iniciar('s1', OPC)).rejects.toMatchObject({ codigo: 'revision.no_disponible' });
  });
});
