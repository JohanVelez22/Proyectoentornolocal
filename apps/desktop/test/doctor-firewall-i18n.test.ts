import { describe, expect, it } from 'vitest';
import { en } from '../src/renderer/i18n/en';
import { es } from '../src/renderer/i18n/es';
import { fr } from '../src/renderer/i18n/fr';
import { pt } from '../src/renderer/i18n/pt';

/** D46: textos del Doctor para quitar y restaurar reglas del cortafuegos, en los cuatro idiomas. */
const IDIOMAS = { es, en, pt, fr } as const;
const CODIGOS = [
  'doctor.firewall_quitadas',
  'doctor.firewall_parcial',
  'doctor.firewall_sin_cambios',
  'doctor.firewall_registro_fallido',
  'doctor.firewall_reglas_acotadas',
  'doctor.firewall_almacen_inseguro',
] as const;

describe('Doctor: cortafuegos (D46) en es, en, pt y fr', () => {
  for (const [id, t] of Object.entries(IDIOMAS)) {
    it(`${id}: textos de avisos, reparaciones y diálogo`, () => {
      const errores = t.errores.codigos as Record<string, string>;
      for (const c of CODIGOS) expect(errores[c], c).toBeTruthy();
      // El recuento va con su sustantivo en singular o plural: «{cantidad|regla|reglas}» (G1).
      expect(errores['doctor.firewall_quitadas']).toMatch(/\{cantidad(\|[^{}]+)?\}/);
      expect(errores['doctor.firewall_quitadas']).not.toMatch(/\(s\)|\(n\)/);
      expect(errores['doctor.firewall_reglas_acotadas']).toMatch(/\{cantidad(\|[^{}]+)?\}/);
      const d = t.doctor;
      const rep = d.reparaciones as Record<string, string>;
      expect(rep.firewall).toContain('Cortafuegos');
      expect(rep.firewall_restaurar).toBeTruthy();
      expect(d.dialogo.sinSeleccion).toBeTruthy();
      expect(d.dialogo.reglas).toBeTruthy();
      expect(d.dialogo.reglasNota).toBeTruthy();
    });
  }

  it('el francés trata de «vous», no de «tu»', () => {
    const f = fr.doctor;
    const textos = [
      f.dialogo.reglasNota,
      f.dialogo.reglas,
      f.dialogo.sinSeleccion,
      (f.reparaciones as Record<string, string>).firewall_restaurar,
      (fr.errores.codigos as Record<string, string>)['doctor.firewall_quitadas'],
      (fr.errores.codigos as Record<string, string>)['doctor.firewall_parcial'],
    ].join(' ');
    expect(textos).toMatch(/\bvotre\b|\bvous\b|\bVérifiez\b/);
    expect(textos).not.toMatch(/\b(tu|ton|ta|tes|toi)\b/i);
  });
});
