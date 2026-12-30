/**
 * Filtro de 48 h de la fuente conda-forge (QA, 30 dic): el repodata del CDN tarda horas en incluir
 * un build recién subido, así que de cada versión se elige el build «firme» (subido hace ≥48 h) con
 * mayor `build_number`. Si ninguno es firme (toda la versión es reciente), cae al de fecha de subida
 * más antigua, nunca a nada. Sin fecha o ilegible → firme; una fecha futura cuenta como reciente.
 * Fechas congeladas con `ctx.ahora`; sin `Date.now()` real.
 */
import { describe, expect, it } from 'vitest';
import { fuenteConda } from '../src/catalogo/fuentes/conda';
import type { ContextoFuente } from '../src/catalogo/fuentes/tipos';

const AHORA = new Date('2026-12-30T04:46:00Z');
const hace = (horas: number): string => new Date(AHORA.getTime() - horas * 3_600_000).toISOString();
const SHA = 'a'.repeat(64);

interface ArchFalso {
  version: string;
  build: string;
  build_number: number;
  upload_time?: string | null;
  sha256?: string;
}
function archivo(a: ArchFalso): unknown {
  return {
    basename: `linux-64/zig-${a.version}-${a.build}.conda`,
    version: a.version,
    sha256: a.sha256 ?? SHA,
    size: 1000,
    ...(a.upload_time === undefined ? {} : { upload_time: a.upload_time }),
    labels: ['main'],
    attrs: { subdir: 'linux-64', build: a.build, build_number: a.build_number },
  };
}
function ctx(archivos: unknown[], ahora: Date = AHORA): ContextoFuente {
  return {
    f: (() => Promise.resolve(new Response(JSON.stringify(archivos)))) as unknown as typeof fetch,
    idCatalogo: 'linux-x64',
    ahora,
    esperar: async () => undefined,
  };
}
const listar = (archivos: unknown[], ahora: Date = AHORA) =>
  fuenteConda({ servicio: 'zig', paquete: 'zig' }).listar(ctx(archivos, ahora));

describe('conda-forge: filtro de 48 h por retardo del CDN', () => {
  it('salta el build recién subido y usa el build_number anterior de la misma versión', async () => {
    const vs = await listar([
      archivo({ version: '0.17.1', build: 'h0_2', build_number: 2, upload_time: hace(72) }),
      archivo({ version: '0.17.1', build: 'h0_3', build_number: 3, upload_time: hace(1) }),
    ]);
    expect(vs).toHaveLength(1);
    expect(vs[0]!.url).toContain('0.17.1-h0_2.conda'); // el build 3 (1 h) se descarta
  });

  it('acepta un build de hace 3 días', async () => {
    const vs = await listar([
      archivo({ version: '0.17.1', build: 'h0_3', build_number: 3, upload_time: hace(72) }),
    ]);
    expect(vs[0]!.url).toContain('0.17.1-h0_3.conda');
  });

  it('si TODOS los builds de la versión son recientes, usa el de fecha más antigua (nunca vacío)', async () => {
    const vs = await listar([
      archivo({ version: '0.18.0', build: 'h0_1', build_number: 1, upload_time: hace(5) }),
      archivo({ version: '0.18.0', build: 'h0_2', build_number: 2, upload_time: hace(1) }),
    ]);
    expect(vs).toHaveLength(1);
    expect(vs[0]!.url).toContain('0.18.0-h0_1.conda'); // el más antiguo (5 h), no el nuevo
  });

  it('sin upload_time el archivo cuenta como firme (elegible) y no lanza', async () => {
    const vs = await listar([
      archivo({ version: '0.17.1', build: 'h0_1', build_number: 1, upload_time: hace(72) }),
      archivo({ version: '0.17.1', build: 'h0_2', build_number: 2, upload_time: undefined }),
    ]);
    expect(vs[0]!.url).toContain('0.17.1-h0_2.conda'); // sin fecha → firme → gana por build_number
  });

  it('un upload_time ilegible cuenta como firme y no lanza', async () => {
    const vs = await listar([
      archivo({ version: '0.17.1', build: 'h0_2', build_number: 2, upload_time: 'no-es-fecha' }),
    ]);
    expect(vs[0]!.url).toContain('0.17.1-h0_2.conda');
  });

  it('una fecha futura (reloj desfasado) cuenta como reciente y se descarta', async () => {
    const vs = await listar([
      archivo({ version: '0.17.1', build: 'h0_1', build_number: 1, upload_time: hace(72) }),
      archivo({ version: '0.17.1', build: 'h0_9', build_number: 9, upload_time: hace(-100) }),
    ]);
    expect(vs[0]!.url).toContain('0.17.1-h0_1.conda'); // el futuro se descarta pese al build_number mayor
  });

  it('conserva el SHA-256 del build elegido, no el del descartado', async () => {
    const shaFirme = 'b'.repeat(64);
    const vs = await listar([
      archivo({
        version: '0.17.1',
        build: 'h0_2',
        build_number: 2,
        upload_time: hace(72),
        sha256: shaFirme,
      }),
      archivo({ version: '0.17.1', build: 'h0_3', build_number: 3, upload_time: hace(1) }),
    ]);
    expect(vs[0]!.sha256).toBe(shaFirme);
    expect(vs[0]!.huella!.valor).toBe(shaFirme);
  });

  it('lee el formato real de conda-forge (espacio, microsegundos, +00:00) y salta el reciente', async () => {
    // Guardia de regresión: si el runtime dejara de parsear este formato, upload_time contaría como
    // NaN → «firme» y el build reciente volvería a colarse en silencio.
    const vs = await listar([
      archivo({ version: '0.17.1', build: 'h0_2', build_number: 2, upload_time: hace(72) }),
      archivo({
        version: '0.17.1',
        build: 'h0_3',
        build_number: 3,
        upload_time: '2026-12-30 03:46:39.959000+00:00', // ~1 h antes de AHORA (04:46Z)
      }),
    ]);
    expect(vs[0]!.url).toContain('0.17.1-h0_2.conda'); // el build 3 (formato real, reciente) se descarta
  });
});
