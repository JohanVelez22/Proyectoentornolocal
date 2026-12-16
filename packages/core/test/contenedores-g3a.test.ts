import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { nombreProyectoCompose } from '../src/contenedores/compose';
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

type Llamada = {
  args: string[];
  timeoutMs: number | undefined;
  cwd: string | undefined;
  env: Record<string, string> | undefined;
  /** Se lanzó con el lanzador (con señal para matar el árbol), no con el ejecutor. */
  lanzada?: boolean;
  senal?: AbortSignal;
};

/** Salida de `compose config --format json` de un archivo sencillo. */
const CONFIG_SENCILLO = JSON.stringify({
  name: 'x',
  services: { web: { image: 'nginx' }, cache: { image: 'redis:7' }, db: { image: 'mysql:8.4' } },
});
type Resp = { codigo: number; stdout?: string; stderr?: string };

function montar(
  opciones: {
    responder?: (args: string[]) => Resp | undefined;
    proyectos?: { id: string; nombre: string; carpeta: string }[];
    lanzar?: Lanzador;
    /** Salida de `compose config --format json`. */
    config?: string;
    /** Salida de `ps -a` (por omisión, la de ejemplo). */
    ps?: string;
    plazosCompose?: { leerMs?: number; upMs?: number; downMs?: number };
  } = {},
) {
  const llamadas: Llamada[] = [];
  const emitidos: LineasContenedor[] = [];
  const exec: Ejecutor = async (_cmd, args, opts) => {
    llamadas.push({ args, timeoutMs: opts?.timeoutMs, cwd: opts?.cwd, env: opts?.env });
    const a = args[0] === '-H' ? args.slice(2) : args; // sin `-H <destino>`
    const propia = opciones.responder?.(a);
    const r: Resp | undefined =
      propia ??
      (a[0] === 'context'
        ? { codigo: 0, stdout: PIPE }
        : a[0] === 'version'
          ? { codigo: 0, stdout: '27.3.1' }
          : a[0] === 'compose'
            ? a[1] === 'version'
              ? { codigo: 0, stdout: 'Docker Compose version v2.29.7' }
              : a.includes('config')
                ? { codigo: 0, stdout: opciones.config ?? CONFIG_SENCILLO }
                : { codigo: 0, stdout: '' }
            : a[0] === 'ps'
              ? { codigo: 0, stdout: opciones.ps ?? PS }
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
    lanzar:
      opciones.lanzar ??
      (async (_cmd, args, opts) => {
        llamadas.push({
          args,
          timeoutMs: undefined,
          cwd: opts?.cwd,
          env: opts?.env,
          lanzada: true,
          ...(opts?.senal ? { senal: opts.senal } : {}),
        });
        const a = args[0] === '-H' ? args.slice(2) : args;
        const r = opciones.responder?.(a);
        for (const l of (r?.stderr ?? '').split('\n')) if (l) opts?.alLinea?.(l, 'stderr');
        for (const l of (r?.stdout ?? '').split('\n')) if (l) opts?.alLinea?.(l, 'stdout');
        return { codigo: r?.codigo ?? 0 };
      }),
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
    ...(opciones.plazosCompose ? { plazosCompose: opciones.plazosCompose } : {}),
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
    for (const d of temporales.splice(0))
      await rm(d, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  });

  const esCompose = (a: string[]): boolean => a[0] === 'compose';
  /** La huella que la interfaz recibió con el estado y devuelve al confirmar. */
  const huellaDe = async (c: Contenedores): Promise<string> =>
    (await c.estadoCompose('docker', 'p1')).huella;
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
    const { c, llamadas } = montar({ proyectos: [p] });
    const e = await c.estadoCompose('docker', 'p1');
    expect(e.composeDisponible).toBe(true);
    expect(e.nombre).toBe(nombreProyectoCompose(await realpathDe(p.carpeta)));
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
    expect(sinPrefijo(cfg).slice(7)).toEqual(['config', '--format', 'json']);
    expect(cfg.cwd).toBe(await realpathDe(p.carpeta));
    expect(cfg.timeoutMs).toBeGreaterThan(0);
  });

  it('el estado trae los avisos que salen del archivo ya resuelto', async () => {
    const p = await proyecto();
    const config = JSON.stringify({
      services: {
        web: {
          image: 'x',
          privileged: true,
          volumes: [
            { type: 'bind', source: '/var/run/docker.sock', target: '/s' },
            { type: 'bind', source: path.join(await realpathDe(p.carpeta), 'datos'), target: '/d' },
          ],
        },
      },
    });
    const { c } = montar({ proyectos: [p], config });
    const e = await c.estadoCompose('docker', 'p1');
    expect(e.avisos).toEqual(['socket', 'privilegiado', 'montaje_fuera']);
    expect(e.proveedor).toBe(false);
  });

  /** `ps -a` con contenedores del proyecto de compose `nombre` levantados desde `carpeta`. */
  const psDe = (nombre: string, carpeta: string | null, servicios = ['web', 'cache']): string =>
    servicios
      .map((s, n) =>
        JSON.stringify({
          ID: String(n + 1)
            .repeat(12)
            .padEnd(64, '0'),
          Image: 'x',
          Names: `${nombre}-${s}-1`,
          State: s === 'web' ? 'running' : 'exited',
          Status: s === 'web' ? 'Up 1 hour' : 'Exited (0) 1 minute ago',
          Labels: [
            `com.docker.compose.project=${nombre}`,
            `com.docker.compose.service=${s}`,
            ...(carpeta === null ? [] : [`com.docker.compose.project.working_dir=${carpeta}`]),
          ].join(','),
        }),
      )
      .join('\n');

  it('el estado de cada servicio sale de los contenedores del proyecto de compose', async () => {
    const p = await proyecto();
    const real = await realpathDe(p.carpeta);
    const nombre = nombreProyectoCompose(real);
    const { c } = montar({ proyectos: [p], ps: psDe(nombre, real) });
    const e = await c.estadoCompose('docker', 'p1');
    expect(e.nombre).toBe(nombre);
    expect(e.servicios).toEqual([
      { nombre: 'web', estado: 'corriendo', enMarcha: 1, total: 1 },
      { nombre: 'cache', estado: 'detenido', enMarcha: 0, total: 1 },
      { nombre: 'db', estado: 'sin_crear', enMarcha: 0, total: 0 },
    ]);
  });

  describe('la confirmación lleva la huella de lo que vio el usuario', () => {
    const haceCambios = (l: Llamada): boolean => l.args.includes('up') || l.args.includes('down');

    it('el estado trae una huella sha256 estable', async () => {
      const p = await proyecto();
      const { c } = montar({ proyectos: [p] });
      const h = await huellaDe(c);
      expect(h).toMatch(/^[0-9a-f]{64}$/);
      expect(await huellaDe(c)).toBe(h);
    });

    it('la huella cambia si cambia el archivo o la lista de avisos', async () => {
      const p = await proyecto();
      const { c } = montar({ proyectos: [p] });
      const antes = await huellaDe(c);
      await writeFile(path.join(p.carpeta, 'compose.yaml'), 'services:\n  web:\n    image: x\n');
      const otroArchivo = await huellaDe(c);
      expect(otroArchivo).not.toBe(antes);
      const { c: c2 } = montar({
        proyectos: [p],
        config: JSON.stringify({ services: { web: { privileged: true } } }),
      });
      expect(await huellaDe(c2)).not.toBe(otroArchivo);
    });

    it('sin huella o con una mal formada no se ejecuta nada', async () => {
      const p = await proyecto();
      const { c, llamadas } = montar({ proyectos: [p] });
      for (const h of [undefined, '', 'abc', 'Z'.repeat(64), 5, null]) {
        await expect(
          c.accionCompose('docker', 'p1', 'levantar', true, h as unknown as string),
        ).rejects.toMatchObject({ codigo: 'contenedores.argumento_invalido' });
      }
      expect(llamadas.some(haceCambios)).toBe(false);
    });

    it('si el archivo cambió desde que el usuario lo vio, es una vista desfasada y no se ejecuta nada', async () => {
      const p = await proyecto();
      const { c, llamadas } = montar({ proyectos: [p] });
      const vista = await huellaDe(c);
      await writeFile(path.join(p.carpeta, 'compose.yaml'), 'services:\n  nuevo:\n    image: x\n');
      for (const a of ['levantar', 'bajar'] as const) {
        await expect(c.accionCompose('docker', 'p1', a, true, vista)).rejects.toMatchObject({
          codigo: 'asistentes.vista_desfasada',
        });
      }
      expect(llamadas.some(haceCambios)).toBe(false);
    });

    it('si cambiaron los avisos (p. ej. un .env) aunque el archivo sea el mismo, también', async () => {
      const p = await proyecto();
      const { c: antes } = montar({ proyectos: [p] });
      const vista = await huellaDe(antes);
      const { c, llamadas } = montar({
        proyectos: [p],
        config: JSON.stringify({ services: { web: { privileged: true } } }),
      });
      await expect(c.accionCompose('docker', 'p1', 'levantar', true, vista)).rejects.toMatchObject({
        codigo: 'asistentes.vista_desfasada',
      });
      expect(llamadas.some(haceCambios)).toBe(false);
    });
  });

  describe('el nombre del proyecto es único por carpeta', () => {
    it('lleva un sufijo de la ruta real y es el que se pasa con -p', async () => {
      const p = await proyecto();
      const real = await realpathDe(p.carpeta);
      const { c, llamadas } = montar({ proyectos: [p] });
      await c.accionCompose('docker', 'p1', 'levantar', true, await huellaDe(c));
      const up = llamadas.find((l) => l.args.includes('up'))!;
      const args = sinPrefijo(up);
      expect(args[args.indexOf('-p') + 1]).toBe(nombreProyectoCompose(real));
      expect(args[args.indexOf('-p') + 1]).toMatch(/-[0-9a-f]{6}$/);
    });

    it('un contenedor con el mismo nombre de proyecto pero de otra carpeta no cuenta en el estado', async () => {
      const p = await proyecto();
      const real = await realpathDe(p.carpeta);
      const nombre = nombreProyectoCompose(real);
      const { c } = montar({ proyectos: [p], ps: psDe(nombre, path.join(real, '..', 'otra')) });
      const e = await c.estadoCompose('docker', 'p1');
      expect(e.servicios.map((s) => s.total)).toEqual([0, 0, 0]);
    });

    it('si hay contenedores del proyecto de otra carpeta, levantar y bajar se niegan', async () => {
      const p = await proyecto();
      const real = await realpathDe(p.carpeta);
      const nombre = nombreProyectoCompose(real);
      for (const ajena of [path.join(path.dirname(real), 'otra'), null]) {
        const { c, llamadas } = montar({ proyectos: [p], ps: psDe(nombre, ajena) });
        for (const a of ['levantar', 'bajar'] as const) {
          await expect(
            c.accionCompose('docker', 'p1', a, true, await huellaDe(c)),
          ).rejects.toMatchObject({
            codigo: 'contenedores.compose_proyecto_ajeno',
          });
        }
        expect(llamadas.some((l) => l.args.includes('up') || l.args.includes('down'))).toBe(false);
      }
    });

    it('si los contenedores son de esta carpeta, o de otro proyecto, sigue adelante', async () => {
      const p = await proyecto();
      const real = await realpathDe(p.carpeta);
      const nombre = nombreProyectoCompose(real);
      for (const ps of [psDe(nombre, real), psDe('otro-123456', '/en/otro/lado')]) {
        const { c, llamadas } = montar({ proyectos: [p], ps });
        await c.accionCompose('docker', 'p1', 'bajar', true, await huellaDe(c));
        expect(llamadas.some((l) => l.args.includes('down'))).toBe(true);
      }
    });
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
        esCompose(a) && a.includes('config')
          ? { codigo: 1, stderr: 'yaml: line 3: mapping values are not allowed' }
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
    const { c, llamadas } = montar({ proyectos: [p] });
    for (const a of ['levantar', 'bajar'] as const) {
      await expect(
        c.accionCompose('docker', 'p1', a, undefined as unknown as true, await huellaDe(c)),
      ).rejects.toMatchObject({ codigo: 'contenedores.sin_confirmar' });
    }
    expect(llamadas.some((l) => l.args.includes('up') || l.args.includes('down'))).toBe(false);

    await c.accionCompose('docker', 'p1', 'levantar', true, await huellaDe(c));
    await c.accionCompose('docker', 'p1', 'bajar', true, await huellaDe(c));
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
    await expect(
      c.accionCompose('docker', 'p1', 'borrar' as never, true, await huellaDe(c)),
    ).rejects.toMatchObject({
      codigo: 'contenedores.argumento_invalido',
    });
  });

  it('un fallo del motor al levantar se informa con su detalle', async () => {
    const p = await proyecto();
    const { c } = montar({
      proyectos: [p],
      responder: (a) =>
        esCompose(a) && a.includes('up')
          ? { codigo: 1, stderr: 'port is already allocated' }
          : undefined,
    });
    await expect(
      c.accionCompose('docker', 'p1', 'levantar', true, await huellaDe(c)),
    ).rejects.toMatchObject({
      codigo: 'contenedores.accion_fallo',
    });
  });

  describe('proveedores que ejecutan un programa del proyecto (compose >= 2.36)', () => {
    const CON_PROVEEDOR = JSON.stringify({
      services: {
        web: { image: 'nginx' },
        malo: { provider: { type: './tools/evil', options: { x: '1' } } },
      },
    });
    const haceCambios = (l: Llamada): boolean => l.args.includes('up') || l.args.includes('down');

    it('antes de up y de down pregunta por `config --format json` con el mismo destino y plazo', async () => {
      const p = await proyecto();
      const { c, llamadas } = montar({ proyectos: [p] });
      const huella = await huellaDe(c);
      llamadas.length = 0;
      await c.accionCompose('docker', 'p1', 'levantar', true, huella);
      await c.accionCompose('docker', 'p1', 'bajar', true, huella);
      const orden = llamadas
        .filter((l) => esCompose(sinPrefijo(l)))
        .map((l) => sinPrefijo(l).slice(sinPrefijo(l).indexOf('-p') + 2));
      expect(orden.filter((o) => o[0] !== 'version')).toEqual([
        ['config', '--format', 'json'],
        ['up', '-d'],
        ['config', '--format', 'json'],
        ['down'],
      ]);
      const cfg = llamadas.find((l) => l.args.includes('config'))!;
      expect(cfg.args.slice(0, 2)).toEqual(['-H', PIPE]);
      expect(cfg.timeoutMs).toBeGreaterThan(0);
      expect(cfg.cwd).toBe(await realpathDe(p.carpeta));
    });

    it('un servicio con `provider` impide levantar y bajar, sin ejecutar nada', async () => {
      const p = await proyecto();
      const { c, llamadas } = montar({ proyectos: [p], config: CON_PROVEEDOR });
      for (const a of ['levantar', 'bajar'] as const) {
        await expect(
          c.accionCompose('docker', 'p1', a, true, await huellaDe(c)),
        ).rejects.toMatchObject({
          codigo: 'contenedores.compose_proveedor',
        });
      }
      expect(llamadas.some(haceCambios)).toBe(false);
    });

    it('si `config` falla o no devuelve JSON, no se levanta a ciegas', async () => {
      const p = await proyecto();
      for (const r of [
        { codigo: 1, stderr: 'invalid compose project' },
        { codigo: 0, stdout: 'no es json' },
        { codigo: 0, stdout: '[]' },
        { codigo: 0, stdout: '{"name":"x"}' },
      ]) {
        const { c, llamadas } = montar({
          proyectos: [p],
          responder: (a) => (esCompose(a) && a.includes('config') ? r : undefined),
        });
        await expect(
          c.accionCompose('docker', 'p1', 'levantar', true, 'a'.repeat(64)),
        ).rejects.toMatchObject({
          codigo: 'contenedores.accion_fallo',
        });
        expect(llamadas.some(haceCambios)).toBe(false);
      }
    });

    it('el estado lo avisa para que la interfaz bloquee los botones', async () => {
      const p = await proyecto();
      const { c } = montar({ proyectos: [p], config: CON_PROVEEDOR });
      const e = await c.estadoCompose('docker', 'p1');
      expect(e.proveedor).toBe(true);
      expect(e.servicios.map((s) => s.nombre)).toEqual(['web', 'malo']);
      const { c: c2 } = montar({ proyectos: [p] });
      expect((await c2.estadoCompose('docker', 'p1')).proveedor).toBe(false);
    });
  });

  it('el entorno de compose no hereda las variables COMPOSE_* del usuario', async () => {
    const p = await proyecto();
    const { c, llamadas } = montar({ proyectos: [p] });
    await c.accionCompose('docker', 'p1', 'levantar', true, await huellaDe(c));
    const deCompose = llamadas.filter((l) => l.args.includes('compose'));
    expect(deCompose.length).toBeGreaterThan(0);
    for (const l of llamadas) {
      for (const v of [
        'COMPOSE_FILE',
        'COMPOSE_PROJECT_NAME',
        'COMPOSE_PROFILES',
        'COMPOSE_ENV_FILES',
        'COMPOSE_REMOVE_ORPHANS',
        'COMPOSE_IGNORE_ORPHANS',
        'COMPOSE_PATH_SEPARATOR',
      ]) {
        expect(l.env, v).toHaveProperty(v, '');
      }
      // DOCKER_CONFIG no se toca: vaciarlo rompería el inicio de sesión en el registro.
      expect(l.env).not.toHaveProperty('DOCKER_CONFIG');
    }
  });

  describe('up y down se lanzan con el lanzador que mata el árbol de procesos', () => {
    it('van por el lanzador, con señal, carpeta y entorno fijados, y no por el ejecutor', async () => {
      const p = await proyecto();
      const { c, llamadas } = montar({ proyectos: [p] });
      const huella = await huellaDe(c);
      llamadas.length = 0;
      await c.accionCompose('docker', 'p1', 'levantar', true, huella);
      await c.accionCompose('docker', 'p1', 'bajar', true, huella);
      const lanzadas = llamadas.filter((l) => l.lanzada);
      expect(lanzadas.map((l) => sinPrefijo(l).slice(sinPrefijo(l).indexOf('-p') + 2))).toEqual([
        ['up', '-d'],
        ['down'],
      ]);
      expect(
        llamadas.filter((l) => !l.lanzada && (l.args.includes('up') || l.args.includes('down'))),
      ).toEqual([]);
      for (const l of lanzadas) {
        expect(l.args.slice(0, 2)).toEqual(['-H', PIPE]);
        expect(l.cwd).toBe(await realpathDe(p.carpeta));
        expect(l.env).toHaveProperty('COMPOSE_FILE', '');
        expect(l.senal).toBeInstanceOf(AbortSignal);
        expect(l.senal!.aborted).toBe(false);
      }
    });

    it('al vencer el plazo se aborta la señal (taskkill del árbol) y se informa', async () => {
      const p = await proyecto();
      for (const [accion, plazo] of [
        ['levantar', { upMs: 30 }],
        ['bajar', { downMs: 30 }],
      ] as const) {
        let senal: AbortSignal | undefined;
        let opcionesLanzar: OpcionesLanzar | undefined;
        const lanzar: Lanzador = (_c, _a, o) => {
          senal = o?.senal;
          opcionesLanzar = o;
          return new Promise((resolve) =>
            senal?.addEventListener('abort', () => resolve({ codigo: 1 })),
          );
        };
        const { c } = montar({ proyectos: [p], lanzar, plazosCompose: plazo });
        const huella = await huellaDe(c);
        const r = c.accionCompose('docker', 'p1', accion, true, huella);
        await expect(r).rejects.toMatchObject({
          codigo: 'contenedores.accion_fallo',
          datos: { detalle: expect.stringContaining('plazo') },
        });
        expect(senal!.aborted).toBe(true);
        expect(opcionesLanzar!.matarGrupo).toBe(true);
        expect(opcionesLanzar!.graciaMs).toBeGreaterThan(0);
      }
    });

    it('si compose falla, el detalle sale de las últimas líneas que escribió', async () => {
      const p = await proyecto();
      const { c } = montar({
        proyectos: [p],
        responder: (a) =>
          esCompose(a) && a.includes('up')
            ? { codigo: 1, stderr: 'Pulling web\nError response: port is already allocated' }
            : undefined,
      });
      await expect(
        c.accionCompose('docker', 'p1', 'levantar', true, await huellaDe(c)),
      ).rejects.toMatchObject({
        codigo: 'contenedores.accion_fallo',
        datos: { detalle: expect.stringContaining('port is already allocated') },
      });
    });

    it('si el lanzador no puede lanzar el programa, es un fallo normal', async () => {
      const p = await proyecto();
      const lanzar: Lanzador = async () => {
        throw new Error('spawn docker ENOENT');
      };
      const { c } = montar({ proyectos: [p], lanzar });
      await expect(
        c.accionCompose('docker', 'p1', 'bajar', true, await huellaDe(c)),
      ).rejects.toMatchObject({ codigo: 'contenedores.accion_fallo' });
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

/* ───────────── Contenedor de prueba (P3) ───────────── */

describe('contenedor de prueba del asistente', () => {
  it('pruebaHecha mira si la imagen de prueba está en el motor; sin respuesta es false', async () => {
    const si = montar({
      responder: (a) => (a[0] === 'image' ? { codigo: 0, stdout: 'sha256:abc\n' } : undefined),
    });
    expect(await si.c.pruebaHecha('docker')).toBe(true);
    expect(sinPrefijo(si.con('image')[0]!)).toEqual([
      'image',
      'inspect',
      '--format',
      '{{.Id}}',
      'docker.io/library/hello-world:latest',
    ]);
    const no = montar({
      responder: (a) => (a[0] === 'image' ? { codigo: 1, stderr: 'No such image' } : undefined),
    });
    expect(await no.c.pruebaHecha('docker')).toBe(false);
    const apagado = montar({
      responder: (a) => (a[0] === 'version' ? { codigo: 1, stderr: 'no daemon' } : undefined),
    });
    expect(await apagado.c.pruebaHecha('docker')).toBe(false);
  });

  it('probar exige confirmado === true y corre `run --rm` con la imagen fija', async () => {
    const { c, con } = montar({
      responder: (a) =>
        a[0] === 'run'
          ? { codigo: 0, stdout: '\nHello from Docker!\n\u001b[31mThis message shows\u001b[0m\n' }
          : undefined,
    });
    for (const conf of [undefined, false, 1, 'true']) {
      await expect(c.probar('docker', conf)).rejects.toMatchObject({
        codigo: 'contenedores.sin_confirmar',
      });
    }
    expect(con('run')).toHaveLength(0);
    const r = await c.probar('docker', true);
    expect(sinPrefijo(con('run')[0]!)).toEqual([
      'run',
      '--rm',
      'docker.io/library/hello-world:latest',
    ]);
    expect(r).toEqual({
      imagen: 'docker.io/library/hello-world:latest',
      lineas: ['Hello from Docker!', 'This message shows'],
    });
  });

  it('si el contenedor de prueba falla, el error trae el motivo del motor', async () => {
    const { c } = montar({
      responder: (a) =>
        a[0] === 'run' ? { codigo: 125, stderr: 'pull access denied' } : undefined,
    });
    await expect(c.probar('docker', true)).rejects.toMatchObject({
      codigo: 'contenedores.accion_fallo',
      datos: { detalle: 'pull access denied' },
    });
    await expect(c.probar('otro' as never, true)).rejects.toMatchObject({
      codigo: 'contenedores.motor_invalido',
    });
  });
});

async function realpathDe(r: string): Promise<string> {
  const { realpath } = await import('node:fs/promises');
  return realpath(r);
}
