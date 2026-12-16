// @vitest-environment happy-dom
import { equipoDesconocido, GIB, MANIFIESTO_IA, recomendarIa } from '@pel/core';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createPinia, setActivePinia } from 'pinia';
import { createApp, h, nextTick, type App, type Component } from 'vue';
import { createMemoryHistory, createRouter, type Router } from 'vue-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import DialogoPrepararIa from '../src/renderer/componentes/DialogoPrepararIa.vue';
import PrepararIaLocal from '../src/renderer/componentes/PrepararIaLocal.vue';
import { solicitudes } from '../src/renderer/composables/solicitudes';
import { diccionarios } from '../src/renderer/i18n';
import { PANTALLAS } from '../src/renderer/rutas';
import { useChat } from '../src/renderer/stores/chat';
import { useLobo } from '../src/renderer/stores/lobo';
import { usePreferencias } from '../src/renderer/stores/preferencias';
import { CLAVE_ALMACEN_INCRUSTACIONES } from '../src/renderer/utilidades/primerArranqueIa';

/**
 * «Preparar la IA local» (P6) de punta a punta con un Ollama de mentira: nada se instala ni se
 * descarga de verdad. El «mundo» de la prueba guarda lo que habría en el equipo y la API falsa lo
 * cambia como lo haría el núcleo.
 */
const t = diccionarios.es.prepararIa;
const montados: { app: App; el: HTMLElement }[] = [];

interface Mundo {
  ramGb: number | null;
  libreBytes: number | null;
  versiones: { version: string; sha256: string | null }[];
  instaladas: string[];
  estado: 'apagado' | 'encendido';
  /** Un Ollama ajeno que responde en el puerto sin ser el servicio de la app. */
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
const locales = (m: Mundo) =>
  (m.estado === 'encendido' || m.externo ? m.modelos : [])
    .filter((n) => !/embed|bge/.test(n))
    .map((modelo) => ({ motor: 'ollama', puerto: 11434, modelo, embedding: false }));

function apiFalsa(m: Mundo) {
  const sinNada = vi.fn(async () => undefined);
  const responde = (): boolean => m.estado === 'encendido' || m.externo;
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
    probar: vi.fn(async () => 'Un servidor web entrega páginas a los navegadores.'),
    espacioUsado: vi.fn(async () => null),
    sugeridos: vi.fn(async () => []),
  };
  const estadoIa = () => ({
    local: { disponible: locales(m).length > 0, modelo: locales(m)[0]?.modelo ?? null },
    locales: locales(m),
    ollama: responde() ? 'encendido' : 'apagado',
    lmstudio: 'apagado',
    proveedores: [],
    combos: [],
  });
  const instalador = {
    instalados: vi.fn(async () => m.instaladas),
    listarVersiones: vi.fn(async () => ({ versiones: m.versiones, origen: 'vivo', fecha: null })),
    instalar: vi.fn(async (p: { servicio: string; version: string }) => {
      m.instaladas = [p.version];
    }),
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

async function montar(
  m: Mundo,
  componente: Component = PrepararIaLocal,
): Promise<{
  el: HTMLElement;
  router: Router;
  api: ReturnType<typeof apiFalsa>;
  cerrar: ReturnType<typeof vi.fn>;
}> {
  const api = apiFalsa(m);
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      ...PANTALLAS.map((p) => ({ path: p.path, name: p.name, component: { render: () => null } })),
      { path: '/:p(.*)*', component: { render: () => null } },
    ],
  });
  const pinia = createPinia();
  setActivePinia(pinia);
  const cerrar = vi.fn();
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NNotificationProvider, null, () =>
        h(NMessageProvider, null, () =>
          h(NDialogProvider, null, () => h(componente, { onCerrar: cerrar })),
        ),
      ),
  });
  app.use(pinia);
  app.use(router);
  await router.push('/');
  app.mount(el);
  montados.push({ app, el });
  await esperar();
  return { el, router, api, cerrar };
}

const q = (raiz: ParentNode, testid: string): HTMLElement | null =>
  raiz.querySelector<HTMLElement>(`[data-testid="${testid}"]`);
const estadoPaso = (el: HTMLElement, id: string): string | null =>
  el.querySelector(`[data-paso="${id}"]`)?.getAttribute('data-estado') ?? null;
async function pulsar(raiz: ParentNode, testid: string): Promise<void> {
  const b = q(raiz, testid);
  expect(b, testid).not.toBeNull();
  expect((b as HTMLButtonElement).disabled, `${testid} desactivado`).toBe(false);
  b!.click();
  await esperar();
}
const nivel = (el: HTMLElement, id: string): HTMLButtonElement =>
  el.querySelector<HTMLButtonElement>(`[data-nivel="${id}"]`)!;

beforeEach(() => {
  window.localStorage.clear();
  solicitudes.prepararIa = false;
});
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.innerHTML = '';
});

describe('Preparar la IA local: los seis pasos', () => {
  it('de cero a probado: instala con huella, inicia, elige, descarga, asigna y prueba', async () => {
    const m = mundoNuevo();
    const { el, api } = await montar(m);
    expect([...el.querySelectorAll('[data-paso]')].map((p) => p.getAttribute('data-paso'))).toEqual(
      ['instalar', 'iniciar', 'elegir', 'descargar', 'asignar', 'probar'],
    );
    expect(estadoPaso(el, 'instalar')).toBe('pendiente');

    // 1. Instalar: se dice de dónde sale y que se comprueba la huella; solo viajan servicio y versión.
    expect(q(el, 'ia-guia-huella')!.textContent).toContain('0.9.0');
    expect(q(el, 'ia-guia-huella')!.textContent).toContain('SHA-256');
    await pulsar(el, 'ia-guia-instalar');
    expect(api.instalador.instalar).toHaveBeenCalledTimes(1);
    expect(api.instalador.instalar).toHaveBeenCalledWith({ servicio: 'ollama', version: '0.9.0' });
    expect(estadoPaso(el, 'instalar')).toBe('hecho');

    // 2. Iniciar el servicio.
    expect(estadoPaso(el, 'iniciar')).toBe('pendiente');
    await pulsar(el, 'ia-guia-iniciar');
    expect(api.servicios.iniciar).toHaveBeenCalledWith('ollama');
    expect(estadoPaso(el, 'iniciar')).toBe('hecho');

    // 3. Elegir: 16 GB → equilibrado; el potente no cabe y dice qué pide y qué hay.
    expect(q(el, 'ia-guia-motivo')!.textContent).toContain(t.elegir.niveles.equilibrado.nombre);
    expect(nivel(el, 'equilibrado').getAttribute('aria-checked')).toBe('true');
    expect(nivel(el, 'potente').disabled).toBe(true);
    expect(el.querySelector('[data-nivel-linea="potente"]')!.textContent).toContain('32 GB');
    expect(el.querySelector('[data-nivel-linea="ligero"]')!.textContent).toContain(
      t.elegir.niveles.ligero.porQue,
    );
    expect(q(el, 'ia-guia-nube')).toBeNull();
    const elegidos = recomendacion(m)
      .niveles.find((n) => n.id === 'equilibrado')!
      .modelos.filter((x) => x.preseleccionado)
      .map((x) => x.nombre);
    expect(elegidos).toContain('qwen3.5:9b');
    expect(elegidos).toContain('bge-m3');
    expect(q(el, 'ia-guia-espacio')!.textContent).toContain(t.elegir.libre('200 GB').slice(0, 10));
    await pulsar(el, 'ia-guia-confirmar');
    expect(estadoPaso(el, 'elegir')).toBe('hecho');

    // 4. Descargar: de uno en uno, con el pull de siempre y solo lo marcado.
    expect(api.ia.descargar).not.toHaveBeenCalled();
    await pulsar(el, 'ia-guia-descargar');
    expect(api.ia.descargar.mock.calls.map((c) => c[0])).toEqual(elegidos);
    expect(estadoPaso(el, 'descargar')).toBe('hecho');

    // 5. Asignar: Zen-Pas y el Chat pasan al modelo local; las incrustaciones quedan guardadas.
    expect(estadoPaso(el, 'asignar')).toBe('pendiente');
    await pulsar(el, 'ia-guia-asignar');
    expect(useLobo().seleccion).toEqual({ tipo: 'local', motor: 'ollama', modelo: 'qwen3.5:9b' });
    expect(useChat().seleccion).toMatchObject({ tipo: 'local', motor: 'ollama' });
    expect(window.localStorage.getItem(CLAVE_ALMACEN_INCRUSTACIONES)).toContain('bge-m3');
    expect(estadoPaso(el, 'asignar')).toBe('hecho');

    // 6. Probar con la pregunta corta.
    expect(q(el, 'ia-guia-completo')).toBeNull();
    await pulsar(el, 'ia-guia-probar');
    expect(api.ia.probar).toHaveBeenCalledWith('qwen3.5:9b', t.probar.pregunta);
    expect(q(el, 'ia-guia-respuesta')!.textContent).toContain('servidor web');
    expect(estadoPaso(el, 'probar')).toBe('hecho');
    expect(q(el, 'ia-guia-completo')!.textContent).toContain(t.completo);
  });

  it('sin versión con huella SHA-256 no se instala desde la guía: manda a Servicios', async () => {
    const { el, api, cerrar } = await montar(
      mundoNuevo({ versiones: [{ version: '0.9.0', sha256: null }] }),
    );
    expect(q(el, 'ia-guia-sin-huella')!.textContent).toContain(t.instalar.sinHuella);
    expect(q(el, 'ia-guia-instalar')).toBeNull();
    await pulsar(el, 'ia-guia-servicios');
    expect(cerrar).toHaveBeenCalledTimes(1);
    expect(api.instalador.instalar).not.toHaveBeenCalled();
  });

  it('un equipo que no da: lo dice, apaga los niveles y ofrece la nube', async () => {
    const { el, router, cerrar, api } = await montar(
      mundoNuevo({ ramGb: 4, instaladas: ['0.9.0'], estado: 'encendido' }),
    );
    expect(q(el, 'ia-guia-motivo')!.textContent).toContain(t.elegir.motivo.insuficiente);
    for (const id of ['ligero', 'equilibrado', 'potente'])
      expect(nivel(el, id).disabled).toBe(true);
    expect(el.querySelector('[data-nivel-linea="ligero"]')!.textContent).toContain('8 GB');
    expect((q(el, 'ia-guia-confirmar') as HTMLButtonElement).disabled).toBe(true);
    expect(q(el, 'ia-guia-no-confirmar')!.textContent).toContain(t.elegir.sinNivel);
    expect(q(el, 'ia-guia-nube')!.textContent).toContain(t.elegir.nube);
    await pulsar(el, 'ia-guia-ir-nube');
    expect(cerrar).toHaveBeenCalledTimes(1);
    expect(router.currentRoute.value.fullPath).toContain('nube');
    expect(api.ia.descargar).not.toHaveBeenCalled();
  });

  it('sin espacio en disco no deja confirmar y dice por qué', async () => {
    const { el } = await montar(
      mundoNuevo({ libreBytes: 6e9, instaladas: ['0.9.0'], estado: 'encendido' }),
    );
    expect(q(el, 'ia-guia-espacio')!.className).toContain('falta');
    expect((q(el, 'ia-guia-confirmar') as HTMLButtonElement).disabled).toBe(true);
    expect(q(el, 'ia-guia-no-confirmar')!.textContent).toContain(t.elegir.sinDisco);
  });

  it('cambiar de nivel cambia los modelos y el espacio que se pide', async () => {
    const m = mundoNuevo({ instaladas: ['0.9.0'], estado: 'encendido' });
    const { el, api } = await montar(m);
    const antes = q(el, 'ia-guia-espacio')!.textContent;
    nivel(el, 'ligero').click();
    await esperar();
    expect(nivel(el, 'ligero').getAttribute('aria-checked')).toBe('true');
    expect(el.querySelector('[data-modelo="qwen3.5:2b"]')).not.toBeNull();
    expect(q(el, 'ia-guia-espacio')!.textContent).not.toBe(antes);
    await pulsar(el, 'ia-guia-confirmar');
    await pulsar(el, 'ia-guia-descargar');
    expect(api.ia.descargar.mock.calls.map((c) => c[0])).toEqual([
      'qwen3.5:2b',
      'nomic-embed-text',
    ]);
  });

  it('la descarga se puede cancelar: pide la cancelación del modelo en curso y no sigue', async () => {
    const m = mundoNuevo({ instaladas: ['0.9.0'], estado: 'encendido' });
    const { el, api } = await montar(m);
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
    await pulsar(el, 'ia-guia-confirmar');
    await pulsar(el, 'ia-guia-descargar');
    expect(estadoPaso(el, 'descargar')).toBe('en-curso');
    expect(el.querySelector('[data-descarga="qwen3.5:9b"]')!.getAttribute('data-estado')).toBe(
      'descargando',
    );
    expect(q(el, 'ia-guia-descargar')).toBeNull();
    await pulsar(el, 'ia-guia-cancelar');
    expect(api.ia.cancelar).toHaveBeenCalledWith('qwen3.5:9b');
    expect(api.ia.descargar).toHaveBeenCalledTimes(1);
    expect(m.modelos).toEqual([]);
    expect(estadoPaso(el, 'descargar')).not.toBe('hecho');
    expect(q(el, 'ia-guia-descargar')).not.toBeNull();
  });

  it('con un Ollama ajeno: lo usa, pero no le descarga modelos y explica por qué', async () => {
    const { el, api } = await montar(mundoNuevo({ externo: true, modelos: ['llama3.2:3b'] }));
    expect(estadoPaso(el, 'instalar')).toBe('hecho');
    expect(estadoPaso(el, 'iniciar')).toBe('hecho');
    expect(el.querySelector('[data-paso="instalar"]')!.textContent).toContain(
      t.instalar.hechoExterno,
    );
    expect((q(el, 'ia-guia-confirmar') as HTMLButtonElement).disabled).toBe(true);
    expect(q(el, 'ia-guia-no-confirmar')!.textContent).toContain(t.elegir.externo);
    expect(api.instalador.instalar).not.toHaveBeenCalled();
    expect(api.ia.descargar).not.toHaveBeenCalled();
  });
});

describe('ventana de «Preparar la IA local»', () => {
  it('abrirla cuenta como ofrecida y «Ahora no» la cierra sin instalar ni descargar nada', async () => {
    const { api } = await montar(mundoNuevo(), DialogoPrepararIa);
    expect(q(document.body, 'ia-guia')).toBeNull();
    await usePreferencias().cargar();
    solicitudes.prepararIa = true;
    await esperar();
    expect(q(document.body, 'ia-guia')).not.toBeNull();
    expect(api.preferencias.guardar).toHaveBeenCalledWith({ asistenteIaVisto: true });
    const cerrar = q(document.body, 'preparar-ia-cerrar')!;
    expect(cerrar.textContent).toContain(t.ahoraNo);
    expect(document.body.textContent).toContain(t.ahoraNoDetalle);
    cerrar.click();
    await esperar();
    expect(solicitudes.prepararIa).toBe(false);
    expect(api.instalador.instalar).not.toHaveBeenCalled();
    expect(api.ia.descargar).not.toHaveBeenCalled();
  });
});
