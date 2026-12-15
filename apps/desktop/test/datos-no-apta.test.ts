import { describe, expect, it } from 'vitest';
import { textoAviso } from '../src/shared/textosAvisos';

/** El aviso de «carpeta de datos no apta» está en los 16 idiomas, con el carácter que estorba. */
const IDIOMAS = [
  'es',
  'en',
  'pt',
  'fr',
  'de',
  'it',
  'ru',
  'zh',
  'ja',
  'ko',
  'hi',
  'tr',
  'id',
  'pl',
  'nl',
  'uk',
] as const;

const aviso = (caracter: string) => ({
  tipo: 'doctor' as const,
  codigo: 'avisos.datos_no_apta',
  datos: { caracter, fuente: 'datos-no-apta' },
});

describe('aviso de carpeta de datos no apta', () => {
  it('tiene texto propio en cada uno de los 16 idiomas', () => {
    const es = textoAviso('es', aviso('{'));
    expect(es.titulo).toBe('La carpeta de datos no es apta para los servidores web');
    expect(es.cuerpo).toContain('({)');
    const vistos = new Set<string>();
    for (const id of IDIOMAS) {
      const t = textoAviso(id, aviso('{'));
      expect(t.titulo.length, id).toBeGreaterThan(8);
      expect(t.cuerpo, id).toContain('{');
      expect(t.cuerpo, id).not.toContain('{caracter}');
      expect(t.cuerpo, id).toContain('$ " ; { }');
      if (id !== 'es') {
        expect(t.titulo, id).not.toBe(es.titulo);
        expect(t.cuerpo, id).not.toBe(es.cuerpo);
      }
      vistos.add(t.titulo);
    }
    expect(vistos.size).toBe(IDIOMAS.length);
  });

  it('el carácter «$» sale tal cual', () => {
    expect(textoAviso('es', aviso('$')).cuerpo).toContain('($)');
    expect(textoAviso('en', aviso('$')).cuerpo).toContain('($)');
  });
});
