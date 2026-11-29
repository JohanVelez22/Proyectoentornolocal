import { IDIOMAS_UI } from '@pel/core';
import { describe, expect, it } from 'vitest';
import { textosMain } from '../src/main/textos';
import { IDIOMAS, diccionarios, fuentes } from '../src/renderer/i18n';
import { en } from '../src/renderer/i18n/en';
import { es } from '../src/renderer/i18n/es';
import { textoAviso } from '../src/shared/textosAvisos';

// F6 (idea 29): vi, th, sv, cs, ro y el. Sin diccionario principal: solo `extra/<id>.ts`, con el
// inglés como respaldo. Sin revisión nativa (se anota en la lista de aceptación).
const NUEVOS = ['vi', 'th', 'sv', 'cs', 'ro', 'el'] as const;

const hojas = (o: unknown, pre = ''): Record<string, unknown> => {
  const r: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(o as Record<string, unknown>)) {
    const ruta = pre ? `${pre}.${k}` : k;
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) Object.assign(r, hojas(v, ruta));
    else r[ruta] = v;
  }
  return r;
};

const hojasEn = hojas(en);

describe('seis idiomas nuevos (F6)', () => {
  it('están registrados con su nombre nativo y su locale de Intl', () => {
    expect(IDIOMAS_UI).toHaveLength(22);
    const reg = Object.fromEntries(IDIOMAS.map((i) => [i.id, i]));
    expect(reg['vi']).toMatchObject({ nombreNativo: 'Tiếng Việt', localeIntl: 'vi-VN' });
    expect(reg['th']).toMatchObject({ nombreNativo: 'ไทย', localeIntl: 'th-TH' });
    expect(reg['sv']).toMatchObject({ nombreNativo: 'Svenska', localeIntl: 'sv-SE' });
    expect(reg['cs']).toMatchObject({ nombreNativo: 'Čeština', localeIntl: 'cs-CZ' });
    expect(reg['ro']).toMatchObject({ nombreNativo: 'Română', localeIntl: 'ro-RO' });
    expect(reg['el']).toMatchObject({ nombreNativo: 'Ελληνικά', localeIntl: 'el-GR' });
  });

  it.each(NUEVOS)('%s: traduce lo más visible y lo demás sale en inglés, nunca vacío', (id) => {
    const propias = hojas(fuentes[id]);
    expect(Object.keys(propias).length).toBeGreaterThanOrEqual(80);
    const d = diccionarios[id];
    expect(d.nav.inicio).not.toBe(en.nav.inicio);
    expect(d.acciones.guardar).not.toBe(en.acciones.guardar);
    expect(d.preferencias.traduccionAutomatica).not.toBe(en.preferencias.traduccionAutomatica);
    // Una clave sin traducir (p. ej. un texto largo de Doctor) cae al inglés.
    expect(d.doctor).toEqual(en.doctor);
    for (const [ruta, v] of Object.entries(hojas(d))) {
      if (typeof v === 'string' && hojasEn[ruta] !== '') {
        expect(v.trim(), `${id}:${ruta}`).not.toBe('');
      }
    }
    expect(Object.keys(hojas(d)).length).toBe(Object.keys(hojas(es)).length);
  });

  it.each(NUEVOS)('%s: las claves propias existen en es con el mismo tipo', (id) => {
    const base = hojas(es);
    for (const [ruta, v] of Object.entries(hojas(fuentes[id]))) {
      expect(typeof v, `${id}:${ruta}`).toBe(typeof base[ruta]);
      if (typeof v === 'function') {
        expect((v as (...a: never[]) => unknown).length, `${id}:${ruta}`).toBe(
          (base[ruta] as (...a: never[]) => unknown).length,
        );
      }
    }
  });

  it.each(NUEVOS)('%s: textos del proceso principal y avisos con título propio', (id) => {
    const t = textosMain(id);
    expect(t.salir).not.toBe(textosMain('en').salir);
    expect(t.cancelar).not.toBe('');
    const a = textoAviso(id, { tipo: 'servicio-caido', codigo: 'x.desconocido', datos: {} });
    expect(a.titulo).not.toBe(
      textoAviso('en', { tipo: 'servicio-caido', codigo: 'x.desconocido', datos: {} }).titulo,
    );
    expect(a.titulo).not.toBe('WolfCore Dev');
  });

  it.each(NUEVOS)('%s: los nombres de los 22 idiomas están en su propio alfabeto', (id) => {
    const nombres = diccionarios[id].preferencias.idiomas as Record<string, string>;
    for (const i of IDIOMAS) expect(nombres[i.id], `${id}:${i.id}`).toBe(i.nombreNativo);
  });
});
