import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { HUECO_LOBO_BASE, huecoLobo } from '../src/renderer/utilidades/arrastreLobo';

// QA final (I5): a 1024 px Lobo tapaba el «⋯» de un problema en Inicio y «Encender» de
// Meilisearch. Si queda encima de un control, se vuelve casi transparente y deja pasar el clic.
const leerLobo = (): string =>
  readFileSync(path.join(__dirname, '..', 'src', 'renderer', 'componentes', 'Lobo.vue'), 'utf8');

describe('Lobo no tapa controles', () => {
  it('el clic pasa al control, pero solo donde está el control: el resto de Lobo responde', () => {
    const vue = leerLobo();
    expect(vue).toMatch(/\.lobo\.pasa-clic\s*\{[^}]*pointer-events:\s*none/);
    expect(vue).toContain("'pasa-clic': tapa && pasaClic");
    expect(vue).toContain('if (esControl(bajoPunto(e.clientX, e.clientY)))');
    // Todo Lobo sin responder mientras tapa algo es justo lo que se corrigió.
    expect(vue).not.toMatch(/\.lobo\.tapa\s*\{[^}]*pointer-events/);
  });

  it('entero sobre un control no queda inalcanzable: al detenerse encima, despierta', () => {
    const vue = leerLobo();
    expect(vue).toContain('}, ESPERA_DESPERTAR_MS);');
    expect(vue).toContain("addEventListener('pointerdown', noDespertar");
  });

  it('el foco que deja el ratón no lo mantiene opaco, y mira también al arrastrarlo', () => {
    const vue = leerLobo();
    expect(vue).toContain('if (conTeclado) alEntrarUso();');
    expect(vue).toContain('watch([derecha, abajo], programarSolape);');
    expect(vue).toContain('(enUso.value && !arrastre)');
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
    expect(v).toContain('aparte.value = q.contenido && !tapa.value ? 1 : 0;');
    expect(v).toMatch(/prefers-reduced-motion: reduce\) \{\s*\.lobo,/);
  });
});
