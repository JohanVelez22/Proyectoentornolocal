// @vitest-environment happy-dom
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PRESETS_COMPATIBLES as PRESETS_NUCLEO } from '../../../packages/core/src/ia/proveedores';
import GuiasNubeGratis from '../src/renderer/componentes/GuiasNubeGratis.vue';
import { diccionarios } from '../src/renderer/i18n';
import {
  FREE_LLM_API,
  GUIAS_NUBE,
  PRESETS_COMPATIBLES,
  urlBaseDeGuia,
  urlBaseValida,
} from '../src/renderer/utilidades/ia';
import {
  cumpleFiltro,
  filtrarEntradas,
  ordenarEntradas,
  preguntaAntesDeDescargar,
  type FiltroExplorador,
} from '../src/renderer/utilidades/explorador';
import type { EntradaExplorador } from '../src/shared/api';

/** Guías rápidas de la nube (tarjetas iguales) y lógica pura del explorador de modelos. */
const montados: { app: App; el: HTMLElement }[] = [];
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.innerHTML = '';
});

describe('guías de la nube', () => {
  it('cubren los ocho proveedores y cada una apunta a una plantilla real', () => {
    expect(GUIAS_NUBE.map((g) => g.id)).toEqual([
      'gemini',
      'groq',
      'openrouter',
      'cloudflare',
      'nvidia',
      'cerebras',
      'mistral',
      'huggingface',
    ]);
    // Primero las gratuitas, después las de prueba y al final las de pago.
    const orden = ['gratis', 'creditos', 'pago'];
    const pos = GUIAS_NUBE.map((g) => orden.indexOf(g.tipo));
    expect(pos).toEqual([...pos].sort());
    for (const g of GUIAS_NUBE) {
      const p = PRESETS_COMPATIBLES.find((x) => x.nombre === g.preset);
      expect(p, g.preset).toBeDefined();
      expect(PRESETS_NUCLEO.find((x) => x.nombre === g.preset)?.urlBase).toBe(p!.urlBase);
      expect(urlBaseDeGuia(g)).toBe(p!.urlBase);
      expect(g.claveUrl).toMatch(/^https:\/\//);
      expect(g.modelo.length).toBeGreaterThan(2);
      expect(g.verificado).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('las direcciones verificadas son las oficiales (https y sin consulta, salvo el marcador de Cloudflare)', () => {
    const url = (n: string): string => PRESETS_COMPATIBLES.find((p) => p.nombre === n)!.urlBase;
    expect(url('Google Gemini')).toBe('https://generativelanguage.googleapis.com/v1beta/openai/');
    expect(url('Groq')).toBe('https://api.groq.com/openai/v1');
    expect(url('OpenRouter')).toBe('https://openrouter.ai/api/v1');
    expect(url('Mistral')).toBe('https://api.mistral.ai/v1');
    expect(url('Cerebras')).toBe('https://api.cerebras.ai/v1');
    expect(url('Hugging Face')).toBe('https://router.huggingface.co/v1');
    expect(url('Cloudflare Workers AI')).toBe(
      'https://api.cloudflare.com/client/v4/accounts/ID_DE_CUENTA/ai/v1',
    );
    for (const g of GUIAS_NUBE) expect(urlBaseValida(urlBaseDeGuia(g)), g.preset).toBe(true);
  });

  it('revisión del 16-dic-2026: modelos vigentes, tipo real de cada capa y página oficial de la clave', () => {
    const g = (id: string) => GUIAS_NUBE.find((x) => x.id === id)!;
    // Groq retiró llama-3.3-70b-versatile (16-ago-2026) y OpenRouter ya no sirve su variante «:free».
    expect(g('groq').modelo).toBe('openai/gpt-oss-120b');
    expect(g('openrouter').modelo).toBe('openrouter/free');
    expect(g('gemini').modelo).toBe('gemini-flash-latest');
    expect(g('mistral').modelo).toBe('mistral-small-latest');
    // Mistral ya no da uso gratuito de la API y Cerebras da crédito de prueba con método de pago.
    expect(g('mistral').tipo).toBe('pago');
    expect(g('cerebras').tipo).toBe('creditos');
    expect(g('huggingface').tipo).toBe('pago');
    expect(g('nvidia').tipo).toBe('gratis');
    expect(g('huggingface').claveUrl).toBe(
      'https://huggingface.co/settings/tokens/new?ownUserPermissions=inference.serverless.write&tokenType=fineGrained',
    );
    expect(g('nvidia').claveUrl).toBe('https://build.nvidia.com/meta/llama-3_3-70b-instruct');
    for (const x of GUIAS_NUBE) expect(x.verificado, x.id).toBe('2026-12-16');
    expect(FREE_LLM_API.verificado).toBe('2026-12-16');
    for (const lista of [PRESETS_COMPATIBLES, PRESETS_NUCLEO]) {
      for (const n of ['Mistral', 'Cerebras']) {
        expect(lista.find((p) => p.nombre === n)!.gratis, n).toBeUndefined();
      }
    }
  });

  it('los textos de las guías no prometen lo que ya no existe, en los 16 idiomas', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      const x = d as unknown as {
        exploradorIa: { nube: { limites: Record<string, string> } };
        ia: { guia: { cuandoFilas: Record<string, string> } };
      };
      const lim = x.exploradorIa.nube.limites;
      const cua = x.ia.guia.cuandoFilas;
      expect(cua['groq'], id).toContain('gpt-oss-120b');
      expect(cua['groq'], id).not.toContain('Llama 3.3');
      expect(lim['openrouter'], id).toContain('openrouter/free');
      expect(lim['mistral'], id).toContain('Pro');
      expect(lim['mistral'], id).toContain('Team');
      expect(lim['cerebras'], id).toContain('30');
      expect(lim['huggingface'], id).toMatch(/USD 2|2 (USD|美元)/);
      expect(lim['nvidia'], id).toContain('build.nvidia.com');
    }
    const es = diccionarios['es'] as unknown as {
      exploradorIa: { nube: { limites: Record<string, string> } };
    };
    expect(es.exploradorIa.nube.limites['groq']).not.toContain('sin tarjeta');
    expect(es.exploradorIa.nube.limites['mistral']).toContain('ya no tiene uso gratuito');
  });

  it('GitHub Models no está: su API se retiró', () => {
    expect(PRESETS_COMPATIBLES.some((p) => /github/i.test(p.nombre))).toBe(false);
  });

  it('cada guía tiene su línea de límites en los 16 idiomas', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      const nube = (d as unknown as { exploradorIa: { nube: { limites: Record<string, string> } } })
        .exploradorIa.nube;
      for (const g of GUIAS_NUBE) {
        expect(nube.limites[g.id], `${id}.${g.id}`).toBeTruthy();
      }
    }
  });

  it('las tarjetas son idénticas, con enlace, dirección, modelo, fecha y el botón que rellena el formulario', async () => {
    const abrirUrl = vi.fn(async () => undefined);
    (window as unknown as { entorno: unknown }).entorno = { sistema: { abrirUrl } };
    const el = document.createElement('div');
    document.body.appendChild(el);
    const elegidas: string[] = [];
    const app = createApp({
      render: () =>
        h(NNotificationProvider, null, () =>
          h(NMessageProvider, null, () =>
            h(NDialogProvider, null, () =>
              h(GuiasNubeGratis, {
                omniUrl: 'http://127.0.0.1:20128/v1',
                omniAbierto: false,
                omniEstado: 'No instalado',
                onPlantilla: (n: string) => elegidas.push(n),
              }),
            ),
          ),
        ),
    });
    app.mount(el);
    montados.push({ app, el });
    await nextTick();
    const tarjetas = el.querySelectorAll('.guia-tarjeta');
    // Las ocho de la nube, «Free LLM API» (P11) y OmniRoute (17-dic), con la misma forma.
    expect(tarjetas).toHaveLength(10);
    for (const t of tarjetas) {
      expect(t.classList.contains('wc-tarjeta-tema')).toBe(true);
      expect(t.querySelector('h4')).not.toBeNull();
      expect(t.querySelector('.limites')!.textContent!.length).toBeGreaterThan(10);
      expect(t.querySelector('dl.datos')).not.toBeNull();
      expect(t.querySelector('small.tenue')).not.toBeNull();
      expect(t.querySelectorAll('.acciones > *')).toHaveLength(2);
    }
    const gemini = el.querySelector('[data-testid="guia-gemini"]')!;
    expect(gemini.textContent).toContain(
      'https://generativelanguage.googleapis.com/v1beta/openai/',
    );
    expect(gemini.textContent).toContain('gemini-flash-latest');
    (el.querySelector('[data-testid="guia-groq-plantilla"]') as HTMLButtonElement).click();
    expect(elegidas).toEqual(['Groq']);
    (el.querySelector('[data-testid="guia-openrouter-clave"]') as HTMLAnchorElement).click();
    expect(abrirUrl).toHaveBeenCalledWith('https://openrouter.ai/settings/keys');

    // P11: «Free LLM API» rellena su plantilla y avisa; lo gratuito lleva su advertencia.
    const free = el.querySelector('[data-testid="guia-free-llm-api"]')!;
    expect(free.querySelector('h4')!.textContent).toBe('Free LLM API');
    expect(free.querySelector('[data-testid="guia-free-url"]')!.textContent).toBe(
      'http://127.0.0.1:3001/v1',
    );
    expect(free.textContent).toContain('auto');
    expect(free.textContent).toContain('sus propias claves');
    (free.querySelector('[data-testid="guia-free-llm-api-plantilla"]') as HTMLElement).click();
    expect(elegidas).toEqual(['Groq', 'FreeLLMAPI']);
    (free.querySelector('[data-testid="guia-free-llm-api-repositorio"]') as HTMLElement).click();
    expect(abrirUrl).toHaveBeenCalledWith('https://github.com/tashfeenahmed/freellmapi');
    const aviso = el.querySelector('[data-testid="guias-aviso-gratis"]')!.textContent!;
    expect(aviso).toContain('límites');
    expect(aviso).toContain('mejorar sus modelos');
    expect(aviso).toContain('su propia clave');
    expect(el.querySelector('[data-testid="guia-gemini-entrena"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="guia-openrouter-entrena"]')).not.toBeNull();
    expect(el.querySelector('[data-testid="guia-groq-entrena"]')).toBeNull();
  });

  it('«Free LLM API» (P11): plantilla local con claves propias; SambaNova y Cohere con su dirección oficial', () => {
    const url = (lista: typeof PRESETS_COMPATIBLES, n: string): string | undefined =>
      lista.find((p) => p.nombre === n)?.urlBase;
    for (const lista of [PRESETS_COMPATIBLES, PRESETS_NUCLEO]) {
      expect(url(lista, FREE_LLM_API.preset)).toBe('http://127.0.0.1:3001/v1');
      expect(url(lista, 'SambaNova')).toBe('https://api.sambanova.ai/v1');
      expect(url(lista, 'Cohere')).toBe('https://api.cohere.ai/compatibility/v1');
    }
    expect(PRESETS_COMPATIBLES).toEqual(PRESETS_NUCLEO);
    expect(FREE_LLM_API.modelo).toBe('auto');
    expect(FREE_LLM_API.repositorio).toMatch(/^https:\/\/github\.com\//);
    for (const p of PRESETS_COMPATIBLES) expect(urlBaseValida(p.urlBase), p.nombre).toBe(true);
  });

  it('los textos de «Free LLM API» y sus avisos están en los 16 idiomas', () => {
    const base = Object.keys(
      (diccionarios['es'] as unknown as { p11d: { ia: Record<string, string> } }).p11d.ia,
    );
    expect(base).toHaveLength(6);
    for (const [id, d] of Object.entries(diccionarios)) {
      const ia = (d as unknown as { p11d: { ia: Record<string, string> } }).p11d.ia;
      expect(Object.keys(ia), id).toEqual(base);
      for (const [k, v] of Object.entries(ia)) expect(v.trim(), `${id}.${k}`).not.toBe('');
      expect(ia['freeTexto'], id).toContain('FreeLLMAPI');
    }
  });
});

const e = (
  nombre: string,
  extra: Partial<EntradaExplorador> = {},
  nivel: EntradaExplorador['veredicto']['nivel'] = 'fluido',
): EntradaExplorador => ({
  nombre,
  familia: nombre.split(':')[0]!,
  descripcion: '',
  categoria: 'general',
  capacidades: [],
  bytes: 1e9,
  estimado: false,
  memoriaBytes: 2e9,
  popularidad: 0,
  veredicto: { nivel, motivo: 'cabe-vram', memoria: 'vram', necesarioBytes: 1, disponibleBytes: 2 },
  ...extra,
});

describe('lógica del explorador', () => {
  const lista = [
    e('a', { capacidades: ['vision'], bytes: 5e9, popularidad: 1 }),
    e('b', { capacidades: ['embeddings'], bytes: 1e8, popularidad: 9 }),
    e('c', {
      categoria: 'codigo',
      capacidades: ['herramientas'],
      bytes: null as never,
      popularidad: 5,
    }),
    e('d', { descripcion: 'Modelo para PROGRAMAR', bytes: 3e9, popularidad: 5 }, 'no'),
  ];

  it('cada filtro mira lo suyo y «conversar» deja fuera los embeddings', () => {
    const f = (x: FiltroExplorador) => lista.filter((m) => cumpleFiltro(m, x)).map((m) => m.nombre);
    expect(f('vision')).toEqual(['a']);
    expect(f('embeddings')).toEqual(['b']);
    expect(f('codigo')).toEqual(['c']);
    expect(f('herramientas')).toEqual(['c']);
    expect(f('conversar')).toEqual(['a', 'c', 'd']);
    expect(f('cabe')).toEqual(['a', 'b', 'c']);
  });

  it('los filtros se combinan y el texto busca en nombre, familia y descripción', () => {
    expect(
      filtrarEntradas(lista, new Set<FiltroExplorador>(['conversar', 'cabe']), '').map(
        (m) => m.nombre,
      ),
    ).toEqual(['a', 'c']);
    expect(filtrarEntradas(lista, new Set(), 'programar').map((m) => m.nombre)).toEqual(['d']);
    expect(filtrarEntradas(lista, new Set<FiltroExplorador>(['vision', 'embeddings']), '')).toEqual(
      [],
    );
  });

  it('ordena por tamaño (sin dato al final) o por popularidad', () => {
    expect(ordenarEntradas(lista, 'tamano').map((m) => m.nombre)).toEqual(['b', 'd', 'a', 'c']);
    expect(ordenarEntradas(lista, 'popularidad').map((m) => m.nombre)).toEqual([
      'b',
      'c',
      'd',
      'a',
    ]);
    // No cambia la lista original.
    expect(lista.map((m) => m.nombre)).toEqual(['a', 'b', 'c', 'd']);
  });

  it('solo pregunta por más de 4 GB o disco justo, y no deja descargar lo que no cabe', () => {
    expect(preguntaAntesDeDescargar(2e9, 100e9)).toBe('ninguna');
    expect(preguntaAntesDeDescargar(4e9, 100e9)).toBe('ninguna');
    expect(preguntaAntesDeDescargar(4.1e9, 100e9)).toBe('grande');
    expect(preguntaAntesDeDescargar(2e9, 6e9)).toBe('disco');
    expect(preguntaAntesDeDescargar(2e9, 1e9)).toBe('sin-espacio');
    expect(preguntaAntesDeDescargar(null, null)).toBe('ninguna');
    expect(preguntaAntesDeDescargar(9e9, null)).toBe('grande');
  });
});
