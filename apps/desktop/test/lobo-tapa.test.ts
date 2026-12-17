import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  apartarLobo,
  ASOMA_LOBO,
  HUECO_LOBO_BASE,
  huecoLobo,
  SELECTOR_CONTROLES,
  tapaAlgunControl,
} from '../src/renderer/utilidades/arrastreLobo';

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

describe('Hueco al final del contenido según dónde esté Lobo', () => {
  it('en su sitio de siempre (16 px del borde) basta el hueco base de 56 px', () => {
    expect(huecoLobo(16, 860)).toBe(HUECO_LOBO_BASE);
  });

  it('arrastrado más arriba en la mitad de abajo, el hueco crece lo justo para no tapar el final', () => {
    // Lobo de 136 a 192 px desde abajo; relleno = 32 + hueco ≥ 192 + 16.
    expect(huecoLobo(136, 860)).toBe(176);
    expect(32 + huecoLobo(136, 860)).toBeGreaterThanOrEqual(136 + 56 + 16);
  });

  it('en la mitad de arriba de la ventana no tapa el final: hueco base', () => {
    expect(huecoLobo(600, 860)).toBe(HUECO_LOBO_BASE);
  });

  it('Lobo.vue publica el hueco en --wc-hueco-lobo y el contenido lo usa como relleno', () => {
    const lobo = readFileSync(path.join(__dirname, '../src/renderer/componentes/Lobo.vue'), 'utf8');
    expect(lobo).toContain("'--wc-hueco-lobo'");
    const marco = readFileSync(
      path.join(__dirname, '../src/renderer/componentes/Marco.vue'),
      'utf8',
    );
    expect(marco).toContain('var(--wc-hueco-lobo)');
  });
});

describe('Lobo se aparta al borde cuando tapa contenido', () => {
  it('en la mitad derecha se desplaza hasta asomar 20 px por el borde (cabe en el relleno de 24)', () => {
    // Ventana de 1280: Lobo en su sitio (16 px del borde) empieza en x = 1208.
    const d = apartarLobo(1208, 56, 1280);
    expect(d).toBe(1280 - ASOMA_LOBO - 1208);
    expect(1208 + d).toBe(1280 - ASOMA_LOBO);
    expect(ASOMA_LOBO).toBeLessThan(24);
  });

  it('si lo dejaron en la mitad izquierda no se mueve (solo se vuelve transparente)', () => {
    expect(apartarLobo(100, 56, 1280)).toBe(0);
  });

  it('Lobo.vue mira también el contenido (no solo los controles) y vuelve al pasar el ratón o enfocarlo', () => {
    const lobo = readFileSync(path.join(__dirname, '../src/renderer/componentes/Lobo.vue'), 'utf8');
    expect(lobo).toContain('tapaContenido(r, caja)');
    expect(lobo).toContain('@pointerenter="alEntrarUso"');
    expect(lobo).toContain('@focusin="alEntrarUso"');
    expect(lobo).toMatch(/prefers-reduced-motion: reduce\) \{\s*\.lobo,/);
  });
});

describe('Lobo sobre contenido: mismo tamaño y sitio, solo translúcido (ronda usuario)', () => {
  it('no se encoge ni se desliza; se vuelve translúcido y el clic pasa solo sobre controles', () => {
    const v = readFileSync(
      path.join(__dirname, '..', 'src', 'renderer', 'componentes', 'Lobo.vue'),
      'utf8',
    );
    expect(v).not.toContain('translateX(${aparte}px)');
    expect(v).not.toContain('ESCALA_APARTADO');
    // Volvió a encogerse una vez (15 dic) y el usuario lo rechazó dos: ninguna regla lo transforma.
    const reglas = [
      ...v.matchAll(
        /^\.lobo(?:\.[\w-]+)*(?::[\w-]+(?:\([^)]*\))?)*[,\s]*(?:\.lobo[^{]*)?\{([^}]*)\}/gm,
      ),
    ];
    expect(reglas.length).toBeGreaterThan(3);
    for (const [todo, cuerpo] of reglas) expect(cuerpo, todo).not.toMatch(/transform|scale\s*:/);
    expect(v).toMatch(/\.lobo\.apartado\s*\{\s*opacity: 0\.4;/);
    expect(v).toMatch(/\.lobo\.tapa\s*\{[^}]*pointer-events: none/s);
    expect(v).toContain('aparte.value = solapa && !sobreControl ? 1 : 0;');
  });
});
