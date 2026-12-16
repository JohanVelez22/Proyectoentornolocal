import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { fallosDePuerta } from '../../../scripts/lib/i18nPuerta.mjs';
import { IDIOMAS, esIdiomaParcial } from '../src/shared/idiomas';

const completo = {
  faltan: 0,
  sobran: 0,
  placeholders: 0,
  funciones: 0,
  arreglos: 0,
  mainFaltan: 0,
  avisosFaltan: 0,
};

describe('puerta de i18n-faltantes', () => {
  it('un idioma completo con claves, textos de main o avisos sin traducir falla', () => {
    for (const k of ['faltan', 'mainFaltan', 'avisosFaltan'] as const) {
      expect(fallosDePuerta({ de: { ...completo, [k]: 2 } }, ['vi'])).toEqual([`de: ${k}=2`]);
    }
    expect(fallosDePuerta({ de: completo }, ['vi'])).toEqual([]);
  });
  it('un idioma parcial informa pero no cuenta faltan, mainFaltan ni avisosFaltan', () => {
    const r = { ...completo, faltan: 5576, mainFaltan: 24, avisosFaltan: 35 };
    expect(fallosDePuerta({ vi: r }, ['vi'])).toEqual([]);
  });
  it('sobran, marcas, funciones y arreglos exigen 0 también en los parciales', () => {
    for (const k of ['sobran', 'placeholders', 'funciones', 'arreglos'] as const) {
      expect(fallosDePuerta({ vi: { ...completo, [k]: 1 } }, ['vi'])).toEqual([`vi: ${k}=1`]);
    }
  });
  it('el registro marca parciales exactamente a vi, th, sv, cs, ro y el', () => {
    expect(IDIOMAS.filter((i) => i.parcial).map((i) => i.id)).toEqual([
      'vi',
      'th',
      'sv',
      'cs',
      'ro',
      'el',
    ]);
    expect(esIdiomaParcial('vi')).toBe(true);
    expect(esIdiomaParcial('de')).toBe(false);
  });
  it('el script real sale con 0 sobre el repositorio', () => {
    const raiz = path.join(__dirname, '..', '..', '..');
    const r = spawnSync(process.execPath, [path.join(raiz, 'scripts', 'i18n-faltantes.mjs')], {
      cwd: raiz,
      encoding: 'utf8',
    });
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stdout).toMatch(/^vi\s+\d+\*/m);
  }, 60_000);
});
