import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useIa } from '../src/renderer/stores/ia';
import { diccionarios } from '../src/renderer/i18n';

// F49 (cierre): con un Ollama instalado aparte, el Chat decía «Usando: Ollama · qwen (local)» y a
// la vez Inicio «Ollama sin instalar» y Modelos locales «Ollama no está instalado». Ahora se
// pregunta a Ollama también con el servicio propio apagado o sin instalar, y si responde se usa.
beforeEach(() => setActivePinia(createPinia()));

const fuente = (...p: string[]): string =>
  readFileSync(path.join(__dirname, '..', 'src', 'renderer', ...p), 'utf8');

function conApi(modelos: () => Promise<unknown>): void {
  (globalThis as unknown as { window: unknown }).window = {
    entorno: { ia: { modelos: vi.fn(modelos) } },
  };
}

describe('Ollama externo en el store de IA', () => {
  it('si responde, cuenta como externo y deja la lista cargada', async () => {
    conApi(async () => [{ nombre: 'qwen2.5-coder:latest', tamano: 1 }]);
    const ia = useIa();
    expect(await ia.sondearOllama()).toBe(true);
    expect(ia.ollamaExterno).toBe(true);
    expect(ia.modelos).toHaveLength(1);
    expect(ia.errorModelos).toBeNull();
  });

  it('si no responde, no es externo (y no inventa modelos)', async () => {
    conApi(async () => {
      throw new Error('ECONNREFUSED');
    });
    const ia = useIa();
    expect(await ia.sondearOllama()).toBe(false);
    expect(ia.ollamaExterno).toBe(false);
    expect(ia.modelos).toBeNull();
  });

  it('las vistas usan el estado externo antes de decir «sin instalar»', () => {
    const inicio = fuente('vistas', 'Inicio.vue');
    expect(inicio).toContain('ia.sondearOllama()');
    const tile = inicio.slice(inicio.indexOf('const tileIa'));
    expect(tile.indexOf('ollamaExterno.value')).toBeLessThan(tile.indexOf('ti.iaSinInstalar'));
    const vista = fuente('vistas', 'Ia.vue');
    expect(vista).toMatch(/const sinInstalar = computed\([\s\S]*?!externo\.value/);
    expect(vista).toContain(
      'const encendido = computed(() => servicioEncendido.value || externo.value)',
    );
    expect(vista).toContain('v-else-if="externo"');
  });

  it('con un Ollama ajeno la lista es de solo lectura: sin borrar ni descargar', () => {
    const vista = fuente('vistas', 'Ia.vue');
    expect(vista).toContain('<NTooltip v-if="!externo">');
    expect(vista).toContain(
      '<section v-if="servicioEncendido || descargas.length" class="bloque-ui">',
    );
    expect(vista).toContain('<form v-if="servicioEncendido" class="descargar"');
    expect(vista).toMatch(
      /function confirmarBorrar\(m: ModeloOllama\): void \{\s*if \(externo\.value\) return;/,
    );
    expect(vista).toMatch(
      /async function pedirDescarga\(\): Promise<void> \{\s*if \(externo\.value\) return;/,
    );
  });

  it('los textos nuevos existen en los 16 idiomas', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      const x = d as unknown as {
        iaLocal: { externo?: string };
        inicioExtra: { iaExterno?: string };
      };
      expect(x.iaLocal.externo, id).toBeTruthy();
      expect(x.inicioExtra.iaExterno, id).toBeTruthy();
    }
  });
});
