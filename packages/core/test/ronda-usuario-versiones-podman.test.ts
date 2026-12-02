import { describe, expect, it } from 'vitest';
import type { VersionDisponible } from '../src/catalogo/catalogo';
import {
  esCompilacionTsPhp,
  fuentePhp,
  PHP_ANTIGUAS,
  versionesAntiguasPhp,
} from '../src/catalogo/fuentes/php';
import { armarTabla } from '../src/catalogo/tablaVersiones';
import { CatalogoVivo, validarIndice } from '../src/catalogo/vivo';
import {
  ARGS_MAQUINA,
  estadoDeInspect,
  interpretarListaMaquinas,
  MaquinaPodman,
  type ProgresoMaquinaPodman,
} from '../src/contenedores/maquinaPodman';
import type { Ejecutor, Lanzador } from '../src/plataforma/tipos';
import { Rutas } from '../src/rutas';
import { fetchFalso, HOY, rutasOficiales } from './catalogo-falso';
import { carpetaTemporal } from './temporales';

/* ───────────── Versiones antiguas de PHP (solo con huella oficial) ───────────── */

describe('PHP 7.4 (versiones antiguas, ronda usuario)', () => {
  it('NTS y TS x64 con el SHA-256 del sha256sum.txt oficial; nada de PHP 5.6', () => {
    const v = versionesAntiguasPhp();
    expect(v.map((x) => x.version)).toEqual(['7.4.33', '7.4.33-ts']);
    for (const x of v) {
      expect(x).toMatchObject({ servicio: 'php', rama: '7.4', soporte: 'fin', formato: 'zip' });
      expect(x.finSoporte).toBe('2022-11-28');
      expect(x.huella).toEqual({ algoritmo: 'sha256', valor: x.sha256 });
      expect(x.sha256).toMatch(/^[0-9a-f]{64}$/);
      expect(x.url).toMatch(
        /^https:\/\/windows\.php\.net\/downloads\/releases\/archives\/php-7\.4\.33-(nts-)?Win32-vc15-x64\.zip$/,
      );
    }
    expect(v[0]!.url).toContain('-nts-');
    expect(v[1]!.url).not.toContain('-nts-');
    // Valores copiados del sha256sum.txt oficial (nunca calculados descargando).
    expect(PHP_ANTIGUAS.map((a) => a.sha256)).toEqual([
      '14ae3250d4447c8ccfc4c45a70d90adfbcd61e728d85f0be56a7ddf8f9c8aace',
      'cdbb85b45f38f282f05764ca08648b5f92db99c75b2fb3848eb4a559f6553b48',
    ]);
    expect(PHP_ANTIGUAS.some((a) => a.version.startsWith('5.'))).toBe(false);
    // Pasan la validación estricta del índice (URL oficial, huella y versión válidas).
    expect(validarIndice('php', v)).toHaveLength(2);
    expect(esCompilacionTsPhp('7.4.33-ts')).toBe(true);
    expect(esCompilacionTsPhp('7.4.33')).toBe(false);
    expect(esCompilacionTsPhp('8.4.1-tsx')).toBe(false);
  });

  it('solo se ven con «versiones antiguas» (sinSoporte), nunca por omisión', async () => {
    const rutas = new Rutas(await carpetaTemporal('pel-php-antiguas-'));
    await rutas.asegurar();
    const ff = fetchFalso(rutasOficiales());
    const c = new CatalogoVivo(rutas, { idCatalogo: () => 'win-x64' }, ff.f, {
      ahora: () => HOY,
      fuentes: { php: fuentePhp },
    });
    const normal = await c.listar('php');
    expect(normal.versiones.some((x) => x.rama === '7.4')).toBe(false);
    const antiguas = await c.listar('php', { sinSoporte: true });
    expect(antiguas.versiones.filter((x) => x.rama === '7.4').map((x) => x.version)).toEqual([
      '7.4.33',
      '7.4.33-ts',
    ]);
    // Instalar pide la versión exacta: la TS trae su propia URL y su propia huella.
    const ts = await c.buscar('php', '7.4.33-ts');
    expect(ts?.url).toContain('php-7.4.33-Win32-vc15-x64.zip');
    expect(ts?.huella?.valor).toBe(PHP_ANTIGUAS[1]!.sha256);
  });

  it('la TS instalada no se marca con «actualización» a la NTS del mismo número', () => {
    const lista = versionesAntiguasPhp() as VersionDisponible[];
    const tabla = armarTabla({
      servicio: 'php',
      listado: { origen: 'vivo', fecha: null, versiones: lista },
      instaladas: ['7.4.33-ts'],
      encendidas: [],
      instancias: [],
      predeterminada: null,
      ramaDe: () => '7.4',
    });
    const filas = tabla.ramas[0]!.versiones;
    expect(filas.find((f) => f.version === '7.4.33-ts')).toMatchObject({
      instalada: true,
      actualizacion: null,
    });
  });
});

/* ───────────── Máquina de Podman (ejecutor falso; nunca se toca Podman real) ───────────── */

const RUTA = 'C:\\Falso\\Programs\\Podman\\podman.exe';

function maquinaFalsa(o: {
  lista?: string;
  codigoLista?: number;
  inspect?: string;
  ruta?: string | null;
  lanzar?: Lanzador;
}) {
  const llamadas: { cmd: string; args: string[] }[] = [];
  const exec: Ejecutor = async (cmd, args) => {
    llamadas.push({ cmd, args });
    if (args[1] === 'list')
      return { codigo: o.codigoLista ?? 0, stdout: o.lista ?? '[]', stderr: '' };
    if (args[1] === 'inspect') return { codigo: 0, stdout: o.inspect ?? '[]', stderr: '' };
    return { codigo: 1, stdout: '', stderr: '' };
  };
  const lanzados: { cmd: string; args: string[]; env?: Record<string, string> }[] = [];
  const lanzar: Lanzador =
    o.lanzar ??
    (async (cmd, args, opts) => {
      lanzados.push({ cmd, args, ...(opts?.env ? { env: opts.env } : {}) });
      opts?.alLinea?.('\u001b[32mDescargando imagen\u001b[0m 50%', 'stdout');
      return { codigo: 0 };
    });
  const eventos: ProgresoMaquinaPodman[] = [];
  let invalidada = 0;
  const m = new MaquinaPodman({
    exec,
    lanzar,
    ubicar: async () => (o.ruta === undefined ? RUTA : o.ruta),
    entorno: () => ({ CONTAINER_HOST: '', CONTAINER_CONNECTION: '' }),
    emitir: (p) => eventos.push(p),
    invalidar: () => invalidada++,
  });
  return { m, llamadas, lanzados, eventos, invalidadas: () => invalidada };
}

const LISTA_APAGADA = JSON.stringify([
  {
    Name: 'podman-machine-default',
    Default: true,
    Running: false,
    Starting: false,
    VMType: 'wsl',
    CPUs: 4,
    Memory: '2147483648',
    DiskSize: '107374182400',
  },
]);

describe('máquina de Podman (ronda usuario)', () => {
  it('sin Podman, sin máquina, apagada y encendida (estados simulados)', async () => {
    expect((await maquinaFalsa({ ruta: null }).m.estado()).estado).toBe('sin_podman');
    const sin = maquinaFalsa({ lista: '[]' });
    expect(await sin.m.estado()).toMatchObject({ estado: 'sin_maquina', ruta: RUTA, maquinas: 0 });
    const apagada = await maquinaFalsa({
      lista: LISTA_APAGADA,
      inspect: JSON.stringify([{ State: 'stopped' }]),
    }).m.estado();
    expect(apagada).toMatchObject({
      estado: 'apagada',
      nombre: 'podman-machine-default',
      proveedor: 'wsl',
      cpus: 4,
      memoriaMiB: 2048,
      discoGiB: 100,
    });
    const encendida = await maquinaFalsa({
      lista: LISTA_APAGADA,
      inspect: JSON.stringify([{ State: 'running' }]),
    }).m.estado();
    expect(encendida.estado).toBe('encendida');
    expect((await maquinaFalsa({ codigoLista: 125 }).m.estado()).estado).toBe('desconocido');
  });

  it('lee la lista y el inspect con la ruta absoluta y argumentos fijos', async () => {
    const f = maquinaFalsa({ lista: LISTA_APAGADA, inspect: '[{"State":"stopped"}]' });
    await f.m.estado();
    expect(f.llamadas).toEqual([
      { cmd: RUTA, args: ['machine', 'list', '--format', 'json'] },
      { cmd: RUTA, args: ['machine', 'inspect', 'podman-machine-default'] },
    ]);
  });

  it('interpreta nombres con «*», descarta nombres raros y estados del inspect', () => {
    const l = interpretarListaMaquinas(
      JSON.stringify([
        { Name: 'otra*', Running: true },
        { Name: '--rm', Running: false },
        { Name: 'a b', Running: false },
      ]),
    );
    expect(l.map((x) => [x.nombre, x.predeterminada, x.encendida])).toEqual([['otra', true, true]]);
    expect(interpretarListaMaquinas('no es json')).toEqual([]);
    expect(estadoDeInspect('[{"State":"starting"}]')).toBe('encendiendo');
    expect(estadoDeInspect('{}')).toBeNull();
  });

  it('crear exige confirmado === true y no lanza nada sin él', async () => {
    const f = maquinaFalsa({ lista: '[]' });
    for (const c of [undefined, false, 'true', 1, {}]) {
      await expect(f.m.crear(c)).rejects.toMatchObject({ codigo: 'contenedores.sin_confirmar' });
    }
    expect(f.lanzados).toEqual([]);
  });

  it('crear: `machine init --now` por ruta absoluta, con avance saneado y sin shell', async () => {
    const f = maquinaFalsa({ lista: '[]' });
    await f.m.crear(true);
    expect(f.lanzados).toEqual([
      {
        cmd: RUTA,
        args: ['machine', 'init', '--now'],
        env: { CONTAINER_HOST: '', CONTAINER_CONNECTION: '' },
      },
    ]);
    expect(ARGS_MAQUINA.crear).toEqual(['machine', 'init', '--now']);
    expect(f.eventos).toEqual([
      { operacion: 'crear', fase: 'linea', linea: 'Descargando imagen 50%' },
      { operacion: 'crear', fase: 'fin' },
    ]);
    expect(f.invalidadas()).toBe(1);
  });

  it('crear con una máquina ya hecha no lanza nada', async () => {
    const f = maquinaFalsa({ lista: LISTA_APAGADA });
    await expect(f.m.crear(true)).rejects.toMatchObject({ codigo: 'contenedores.maquina_existe' });
    expect(f.lanzados).toEqual([]);
  });

  it('crear se puede cancelar: se aborta la señal y no queda la operación en marcha', async () => {
    let senal: AbortSignal | undefined;
    const f = maquinaFalsa({
      lista: '[]',
      lanzar: (_c, _a, opts) =>
        new Promise((_res, rej) => {
          senal = opts?.senal;
          opts?.senal?.addEventListener('abort', () => rej(new Error('Cancelado')));
        }),
    });
    const p = f.m.crear(true);
    await new Promise((r) => setTimeout(r, 10));
    expect((await f.m.estado()).operacion).toBe('crear');
    await expect(f.m.crear(true)).rejects.toMatchObject({ codigo: 'contenedores.maquina_ocupada' });
    expect(f.m.cancelarOperacion()).toBe(true);
    await expect(p).rejects.toMatchObject({ codigo: 'contenedores.maquina_cancelada' });
    expect(senal?.aborted).toBe(true);
    expect(f.eventos.at(-1)).toEqual({ operacion: 'crear', fase: 'cancelado' });
    expect((await f.m.estado()).operacion).toBeNull();
    expect(f.m.cancelarOperacion()).toBe(false);
  });

  it('encender y apagar la predeterminada por su nombre validado; apagar exige confirmación', async () => {
    const f = maquinaFalsa({ lista: LISTA_APAGADA });
    await f.m.encender();
    await expect(f.m.apagar(undefined)).rejects.toMatchObject({
      codigo: 'contenedores.sin_confirmar',
    });
    await f.m.apagar(true);
    expect(f.lanzados.map((l) => l.args)).toEqual([
      ['machine', 'start', 'podman-machine-default'],
      ['machine', 'stop', 'podman-machine-default'],
    ]);
  });

  it('encender sin máquina o un fallo de Podman dan códigos claros', async () => {
    await expect(maquinaFalsa({ lista: '[]' }).m.encender()).rejects.toMatchObject({
      codigo: 'contenedores.sin_maquina',
    });
    const f = maquinaFalsa({ lista: LISTA_APAGADA, lanzar: async () => ({ codigo: 125 }) });
    await expect(f.m.encender()).rejects.toMatchObject({
      codigo: 'contenedores.maquina_fallo',
      datos: { codigo: 125 },
    });
    expect(f.eventos.at(-1)).toEqual({ operacion: 'encender', fase: 'error', codigo: 125 });
  });
});
