import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';
import { tramosCodigo } from '../src/renderer/utilidades/tramosCodigo';

// QA final (M11): el aviso de las tareas programadas mostraba las comillas invertidas tal cual.
describe('código entre comillas invertidas', () => {
  it('parte en tramos y deja como texto una comilla sin pareja', () => {
    expect(tramosCodigo('el archivo `artisan` y `.venv`.')).toEqual([
      { texto: 'el archivo ', codigo: false },
      { texto: 'artisan', codigo: true },
      { texto: ' y ', codigo: false },
      { texto: '.venv', codigo: true },
      { texto: '.', codigo: false },
    ]);
    expect(tramosCodigo('sin `pareja')).toEqual([{ texto: 'sin `pareja', codigo: false }]);
  });

  it('el aviso de las tareas se pinta con <code> en sus dos sitios y cierra bien en 16 idiomas', () => {
    for (const f of ['DialogoTarea.vue', 'SeccionTareasSitio.vue']) {
      const vue = readFileSync(
        path.join(__dirname, '..', 'src', 'renderer', 'componentes', f),
        'utf8',
      );
      expect(vue, f).toMatch(/tramosCodigo\((textos\.tareas|t)\.repoEjecuta\)/);
    }
    for (const [id, d] of Object.entries(diccionarios)) {
      const texto = (d as unknown as { tareas: { repoEjecuta: string } }).tareas.repoEjecuta;
      expect(texto.split('`').length % 2, id).toBe(1);
    }
  });
});
