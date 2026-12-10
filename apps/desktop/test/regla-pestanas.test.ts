import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Regla única: moverse entre las vistas de una pantalla = pestañas subrayadas (SubPestanas);
 * elegir un valor = control segmentado (NRadioGroup/NRadioButton, un solo estilo de Naive).
 */
const raiz = path.join(__dirname, '..', 'src', 'renderer');
const fuente = (...r: string[]): string => readFileSync(path.join(raiz, ...r), 'utf8');

describe('pestañas de pantalla', () => {
  it('IA, Telegram, Servicios y Doctor navegan con SubPestanas (subrayadas)', () => {
    for (const v of ['Ia.vue', 'Telegram.vue', 'Servicios.vue', 'Doctor.vue']) {
      const f = fuente('vistas', v);
      expect(f, v).toContain('<SubPestanas');
      expect(f, v).not.toContain('type="segment"');
    }
    expect(fuente('componentes', 'SubPestanas.vue')).toContain('type="line"');
  });

  it('«Cómo se transcribe» de Voz es un NRadioGroup (elegir un valor)', () => {
    expect(fuente('componentes', 'PestanaVoz.vue')).toContain('<NRadioGroup');
  });
});
