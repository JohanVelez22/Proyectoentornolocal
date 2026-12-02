import { describe, expect, it } from 'vitest';
import { clasificarModelo } from '../src/equipo/modelosIa';
import {
  capacidadesDe,
  etiquetaModelo,
  etiquetarCompatibilidad,
} from '../src/equipo/etiquetasModelo';
import { equipoDesconocido, type InfoEquipo } from '../src/equipo/tipos';

const GIB = 1024 ** 3;

function equipo(ramGiB: number | null, vramGiB: number | null = null): InfoEquipo {
  const e = equipoDesconocido();
  if (ramGiB !== null) e.ram.totalBytes = ramGiB * GIB;
  if (vramGiB !== null) {
    e.gpus = [{ nombre: 'GPU', vramBytes: vramGiB * GIB, origenVram: 'registro' }];
  }
  return e;
}
const modelo = (gib: number) => ({ nombre: 'x', tamanoBytes: Math.round(gib * GIB) });

describe('etiqueta de un modelo según el equipo (G2l)', () => {
  it('Liviano: el modelo usa poca memoria del equipo', () => {
    // 3 GiB de pesos en 32 GiB de RAM: necesario ≈ 3,8 GiB de 28 útiles.
    expect(etiquetaModelo(clasificarModelo(modelo(3), equipo(32)))).toBe('liviano');
  });
  it('Recomendado: cabe con holgura y aprovecha el equipo', () => {
    // 4,4 GiB en 16 GiB de RAM (12 útiles): ≈ 5,3 / 12.
    expect(etiquetaModelo(clasificarModelo(modelo(4.4), equipo(16)))).toBe('recomendado');
  });
  it('Equilibrado: cabe bien pero usa buena parte de la memoria', () => {
    // 2 GiB en 8 GiB de RAM (4 útiles): ≈ 2,7 / 4.
    expect(etiquetaModelo(clasificarModelo(modelo(2), equipo(8)))).toBe('equilibrado');
  });
  it('Pesado: cabe pero justo o con la CPU al límite', () => {
    expect(etiquetaModelo(clasificarModelo(modelo(8), equipo(32)))).toBe('pesado');
  });
  it('Difícil en este equipo: no cabe', () => {
    expect(etiquetaModelo(clasificarModelo(modelo(40), equipo(16)))).toBe('dificil');
  });
  it('con tarjeta gráfica cuenta la VRAM; sin datos del equipo o del tamaño no hay etiqueta', () => {
    expect(etiquetaModelo(clasificarModelo(modelo(4.4), equipo(8, 24)))).toBe('liviano');
    expect(etiquetaModelo(clasificarModelo(modelo(4), equipo(null)))).toBeNull();
    expect(
      etiquetaModelo(clasificarModelo({ nombre: 'x', tamanoBytes: null }, equipo(16))),
    ).toBeNull();
  });
});

describe('capacidades de un modelo, de una tabla conocida (G2l)', () => {
  it('reconoce familias por su nombre, con o sin etiqueta de tamaño', () => {
    expect(capacidadesDe('qwen2.5-coder:7b')).toEqual(['herramientas', 'codigo', 'contextoLargo']);
    expect(capacidadesDe('llava:13b')).toEqual(['vision']);
    expect(capacidadesDe('nomic-embed-text:latest')).toEqual(['embeddings']);
    // La biblioteca de Ollama anuncia «tools» y «thinking» en deepseek-r1 (consultada el 2026-12-02).
    expect(capacidadesDe('deepseek-r1:8b')).toEqual(['herramientas', 'razonamiento']);
    expect(capacidadesDe('gemma3:4b')).toEqual(['vision', 'contextoLargo']);
    expect(capacidadesDe('LLAMA3.2')).toEqual(['herramientas', 'contextoLargo']);
  });
  it('usa el prefijo más largo: llama3.2-vision no es llama3.2', () => {
    expect(capacidadesDe('llama3.2-vision:11b')).toEqual(['vision']);
  });
  it('un modelo que no está en la tabla no inventa capacidades', () => {
    expect(capacidadesDe('mi-modelo-propio:1b')).toEqual([]);
  });
  it('etiquetarCompatibilidad añade etiqueta y capacidades sin tocar lo demás', () => {
    const c = clasificarModelo({ nombre: 'qwen2.5-coder', tamanoBytes: 4.7e9 }, equipo(16));
    const r = etiquetarCompatibilidad(c);
    expect(r.nivel).toBe(c.nivel);
    expect(r.etiqueta).toBe('recomendado');
    expect(r.capacidades).toContain('codigo');
  });
});
