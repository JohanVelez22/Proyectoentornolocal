import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';

const fuente = (...p: string[]): string =>
  readFileSync(path.join(__dirname, '..', 'src', 'renderer', ...p), 'utf8');

/** El `<NButton …>` que lleva `texto` dentro de su etiqueta de apertura. */
function aperturaBoton(src: string, ancla: string): string {
  const i = src.indexOf(ancla);
  expect(i, ancla).toBeGreaterThan(0);
  const ini = src.lastIndexOf('<NButton', i);
  return src.slice(ini, src.indexOf('>', i));
}

describe('botones del proyecto con el mismo estilo (G1d)', () => {
  it('«Repositorio», «Agregar proceso» y «Ver preparación» son secundarios, como «Traer cambios»', () => {
    const git = fuente('componentes', 'GitProyecto.vue');
    const traer = aperturaBoton(git, '@click="traer"');
    const repo = aperturaBoton(git, '@click="abrirRemoto"');
    expect(traer).toContain('secondary');
    expect(repo).toContain('secondary');
    expect(repo).not.toContain('quaternary');
    const proc = aperturaBoton(fuente('componentes', 'ProcesosProyecto.vue'), '@click="nuevo"');
    expect(proc).toContain('secondary');
    expect(proc).not.toContain('quaternary');
    const prep = aperturaBoton(
      fuente('componentes', 'TarjetaProyecto.vue'),
      "emit('verPreparacion', sitio)",
    );
    expect(prep).toContain('secondary');
  });
});

describe('«Carpeta vigilada» en lenguaje simple (G1d)', () => {
  it('todos los idiomas dan un ejemplo de carpeta y el botón «Elegir carpeta» corto', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      const c = d.proyectos.carpeta;
      expect(c.vigilarTexto, id).toContain('C:');
      expect(c.vigilar.length, id).toBeLessThanOrEqual(24);
    }
    expect(diccionarios.es.proyectos.carpeta.vigilar).toBe('Elegir carpeta');
  });
});
