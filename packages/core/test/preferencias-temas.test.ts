import { describe, expect, it } from 'vitest';
import {
  CambiosPreferenciasUiSchema,
  IDS_TEMAS,
  PreferenciasUiSchema,
  TEMAS_CLAROS,
  TEMAS_DEGRADADO,
  TEMAS_OSCUROS,
  TEMAS_UI,
  temaEfectivo,
  temaEsOscuro,
  temasOcultosValidos,
  temasProtegidos,
} from '../src/tipos';

/**
 * Temas con nombre (ronda usuario): la preferencia `ui.tema` admite 'sistema' y cada tema; con
 * «Seguir al sistema» se usan `temaSistemaClaro` y `temaSistemaOscuro`. La configuración vieja
 * (solo 'sistema' | 'claro' | 'oscuro') sigue siendo válida y se ve igual.
 */
describe('esquema de temas de la interfaz', () => {
  it('cada tema es claro u oscuro (nunca los dos) y los de degradado están en uno de ellos', () => {
    const claros = new Set<string>(TEMAS_CLAROS);
    for (const id of TEMAS_OSCUROS) expect(claros.has(id), id).toBe(false);
    expect(new Set(IDS_TEMAS).size).toBe(IDS_TEMAS.length);
    for (const id of TEMAS_DEGRADADO) expect(IDS_TEMAS).toContain(id);
    expect(TEMAS_UI).toEqual(['sistema', ...IDS_TEMAS]);
    expect(temaEsOscuro('dracula')).toBe(true);
    expect(temaEsOscuro('catppuccin-latte')).toBe(false);
    expect(temaEsOscuro('aurora')).toBe(true);
    expect(temaEsOscuro('atardecer')).toBe(false);
  });

  it('migración: una configuración anterior (claro/oscuro/sistema) se lee igual', () => {
    for (const tema of ['sistema', 'claro', 'oscuro'] as const) {
      const p = PreferenciasUiSchema.parse({ tema, acento: '#16a34a' });
      expect(p.tema).toBe(tema);
      expect(p.acento).toBe('#16a34a');
      // Sin los campos nuevos: los WolfCore de siempre para cada modo del sistema.
      expect(p.temaSistemaClaro).toBe('claro');
      expect(p.temaSistemaOscuro).toBe('oscuro');
    }
    expect(PreferenciasUiSchema.parse(undefined).tema).toBe('sistema');
  });

  it('un tema desconocido o de la base equivocada cae al valor por defecto sin romper el resto', () => {
    const p = PreferenciasUiSchema.parse({
      tema: 'rosa',
      temaSistemaClaro: 'dracula',
      temaSistemaOscuro: 'catppuccin-latte',
      idioma: 'en',
    });
    expect(p.tema).toBe('sistema');
    expect(p.temaSistemaClaro).toBe('claro');
    expect(p.temaSistemaOscuro).toBe('oscuro');
    expect(p.idioma).toBe('en');
  });

  it('los cambios son estrictos: un tema que no existe es un error', () => {
    expect(CambiosPreferenciasUiSchema.safeParse({ tema: 'nord' }).success).toBe(true);
    expect(CambiosPreferenciasUiSchema.safeParse({ temaSistemaClaro: 'one-light' }).success).toBe(
      true,
    );
    expect(CambiosPreferenciasUiSchema.safeParse({ tema: 'neon' }).success).toBe(false);
    expect(CambiosPreferenciasUiSchema.safeParse({ temaSistemaOscuro: 'claro' }).success).toBe(
      false,
    );
  });

  it('temaEfectivo: un tema fijo se pinta siempre; «sistema» elige según el modo', () => {
    const p = {
      tema: 'sistema' as const,
      temaSistemaClaro: 'gruvbox-claro' as const,
      temaSistemaOscuro: 'kanagawa' as const,
    };
    expect(temaEfectivo(p, false)).toBe('gruvbox-claro');
    expect(temaEfectivo(p, true)).toBe('kanagawa');
    expect(temaEfectivo({ ...p, tema: 'lavanda' }, true)).toBe('lavanda');
  });
});

describe('temas ocultos (Personalizar lista)', () => {
  it('una configuración anterior sin el campo recibe la lista vacía', () => {
    expect(PreferenciasUiSchema.parse({ tema: 'nord' }).temasOcultos).toEqual([]);
    expect(PreferenciasUiSchema.parse(undefined).temasOcultos).toEqual([]);
  });

  it('un valor roto cae a vacío y claro/oscuro nunca quedan ocultos', () => {
    expect(PreferenciasUiSchema.parse({ temasOcultos: 'nord' }).temasOcultos).toEqual([]);
    expect(PreferenciasUiSchema.parse({ temasOcultos: ['neon'] }).temasOcultos).toEqual([]);
    expect(
      PreferenciasUiSchema.parse({ temasOcultos: ['claro', 'nord', 'oscuro', 'nord'] })
        .temasOcultos,
    ).toEqual(['nord']);
  });

  it('los cambios aceptan solo temas conocidos', () => {
    expect(CambiosPreferenciasUiSchema.safeParse({ temasOcultos: ['nord'] }).success).toBe(true);
    expect(CambiosPreferenciasUiSchema.safeParse({ temasOcultos: ['neon'] }).success).toBe(false);
  });

  it('no se pueden ocultar los base, el elegido ni los de «Seguir al sistema»', () => {
    const p = {
      tema: 'dracula' as const,
      temaSistemaClaro: 'one-light' as const,
      temaSistemaOscuro: 'nord' as const,
    };
    expect(temasProtegidos(p)).toEqual(
      new Set(['claro', 'oscuro', 'dracula', 'one-light', 'nord']),
    );
    expect(
      temasOcultosValidos(['claro', 'dracula', 'one-light', 'nord', 'kanagawa', 'kanagawa'], p),
    ).toEqual(['kanagawa']);
    expect(temasProtegidos({ ...p, tema: 'sistema' }).has('dracula')).toBe(false);
  });
});
