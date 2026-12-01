import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  analizarCompose,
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
  it('el nombre del proyecto es el de la carpeta, como lo calcula compose', () => {
    expect(nombreProyectoCompose('C:\\Sitios\\Mi Tienda_2')).toBe('mitienda_2');
    expect(nombreProyectoCompose('/home/u/proyectos/Blog.App/')).toBe('blogapp');
    expect(nombreProyectoCompose('/x/---')).toBe('proyecto');
    expect(nombreProyectoCompose('/')).toBe('proyecto');
  });

  it('el nombre de proyecto se valida con una expresión estricta', () => {
    expect(validarNombreProyectoCompose('mi-tienda_2')).toBe('mi-tienda_2');
    for (const malo of ['', '-x', 'A', 'a b', 'a;b', 'a/b', '..', 'x'.repeat(64), 5, null]) {
      expect(() => validarNombreProyectoCompose(malo)).toThrowError(
        expect.objectContaining({ codigo: 'contenedores.argumento_invalido' }),
      );
    }
  });

  it('avisa del socket, de privileged y de la red o los procesos del anfitrión', () => {
    const texto = [
      'services:',
      '  web:',
      '    image: nginx',
      '    # privileged: true',
      '    volumes:',
      '      - /var/run/docker.sock:/var/run/docker.sock',
      '    privileged: true',
      '    network_mode: "host"',
      '    pid: host',
    ].join('\n');
    expect(analizarCompose(texto).sort()).toEqual(
      ['pid_host', 'privilegiado', 'red_host', 'socket'].sort(),
    );
    expect(analizarCompose('services:\n  a:\n    image: x\n    # privileged: true\n')).toEqual([]);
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
    expect(interpretarConfigCompose(salida)).toEqual({
      servicios: ['web', 'cache.1', 'db'],
      proveedores: ['cache.1'],
    });
    for (const mala of ['', 'no es json', '[]', '{}', '{"services":[]}', '{"services":3}']) {
      expect(interpretarConfigCompose(mala)).toBeNull();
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
    for (const d of temporales.splice(0)) await rm(d, { recursive: true, force: true });
  });

  it('prefiere compose.yaml y devuelve rutas absolutas con los avisos del archivo', async () => {
    const d = await carpeta();
    await writeFile(path.join(d, 'docker-compose.yml'), 'services: {}\n');
    await writeFile(path.join(d, 'compose.yaml'), 'services:\n  a:\n    privileged: true\n');
    const r = await buscarArchivoCompose(d);
    expect(r?.archivo.endsWith('compose.yaml')).toBe(true);
    expect(path.isAbsolute(r!.archivo)).toBe(true);
    expect(r?.avisos).toEqual(['privilegiado']);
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
