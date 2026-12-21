import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createMemoryHistory, createRouter, type RouteRecordRaw } from 'vue-router';
import { describe, expect, it } from 'vitest';
import { diccionarios } from '../src/renderer/i18n';
import {
  MOTORES_LOCALES,
  PANTALLAS,
  REDIRECCIONES,
  RUTA_DESCONOCIDA,
  destinoIa,
} from '../src/renderer/rutas';
import {
  GRUPOS_INSTALABLES,
  TODOS_INSTALABLES,
  gruposAgregables,
  instaladosCargados,
} from '../src/renderer/utilidades/agregarServicio';
import {
  CLAVE_MOTOR_LOCAL,
  guardarMotorLocal,
  leerMotorLocal,
  motorLocalPorDefecto,
} from '../src/renderer/utilidades/iaLocal';
import {
  esMotorPma,
  hayMotorMysqlEncendido,
  motivoPmaApagado,
} from '../src/renderer/utilidades/phpMyAdminMenu';

/** Ronda Q5b: filtrado de lo instalable, menú de phpMyAdmin, rutas y subpestañas de IA › Local. */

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

describe('Agregar un servicio: solo lo que falta', () => {
  const nada: Record<string, string[]> = Object.fromEntries(TODOS_INSTALABLES.map((s) => [s, []]));

  it('sin nada instalado ofrece todo, en sus tres grupos', () => {
    const g = gruposAgregables(nada);
    expect(g.map((x) => x.clave)).toEqual(['web', 'bd', 'otros']);
    expect(g.flatMap((x) => x.servicios)).toEqual([...TODOS_INSTALABLES]);
  });

  it('lo instalado (alguna versión) no se repite y un grupo vacío desaparece', () => {
    const g = gruposAgregables({
      ...nada,
      nginx: ['1.27.0'],
      php: ['8.3.1'],
      apache: ['2.4.62'],
      mysql: ['8.4.0'],
    });
    expect(g.map((x) => x.clave)).toEqual(['bd', 'otros']);
    const todos = g.flatMap((x) => x.servicios);
    for (const s of ['nginx', 'php', 'apache', 'mysql'] as const) expect(todos).not.toContain(s);
    expect(todos).toContain('mariadb');
  });

  it('con todo instalado no queda ningún grupo (la vista se reduce a una línea)', () => {
    const lleno = Object.fromEntries(TODOS_INSTALABLES.map((s) => [s, ['1.0']]));
    expect(gruposAgregables(lleno)).toEqual([]);
  });

  it('lo que se está instalando ahora sigue a la vista hasta terminar', () => {
    const g = gruposAgregables({ ...nada, redis: ['7'] }, new Set(['redis']));
    expect(g.flatMap((x) => x.servicios)).toContain('redis');
  });

  it('el grupo de bases de datos conserva su foco («Bases de datos sin motor»)', () => {
    const bd = GRUPOS_INSTALABLES.find((g) => g.clave === 'bd');
    expect(bd?.foco).toBe('instalar:bd');
    expect(gruposAgregables(nada).find((g) => g.clave === 'bd')?.foco).toBe('instalar:bd');
  });

  it('solo se pinta cuando ya se sabe qué hay instalado de todo', () => {
    expect(instaladosCargados({})).toBe(false);
    expect(instaladosCargados({ ...nada, ngrok: undefined as unknown as string[] })).toBe(false);
    expect(instaladosCargados(nada)).toBe(true);
  });

  it('cada servicio ofrecido tiene su línea «para qué sirve» en los 16 idiomas', () => {
    for (const id of [
      'es',
      'en',
      'pt',
      'fr',
      'de',
      'it',
      'ru',
      'uk',
      'zh',
      'ja',
      'ko',
      'hi',
      'tr',
      'id',
      'pl',
      'nl',
    ] as const) {
      const t = diccionarios[id].q5b.agregar;
      for (const s of TODOS_INSTALABLES) {
        expect(t.paraQue[s], `${id}:${s}`).toBeTruthy();
      }
      expect(t.todoInstalado, id).toBeTruthy();
    }
  });
});

describe('Abrir phpMyAdmin: cuándo se puede y por qué no', () => {
  const t = diccionarios.es.q5b.pma;
  const listo = { disponible: true as const, rama: '8.3' };
  const proyecto = { id: 'a', nombre: 'a', base: 'a_db' };

  it('con todo en marcha y algún proyecto con MySQL, se puede abrir', () => {
    expect(
      motivoPmaApagado({ disponibilidad: listo, motorEncendido: true, proyectos: [proyecto] }),
    ).toBeNull();
  });

  it('sin PHP encendido explica qué falta de PHP / phpMyAdmin', () => {
    const m = motivoPmaApagado({
      disponibilidad: { disponible: false, causa: 'sin_php' } as never,
      motorEncendido: true,
      proyectos: [proyecto],
    });
    expect(m).toBe(diccionarios.es.servicios.phpmyadmin.encenderPhp);
  });

  it('con MySQL/MariaDB apagado lo dice', () => {
    expect(
      motivoPmaApagado({ disponibilidad: listo, motorEncendido: false, proyectos: [proyecto] }),
    ).toBe(t.encenderMotor);
  });

  it('sin ningún proyecto con base MySQL o MariaDB lo dice', () => {
    expect(motivoPmaApagado({ disponibilidad: listo, motorEncendido: true, proyectos: [] })).toBe(
      t.sinProyectos,
    );
  });

  it('mientras se leen los proyectos no se declara «sin proyectos»', () => {
    expect(
      motivoPmaApagado({ disponibilidad: listo, motorEncendido: true, proyectos: null }),
    ).toBeNull();
  });

  it('solo MySQL y MariaDB entran en el menú; PostgreSQL no', () => {
    expect(esMotorPma('mysql')).toBe(true);
    expect(esMotorPma('mariadb')).toBe(true);
    expect(esMotorPma('postgresql')).toBe(false);
    expect(esMotorPma(null)).toBe(false);
  });

  it('detecta un MySQL o MariaDB encendido (cualquier instancia)', () => {
    expect(hayMotorMysqlEncendido([{ id: 'redis', estado: 'encendido' }])).toBe(false);
    expect(hayMotorMysqlEncendido([{ id: 'mysql', estado: 'apagado' }])).toBe(false);
    expect(hayMotorMysqlEncendido([{ id: 'mariadb-11.4', estado: 'encendido' }])).toBe(true);
    expect(hayMotorMysqlEncendido([{ id: 'mysql', estado: 'encendido' }])).toBe(true);
  });
});

describe('IA › Local: subpestañas Ollama y LM Studio', () => {
  it('rutas /ia/local/ollama y /ia/local/lmstudio; /ia/local sigue valiendo', async () => {
    for (const m of MOTORES_LOCALES) {
      const ruta = await ir(destinoIa('local', m));
      expect(ruta.path).toBe(`/ia/local/${m}`);
      expect(ruta.params['pestana']).toBe('local');
      expect(ruta.params['motor']).toBe(m);
    }
    const base = await ir('/ia/local');
    expect(base.name).toBe('ia');
    expect(base.params['pestana']).toBe('local');
    expect(base.params['motor'] ?? '').toBe('');
    expect((await ir('/ia-local')).path).toBe('/ia/local');
    // Un motor inventado cae en Inicio.
    expect((await ir('/ia/local/otro')).name).toBe('inicio');
  });

  it('el motor solo viaja en la ruta de la pestaña Local', () => {
    expect(destinoIa('nube', 'ollama')).toEqual({ name: 'ia', params: { pestana: 'nube' } });
    expect(destinoIa('local')).toEqual({ name: 'ia', params: { pestana: 'local' } });
  });

  it('por omisión: el único motor encendido; con los dos o ninguno, Ollama', () => {
    const e = (
      o: 'encendido' | 'apagado' | 'noInstalado',
      l: 'encendido' | 'apagado' | 'noInstalado',
    ) => ({
      ollama: o,
      lmstudio: l,
    });
    expect(motorLocalPorDefecto(e('apagado', 'encendido'), null)).toBe('lmstudio');
    expect(motorLocalPorDefecto(e('noInstalado', 'encendido'), null)).toBe('lmstudio');
    expect(motorLocalPorDefecto(e('encendido', 'apagado'), null)).toBe('ollama');
    expect(motorLocalPorDefecto(e('encendido', 'encendido'), null)).toBe('ollama');
    expect(motorLocalPorDefecto(e('apagado', 'apagado'), null)).toBe('ollama');
    expect(motorLocalPorDefecto(e('noInstalado', 'noInstalado'), null)).toBe('ollama');
  });

  it('no adivina mientras no se sepa cómo están los dos', () => {
    expect(motorLocalPorDefecto({ ollama: 'encendido', lmstudio: null }, null)).toBeNull();
    expect(motorLocalPorDefecto({ ollama: null, lmstudio: null }, null)).toBeNull();
  });

  it('la última elección manda sobre el estado', () => {
    const e = { ollama: 'encendido' as const, lmstudio: 'apagado' as const };
    expect(motorLocalPorDefecto(e, 'lmstudio')).toBe('lmstudio');
    expect(motorLocalPorDefecto({ ollama: null, lmstudio: null }, 'ollama')).toBe('ollama');
  });

  it('la elección se recuerda; basura, sin almacén o roto = sin elección', () => {
    const m = new Map<string, string>();
    const almacen = {
      getItem: (k: string) => m.get(k) ?? null,
      setItem: (k: string, v: string) => void m.set(k, v),
    };
    expect(leerMotorLocal(almacen)).toBeNull();
    guardarMotorLocal(almacen, 'lmstudio');
    expect(m.get(CLAVE_MOTOR_LOCAL)).toBe('lmstudio');
    expect(leerMotorLocal(almacen)).toBe('lmstudio');
    m.set(CLAVE_MOTOR_LOCAL, '<basura>');
    expect(leerMotorLocal(almacen)).toBeNull();
    expect(leerMotorLocal(undefined)).toBeNull();
    const roto = {
      getItem: () => {
        throw new Error('x');
      },
      setItem: () => {
        throw new Error('x');
      },
    };
    expect(leerMotorLocal(roto)).toBeNull();
    expect(() => guardarMotorLocal(roto, 'ollama')).not.toThrow();
  });
});

describe('Proyectos sin vista «Diagrama» aparte', () => {
  it('los enlaces viejos a la vista Diagrama llevan a Proyectos', async () => {
    expect((await ir('/proyectos/diagrama')).path).toBe('/proyectos');
    expect((await ir('/diagrama?foco=sitio:a')).path).toBe('/proyectos');
    expect((await ir('/diagrama?foco=sitio:a')).query).toEqual({ foco: 'sitio:a' });
    // ?vista=diagrama sigue siendo Proyectos (la vista se limpia al abrir).
    expect((await ir('/proyectos?vista=diagrama')).name).toBe('proyectos');
  });

  it('Proyectos limpia ?vista= y ya no tiene selector ni DiagramaServicios', () => {
    const f = readFileSync(
      path.join(__dirname, '..', 'src', 'renderer', 'vistas', 'Proyectos.vue'),
      'utf8',
    );
    expect(f).toContain("route.query['vista']");
    expect(f).toContain('<ResumenProyectos');
    expect(f).not.toContain('NRadioGroup');
    expect(f).not.toContain('DiagramaServicios');
  });

  it('DiagramaServicios ya no existe y el título de la sección de cada sitio es «Diagrama de servicios»', () => {
    const dir = path.join(__dirname, '..', 'src', 'renderer', 'componentes');
    expect(() => readFileSync(path.join(dir, 'DiagramaServicios.vue'), 'utf8')).toThrow();
    const sec = readFileSync(path.join(dir, 'SeccionTopologiaSitio.vue'), 'utf8');
    expect(sec).toContain('{{ t.diagrama }}');
    for (const id of ['es', 'en', 'de', 'ja'] as const) {
      const t = diccionarios[id].topologia;
      expect(t.seccion, id).toBe(t.diagrama);
    }
  });
});
