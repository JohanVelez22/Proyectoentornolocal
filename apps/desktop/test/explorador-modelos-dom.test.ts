// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ExploradorModelos from '../src/renderer/componentes/ExploradorModelos.vue';
import { useIa } from '../src/renderer/stores/ia';
import type {
  EntradaExplorador,
  ExploradorLmStudioDatos,
  ExploradorOllamaDatos,
} from '../src/shared/api';

/**
 * Explorador de modelos: tarjetas iguales con veredicto, filtros, «Fuera del catálogo», descarga
 * directa con avance dentro de la tarjeta, confirmación solo si pesa más de 4 GB o el disco queda
 * justo, catálogo con su antigüedad y el mismo comportamiento en LM Studio. El núcleo es falso.
 */
const GB = 1e9;
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.innerHTML = '';
  vi.useRealTimers();
});

const esperar = async (n = 6): Promise<void> => {
  for (let i = 0; i < n * 3; i++) {
    await Promise.resolve();
    await nextTick();
  }
};

const entrada = (
  nombre: string,
  extra: Partial<EntradaExplorador> = {},
  nivel: EntradaExplorador['veredicto']['nivel'] = 'fluido',
): EntradaExplorador => ({
  nombre,
  familia: nombre.split(':')[0]!,
  descripcion: `Descripción de ${nombre}.`,
  categoria: 'general',
  capacidades: ['herramientas'],
  bytes: 2 * GB,
  estimado: false,
  memoriaBytes: 4 * 1024 ** 3,
  popularidad: 10,
  veredicto: {
    nivel,
    motivo: nivel === 'fluido' ? 'cabe-vram' : nivel === 'lento' ? 'cabe-ram' : 'sin-memoria',
    memoria: 'vram',
    necesarioBytes: 3 * GB,
    disponibleBytes: 8 * GB,
  },
  ...extra,
});

const lista: EntradaExplorador[] = [
  entrada('llama3.2:3b', { popularidad: 90 }),
  entrada('qwen2.5-coder:7b', {
    categoria: 'codigo',
    capacidades: ['herramientas', 'codigo'],
    bytes: 4.7 * GB,
    popularidad: 50,
  }),
  entrada(
    'llava:7b',
    { categoria: 'vision', capacidades: ['vision'], bytes: 4.1 * GB, popularidad: 30 },
    'lento',
  ),
  entrada('nomic-embed-text', {
    categoria: 'embeddings',
    capacidades: ['embeddings'],
    bytes: 0.27 * GB,
    popularidad: 70,
  }),
  entrada('llama3.1:405b', { bytes: 243 * GB, popularidad: 5 }, 'no'),
  entrada('malo:1b', {
    descripcion: '<img src=x onerror="window.__xss=1"><script>window.__xss=2</script>texto',
    popularidad: 1,
  }),
];

const datosOllama = (extra: Partial<ExploradorOllamaDatos> = {}): ExploradorOllamaDatos => ({
  equipo: {
    ramBytes: 16 * 1024 ** 3,
    gpu: { nombre: 'NVIDIA RTX 4060', vramBytes: 8 * 1024 ** 3, integrada: false },
    libreBytes: 200 * GB,
    cpu: { modelo: 'AMD Ryzen 7 7840HS', nucleos: 8, hilos: 16 },
    disco: { unidad: 'C:', tipo: 'nvme' },
  },
  entradas: lista,
  recomendados: ['llama3.2:3b', 'qwen2.5-coder:7b'],
  catalogo: {
    fecha: '2026-12-03',
    origen: 'incluido',
    antiguedadDias: 5,
    familias: 232,
    archivoDescartado: false,
  },
  ...extra,
});

async function montar(
  motor: 'ollama' | 'lmstudio',
  api: Record<string, unknown>,
  props: Record<string, unknown> = {},
) {
  let progreso: ((p: unknown) => void) | null = null;
  const ia = {
    modelos: vi.fn(async () => []),
    espacioUsado: vi.fn(async () => 0),
    descargar: vi.fn(async () => undefined),
    cancelar: vi.fn(async () => true),
    ...(api['ia'] as object),
  };
  (window as unknown as { entorno: unknown }).entorno = {
    ia,
    sistema: { abrirUrl: vi.fn() },
    on: (canal: string, f: (p: unknown) => void) => {
      if (canal === 'ia:progreso') progreso = f;
      return () => undefined;
    },
  };
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () =>
          h(NDialogProvider, null, () =>
            h(ExploradorModelos, {
              motor,
              puedeDescargar: true,
              instalados: [],
              ...props,
            } as never),
          ),
        ),
      ),
  });
  app.use(createPinia());
  app.mount(el);
  montados.push({ app, el });
  useIa().iniciar();
  await esperar();
  return { ia, el, emitir: (p: unknown) => progreso?.(p) };
}

const q = (id: string): HTMLElement | null => document.body.querySelector(`[data-testid="${id}"]`);
const qa = (id: string): HTMLElement[] => [
  ...document.body.querySelectorAll<HTMLElement>(`[data-testid="${id}"]`),
];
const tarjeta = (n: string): HTMLElement => q(`modelo-${n}`) as HTMLElement;
const boton = (n: string, id: string): HTMLButtonElement =>
  tarjeta(n).querySelector(`[data-testid="${id}"]`) as HTMLButtonElement;
const nombresLista = (): string[] =>
  [...(q('explorador-lista')?.querySelectorAll('[data-testid^="modelo-"] .nombre') ?? [])].map(
    (e) => e.textContent!.trim(),
  );

describe('Explorador de modelos (Ollama)', () => {
  const api = (extra: object = {}) => ({
    ia: { explorarOllama: vi.fn(async () => datosOllama()), ...extra },
  });

  it('muestra la franja «Su equipo», lo recomendado y una lista de tarjetas idénticas', async () => {
    await montar('ollama', api());
    const equipo = q('explorador-equipo')!.textContent!;
    expect(equipo).toContain('16');
    expect(equipo).toContain('NVIDIA RTX 4060');
    expect(equipo).toContain('186');
    expect(q('equipo-cpu')!.textContent).toContain('Ryzen 7');
    expect(equipo).toContain('8 núcleos, 16 hilos');
    expect(q('equipo-disco')!.textContent).toContain('SSD NVMe');
    expect(qa('explorador-recomendados')).toHaveLength(1);
    expect(q('explorador-recomendados')!.querySelectorAll('[data-testid^="modelo-"]')).toHaveLength(
      2,
    );
    expect(nombresLista()).toHaveLength(lista.length);
    // La misma estructura en TODAS: nombre, para qué sirve, datos, veredicto y botón.
    for (const t of document.body.querySelectorAll(
      '[data-testid="explorador-lista"] [data-testid^="modelo-"]',
    )) {
      expect(t.classList.contains('wc-tarjeta-tema')).toBe(true);
      expect(t.querySelector('.nombre')).not.toBeNull();
      expect(t.querySelector('.uso')).not.toBeNull();
      expect(t.querySelector('[data-testid="datos"]')).not.toBeNull();
      expect(t.querySelector('[data-testid="veredicto"]')).not.toBeNull();
      expect(t.querySelector('[data-testid="descargar"]')).not.toBeNull();
    }
  });

  it('el veredicto de cada tarjeta es el de su equipo: fluido, lento o no recomendado', async () => {
    await montar('ollama', api());
    const v = (n: string): string =>
      tarjeta(n).querySelector('[data-testid="veredicto"]')!.getAttribute('data-veredicto')!;
    expect(v('llama3.2:3b')).toBe('fluido');
    expect(v('llava:7b')).toBe('lento');
    expect(v('llama3.1:405b')).toBe('no');
    expect(tarjeta('llava:7b').textContent).toContain('Va, pero lento');
    expect(tarjeta('llama3.1:405b').textContent).toContain('No recomendado');
    expect(tarjeta('llama3.2:3b').textContent).toContain('Va fluido');
  });

  it('las descripciones de la red se muestran como texto: nunca como HTML', async () => {
    await montar('ollama', api());
    const t = tarjeta('malo:1b');
    expect(t.querySelector('img')).toBeNull();
    expect(t.querySelector('script')).toBeNull();
    expect(t.textContent).toContain('<img src=x onerror=');
    expect((window as unknown as { __xss?: number }).__xss).toBeUndefined();
    expect(q('explorador')!.querySelector('img')).toBeNull();
  });

  it('los filtros se combinan; «Cabe en mi equipo» deja fuera lo que no cabe', async () => {
    await montar('ollama', api());
    q('filtro-codigo')!.click();
    await esperar();
    expect(nombresLista()).toEqual(['qwen2.5-coder:7b']);
    q('filtro-codigo')!.click();
    q('filtro-embeddings')!.click();
    await esperar();
    expect(nombresLista()).toEqual(['nomic-embed-text']);
    q('filtro-embeddings')!.click();
    q('filtro-conversar')!.click();
    await esperar();
    expect(nombresLista()).not.toContain('nomic-embed-text');
    q('filtro-cabe')!.click();
    await esperar();
    expect(nombresLista()).not.toContain('llama3.1:405b');
    expect(nombresLista()).toContain('llava:7b');
    q('filtro-vision')!.click();
    await esperar();
    expect(nombresLista()).toEqual(['llava:7b']);
    expect(q('filtro-vision')!.getAttribute('aria-pressed')).toBe('true');
  });

  it('ordena por popularidad (por omisión) y ofrece ordenar por tamaño', async () => {
    await montar('ollama', api());
    expect(nombresLista().slice(0, 3)).toEqual([
      'llama3.2:3b',
      'nomic-embed-text',
      'qwen2.5-coder:7b',
    ]);
    expect(q('explorador-orden')).not.toBeNull();
  });

  it('un nombre que no está en el catálogo da una tarjeta «Fuera del catálogo» con el tamaño real', async () => {
    vi.useFakeTimers();
    const tarjetaNombreLibre = vi.fn(async (n: string) =>
      entrada(n, { bytes: 3.3 * GB, capacidades: [] }),
    );
    await montar('ollama', api({ tarjetaNombreLibre }));
    const campo = document.body.querySelector<HTMLInputElement>('#explorador-texto')!;
    campo.value = 'gemma3:4b';
    campo.dispatchEvent(new Event('input', { bubbles: true }));
    await esperar();
    await vi.advanceTimersByTimeAsync(600);
    await esperar();
    expect(tarjetaNombreLibre).toHaveBeenCalledWith('gemma3:4b');
    const libre = q('explorador-libre')!;
    expect(libre.querySelector('[data-testid="fuera-de-catalogo"]')!.textContent).toContain(
      'Fuera del catálogo',
    );
    expect(libre.textContent).toContain('capacidades se conocerán tras descargarlo');
    expect(libre.textContent).toMatch(/3[.,]\d GB/);
    // Un nombre que SÍ está en el catálogo no da tarjeta aparte.
    campo.value = 'llama3.2:3b';
    campo.dispatchEvent(new Event('input', { bubbles: true }));
    await esperar();
    await vi.advanceTimersByTimeAsync(600);
    await esperar();
    expect(q('explorador-libre')).toBeNull();
    expect(nombresLista()).toEqual(['llama3.2:3b']);
  });

  it('«Fuera del catálogo» no aparece mientras se escribe un nombre parcial con resultados y va después de la lista', async () => {
    vi.useFakeTimers();
    const tarjetaNombreLibre = vi.fn(async (n: string) => entrada(n, { capacidades: [] }));
    await montar('ollama', api({ tarjetaNombreLibre }));
    const campo = document.body.querySelector<HTMLInputElement>('#explorador-texto')!;
    const escribir = async (v: string): Promise<void> => {
      campo.value = v;
      campo.dispatchEvent(new Event('input', { bubbles: true }));
      await esperar();
      await vi.advanceTimersByTimeAsync(600);
      await esperar();
    };
    await escribir('llama');
    expect(q('explorador-libre-bloque')).toBeNull();
    expect(tarjetaNombreLibre).not.toHaveBeenCalled();
    await escribir('zzmodelo');
    const bloque = q('explorador-libre-bloque')!;
    expect(bloque.textContent).toContain('¿No está en la lista? Descargar por nombre exacto');
    const lista = q('explorador-lista');
    if (lista) {
      expect(lista.compareDocumentPosition(bloque) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
  });

  it('«Descargar» descarga directo (sin preguntar) un modelo pequeño con disco de sobra', async () => {
    const { ia } = await montar('ollama', api());
    boton('llama3.2:3b', 'descargar').click();
    await esperar();
    expect(ia.descargar).toHaveBeenCalledWith('llama3.2:3b');
    expect(q('confirmar')).toBeNull();
  });

  it('el avance sale DENTRO de la tarjeta y se puede cancelar desde ella', async () => {
    let soltar!: () => void;
    const descargar = vi.fn(() => new Promise<void>((r) => (soltar = r)));
    const { emitir, ia } = await montar('ollama', api({ descargar }));
    boton('llama3.2:3b', 'descargar').click();
    await esperar();
    emitir({
      modelo: 'llama3.2:3b',
      estado: 'pulling abc',
      completado: 500_000_000,
      total: 2_000_000_000,
      general: {
        completado: 500_000_000,
        total: 2_000_000_000,
        bytesPorSegundo: 10_000_000,
        segundosRestantes: 150,
      },
    });
    await esperar();
    const t = tarjeta('llama3.2:3b');
    expect(t.querySelector('[role="progressbar"]')).not.toBeNull();
    expect(t.querySelector('[data-testid="progreso-texto"]')!.textContent).toMatch(/\d/);
    boton('llama3.2:3b', 'cancelar').click();
    await esperar();
    expect(ia.cancelar).toHaveBeenCalledWith('llama3.2:3b');
    soltar();
    await esperar();
  });

  it('una descarga en curso sigue a la vista y primera aunque los filtros la dejarían fuera', async () => {
    const descargar = vi.fn(() => new Promise<void>(() => undefined));
    await montar('ollama', api({ descargar }));
    // 405b no cabe en el disco (243 GB > 200 GB): no se deja descargar.
    expect(q('sin-espacio')).not.toBeNull();
    expect(boton('llama3.1:405b', 'descargar').disabled).toBe(true);
    boton('llama3.2:3b', 'descargar').click();
    await esperar();
    q('filtro-codigo')!.click();
    await esperar();
    expect(nombresLista()[0]).toBe('llama3.2:3b');
    expect(nombresLista()).toContain('qwen2.5-coder:7b');
  });

  it('pasa de 4 GB: pregunta en la propia tarjeta y solo descarga al confirmar', async () => {
    const { ia } = await montar('ollama', api());
    boton('qwen2.5-coder:7b', 'descargar').click();
    await esperar();
    expect(ia.descargar).not.toHaveBeenCalled();
    expect(
      tarjeta('qwen2.5-coder:7b').querySelector('[data-testid="confirmar"]')!.textContent,
    ).toMatch(/4[.,]\d.*GB/);
    boton('qwen2.5-coder:7b', 'confirmar-si').click();
    await esperar();
    expect(ia.descargar).toHaveBeenCalledWith('qwen2.5-coder:7b');
  });

  it('con el disco justo pregunta aunque el modelo sea pequeño', async () => {
    const { ia } = await montar(
      'ollama',
      api({
        explorarOllama: vi.fn(async () =>
          datosOllama({ equipo: { ...datosOllama().equipo, libreBytes: 6 * GB } }),
        ),
      }),
    );
    boton('llama3.2:3b', 'descargar').click();
    await esperar();
    expect(ia.descargar).not.toHaveBeenCalled();
    expect(tarjeta('llama3.2:3b').querySelector('[data-testid="confirmar"]')).not.toBeNull();
  });

  it('un modelo ya instalado dice «Instalado» y no ofrece descargar', async () => {
    await montar('ollama', api(), { instalados: ['llama3.2:3b', 'qwen2.5-coder:7b:latest'] });
    expect(tarjeta('llama3.2:3b').querySelector('[data-testid="instalado"]')).not.toBeNull();
    expect(tarjeta('llama3.2:3b').querySelector('[data-testid="descargar"]')).toBeNull();
  });

  it('el catálogo dice de cuándo es y «Actualizar catálogo» lo renueva', async () => {
    const actualizarCatalogo = vi.fn(async () =>
      datosOllama({
        catalogo: {
          fecha: '2026-12-09',
          origen: 'actualizado',
          antiguedadDias: 0,
          familias: 240,
          archivoDescartado: false,
        },
      }),
    );
    await montar('ollama', api({ actualizarCatalogo }));
    expect(q('explorador-catalogo')!.textContent).toContain('hace 5 d');
    (q('explorador-actualizar') as HTMLButtonElement).click();
    await esperar();
    expect(q('explorador-catalogo-resultado')!.textContent).toContain('Catálogo actualizado');
    expect(q('explorador-catalogo')!.textContent).toContain('hace 0 d');
  });

  it('si no se puede actualizar sigue el catálogo que había y dice qué tan viejo es', async () => {
    const actualizarCatalogo = vi.fn(async () => {
      throw Object.assign(new Error('x'), { codigo: 'ia.catalogo_sin_red' });
    });
    const { el } = await montar('ollama', api({ actualizarCatalogo }));
    (q('explorador-actualizar') as HTMLButtonElement).click();
    await esperar();
    const r = q('explorador-catalogo-resultado')!;
    expect(r.textContent).toContain('No se pudo actualizar el catálogo');
    expect(r.textContent).toContain('hace 5 d');
    expect(nombresLista()).toHaveLength(lista.length);
    expect(el.querySelector('[data-testid="explorador-error"]')).toBeNull();
  });

  it('si el catálogo no carga, lo dice con «Reintentar» y no rompe la pantalla', async () => {
    const explorarOllama = vi
      .fn()
      .mockRejectedValueOnce(new Error('roto'))
      .mockResolvedValueOnce(datosOllama());
    await montar('ollama', { ia: { explorarOllama } });
    expect(q('explorador-error')).not.toBeNull();
    (q('explorador-error')!.querySelector('button') as HTMLButtonElement).click();
    await esperar();
    expect(q('explorador-error')).toBeNull();
    expect(nombresLista()).toHaveLength(lista.length);
  });

  it('sin resultados lo dice', async () => {
    await montar('ollama', api());
    q('filtro-embeddings')!.click();
    q('filtro-vision')!.click();
    await esperar();
    expect(q('explorador-vacio')).not.toBeNull();
  });

  it('pagina el catálogo grande con «Mostrar más»', async () => {
    const muchas = Array.from({ length: 60 }, (_, i) =>
      entrada(`m${i}:1b`, { popularidad: 100 - i }),
    );
    await montar(
      'ollama',
      api({
        explorarOllama: vi.fn(async () => datosOllama({ entradas: muchas, recomendados: [] })),
      }),
    );
    expect(nombresLista()).toHaveLength(24);
    (q('explorador-mas') as HTMLButtonElement).click();
    await esperar();
    expect(nombresLista()).toHaveLength(48);
  });
});

describe('Explorador de modelos (LM Studio)', () => {
  const gguf = (repo: string, extra: Partial<EntradaExplorador> = {}): EntradaExplorador => {
    const v = entrada(repo).veredicto;
    return entrada(repo, {
      familia: repo.split('/')[1]!.replace('-GGUF', ''),
      descripcion: '',
      bytes: 2.5 * GB,
      cuantizaciones: [
        { nombre: 'Q4_K_M', bytes: 2.5 * GB, memoriaBytes: 4 * 1024 ** 3, veredicto: v },
        {
          nombre: 'Q8_0',
          bytes: 4.3 * GB,
          memoriaBytes: 6 * 1024 ** 3,
          veredicto: { ...v, nivel: 'lento' },
        },
      ],
      cuantizacionPorDefecto: 'Q4_K_M',
      ...extra,
    });
  };
  const datos = (): ExploradorLmStudioDatos => ({
    equipo: datosOllama().equipo,
    entradas: [gguf('lmstudio-community/Qwen3-4B-GGUF')],
    recomendados: [],
    autores: ['lmstudio-community'],
  });

  it('muestra las MISMAS tarjetas, con su selector de cuantización y el peso de cada una', async () => {
    const explorarLmStudio = vi.fn(async () => datos());
    await montar('lmstudio', { ia: { explorarLmStudio } });
    expect(explorarLmStudio).toHaveBeenCalledWith('', ['lmstudio-community']);
    const t = tarjeta('lmstudio-community/Qwen3-4B-GGUF');
    expect(t.classList.contains('wc-tarjeta-tema')).toBe(true);
    expect(t.querySelector('[data-testid="veredicto"]')).not.toBeNull();
    expect(t.textContent).toContain('Cuantización');
    expect(t.textContent).toContain('Q4_K_M');
    expect(q('explorador-filtros')).not.toBeNull();
    expect(q('explorador-autores')).not.toBeNull();
  });

  it('el campo busca en Hugging Face tras una pausa, con los autores escritos', async () => {
    vi.useFakeTimers();
    const explorarLmStudio = vi.fn(async () => datos());
    await montar('lmstudio', { ia: { explorarLmStudio } });
    const campo = document.body.querySelector<HTMLInputElement>('#explorador-texto')!;
    campo.value = 'qwen3';
    campo.dispatchEvent(new Event('input', { bubbles: true }));
    await esperar();
    expect(explorarLmStudio).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(600);
    await esperar();
    expect(explorarLmStudio).toHaveBeenLastCalledWith('qwen3', ['lmstudio-community']);
  });

  it('«Descargar» pide a lms la cuantización elegida y la barra va en la tarjeta', async () => {
    let soltar!: () => void;
    const lmStudioDescargar = vi.fn(() => new Promise<void>((r) => (soltar = r)));
    const { emitir } = await montar('lmstudio', {
      ia: {
        explorarLmStudio: vi.fn(async () => datos()),
        lmStudioDescargar,
        lmStudioCancelar: vi.fn(async () => true),
      },
    });
    boton('lmstudio-community/Qwen3-4B-GGUF', 'descargar').click();
    await esperar();
    expect(lmStudioDescargar).toHaveBeenCalledWith(
      'lmstudio-community/Qwen3-4B-GGUF',
      'Q4_K_M',
      2.5 * GB,
    );
    emitir({
      modelo: 'lmstudio-community/Qwen3-4B-GGUF@Q4_K_M',
      estado: 'pulling',
      completado: 1_250_000_000,
      total: 2_500_000_000,
      general: {
        completado: 1_250_000_000,
        total: 2_500_000_000,
        bytesPorSegundo: 5_000_000,
        segundosRestantes: 250,
      },
    });
    await esperar();
    const t = tarjeta('lmstudio-community/Qwen3-4B-GGUF');
    expect(t.querySelector('[role="progressbar"]')).not.toBeNull();
    expect(t.querySelector('[data-testid="cancelar"]')).not.toBeNull();
    soltar();
    await esperar();
  });

  it('si Hugging Face no responde lo dice sin romper la pantalla', async () => {
    await montar('lmstudio', {
      ia: {
        explorarLmStudio: vi.fn(async () => {
          throw new Error('x');
        }),
      },
    });
    expect(q('explorador-error')!.textContent).toContain('Hugging Face');
    expect(q('explorador-filtros')).not.toBeNull();
  });
});
