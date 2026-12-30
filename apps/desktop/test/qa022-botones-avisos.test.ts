import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const fuente = (...p: string[]): string =>
  readFileSync(path.join(__dirname, '..', 'src', 'renderer', ...p), 'utf8');

/**
 * QA 0.2.2, H-03 y H-17, revisado en la ronda del 11 dic (P2): el verde ya no lleva relleno; el
 * botón que confirma es la acción principal (relleno del acento). Y avisos del tamaño del texto.
 */
describe('el verde nunca va relleno; la confirmación es la principal (H-03, P2)', () => {
  it('la regla está documentada en estilos.css y en la convención', () => {
    expect(fuente('estilos.css')).toContain('docs/convencion-botones.md');
    const doc = readFileSync(
      path.join(__dirname, '..', '..', '..', 'docs', 'convencion-botones.md'),
      'utf8',
    );
    expect(doc).toContain('El verde nunca destaca sobre el resto');
  });

  it('«Instalar» de Personalizar terminal y «PowerShell 7» van en verde sin relleno; su confirmación es la principal', () => {
    const omp = fuente('componentes', 'herramientas', 'OhMyPosh.vue');
    expect(omp).toMatch(/type="success"\s+ghost\s+:loading="ocupado\('instalar'\)"/);
    const pwsh = fuente('componentes', 'herramientas', 'PowerShell7.vue');
    expect(pwsh).toContain('type="success" size="small" ghost data-testid="pwsh7-pedir"');
    expect(pwsh).toContain('type="primary" size="small" data-testid="pwsh7-confirmar"');
  });

  it('el enlace de ejemplo de Lista ↔ comas ya no es un «Probar» verde', () => {
    const v = fuente('componentes', 'herramientas', 'ListaComas.vue');
    expect(v).toMatch(/<NButton text type="primary" size="small" data-testid="lista-probar"/);
  });
});

describe('avisos con el tamaño del texto de la herramienta (H-17)', () => {
  it('el cajón lleva su clase y el cuerpo del NAlert usa --wc-texto-sm', () => {
    expect(fuente('vistas', 'Herramientas.vue')).toContain('class="cajon-herramienta"');
    expect(fuente('estilos.css')).toMatch(
      /\.cajon-herramienta \.n-alert-body__content \{\s*font-size: var\(--wc-texto-sm\);/,
    );
  });
});
