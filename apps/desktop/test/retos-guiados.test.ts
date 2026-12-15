import { LENGUAJES_JUEGO } from '@pel/core';
import { describe, expect, it } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';
import {
  ARCHIVO_RESALTADO,
  EJEMPLOS,
  EJEMPLOS_JUEGO,
  esEjemplo,
} from '../src/renderer/utilidades/ejemplosJuego';
import {
  ARCHIVO_DE_LENGUAJE,
  borradorDe,
  destinoInstalar,
  enunciadoEnIngles,
  guardarBorrador,
  NOMBRES_EDITOR,
  NOMBRES_LENGUAJE,
  nombreDeInstalacion,
  olvidarBorradores,
  partirCodigo,
  textoDeReto,
} from '../src/renderer/utilidades/retosGuiados';
import {
  debeSonar,
  NOTAS_RETO_SUPERADO,
  sonarRetoSuperado,
} from '../src/renderer/utilidades/sonidoJuego';

/** Piezas puras de la ventana del Área de juego (P7): lenguajes, «Instalar», textos y sonido. */
describe('Área de juego (P7): lenguajes en la ventana', () => {
  it('los siete lenguajes del núcleo tienen nombre, archivo de resaltado y tres ejemplos', () => {
    for (const l of LENGUAJES_JUEGO) {
      expect(NOMBRES_LENGUAJE[l], l).toBeTruthy();
      expect(NOMBRES_EDITOR[l], l).toBeTruthy();
      expect(ARCHIVO_DE_LENGUAJE[l], l).toMatch(/^programa\.\w+$/);
      expect(ARCHIVO_RESALTADO[l], l).toBe(ARCHIVO_DE_LENGUAJE[l]);
      for (const id of EJEMPLOS) {
        expect(EJEMPLOS_JUEGO[l][id].trim(), `${l}/${id}`).not.toBe('');
        expect(esEjemplo(EJEMPLOS_JUEGO[l][id])).toBe(true);
      }
    }
  });

  it('«Instalar» lleva a Versiones del servicio exacto; SQL pide Python y Bash no se instala aquí', () => {
    const servicio = (l: (typeof LENGUAJES_JUEGO)[number]) => destinoInstalar(l)?.params.servicio;
    expect(servicio('php')).toBe('php');
    expect(servicio('javascript')).toBe('node');
    expect(servicio('python')).toBe('python');
    expect(servicio('sql')).toBe('python');
    expect(servicio('go')).toBe('go');
    expect(servicio('java')).toBe('java');
    expect(destinoInstalar('bash')).toBeNull();
    expect(destinoInstalar('go')?.name).toBe('servicios.versiones');
    expect(nombreDeInstalacion('sql')).toBe('Python');
    expect(nombreDeInstalacion('go')).toBe('Go');
  });
});

describe('Retos guiados (P7): textos', () => {
  it('el enunciado sale en español o en inglés; los demás idiomas caen al inglés con nota', () => {
    const t = { es: 'Sume dos números', en: 'Add two numbers' };
    expect(textoDeReto(t, 'es')).toBe(t.es);
    expect(textoDeReto(t, 'en')).toBe(t.en);
    expect(textoDeReto(t, 'ja')).toBe(t.en);
    expect(enunciadoEnIngles('es')).toBe(false);
    expect(enunciadoEnIngles('en')).toBe(false);
    expect(enunciadoEnIngles('de')).toBe(true);
    for (const id of Object.keys(diccionarios)) {
      const d = diccionarios[id as keyof typeof diccionarios];
      expect(d.p7.reto.enIngles, id).toBeTruthy();
    }
  });

  it('las comillas invertidas marcan código, sin perder texto', () => {
    expect(partirCodigo('Use `print` y `len(x)`.')).toEqual([
      { codigo: false, texto: 'Use ' },
      { codigo: true, texto: 'print' },
      { codigo: false, texto: ' y ' },
      { codigo: true, texto: 'len(x)' },
      { codigo: false, texto: '.' },
    ]);
    expect(partirCodigo('Sin código')).toEqual([{ codigo: false, texto: 'Sin código' }]);
    expect(partirCodigo('')).toEqual([]);
  });

  it('el borrador de cada reto se conserva en la sesión y se olvida al borrar el progreso', () => {
    guardarBorrador('js-01', 'console.log(1)');
    expect(borradorDe('js-01')).toBe('console.log(1)');
    expect(borradorDe('js-02')).toBeUndefined();
    olvidarBorradores();
    expect(borradorDe('js-01')).toBeUndefined();
  });

  it('los 16 idiomas tienen los cinco rangos y las diez insignias', () => {
    for (const id of Object.keys(diccionarios)) {
      const p7 = diccionarios[id as keyof typeof diccionarios].p7;
      expect(p7.rangos, id).toHaveLength(5);
      expect(Object.keys(p7.insignias.lista), id).toHaveLength(10);
    }
  });
});

describe('Retos guiados (P7): sonido', () => {
  it('apagado por omisión y callado con «reducir movimiento»', () => {
    expect(debeSonar(false, false)).toBe(false);
    expect(debeSonar(true, true)).toBe(false);
    expect(debeSonar(true, false)).toBe(true);
    // Apagado, ni siquiera se toca Web Audio.
    expect(sonarRetoSuperado(false)).toBe(false);
  });

  it('son tres notas cortas y ascendentes (menos de medio segundo)', () => {
    expect(NOTAS_RETO_SUPERADO).toHaveLength(3);
    const f = NOTAS_RETO_SUPERADO.map((n) => n.f);
    expect([...f].sort((a, b) => a - b)).toEqual(f);
    const fin = Math.max(...NOTAS_RETO_SUPERADO.map((n) => n.t + n.d));
    expect(fin).toBeLessThan(0.5);
  });
});
