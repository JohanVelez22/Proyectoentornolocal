import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createMemoryHistory, createRouter, type RouteRecordRaw } from 'vue-router';
import { describe, expect, it } from 'vitest';
import { ACCESOS_NAV, GRUPOS_NAV, SECCIONES_NAV, gruposVisibles } from '../src/renderer/navegacion';
import { modulosVisibles } from '@pel/core';
import { PANTALLAS, REDIRECCIONES, RUTA_DESCONOCIDA } from '../src/renderer/rutas';
import { diccionarios } from '../src/renderer/i18n';

const fuente = (...p: string[]): string =>
  readFileSync(path.join(__dirname, '..', 'src', 'renderer', ...p), 'utf8');

/** El router real (la misma tabla de rutas) con vistas vacías y sin navegador. */
function crearRouter() {
  const vacia = { render: () => null };
  const rutas: RouteRecordRaw[] = [
    ...PANTALLAS.map((p): RouteRecordRaw => ({
      path: p.path,
      name: p.name,
      component: vacia,
      meta: { seccion: p.seccion },
    })),
    ...REDIRECCIONES,
    RUTA_DESCONOCIDA,
  ];
  return createRouter({ history: createMemoryHistory(), routes: rutas });
}

async function ir(destino: Parameters<ReturnType<typeof crearRouter>['push']>[0]) {
  const r = crearRouter();
  await r.push(destino);
  return r.currentRoute.value;
}

describe('redirecciones de rutas viejas (D38a)', () => {
  it('/sitios → /proyectos', async () => {
    const ruta = await ir('/sitios');
    expect(ruta.name).toBe('proyectos');
    expect(ruta.fullPath).toBe('/proyectos');
  });

  it('/php → Servicios › PHP, con sus parámetros', async () => {
    const ruta = await ir('/php?foco=algo');
    expect(ruta.name).toBe('servicios.php');
    expect(ruta.path).toBe('/servicios/php');
    expect(ruta.query).toEqual({ foco: 'algo' });
    expect(ruta.meta.seccion).toBe('servicios');
  });

  it('/agentes → IA › Agentes, y conserva ?sitio=', async () => {
    const ruta = await ir('/agentes?sitio=mi-proyecto');
    expect(ruta.name).toBe('ia');
    expect(ruta.params['pestana']).toBe('agentes');
    expect(ruta.path).toBe('/ia/agentes');
    expect(ruta.query).toEqual({ sitio: 'mi-proyecto' });
    expect(ruta.meta.seccion).toBe('ia');
  });

  it('/ia-local → IA › Modelos locales', async () => {
    const ruta = await ir('/ia-local');
    expect(ruta.name).toBe('ia');
    expect(ruta.params['pestana']).toBe('local');
  });

  it('una ruta desconocida lleva a Inicio', async () => {
    expect((await ir('/no-existe/nada')).name).toBe('inicio');
  });

  it('cada redirección apunta a una ruta que existe', () => {
    const r = crearRouter();
    for (const rd of REDIRECCIONES) {
      const resuelta = r.resolve(rd.path);
      expect(resuelta.matched.length, rd.path).toBeGreaterThan(0);
      expect(r.currentRoute.value).toBeDefined();
    }
  });
});

describe('pantallas que siguen siendo rutas', () => {
  it('/contenedores sigue funcionando aunque la barra lateral la oculte', async () => {
    const ruta = await ir('/contenedores');
    expect(ruta.name).toBe('contenedores');
    expect(ruta.meta.seccion).toBe('contenedores');
  });

  it('/ia sin pestaña y las tres pestañas de IA', async () => {
    expect((await ir('/ia')).name).toBe('ia');
    for (const p of ['agentes', 'nube', 'local']) {
      const ruta = await ir({ name: 'ia', params: { pestana: p } });
      expect(ruta.path).toBe(`/ia/${p}`);
    }
    // Una pestaña inventada no es de IA: cae en Inicio.
    expect((await ir('/ia/otra')).name).toBe('inicio');
  });

  it('Versiones de Servicios mantiene su parámetro y el foco', async () => {
    const ruta = await ir('/servicios/versiones/php?foco=version:php:8.4.1');
    expect(ruta.name).toBe('servicios.versiones');
    expect(ruta.params['servicio']).toBe('php');
    expect(ruta.query['foco']).toBe('version:php:8.4.1');
  });
});

describe('barra lateral (D38a)', () => {
  const SIN_CAMBIOS = { modulosOcultos: [] };
  const conPerfil = (p: Parameters<typeof modulosVisibles>[0], ocultos: string[] = []) =>
    gruposVisibles(modulosVisibles(p, { modulosOcultos: ocultos })).flatMap((g) => g.secciones);

  it('Intermedio tiene 13 entradas (con Telegram): Contenedores, PHP y Agentes no están', () => {
    const visibles = gruposVisibles(modulosVisibles('intermedio', SIN_CAMBIOS)).flatMap(
      (g) => g.secciones,
    );
    expect(visibles).toEqual([
      'inicio',
      'proyectos',
      'servicios',
      'basesDeDatos',
      'correo',
      'ia',
      'tuneles',
      'telegram',
      'herramientas',
      'depuracion',
      'doctor',
      'confianza',
      'registros',
    ]);
    expect(visibles).toHaveLength(13);
  });

  it('Experto ve las 14, con Contenedores', () => {
    const visibles = conPerfil('experto');
    expect(visibles).toContain('contenedores');
    expect(visibles).toHaveLength(14);
  });

  it('Novato ve lo esencial más Correo e IA, en el orden de siempre y sin grupos vacíos', () => {
    expect(conPerfil('novato')).toEqual([
      'inicio',
      'proyectos',
      'servicios',
      'basesDeDatos',
      'correo',
      'ia',
      'herramientas',
      'doctor',
      'confianza',
    ]);
    const grupos = gruposVisibles(['inicio']);
    expect(grupos).toEqual([{ grupo: 'trabajo', secciones: ['inicio'] }]);
  });

  it('Personalizado oculta lo marcado, pero nunca lo esencial', () => {
    const v = conPerfil('personalizado', ['correo', 'servicios', 'herramientas']);
    expect(v).not.toContain('correo');
    expect(v).toContain('servicios');
    expect(v).toContain('herramientas');
    expect(v).toContain('contenedores');
  });

  it('todo módulo del perfil es una sección del menú, y todo el menú está clasificado', () => {
    const delMenu = new Set<string>(SECCIONES_NAV);
    const todos = modulosVisibles('experto', SIN_CAMBIOS);
    for (const m of todos) expect(delMenu.has(m), m).toBe(true);
    expect([...todos].sort()).toEqual([...SECCIONES_NAV].sort());
  });

  it('la paleta sigue llegando a Contenedores, PHP, Agentes y Dominios', () => {
    expect(SECCIONES_NAV).toContain('contenedores');
    expect(SECCIONES_NAV).toContain('ajustes');
    // Dominios no es una entrada fija del menú; se llega por la paleta.
    expect(SECCIONES_NAV).not.toContain('dominios');
    const r = crearRouter();
    for (const a of ACCESOS_NAV) {
      expect(r.resolve(a.destino).matched.length, a.id).toBeGreaterThan(0);
    }
    expect(ACCESOS_NAV.map((a) => a.id)).toEqual(['php', 'agentes', 'dominios']);
    expect(r.resolve(ACCESOS_NAV[0]!.destino).path).toBe('/servicios/php');
    expect(r.resolve(ACCESOS_NAV[1]!.destino).path).toBe('/ia/agentes');
    expect(r.resolve(ACCESOS_NAV[2]!.destino).path).toBe('/dominios');
  });

  it('toda pantalla de la barra lateral tiene ruta con su nombre', () => {
    const nombres = new Set(PANTALLAS.map((p) => p.name));
    for (const s of SECCIONES_NAV) expect(nombres.has(s), s).toBe(true);
    for (const g of GRUPOS_NAV) expect(g.secciones.length).toBeGreaterThan(0);
  });

  it('el Marco arma la barra con el ajuste y la paleta suma los accesos', () => {
    expect(fuente('componentes', 'Marco.vue')).toContain(
      'gruposVisibles(preferencias.modulosVisibles)',
    );
    expect(fuente('componentes', 'PaletaComandos.vue')).toContain('ACCESOS_NAV');
  });

  it('Ayuda queda debajo de Ajustes en la barra lateral', () => {
    const marco = fuente('componentes', 'Marco.vue');
    expect(marco.indexOf("item('ajustes')")).toBeGreaterThan(0);
    expect(marco.indexOf("item('ayuda')")).toBeGreaterThan(marco.indexOf("item('ajustes')"));
    expect(SECCIONES_NAV.slice(-2)).toEqual(['ajustes', 'ayuda']);
  });

  it('los textos de las pestañas de IA existen en los 4 idiomas', () => {
    for (const [id, d] of Object.entries(diccionarios)) {
      for (const k of ['agentes', 'nube', 'local'] as const) {
        expect(d.ia.pestanas[k], `${id}:${k}`).toBeTruthy();
      }
      expect(d.preferencias.avanzadas, id).toBeTruthy();
    }
  });
});
