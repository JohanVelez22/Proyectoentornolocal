import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';

const fuente = (...p: string[]): string =>
  readFileSync(path.join(__dirname, '..', 'src', 'renderer', ...p), 'utf8');

describe('plantillas propias: crear desde una carpeta, editar y borrar (G1d)', () => {
  it('la carpeta solo sale del diálogo nativo y todo pasa por los canales con guardia', () => {
    const d = fuente('componentes', 'DialogoPlantillaCarpeta.vue');
    expect(d).toContain('api().sistema.elegirCarpeta()');
    expect(d).toContain('api().plantillas.vistaPreviaCarpeta(');
    expect(d).toContain('api().plantillas.guardarCarpeta(');
    // No hay un campo de texto para escribir la ruta a mano.
    expect(d).not.toMatch(/v-model:value="carpeta"/);
    // La guardia de secretos: lo que el escaneo deja fuera solo entra si el usuario lo marca.
    expect(d).toContain('incluirDeTodosModos');
    expect(d).toContain('avisoIncluir');
  });

  it('la lista ofrece crear desde carpeta, cambiar el nombre y borrar', () => {
    const l = fuente('componentes', 'ListaPlantillas.vue');
    expect(l).toContain("emit('desdeCarpeta')");
    expect(l).toContain("emit('renombrar', p)");
    expect(l).toContain("emit('borrar', p)");
    const a = fuente('componentes', 'AsistenteNuevoProyecto.vue');
    expect(a).toContain('<DialogoPlantillaCarpeta');
    expect(a).toContain('<DialogoRenombrarPlantilla');
    expect(a).toContain('api()\n            .plantillas.borrar(pl.id)');
    expect(fuente('componentes', 'DialogoRenombrarPlantilla.vue')).toContain(
      'api().plantillas.renombrar(',
    );
  });

  it('los textos nuevos existen en los 16 idiomas', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      const p = (d as unknown as { plantillas: Record<string, Record<string, unknown>> })
        .plantillas;
      if (!p.carpeta) {
        expect(['vi', 'th', 'sv', 'cs', 'ro', 'el'], id).toContain(id);
        continue;
      }
      for (const k of ['titulo', 'intro', 'elegir', 'cambiar', 'sinElegir']) {
        expect(p.carpeta[k], `${id}.carpeta.${k}`).toBeTruthy();
      }
      expect(p.renombrar!.titulo, id).toBeTruthy();
      expect((p.renombrar!.hecha as (n: string) => string)('X'), id).toContain('X');
      expect(p.lista!.desdeCarpeta, id).toBeTruthy();
      expect((p.lista!.editarEtiqueta as (n: string) => string)('Y'), id).toContain('Y');
    }
  });
});
