import { describe, expect, it } from 'vitest';
import { generador, type PedidoProyecto, type TipoGenerador } from '../src/proyectos/generadores';
import { diagnosticoComposer } from '../src/proyectos/pasos/composer';
import {
  herramientasDeReceta,
  requisitosProyecto,
  type DepsRequisitos,
} from '../src/proyectos/requisitos';

const pedido = (tipo: TipoGenerador, extra: Partial<PedidoProyecto> = {}): PedidoProyecto => ({
  tipo,
  nombre: 'demo',
  carpeta: 'C:\\Proyectos\\demo',
  php: '8.4',
  base: null,
  opciones: {},
  ...extra,
});

const de = (tipo: TipoGenerador, extra: Partial<PedidoProyecto> = {}): string[] => {
  const g = generador(tipo);
  return herramientasDeReceta(g.pasos(pedido(tipo, extra)), g.runtimes ?? {});
};

describe('herramientasDeReceta (qué hay que tener instalado para crear cada tipo)', () => {
  it.each([
    ['laravel', ['php', 'composer']],
    ['codeigniter4', ['php', 'composer']],
    ['symfony', ['php', 'composer']],
    ['wordpress', []],
    ['php', []],
    ['estatico', []],
    ['react', ['node']],
    ['nest', ['node']],
    ['node', ['node']],
    ['django', ['python']],
    ['fastapi', ['python']],
    ['go', ['go']],
    ['rust', ['rust']],
    ['dotnet', ['dotnet']],
    ['rails', ['ruby']],
  ] as const)('%s → %j', (tipo, esperado) => {
    expect(de(tipo)).toEqual(esperado);
  });

  it('Laravel con starter kit suma Node (npm ci y build)', () => {
    expect(de('laravel', { opciones: { starterKit: 'vue' } })).toEqual(['php', 'composer', 'node']);
  });

  it('un paso comando con npm pide Node; uno con un programa ajeno no pide nada', () => {
    expect(
      herramientasDeReceta([
        { id: 'a', tipo: 'comando', titulo: 'a', args: { comando: ['npm', 'install'] } },
      ]),
    ).toEqual(['node']);
    expect(
      herramientasDeReceta([
        { id: 'a', tipo: 'comando', titulo: 'a', args: { comando: ['git', 'init'] } },
      ]),
    ).toEqual([]);
  });
});

describe('diagnosticoComposer (la causa en lugar de «terminó con el código 1»)', () => {
  it.each([
    ['The openssl extension is required for SSL/TLS protection', /openssl/],
    ['The zip extension and unzip/7z commands are both missing, skipping.', /extensión zip/],
    ['laravel/framework v12.0.0 requires ext-mbstring * -> it is missing', /mbstring/],
    [
      'curl error 6 while downloading https://repo.packagist.org/packages.json: Could not resolve host',
      /Internet/,
    ],
    ['SSL certificate problem: unable to get local issuer certificate', /certificado/],
    ['Failed to clone https://github.com/x/y.git, git was not found', /Git/],
    ['PHP Fatal error:  Allowed memory size of 134217728 bytes exhausted', /memory_limit/],
  ])('%s', (linea, causa) => {
    expect(diagnosticoComposer(['> composer create-project', linea])).toMatch(causa);
  });

  it('una salida sin causa conocida no inventa nada', () => {
    expect(diagnosticoComposer(['Installing dependencies', 'Something odd'])).toBeNull();
  });
});

describe('requisitosProyecto (equipo limpio: qué está listo y qué se instalaría)', () => {
  const deps = (instalados: Record<string, string[]>, sinRed = false): DepsRequisitos => ({
    instalados: async (s) => instalados[s] ?? [],
    plan: async (servicios) =>
      servicios.map((servicio) =>
        (instalados[servicio] ?? []).length > 0
          ? {
              servicio,
              estado: 'listo',
              version: instalados[servicio]!.at(-1)!,
              rama: null,
              bytes: null,
            }
          : sinRed
            ? { servicio, estado: 'sin_version', version: null, rama: null, bytes: null }
            : { servicio, estado: 'instalar', version: '9.9.9', rama: '9.9', bytes: 10 },
      ),
  });

  it('Laravel en un equipo sin nada: Nginx, PHP y Composer por instalar, en ese orden', async () => {
    const r = await requisitosProyecto(['php', 'composer'], deps({}));
    expect(r.map((x) => [x.servicio, x.estado])).toEqual([
      ['nginx', 'instalar'],
      ['php', 'instalar'],
      ['composer', 'instalar'],
    ]);
  });

  it('con Apache ya instalado no propone Nginx; lo instalado queda listo', async () => {
    const r = await requisitosProyecto(
      ['php', 'composer'],
      deps({ apache: ['2.4'], php: ['8.4'] }),
    );
    expect(r.map((x) => [x.servicio, x.estado])).toEqual([
      ['apache', 'listo'],
      ['php', 'listo'],
      ['composer', 'instalar'],
    ]);
  });

  it('.NET o Ruby que faltan quedan «manual» (se instalan desde Servicios)', async () => {
    const r = await requisitosProyecto(['dotnet'], deps({ nginx: ['1.27'] }));
    expect(r.find((x) => x.servicio === 'dotnet')?.estado).toBe('manual');
  });

  it('sin conexión el catálogo no ofrece versión: sin_version (nunca un éxito falso)', async () => {
    const r = await requisitosProyecto(['php', 'composer'], deps({}, true));
    expect(r.every((x) => x.estado === 'sin_version')).toBe(true);
  });
});
