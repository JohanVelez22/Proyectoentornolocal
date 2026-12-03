import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { generador } from '../src/proyectos/generadores';
import { PLANTILLAS_CLI } from '../src/proyectos/generadores/cli';
import { archivosExpress } from '../src/proyectos/generadores/plantillas/express';
import { archivosGo } from '../src/proyectos/generadores/plantillas/go';
import { archivosNext } from '../src/proyectos/generadores/plantillas/next';
import { archivosRust, nombrePaqueteRust } from '../src/proyectos/generadores/plantillas/rust';
import {
  VERSION_EXACTA,
  VERSIONES_PLANTILLAS,
} from '../src/proyectos/generadores/plantillas/versiones';
import type { PasoReceta } from '../src/proyectos/config';
import type { ContextoPaso } from '../src/proyectos/pasos';
import type { DepsPasos } from '../src/proyectos/pasos/index';
import { pasoCopiarPlantillaInterna } from '../src/proyectos/pasos/copiarPlantillaInterna';
import type { Sitio } from '../src/tipos';
import { carpetaTemporal } from './temporales';

const IDS = ['rust', 'go', 'express', 'next'] as const;
type Id = (typeof IDS)[number];

const ARCHIVOS: Record<Id, (o: { nombre: string }) => Record<string, string>> = {
  rust: archivosRust,
  go: archivosGo,
  express: archivosExpress,
  next: archivosNext,
};

const pedido = (tipo: string, nombre = 'mi-api') =>
  ({ tipo, nombre, carpeta: 'C:/Proyectos/mi-api', base: null, opciones: {} }) as never;

/** Ejecuta el paso real «copiar-plantilla-interna» en una carpeta temporal (sin red ni procesos). */
async function generarEn(plantilla: Id, nombre = 'mi-api', carpeta?: string) {
  const dir = carpeta ?? (await carpetaTemporal('pel-plantilla-'));
  const lineas: string[] = [];
  const ctx: ContextoPaso = {
    sitio: { id: 'x', nombre, dominio: `${nombre}.test`, carpeta: dir } as unknown as Sitio,
    paso: {
      id: 'copiar-plantilla-interna',
      tipo: 'copiar-plantilla-interna',
      titulo: 't',
      args: { plantilla, nombre },
    },
    carpeta: dir,
    linea: (t) => lineas.push(t),
    marcar: () => undefined,
    marcas: [],
    senal: new AbortController().signal,
  };
  await pasoCopiarPlantillaInterna({} as DepsPasos)(ctx);
  return { dir, lineas };
}

async function listar(dir: string, base = ''): Promise<string[]> {
  const r: string[] = [];
  for (const e of await readdir(path.join(dir, base), { withFileTypes: true })) {
    const rel = base ? `${base}/${e.name}` : e.name;
    if (e.isDirectory()) r.push(...(await listar(dir, rel)));
    else r.push(rel);
  }
  return r.sort();
}

describe('plantillas de lenguajes: Rust (Axum), Go, Express y Next.js', () => {
  it('las versiones de la tabla son exactas (x.y.z, sin rangos)', () => {
    for (const [k, v] of Object.entries(VERSIONES_PLANTILLAS)) {
      expect(v, k).toMatch(VERSION_EXACTA);
    }
  });

  it('la receta solo copia archivos propios: ningún comando al generar, y termina en el sitio', () => {
    for (const id of IDS) {
      const pasos: PasoReceta[] = generador(id).pasos(pedido(id));
      expect(
        pasos.map((p) => p.tipo).filter((t) => t === 'generar-con-comando'),
        id,
      ).toEqual([]);
      expect(pasos[0]!.tipo, id).toBe('copiar-plantilla-interna');
      expect(pasos[0]!.args, id).toEqual({ plantilla: id, nombre: 'mi-api' });
      expect(pasos.at(-1)!.tipo, id).toBe('sitio-crear');
      expect(PLANTILLAS_CLI[id].comandos, id).toEqual([]);
    }
    // Express y Next.js instalan sus dependencias (fijadas) en un paso aparte y visible.
    for (const id of ['express', 'next'] as const) {
      const c = generador(id)
        .pasos(pedido(id))
        .filter((p) => p.tipo === 'comando')
        .map((p) => (p.args!['comando'] as string[]).join(' '));
      expect(c, id).toEqual(['npm install']);
    }
    expect(generador('rust').runtimes).toEqual({ rust: 'latest' });
    expect(generador('rust').tipoSitio).toBe('rust');
    expect(generador('go').runtimes).toEqual({ go: 'latest' });
  });

  it('el servidor del sitio arranca con el comando de su README', async () => {
    const arranque: Record<Id, string> = {
      rust: 'cargo run',
      go: 'go run .',
      express: 'npm start',
      next: 'npm run dev',
    };
    for (const id of IDS) {
      const ultimo = generador(id).pasos(pedido(id)).at(-1)!;
      const procesos = ultimo.args!['procesos'] as { comando: string[]; proxy: boolean }[];
      expect(procesos[0]!.comando.join(' '), id).toContain(arranque[id]);
      expect(procesos[0]!.proxy, id).toBe(true);
      const readme = ARCHIVOS[id]({ nombre: 'mi-api' })['README.md']!;
      expect(readme, id).toContain(arranque[id]);
      expect(readme, id).toContain('127.0.0.1');
    }
  });

  it('cada una escucha solo en 127.0.0.1 (nunca 0.0.0.0) y lee el puerto de PORT', () => {
    const codigo: Record<Id, string> = {
      rust: 'src/main.rs',
      go: 'main.go',
      express: 'app.js',
      next: 'package.json',
    };
    for (const id of IDS) {
      const archivos = ARCHIVOS[id]({ nombre: 'mi-api' });
      const todo = Object.values(archivos).join('\n');
      expect(todo, id).not.toContain('0.0.0.0');
      expect(todo, id).not.toMatch(/\[0, 0, 0, 0\]|"::"|'::'/);
      const c = archivos[codigo[id]]!;
      expect(c, id).toMatch(/127\.0\.0\.1|\[127, 0, 0, 1\]/);
    }
    expect(archivosRust({ nombre: 'x' })['src/main.rs']).toContain('[127, 0, 0, 1]');
    expect(archivosRust({ nombre: 'x' })['src/main.rs']).toContain('std::env::var("PORT")');
    // Sin PORT, puerto 0: el sistema elige uno libre (y se muestra en la consola).
    expect(archivosRust({ nombre: 'x' })['src/main.rs']).toContain('unwrap_or(0)');
    expect(archivosGo({ nombre: 'x' })['main.go']).toContain(
      'net.JoinHostPort("127.0.0.1", puerto)',
    );
    expect(archivosGo({ nombre: 'x' })['main.go']).toContain('puerto = "0"');
    expect(archivosExpress({ nombre: 'x' })['app.js']).toContain("app.listen(puerto, '127.0.0.1'");
    expect(archivosExpress({ nombre: 'x' })['app.js']).toContain('Number(process.env.PORT) || 0');
    const next = JSON.parse(archivosNext({ nombre: 'x' })['package.json']!) as {
      scripts: Record<string, string>;
    };
    expect(next.scripts['dev']).toBe('next dev -H 127.0.0.1');
    expect(next.scripts['start']).toBe('next start -H 127.0.0.1');
    // WolfCore Dev le pasa un puerto libre y vuelve a fijar el host.
    expect(PLANTILLAS_CLI.next.arranque.join(' ')).toContain('-p {puerto} -H 127.0.0.1');
  });

  it('Rust: Cargo.toml con axum y tokio en versión exacta (=x.y.z)', () => {
    const cargo = archivosRust({ nombre: 'mi-api' })['Cargo.toml']!;
    expect(cargo).toContain('name = "mi-api"');
    expect(cargo).toContain(`axum = "=${VERSIONES_PLANTILLAS.axum}"`);
    expect(cargo).toContain(`version = "=${VERSIONES_PLANTILLAS.tokio}"`);
    // Toda dependencia lleva `=`: ni `^`, ni `~`, ni `*`, ni una versión suelta.
    const deps = cargo.slice(cargo.indexOf('[dependencies]'));
    for (const v of deps.matchAll(/"([^"]*\d[^"]*)"/g)) expect(v[1]).toMatch(/^=\d+\.\d+\.\d+$/);
    expect(cargo).not.toMatch(/[\^~*]/);
  });

  it('Rust: un nombre que empieza por número o es reservado lleva delante «app-»', () => {
    expect(nombrePaqueteRust('2da')).toBe('app-2da');
    expect(nombrePaqueteRust('test')).toBe('app-test');
    expect(nombrePaqueteRust('fn')).toBe('app-fn');
    expect(nombrePaqueteRust('mi-api')).toBe('mi-api');
    expect(archivosRust({ nombre: '2da' })['Cargo.toml']).toContain('name = "app-2da"');
  });

  it('Go: go.mod con el módulo y una directiva go exacta, sin dependencias externas', () => {
    const mod = archivosGo({ nombre: 'mi-api' })['go.mod']!;
    expect(mod).toBe(`module mi-api\n\ngo ${VERSIONES_PLANTILLAS.go}\n`);
    expect(mod).not.toContain('require');
    expect(mod).not.toContain('toolchain');
  });

  it('Express y Next.js: package.json sin ^ ni ~ y con save-exact', () => {
    for (const id of ['express', 'next'] as const) {
      const a = ARCHIVOS[id]({ nombre: 'mi-api' });
      const pkg = JSON.parse(a['package.json']!) as {
        name: string;
        private: boolean;
        dependencies: Record<string, string>;
        devDependencies?: Record<string, string>;
      };
      expect(pkg.name, id).toBe('mi-api');
      expect(pkg.private, id).toBe(true);
      expect(pkg.devDependencies, id).toBeUndefined();
      for (const [dep, v] of Object.entries(pkg.dependencies)) {
        expect(v, `${id}:${dep}`).toMatch(VERSION_EXACTA);
      }
      expect(a['.npmrc'], id).toBe('save-exact=true\n');
    }
    expect(JSON.parse(archivosExpress({ nombre: 'x' })['package.json']!).dependencies).toEqual({
      express: VERSIONES_PLANTILLAS.express,
    });
    expect(JSON.parse(archivosNext({ nombre: 'x' })['package.json']!).dependencies).toEqual({
      next: VERSIONES_PLANTILLAS.next,
      react: VERSIONES_PLANTILLAS.react,
      'react-dom': VERSIONES_PLANTILLAS.reactDom,
    });
    // El dominio .test del proyecto puede usar el servidor de desarrollo por el proxy.
    expect(archivosNext({ nombre: 'mi-api' })['next.config.mjs']).toContain(
      "allowedDevOrigins: ['mi-api.test']",
    );
  });

  it('el paso escribe en la carpeta exactamente los archivos de la plantilla', async () => {
    const esperados: Record<Id, string[]> = {
      rust: ['.gitignore', 'Cargo.toml', 'README.md', 'src/main.rs'],
      go: ['.gitignore', 'README.md', 'go.mod', 'main.go'],
      express: ['.gitignore', '.npmrc', 'README.md', 'app.js', 'package.json'],
      next: [
        '.gitignore',
        '.npmrc',
        'README.md',
        'app/layout.js',
        'app/page.js',
        'next.config.mjs',
        'package.json',
      ],
    };
    for (const id of IDS) {
      const { dir } = await generarEn(id);
      expect(await listar(dir), id).toEqual(esperados[id]);
      const plantilla = ARCHIVOS[id]({ nombre: 'mi-api' });
      for (const [rel, contenido] of Object.entries(plantilla)) {
        expect(await readFile(path.join(dir, rel), 'utf8'), `${id}:${rel}`).toBe(contenido);
      }
    }
  });

  it('nunca pisa un archivo que ya existe (lo deja y lo avisa)', async () => {
    const dir = await carpetaTemporal('pel-plantilla-');
    await writeFile(path.join(dir, 'README.md'), 'mío\n');
    const { lineas } = await generarEn('go', 'mi-api', dir);
    expect(await readFile(path.join(dir, 'README.md'), 'utf8')).toBe('mío\n');
    expect(lineas).toContain('README.md ya existe; no se modificó.');
    expect(await readFile(path.join(dir, 'main.go'), 'utf8')).toContain('package main');
  });

  it('rechaza un nombre que no es un nombre de proyecto', async () => {
    await expect(generarEn('rust', '../x')).rejects.toThrow('nombre');
    await expect(generarEn('next', 'A b')).rejects.toThrow('nombre');
  });
});
