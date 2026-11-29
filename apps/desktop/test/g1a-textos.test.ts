import { describe, expect, it } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';
import { traducirError } from '../src/renderer/utilidades/errores';
import { textoPerfilesFirewall } from '../src/renderer/utilidades/perfilesFirewall';
import { textoAviso } from '../src/shared/textosAvisos';

/** Todas las cadenas de un diccionario con su ruta (las funciones se omiten: necesitan argumentos). */
function cadenas(o: unknown, ruta = ''): [string, string][] {
  if (typeof o === 'string') return [[ruta, o]];
  if (o === null || typeof o !== 'object' || Array.isArray(o)) return [];
  return Object.entries(o).flatMap(([k, v]) => cadenas(v, ruta ? `${ruta}.${k}` : k));
}

describe('textos de la interfaz (G1a): vocabulario sin planificación interna ni calcos', () => {
  it('ningún texto habla de una «Etapa» interna de desarrollo en ningún idioma', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      const malos = cadenas(d).filter(([, t]) =>
        /\b(Etapa|Stage|Étape|Etappe|Tahap|Aşama)\s+[A-G]\b/.test(t),
      );
      expect(malos, id).toEqual([]);
    }
  });

  it('ningún texto usa «regla(s)» ni «(n)»: el plural se arma con {cantidad|uno|varios}', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      const malos = cadenas(d).filter(([, t]) => /\{cantidad\}\s*\S*\((s|n|en|es)\)/i.test(t));
      expect(malos, id).toEqual([]);
    }
  });

  it('traducirError arma el singular y el plural del recuento, y los perfiles salen traducidos', () => {
    const uno = traducirError({
      codigo: 'doctor.firewall_quitadas',
      datos: { cantidad: 1 },
    });
    const tres = traducirError({ codigo: 'doctor.firewall_quitadas', datos: { cantidad: 3 } });
    expect(uno).toContain('1 regla ');
    expect(tres).toContain('3 reglas ');
    expect(tres).not.toContain('(s)');
    expect(textoPerfilesFirewall('Private, Public')).toBe('privado y público');
    expect(textoPerfilesFirewall('Domain')).toBe('de dominio');
    expect(textoPerfilesFirewall('Rara')).toBe('Rara');
  });

  it('los avisos del Doctor no dicen «1 problemas» y los filtros de Registros no van en inglés', () => {
    const d = (n: number) => ({
      tipo: 'doctor' as const,
      codigo: 'doctor.hallazgos',
      datos: { errores: n },
    });
    for (const id of ['es', 'en', 'pt', 'fr', 'de', 'it', 'nl'] as const) {
      expect(textoAviso(id, d(1)).cuerpo, id).not.toMatch(
        /\b1 (problemas|problems|Probleme|problemi|problemen|problèmes)\b/,
      );
    }
    expect(textoAviso('es', d(1)).cuerpo).toContain('Hay 1 problema que');
    expect(textoAviso('es', d(2)).cuerpo).toContain('Hay 2 problemas que');
    expect(diccionarios.es.registros.niveles).toEqual({
      error: 'Errores',
      warning: 'Avisos',
      info: 'Información',
    });
    for (const [id, dic] of Object.entries(diccionarios)) {
      expect(Object.values(dic.registros.niveles), id).not.toContain('WARNING');
    }
  });
});
