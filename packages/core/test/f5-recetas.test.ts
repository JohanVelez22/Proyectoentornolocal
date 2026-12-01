import { readFileSync } from 'node:fs';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { generarVhost, type OpcionesVhost } from '../src/nginx/plantillas';
import { detectarProyecto } from '../src/proyectos/detectar';
import { resolverPrograma, type Herramientas } from '../src/proyectos/pasos/comun';
import { procesoDeArranque, recetaPorDefecto } from '../src/proyectos/recetas';
import { Runtimes } from '../src/runtimes/runtimes';
import { carpetasRustup } from '../src/runtimes/rust';
import { Rutas } from '../src/rutas';
import { SitioSchema, TIPOS_PROXY, TIPOS_SITIO } from '../src/tipos';
import { carpetaTemporal } from './temporales';

const temporales: string[] = [];
afterEach(async () => {
  for (const t of temporales.splice(0))
    await rm(t, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});
async function temp(): Promise<string> {
  const c = await carpetaTemporal('pel-f5-');
  temporales.push(c);
  return c;
}
async function proyecto(archivos: Record<string, string>): Promise<string> {
  const d = await temp();
  for (const [n, t] of Object.entries(archivos)) {
    await mkdir(path.dirname(path.join(d, n)), { recursive: true });
    await writeFile(path.join(d, n), t);
  }
  return d;
}
const detectar = (archivos: Record<string, string>) =>
  proyecto(archivos).then((d) => detectarProyecto(d, { pgvector: false }));

const MAIN_HTTP =
  'package main\nimport "net/http"\nfunc main(){ http.ListenAndServe(":8080", nil) }\n';
const NUEVOS = ['go', 'rust', 'bun', 'deno'] as const;

describe('F5: detección de servidores Go, Rust, Bun y Deno', () => {
  it('los tipos nuevos son de proxy', () => {
    for (const t of NUEVOS) {
      expect(TIPOS_SITIO).toContain(t);
      expect(TIPOS_PROXY).toContain(t);
    }
  });

  it('Go: go.mod y main.go con net/http: go run . sin {puerto} (recibe PORT y HOST)', async () => {
    const d = await detectar({ 'go.mod': 'module ejemplo\n\ngo 1.23\n', 'main.go': MAIN_HTTP });
    expect(d.tipo).toBe('go');
    expect(d.arranque).toEqual(['go', 'run', '.']);
    const receta = recetaPorDefecto(d);
    expect(receta.map((p) => p.tipo)).toEqual(['sitio-crear']);
    const proceso = (receta[0]!.args!.procesos as unknown[])[0];
    expect(proceso).toMatchObject({ id: 'go', proxy: true, autoIniciar: true, cwd: 'raiz' });
    expect(receta[0]!.args).toMatchObject({ tipo: 'go', https: true });
  });

  it('Go: framework en go.mod sin main.go en la raíz usa cmd/<nombre>', async () => {
    const d = await detectar({
      'go.mod': 'module x\nrequire github.com/gin-gonic/gin v1.10.0\n',
      'cmd/api/main.go': 'package main\nfunc main(){}\n',
    });
    expect(d.tipo).toBe('go');
    expect(d.arranque).toEqual(['go', 'run', './cmd/api']);
  });

  it('Go: un programa de línea de comandos no es un servidor', async () => {
    const d = await detectar({
      'go.mod': 'module x\n',
      'main.go': 'package main\nimport "fmt"\nfunc main(){ fmt.Println("hola") }\n',
    });
    expect(d.tipo).not.toBe('go');
  });

  it('Go: un nombre de carpeta cmd con caracteres raros no arma comando', async () => {
    const d = await detectar({
      'go.mod': 'module x\nrequire github.com/labstack/echo/v4 v4.0.0\n',
      'cmd/a b;calc/main.go': 'package main\n',
    });
    expect(d.tipo).not.toBe('go');
  });

  it('Rust: Cargo.toml con un framework web: cargo build y cargo run', async () => {
    const d = await detectar({
      'Cargo.toml': '[package]\nname = "x"\n[dependencies]\naxum = "0.8"\n',
    });
    expect(d.tipo).toBe('rust');
    expect(d.arranque).toEqual(['cargo', 'run']);
    const receta = recetaPorDefecto(d);
    expect(receta.map((p) => p.tipo)).toEqual(['comando', 'sitio-crear']);
    expect(receta[0]!.args).toEqual({ comando: ['cargo', 'build'] });
    expect((receta[1]!.args!.procesos as unknown[])[0]).toMatchObject({ id: 'cargo', proxy: true });
  });

  it('Rust: sin framework web no es un servidor', async () => {
    const d = await detectar({
      'Cargo.toml': '[package]\nname = "x"\n[dependencies]\nserde = "1"\n',
    });
    expect(d.tipo).not.toBe('rust');
  });

  it('Bun: package.json con start o dev y bun.lock; sin marca de Bun queda como Node', async () => {
    const pkg = (scripts: object) => JSON.stringify({ dependencies: { express: '^5' }, scripts });
    const b = await detectar({ 'package.json': pkg({ dev: 'bun --hot x.ts' }), 'bun.lock': '' });
    expect(b.tipo).toBe('bun');
    expect(b.arranque).toEqual(['bun', 'run', 'dev']);
    const receta = recetaPorDefecto(b);
    expect(receta[0]!.args).toEqual({ comando: ['bun', 'install'] });
    expect(receta.at(-1)!.tipo).toBe('sitio-crear');
    const bin = await detectar({ 'package.json': pkg({ start: 'x' }), 'bun.lockb': '' });
    expect(bin.arranque).toEqual(['bun', 'run', 'start']);
    const sin = await detectar({ 'package.json': pkg({ start: 'node x.js' }) });
    expect(sin.tipo).toBe('node');
    // Con index.php el proyecto es de PHP: Bun solo sirve los recursos.
    const php = await detectar({
      'package.json': pkg({ dev: 'x' }),
      'bun.lock': '',
      'index.php': '',
    });
    expect(php.tipo).not.toBe('bun');
  });

  it('Deno: deno.json o deno.jsonc con tarea start o dev', async () => {
    const d = await detectar({
      'deno.json': JSON.stringify({ tasks: { dev: 'deno run -A main.ts' } }),
    });
    expect(d.tipo).toBe('deno');
    expect(d.arranque).toEqual(['deno', 'task', 'dev']);
    const jsonc = await detectar({
      'deno.jsonc': '{ // comentario\n "tasks": { "start": "deno run main.ts" } }',
    });
    expect(jsonc.arranque).toEqual(['deno', 'task', 'start']);
    expect((await detectar({ 'deno.json': '{}' })).tipo).not.toBe('deno');
  });

  it('el nombre de una tarea nunca llega al comando si no es start ni dev', async () => {
    const d = await detectar({
      'deno.json': JSON.stringify({ tasks: { 'start; calc': 'x', 'a b': 'y' } }),
    });
    expect(d.tipo).not.toBe('deno');
    const b = await detectar({
      'package.json': JSON.stringify({ scripts: { 'start && calc': 'x' } }),
      'bun.lock': '',
    });
    expect(b.tipo).not.toBe('bun');
  });

  it('el arranque nunca trae 0.0.0.0 ni una dirección pública', async () => {
    const casos = [
      await detectar({ 'go.mod': 'module x\n', 'main.go': MAIN_HTTP }),
      await detectar({ 'Cargo.toml': '[dependencies]\nrocket = "0.5"\n' }),
      await detectar({ 'deno.json': '{"tasks":{"start":"x"}}' }),
    ];
    for (const d of casos) {
      expect((d.arranque ?? []).join(' ')).not.toMatch(/0\.0\.0\.0|--host|-b\s/);
    }
  });

  it('procesoDeArranque da el proceso con proxy y sin {puerto}', () => {
    const p = procesoDeArranque({ tipo: 'deno', arranque: ['deno', 'task', 'start'] });
    expect(p).toMatchObject({ id: 'deno', comando: ['deno', 'task', 'start'], proxy: true });
    expect(p!.comando.join(' ')).not.toContain('{puerto}');
  });
});

describe('F5: los programas se resuelven por ruta absoluta del runtime del catálogo', () => {
  const h = (versiones: Herramientas['versiones']): Herramientas => ({ env: {}, versiones });

  it('cargo, bun y deno van al runtime instalado', async () => {
    const rt = new Runtimes(new Rutas(await temp()));
    const d = { runtimes: rt };
    const cargo = await resolverPrograma(['cargo', 'run'], 'C:\\p', d, h({ rust: '1.85.0' }));
    expect(cargo.cmd).toBe(
      path.join(carpetasRustup(rt.rutaBin('rust', '1.85.0')).cargoHome, 'bin', 'cargo.exe'),
    );
    expect(path.isAbsolute(cargo.cmd)).toBe(true);
    expect(cargo.args).toEqual(['run']);
    const bun = await resolverPrograma(['bun', 'run', 'dev'], 'C:\\p', d, h({ bun: '1.2.0' }));
    expect(bun.cmd).toBe(path.join(rt.rutaBin('bun', '1.2.0'), 'bun.exe'));
    expect(bun.args).toEqual(['run', 'dev']);
    const deno = await resolverPrograma(
      ['deno', 'task', 'start'],
      'C:\\p',
      d,
      h({ deno: '2.1.0' }),
    );
    expect(deno.cmd).toBe(path.join(rt.rutaBin('deno', '2.1.0'), 'deno.exe'));
  });

  it('sin el runtime, error del catálogo (runtimes.falta_runtime)', async () => {
    const d = { runtimes: new Runtimes(new Rutas(await temp())) };
    for (const [prog, nombre] of [
      ['cargo', 'Rust'],
      ['bun', 'Bun'],
      ['deno', 'Deno'],
      ['go', 'Go'],
    ] as const) {
      await expect(resolverPrograma([prog, 'x'], 'C:\\p', d, h({}))).rejects.toMatchObject({
        codigo: 'runtimes.falta_runtime',
        datos: { nombre },
      });
    }
  });

  it('go sigue resolviéndose como antes', async () => {
    const rt = new Runtimes(new Rutas(await temp()));
    const r = await resolverPrograma(
      ['go', 'run', '.'],
      'C:\\p',
      { runtimes: rt },
      h({ go: '1.23.4' }),
    );
    expect(r.cmd).toBe(path.join(rt.rutaBin('go', '1.23.4'), 'bin', 'go.exe'));
  });
});

describe('F5: Nginx y vigilancia', () => {
  it('el proxy de los tipos nuevos va a 127.0.0.1 y a su puerto', () => {
    for (const tipo of NUEVOS) {
      const s = SitioSchema.parse({
        id: 's',
        nombre: 's',
        dominio: 's.test',
        carpeta: 'C:\\p',
        tipo,
        procesos: [
          {
            id: tipo,
            comando: [tipo, 'x'],
            autoIniciar: true,
            reiniciar: true,
            puerto: 5123,
            proxy: true,
          },
        ],
      });
      const o = {
        rutasLogs: { acceso: 'a.log', error: 'e.log' },
      } as unknown as OpcionesVhost;
      const v = generarVhost(s, o);
      expect(v, tipo).toContain('127.0.0.1:5123');
      expect(v, tipo).not.toContain('0.0.0.0');
    }
  });

  it('la vigilancia de escucha pública los incluye', () => {
    const fuente = readFileSync(
      path.join(__dirname, '..', 'src', 'proyectos', 'procesos.ts'),
      'utf8',
    );
    const linea = /const TIPOS_VIGILADOS[^;]*;/.exec(fuente)![0];
    for (const t of NUEVOS) expect(linea).toContain(`'${t}'`);
  });
});
