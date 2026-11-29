import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { debeEnviarConIntro } from '../src/renderer/utilidades/clienteHttp';

// F7 (idea 6, I10 de la auditoría): zona de respuesta propia, Intro envía, atajo en <kbd> y barra
// lateral con colección e historial. Solo disposición: el envío, el guardado y el resto no cambian.
const RENDERER = path.join(__dirname, '..', 'src', 'renderer');
const fuente = (...p: string[]): string => readFileSync(path.join(RENDERER, ...p), 'utf8');
const vista = fuente('componentes', 'herramientas', 'ClienteHttp.vue');

const tecla = (extra: Record<string, unknown> = {}) => ({
  key: 'Enter',
  isComposing: false,
  shiftKey: false,
  ctrlKey: false,
  altKey: false,
  metaKey: false,
  target: { tagName: 'INPUT' },
  ...extra,
});

describe('Intro en la URL envía', () => {
  it('solo Intro solo, en un campo de una línea', () => {
    expect(debeEnviarConIntro(tecla())).toBe(true);
  });
  it('no con otra tecla, con modificadores (Ctrl+Intro ya lo gestiona la vista) ni en un textarea', () => {
    expect(debeEnviarConIntro(tecla({ key: 'a' }))).toBe(false);
    expect(debeEnviarConIntro(tecla({ shiftKey: true }))).toBe(false);
    expect(debeEnviarConIntro(tecla({ ctrlKey: true }))).toBe(false);
    expect(debeEnviarConIntro(tecla({ altKey: true }))).toBe(false);
    expect(debeEnviarConIntro(tecla({ metaKey: true }))).toBe(false);
    expect(debeEnviarConIntro(tecla({ target: { tagName: 'TEXTAREA' } }))).toBe(false);
    expect(debeEnviarConIntro(tecla({ target: null }))).toBe(false);
  });
  it('no mientras se compone con un IME (Intro confirma la palabra, no envía)', () => {
    expect(debeEnviarConIntro(tecla({ isComposing: true }))).toBe(false);
  });
  it('solo el campo de la URL lo usa', () => {
    const url = vista.slice(
      vista.indexOf('data-testid="http-url"') - 400,
      vista.indexOf('data-testid="http-url"') + 80,
    );
    expect(url).toContain('@keydown="alTeclaUrl"');
    expect(vista).not.toMatch(/data-testid="http-cuerpo-texto"[^>]*@keydown/);
  });
});

describe('atajo en <kbd>', () => {
  it('el botón Enviar lleva el atajo en una etiqueta kbd, no entre paréntesis', () => {
    expect(vista).toMatch(/<kbd class="atajo">Ctrl\+Enter<\/kbd>/);
    expect(vista).not.toContain('t.enviarAtajo');
  });
});

describe('zona de respuesta propia', () => {
  it('la respuesta va en su sección con título, separador de 1 px y al menos el 45 % del alto', () => {
    expect(vista).toMatch(/<section class="zona-respuesta"/);
    expect(vista).toContain('textos.clienteHttpUi.respuesta');
    expect(vista).toMatch(/\.zona-respuesta\s*\{[^}]*border-top:\s*1px solid/);
    expect(vista).toMatch(/\.zona-respuesta\s*\{[^}]*min-height:\s*45vh/);
    expect(vista).toMatch(/\.zona-titulo\s*\{[^}]*font-size:\s*var\(--wc-texto-sm\)/);
  });
  it('la respuesta no cuelga dentro de las pestañas de la petición', () => {
    const pestanas = vista.slice(
      vista.indexOf('<NTabs v-model:value="interna"'),
      vista.indexOf('</NTabs>', vista.indexOf('<NTabs v-model:value="interna"')),
    );
    expect(pestanas).not.toContain('PanelRespuesta');
    expect(vista).toContain('<PanelRespuesta');
  });
});

describe('barra lateral de colección e historial', () => {
  it('220 px, con Colección e Historial como listas; dentro de la petición solo quedan las pestañas subrayadas', () => {
    expect(vista).toMatch(/<aside class="lateral"/);
    expect(vista).toMatch(/grid-template-columns:\s*220px/);
    expect(vista).toContain('data-testid="http-coleccion"');
    expect(vista).toContain('data-testid="http-historial"');
    // Petición/Entornos son las únicas pestañas segmentadas de la zona principal.
    expect((vista.match(/type="segment"/g) ?? []).length).toBe(2);
  });
  it('mantiene las acciones de siempre: abrir, borrar, limpiar historial', () => {
    for (const a of [
      'abrir(p)',
      'borrarPeticion(p.id)',
      'limpiarHistorial',
      'abrir(h.peticion, true)',
    ]) {
      expect(vista, a).toContain(a);
    }
  });
});
