import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { analizarVisita } from '../src/revision/analizar';
import { causaDelRegistro } from '../src/revision/arreglos';
import { formaDe, normalizar, puedeCambiarAlgo } from '../src/revision/enlaces';
import { agrupar, contarResueltos, recorrerProyecto } from '../src/revision/motor';
import type { PasoReceta } from '../src/proyectos/config';
import { RevisionSitios, type BaseRevision } from '../src/revision/revision';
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
const OPC: OpcionesRevision = {
  maxPaginas: 30,
  externos: false,
  conSesion: false,
  capturas: false,
};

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
  let confiado = true;
  let phpSitio: string | null = null;
  let laBase: BaseRevision | null = null;
  const correr = vi.fn<(s: Sitio, p: PasoReceta[]) => Promise<{ estado: 'lista' }>>();
  const RECETA: PasoReceta[] = (
    ['composer-install', 'key-generate', 'migrar', 'storage-link', 'npm-ci', 'npm-build'] as const
  ).map((tipo) => ({
    id: tipo,
    tipo,
    titulo: tipo,
    ...(tipo === 'migrar' ? { args: { semilla: true } } : {}),
  }));
  const crear = (n: NavegadorRevision | null) => {
    const emitidos: string[] = [];
    const s = new RevisionSitios({
      rutas: {
        resultadoRevision: (id) => path.join(base, 'run', `${id}.json`),
        capturasRevision: (id) => path.join(base, 'run', id),
      },
      leerSitios: async () => [
        {
          id: 's1',
          nombre: 'Demo',
          dominio: 'demo.test',
          carpeta: base,
          confiado,
          php: phpSitio,
          puertoProxy: null,
        } as Sitio,
      ],
      urlDe: async () => `${O}/`,
      secretos: async () => ['clavesupersecreta'],
      receta: async () => RECETA,
      correr,
      base: async () => laBase,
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

  it('guarda capturas de evidencia cuando se piden y las borra a petición', async () => {
    const n = navegador({ '/': { consola: ['fallo'] } });
    const { s } = crear(n);
    const pedidas: string[] = [];
    s.fijarCaptura(async (url) => {
      pedidas.push(url);
      return true;
    });
    const r = await s.iniciar('s1', { ...OPC, capturas: true });
    expect(r.capturas.length).toBeGreaterThanOrEqual(1);
    expect(r.capturas[0]).toEqual({ titulo: '/', archivo: 'pagina-0.png' });
    expect(pedidas[0]).toBe(`${O}/`);
    // Se guardan en el resultado persistido.
    expect((await s.ultimo('s1'))?.capturas.length).toBe(r.capturas.length);
    await s.borrarCapturas('s1');
    expect((await s.ultimo('s1'))?.capturas).toEqual([]);
  });

  it('sin capturas si no se piden, aunque haya con qué', async () => {
    const n = navegador({ '/': {} });
    const { s } = crear(n);
    let llamada = false;
    s.fijarCaptura(async () => {
      llamada = true;
      return true;
    });
    const r = await s.iniciar('s1', OPC);
    expect(r.capturas).toEqual([]);
    expect(llamada).toBe(false);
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

  describe('arreglos de un clic', () => {
    const SIN_TABLA = 'SQLSTATE[42S02]: Base table or view not found: 1146 Table';
    const fallando = (texto: string): NavegadorRevision =>
      navegador({ '/': con('/x'), '/x': { codigo: 500, dom: dom({ texto }) } });
    const DESTINO = { instancia: 'postgresql', base: 'tienda' };
    beforeEach(() => {
      confiado = true;
      laBase = { destino: DESTINO, apagada: null, copiar: async () => 'C:/copia.sql' };
      correr.mockReset();
      correr.mockResolvedValue({ estado: 'lista' });
    });

    it.each([
      [SIN_TABLA, 'tablas', ['migrar']],
      // SQLite sin su archivo: las migraciones lo crean.
      ['Database file at path [C:/x/database.sqlite] does not exist.', 'tablas', ['migrar']],
      ["SQLSTATE[HY000] [1049] Unknown database 'x'", 'base', ['bd-crear', 'migrar']],
      ['No application encryption key has been specified.', 'clave_app', ['key-generate']],
      ['Vite manifest not found at: x', 'compilar', ['npm-ci', 'npm-build']],
      [
        "Uncaught Error: Failed opening required 'C:/x/vendor/autoload.php'",
        'dependencias',
        ['composer-install'],
      ],
    ])('%s → %s', async (texto, arreglo, pasos) => {
      const { s } = crear(fallando(texto));
      await s.iniciar('s1', OPC);
      expect((await s.estado('s1')).arreglos).toMatchObject([
        { arreglo, tipos: ['error_servidor'] },
      ]);
      expect(await s.arreglar('s1', [arreglo as 'tablas'], true)).toMatchObject({
        ok: true,
        hechos: [arreglo],
      });
      const dados = correr.mock.calls[0]![1];
      expect(dados.map((p) => p.tipo)).toEqual(pasos);
      expect(dados.every((p) => p.args?.['semilla'] === undefined)).toBe(true);
    });

    it('con los errores ocultos, lo que falta en la carpeta da la causa', async () => {
      await mkdir(base, { recursive: true });
      await writeFile(path.join(base, 'composer.json'), '{}');
      phpSitio = '8.4';
      const { s } = crear(fallando('Server Error'));
      await s.iniciar('s1', OPC);
      expect((await s.estado('s1')).arreglos).toMatchObject([{ arreglo: 'dependencias' }]);
      phpSitio = null;
      await rm(path.join(base, 'composer.json'));
    });

    it('lee la causa del registro de Laravel y no hace caso de errores viejos', async () => {
      const dir = path.join(base, 'storage', 'logs');
      await mkdir(dir, { recursive: true });
      const log = path.join(dir, 'laravel.log');
      const linea = (hora: string, texto: string): string =>
        `[2026-12-18 ${hora}] local.ERROR: ${texto}\n`;
      const clave = 'No application encryption key has been specified. {"exception":"x"}';
      const hace = new Date(Date.now() - 20_000);
      // Reconocida aunque después se escriba otro error que no dice nada.
      await writeFile(log, linea('10:00:00', clave) + linea('10:00:02', 'Cannot modify header'));
      expect(await causaDelRegistro(base, hace)).toBe('clave_app');
      await writeFile(log, linea('09:00:00', clave) + linea('10:00:02', 'Cannot modify header'));
      expect(await causaDelRegistro(base, hace)).toBeNull();
      await writeFile(log, linea('10:00:00', clave));
      expect(await causaDelRegistro(base, new Date(Date.now() + 60_000))).toBeNull();
      expect(await causaDelRegistro(path.join(base, 'nada'), hace)).toBeNull();
    });

    it('con lo de PHP puesto, instala lo de Node', async () => {
      await mkdir(path.join(base, 'vendor'), { recursive: true });
      await writeFile(path.join(base, 'vendor', 'autoload.php'), '');
      const { s } = crear(fallando("Error: Cannot find module 'express'"));
      await s.iniciar('s1', OPC);
      await s.arreglar('s1', ['dependencias'], true);
      expect(correr.mock.calls[0]![1].map((p) => p.tipo)).toEqual(['npm-ci']);
    });

    it('crea la base que usa el proyecto, aunque la receta no la conozca', async () => {
      const { s } = crear(fallando('FATAL: database "tienda" does not exist'));
      await s.iniciar('s1', OPC);
      expect((await s.estado('s1')).arreglos[0]!.comandos[0]).toBe('CREATE DATABASE tienda');
      await s.arreglar('s1', ['base'], true);
      expect(correr.mock.calls[0]![1][0]).toMatchObject({
        tipo: 'bd-crear',
        args: { motor: 'postgresql', base: 'tienda' },
      });
    });

    it('un fallo del código propio no tiene arreglo automático', async () => {
      const { s } = crear(fallando('Undefined variable $total'));
      await s.iniciar('s1', OPC);
      expect((await s.estado('s1')).arreglos).toEqual([]);
      expect(await s.resumen()).toMatchObject([{ sitioId: 's1', nombre: 'Demo', graves: 1 }]);
    });

    it('sin copia de la base no se cambia nada', async () => {
      laBase = {
        destino: DESTINO,
        apagada: null,
        copiar: async () => Promise.reject(new Error('apagada')),
      };
      const { s } = crear(fallando(SIN_TABLA));
      await s.iniciar('s1', OPC);
      await expect(s.arreglar('s1', ['tablas'], true)).rejects.toMatchObject({
        codigo: 'revision.sin_copia',
      });
      expect(correr).not.toHaveBeenCalled();
    });

    it('la base de otro servidor no se toca', async () => {
      laBase = null;
      const { s } = crear(fallando(SIN_TABLA));
      await s.iniciar('s1', OPC);
      expect((await s.estado('s1')).arreglos).toEqual([]);
      expect((await s.arreglar('s1', ['tablas'], true)).ok).toBe(false);
      expect(correr).not.toHaveBeenCalled();
    });

    it('enciende la base apagada', async () => {
      const encender = vi.fn(async () => undefined);
      laBase = {
        destino: DESTINO,
        apagada: { nombre: 'mysql', encender },
        copiar: async () => null,
      };
      const { s } = crear(fallando('SQLSTATE[HY000] [2002] Connection refused'));
      await s.iniciar('s1', OPC);
      expect((await s.arreglar('s1', ['encender_base'], true)).ok).toBe(true);
      expect(encender).toHaveBeenCalledOnce();
    });

    it('exige el sí, la confianza y un arreglo conocido; y dice por qué se detuvo', async () => {
      const { s } = crear(fallando(SIN_TABLA));
      await s.iniciar('s1', OPC);
      await expect(s.arreglar('s1', ['tablas'], false)).rejects.toMatchObject({
        codigo: 'revision.sin_confirmar',
      });
      await expect(s.arreglar('s1', ['borrar' as never], true)).rejects.toMatchObject({
        codigo: 'revision.opcion_invalida',
      });
      correr.mockResolvedValue({ estado: 'error', mensaje: 'no pudo' } as never);
      expect(await s.arreglar('s1', ['tablas'], true)).toEqual({
        ok: false,
        hechos: [],
        mensaje: 'no pudo',
        copia: 'C:/copia.sql',
      });
      confiado = false;
      await expect(s.arreglar('s1', ['tablas'], true)).rejects.toMatchObject({
        codigo: 'proyectos.no_confiado',
      });
    });
  });
});
