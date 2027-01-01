import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PlanParchePhp, TablaVersiones } from '../src/shared/api';
import { diccionarios } from '../src/renderer/i18n';
import { useVersiones, type FilaVersion } from '../src/renderer/stores/versiones';
import {
  pasoDelDialogo,
  textoSitiosAfectados,
  versionDePhp,
} from '../src/renderer/utilidades/parchePhp';

const fuente = (...p: string[]): string =>
  readFileSync(path.join(__dirname, '..', 'src', 'renderer', ...p), 'utf8');

const plan = (o: Partial<PlanParchePhp> = {}): PlanParchePhp => ({
  rama: '8.3',
  actual: '8.3.14',
  nueva: '8.3.20',
  sitiosAfectados: [],
  enUso: false,
  huella: 'fuerte',
  preparado: false,
  anteriorGuardado: null,
  anteriorSeBorrara: null,
  avisosExtensiones: [],
  ...o,
});

describe('pasoDelDialogo', () => {
  it('sin parche preparado → preparar; con parche preparado → cambiar', () => {
    expect(pasoDelDialogo(plan())).toBe('preparar');
    expect(pasoDelDialogo(plan({ preparado: true }))).toBe('cambiar');
  });
  it('sin parche nuevo pero con una versión anterior guardada → volver', () => {
    expect(pasoDelDialogo(plan({ nueva: null, anteriorGuardado: '8.3.14' }))).toBe('volver');
  });
});

describe('textoSitiosAfectados', () => {
  const sitios = Array.from({ length: 12 }, (_, i) => ({ id: `s${i}`, nombre: `Sitio ${i}` }));
  it('con 12 sitios y max 8: 8 visibles y 4 más', () => {
    const r = textoSitiosAfectados(sitios, 8);
    expect(r.visibles).toHaveLength(8);
    expect(r.resto).toBe(4);
  });
  it('con 0 sitios no hay nada', () => {
    expect(textoSitiosAfectados([], 8)).toEqual({ visibles: [], resto: 0 });
  });
  it('con menos sitios que el tope no hay resto', () => {
    expect(textoSitiosAfectados(sitios.slice(0, 3), 8)).toEqual({
      visibles: sitios.slice(0, 3),
      resto: 0,
    });
  });
});

describe('versionDePhp', () => {
  it('saca la versión 8.x de un parche y rechaza lo demás', () => {
    expect(versionDePhp('8.3.20')).toBe('8.3');
    expect(versionDePhp('8.3')).toBe('8.3');
    expect(versionDePhp('../x')).toBeNull();
    expect(versionDePhp('')).toBeNull();
  });
});

describe('DialogoActualizarPhp (estructura)', () => {
  const vue = fuente('componentes', 'DialogoActualizarPhp.vue');

  it('no usa confirm() del navegador y pide la confirmación dentro del diálogo', () => {
    expect(vue).not.toMatch(/\bconfirm\(/);
    expect(vue).toContain('confirmando.value = cual');
    // El botón que ejecuta el cambio solo existe cuando ya se pidió la confirmación.
    expect(vue).toMatch(/v-if="confirmando !== 'cambiar'"[\s\S]*?pedir\('cambiar'\)/);
    expect(vue).toMatch(/v-else[\s\S]*?ejecutar\('cambiar'\)/);
    // Y el código no llama al núcleo sin ese segundo clic.
    expect(vue).toMatch(/if \(confirmando\.value !== cual\) return;/);
  });

  it('siempre manda true al núcleo y solo desde los dos métodos de confirmación', () => {
    expect(vue).toContain('parcheCambiar(props.rama, true)');
    expect(vue).toContain('parcheVolver(props.rama, true)');
    expect(vue.match(/parcheCambiar\(/g)).toHaveLength(1);
    expect(vue.match(/parcheVolver\(/g)).toHaveLength(1);
  });

  it('los errores se muestran siempre a la vista, nunca dentro de un aviso plegable', () => {
    expect(vue).not.toContain('AvisoPlegable');
    expect(vue).toMatch(/<ErrorConAyuda\s+v-if="error"\s+:mensaje="error"/);
  });

  it('VersionesServicio monta el diálogo y ofrece «Volver a la versión anterior»', () => {
    const v = fuente('componentes', 'VersionesServicio.vue');
    expect(v).toContain('DialogoActualizarPhp');
    expect(v).toContain('abrirVolverPhp');
    expect(v).toContain('t.parchePhp.volver');
  });

  it('phpConAnterior descarta con seguridad un plan ausente (guarda p?.)', () => {
    const v = fuente('componentes', 'VersionesServicio.vue');
    expect(v).toContain('p?.anteriorGuardado != null');
  });
});

describe('textos del diálogo de PHP', () => {
  const CLAVES = [
    'titulo',
    'tituloVolver',
    'cargando',
    'fallaPlan',
    'versiones',
    'preparaTexto',
    'preparar',
    'prepararFallo',
    'preparado',
    'copiaHecha',
    'extensionesCopiadas',
    'avisosTitulo',
    'avisoApi',
    'sitiosAfectados',
    'sitiosMas',
    'sinSitios',
    'enUso',
    'noEnUso',
    'comprobacion',
    'unaAnterior',
    'cambiar',
    'confirmarCambio',
    'deshacer',
    'cambiado',
    'volver',
    'confirmarVolver',
    'cambioFallo',
    'seccionTitulo',
    'seccionFila',
    'noBorrada',
  ] as const;

  it('están las claves de versiones.parchePhp en los 16 idiomas', () => {
    expect(Object.keys(diccionarios)).toHaveLength(22);
    for (const [id, d] of Object.entries(diccionarios)) {
      const t = d.versiones.parchePhp as unknown as Record<string, unknown>;
      for (const k of CLAVES) expect(t[k], `${id}.${k}`).toBeTruthy();
    }
  });

  it('el texto de «Preparar» dice que no cambia nada todavía y las cifras se sustituyen', () => {
    const es = diccionarios.es.versiones.parchePhp;
    expect(es.preparaTexto).toContain('No cambia nada todavía');
    expect(es.titulo('8.3', '8.3.20')).toBe('Actualizar PHP 8.3 a 8.3.20');
    expect(es.sitiosAfectados('8.3', 3)).toContain('se reiniciarán: 3');
    expect(es.cambiar('8.3.20')).toBe('Cambiar a 8.3.20');
    expect(es.confirmarCambio).toBe('Confirmar el cambio');
    expect(es.volver('8.3.14')).toBe('Volver a la versión anterior (8.3.14)');
    expect(es.copiaHecha).toContain('php.ini');
    for (const [id, d] of Object.entries(diccionarios)) {
      const t = d.versiones.parchePhp;
      for (const s of [
        t.titulo('8.3', '8.3.20'),
        t.sitiosAfectados('8.3', 3),
        t.cambiar('8.3.20'),
        t.volver('8.3.14'),
        t.cambiado('8.3', '8.3.20'),
        t.avisoApi('php_xdebug.dll', 'API1', 'API2'),
        t.unaAnterior('8.3.14'),
      ]) {
        expect(s, id).not.toContain('{');
        expect(s, id).not.toContain('undefined');
      }
    }
  });

  it('en PHP no usa la palabra «rama» (solo en Git)', () => {
    for (const idioma of ['es', 'pt', 'fr'] as const) {
      const t = diccionarios[idioma].versiones.parchePhp;
      const todo = [t.titulo('8.3', '8.3.20'), t.preparaTexto, t.comprobacion, t.deshacer].join(
        ' ',
      );
      expect(todo.toLowerCase()).not.toMatch(/\brama\b|\bbranche\b/);
    }
  });
});

describe('store de versiones: PHP no reemplaza en el sitio', () => {
  beforeEach(() => setActivePinia(createPinia()));
  afterEach(() => {
    delete (globalThis as unknown as { window?: unknown }).window;
  });

  const fila = (version: string, o: Partial<FilaVersion> = {}): FilaVersion => ({
    version,
    instalada: false,
    encendida: false,
    actualizacion: null,
    predeterminada: false,
    huella: 'fuerte',
    instancia: null,
    puerto: null,
    bloqueada: false,
    ...o,
  });
  const tablaPhp = (): TablaVersiones => ({
    servicio: 'php',
    origen: 'cache',
    fecha: null,
    interruptor: 'instancias',
    ramas: [
      {
        rama: '8.3',
        soporte: 'actual',
        finSoporte: null,
        versiones: [fila('8.3.20'), fila('8.3', { instalada: true, actualizacion: '8.3.20' })],
      },
      {
        rama: '8.4',
        soporte: 'actual',
        finSoporte: null,
        versiones: [fila('8.4', { instalada: true })],
      },
    ],
    instancias: [],
  });

  it('abrirActualizar de PHP abre el diálogo de PHP y no instala nada', async () => {
    const instalar = vi.fn();
    (globalThis as unknown as { window: unknown }).window = {
      entorno: { instalador: { instalar }, servicios: { actualizar: vi.fn() } },
    };
    const v = useVersiones();
    v.elegirServicio('php');
    await v.abrirActualizar('8.3.20', null);
    expect(v.dialogo).toEqual({ tipo: 'parchePhp', servicio: 'php', rama: '8.3' });
    await v.confirmarActualizar(false); // sin diálogo de «actualizar»: no hace nada
    expect(instalar).not.toHaveBeenCalled();
  });

  it('los servicios que no son PHP siguen abriendo el diálogo de siempre', async () => {
    (globalThis as unknown as { window: unknown }).window = { entorno: {} };
    const v = useVersiones();
    v.elegirServicio('nginx');
    await v.abrirActualizar('1.30.8', null);
    expect(v.dialogo).toMatchObject({ tipo: 'actualizar', servicio: 'nginx', nueva: '1.30.8' });
  });

  it('cargarPlanesPhp guarda los planes de las versiones instaladas y salta las que fallan', async () => {
    const parchePlan = vi.fn(async (rama: string) => {
      if (rama === '8.4') throw new Error('ya está al día');
      return plan({ anteriorGuardado: '8.3.14' });
    });
    (globalThis as unknown as { window: unknown }).window = { entorno: { php: { parchePlan } } };
    const v = useVersiones();
    v.elegirServicio('php');
    v.tabla = tablaPhp();
    await v.cargarPlanesPhp();
    expect(Object.keys(v.planesPhp)).toEqual(['8.3']);
    expect(parchePlan).toHaveBeenCalledTimes(2);
    v.abrirVolverPhp('8.3');
    expect(v.dialogo).toEqual({ tipo: 'parchePhp', servicio: 'php', rama: '8.3' });
  });

  it('cargarPlanesPhp descarta un plan vacío (null) del IPC y no lo guarda', async () => {
    const parchePlan = vi.fn(async (rama: string) =>
      rama === '8.3' ? plan({ anteriorGuardado: '8.3.14' }) : (null as unknown as PlanParchePhp),
    );
    (globalThis as unknown as { window: unknown }).window = { entorno: { php: { parchePlan } } };
    const v = useVersiones();
    v.elegirServicio('php');
    v.tabla = tablaPhp();
    await v.cargarPlanesPhp();
    // El plan null de 8.4 no entra; solo queda el válido de 8.3, así la vista no revienta.
    expect(Object.keys(v.planesPhp)).toEqual(['8.3']);
    expect(v.planesPhp['8.3']?.anteriorGuardado).toBe('8.3.14');
  });
});
