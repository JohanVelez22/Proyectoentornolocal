import {
  CODIGOS_AVISO_TRASLADO,
  IDIOMAS_UI,
  MOTIVOS_ENV_MANUAL,
  PARAMETROS_ERROR,
  TIPOS_OBJETO_TRASLADO,
  type AvisoTraslado,
  type PlanEnvTraslado,
} from '@pel/core';
import { describe, expect, it } from 'vitest';
import { IDIOMAS } from '../src/shared/idiomas';
import { fuentes, type Textos } from '../src/renderer/i18n';
import { textoAvisoTraslado, textoMotivoEnv } from '../src/renderer/utilidades/avisosTraslado';
import { contar } from '../src/renderer/utilidades/plurales';

/**
 * Los avisos del cambio de versión de una base de datos viajan como dato y la interfaz los escribe
 * en su idioma. Aquí se lee cada diccionario TAL COMO SE ESCRIBIÓ (`fuentes`, sin el respaldo en
 * inglés): los 16 idiomas completos tienen que traer su propia frase para cada código.
 */
type TextosTraslado = Textos['traslado'];

const PARCIALES = new Set(['vi', 'th', 'sv', 'cs', 'ro', 'el']);
const COMPLETOS = IDIOMAS_UI.filter((i) => !PARCIALES.has(i));
const locale = (i: string): string => IDIOMAS.find((x) => x.id === i)?.localeIntl ?? i;
const de = (i: string): TextosTraslado =>
  (fuentes as Record<string, { traslado?: TextosTraslado }>)[i]!.traslado!;

const SQL = 'SHOW CREATE TRIGGER `tienda`.`pedidos_tocar`';
const SQL_ROL = `CREATE ROLE "ana" LOGIN PASSWORD '…';`;
const SQL_BASE = 'REASSIGN OWNED BY CURRENT_USER TO "tienda_u";';
const obj = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ tipo: 'disparador' as const, nombre: `t${i + 1}` }));

/** Un aviso de cada código, con `total` elementos donde hay una lista. */
function ejemplos(total: number): AvisoTraslado[] {
  const visibles = Math.min(total, 8);
  const comun = { texto: 'TEXTO-EN-ESPAÑOL', base: 'tienda' };
  return [
    { ...comun, codigo: 'traslado.herramienta', detalle: 'mysqldump: Got error: 1045' },
    {
      ...comun,
      codigo: 'traslado.recreados',
      objetos: obj(visibles),
      total,
      origen: 'mysql@8.0',
      destino: 'mysql@8.4',
    },
    {
      ...comun,
      codigo: 'traslado.objeto_no_trasladado',
      objeto: { tipo: 'disparador', nombre: 'pedidos_tocar' },
      origen: 'mysql@8.0',
      destino: 'mysql@8.4',
      sql: SQL,
    },
    {
      ...comun,
      codigo: 'traslado.usuario_no_copiado',
      usuario: "'ana'@'localhost'",
      destino: 'mysql@8.4',
      sql: SQL_ROL,
    },
    {
      ...comun,
      codigo: 'traslado.definidores_sin_cuenta',
      cuentas: Array.from({ length: visibles }, (_, i) => `c${i + 1}@%`),
      total,
      destino: 'mysql@8.4',
    },
    {
      ...comun,
      codigo: 'traslado.pg_objetos_no_trasladados',
      objetos: Array.from({ length: visibles }, (_, i) => ({
        tipo: 'indice' as const,
        nombre: `i${i + 1}`,
        tabla: 'pedidos',
      })),
      total,
      origen: 'postgresql@16',
      destino: 'postgresql@17',
    },
    {
      ...comun,
      codigo: 'traslado.pg_dueno_no_copiado',
      usuario: 'tienda_u',
      destino: 'postgresql@17',
      sql: SQL_ROL,
      sqlEnBase: SQL_BASE,
    },
    {
      ...comun,
      codigo: 'traslado.pg_roles_sin_copiar',
      roles: Array.from({ length: visibles }, (_, i) => `rol${i + 1}`),
      total,
      destino: 'postgresql@17',
      sql: SQL_ROL,
    },
    { ...comun, codigo: 'traslado.sin_comprobar', origen: 'mysql@8.0', destino: 'mysql@8.4' },
    { ...comun, codigo: 'traslado.con_definer', destino: 'mysql@8.4' },
    {
      ...comun,
      codigo: 'traslado.proyecto_en_origen',
      proyecto: 'Tienda',
      origen: 'mysql@8.0',
      puertoOrigen: 3306,
      destino: 'mysql@8.4',
      puertoDestino: 3307,
      archivo: '.env',
    },
  ] as AvisoTraslado[];
}

/** Hojas de un árbol de textos: ruta → texto. */
function hojas(o: unknown, pre = ''): Map<string, string> {
  const res = new Map<string, string>();
  if (typeof o === 'string') res.set(pre, o);
  else if (o && typeof o === 'object') {
    for (const [k, v] of Object.entries(o)) {
      for (const [r, t] of hojas(v, pre ? `${pre}.${k}` : k)) res.set(r, t);
    }
  }
  return res;
}
const marcas = (s: string): string[] => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]!).sort();

const CON_LISTA = [
  'traslado.recreados',
  'traslado.definidores_sin_cuenta',
  'traslado.pg_objetos_no_trasladados',
  'traslado.pg_roles_sin_copiar',
] as const;

describe('avisos del cambio de versión: los 16 idiomas', () => {
  it('los ejemplos de esta prueba cubren todos los códigos que puede mandar el núcleo', () => {
    expect(
      ejemplos(1)
        .map((a) => a.codigo)
        .sort(),
    ).toEqual([...CODIGOS_AVISO_TRASLADO].sort());
  });

  it('son 16 idiomas y cada uno trae su propio módulo, con las mismas claves y marcas que el español', () => {
    expect(COMPLETOS).toHaveLength(16);
    const ref = hojas(de('es'));
    for (const i of COMPLETOS) {
      const suyo = (fuentes as Record<string, { traslado?: unknown }>)[i]!.traslado;
      expect(suyo, `${i} no trae traslado`).toBeDefined();
      const h = hojas(suyo);
      expect([...h.keys()].sort(), i).toEqual([...ref.keys()].sort());
      for (const [ruta, texto] of h) {
        expect(marcas(texto), `${i}: ${ruta}`).toEqual(marcas(ref.get(ruta)!));
        expect(texto.trim(), `${i}: ${ruta}`).not.toBe('');
      }
    }
  });

  it('cada idioma tiene frase para cada código, cada motivo manual y cada tipo de objeto', () => {
    for (const i of COMPLETOS) {
      const t = de(i);
      for (const c of CODIGOS_AVISO_TRASLADO) {
        if (c === 'traslado.herramienta') continue; // lo que dijo la herramienta va tal cual
        expect(Object.hasOwn(t.avisos, c), `${i}: ${c}`).toBe(true);
      }
      for (const m of MOTIVOS_ENV_MANUAL) expect(t.env.motivos[m], `${i}: ${m}`).toBeTruthy();
      for (const tipo of TIPOS_OBJETO_TRASLADO) expect(t.tipos[tipo], `${i}: ${tipo}`).toBeTruthy();
    }
  });

  it('ningún idioma copia el inglés ni el español como relleno', () => {
    const en = hojas(de('en'));
    const es = hojas(de('es'));
    // Formatos sin palabras y nombres de tipo, que varios idiomas comparten (trigger, index…).
    const NEUTRAS = /^(objeto|separador|conBase|tipos\..*)$/;
    for (const i of COMPLETOS) {
      for (const [ruta, texto] of hojas(de(i))) {
        // Una palabra suelta puede coincidir entre idiomas hermanos («Antes» en es y pt).
        if (NEUTRAS.test(ruta) || texto.length < 20) continue;
        if (i !== 'en') expect(texto, `${i}: ${ruta} igual que en inglés`).not.toBe(en.get(ruta));
        if (i !== 'es') expect(texto, `${i}: ${ruta} igual que en español`).not.toBe(es.get(ruta));
      }
    }
  });

  it.each([1, 3, 21])(
    'con %i elementos cada aviso se escribe entero: sin marcas sin rellenar, con la base, el SQL literal y sin el texto en español',
    (total) => {
      for (const i of COMPLETOS) {
        for (const a of ejemplos(total)) {
          const texto = textoAvisoTraslado(a, de(i), locale(i));
          const donde = `${i}: ${a.codigo}`;
          expect(texto, donde).not.toMatch(/\{\w+\}/);
          expect(texto, donde).not.toContain('undefined');
          expect(texto, donde).not.toContain('TEXTO-EN-ESPAÑOL');
          if (a.codigo !== 'traslado.proyecto_en_origen') expect(texto, donde).toContain('tienda');
          if ('sql' in a) expect(texto, donde).toContain(a.sql);
          if ('sqlEnBase' in a) expect(texto, donde).toContain(a.sqlEnBase);
          if (a.codigo === 'traslado.herramienta') {
            expect(texto, donde).toContain('mysqldump: Got error: 1045');
          }
          if (a.codigo === 'traslado.proyecto_en_origen') {
            expect(texto, donde).toContain('3306');
            expect(texto, donde).toContain('3307');
            expect(texto, donde).toContain('.env');
          }
        }
      }
    },
  );

  it('uno o varios: la frase cambia con la cantidad y no con la categoría de plural (en ruso 21 no es «uno»)', () => {
    const inicio = (s: string): string => s.split('{lista}')[0]!;
    const fin = (s: string): string => s.split('{lista}')[1]!.split('{')[0]!;
    for (const i of COMPLETOS) {
      const t = de(i);
      for (const c of CON_LISTA) {
        const f = t.avisos[c];
        const uno = ejemplos(1).find((a) => a.codigo === c)!;
        const varios = ejemplos(21).find((a) => a.codigo === c)!;
        const texto1 = textoAvisoTraslado(uno, t, locale(i));
        const texto21 = textoAvisoTraslado(varios, t, locale(i));
        expect(texto1, `${i}: ${c}`).toContain(inicio(f.uno));
        expect(texto1, `${i}: ${c}`).toContain(fin(f.uno));
        expect(texto21, `${i}: ${c}`).toContain(inicio(f.varios));
        expect(texto21, `${i}: ${c}`).toContain(fin(f.varios));
      }
    }
    // Idiomas con singular y plural distintos: las dos formas no pueden ser la misma frase.
    for (const i of ['es', 'en', 'pt', 'fr', 'de', 'it', 'ru', 'uk', 'pl', 'nl', 'tr', 'hi']) {
      for (const c of CON_LISTA) {
        const f = de(i).avisos[c];
        expect(f.uno, `${i}: ${c}`).not.toBe(f.varios);
      }
    }
  });

  it('una lista cortada dice cuántos faltan, con el número en el formato del idioma', () => {
    for (const i of COMPLETOS) {
      const a = ejemplos(21).find((x) => x.codigo === 'traslado.pg_roles_sin_copiar')!;
      const texto = textoAvisoTraslado(a, de(i), locale(i));
      expect(texto, i).toContain('rol8');
      expect(texto, i).not.toContain('rol9');
      expect(texto, i).toContain(new Intl.NumberFormat(locale(i)).format(13));
    }
  });

  it('«se cambiaron N líneas» usa las formas de plural de cada idioma (ruso, ucraniano y polaco tienen tres)', () => {
    for (const i of ['ru', 'uk', 'pl']) {
      const f = de(i).env.hecho;
      const frases = [1, 2, 5].map((n) => contar(f, n, locale(i)).replace(/\d+/, 'N'));
      expect(new Set(frases).size, i).toBe(3);
    }
    // En ruso 21 vuelve a la forma de 1 («21 строка») y 22 a la de 2.
    const ru = de('ru').env.hecho;
    expect(contar(ru, 21, 'ru-RU')).toBe(ru.one.replace('{n}', '21'));
    expect(contar(ru, 22, 'ru-RU')).toBe(ru.few.replace('{n}', '22'));
    for (const i of COMPLETOS) {
      for (const n of [1, 2, 5, 21]) {
        expect(contar(de(i).env.hecho, n, locale(i)), i).toContain(
          new Intl.NumberFormat(locale(i)).format(n),
        );
      }
    }
  });

  it('un código que esta interfaz no conoce se muestra con el texto que trae el aviso', () => {
    const raro = { codigo: 'traslado.futuro', texto: 'Texto del núcleo', base: 'b' } as never;
    expect(textoAvisoTraslado(raro, de('en'), 'en-US')).toBe('Texto del núcleo');
  });

  it('lo que hay que hacer a mano se explica en cada idioma, con el archivo, el puerto y la línea de ejemplo sin traducir', () => {
    const plan = (motivo: PlanEnvTraslado['motivo']): PlanEnvTraslado => ({
      sitioId: 'tienda',
      proyecto: 'Tienda',
      archivo: 'C:\\proyectos\\tienda\\.env',
      base: 'tienda',
      origen: 'mysql@8.0',
      puertoOrigen: 3306,
      destino: 'mysql@8.4',
      puertoDestino: 3307,
      motivo,
      cambios: [],
      huella: null,
      cacheLaravel: false,
    });
    for (const i of COMPLETOS) {
      for (const m of MOTIVOS_ENV_MANUAL) {
        const r = textoMotivoEnv(plan(m), de(i));
        expect(r.motivo, `${i}: ${m}`).not.toMatch(/\{\w+\}/);
        expect(r.pasos, `${i}: ${m}`).not.toMatch(/\{\w+\}/);
        expect(r.motivo.length, `${i}: ${m}`).toBeGreaterThan(8);
        expect(r.pasos, `${i}: ${m}`).toContain('3307');
        expect(r.pasos, `${i}: ${m}`).toContain(
          m === 'wp_config' ? "define('DB_HOST', '127.0.0.1:3307');" : 'DB_PORT=3307',
        );
        expect(r.pasos, `${i}: ${m}`).toContain(
          m === 'wp_config' ? 'wp-config.php' : m === 'env_local' ? '.env.local' : '.env',
        );
      }
      expect(textoMotivoEnv(plan('valor_distinto'), de(i)).motivo, i).toContain('3306');
    }
  });

  it('los errores de apuntar el .env tienen texto propio en los 16 idiomas, con sus parámetros', () => {
    const CODIGOS = Object.keys(PARAMETROS_ERROR).filter((c) => c.startsWith('bd.env_'));
    expect(CODIGOS).toHaveLength(7);
    const cod = (i: string): Record<string, string | undefined> =>
      (fuentes as unknown as Record<string, { errores: { codigos: Record<string, string> } }>)[i]!
        .errores.codigos;
    for (const i of COMPLETOS) {
      for (const c of CODIGOS) {
        const texto = cod(i)[c];
        expect(texto, `${i}: ${c}`).toBeTruthy();
        expect(marcas(texto!), `${i}: ${c}`).toEqual(
          [...PARAMETROS_ERROR[c as keyof typeof PARAMETROS_ERROR]].sort(),
        );
        if (i !== 'en') expect(texto, `${i}: ${c}`).not.toBe(cod('en')[c]);
      }
    }
  });
});
