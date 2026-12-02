import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { SELECTOR_CONTROLES, tapaAlgunControl } from '../src/renderer/utilidades/arrastreLobo';

// QA final (I5): a 1024 px Lobo tapaba el «⋯» de un problema en Inicio y «Encender» de
// Meilisearch. Si queda encima de un control, se vuelve casi transparente y deja pasar el clic.
const caja = (left: number, top: number, w: number, h: number) => ({
  left,
  top,
  right: left + w,
  bottom: top + h,
  width: w,
  height: h,
});

describe('Lobo no tapa controles', () => {
  const lobo = caja(950, 780, 56, 56);
  it('detecta un botón debajo y no cuenta los que no se cruzan ni los ocultos', () => {
    expect(tapaAlgunControl(lobo, [caja(960, 790, 80, 28)])).toBe(true);
    expect(tapaAlgunControl(lobo, [caja(800, 790, 100, 28)])).toBe(false);
    expect(tapaAlgunControl(lobo, [caja(960, 790, 0, 0)])).toBe(false);
    expect(tapaAlgunControl(lobo, [])).toBe(false);
  });

  it('solo mira controles del contenido y, al taparlos, deja pasar el clic', () => {
    expect(SELECTOR_CONTROLES.startsWith('.contenido-interno')).toBe(true);
    const vue = readFileSync(
      path.join(__dirname, '..', 'src', 'renderer', 'componentes', 'Lobo.vue'),
      'utf8',
    );
    expect(vue).toMatch(/\.lobo\.tapa\s*\{[^}]*pointer-events:\s*none/);
    expect(vue).toContain('tapaAlgunControl(caja, controles)');
  });
});
