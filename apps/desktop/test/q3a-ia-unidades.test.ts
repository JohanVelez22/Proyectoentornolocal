import { IDS_AGENTE } from '@pel/core';
import { describe, expect, it } from 'vitest';
import { APPS_AGENTES_GUI } from '../../../packages/core/src/plataforma/appsWingetWin';
import { FAMILIAS_INCLUIDAS } from '../../../packages/core/src/ia/catalogoOllamaDatos';
import { diccionarios } from '../src/renderer/i18n';
import { DESCRIPCIONES_FAMILIA } from '../src/renderer/i18n/descripcionesModelos';
import {
  contarTamanos,
  descripcionLocalizada,
  familiaDelCatalogo,
} from '../src/renderer/utilidades/descripcionModelo';
import { nombreLibreOfrecido } from '../src/renderer/utilidades/explorador';
import { GUIAS_NUBE } from '../src/renderer/utilidades/ia';
import { claveLogoDe, logoDe } from '../src/renderer/utilidades/logosTecnologia';
import type { EntradaExplorador } from '../src/shared/api';

const entrada = (nombre: string, extra: Partial<EntradaExplorador> = {}): EntradaExplorador =>
  ({
    nombre,
    familia: nombre.split(':')[0]!,
    descripcion: '',
    categoria: 'general',
    capacidades: [],
    bytes: 1e9,
    estimado: false,
    memoriaBytes: 2e9,
    popularidad: 1,
    veredicto: { nivel: 'fluido' },
    ...extra,
  }) as EntradaExplorador;

describe('Logos de los agentes (IA › Agentes)', () => {
  const conLogo = [
    'claude-code',
    'gemini-cli',
    'qwen-code',
    'copilot-cli',
    'opencode',
    'antigravity',
  ];
  it.each(conLogo)('el agente «%s» muestra su logo de marca', (id) => {
    expect(IDS_AGENTE).toContain(id);
    expect(logoDe(id)?.tipo).toBe('marca');
  });

  it('Codex y Hermes Agent no tienen logo en Simple Icons: la tarjeta usa su icono genérico', () => {
    expect(claveLogoDe('codex')).toBeNull();
    expect(claveLogoDe('hermes')).toBeNull();
  });

  it('cada agente con interfaz (winget) y LM Studio tienen logo', () => {
    for (const app of [...APPS_AGENTES_GUI, 'lmstudio']) {
      expect(logoDe(app)?.tipo, app).toBe('marca');
    }
  });

  it('lo desconocido cae al genérico (null) sin romper', () => {
    expect(claveLogoDe('un-agente-nuevo')).toBeNull();
  });
});

describe('Descripciones de modelos en el idioma de la interfaz', () => {
  it('cada familia del catálogo incluido tiene su par español/inglés de 140 caracteres o menos', () => {
    const faltan = FAMILIAS_INCLUIDAS.filter((f) => !(f.n in DESCRIPCIONES_FAMILIA)).map(
      (f) => f.n,
    );
    expect(faltan).toEqual([]);
    for (const [n, [es, en]] of Object.entries(DESCRIPCIONES_FAMILIA)) {
      expect(es.length, `${n} es`).toBeLessThanOrEqual(140);
      expect(en.length, `${n} en`).toBeLessThanOrEqual(140);
      expect(es.trim(), n).not.toBe('');
      expect(en.trim(), n).not.toBe('');
    }
  });

  it('no hay descripciones de familias que el catálogo no tiene', () => {
    const nombres = new Set(FAMILIAS_INCLUIDAS.map((f) => f.n));
    expect(Object.keys(DESCRIPCIONES_FAMILIA).filter((n) => !nombres.has(n))).toEqual([]);
  });

  it('reconoce la familia de una entrada de Ollama y de un repositorio de Hugging Face', () => {
    expect(familiaDelCatalogo('llama3.2')).toBe('llama3.2');
    expect(familiaDelCatalogo('llama3.2:3b')).toBe('llama3.2');
    expect(familiaDelCatalogo('lmstudio-community/Qwen3-4B-Instruct-2507-GGUF')).toBe('qwen3');
    expect(familiaDelCatalogo('lmstudio-community/gemma-3-12b-it-GGUF')).toBe('gemma3');
    expect(familiaDelCatalogo('Llama-3.2-3B-Instruct-GGUF')).toBe('llama3.2');
    expect(familiaDelCatalogo('DeepSeek-R1-Distill-Qwen-7B-GGUF')).toBe('deepseek-r1');
    expect(familiaDelCatalogo('algo-que-no-existe')).toBeNull();
    expect(familiaDelCatalogo('')).toBeNull();
  });

  const etiquetas = { uso: 'Para conversar', tamanos: (n: number) => `${n} tamaños` };
  const e = entrada('llama3.2:3b', {
    descripcion: "Meta's Llama 3.2 goes small with 1B and 3B models.",
  });

  it('en español muestra la descripción escrita a mano y deja la original aparte', () => {
    const d = descripcionLocalizada(e, 'es', 2, etiquetas);
    expect(d.origen).toBe('curada');
    expect(d.texto).toBe(DESCRIPCIONES_FAMILIA['llama3.2']![0]);
    expect(d.original).toBe(e.descripcion);
  });

  it('en inglés muestra la escrita a mano en inglés y no ofrece «original» (ya es inglés)', () => {
    const d = descripcionLocalizada(e, 'en', 2, etiquetas);
    expect(d.texto).toBe(DESCRIPCIONES_FAMILIA['llama3.2']![1]);
    expect(d.original).toBeNull();
  });

  it('en otros idiomas arma un resumen con lo ya traducido y deja la original disponible', () => {
    const d = descripcionLocalizada(e, 'ja', 7, { uso: '会話向け', tamanos: (n) => `${n} サイズ` });
    expect(d).toMatchObject({
      origen: 'resumen',
      texto: '会話向け · 7 サイズ',
      original: e.descripcion,
    });
    // Con un solo tamaño no se habla de tamaños.
    expect(descripcionLocalizada(e, 'ja', 1, etiquetas).texto).toBe('Para conversar');
  });

  it('una familia desconocida: en inglés, la original; en español, el resumen (no inglés suelto)', () => {
    const x = entrada('rareza:1b', { descripcion: 'Some brand new model.' });
    expect(descripcionLocalizada(x, 'en', 1, etiquetas)).toMatchObject({
      origen: 'original',
      texto: 'Some brand new model.',
      original: null,
    });
    const es = descripcionLocalizada(x, 'es', 3, etiquetas);
    expect(es.origen).toBe('resumen');
    expect(es.original).toBe('Some brand new model.');
  });

  it('un nombre suelto sin descripción ni familia conocida no inventa un resumen', () => {
    const x = entrada('mi/modelo:1b', { descripcion: '' });
    expect(descripcionLocalizada(x, 'de', 1, etiquetas).texto).toBe('');
  });

  it('el mapa de familias vale para LM Studio (repositorio → familia)', () => {
    const lm = entrada('lmstudio-community/Qwen3-4B-GGUF', { familia: 'Qwen3-4B-GGUF' });
    expect(descripcionLocalizada(lm, 'es', 1, etiquetas).texto).toBe(
      DESCRIPCIONES_FAMILIA['qwen3']![0],
    );
  });

  it('cuenta los tamaños por familia', () => {
    const m = contarTamanos([
      entrada('qwen3:0.6b'),
      entrada('qwen3:8b'),
      entrada('Qwen3:32b', { familia: 'Qwen3' }),
      entrada('gemma3:4b'),
    ]);
    expect(m.get('qwen3')).toBe(3);
    expect(m.get('gemma3')).toBe(1);
  });
});

describe('«Fuera del catálogo»: solo cuando no hay resultados o el nombre es completo', () => {
  const lista = [
    entrada('deepseek-r1:7b'),
    entrada('deepseek-r1:14b'),
    entrada('deepseek-coder:6.7b'),
    entrada('qwen3:8b'),
    entrada('qwen3:32b'),
    entrada('llama3.2:3b'),
  ];

  it('mientras se escribe un nombre parcial (ya hay resultados) no se ofrece', () => {
    expect(nombreLibreOfrecido(lista, 'deeps')).toBeNull();
    expect(nombreLibreOfrecido(lista, 'qwen')).toBeNull();
    expect(nombreLibreOfrecido(lista, 'llama')).toBeNull();
  });

  it('sin ningún resultado parecido, sí', () => {
    expect(nombreLibreOfrecido(lista, 'zzmodelo')).toBe('zzmodelo');
    expect(nombreLibreOfrecido(lista, 'usuario/mi-modelo')).toBe('usuario/mi-modelo');
  });

  it('un familia:etiqueta completo que el catálogo no tiene se ofrece aunque haya resultados', () => {
    expect(nombreLibreOfrecido(lista, 'qwen3:0.6b-q4_K_M')).toBe('qwen3:0.6b-q4_K_M');
    expect(nombreLibreOfrecido(lista, 'qwen3:14b')).toBe('qwen3:14b');
  });

  it('un nombre que ya está (con o sin :latest), vacío o no válido, no', () => {
    expect(nombreLibreOfrecido(lista, 'qwen3:8b')).toBeNull();
    expect(
      nombreLibreOfrecido([entrada('nomic-embed-text:latest')], 'nomic-embed-text'),
    ).toBeNull();
    expect(nombreLibreOfrecido(lista, '   ')).toBeNull();
    expect(nombreLibreOfrecido(lista, 'nombre con espacios')).toBeNull();
    expect(nombreLibreOfrecido(lista, '../etc')).toBeNull();
  });
});

describe('«¿Cuál me conviene?» cubre todas las opciones, en los 16 idiomas', () => {
  const ids = [...GUIAS_NUBE.map((g) => g.id), 'omniroute', 'local'];
  const idiomas = [
    'es',
    'en',
    'pt',
    'fr',
    'de',
    'it',
    'ru',
    'zh',
    'ja',
    'ko',
    'hi',
    'tr',
    'id',
    'pl',
    'nl',
    'uk',
  ] as const;

  it.each(idiomas)('«%s» tiene una frase por cada guía, OmniRoute y los modelos locales', (l) => {
    const g = diccionarios[l].ia.guia;
    for (const id of ids) {
      const f = g.cuandoFilas[id as keyof typeof g.cuandoFilas];
      expect(f, `${l}.${id}`).toBeTruthy();
      expect(f.length, `${l}.${id}`).toBeGreaterThan(15);
    }
    expect(Object.keys(g.cuandoFilas).sort()).toEqual([...ids].sort());
    expect(g.cuandoOpcion).toBeTruthy();
    expect(g.cuandoSi).toBeTruthy();
    expect(g.cuandoLocalNombre).toBeTruthy();
  });

  it.each(idiomas)('«%s» renombra «Agregar proveedor» y explica para qué sirve', (l) => {
    const d = diccionarios[l];
    expect(d.ia.nube.agregar).toBeTruthy();
    expect(d.estadosVacios.iaNube.accion).toBe(d.ia.nube.agregar);
    expect(d.ia.nube.agregarAyuda.length).toBeGreaterThan(30);
  });

  it('en español el botón dice «Agregar proveedor propio»', () => {
    expect(diccionarios.es.ia.nube.agregar).toBe('Agregar proveedor propio');
    expect(diccionarios.es.ia.nube.agregarAyuda).toMatch(/guías/);
  });
});
