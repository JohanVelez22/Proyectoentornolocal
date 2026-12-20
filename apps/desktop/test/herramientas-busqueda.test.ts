import { describe, expect, it } from 'vitest';
import { diccionarios, type Idioma } from '../src/renderer/i18n';
import { filtrarComandos } from '../src/renderer/utilidades/paleta';
import {
  CLAVES_TECNICAS,
  TARJETAS,
  coincideBusqueda,
  pajarTarjeta,
  pestanasDe,
} from '../src/renderer/utilidades/herramientasSecciones';

/**
 * QA 0.2.2, H-16: el buscador de Herramientas y Ctrl+K encuentran las tareas comunes («unir pdf»,
 * «firmar», «grabar pantalla», «md5») por palabras clave y por raíz, en los 16 idiomas.
 */
const IDIOMAS: Idioma[] = [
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
];

/** Tarjetas que el buscador de la galería muestra para una consulta. */
function buscar(idioma: Idioma, consulta: string): string[] {
  const d = diccionarios[idioma];
  const claves = d.qa022.palabrasClave as Record<string, string | undefined>;
  return TARJETAS.filter((c) =>
    coincideBusqueda(pajarTarjeta(c, d.herramientas, claves), consulta),
  );
}

/** Herramientas (ids de `lista`) que la paleta Ctrl+K muestra, armadas como en PaletaComandos. */
function paleta(idioma: Idioma, consulta: string): string[] {
  const d = diccionarios[idioma];
  const claves = d.qa022.palabrasClave as Record<string, string | undefined>;
  const comandos = Object.entries(d.herramientas.lista).map(([k, h]) => ({
    id: k,
    grupo: 'herramientas' as const,
    titulo: h.nombre,
    detalle: h.descripcion,
    claves: `${claves[k] ?? ''} ${CLAVES_TECNICAS[k] ?? ''}`,
    ejecutar: () => undefined,
  }));
  return filtrarComandos(comandos, consulta).map((c) => c.id);
}

describe('búsqueda de herramientas por tarea (H-16)', () => {
  it.each([
    ['unir', 'editorPdf'],
    ['unir pdf', 'editorPdf'],
    ['unir pdf', 'conversor'],
    ['pdf unir', 'editorPdf'],
    ['firmar', 'editorPdf'],
    ['grabar', 'captura'],
    ['grabar pantalla', 'captura'],
    ['md5', 'cripto'],
    ['md5', 'infoArchivo'],
    ['sha256', 'cripto'],
    ['ping', 'miRed'],
    ['ssh', 'terminalRemota'],
    ['asciinema', 'grabadorTerminal'],
    ['grabar terminal', 'grabadorTerminal'],
    ['grabar voz', 'grabadorVoz'],
    ['ecualizador', 'grabadorVoz'],
    ['transcribir', 'vozATexto'],
    ['contraseña segura', 'contrasenas'],
    ['comprimir imagen', 'imagenes'],
  ])('galería en español: «%s» encuentra %s', (consulta, id) => {
    expect(buscar('es', consulta)).toContain(id);
  });

  it('la raíz de una palabra larga basta («firmar» → «firme», «grabar» → «grábela»)', () => {
    expect(coincideBusqueda('Abra un PDF y firme', 'firmar')).toBe(true);
    expect(coincideBusqueda('Capture la pantalla o grábela', 'grabar')).toBe(true);
    // Las palabras cortas no se recortan (evita falsos positivos).
    expect(coincideBusqueda('unidad', 'unir')).toBe(false);
  });

  it('una consulta sin sentido no encuentra nada, y todas las palabras deben aparecer', () => {
    expect(buscar('es', 'zzzqqq')).toEqual([]);
    expect(buscar('es', 'grabar zzzqqq')).toEqual([]);
  });

  it.each([
    ['unir pdf', 'editorPdf'],
    ['firmar', 'editorPdf'],
    ['grabar pantalla', 'captura'],
    ['md5', 'cripto'],
  ])('Ctrl+K en español: «%s» encuentra %s', (consulta, id) => {
    expect(paleta('es', consulta)).toContain(id);
  });

  it.each([
    ['merge pdf', 'editorPdf'],
    ['sign', 'editorPdf'],
    ['record screen', 'captura'],
    ['md5', 'infoArchivo'],
  ])('en inglés: «%s» encuentra %s (galería y Ctrl+K)', (consulta, id) => {
    expect(buscar('en', consulta)).toContain(id);
    expect(paleta('en', consulta)).toContain(id);
  });

  it('en los 16 idiomas, cada palabra clave encuentra su herramienta (galería y Ctrl+K)', () => {
    const fallos: string[] = [];
    for (const idioma of IDIOMAS) {
      const claves = diccionarios[idioma].qa022.palabrasClave as Record<string, string>;
      for (const [id, lista] of Object.entries(claves)) {
        const tarjeta = TARJETAS.find((c) => c === id || pestanasDe(c).includes(id));
        for (const palabra of lista.split(/\s+/).filter(Boolean).slice(0, 3)) {
          if (!tarjeta || !buscar(idioma, palabra).includes(tarjeta)) {
            fallos.push(`${idioma} galería «${palabra}» → ${id}`);
          }
          if (!paleta(idioma, palabra).includes(id))
            fallos.push(`${idioma} Ctrl+K «${palabra}» → ${id}`);
        }
      }
    }
    expect(fallos).toEqual([]);
  });

  it('las palabras clave cubren las mismas herramientas en los 16 idiomas y todas existen', () => {
    const base = Object.keys(diccionarios.es.qa022.palabrasClave).sort();
    const ids = Object.keys(diccionarios.es.herramientas.lista);
    for (const id of base) expect(ids).toContain(id);
    for (const id of Object.keys(CLAVES_TECNICAS)) expect(ids).toContain(id);
    for (const idioma of IDIOMAS) {
      expect(Object.keys(diccionarios[idioma].qa022.palabrasClave).sort(), idioma).toEqual(base);
    }
  });
});
