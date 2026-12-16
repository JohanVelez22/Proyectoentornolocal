import { describe, expect, it } from 'vitest';
import { capacidadesDe, esModeloEmbeddings } from '../src/equipo/etiquetasModelo';
import { GIB } from '../src/equipo/modelosIa';
import { equipoDesconocido, type InfoEquipo } from '../src/equipo/tipos';
import { FAMILIAS_INCLUIDAS } from '../src/ia/catalogoOllamaDatos';
import { NOMBRE_MODELO_OLLAMA } from '../src/ia/ollama';
import {
  discoNecesario,
  leerManifiestoIa,
  MANIFIESTO_IA,
  recomendarIa,
} from '../src/ia/recomendacionesIa';
import manifiestoCrudo from '../src/ia/recomendaciones.json' with { type: 'json' };

/** Primer arranque de la IA local (P6): manifiesto y recomendación por equipo. Sin red ni Ollama. */
function equipo(ramGb: number | null, vramGb: number | null = null, integrada = false): InfoEquipo {
  const e = equipoDesconocido();
  // Un equipo «de 16 GB» informa de algo menos: se prueba con el valor real típico.
  e.ram.totalBytes = ramGb === null ? null : Math.round(ramGb * GIB * 0.97);
  if (vramGb !== null) {
    e.gpus.push({
      nombre: integrada ? 'Intel UHD' : 'NVIDIA GeForce',
      vramBytes: vramGb * GIB,
      origenVram: integrada ? 'registro' : 'nvidia-smi',
      integrada,
    });
  }
  e.discos.push({ unidad: 'C:', totalBytes: 500e9, libreBytes: 200e9, tipo: 'nvme' });
  return e;
}
const rec = (e: InfoEquipo, libreBytes: number | null = 200e9, instalados: string[] = []) =>
  recomendarIa(MANIFIESTO_IA, e, { libreBytes, carpetaModelos: 'C:\\datos\\models', instalados });
const nivel = (r: ReturnType<typeof rec>, id: string) => r.niveles.find((n) => n.id === id)!;

describe('manifiesto de modelos recomendados', () => {
  it('nombres válidos para ollama pull, con peso, uso, idioma y mínimos de memoria', () => {
    expect(MANIFIESTO_IA.version).toBe(1);
    expect(MANIFIESTO_IA.niveles.map((n) => n.id)).toEqual(['ligero', 'equilibrado', 'potente']);
    for (const n of MANIFIESTO_IA.niveles) {
      const nombres = n.modelos.map((m) => m.nombre);
      expect(new Set(nombres).size, n.id).toBe(nombres.length);
      // Cada nivel trae con qué conversar y con qué buscar en documentos.
      expect(n.modelos.some((m) => m.uso === 'chat' && !m.alternativa)).toBe(true);
      expect(n.modelos.some((m) => m.uso === 'incrustaciones')).toBe(true);
      for (const m of n.modelos) {
        expect(NOMBRE_MODELO_OLLAMA.test(m.nombre), m.nombre).toBe(true);
        // Nunca las variantes de Apple (MLX) ni las de la nube.
        expect(m.nombre).not.toMatch(/mlx|cloud/);
        expect(m.bytes, m.nombre).toBeGreaterThan(100e6);
        expect(esModeloEmbeddings(m.nombre), m.nombre).toBe(m.uso === 'incrustaciones');
        // Zen-Pas y el Chat llaman a herramientas: el modelo para conversar tiene que saber.
        if (m.uso !== 'incrustaciones') {
          expect(m.herramientas, m.nombre).toBe(true);
          expect(capacidadesDe(m.nombre), m.nombre).toContain('herramientas');
        }
      }
    }
  });

  it('los pesos coinciden con el catálogo incluido cuando este trae la etiqueta', () => {
    let comprobados = 0;
    for (const m of MANIFIESTO_IA.niveles.flatMap((n) => n.modelos)) {
      const [familia, etiqueta] = m.nombre.split(':');
      const f = FAMILIAS_INCLUIDAS.find((x) => x.n === familia);
      const t = f?.t.find(([e]) => e === etiqueta) ?? (etiqueta ? undefined : f?.t[0]);
      if (!t || t[1] === 0) continue;
      comprobados++;
      expect(Math.abs(t[1] - m.bytes) / m.bytes, m.nombre).toBeLessThan(0.1);
    }
    expect(comprobados).toBeGreaterThanOrEqual(4);
  });

  it('cada nivel pide más memoria y más disco que el anterior', () => {
    const chats = MANIFIESTO_IA.niveles.map((n) =>
      n.modelos.find((m) => m.uso === 'chat' && !m.alternativa)!,
    );
    for (let i = 1; i < chats.length; i++) {
      expect(chats[i]!.ramMinGb).toBeGreaterThan(chats[i - 1]!.ramMinGb);
      expect(chats[i]!.bytes).toBeGreaterThan(chats[i - 1]!.bytes);
    }
  });

  it('un manifiesto que no cumple el esquema se rechaza con un error con código', () => {
    const copia = () => structuredClone(manifiestoCrudo) as Record<string, unknown>;
    const sinChat = copia() as { niveles: { modelos: { uso: string }[] }[] };
    sinChat.niveles[0]!.modelos = sinChat.niveles[0]!.modelos.filter((m) => m.uso !== 'chat');
    const nombreMalo = copia() as { niveles: { modelos: { nombre: string }[] }[] };
    nombreMalo.niveles[0]!.modelos[0]!.nombre = 'qwen; rm -rf /';
    for (const malo of [
      {},
      { ...copia(), version: 2 },
      { ...copia(), extra: 1 },
      sinChat,
      nombreMalo,
    ]) {
      expect(() => leerManifiestoIa(malo)).toThrowError(
        expect.objectContaining({ codigo: 'ia.catalogo_invalido' }),
      );
    }
    expect(leerManifiestoIa(copia()).niveles).toHaveLength(3);
  });
});

describe('recomendación por equipo', () => {
  it('8 GB sin tarjeta: nivel ligero', () => {
    const r = rec(equipo(8));
    expect(r.recomendado).toBe('ligero');
    expect(r.motivo).toBe('ram');
    expect(nivel(r, 'equilibrado').cabe).toBe(false);
    expect(nivel(r, 'ligero').modelos.every((m) => m.preseleccionado)).toBe(true);
  });

  it('16 GB sin tarjeta: equilibrado; la alternativa se ofrece sin marcar', () => {
    const r = rec(equipo(16));
    expect(r.recomendado).toBe('equilibrado');
    const n = nivel(r, 'equilibrado');
    expect(n.modelos.filter((m) => m.preseleccionado).map((m) => m.nombre)).toEqual([
      'qwen3.5:9b',
      'qwen2.5-coder:7b',
      'bge-m3',
    ]);
    expect(n.modelos.find((m) => m.nombre === 'gemma4:e4b')).toMatchObject({
      cabe: true,
      preseleccionado: false,
    });
    expect(n.bytes).toBe(6.6e9 + 4.7e9 + 1.2e9);
    expect(n.discoNecesarioBytes).toBe(discoNecesario(n.bytes, MANIFIESTO_IA.margenDisco));
    expect(nivel(r, 'potente').cabe).toBe(false);
  });

  it('8 GB de RAM con una tarjeta de 8 GB: equilibrado por la tarjeta', () => {
    const r = rec(equipo(8, 8));
    expect(r.recomendado).toBe('equilibrado');
    expect(r.motivo).toBe('vram');
    expect(r.vramBytes).toBe(8 * GIB);
  });

  it('16 GB con una tarjeta de 16 GB: potente, y lo que no cabe en ella queda sin marcar', () => {
    const r = rec(equipo(16, 16));
    expect(r.recomendado).toBe('potente');
    const n = nivel(r, 'potente');
    expect(n.modelos.find((m) => m.nombre === 'gpt-oss:20b')?.memoria).toBe('vram');
    expect(n.modelos.find((m) => m.nombre === 'qwen3-coder:30b')).toMatchObject({
      cabe: false,
      preseleccionado: false,
    });
  });

  it('32 GB sin tarjeta: potente completo', () => {
    const n = nivel(rec(equipo(32)), 'potente');
    expect(n.cabe).toBe(true);
    expect(n.modelos.filter((m) => !m.alternativa).every((m) => m.preseleccionado)).toBe(true);
  });

  it('la gráfica integrada no cuenta como VRAM', () => {
    const r = rec(equipo(8, 16, true));
    expect(r.vramBytes).toBeNull();
    expect(r.recomendado).toBe('ligero');
  });

  it('4 GB: ningún nivel cabe y se dice (para ofrecer la nube)', () => {
    const r = rec(equipo(4));
    expect(r.recomendado).toBeNull();
    expect(r.motivo).toBe('insuficiente');
    expect(r.niveles.every((n) => !n.cabe && n.bytes === 0)).toBe(true);
  });

  it('equipo sin leer: no se recomienda nada y el motivo es «desconocido»', () => {
    const r = rec(equipoDesconocido(), null);
    expect(r.recomendado).toBeNull();
    expect(r.motivo).toBe('desconocido');
    expect(r.niveles[0]!.cabeEnDisco).toBeNull();
  });

  it('el disco: lo marcado más el 10 % y 5 GB tiene que caber', () => {
    expect(discoNecesario(10e9, MANIFIESTO_IA.margenDisco)).toBe(16e9);
    expect(discoNecesario(0, MANIFIESTO_IA.margenDisco)).toBe(0);
    expect(nivel(rec(equipo(16), 18.7e9), 'equilibrado').cabeEnDisco).toBe(false);
    expect(nivel(rec(equipo(16), 18.8e9), 'equilibrado').cabeEnDisco).toBe(true);
  });

  it('lo ya descargado no se vuelve a marcar ni a contar («nombre» y «nombre:latest» son el mismo)', () => {
    const r = rec(equipo(16), 200e9, ['bge-m3:latest', 'QWEN3.5:9B']);
    const n = nivel(r, 'equilibrado');
    expect(n.modelos.filter((m) => m.instalado).map((m) => m.nombre)).toEqual([
      'qwen3.5:9b',
      'bge-m3',
    ]);
    expect(n.bytes).toBe(4.7e9);
  });

  it('el resumen del equipo es el de IA › Local (misma ficha)', () => {
    const r = rec(equipo(16, 8));
    expect(r.equipo.gpu).toMatchObject({ nombre: 'NVIDIA GeForce', integrada: false });
    expect(r.equipo.disco).toMatchObject({ unidad: 'C:', totalBytes: 500e9 });
    expect(r.equipo.libreBytes).toBe(200e9);
  });
});

describe('modelos de incrustaciones', () => {
  it('se reconocen por la familia aunque el nombre no lleve «embed»', () => {
    for (const n of ['bge-m3', 'bge-m3:567m', 'nomic-embed-text:latest', 'embeddinggemma']) {
      expect(esModeloEmbeddings(n), n).toBe(true);
    }
    for (const n of ['qwen3.5:9b', 'gpt-oss:20b', 'llama3.2']) {
      expect(esModeloEmbeddings(n), n).toBe(false);
    }
  });
});
