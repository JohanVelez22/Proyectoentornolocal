/**
 * Linux y macOS de verdad: cada programa del catálogo se instala desde su fuente oficial con la
 * huella comprobada y responde a su orden de versión desde la carpeta en la que queda.
 * Los servidores se prueban encendidos en `etapa-a.int.test.ts`.
 */
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { ServicioInstalable } from '../../src/catalogo/catalogo';
import { FUENTES_UNIX } from '../../src/catalogo/fuentes/unix';
import { Nucleo } from '../../src/nucleo';
import { esWindows, fetchConCache, limpiarBase, plataformaSegura } from './comun';

const base = path.join(os.tmpdir(), `wc-cat-${randomBytes(4).toString('hex')} ñ`);
const MIN = 60_000;
const log = (...a: unknown[]): void => console.log('[catálogo]', ...a);
const arm = process.arch === 'arm64';
const mac = process.platform === 'darwin';
let n: Nucleo;

/** Orden con la que cada programa dice su versión (o su ayuda). */
const ORDEN: Partial<Record<ServicioInstalable, { exe: string; args: string[]; espera: RegExp }>> =
  {
    node: { exe: 'node', args: ['--version'], espera: /^v\d+/ },
    python: { exe: 'python', args: ['-m', 'pip', '--version'], espera: /^pip \d+/ },
    java: { exe: 'bin/java', args: ['-version'], espera: /openjdk/i },
    dotnet: { exe: 'dotnet', args: ['--list-sdks'], espera: /^\d+\./ },
    go: { exe: 'bin/go', args: ['version'], espera: /go version/ },
    bun: { exe: 'bun', args: ['--version'], espera: /^\d+\./ },
    deno: { exe: 'deno', args: ['--version'], espera: /deno \d+/ },
    zig: { exe: 'zig', args: ['version'], espera: /^\d+\./ },
    dart: { exe: 'bin/dart', args: ['--version'], espera: /Dart SDK/ },
    ruby: { exe: 'bin/gem', args: ['--version'], espera: /^\d+\./ },
    rclone: { exe: 'rclone', args: ['version'], espera: /rclone v/ },
    ohmyposh: { exe: 'oh-my-posh', args: ['version'], espera: /^\d+\./ },
    whispercpp: { exe: 'whisper-cli', args: ['--help'], espera: /usage/i },
    sherpatts: { exe: 'sherpa-onnx-offline-tts', args: ['--help'], espera: /tts/i },
    cloudflared: { exe: 'cloudflared', args: ['--version'], espera: /cloudflared version/ },
    ngrok: { exe: 'ngrok', args: ['version'], espera: /ngrok version/ },
    meilisearch: { exe: 'meilisearch', args: ['--version'], espera: /meilisearch \d/ },
    inbucket: { exe: 'inbucket', args: ['-help'], espera: /inbucket|usage/i },
    smtp4dev: { exe: 'Rnwood.Smtp4dev', args: ['--help'], espera: /smtp/i },
    nginx: { exe: 'nginx', args: ['-v'], espera: /nginx version/ },
    mailpit: { exe: 'mailpit', args: ['version', '--no-release-check'], espera: /mailpit \d+\./i },
  };
const NO_HAY = new Set<ServicioInstalable>([
  ...(mac ? (['mariadb', 'smtp4dev'] as const) : []),
  ...(arm ? (['mariadb'] as const) : []),
]);

/** Salida estándar y de error juntas: varios programas dicen su versión por la segunda. */
const correr = (exe: string, args: string[]): string =>
  execFileSync('/bin/sh', ['-c', 'exec "$0" "$@" 2>&1', exe, ...args], {
    encoding: 'utf8',
    timeout: MIN,
    cwd: base,
  });

describe.skipIf(esWindows)('Catálogo en Linux y macOS', () => {
  beforeAll(async () => {
    mkdirSync(path.join(base, 'Documentos'), { recursive: true });
    writeFileSync(path.join(base, 'hosts'), '127.0.0.1 localhost\n');
    n = await Nucleo.crear({
      barrerHuerfanos: false,
      base,
      plataforma: plataformaSegura(path.join(base, 'hosts'), path.join(base, 'Documentos')),
      fetch: fetchConCache(log),
    });
  }, MIN);
  afterAll(async () => {
    await n?.cerrar({ detenerServicios: true }).catch(() => undefined);
    if (!esWindows) limpiarBase(base, log);
  }, 5 * MIN);

  // Las fuentes de versiones son servicios externos (conda-forge, GitHub, nodejs.org…). Un 200 con
  // cuerpo vacío o un 429 puntual deja la lista a 0: `catalogoVivo` traga el fallo de la fuente y
  // devuelve [], y el test caía (un servicio distinto cada corrida). Se reintenta ANTE VACÍO: si la
  // fuente de verdad no publica versiones, sigue dando 0 y el test falla igual.
  const pausaCat = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
  const listarConReintento = async (
    s: ServicioInstalable,
    intentos = 4,
  ): Promise<Awaited<ReturnType<typeof n.catalogoVivo.listar>>> => {
    let lista = await n.catalogoVivo.listar(s, { todas: true });
    for (let i = 1; i < intentos && lista.versiones.length === 0 && !NO_HAY.has(s); i++) {
      await pausaCat(3000 * i);
      lista = await n.catalogoVivo.listar(s, { todas: true });
    }
    return lista;
  };

  it.each(Object.keys(FUENTES_UNIX) as ServicioInstalable[])(
    '%s tiene versiones con huella SHA-256',
    async (s) => {
      const lista = await listarConReintento(s);
      log(
        s,
        lista.versiones
          .map((v) => v.version)
          .slice(0, 14)
          .join(' '),
        lista.origen,
      );
      if (NO_HAY.has(s)) return expect(lista.versiones).toEqual([]);
      expect(lista.versiones.length, s).toBeGreaterThan(0);
      expect(
        lista.versiones.some((v) => v.soporte !== 'fin'),
        s,
      ).toBe(true);
    },
    5 * MIN,
  );

  it.each(Object.keys(ORDEN) as ServicioInstalable[])(
    '%s se instala y funciona',
    async (s) => {
      if (NO_HAY.has(s)) return;
      // Mismo blindaje que arriba: si la fuente externa parpadea, se reintenta antes de rendirse,
      // con un error claro en vez de un «undefined.servicio» cuando de verdad no hay versiones.
      let versiones = await n.listarVersiones(s);
      for (let i = 1; i < 4 && versiones.length === 0; i++) {
        await pausaCat(3000 * i);
        versiones = await n.listarVersiones(s);
      }
      const v = versiones[0];
      if (!v) throw new Error(`${s}: la fuente externa no devolvió versiones tras reintentar`);
      const t = Date.now();
      await n.instalador.instalar(v);
      const rama = (await n.instalador.instalados(s))[0]!;
      const o = ORDEN[s]!;
      const exe = path.join(n.rutas.bin(s, rama), o.exe);
      expect(existsSync(exe), exe).toBe(true);
      const salida = correr(exe, o.args);
      log(s, v.version, `${Date.now() - t} ms →`, salida.trim().split('\n')[0]);
      expect(salida).toMatch(o.espera);
      // Los discos de la nube son pequeños: cada programa se borra al terminar.
      rmSync(n.rutas.bin(s, rama), { recursive: true, force: true });
    },
    20 * MIN,
  );

  it(
    'Rust se instala con rustup y compila',
    async () => {
      const v = (await n.listarVersiones('rust'))[0]!;
      await n.instalador.instalar(v);
      const salida = correr(path.join(base, 'bin', 'rust', 'cargo', 'bin', 'cargo'), ['--version']);
      log('rust', v.version, salida.trim());
    },
    20 * MIN,
  );
});
