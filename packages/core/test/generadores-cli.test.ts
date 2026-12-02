import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { nombreEjecutable } from '../src/plataforma/sistema';
import { pythonVenv } from '../src/proyectos/pasos/comun';
import type { Lanzador, OpcionesLanzar } from '../src/plataforma/tipos';
import { generador, TIPOS_GENERADOR } from '../src/proyectos/generadores';
import {
  IDS_PLANTILLA_CLI,
  PLANTILLAS_CLI,
  esPlantillaCli,
  type DefPlantillaCli,
} from '../src/proyectos/generadores/cli';
import { archivosGo } from '../src/proyectos/generadores/plantillas/go';
import { archivosNode } from '../src/proyectos/generadores/plantillas/node';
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
    // `node` (asistente de primeros pasos) es un servidor mínimo propio, sin comandos.
    expect(b).toEqual(['express', 'nest', 'django', 'flask', 'go', 'dotnet', 'rails', 'node']);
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
      node: '',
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

/** Un .venv de verdad (con su python) en la carpeta, como lo deja el paso «Crear el entorno virtual». */
async function crearVenv(carpeta: string): Promise<void> {
  await mkdir(path.dirname(pythonVenv(carpeta)), { recursive: true });
  await writeFile(pythonVenv(carpeta), '');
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
    await crearVenv(b.carpeta);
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
    await crearVenv(a.carpeta);
    await pasoGenerarConComando(a.deps)(
      a.contexto({ plantilla: 'django', indice: 1, nombre: 'mi-app' }),
    );
    const t = await readFile(path.join(a.carpeta, 'mi_app', 'settings.py'), 'utf8');
    expect(t).toContain("ALLOWED_HOSTS = ['mi-app.test', 'localhost', '127.0.0.1']");
  });

  it('Django y Flask sin .venv fallan con un error de catálogo en vez de usar el Python del runtime', async () => {
    for (const plantilla of ['django', 'flask']) {
      const a = await armar();
      await expect(
        pasoGenerarConComando(a.deps)(a.contexto({ plantilla, indice: 0, nombre: 'mi-app' })),
      ).rejects.toMatchObject({ codigo: 'proyectos.sin_venv' });
      expect(a.llamadas, plantilla).toHaveLength(0);
    }
  });

  it('Rails instala sus gemas en vendor/gems del proyecto (GEM_HOME, GEM_PATH y PATH) y no en el Ruby compartido', async () => {
    const gemas = (carpeta: string) => path.join(carpeta, 'vendor', 'gems');
    for (const indice of [0, 1, 2]) {
      const a = await armar();
      await pasoGenerarConComando(a.deps)(
        a.contexto({ plantilla: 'rails', indice, nombre: 'mi-app' }),
      );
      const env = a.llamadas[0]!.opts.env!;
      expect(env['GEM_HOME'], String(indice)).toBe(gemas(a.carpeta));
      expect(env['GEM_PATH'], String(indice)).toBe(gemas(a.carpeta));
      const clave = Object.keys(env).find((k) => k.toLowerCase() === 'path')!;
      expect(env[clave]!.startsWith(path.join(gemas(a.carpeta), 'bin') + ';')).toBe(true);
      // Las gemas del proyecto siguen en vendor/bundle.
      expect(env['BUNDLE_PATH']).toBe(path.join(a.carpeta, 'vendor', 'bundle'));
    }
    // Las demás plantillas no tocan las gemas.
    const b = await armar();
    await pasoGenerarConComando(b.deps)(b.contexto({ plantilla: 'go', indice: 0, nombre: 'api' }));
    expect(b.llamadas[0]!.opts.env?.['GEM_HOME']).toBeUndefined();
  });

  it('Express y Nest quedan escuchando solo en 127.0.0.1 tras generar', async () => {
    const a = await armar();
    await mkdir(path.join(a.carpeta, 'bin'));
    await writeFile(path.join(a.carpeta, 'bin', 'www'), 'var port = 3000;\nserver.listen(port);\n');
    await pasoGenerarConComando(a.deps)(
      a.contexto({ plantilla: 'express', indice: 0, nombre: 'mi-app' }, ['generado']),
    );
    expect(await readFile(path.join(a.carpeta, 'bin', 'www'), 'utf8')).toContain(
      "server.listen(port, '127.0.0.1');",
    );
    const b = await armar();
    await mkdir(path.join(b.carpeta, 'src'));
    await writeFile(
      path.join(b.carpeta, 'src', 'main.ts'),
      'async function bootstrap() {\n  await app.listen(process.env.PORT ?? 3000);\n}\n',
    );
    await pasoGenerarConComando(b.deps)(
      b.contexto({ plantilla: 'nest', indice: 0, nombre: 'mi-app' }, ['generado']),
    );
    expect(await readFile(path.join(b.carpeta, 'src', 'main.ts'), 'utf8')).toContain(
      "app.listen(process.env.PORT ?? 3000, '127.0.0.1')",
    );
  });

  it('si el texto a parchear no está, avisa en el log y no falla', async () => {
    const a = await armar();
    await mkdir(path.join(a.carpeta, 'bin'));
    await writeFile(path.join(a.carpeta, 'bin', 'www'), 'otro\n');
    await pasoGenerarConComando(a.deps)(
      a.contexto({ plantilla: 'express', indice: 0, nombre: 'mi-app' }, ['generado']),
    );
    expect(a.lineas.some((l) => l.includes('bin/www') && l.startsWith('Aviso'))).toBe(true);
    const b = await armar();
    await pasoGenerarConComando(b.deps)(
      b.contexto({ plantilla: 'nest', indice: 0, nombre: 'mi-app' }, ['generado']),
    );
    expect(b.lineas.some((l) => l.includes('src/main.ts') && l.startsWith('Aviso'))).toBe(true);
  });
});

describe('ninguna plantilla escucha fuera del equipo (G2)', () => {
  it('cada plantilla fija 127.0.0.1: en el arranque, en un parche o en su archivo propio', async () => {
    const parchesDeHost = ['django-hosts', 'express-host', 'nest-host'];
    for (const id of IDS_PLANTILLA_CLI) {
      const def: DefPlantillaCli = PLANTILLAS_CLI[id];
      const enArranque = def.arranque.some((a) => a.includes('127.0.0.1'));
      const enParche = def.parche !== undefined && parchesDeHost.includes(def.parche);
      const enPropio =
        (def.interna === 'go' &&
          Object.values(archivosGo({ nombre: 'x' })).some((c) => c.includes('127.0.0.1:'))) ||
        (def.interna === 'node' &&
          Object.values(archivosNode({ nombre: 'x' })).some((c) => c.includes("'127.0.0.1'")));
      // Django: el arranque ya lleva 127.0.0.1; su parche solo permite el dominio.
      expect(enArranque || enParche || enPropio, id).toBe(true);
      expect(def.arranque.join(' '), id).not.toContain('0.0.0.0');
    }
  });
});
