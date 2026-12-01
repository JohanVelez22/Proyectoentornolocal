import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  buscarArchivoCompose,
  interpretarConfigCompose,
  nombreProyectoCompose,
  validarNombreProyectoCompose,
} from '../src/contenedores/compose';
import { interpretarPs } from '../src/contenedores/contenedores';
import {
  bytesDeTexto,
  enlacesWeb,
  esIdImagen,
  esReferenciaImagen,
  interpretarImagenes,
  interpretarUso,
  interpretarVolumenes,
  marcarUsoImagenes,
  nombreCanonicoImagen,
} from '../src/contenedores/recursos';
import {
  IMAGENES_DOCKER,
  IMAGENES_PODMAN,
  STATS_DOCKER,
  STATS_PODMAN,
  VOLUMENES_DOCKER,
  VOLUMENES_PODMAN,
} from './contenedores-ejemplos';

describe('enlacesWeb', () => {
  it('ofrece http en localhost solo para puertos web conocidos publicados en este equipo', () => {
    expect(
      enlacesWeb([
        '0.0.0.0:8080->80/tcp',
        '[::]:8080->80/tcp',
        '127.0.0.1:9443->443/tcp',
        '0.0.0.0:3307->3306/tcp',
        '192.168.1.5:8000->8000/tcp',
        '0.0.0.0:5353->80/udp',
        '0.0.0.0:8000-8002->8000-8002/tcp',
        '80/tcp',
      ]),
    ).toEqual(['http://localhost:8080', 'https://localhost:9443']);
  });

  it('un contenedor detenido no ofrece enlaces', () => {
    const [c] = interpretarPs(
      JSON.stringify({ ID: 'abc123', Names: 'w', State: 'exited', Ports: '0.0.0.0:8080->80/tcp' }),
    );
    expect(c!.enlaces).toEqual([]);
    const [d] = interpretarPs(
      JSON.stringify({ ID: 'abc123', Names: 'w', State: 'running', Ports: '0.0.0.0:8080->80/tcp' }),
    );
    expect(d!.enlaces).toEqual(['http://localhost:8080']);
  });
});

describe('interpretarImagenes', () => {
  it('Docker: una fila por repositorio y etiqueta, con tamaño en bytes', () => {
    const l = interpretarImagenes(IMAGENES_DOCKER);
    expect(l.map((i) => [i.id, i.repositorio, i.etiqueta, i.referencia, i.tamano])).toEqual([
      ['aaaaaaaaaaaa', 'nginx', 'latest', 'nginx:latest', 192_000_000],
      ['bbbbbbbbbbbb', 'mysql', '8.4', 'mysql:8.4', 1_100_000_000],
      ['cccccccccccc', '', '', null, 12_300],
    ]);
  });

  it('Podman: una fila por nombre de la imagen; sin nombre es una imagen sin etiqueta', () => {
    const l = interpretarImagenes(IMAGENES_PODMAN);
    expect(l.map((i) => [i.repositorio, i.etiqueta, i.referencia])).toEqual([
      ['docker.io/library/redis', '7', 'docker.io/library/redis:7'],
      ['docker.io/library/redis', 'latest', 'docker.io/library/redis:latest'],
      ['', '', null],
      ['localhost:5000/app/web', '1.0', 'localhost:5000/app/web:1.0'],
    ]);
    expect(l[0]!.tamano).toBe(117_000_000);
  });

  it('descarta ids que no son hexadecimales (nada que parezca una opción)', () => {
    expect(interpretarImagenes('{"ID":"--rm","Repository":"x","Tag":"y"}')).toEqual([]);
  });

  it('esIdImagen y esReferenciaImagen son estrictos', () => {
    expect(esIdImagen('a'.repeat(12))).toBe(true);
    expect(esIdImagen('--force')).toBe(false);
    expect(esIdImagen('sha256:abc')).toBe(false);
    expect(esReferenciaImagen('docker.io/library/nginx:latest')).toBe(true);
    for (const malo of ['-f', '--all', 'a b', 'a;b', '$(id)', 'a\nb', 'x/../y', '', 'a|b']) {
      expect(esReferenciaImagen(malo)).toBe(false);
    }
  });

  it('marca como en uso lo que un contenedor referencia, con o sin registro ni etiqueta', () => {
    const imgs = interpretarImagenes(IMAGENES_DOCKER);
    const marcadas = marcarUsoImagenes(imgs, ['docker.io/library/nginx', 'cccccccccccc']);
    expect(marcadas.map((i) => i.enUso)).toEqual([true, false, true]);
    expect(nombreCanonicoImagen('docker.io/library/nginx')).toBe('nginx:latest');
    expect(nombreCanonicoImagen('localhost:5000/app')).toBe('localhost:5000/app:latest');
    expect(nombreCanonicoImagen('mysql:8.4@sha256:abc')).toBe('mysql:8.4');
  });
});

describe('interpretarVolumenes', () => {
  it('lee Docker y Podman; descarta lo sin nombre o dañado', () => {
    expect(interpretarVolumenes(VOLUMENES_DOCKER)).toEqual([
      { nombre: 'tienda_datos', driver: 'local' },
      { nombre: 'cache', driver: 'local' },
    ]);
    expect(interpretarVolumenes(VOLUMENES_PODMAN)).toEqual([{ nombre: 'pgdata', driver: 'local' }]);
  });
});

describe('interpretarUso', () => {
  const completo = (id: string): string | null =>
    ({ a1b2c3d4e5f6: 'a1b2c3d4e5f6'.padEnd(64, '0'), bbbbbbbbbbbb: 'b'.repeat(64) })[id] ?? null;

  it('Docker: CPU y memoria; un contenedor que ya no está se descarta', () => {
    const u = interpretarUso(STATS_DOCKER, completo);
    expect(u).toEqual([
      {
        id: 'a1b2c3d4e5f6'.padEnd(64, '0'),
        cpu: 0.07,
        memoria: Math.round(7.5 * 1024 ** 2),
        memoriaLimite: Math.round(15.6 * 1024 ** 3),
        memoriaPct: 0.05,
      },
    ]);
  });

  it('Podman: campos en minúsculas y unidades decimales', () => {
    const [u] = interpretarUso(STATS_PODMAN, completo);
    expect(u).toMatchObject({ id: 'b'.repeat(64), cpu: 12.5, memoria: 10_500_000 });
  });

  it('valores raros dan null, no números inventados', () => {
    const [u] = interpretarUso('{"ID":"bbbbbbbbbbbb","CPUPerc":"--","MemUsage":"x"}', completo);
    expect(u).toEqual({
      id: 'b'.repeat(64),
      cpu: null,
      memoria: null,
      memoriaLimite: null,
      memoriaPct: null,
    });
    expect(bytesDeTexto('12 parsecs')).toBeNull();
    expect(bytesDeTexto('-5MB')).toBeNull();
  });
});

describe('compose: nombre y revisión del archivo', () => {
  it('el nombre del proyecto es el de la carpeta más un sufijo estable de su ruta real', () => {
    const n = nombreProyectoCompose(path.resolve('/sitios/Mi Tienda_2'));
    expect(n).toMatch(/^mitienda_2-[0-9a-f]{6}$/);
    expect(nombreProyectoCompose(path.resolve('/sitios/Mi Tienda_2'))).toBe(n);
    expect(nombreProyectoCompose(path.resolve('/sitios/Blog.App/'))).toMatch(
      /^blogapp-[0-9a-f]{6}$/,
    );
    expect(nombreProyectoCompose(path.resolve('/x/---'))).toMatch(/^proyecto-[0-9a-f]{6}$/);
    expect(validarNombreProyectoCompose(nombreProyectoCompose(path.resolve('/')))).toMatch(
      /-[0-9a-f]{6}$/,
    );
  });

  it('dos carpetas con el mismo nombre no comparten proyecto; el nombre siempre es válido', () => {
    const a = nombreProyectoCompose(path.resolve('/uno/web'));
    const b = nombreProyectoCompose(path.resolve('/dos/web'));
    expect(a).not.toBe(b);
    expect(a.startsWith('web-') && b.startsWith('web-')).toBe(true);
    const largo = nombreProyectoCompose(path.resolve('/sitios/' + 'x'.repeat(200)));
    expect(largo.length).toBeLessThanOrEqual(63);
    for (const n of [a, b, largo]) expect(validarNombreProyectoCompose(n)).toBe(n);
  });

  it('el nombre de proyecto se valida con una expresión estricta', () => {
    expect(validarNombreProyectoCompose('mi-tienda_2')).toBe('mi-tienda_2');
    for (const malo of ['', '-x', 'A', 'a b', 'a;b', 'a/b', '..', 'x'.repeat(64), 5, null]) {
      expect(() => validarNombreProyectoCompose(malo)).toThrowError(
        expect.objectContaining({ codigo: 'contenedores.argumento_invalido' }),
      );
    }
  });

  describe('avisos a partir de `config --format json`', () => {
    const carpeta = path.join(path.resolve(path.sep), 'sitios', 'tienda');
    const revisar = (servicio: Record<string, unknown>, resto: Record<string, unknown> = {}) =>
      interpretarConfigCompose(JSON.stringify({ services: { web: servicio }, ...resto }), carpeta)!
        .avisos;
    const bind = (source: string, target = '/x') => ({ type: 'bind', source, target });

    it('un archivo sencillo no avisa de nada', () => {
      expect(
        revisar({
          image: 'nginx',
          ports: [{ target: 80, published: '8080' }],
          volumes: [
            bind(path.join(carpeta, 'datos')),
            { type: 'volume', source: 'datos', target: '/d' },
            bind(carpeta),
          ],
          build: { context: path.join(carpeta, 'app'), dockerfile: 'Dockerfile' },
          env_file: [{ path: path.join(carpeta, '.env.web'), required: true }],
        }),
      ).toEqual([]);
    });

    it('avisa de privileged, cap_add, devices y security_opt', () => {
      expect(revisar({ privileged: true })).toEqual(['privilegiado']);
      expect(revisar({ privileged: false, cap_add: [] })).toEqual([]);
      expect(revisar({ cap_add: ['SYS_ADMIN'] })).toEqual(['cap_add']);
      expect(revisar({ devices: ['/dev/kvm:/dev/kvm'] })).toEqual(['dispositivos']);
      for (const o of [
        'seccomp=unconfined',
        'apparmor:unconfined',
        'apparmor=x',
        'seccomp:p.json',
      ]) {
        expect(revisar({ security_opt: [o] })).toEqual(['security_opt']);
      }
      expect(revisar({ security_opt: ['no-new-privileges:true'] })).toEqual([]);
    });

    it('avisa de compartir red, procesos, IPC o usuarios con el equipo', () => {
      expect(revisar({ network_mode: 'host' })).toEqual(['red_host']);
      expect(revisar({ pid: 'host' })).toEqual(['pid_host']);
      expect(revisar({ ipc: 'host' })).toEqual(['ipc_host']);
      expect(revisar({ userns_mode: 'host' })).toEqual(['userns_host']);
      expect(revisar({ network_mode: 'bridge', pid: 'service:x', ipc: 'shareable' })).toEqual([]);
    });

    it('avisa de los montajes del socket del motor, con cualquier ruta', () => {
      for (const s of [
        '/var/run/docker.sock',
        '/run/user/1000/podman/podman.sock',
        '//./pipe/docker_engine',
        '\\\\.\\pipe\\docker_engine',
      ]) {
        expect(revisar({ volumes: [bind(s)] })).toContain('socket');
      }
      expect(revisar({ volumes: [{ type: 'npipe', source: 'x', target: 'y' }] })).toContain(
        'socket',
      );
    });

    it('avisa de cualquier montaje bind fuera de la carpeta del proyecto', () => {
      const fuera = [
        path.parse(carpeta).root,
        path.dirname(carpeta),
        path.join(os.homedir(), '.ssh'),
        os.homedir(),
        path.join(carpeta, '..', 'otro'),
        '~/.ssh',
        '~',
        'C:\\Windows',
        '/etc',
      ];
      for (const s of fuera) {
        expect(revisar({ volumes: [bind(s)] }), s).toContain('montaje_fuera');
      }
      // Una carpeta de nombre parecido, o con puntos, no es «fuera».
      expect(revisar({ volumes: [bind(path.join(carpeta, '..datos'))] })).toEqual([]);
      expect(revisar({ volumes: [bind('./datos')] })).toEqual([]);
      // Sintaxis corta, por si el archivo llega sin normalizar.
      expect(revisar({ volumes: ['/etc:/x:ro'] })).toContain('montaje_fuera');
      expect(revisar({ volumes: ['datos:/x', './web:/w'] })).toEqual([]);
    });

    it('un volumen con nombre que en realidad enlaza una carpeta de fuera también avisa', () => {
      const v = (device: string) => ({
        datos: { driver: 'local', driver_opts: { type: 'none', o: 'bind', device } },
      });
      expect(revisar({ image: 'x' }, { volumes: v('/etc') })).toEqual(['montaje_fuera']);
      expect(revisar({ image: 'x' }, { volumes: v(path.join(carpeta, 'd')) })).toEqual([]);
    });

    it('avisa de ssh en la construcción y de contextos fuera del proyecto', () => {
      expect(revisar({ build: { context: carpeta, ssh: { default: null } } })).toEqual([
        'build_ssh',
      ]);
      expect(revisar({ build: { context: path.dirname(carpeta) } })).toEqual(['build_fuera']);
      expect(revisar({ build: { context: 'https://example.com/r.git' } })).toEqual(['build_fuera']);
      expect(
        revisar({
          build: { context: carpeta, additional_contexts: { lib: path.dirname(carpeta) } },
        }),
      ).toEqual(['build_fuera']);
      expect(
        revisar({
          build: { context: carpeta, additional_contexts: ['lib=' + path.parse(carpeta).root] },
        }),
      ).toEqual(['build_fuera']);
      expect(
        revisar({
          build: {
            context: carpeta,
            additional_contexts: { base: 'docker-image://alpine:3', otro: 'service:db' },
          },
        }),
      ).toEqual([]);
    });

    it('avisa de env_file, secrets y configs que apuntan fuera del proyecto', () => {
      const fuera = path.join(os.homedir(), '.aws', 'credentials');
      expect(revisar({ env_file: [{ path: fuera, required: false }] })).toEqual(['archivo_fuera']);
      expect(revisar({ env_file: [fuera] })).toEqual(['archivo_fuera']);
      expect(revisar({ env_file: fuera })).toEqual(['archivo_fuera']);
      expect(revisar({ image: 'x' }, { secrets: { s: { file: fuera } } })).toEqual([
        'archivo_fuera',
      ]);
      expect(revisar({ image: 'x' }, { configs: { c: { file: fuera } } })).toEqual([
        'archivo_fuera',
      ]);
      expect(
        revisar(
          { image: 'x' },
          {
            secrets: { s: { file: path.join(carpeta, 's.txt') } },
            configs: { c: { content: 'x' } },
          },
        ),
      ).toEqual([]);
    });

    it('junta los avisos de todos los servicios sin repetirlos, en un orden estable', () => {
      const salida = JSON.stringify({
        services: {
          a: { privileged: true, network_mode: 'host' },
          b: { privileged: true, cap_add: ['ALL'] },
        },
      });
      expect(interpretarConfigCompose(salida, carpeta)!.avisos).toEqual([
        'privilegiado',
        'cap_add',
        'red_host',
      ]);
    });
  });

  it('lee servicios y proveedores de `config --format json` y descarta lo raro', () => {
    const salida = JSON.stringify({
      services: {
        web: { image: 'nginx' },
        'malo name': { image: 'x' },
        'cache.1': { provider: { type: './x' } },
        db: null,
      },
    });
    expect(interpretarConfigCompose(salida, path.resolve('/p'))).toEqual({
      servicios: ['web', 'cache.1', 'db'],
      proveedores: ['cache.1'],
      avisos: [],
    });
    for (const mala of ['', 'no es json', '[]', '{}', '{"services":[]}', '{"services":3}']) {
      expect(interpretarConfigCompose(mala, path.resolve('/p'))).toBeNull();
    }
  });
});

describe('buscarArchivoCompose', () => {
  const temporales: string[] = [];
  async function carpeta(): Promise<string> {
    const d = await mkdtemp(path.join(os.tmpdir(), 'wolf-compose-'));
    temporales.push(d);
    return d;
  }
  afterEach(async () => {
    for (const d of temporales.splice(0))
      await rm(d, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  });

  it('prefiere compose.yaml y devuelve rutas absolutas ', async () => {
    const d = await carpeta();
    await writeFile(path.join(d, 'docker-compose.yml'), 'services: {}\n');
    await writeFile(path.join(d, 'compose.yaml'), 'services:\n  a:\n    privileged: true\n');
    const r = await buscarArchivoCompose(d);
    expect(r?.archivo.endsWith('compose.yaml')).toBe(true);
    expect(path.isAbsolute(r!.archivo)).toBe(true);
  });

  it('sin archivo, con carpeta relativa o con un archivo gigante no hay compose', async () => {
    const d = await carpeta();
    expect(await buscarArchivoCompose(d)).toBeNull();
    expect(await buscarArchivoCompose('relativa/carpeta')).toBeNull();
    await writeFile(path.join(d, 'compose.yaml'), 'x'.repeat(1024 * 1024 + 1));
    expect(await buscarArchivoCompose(d)).toBeNull();
  });

  it('un directorio con nombre de compose no cuenta; un enlace que sale de la carpeta tampoco', async () => {
    const d = await carpeta();
    await mkdir(path.join(d, 'compose.yaml'));
    expect(await buscarArchivoCompose(d)).toBeNull();
    const fuera = await carpeta();
    await writeFile(path.join(fuera, 'secreto.yml'), 'services: {}\n');
    const e = await carpeta();
    try {
      await symlink(path.join(fuera, 'secreto.yml'), path.join(e, 'compose.yaml'), 'file');
    } catch {
      return; // sin permiso para enlaces simbólicos en este sistema
    }
    expect(await buscarArchivoCompose(e)).toBeNull();
  });
});
