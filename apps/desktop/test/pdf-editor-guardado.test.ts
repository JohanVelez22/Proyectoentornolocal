import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';

// El guardado del editor de PDF, mirado en el código del componente (no hay arnés que lo monte con
// pdf.js): lo que se marca como guardado es lo que se armó, y un campo del formulario que no se
// pudo rellenar se dice.
const fuente = readFileSync(
  path.join(__dirname, '../src/renderer/componentes/herramientas/EditorPdf.vue'),
  'utf8',
);

describe('Editor de PDF: guardado', () => {
  it('lo editado mientras se guarda no queda marcado como guardado', () => {
    // Antes: `baseGuardada.value = estado.value` DESPUÉS de esperar, con el estado de ese momento.
    expect(fuente).not.toMatch(/baseGuardada\.value = estado\.value/);
    expect(fuente.match(/baseGuardada\.value = armado/g)).toHaveLength(2);
  });

  it('un campo del formulario que no se pudo rellenar se avisa, en todos los idiomas', () => {
    expect(fuente).toMatch(/avisos\.includes\('campos'\)/);
    expect(fuente).toMatch(/v-if="avisoCampos"/);
    for (const idioma of Object.keys(diccionarios) as (keyof typeof diccionarios)[]) {
      const t = diccionarios[idioma].editorPdf;
      expect(t.avisoCampos.length, idioma).toBeGreaterThan(20);
      expect(t.avisoCampos, idioma).not.toBe(t.avisoCaracteres);
    }
  });
});
