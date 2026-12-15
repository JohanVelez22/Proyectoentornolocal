// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { equipoDesconocido, GIB, MANIFIESTO_IA, recomendarIa } from '@pel/core';
import { createPinia, setActivePinia } from 'pinia';
import { createApp, h, nextTick, ref, type App } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import OpcionIaLocal from '../src/renderer/componentes/OpcionIaLocal.vue';
import ProgresoIaAuto from '../src/renderer/componentes/ProgresoIaAuto.vue';
import { diccionarios } from '../src/renderer/i18n';
import { useChat } from '../src/renderer/stores/chat';
import { useIaAuto } from '../src/renderer/stores/iaAuto';
import { useLobo } from '../src/renderer/stores/lobo';
import {
  CLAVE_ALMACEN_INCRUSTACIONES,
  planAutomatico,
  type PlanIaAuto,
} from '../src/renderer/utilidades/primerArranqueIa';

/**
 * IA local «lista sin configurarla» (P6): la opción del asistente de primeros pasos va marcada con
 * el modelo más liviano que sirve, y al terminar se instala Ollama, se descarga y se asigna sin
 * más preguntas. Todo con un Ollama de mentira: aquí no se instala ni se descarga nada.
 */
const t = diccionarios.es.prepararIa;
const montados: { app: App; el: HTMLElement }[] = [];

interface Mundo {
  ramGb: number | null;
  libreBytes: number | null;
  versiones: { version: string; sha256: string | null }[];
  instaladas: string[];
  estado: 'apagado' | 'encendido';
  externo: boolean;
  modelos: string[];
}
const mundoNuevo = (extra: Partial<Mundo> = {}): Mundo => ({
  ramGb: 16,
  libreBytes: 200e9,
  versiones: [{ version: '0.9.0', sha256: 'a'.repeat(64) }],
  instaladas: [],
  estado: 'apagado',
  externo: false,
  modelos: [],
  ...extra,
});

function recomendacion(m: Mundo) {
  const e = equipoDesconocido();
  e.ram.totalBytes = m.ramGb === null ? null : Math.round(m.ramGb * GIB * 0.97);
  e.discos.push({ unidad: 'C:', totalBytes: 500e9, libreBytes: m.libreBytes, tipo: 'ssd' });
  return recomendarIa(MANIFIESTO_IA, e, {
    libreBytes: m.libreBytes,
    carpetaModelos: 'C:\\datos\\models',
    instalados: m.modelos,
  });
}
const planDe = (m: Mundo): PlanIaAuto => planAutomatico(recomendacion(m)).plan!;

function apiFalsa(m: Mundo) {
  const sinNada = vi.fn(async () => undefined);
  const responde = (): boolean => m.estado === 'encendido' || m.externo;
  const locales = () =>
    (responde() ? m.modelos : [])
      .filter((n) => !/embed|bge/.test(n))
      .map((modelo) => ({ motor: 'ollama', puerto: 11434, modelo, embedding: false }));
  const estadoIa = () => ({
    local: { disponible: locales().length > 0, modelo: locales()[0]?.modelo ?? null },
    locales: locales(),
    ollama: responde() ? 'encendido' : 'apagado',
    lmstudio: 'apagado',
    proveedores: [],
    combos: [],
  });
  const ia = {
    recomendacion: vi.fn(async () => recomendacion(m)),
    modelos: vi.fn(async () => {
      if (!responde()) throw new Error('sin conexión');
      return m.modelos.map((nombre) => ({ nombre, tamanoBytes: 1e9, modificado: '' }));
    }),
    descargar: vi.fn(async (nombre: string): Promise<void> => {
      m.modelos.push(nombre);
    }),
    cancelar: vi.fn(async () => true),
    espacioUsado: vi.fn(async () => null),
  };
  const instalador = {
    instalados: vi.fn(async () => m.instaladas),
    listarVersiones: vi.fn(async () => ({ versiones: m.versiones, origen: 'vivo', fecha: null })),
    instalar: vi.fn(async (p: { servicio: string; version: string }): Promise<void> => {
      m.instaladas = [p.version];
    }),
    cancelar: vi.fn(async () => true),
  };
  const servicios = {
    estados: vi.fn(async () => [
      {
        id: 'ollama',
        nombre: 'Ollama',
        version: '',
        estado: m.estado,
        puertos: [11434],
        pid: null,
      },
    ]),
    iniciar: vi.fn(async () => {
      m.estado = 'encendido';
    }),
  };
  const preferencias = {
    leer: vi.fn(async () => ({ asistenteIaVisto: false })),
    guardar: vi.fn(async () => ({ asistenteIaVisto: true })),
  };
  const base = {
    ia: new Proxy(ia, { get: (o, k) => (o as Record<string, unknown>)[k as string] ?? sinNada }),
    instalador,
    servicios: new Proxy(servicios, {
      get: (o, k) => (o as Record<string, unknown>)[k as string] ?? sinNada,
    }),
    lobo: { estado: vi.fn(async () => estadoIa()) },
    chat: { estado: vi.fn(async () => estadoIa()), conversaciones: vi.fn(async () => []) },
    config: { leer: vi.fn(async () => ({})) },
    preferencias,
    on: () => () => undefined,
  };
  (window as unknown as { entorno: unknown }).entorno = new Proxy(base, {
    get: (o, k) =>
      (o as Record<string, unknown>)[k as string] ?? new Proxy({}, { get: () => sinNada }),
  });
  return { ia, instalador, servicios, preferencias };
}

const esperar = async (): Promise<void> => {
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 8; j++) await nextTick();
    await new Promise((r) => setTimeout(r, 15));
  }
};
const q = (raiz: ParentNode, testid: string): HTMLElement | null =>
  raiz.querySelector<HTMLElement>(`[data-testid="${testid}"]`);

beforeEach(() => {
  window.localStorage.clear();
  setActivePinia(createPinia());
});
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
});

describe('plan automático: el modelo más liviano que sirve en el equipo', () => {
  it('con 16 GB (y con 64) elige el nivel ligero: conversar e incrustaciones', () => {
    for (const ramGb of [8, 16, 64]) {
      const p = planDe(mundoNuevo({ ramGb }));
      expect(p.nivel).toBe('ligero');
      expect(p.chat.nombre).toBe('qwen3.5:2b');
      expect(p.incrustaciones?.nombre).toBe('nomic-embed-text');
      expect(p.pendientes.map((m) => m.nombre)).toEqual(['qwen3.5:2b', 'nomic-embed-text']);
      expect(p.espacio.bytes).toBe(p.chat.bytes + p.incrustaciones!.bytes);
      expect(p.espacio.necesarioBytes).toBeGreaterThan(p.espacio.bytes);
    }
  });

  it('lo ya descargado no se vuelve a pedir', () => {
    const p = planDe(mundoNuevo({ modelos: ['qwen3.5:2b'] }));
    expect(p.pendientes.map((m) => m.nombre)).toEqual(['nomic-embed-text']);
  });

  it('sin memoria o sin disco no hay plan, y se dice por qué', () => {
    expect(planAutomatico(recomendacion(mundoNuevo({ ramGb: 4 })))).toEqual({
      plan: null,
      motivo: 'insuficiente',
    });
    expect(planAutomatico(recomendacion(mundoNuevo({ ramGb: null }))).motivo).toBe('desconocido');
    expect(planAutomatico(recomendacion(mundoNuevo({ libreBytes: 4e9 }))).motivo).toBe('sinDisco');
  });
});

describe('opción «Preparar la IA local» de los primeros pasos', () => {
  async function montar(m: Mundo) {
    const api = apiFalsa(m);
    const marcada = ref(true);
    const planes: (PlanIaAuto | null)[] = [];
    const el = document.createElement('div');
    document.body.appendChild(el);
    const app = createApp({
      render: () =>
        h(OpcionIaLocal, {
          marcada: marcada.value,
          'onUpdate:marcada': (v: boolean) => (marcada.value = v),
          onPlan: (p: PlanIaAuto | null) => planes.push(p),
        }),
    });
    app.use(createPinia());
    app.mount(el);
    montados.push({ app, el });
    await esperar();
    return { el, api, marcada, planes };
  }
  const casilla = (el: HTMLElement): HTMLElement => q(el, 'pp-ia-casilla')!;

  it('va marcada, con el modelo, lo que ocupa y el espacio libre; no instala ni descarga nada', async () => {
    const { el, api, marcada, planes } = await montar(mundoNuevo());
    expect(el.textContent).toContain(t.auto.opcion);
    expect(casilla(el).getAttribute('aria-checked')).toBe('true');
    const detalle = q(el, 'pp-ia-detalle')!.textContent!;
    expect(detalle).toContain('qwen3.5:2b');
    expect(detalle).toContain('nomic-embed-text');
    expect(detalle).toMatch(/\d[.,]?\d*\s?GB/);
    expect(q(el, 'pp-ia-espacio')!.textContent).toMatch(/GB/);
    expect(el.textContent).toContain(t.auto.cambiar);
    expect(planes.at(-1)?.chat.nombre).toBe('qwen3.5:2b');
    // Se puede desmarcar.
    casilla(el).click();
    await esperar();
    expect(marcada.value).toBe(false);
    expect(casilla(el).getAttribute('aria-checked')).toBe('false');
    expect(api.instalador.instalar).not.toHaveBeenCalled();
    expect(api.ia.descargar).not.toHaveBeenCalled();
  });

  it('si el equipo no da, queda apagada, dice por qué y ofrece la nube', async () => {
    const { el, planes } = await montar(mundoNuevo({ ramGb: 4 }));
    expect(casilla(el).getAttribute('aria-checked')).toBe('false');
    expect(casilla(el).className).toContain('n-checkbox--disabled');
    expect(q(el, 'pp-ia-detalle')!.textContent).toContain(t.elegir.motivo.insuficiente);
    expect(el.textContent).toContain(t.elegir.nube);
    expect(planes.at(-1)).toBeNull();
  });

  it('con un Ollama ajeno no se ofrece descargar; con modelos locales ya no se muestra', async () => {
    const ajeno = await montar(mundoNuevo({ externo: true }));
    expect(casilla(ajeno.el).className).toContain('n-checkbox--disabled');
    expect(q(ajeno.el, 'pp-ia-detalle')!.textContent).toContain(t.elegir.externo);
    const conModelos = await montar(
      mundoNuevo({ instaladas: ['0.9.0'], estado: 'encendido', modelos: ['llama3.2:3b'] }),
    );
    expect(q(conModelos.el, 'pp-ia')).toBeNull();
    expect(conModelos.planes.at(-1)).toBeNull();
  });
});

describe('preparación automática al terminar los primeros pasos', () => {
  it('instala Ollama con huella, lo inicia, descarga el plan y lo asigna sin preguntar', async () => {
    const m = mundoNuevo();
    const api = apiFalsa(m);
    const auto = useIaAuto();
    await auto.empezar(planDe(m), 0);
    expect(api.instalador.instalar).toHaveBeenCalledTimes(1);
    expect(api.instalador.instalar).toHaveBeenCalledWith({ servicio: 'ollama', version: '0.9.0' });
    expect(api.servicios.iniciar).toHaveBeenCalledWith('ollama');
    expect(api.ia.descargar.mock.calls.map((c) => c[0])).toEqual([
      'qwen3.5:2b',
      'nomic-embed-text',
    ]);
    expect(auto.fase).toBe('listo');
    const local = { tipo: 'local', motor: 'ollama', modelo: 'qwen3.5:2b' };
    expect(useLobo().seleccion).toEqual(local);
    expect(useChat().seleccion).toEqual(local);
    expect(window.localStorage.getItem(CLAVE_ALMACEN_INCRUSTACIONES)).toContain('nomic-embed-text');
  });

  it('con Ollama ya instalado y encendido solo descarga lo que falta', async () => {
    const m = mundoNuevo({ instaladas: ['0.9.0'], estado: 'encendido', modelos: ['qwen3.5:2b'] });
    const api = apiFalsa(m);
    const auto = useIaAuto();
    // El plan se leyó antes de tener el modelo: lo ya descargado no se vuelve a pedir.
    await auto.empezar(planDe({ ...m, modelos: [] }), 0);
    expect(api.instalador.instalar).not.toHaveBeenCalled();
    expect(api.servicios.iniciar).not.toHaveBeenCalled();
    expect(api.ia.descargar.mock.calls.map((c) => c[0])).toEqual(['nomic-embed-text']);
    expect(auto.fase).toBe('listo');
  });

  it('sin versión con huella SHA-256 no instala nada y lo explica', async () => {
    const m = mundoNuevo({ versiones: [{ version: '0.9.0', sha256: null }] });
    const api = apiFalsa(m);
    const auto = useIaAuto();
    await auto.empezar(planDe(m), 0);
    expect(auto.fase).toBe('error');
    expect(auto.error).toBe(t.instalar.sinHuella);
    expect(api.instalador.instalar).not.toHaveBeenCalled();
    expect(api.ia.descargar).not.toHaveBeenCalled();
  });

  it('se puede cancelar la descarga: corta el modelo en curso, no asigna y deja reintentar', async () => {
    const m = mundoNuevo({ instaladas: ['0.9.0'], estado: 'encendido' });
    const api = apiFalsa(m);
    let rechazar: (e: unknown) => void = () => undefined;
    api.ia.descargar.mockImplementationOnce(
      () =>
        new Promise<void>((_, no) => {
          rechazar = no;
        }),
    );
    api.ia.cancelar.mockImplementationOnce(async () => {
      rechazar(Object.assign(new Error('cancelado'), { codigo: 'ia.descarga_cancelada' }));
      return true;
    });
    const auto = useIaAuto();
    const corrida = auto.empezar(planDe(m), 0);
    await esperar();
    expect(auto.fase).toBe('descargar');
    expect(auto.modelo).toBe('qwen3.5:2b');
    await auto.cancelar();
    await corrida;
    expect(api.ia.cancelar).toHaveBeenCalledWith('qwen3.5:2b');
    expect(auto.fase).toBe('cancelado');
    expect(api.ia.descargar).toHaveBeenCalledTimes(1);
    expect(useLobo().seleccion).toEqual({ tipo: 'auto' });
    // Reintentar termina el trabajo.
    await auto.reintentar();
    expect(auto.fase).toBe('listo');
    expect(m.modelos).toEqual(['qwen3.5:2b', 'nomic-embed-text']);
  });

  it('se puede cancelar la instalación de Ollama: no descarga ningún modelo', async () => {
    const m = mundoNuevo();
    const api = apiFalsa(m);
    let rechazar: (e: unknown) => void = () => undefined;
    api.instalador.instalar.mockImplementationOnce(
      () =>
        new Promise<void>((_, no) => {
          rechazar = no;
        }),
    );
    api.instalador.cancelar.mockImplementationOnce(async () => {
      rechazar(Object.assign(new Error('cancelado'), { codigo: 'conversor.cancelado' }));
      return true;
    });
    const auto = useIaAuto();
    const corrida = auto.empezar(planDe(m), 0);
    await esperar();
    expect(auto.fase).toBe('instalar');
    await auto.cancelar();
    await corrida;
    expect(api.instalador.cancelar).toHaveBeenCalledWith({ servicio: 'ollama', version: '0.9.0' });
    expect(auto.fase).toBe('cancelado');
    expect(api.ia.descargar).not.toHaveBeenCalled();
  });

  it('el avance se ve con lo que ocupa cada modelo, el botón de cancelar y el resultado', async () => {
    const m = mundoNuevo({ instaladas: ['0.9.0'], estado: 'encendido' });
    const api = apiFalsa(m);
    let seguir: () => void = () => undefined;
    api.ia.descargar.mockImplementationOnce(
      (nombre: string) =>
        new Promise<void>((si) => {
          seguir = () => {
            m.modelos.push(nombre);
            si();
          };
        }),
    );
    const pinia = createPinia();
    setActivePinia(pinia);
    const el = document.createElement('div');
    document.body.appendChild(el);
    const app = createApp({ render: () => h(ProgresoIaAuto) });
    app.use(pinia);
    app.mount(el);
    montados.push({ app, el });
    expect(q(el, 'pp-ia-auto')).toBeNull();

    const auto = useIaAuto();
    const corrida = auto.empezar(planDe(m), 0);
    await esperar();
    expect(q(el, 'pp-ia-auto')!.getAttribute('data-fase')).toBe('descargar');
    expect(q(el, 'pp-ia-fase')!.textContent).toContain(t.auto.fases.descargar);
    const fila = el.querySelector('[data-modelo="qwen3.5:2b"]')!;
    expect(fila.getAttribute('data-estado')).toBe('descargando');
    expect(el.querySelector('[data-modelo="nomic-embed-text"]')!.textContent).toMatch(/MB/);
    expect(q(el, 'pp-ia-cancelar')!.textContent).toContain(t.auto.cancelar);
    expect(el.textContent).toContain(t.auto.sigue);
    seguir();
    await corrida;
    await esperar();
    expect(q(el, 'pp-ia-lista')!.textContent).toContain(t.auto.lista('qwen3.5:2b'));
    expect(q(el, 'pp-ia-cancelar')).toBeNull();
  });
});

describe('primeros pasos: la IA local va incluida y sale marcada', () => {
  const fuente = readFileSync(
    join(__dirname, '../src/renderer/componentes/AsistentePrimerosPasos.vue'),
    'utf8',
  );
  it('la opción nace marcada, se vuelve a marcar al abrir y arranca sola al llegar al final', () => {
    expect(fuente).toContain('const iaMarcada = ref(true);');
    expect(fuente).toMatch(
      /iaMarcada\.value = true;\s+planIa\.value = null;\s+iaAuto\.reiniciar\(\);/,
    );
    expect(fuente).toMatch(
      /if \(n === FINAL\) \{[\s\S]{0,120}iaMarcada\.value && planIa\.value && iaAuto\.fase === 'inactivo'[\s\S]{0,60}iaAuto\.empezar\(planIa\.value\)/,
    );
    expect(fuente).toContain('<OpcionIaLocal');
    expect(fuente).toContain('<ProgresoIaAuto />');
  });

  it('los textos nuevos están en los 16 idiomas', () => {
    const idiomas = Object.entries(diccionarios).filter(([, d]) => d.prepararIa?.auto);
    expect(idiomas.length).toBeGreaterThanOrEqual(16);
    for (const [id, d] of idiomas) {
      expect(d.prepararIa.auto.detalle('qwen3.5:2b', '3 GB'), id).toContain('qwen3.5:2b');
      expect(d.prepararIa.auto.lista('qwen3.5:2b'), id).toContain('qwen3.5:2b');
    }
  });
});
