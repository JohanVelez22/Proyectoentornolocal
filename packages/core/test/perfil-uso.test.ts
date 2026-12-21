import { describe, expect, it } from 'vitest';
import { heredarPerfilUso } from '../src/almacen';
import {
  MODULOS_ESENCIALES,
  MODULOS_OPCIONALES,
  NIVEL_HERRAMIENTA,
  PERFILES_BASE,
  conVisibilidad,
  herramientaVisible,
  herramientasOcultasDe,
  herramientasOcultasValidas,
  herramientasVisibles,
  moduloVisible,
  modulosOcultosDe,
  modulosOcultosValidos,
  modulosVisibles,
  perfilModificado,
  personalizar,
  restablecerPerfil,
  type EstadoPerfilUso,
} from '../src/perfilUso/perfilUso';
import { CambiosPreferenciasUiSchema, ConfigSchema, PreferenciasUiSchema } from '../src/tipos';

const VACIO = { modulosOcultos: [], herramientasOcultas: [] };
const estado = (e: Partial<EstadoPerfilUso>): EstadoPerfilUso => ({
  perfil: 'intermedio',
  base: 'intermedio',
  ...VACIO,
  ...e,
});

describe('perfiles de uso: módulos', () => {
  it('lo esencial se ve en los cuatro perfiles y no se puede ocultar', () => {
    const todoOculto = { modulosOcultos: [...MODULOS_ESENCIALES, ...MODULOS_OPCIONALES] };
    for (const perfil of [...PERFILES_BASE, 'personalizado'] as const) {
      const v = modulosVisibles(perfil, todoOculto);
      for (const m of MODULOS_ESENCIALES) expect(v, `${perfil} ${m}`).toContain(m);
    }
    expect(MODULOS_ESENCIALES).toEqual(
      expect.arrayContaining(['inicio', 'proyectos', 'servicios', 'ajustes']),
    );
  });

  it('Novato ve Correo e IA; Intermedio añade túneles, Telegram, depuración y registros', () => {
    expect(modulosOcultosDe('novato')).toEqual([
      'tuneles',
      'telegram',
      'contenedores',
      'depuracion',
      'registros',
    ]);
    expect(modulosOcultosDe('intermedio')).toEqual(['contenedores']);
    expect(modulosOcultosDe('experto')).toEqual([]);
    expect(modulosVisibles('novato', VACIO)).toEqual([
      ...MODULOS_ESENCIALES,
      'correo',
      'ia',
      'confianza',
    ]);
  });

  it('cada perfil ve todo lo del anterior', () => {
    const n = modulosVisibles('novato', VACIO);
    const i = modulosVisibles('intermedio', VACIO);
    const e = modulosVisibles('experto', VACIO);
    expect(i).toEqual(expect.arrayContaining(n));
    expect(e).toEqual(expect.arrayContaining(i));
    expect(e).toHaveLength(MODULOS_ESENCIALES.length + MODULOS_OPCIONALES.length);
  });

  it('un perfil fijo no mira las listas de Personalizado', () => {
    expect(moduloVisible('correo', 'experto', { modulosOcultos: ['correo'] })).toBe(true);
    expect(moduloVisible('correo', 'personalizado', { modulosOcultos: ['correo'] })).toBe(false);
    expect(moduloVisible('ajustes', 'personalizado', { modulosOcultos: ['ajustes'] })).toBe(true);
  });
});

describe('perfiles de uso: herramientas', () => {
  it('una tarjeta sin clasificar se ve siempre; las clasificadas, desde su perfil', () => {
    expect(herramientaVisible('json', 'novato', VACIO)).toBe(true);
    expect(herramientaVisible('tarjetaNueva', 'novato', VACIO)).toBe(true);
    expect(herramientaVisible('regex', 'novato', VACIO)).toBe(false);
    expect(herramientaVisible('regex', 'intermedio', VACIO)).toBe(true);
    expect(herramientaVisible('wsl', 'intermedio', VACIO)).toBe(false);
    expect(herramientaVisible('wsl', 'experto', VACIO)).toBe(true);
    expect(herramientasOcultasDe('experto')).toEqual([]);
    expect(herramientasOcultasDe('novato')).toHaveLength(Object.keys(NIVEL_HERRAMIENTA).length);
  });

  it('herramientasVisibles conserva el orden', () => {
    expect(herramientasVisibles(['wsl', 'json', 'regex', 'qr'], 'intermedio', VACIO)).toEqual([
      'json',
      'regex',
      'qr',
    ]);
    expect(
      herramientasVisibles(['wsl', 'json'], 'personalizado', { herramientasOcultas: ['json'] }),
    ).toEqual(['wsl']);
  });
});

describe('perfiles de uso: personalizar', () => {
  it('pasar a Personalizado no cambia lo que se ve', () => {
    for (const perfil of PERFILES_BASE) {
      const p = personalizar(estado({ perfil }));
      expect(p.perfil).toBe('personalizado');
      expect(p.base).toBe(perfil);
      expect(modulosVisibles(p.perfil, p)).toEqual(modulosVisibles(perfil, VACIO));
      expect(p.herramientasOcultas).toEqual(herramientasOcultasDe(perfil));
    }
  });

  it('mostrar algo oculto desde un perfil fijo pasa a Personalizado con solo ese cambio', () => {
    const r = conVisibilidad(estado({ perfil: 'novato' }), 'modulo', 'tuneles', true);
    expect(r.perfil).toBe('personalizado');
    expect(r.base).toBe('novato');
    expect(r.modulosOcultos).toEqual(['telegram', 'contenedores', 'depuracion', 'registros']);
    const h = conVisibilidad(r, 'herramienta', 'json', false);
    expect(h.herramientasOcultas).toContain('json');
    expect(conVisibilidad(h, 'herramienta', 'json', true).herramientasOcultas).not.toContain(
      'json',
    );
  });

  it('un módulo esencial o un id raro no cambian nada', () => {
    const e = estado({ perfil: 'experto' });
    expect(conVisibilidad(e, 'modulo', 'servicios', false)).toBe(e);
    expect(conVisibilidad(e, 'modulo', 'noExiste', false)).toBe(e);
    expect(conVisibilidad(e, 'herramienta', '../x', false)).toBe(e);
  });

  it('Restablecer vuelve al perfil de partida y vacía las listas', () => {
    const p = conVisibilidad(estado({ perfil: 'novato' }), 'modulo', 'tuneles', true);
    expect(perfilModificado(p)).toBe(true);
    expect(perfilModificado(personalizar(estado({ perfil: 'novato' })))).toBe(false);
    expect(restablecerPerfil(p)).toEqual({ perfil: 'novato', base: 'novato', ...VACIO });
  });

  it('las listas se limpian: sin repetidos, sin esenciales, sin ids con forma rara', () => {
    expect(modulosOcultosValidos(['correo', 'correo', 'ajustes', 'x'])).toEqual(['correo']);
    expect(herramientasOcultasValidas(['json', 'json', '../a', ''])).toEqual(['json']);
  });
});

describe('perfiles de uso: preferencias y compatibilidad', () => {
  it('una instalación nueva empieza en Intermedio', () => {
    const ui = PreferenciasUiSchema.parse(undefined);
    expect(ui.perfilUso).toBe('intermedio');
    expect(ui.modulosOcultos).toEqual([]);
    expect(ui.herramientasOcultas).toEqual([]);
    expect(ConfigSchema.parse({}).ui.perfilUso).toBe('intermedio');
  });

  it('una configuración anterior (sin el campo) empieza en Experto', () => {
    expect(heredarPerfilUso({ sitios: [] })).toEqual({ sitios: [], ui: { perfilUso: 'experto' } });
    expect(heredarPerfilUso({ ui: { tema: 'oscuro' } })).toEqual({
      ui: { tema: 'oscuro', perfilUso: 'experto' },
    });
    const elegido = { ui: { perfilUso: 'novato' } };
    expect(heredarPerfilUso(elegido)).toBe(elegido);
    expect(heredarPerfilUso(null)).toBe(null);
    expect(ConfigSchema.parse(heredarPerfilUso({})).ui.perfilUso).toBe('experto');
  });

  it('un valor raro guardado cae al de por omisión sin romper el config', () => {
    const ui = PreferenciasUiSchema.parse({
      perfilUso: 'dios',
      modulosOcultos: ['ajustes', 'correo', 7],
      herramientasOcultas: 'x',
    });
    expect(ui.perfilUso).toBe('intermedio');
    expect(ui.modulosOcultos).toEqual([]);
    expect(ui.herramientasOcultas).toEqual([]);
    expect(
      PreferenciasUiSchema.parse({ modulosOcultos: ['ajustes', 'correo'] }).modulosOcultos,
    ).toEqual(['correo']);
  });

  it('los cambios que pide la interfaz son estrictos', () => {
    expect(CambiosPreferenciasUiSchema.safeParse({ perfilUso: 'novato' }).success).toBe(true);
    expect(CambiosPreferenciasUiSchema.safeParse({ perfilUso: 'otro' }).success).toBe(false);
    expect(CambiosPreferenciasUiSchema.safeParse({ modulosOcultos: ['ajustes'] }).success).toBe(
      false,
    );
    expect(CambiosPreferenciasUiSchema.safeParse({ herramientasOcultas: ['../x'] }).success).toBe(
      false,
    );
    expect(
      CambiosPreferenciasUiSchema.safeParse({
        perfilUso: 'personalizado',
        perfilUsoBase: 'novato',
        modulosOcultos: ['tuneles'],
        herramientasOcultas: ['wsl'],
      }).success,
    ).toBe(true);
  });
});
