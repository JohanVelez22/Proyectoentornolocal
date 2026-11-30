import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { nombreEjecutable } from '../src/plataforma/sistema';
import type { Lanzador, OpcionesLanzar } from '../src/plataforma/tipos';
import { generador, TIPOS_GENERADOR } from '../src/proyectos/generadores';
import {
  IDS_PLANTILLA_CLI,
  PLANTILLAS_CLI,
  esPlantillaCli,
} from '../src/proyectos/generadores/cli';
import { PASOS_SOLO_GENERADOR, TIPOS_PASO, type PasoReceta } from '../src/proyectos/config';
import {
  pasoGenerarConComando,
  comandoDePlantilla,
} from '../src/proyectos/pasos/generarConComando';
import type { ContextoPaso } from '../src/proyectos/pasos';
import type { DepsPasos } from '../src/proyectos/pasos/index';
import { Rutas } from '../src/rutas';
import type { Sitio } from '../src/tipos';
import { carpetaTemporal } from './temporales';

const pedido = (tipo: string, nombre = 'mi-app') =>
  ({
    tipo,
    nombre,
    carpeta: 'C:/Proyectos/mi-app',
    base: null,
    opciones: {},
  }) as never;

describe('plantillas con el comando oficial (G2e)', () => {
  it('están las 14 plantillas pedidas, repartidas en Frontend y Backend', () => {
    const f = IDS_PLANTILLA_CLI.filter((i) => PLANTILLAS_CLI[i].categoria === 'frontend');
    const b = IDS_PLANTILLA_CLI.filter((i) => PLANTILLAS_CLI[i].categoria === 'backend');
    expect(f).toEqual(['react', 'vue', 'svelte', 'angular', 'astro', 'next', 'nuxt']);
    expect(b).toEqual(['express', 'nest', 'django', 'flask', 'go', 'dotnet', 'rails']);
    for (const id of IDS_PLANTILLA_CLI) expect(TIPOS_GENERADOR).toContain(id);
  });

  it('cada una trae sus comandos oficiales (el primero no es una shell ni un .cmd)', () => {
    const oficial: Record<string, string> = {
      react: 'create vite@latest',
      vue: 'create vue@latest',
      svelte: 'sv@latest create',
      angular: '@angular/cli@latest new',
      astro: 'create astro@latest',
      next: 'create-next-app@latest',
      nuxt: 'nuxi@latest init',
      express: 'express-generator',
      nest: '@nestjs/cli@latest new',
      django: 'startproject',
      flask: 'pip install flask',
      go: 'mod init',
      dotnet: 'new web',
      rails: 'rails new',
    };
    for (const id of IDS_PLANTILLA_CLI) {
      const todos = PLANTILLAS_CLI[id].comandos.map((c) => c.join(' ')).join(' | ');
      expect(todos, id).toContain(oficial[id]!);
      for (const c of PLANTILLAS_CLI[id].comandos) {
        expect(c[0], id).not.toMatch(/^(cmd|powershell|pwsh|bash|sh)(\.exe)?$/i);
        expect(c.join(' '), id).not.toMatch(/[;&|`$]/);
      }
    }
  });

  it('el paso nuevo es solo de generador: un wolfcore.yml no puede traerlo', () => {
    expect(TIPOS_PASO).toContain('generar-con-comando');
    expect(PASOS_SOLO_GENERADOR).toContain('generar-con-comando');
  });

  it('la receta de cada plantilla termina en el sitio, con el servidor como proceso del proxy en 127.0.0.1', () => {
    for (const id of IDS_PLANTILLA_CLI) {
      const pasos: PasoReceta[] = generador(id).pasos(pedido(id));
      const ultimo = pasos[pasos.length - 1]!;
      expect(ultimo.tipo, id).toBe('sitio-crear');
      const procesos = ultimo.args!['procesos'] as { comando: string[]; proxy: boolean }[];
      expect(procesos, id).toHaveLength(1);
      expect(procesos[0]!.proxy, id).toBe(true);
      const c = procesos[0]!.comando.join(' ');
      // Nunca a todas las interfaces.
      expect(c, id).not.toContain('0.0.0.0');
      // Los pasos de generación solo llevan el id, el índice y el nombre: nunca un comando.
      for (const p of pasos.filter((x) => x.tipo === 'generar-con-comando')) {
        expect(Object.keys(p.args!).sort(), id).toEqual(['indice', 'nombre', 'plantilla']);
      }
    }
  });

  it('Python crea su venv antes, y Go, .NET y Ruby piden su runtime al sitio', () => {
    const d = generador('django')
      .pasos(pedido('django'))
      .map((p) => p.tipo);
    expect(d[0]).toBe('python-venv');
    expect(generador('go').runtimes).toEqual({ go: 'latest' });
    expect(generador('dotnet').runtimes).toEqual({ dotnet: 'latest' });
    expect(generador('rails').runtimes).toEqual({ ruby: 'latest' });
    expect(
      generador('flask')
        .pasos(pedido('flask'))
        .map((p) => p.tipo),
    ).toContain('copiar-plantilla-interna');
  });

  it('el nombre se pone como un argumento suelto; Django usa un identificador de Python y Angular no empieza por número', () => {
    expect(comandoDePlantilla(PLANTILLAS_CLI.django, 1, 'mi-app')).toEqual([
      'python',
      '-m',
      'django',
      'startproject',
      'mi_app',
      '.',
    ]);
    expect(comandoDePlantilla(PLANTILLAS_CLI.angular, 0, '2da')).toContain('app-2da');
    expect(esPlantillaCli('react')).toBe(true);
    expect(esPlantillaCli('rm -rf')).toBe(false);
    expect(esPlantillaCli('__proto__')).toBe(false);
  });
});

/* ───── El paso: ruta absoluta del runtime, carpeta vacía, sin comandos libres ───── */

interface Llamada {
  cmd: string;
  args: string[];
  opts: OpcionesLanzar;
}

async function armar(
  versiones: Record<string, string> = {
    node: '22.1.0',
    python: '3.12.10',
    go: '1.23.0',
    dotnet: '9.0.100',
    ruby: '3.4.1',
  },
) {
  const base = await carpetaTemporal('pel-gen-base-');
  const carpeta = await carpetaTemporal('pel-gen-proy-');
  const rutas = new Rutas(base);
  const llamadas: Llamada[] = [];
  const lanzar: Lanzador = async (cmd, args, opts = {}) => {
    llamadas.push({ cmd, args, opts });
    return { codigo: 0 };
  };
  const deps = {
    rutas,
    lanzar,
    entorno: { Path: 'C:\\Windows\\system32' },
    runtimes: {
      // Como en producción: Go, .NET y Ruby solo entran si el sitio los pide.
      paraProyecto: async (s: { runtimes?: Record<string, string | null> | null }) => {
        const r: Record<string, unknown> = { avisos: [] };
        for (const t of ['node', 'python']) if (versiones[t]) r[t] = versiones[t];
        for (const t of ['go', 'dotnet', 'ruby']) {
          if (s.runtimes?.[t] && versiones[t]) r[t] = versiones[t];
        }
        return r;
      },
      carpetasPath: () => [],
      rutaBin: (tipo: string, version: string) => rutas.bin(tipo as never, version),
    },
  } as unknown as DepsPasos;
  const sitio = {
    id: 'x',
    nombre: 'mi-app',
    dominio: 'mi-app.test',
    carpeta,
    tipo: 'node',
    runtimes: {},
  } as unknown as Sitio;
  const lineas: string[] = [];
  const marcas: string[] = [];
  const contexto = (args: Record<string, unknown>, marcasPrevias: string[] = []): ContextoPaso => ({
    sitio,
    paso: { id: 'generar-con-comando', tipo: 'generar-con-comando', titulo: 't', args },
    carpeta,
    linea: (t) => lineas.push(t),
    marcar: (m) => marcas.push(m),
    marcas: marcasPrevias,
    senal: new AbortController().signal,
  });
  return { deps, carpeta, rutas, llamadas, lineas, marcas, contexto };
}

describe('paso generar-con-comando (G2e)', () => {
  it('lanza el npm del Node del catálogo por su ruta absoluta, sin shell, en la carpeta y con el entorno sin preguntas', async () => {
    const a = await armar();
    await pasoGenerarConComando(a.deps)(
      a.contexto({ plantilla: 'react', indice: 0, nombre: 'mi-app' }),
    );
    expect(a.llamadas).toHaveLength(1);
    const l = a.llamadas[0]!;
    expect(path.isAbsolute(l.cmd)).toBe(true);
    expect(l.cmd).toContain(path.join('node', '22.1.0'));
    expect(l.args.join(' ')).toContain('npm-cli.js create vite@latest . -- --template react-ts');
    expect(l.opts.cwd).toBe(a.carpeta);
    expect(l.opts.env?.['CI']).toBe('true');
    expect(a.marcas).toContain('generado');
  });

  it('Go y .NET salen del catálogo aunque la carpeta no tenga ningún archivo que los pida', async () => {
    const a = await armar();
    await pasoGenerarConComando(a.deps)(a.contexto({ plantilla: 'go', indice: 0, nombre: 'api' }));
    expect(a.llamadas[0]!.cmd).toBe(
      path.join(a.rutas.bin('go', '1.23.0'), 'bin', nombreEjecutable('go')),
    );
    expect(a.llamadas[0]!.args).toEqual(['mod', 'init', 'api']);
    const b = await armar();
    await pasoGenerarConComando(b.deps)(
      b.contexto({ plantilla: 'dotnet', indice: 0, nombre: 'api' }),
    );
    expect(b.llamadas[0]!.cmd).toBe(
      path.join(b.rutas.bin('dotnet', '9.0.100'), nombreEjecutable('dotnet')),
    );
    expect(b.llamadas[0]!.opts.env?.['DOTNET_CLI_TELEMETRY_OPTOUT']).toBe('1');
  });

  it('sin el runtime instalado dice cuál instalar y no lanza nada', async () => {
    const a = await armar({ node: '22.1.0', python: '3.12.10' });
    await expect(
      pasoGenerarConComando(a.deps)(a.contexto({ plantilla: 'go', indice: 0, nombre: 'api' })),
    ).rejects.toMatchObject({ codigo: 'runtimes.falta_runtime' });
    expect(a.llamadas).toHaveLength(0);
  });

  it('nunca pisa un proyecto: con archivos en la carpeta no lanza nada (el .venv no cuenta)', async () => {
    const a = await armar();
    await writeFile(path.join(a.carpeta, 'index.html'), 'x');
    await expect(
      pasoGenerarConComando(a.deps)(
        a.contexto({ plantilla: 'react', indice: 0, nombre: 'mi-app' }),
      ),
    ).rejects.toMatchObject({ codigo: 'proyectos.carpeta_no_vacia' });
    expect(a.llamadas).toHaveLength(0);
    const b = await armar();
    await mkdir(path.join(b.carpeta, '.venv'));
    await pasoGenerarConComando(b.deps)(
      b.contexto({ plantilla: 'flask', indice: 0, nombre: 'mi-app' }),
    );
    expect(b.llamadas).toHaveLength(1);
  });

  it('rechaza una plantilla desconocida, un índice raro y un nombre que no sea un nombre', async () => {
    const a = await armar();
    const run = (args: Record<string, unknown>) => pasoGenerarConComando(a.deps)(a.contexto(args));
    await expect(run({ plantilla: 'rm', indice: 0, nombre: 'a' })).rejects.toThrow('Plantilla');
    await expect(run({ plantilla: 'react', indice: 5, nombre: 'a' })).rejects.toThrow('comando');
    await expect(run({ plantilla: 'react', indice: -1, nombre: 'a' })).rejects.toThrow();
    for (const n of ['A', '../x', 'a b', 'a;calc', '-rf', '']) {
      await expect(run({ plantilla: 'react', indice: 0, nombre: n })).rejects.toThrow('nombre');
    }
    // Un campo `comando` en los argumentos se ignora por completo.
    await run({ plantilla: 'react', indice: 0, nombre: 'ok', comando: ['calc.exe'] });
    expect(a.llamadas.every((l) => !l.cmd.includes('calc'))).toBe(true);
  });

  it('Django: permite el dominio .test en settings.py al terminar', async () => {
    const a = await armar();
    await mkdir(path.join(a.carpeta, 'mi_app'));
    await writeFile(
      path.join(a.carpeta, 'mi_app', 'settings.py'),
      'DEBUG = True\nALLOWED_HOSTS = []\n',
    );
    await mkdir(path.join(a.carpeta, '.venv'));
    await pasoGenerarConComando(a.deps)(
      a.contexto({ plantilla: 'django', indice: 1, nombre: 'mi-app' }),
    );
    const t = await readFile(path.join(a.carpeta, 'mi_app', 'settings.py'), 'utf8');
    expect(t).toContain("ALLOWED_HOSTS = ['mi-app.test', 'localhost', '127.0.0.1']");
  });
});
