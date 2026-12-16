/** Salidas de ejemplo de las CLI de Docker y Podman (recortadas) usadas por las pruebas de G3a. */

/* ───────────── Salidas de ejemplo de cada CLI (recortadas) ───────────── */

export const IMAGENES_DOCKER = [
  JSON.stringify({
    Containers: 'N/A',
    CreatedAt: '2026-11-01 10:00:00 -0500 -05',
    CreatedSince: '4 weeks ago',
    Digest: '<none>',
    ID: 'aaaaaaaaaaaa',
    Repository: 'nginx',
    Tag: 'latest',
    Size: '192MB',
  }),
  JSON.stringify({ ID: 'bbbbbbbbbbbb', Repository: 'mysql', Tag: '8.4', Size: '1.1GB' }),
  JSON.stringify({ ID: 'cccccccccccc', Repository: '<none>', Tag: '<none>', Size: '12.3kB' }),
  JSON.stringify({ ID: '--rm', Repository: 'malo', Tag: 'x', Size: '1MB' }),
  '',
].join('\n');

export const IMAGENES_PODMAN = JSON.stringify([
  {
    Id: 'd'.repeat(64),
    Names: ['docker.io/library/redis:7', 'docker.io/library/redis:latest'],
    Size: 117_000_000,
    Containers: 0,
  },
  { Id: 'e'.repeat(64), Names: null, Size: 5000 },
  { Id: 'f'.repeat(64), Names: ['localhost:5000/app/web:1.0'], Size: 1 },
]);

export const VOLUMENES_DOCKER = [
  JSON.stringify({ Driver: 'local', Name: 'tienda_datos', Scope: 'local', Mountpoint: '/x' }),
  JSON.stringify({ Driver: 'local', Name: 'cache', Scope: 'local' }),
  'no es json',
].join('\n');

export const VOLUMENES_PODMAN = JSON.stringify([
  { Name: 'pgdata', Driver: 'local', Mountpoint: '/home/u/.local/share/containers/x' },
  { Name: '', Driver: 'local' },
]);

export const STATS_DOCKER = [
  JSON.stringify({
    BlockIO: '0B / 0B',
    CPUPerc: '0.07%',
    Container: 'a1b2c3d4e5f6',
    ID: 'a1b2c3d4e5f6',
    MemPerc: '0.05%',
    MemUsage: '7.5MiB / 15.6GiB',
    Name: 'tienda-db-1',
  }),
  JSON.stringify({ ID: 'ffffffffffff', CPUPerc: '1%', MemUsage: '1MiB / 2MiB', MemPerc: '50%' }),
].join('\n');

export const STATS_PODMAN = JSON.stringify([
  {
    id: 'bbbbbbbbbbbb',
    name: 'blog_web_1',
    cpu_percent: '12.50%',
    mem_usage: '10.5MB / 16.7GB',
    mem_percent: '0.06%',
  },
]);
