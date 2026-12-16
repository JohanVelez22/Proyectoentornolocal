import { describe, expect, it, vi } from 'vitest';
import {
  AUTORES_POR_DEFECTO,
  buscarModelosGguf,
  cuantizacionPorDefecto,
  cuantizacionesDe,
} from '../src/ia/catalogoLmStudio';
import {
  argsDescargaLms,
  DescargaLmStudio,
  porcentajeDeSalida,
  type LanzarLms,
} from '../src/ia/lmStudioDescarga';
import {
  recomendarModelos,
  resumenEquipo,
  veredictoDe,
  type EntradaExplorador,
} from '../src/ia/explorador';
import { entradaDeGguf } from '../src/ia/exploradorModelos';
import { equipoDesconocido, type InfoEquipo } from '../src/equipo/tipos';
import { GIB } from '../src/equipo/modelosIa';
import type { ProgresoIa } from '../src/eventos';

/** Explorador de modelos (Ollama y LM Studio): veredicto, recomendados, Hugging Face y `lms get`. */
const GB = 1e9;
const equipo = (ramGiB: number, vramGiB: number | null): InfoEquipo => ({
  ...equipoDesconocido(),
  ram: { totalBytes: ramGiB * GIB, libreBytes: null },
  gpus:
    vramGiB === null
      ? []
      : [{ nombre: 'NVIDIA RTX', vramBytes: vramGiB * GIB, origenVram: 'nvidia-smi' }],
});

describe('veredictoDe', () => {
  it('cabe en la VRAM → fluido', () => {
    expect(veredictoDe('m', 2 * GB, equipo(16, 8), 100 * GB).nivel).toBe('fluido');
  });
  it('no cabe en la VRAM pero sí en la RAM → lento', () => {
    const v = veredictoDe('m', 9 * GB, equipo(32, 6), 100 * GB);
    expect(v.nivel).toBe('lento');
    expect(v.memoria).toBe('ram');
  });
  it('no cabe en ninguna → no recomendado; sin disco también', () => {
    expect(veredictoDe('m', 60 * GB, equipo(16, 8), 500 * GB).nivel).toBe('no');
    const d = veredictoDe('m', 2 * GB, equipo(16, 8), 1 * GB);
    expect(d.nivel).toBe('no');
    expect(d.motivo).toBe('sin-disco');
  });
  it('sin tamaño o sin datos del equipo → desconocido', () => {
    expect(veredictoDe('m', null, equipo(16, 8), null).nivel).toBe('desconocido');
    expect(veredictoDe('m', 2 * GB, equipoDesconocido(), null).nivel).toBe('desconocido');
  });
});

describe('resumenEquipo', () => {
  it('elige la GPU dedicada con más VRAM y pasa el espacio libre', () => {
    const e: InfoEquipo = {
      ...equipo(16, 4),
      gpus: [
        { nombre: 'Intel', vramBytes: 1 * GIB, origenVram: 'wmi', integrada: true },
        { nombre: 'NVIDIA', vramBytes: 8 * GIB, origenVram: 'nvidia-smi' },
      ],
    };
    expect(resumenEquipo(e, 123)).toEqual({
      ramBytes: 16 * GIB,
      gpu: { nombre: 'NVIDIA', vramBytes: 8 * GIB, integrada: false },
      libreBytes: 123,
      cpu: { modelo: null, nucleos: null, hilos: null },
      disco: null,
    });
    expect(resumenEquipo(equipoDesconocido(), null).gpu).toBeNull();
  });
  it('incluye el procesador y el tipo del disco de la carpeta de modelos', () => {
    const e: InfoEquipo = {
      ...equipo(16, 4),
      cpu: { modelo: 'Ryzen 7', nucleos: 8, hilos: 16 },
      discos: [
        { unidad: 'C:', totalBytes: 1, libreBytes: 1, tipo: 'nvme' },
        { unidad: 'D:', totalBytes: 1, libreBytes: 1, tipo: null },
      ],
    };
    const r = resumenEquipo(e, 5, 'c:/Users/x/.ollama/models');
    expect(r.cpu).toEqual({ modelo: 'Ryzen 7', nucleos: 8, hilos: 16 });
    expect(r.disco).toEqual({ unidad: 'C:', tipo: 'nvme', totalBytes: 1 });
    expect(resumenEquipo(e, 5, 'D:/m').disco).toEqual({ unidad: 'D:', tipo: null, totalBytes: 1 });
    expect(resumenEquipo(e, 5, 'E:/m').disco).toEqual({
      unidad: 'E:',
      tipo: null,
      totalBytes: null,
    });
    expect(resumenEquipo(e, 5, '/home/x/models').disco).toBeNull();
  });
});

describe('recomendarModelos', () => {
  const e = (
    nombre: string,
    categoria: EntradaExplorador['categoria'],
    bytes: number,
    nivel: EntradaExplorador['veredicto']['nivel'],
    capacidades: EntradaExplorador['capacidades'] = [],
  ): EntradaExplorador => ({
    nombre,
    familia: nombre.split(':')[0]!,
    descripcion: '',
    categoria,
    capacidades,
    bytes,
    estimado: false,
    memoriaBytes: bytes,
    popularidad: 1,
    veredicto: {
      nivel,
      motivo: 'cabe-vram',
      memoria: 'vram',
      necesarioBytes: bytes,
      disponibleBytes: 1,
    },
  });

  it('hasta 3, de distinta clase, siempre de los que van fluidos y nunca embeddings', () => {
    const lista = [
      e('chico', 'general', 2 * GB, 'fluido'),
      e('grande', 'general', 5 * GB, 'fluido'),
      e('enorme', 'general', 40 * GB, 'no'),
      e('coder', 'codigo', 4 * GB, 'fluido'),
      e('visor', 'vision', 3 * GB, 'fluido', ['vision']),
      e('emb', 'embeddings', 0.3 * GB, 'fluido', ['embeddings']),
    ];
    expect(recomendarModelos(lista, [])).toEqual(['grande', 'coder', 'visor']);
  });

  it('prefiere los que la aplicación ya conocía y, sin fluidos, el lento más pequeño', () => {
    const lista = [e('a', 'general', 6 * GB, 'fluido'), e('b', 'general', 5 * GB, 'fluido')];
    expect(recomendarModelos(lista, ['b'])).toEqual(['b']);
    const lentos = [e('x', 'general', 9 * GB, 'lento'), e('y', 'general', 5 * GB, 'lento')];
    expect(recomendarModelos(lentos, [])).toEqual(['y']);
    expect(recomendarModelos([e('z', 'general', 9 * GB, 'no')], [])).toEqual([]);
  });
});

describe('cuantizacionesDe', () => {
  it('una por cuantización, sin carpetas, mmproj ni partes, de menos a más pesado', () => {
    const r = cuantizacionesDe([
      { rfilename: 'README.md', size: 10 },
      { rfilename: 'Qwen3-4B-Q8_0.gguf', size: 4.3 * GB },
      { rfilename: 'Qwen3-4B-Q4_K_M.gguf', size: 2.5 * GB },
      { rfilename: 'Qwen3-4B-IQ3_XS.gguf', size: 1.8 * GB },
      { rfilename: 'mmproj-Qwen3-4B-F16.gguf', size: 1 * GB },
      { rfilename: 'sub/Qwen3-4B-Q6_K.gguf', size: 3 * GB },
      { rfilename: 'Big-Q4_K_M-00001-of-00003.gguf', size: 9 * GB },
      { rfilename: 'Qwen3-4B-BF16.gguf' },
      { rfilename: '../../evil-Q4_K_M.gguf', size: 1 },
      { rfilename: 'raro; calc-Q4_0.gguf', size: 7 * GB },
    ]);
    expect(r.map((c) => c.nombre)).toEqual(['IQ3_XS', 'Q4_K_M', 'Q8_0', 'Q4_0']);
    expect(cuantizacionPorDefecto(r)).toBe('Q4_K_M');
    expect(cuantizacionPorDefecto([{ nombre: 'Q8_0', bytes: 1 }])).toBe('Q8_0');
    expect(cuantizacionPorDefecto([])).toBeNull();
  });
});

const lista = (ids: string[]): string =>
  JSON.stringify(
    ids.map((id, i) => ({
      id,
      downloads: 1000 - i,
      pipeline_tag: 'text-generation',
      tags: ['gguf'],
    })),
  );
const repo = (id: string, archivos: [string, number][]): string =>
  JSON.stringify({ id, siblings: archivos.map(([rfilename, size]) => ({ rfilename, size })) });

/** `fetch` falso de Hugging Face: nunca toca la red. */
function hfFalso(repos: Record<string, string>, listaTexto: string) {
  return vi.fn(async (url: string): Promise<Response> => {
    const u = new URL(url);
    if (u.hostname !== 'huggingface.co') throw new Error(`host inesperado ${u.hostname}`);
    if (u.pathname === '/api/models') return new Response(listaTexto);
    const id = decodeURIComponent(u.pathname.replace('/api/models/', ''));
    const r = repos[id];
    return r ? new Response(r) : new Response('no', { status: 404 });
  });
}

describe('buscarModelosGguf', () => {
  const buenos = {
    'lmstudio-community/Qwen3-4B-GGUF': repo('lmstudio-community/Qwen3-4B-GGUF', [
      ['Qwen3-4B-Q4_K_M.gguf', 2.5 * GB],
      ['Qwen3-4B-Q8_0.gguf', 4.3 * GB],
    ]),
    'lmstudio-community/Qwen3-VL-8B-GGUF': repo('lmstudio-community/Qwen3-VL-8B-GGUF', [
      ['Qwen3-VL-8B-Q4_K_M.gguf', 5 * GB],
    ]),
  };

  it('lista por autor (por omisión lmstudio-community), con cuantizaciones y pesos', async () => {
    const f = hfFalso(
      buenos,
      lista(['lmstudio-community/Qwen3-4B-GGUF', 'lmstudio-community/Qwen3-VL-8B-GGUF']),
    );
    const r = await buscarModelosGguf(f, { consulta: ' qwen3 ' });
    expect(AUTORES_POR_DEFECTO).toEqual(['lmstudio-community']);
    expect(r.map((m) => m.repo)).toEqual([
      'lmstudio-community/Qwen3-4B-GGUF',
      'lmstudio-community/Qwen3-VL-8B-GGUF',
    ]);
    expect(r[0]).toMatchObject({
      familia: 'Qwen3-4B',
      cuantizacionPorDefecto: 'Q4_K_M',
      cuantizaciones: [
        { nombre: 'Q4_K_M', bytes: 2.5 * GB },
        { nombre: 'Q8_0', bytes: 4.3 * GB },
      ],
    });
    expect(r[1]!.capacidades).toContain('vision');
    const primera = new URL(f.mock.calls[0]![0]);
    expect(primera.searchParams.get('author')).toBe('lmstudio-community');
    expect(primera.searchParams.get('search')).toBe('qwen3');
    expect(primera.searchParams.get('filter')).toBe('gguf');
    for (const [url, init] of f.mock.calls as unknown as [string, RequestInit][]) {
      expect(url.startsWith('https://huggingface.co/api/')).toBe(true);
      expect(init.redirect).toBe('manual');
    }
  });

  it('descarta repos con nombre malo, de otro autor o que no coinciden con lo pedido', async () => {
    const f = hfFalso(
      {
        ...buenos,
        'lmstudio-community/Otro-GGUF': repo('lmstudio-community/Distinto-GGUF', [
          ['a-Q4_K_M.gguf', 1 * GB],
        ]),
      },
      lista([
        '../etc/passwd',
        'lmstudio-community/con espacio',
        'lmstudio-community/a/b',
        'otro-autor/Cuelo-GGUF',
        'lmstudio-community/Otro-GGUF',
        'lmstudio-community/Qwen3-4B-GGUF',
      ]),
    );
    const r = await buscarModelosGguf(f, { consulta: '' });
    expect(r.map((m) => m.repo)).toEqual(['lmstudio-community/Qwen3-4B-GGUF']);
  });

  it('autores extra: solo con nombre válido y como máximo 4', async () => {
    const f = hfFalso({}, lista([]));
    await buscarModelosGguf(f, {
      consulta: '',
      autores: ['bartowski', 'mal autor', 'a;b', 'unsloth', 'x1', 'x2', 'x3'],
    });
    const autores = (f.mock.calls as unknown as [string][])
      .map(([u]) => new URL(u))
      .filter((u) => u.pathname === '/api/models')
      .map((u) => u.searchParams.get('author'));
    expect(autores).toEqual(['bartowski', 'unsloth', 'x1', 'x2']);
    await expect(
      buscarModelosGguf(f, { consulta: '', autores: ['mal autor'] }),
    ).rejects.toMatchObject({
      codigo: 'ia.explorador_nombre',
    });
  });

  it('lista enorme, no JSON o con otra forma: error del catálogo y nada se rompe', async () => {
    await expect(
      buscarModelosGguf(hfFalso({}, 'x'.repeat(3 * 1024 * 1024)), { consulta: '' }),
    ).rejects.toMatchObject({ codigo: 'ia.catalogo_invalido' });
    await expect(buscarModelosGguf(hfFalso({}, '<html>'), { consulta: '' })).rejects.toMatchObject({
      codigo: 'ia.catalogo_invalido',
    });
    await expect(buscarModelosGguf(hfFalso({}, '{"a":1}'), { consulta: '' })).rejects.toMatchObject(
      {
        codigo: 'ia.catalogo_invalido',
      },
    );
    const sinRed = vi.fn(async () => {
      throw new Error('x');
    });
    await expect(buscarModelosGguf(sinRed, { consulta: '' })).rejects.toMatchObject({
      codigo: 'ia.catalogo_sin_red',
    });
  });

  it('un repositorio con una ficha enorme o rota simplemente no sale', async () => {
    const f = hfFalso(
      {
        'lmstudio-community/Qwen3-4B-GGUF': 'y'.repeat(2 * 1024 * 1024),
        'lmstudio-community/Qwen3-VL-8B-GGUF': buenos['lmstudio-community/Qwen3-VL-8B-GGUF']!,
      },
      lista(['lmstudio-community/Qwen3-4B-GGUF', 'lmstudio-community/Qwen3-VL-8B-GGUF']),
    );
    const r = await buscarModelosGguf(f, { consulta: '' });
    expect(r.map((m) => m.repo)).toEqual(['lmstudio-community/Qwen3-VL-8B-GGUF']);
  });

  it('entradaDeGguf: la tarjeta toma la cuantización por omisión y cada una trae su veredicto', async () => {
    const f = hfFalso(buenos, lista(['lmstudio-community/Qwen3-4B-GGUF']));
    const [m] = await buscarModelosGguf(f, { consulta: '' });
    const t = entradaDeGguf(m!, equipo(16, 8), 100 * GB);
    expect(t.nombre).toBe('lmstudio-community/Qwen3-4B-GGUF');
    expect(t.bytes).toBe(2.5 * GB);
    expect(t.cuantizacionPorDefecto).toBe('Q4_K_M');
    expect(t.cuantizaciones!.map((c) => c.veredicto.nivel)).toEqual(['fluido', 'fluido']);
  });
});

describe('descarga con lms get', () => {
  it('los argumentos van aparte y nada de lo escrito llega a un shell', () => {
    expect(argsDescargaLms('lmstudio-community/Qwen3-4B-GGUF', 'Q4_K_M')).toEqual([
      'get',
      'lmstudio-community/Qwen3-4B-GGUF@q4_k_m',
      '--gguf',
      '--yes',
    ]);
    for (const malo of [
      ['a/b; calc', 'Q4_K_M'],
      ['a/b/c', 'Q4_K_M'],
      ['../x', 'Q4_K_M'],
      ['a/b', 'Q4 K'],
      ['a/b', 'Q4_K_M --flag'],
      ['a/b', ''],
    ] as [string, string][]) {
      expect(() => argsDescargaLms(malo[0], malo[1]), malo.join('|')).toThrow();
    }
  });

  it('porcentajeDeSalida quita colores y toma el último', () => {
    expect(porcentajeDeSalida('\u001b[32mDescargando 12%\u001b[0m ... 37.5%')).toBe(37.5);
    expect(porcentajeDeSalida('sin cifras')).toBeNull();
    expect(porcentajeDeSalida('150%')).toBeNull();
  });

  const montar = (lanzar: LanzarLms, lms: string | null = 'C:/lms.exe') => {
    const eventos: ProgresoIa[] = [];
    const d = new DescargaLmStudio({
      lms: async () => lms,
      lanzar,
      emitir: (p) => eventos.push(p),
    });
    return { d, eventos };
  };

  it('emite el avance con bytes y termina en success', async () => {
    const lanzar: LanzarLms = vi.fn(async (_a, _args, o) => {
      o.alSalir('10%');
      o.alSalir('50%');
      o.alSalir('50%');
      o.alSalir('100%');
      return { codigo: 0 };
    });
    const { d, eventos } = montar(lanzar);
    await d.descargar('a/b', 'Q4_K_M', 1000);
    expect(lanzar).toHaveBeenCalledWith(
      'C:/lms.exe',
      ['get', 'a/b@q4_k_m', '--gguf', '--yes'],
      expect.objectContaining({ entorno: { LMS_SERVER_HOST: undefined } }),
    );
    expect(eventos.map((e) => [e.estado, e.completado])).toEqual([
      ['pulling manifest', 0],
      ['pulling', 100],
      ['pulling', 500],
      ['pulling', 1000],
      ['success', 1000],
    ]);
    expect(eventos.every((e) => e.modelo === 'a/b@Q4_K_M')).toBe(true);
    expect(d.enCurso('a/b@Q4_K_M')).toBe(false);
  });

  it('sin lms, con código distinto de 0 o duplicada, falla con su error', async () => {
    await expect(montar(vi.fn(), null).d.descargar('a/b', 'Q8_0', 1)).rejects.toMatchObject({
      codigo: 'ia.lmstudio_sin_cli',
    });
    await expect(
      montar(async () => ({ codigo: 3 })).d.descargar('a/b', 'Q8_0', 1),
    ).rejects.toMatchObject({ codigo: 'ia.lmstudio_descarga_fallo', datos: { codigo: 3 } });
    let soltar!: () => void;
    const lento: LanzarLms = () => new Promise((r) => (soltar = () => r({ codigo: 0 })));
    const { d } = montar(lento);
    const p = d.descargar('a/b', 'Q8_0', 1);
    await new Promise((r) => setTimeout(r, 5));
    await expect(d.descargar('a/b', 'Q8_0', 1)).rejects.toMatchObject({
      codigo: 'herramientas.pieza_ocupado',
    });
    soltar();
    await p;
  });

  it('cancelar corta el proceso y avisa de la cancelación', async () => {
    const lanzar: LanzarLms = (_a, _args, o) =>
      new Promise((r) => o.senal.addEventListener('abort', () => r({ codigo: null })));
    const { d } = montar(lanzar);
    const p = d.descargar('a/b', 'Q4_K_M', 10);
    await new Promise((r) => setTimeout(r, 5));
    expect(d.cancelar('a/b@Q4_K_M')).toBe(true);
    await expect(p).rejects.toMatchObject({ codigo: 'ia.cancelado' });
    expect(d.cancelar('a/b@Q4_K_M')).toBe(false);
  });
});
