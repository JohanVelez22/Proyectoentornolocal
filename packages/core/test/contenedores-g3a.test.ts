import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { Contenedores, type LineasContenedor } from '../src/contenedores/contenedores';
import type { Ejecutor, Lanzador, OpcionesLanzar } from '../src/plataforma/tipos';
import { IMAGENES_DOCKER, STATS_DOCKER, VOLUMENES_DOCKER } from './contenedores-ejemplos';

/* ───────────── Entorno falso: Docker local, ejecutor y lanzador inyectados ───────────── */

const PIPE = 'npipe:////./pipe/docker_engine';
const RUTA = path.join('/conocida', 'docker.bin');
const ID_WEB = 'a1b2c3d4e5f6'.padEnd(64, '0');
const ID_PARADO = '0f9e8d7c6b5a'.padEnd(64, '1');
const ID_PAUSADO = '9999aaaabbbb'.padEnd(64, '2');

const PS = [
  {
    ID: ID_WEB,
    Image: 'nginx',
    Names: 'tienda-web-1',
    State: 'running',
    Status: 'Up 1 hour',
    Ports: '0.0.0.0:8080->80/tcp',
    Labels:
      'com.docker.compose.project=tienda,com.docker.compose.service=web,com.docker.compose.version=2',
  },
  {
    ID: ID_PARADO,
    Image: 'redis:7',
    Names: 'cache',
    State: 'exited',
    Status: 'Exited (0) 1 minute ago',
    Labels: 'com.docker.compose.project=tienda,com.docker.compose.service=cache',
  },
  { ID: ID_PAUSADO, Image: 'alpine', Names: 'pausa', State: 'paused', Status: 'Up (Paused)' },
]
  .map((x) => JSON.stringify(x))
  .join('\n');

type Llamada = { args: string[]; timeoutMs: number | undefined; cwd: string | undefined };
type Resp = { codigo: number; stdout?: string; stderr?: string };

function montar(
  opciones: {
    responder?: (args: string[]) => Resp | undefined;
    proyectos?: { id: string; nombre: string; carpeta: string }[];
    lanzar?: Lanzador;
  } = {},
) {
  const llamadas: Llamada[] = [];
  const emitidos: LineasContenedor[] = [];
  const exec: Ejecutor = async (_cmd, args, opts) => {
    llamadas.push({ args, timeoutMs: opts?.timeoutMs, cwd: opts?.cwd });
    const a = args[0] === '-H' ? args.slice(2) : args; // sin `-H <destino>`
    const propia = opciones.responder?.(a);
    const r: Resp | undefined =
      propia ??
      (a[0] === 'context'
        ? { codigo: 0, stdout: PIPE }
        : a[0] === 'version'
          ? { codigo: 0, stdout: '27.3.1' }
          : a[0] === 'ps'
            ? { codigo: 0, stdout: PS }
            : a[0] === 'images'
              ? { codigo: 0, stdout: IMAGENES_DOCKER }
              : a[0] === 'volume'
                ? { codigo: 0, stdout: VOLUMENES_DOCKER }
                : a[0] === 'stats'
                  ? { codigo: 0, stdout: STATS_DOCKER }
                  : { codigo: 0, stdout: '' });
    return { codigo: r.codigo, stdout: r.stdout ?? '', stderr: r.stderr ?? '' };
  };
  const c = new Contenedores({
    exec,
    lanzar: opciones.lanzar ?? (async () => ({ codigo: 0 })),
    plataforma: {
      nombreEjecutable: (b) => `${b}.bin`,
      carpetasContenedores: async () => ['/conocida'],
      buscarEjecutable: async () => null,
    },
    existe: (r) => r === RUTA,
    entorno: {},
    emitir: (d) => emitidos.push(d),
    ...(opciones.proyectos ? { proyectos: async () => opciones.proyectos! } : {}),
    intervaloLineasMs: 5,
  });
  /** Llamadas después de la detección y de la lista que sirve de base. */
  const con = (primero: string) => llamadas.filter((l) => l.args[2] === primero);
  return { c, llamadas, emitidos, con };
}

const sinPrefijo = (l: Llamada): string[] => l.args.slice(2);

/* ───────────── Imágenes, volúmenes y uso ───────────── */

describe('imágenes, volúmenes y uso', () => {
  it('lista las imágenes con `images --format` y marca las que usa un contenedor', async () => {
    const { c, con } = montar();
    const l = await c.imagenes('docker');
    expect(sinPrefijo(con('images')[0]!)).toEqual(['images', '--format', '{{json .}}']);
    expect(l.map((i) => [i.referencia, i.enUso])).toEqual([
      ['nginx:latest', true],
      ['mysql:8.4', false],
      [null, false],
    ]);
  });

  it('lista los volúmenes sin poder borrarlos', async () => {
    const { c, con } = montar();
    const v = await c.volumenes('docker');
    expect(v.map((x) => x.nombre)).toEqual(['tienda_datos', 'cache']);
    expect(sinPrefijo(con('volume')[0]!)).toEqual(['volume', 'ls', '--format', '{{json .}}']);
    expect(typeof (c as unknown as Record<string, unknown>)['quitarVolumen']).toBe('undefined');
  });

  it('uso: `stats --no-stream`, con plazo, solo de los contenedores de la lista', async () => {
    const { c, con } = montar();
    const u = await c.uso('docker');
    const llamada = con('stats')[0]!;
    expect(sinPrefijo(llamada)).toEqual(['stats', '--no-stream', '--format', '{{json .}}']);
    expect(llamada.timeoutMs).toBeGreaterThan(0);
    expect(u).toHaveLength(1);
    expect(u[0]!.id).toBe(ID_WEB);
    expect(u[0]!.cpu).toBe(0.07);
  });

  it('si el motor falla al pedir el uso, no se inventa nada', async () => {
    const { c } = montar({
      responder: (a) => (a[0] === 'stats' ? { codigo: 1, stderr: 'boom' } : undefined),
    });
    expect(await c.uso('docker')).toEqual([]);
  });
});

/* ───────────── Eliminar contenedores ───────────── */

describe('eliminar un contenedor', () => {
  it('sin confirmado === true no ejecuta nada', async () => {
    const { c, con } = montar();
    for (const conf of [undefined, false, 'true', 1]) {
      await expect(c.eliminar('docker', ID_PARADO, conf as unknown as true)).rejects.toMatchObject({
        codigo: 'contenedores.sin_confirmar',
      });
    }
    expect(con('rm')).toHaveLength(0);
  });

  it('solo un contenedor detenido: uno en marcha o en pausa se rechaza', async () => {
    const { c, con } = montar();
    await expect(c.eliminar('docker', ID_WEB, true)).rejects.toMatchObject({
      codigo: 'contenedores.no_detenido',
    });
    await expect(c.eliminar('docker', ID_PAUSADO, true)).rejects.toMatchObject({
      codigo: 'contenedores.no_detenido',
    });
    expect(con('rm')).toHaveLength(0);
  });

  it('un id inválido o inexistente se rechaza antes de llamar al motor', async () => {
    const { c, con } = montar();
    await expect(c.eliminar('docker', '--force', true)).rejects.toMatchObject({
      codigo: 'contenedores.id_invalido',
    });
    await expect(c.eliminar('docker', 'no-existe', true)).rejects.toMatchObject({
      codigo: 'contenedores.no_existe',
    });
    expect(con('rm')).toHaveLength(0);
  });

  it('el detenido se borra con `rm <id>` exacto: sin -f, sin -v', async () => {
    const { c, con } = montar();
    await c.eliminar('docker', ID_PARADO, true);
    const rm = con('rm');
    expect(rm).toHaveLength(1);
    expect(sinPrefijo(rm[0]!)).toEqual(['rm', ID_PARADO]);
  });

  it('decide con el estado de AHORA, no con una lista vieja', async () => {
    let psActual = PS;
    const { c, con } = montar({
      responder: (a) => (a[0] === 'ps' ? { codigo: 0, stdout: psActual } : undefined),
    });
    await c.lista('docker'); // el contenedor aparece detenido
    psActual = PS.replace('"State":"exited"', '"State":"running"'); // y arrancó después
    await expect(c.eliminar('docker', ID_PARADO, true)).rejects.toMatchObject({
      codigo: 'contenedores.no_detenido',
    });
    expect(con('rm')).toHaveLength(0);
  });

  it('un fallo del motor se informa con su detalle', async () => {
    const { c } = montar({
      responder: (a) => (a[0] === 'rm' ? { codigo: 1, stderr: 'Error: conflicto' } : undefined),
    });
    await expect(c.eliminar('docker', ID_PARADO, true)).rejects.toMatchObject({
      codigo: 'contenedores.accion_fallo',
    });
  });
});

/* ───────────── Quitar imágenes ───────────── */

describe('quitar una imagen', () => {
  it('exige confirmado === true', async () => {
    const { c, con } = montar();
    await expect(
      c.quitarImagen('docker', 'mysql:8.4', undefined as unknown as true),
    ).rejects.toMatchObject({ codigo: 'contenedores.sin_confirmar' });
    expect(con('image')).toHaveLength(0);
  });

  it('una imagen en uso no se quita (el motor tampoco, porque nunca hay --force)', async () => {
    const { c, con } = montar();
    await expect(c.quitarImagen('docker', 'nginx:latest', true)).rejects.toMatchObject({
      codigo: 'contenedores.imagen_en_uso',
    });
    expect(con('image')).toHaveLength(0);
  });

  it('solo se quita lo que está en la lista, con una referencia o un id estrictos', async () => {
    const { c, con } = montar();
    for (const malo of ['-f', '--all', 'a b', 'x;y', '$(id)']) {
      await expect(c.quitarImagen('docker', malo, true)).rejects.toMatchObject({
        codigo: 'contenedores.argumento_invalido',
      });
    }
    await expect(c.quitarImagen('docker', 'otra:1', true)).rejects.toMatchObject({
      codigo: 'contenedores.no_existe',
    });
    expect(con('image')).toHaveLength(0);
  });

  it('quita por referencia con `image rm <ref>` exacto', async () => {
    const { c, con } = montar();
    await c.quitarImagen('docker', 'mysql:8.4', true);
    expect(sinPrefijo(con('image')[0]!)).toEqual(['image', 'rm', 'mysql:8.4']);
  });

  it('una imagen sin nombre se quita por su id', async () => {
    const { c, con } = montar();
    await c.quitarImagen('docker', 'cccccccccccc', true);
    expect(sinPrefijo(con('image')[0]!)).toEqual(['image', 'rm', 'cccccccccccc']);
  });

  it('un fallo del motor (por ejemplo, otro contenedor la usa) se informa con su detalle', async () => {
    const { c } = montar({
      responder: (a) =>
        a[0] === 'image' ? { codigo: 1, stderr: 'image is being used' } : undefined,
    });
    await expect(c.quitarImagen('docker', 'mysql:8.4', true)).rejects.toMatchObject({
      codigo: 'contenedores.accion_fallo',
    });
  });
});

/* ───────────── Compose ───────────── */

describe('compose por proyecto', () => {
  const temporales: string[] = [];
  async function proyecto(contenido: string | null = 'services:\n  web:\n    image: nginx\n') {
    const carpeta = await mkdtemp(path.join(os.tmpdir(), 'wolf-tienda-'));
    temporales.push(carpeta);
    if (contenido !== null) await writeFile(path.join(carpeta, 'compose.yaml'), contenido);
    return { id: 'p1', nombre: 'Tienda', carpeta };
  }
  afterEach(async () => {
    for (const d of temporales.splice(0)) await rm(d, { recursive: true, force: true });
  });

  const esCompose = (a: string[]): boolean => a[0] === 'compose';
  const subcomando = (a: string[]): string => a.slice(a.indexOf('-p') + 2).join(' ');

  it('lista solo los proyectos que tienen archivo de compose', async () => {
    const con = await proyecto();
    const sin = await proyecto(null);
    const { c } = montar({ proyectos: [con, sin, { id: 'p3', nombre: 'X', carpeta: 'rel/ruta' }] });
    const l = await c.proyectosCompose();
    expect(l).toHaveLength(1);
    expect(l[0]).toMatchObject({ id: 'p1', nombre: 'Tienda' });
    expect(path.isAbsolute(l[0]!.archivo)).toBe(true);
  });

  it('estado: servicios del archivo cruzados con los contenedores del proyecto', async () => {
    const p = await proyecto();
    const { c, llamadas } = montar({
      proyectos: [p],
      responder: (a) => {
        if (!esCompose(a)) return undefined;
        if (a[1] === 'version') return { codigo: 0, stdout: 'Docker Compose version v2.29.7' };
        return { codigo: 0, stdout: 'web\ncache\ndb\n' };
      },
    });
    const e = await c.estadoCompose('docker', 'p1');
    expect(e.composeDisponible).toBe(true);
    expect(e.nombre).toBe(
      p.carpeta
        .split(path.sep)
        .pop()!
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, ''),
    );
    // El proyecto de los contenedores de prueba se llama «tienda»: los servicios coinciden por nombre de proyecto.
    expect(e.servicios.map((s) => s.nombre)).toEqual(['web', 'cache', 'db']);
    const cfg = llamadas.find((l) => l.args.includes('config'))!;
    expect(sinPrefijo(cfg).slice(0, 7)).toEqual([
      'compose',
      '-f',
      path.join(await realpathDe(p.carpeta), 'compose.yaml'),
      '--project-directory',
      await realpathDe(p.carpeta),
      '-p',
      e.nombre,
    ]);
    expect(sinPrefijo(cfg).slice(7)).toEqual(['config', '--services']);
    expect(cfg.timeoutMs).toBeGreaterThan(0);
  });

  it('el estado de cada servicio sale de los contenedores del proyecto de compose', async () => {
    const p = await proyecto();
    // Carpeta llamada como el proyecto de los contenedores de prueba.
    const dir = path.join(path.dirname(p.carpeta), 'tienda');
    await rm(dir, { recursive: true, force: true });
    const { mkdir } = await import('node:fs/promises');
    await mkdir(dir);
    temporales.push(dir);
    await writeFile(path.join(dir, 'compose.yaml'), 'services: {}\n');
    const { c } = montar({
      proyectos: [{ id: 'p1', nombre: 'Tienda', carpeta: dir }],
      responder: (a) =>
        esCompose(a)
          ? { codigo: 0, stdout: a[1] === 'version' ? 'v2' : 'web\ncache\ndb\n' }
          : undefined,
    });
    const e = await c.estadoCompose('docker', 'p1');
    expect(e.nombre).toBe('tienda');
    expect(e.servicios).toEqual([
      { nombre: 'web', estado: 'corriendo', enMarcha: 1, total: 1 },
      { nombre: 'cache', estado: 'detenido', enMarcha: 0, total: 1 },
      { nombre: 'db', estado: 'sin_crear', enMarcha: 0, total: 0 },
    ]);
  });

  it('sin el complemento de compose lo dice, sin fallar', async () => {
    const p = await proyecto();
    const { c } = montar({
      proyectos: [p],
      responder: (a) => (esCompose(a) ? { codigo: 125, stderr: 'unknown command' } : undefined),
    });
    const e = await c.estadoCompose('docker', 'p1');
    expect(e.composeDisponible).toBe(false);
    expect(e.servicios).toEqual([]);
  });

  it('un archivo que compose no acepta devuelve su mensaje acotado como error', async () => {
    const p = await proyecto();
    const { c } = montar({
      proyectos: [p],
      responder: (a) =>
        esCompose(a)
          ? a[1] === 'version'
            ? { codigo: 0, stdout: 'v2' }
            : { codigo: 1, stderr: 'yaml: line 3: mapping values are not allowed' }
          : undefined,
    });
    const e = await c.estadoCompose('docker', 'p1');
    expect(e.error).toContain('mapping values');
    expect(e.servicios).toEqual([]);
  });

  it('un proyecto desconocido o sin archivo se rechaza', async () => {
    const sin = await proyecto(null);
    const { c } = montar({ proyectos: [sin] });
    await expect(c.estadoCompose('docker', 'otro')).rejects.toMatchObject({
      codigo: 'contenedores.sin_archivo_compose',
    });
    await expect(c.estadoCompose('docker', 'p1')).rejects.toMatchObject({
      codigo: 'contenedores.sin_archivo_compose',
    });
    await expect(c.estadoCompose('docker', '-x; rm')).rejects.toMatchObject({
      codigo: 'contenedores.argumento_invalido',
    });
  });

  it('levantar y bajar exigen confirmado === true y solo corren up -d y down', async () => {
    const p = await proyecto();
    const { c, llamadas } = montar({
      proyectos: [p],
      responder: (a) => (esCompose(a) ? { codigo: 0, stdout: 'v2' } : undefined),
    });
    for (const a of ['levantar', 'bajar'] as const) {
      await expect(
        c.accionCompose('docker', 'p1', a, undefined as unknown as true),
      ).rejects.toMatchObject({ codigo: 'contenedores.sin_confirmar' });
    }
    expect(llamadas.some((l) => l.args.includes('up') || l.args.includes('down'))).toBe(false);

    await c.accionCompose('docker', 'p1', 'levantar', true);
    await c.accionCompose('docker', 'p1', 'bajar', true);
    const acciones = llamadas
      .filter((l) => l.args.includes('up') || l.args.includes('down'))
      .map((l) => subcomando(sinPrefijo(l)));
    const [nombre] = [(await c.estadoCompose('docker', 'p1')).nombre];
    void nombre;
    expect(acciones).toEqual(['up -d', 'down']);
    const todos = llamadas.flatMap((l) => l.args);
    for (const prohibido of [
      '-v',
      '--volumes',
      '--rmi',
      '--force',
      '-f=',
      'run',
      'exec',
      'prune',
      '--privileged',
    ]) {
      // `-f` solo aparece como opción del archivo, seguido de la ruta absoluta.
      if (prohibido === '-f=') continue;
      expect(todos).not.toContain(prohibido);
    }
  });

  it('acción desconocida: se rechaza', async () => {
    const p = await proyecto();
    const { c } = montar({ proyectos: [p] });
    await expect(c.accionCompose('docker', 'p1', 'borrar' as never, true)).rejects.toMatchObject({
      codigo: 'contenedores.argumento_invalido',
    });
  });

  it('un fallo del motor al levantar se informa con su detalle', async () => {
    const p = await proyecto();
    const { c } = montar({
      proyectos: [p],
      responder: (a) =>
        esCompose(a)
          ? a.includes('up')
            ? { codigo: 1, stderr: 'port is already allocated' }
            : { codigo: 0, stdout: 'v2' }
          : undefined,
    });
    await expect(c.accionCompose('docker', 'p1', 'levantar', true)).rejects.toMatchObject({
      codigo: 'contenedores.accion_fallo',
    });
  });

  it('registros de compose: logs -f con tope, cancelables, emitidos con compose: true', async () => {
    const p = await proyecto();
    let opcionesLanzar: OpcionesLanzar | undefined;
    let argsLanzados: string[] = [];
    const lanzar: Lanzador = (_cmd, args, opts) => {
      argsLanzados = args;
      opcionesLanzar = opts;
      return new Promise((resolve) => {
        opts?.senal?.addEventListener('abort', () => resolve({ codigo: 0 }));
      });
    };
    const { c, emitidos } = montar({ proyectos: [p], lanzar });
    const cortar = await c.seguirLogsCompose('docker', 'p1');
    opcionesLanzar!.alLinea!('web  | \u001b[32mhola\u001b[0m', 'stdout');
    await new Promise((r) => setTimeout(r, 30));
    const argsSin = argsLanzados.slice(2);
    expect(argsSin.slice(0, 2)).toEqual(['compose', '-f']);
    expect(argsSin.slice(-5)).toEqual(['logs', '-f', '--tail', '200', '--no-color']);
    expect(emitidos[0]).toMatchObject({ compose: true, lineas: ['web  | hola'] });
    expect(c.siguiendo()).toBe(1);
    cortar();
    expect(opcionesLanzar!.senal!.aborted).toBe(true);
    expect(c.siguiendo()).toBe(0);
  });

  it('el seguimiento de compose y el de un contenedor del mismo nombre no se pisan', async () => {
    const p = await proyecto();
    const lanzar: Lanzador = (_c, _a, opts) =>
      new Promise((resolve) =>
        opts?.senal?.addEventListener('abort', () => resolve({ codigo: 0 })),
      );
    const { c } = montar({ proyectos: [p], lanzar });
    const a = await c.seguirLogsCompose('docker', 'p1');
    const b = await c.seguirLogs('docker', ID_WEB);
    expect(c.siguiendo()).toBe(2);
    a();
    b();
    expect(c.siguiendo()).toBe(0);
  });
});

async function realpathDe(r: string): Promise<string> {
  const { realpath } = await import('node:fs/promises');
  return realpath(r);
}
