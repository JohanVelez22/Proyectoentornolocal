// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { IDIOMAS_UI } from '@pel/core';
import { createMemoryHistory, createRouter } from 'vue-router';
import { beforeEach, describe, expect, it } from 'vitest';
import type { Hallazgo } from '../src/shared/api';
import {
  irDesde,
  recordarOrigen,
  retornoNavegacion,
  tomarRetorno,
} from '../src/renderer/composables/origenNavegacion';
import { PANTALLAS } from '../src/renderer/rutas';
import { accesosDe } from '../src/renderer/utilidades/accesosDoctor';
import { CODIGOS_CON_GUIA, guiaDe } from '../src/renderer/utilidades/doctor';
import { diccionarios } from '../src/renderer/i18n';

const h = (revision: string, id: string, datos: Hallazgo['datos'] = {}): Hallazgo =>
  ({
    id,
    revision,
    gravedad: 'aviso',
    codigo: 'doctor.x',
    datos,
    evidencia: { codigo: 'texto', datos: { texto: '' } },
  }) as unknown as Hallazgo;

describe('accesos del Doctor: cada comprobación lleva a la vista exacta', () => {
  const ids = (x: Hallazgo): string[] => accesosDe(x).map((a) => a.id);

  it('puertos y rangos reservados: herramienta Puertos y la tarjeta del servicio', () => {
    expect(ids(h('puertos', 'puertos:8080', { servicio: 'nginx' }))).toEqual([
      'herramienta:puertos',
      'servicio:nginx',
    ]);
    expect(ids(h('rangos-reservados', 'rangos-reservados:3306', { servicio: 'mysql' }))).toEqual([
      'herramienta:puertos',
      'servicio:mysql',
    ]);
  });

  it('discos: Salud de discos y Uso del disco', () => {
    expect(ids(h('discos', 'discos:0'))).toEqual([
      'herramienta:saludDiscos',
      'herramienta:usoDisco',
    ]);
    const a = accesosDe(h('discos', 'discos:0'))[0]!;
    expect(a.ruta).toBe('Herramientas › Salud de discos');
  });

  it('servicios, certificados, ca, confianza, path, hosts, firewall y vcredist', () => {
    expect(ids(h('servicios', 'servicios:mysql'))).toEqual(['servicio:mysql']);
    expect(ids(h('certificados', 'certificados:mi-sitio'))).toEqual([
      'proyecto:mi-sitio',
      'ajustes:https',
    ]);
    expect(ids(h('ca', 'ca:vencimiento'))).toEqual(['ajustes:https']);
    expect(ids(h('confianza', 'confianza:firefox'))).toEqual(['ancla:confianza', 'ajustes:https']);
    expect(ids(h('path', 'path:duplicados'))).toEqual(['herramienta:entorno']);
    expect(ids(h('hosts', 'hosts:faltantes'))).toEqual(['ruta:proyectos']);
    expect(ids(h('firewall', 'firewall:reglas-acotadas'))).toEqual(['herramienta:compartir']);
    expect(ids(h('firewall', 'firewall:reglas-entrada'))).toEqual(['ruta:servicios']);
    expect(ids(h('vcredist', 'vcredist:ausente'))).toEqual(['ruta:servicios']);
  });

  it('sin lugar propio en la app (antivirus, enlazador, virtualización): sin accesos', () => {
    for (const r of ['antivirus', 'enlazador-msvc', 'virtualizacion'] as const) {
      expect(ids(h(r, `${r}:x`))).toEqual([]);
    }
    expect(ids(h('firewall', 'firewall:reglas-ajenas'))).toEqual([]);
  });
});

describe('guía: qué significa y cómo arreglarlo', () => {
  it('cubre todos los códigos de hallazgo que emite el núcleo', () => {
    const base = join(__dirname, '../../../packages/core/src/doctor/revisiones');
    const fuentes = [
      'antivirus',
      'ca',
      'discos',
      'enlazador',
      'firewall',
      'hosts',
      'path',
      'puertos',
      'servicios',
      'vcredist',
      'virtualizacion',
    ].map((f) => readFileSync(join(base, `${f}.ts`), 'utf8'));
    const emitidos = new Set<string>();
    for (const s of fuentes) {
      for (const m of s.matchAll(/codigo:\s*'(doctor\.[a-z_0-9]+)'/g)) emitidos.add(m[1]!);
    }
    // Los de la reparación y los resultados no son hallazgos.
    const noHallazgo =
      /reparacion|ya_resuelto|sin_puerto|reparaciones|firewall_(almacen|parcial|sin|registro)|ca_vieja|ca_vuelta/;
    const faltan = [...emitidos].filter(
      (c) => !noHallazgo.test(c) && !CODIGOS_CON_GUIA.includes(c),
    );
    expect(faltan).toEqual([]);
    // Los puertos se arman con `doctor.puerto_${quien}`.
    for (const q of [
      'ocupado',
      'iis',
      'http_sys',
      'flyenv',
      'xampp',
      'skype',
      'mismo',
      'reservado',
    ]) {
      expect(CODIGOS_CON_GUIA).toContain(`doctor.puerto_${q}`);
    }
  });

  it('existe en los 16 idiomas con las dos partes y sin placeholders sueltos', () => {
    for (const idioma of IDIOMAS_UI) {
      const d = (diccionarios as Record<string, typeof diccionarios.es>)[idioma]!;
      const grupos = Object.values(d.doctor.guia);
      expect(grupos.length, idioma).toBe(21);
      for (const g of grupos) {
        expect(g.significa.length, idioma).toBeGreaterThan(10);
        expect(g.arreglo.length, idioma).toBeGreaterThan(10);
        expect(g.significa + g.arreglo, idioma).not.toMatch(/[{}]/);
      }
      expect(
        Object.values(d.doctor.detalle).every((x) => x.length > 0),
        idioma,
      ).toBe(true);
    }
  });

  it('guiaDe devuelve null para un código desconocido (no se inventa)', () => {
    expect(guiaDe('doctor.inventado')).toBeNull();
    expect(guiaDe('doctor.disco_critico')?.arreglo).toContain('respaldo');
  });
});

describe('origen de navegación genérico: retorno con estado', () => {
  beforeEach(() => {
    retornoNavegacion.actual = null;
  });
  const montar = () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: PANTALLAS.map((p) => ({
        path: p.path.replace(/\(.*?\)/g, ''),
        name: p.name,
        meta: { seccion: p.seccion },
        component: { render: () => null },
      })),
    });
    router.afterEach((to, from) => recordarOrigen(from, to));
    return router;
  };

  it('irDesde guarda el estado, se conserva en la pantalla de destino y se entrega una vez', async () => {
    const router = montar();
    await router.push({ name: 'doctor' });
    await irDesde(
      router,
      { name: 'servicios' },
      { nombre: 'doctor', datos: { hallazgo: 'a' }, foco: 'hallazgo:a' },
    );
    expect(router.currentRoute.value.name).toBe('servicios');
    expect(retornoNavegacion.actual?.ruta).toBe('/doctor');
    // Un cambio dentro de la misma pantalla (quitar ?foco=) no lo borra.
    await router.replace({ name: 'servicios', query: { x: '1' } });
    expect(retornoNavegacion.actual).not.toBeNull();
    const r = tomarRetorno('doctor');
    expect(r?.datos).toEqual({ hallazgo: 'a' });
    expect(tomarRetorno('doctor')).toBeNull();
  });

  it('seguir a una tercera pantalla lo descarta; otra pantalla no lo recibe', async () => {
    const router = montar();
    await router.push({ name: 'doctor' });
    await irDesde(router, { name: 'ajustes' }, { nombre: 'doctor', datos: {} });
    expect(tomarRetorno('proyectos')).toBeNull();
    await router.push({ name: 'registros' });
    expect(retornoNavegacion.actual).toBeNull();
  });
});

describe('la barra «Volver a …» y el Doctor usan el mecanismo', () => {
  const fuente = (...p: string[]): string =>
    readFileSync(join(__dirname, '../src/renderer', ...p), 'utf8');
  it('Marco la monta y Doctor recupera el retorno', () => {
    expect(fuente('componentes', 'Marco.vue')).toContain('<BarraVolver />');
    const d = fuente('vistas', 'Doctor.vue');
    expect(d).toContain("tomarRetorno('doctor')");
    expect(d).toContain('restaurarDesplazamiento(retorno.scroll)');
  });
  it('el detalle abierto vive en el store (sobrevive a salir y volver)', () => {
    expect(fuente('stores', 'doctor.ts')).toContain('alternarAbierto');
    expect(fuente('componentes', 'TarjetaHallazgo.vue')).toContain('doctor.alternarAbierto');
  });
});
