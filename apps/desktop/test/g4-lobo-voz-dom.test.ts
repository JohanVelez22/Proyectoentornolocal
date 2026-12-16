// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { createApp, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EstadoDictado, EstadoLobo, ResultadoLobo } from '../src/shared/api';
import Lobo from '../src/renderer/componentes/Lobo.vue';
import { es } from '../src/renderer/i18n/es';
import { instalarLienzoFalso, PNG_DEL_LIENZO, pngConMedidas } from './lienzoFalso';

const ESTADO: EstadoLobo = {
  local: { disponible: true, modelo: 'llama3.2' },
  locales: [
    { motor: 'ollama', puerto: 11434, modelo: 'llama3.2', embedding: false, vision: false },
    { motor: 'ollama', puerto: 11434, modelo: 'llava:7b', embedding: false, vision: true },
  ],
  ollama: 'encendido',
  lmstudio: 'apagado',
  proveedores: [],
};
const OK: ResultadoLobo = {
  estado: 'ok',
  texto: 'Es el panel de servicios.',
  rutas: [],
  fuentes: [],
  proveedor: { id: 'ollama-local', nombre: 'Ollama', local: true },
  modelo: 'llava:7b',
  latenciaMs: 5,
  enmascarado: false,
};
const DICTADO_NO: EstadoDictado = {
  config: {
    via: 'local',
    modeloLocal: null,
    proveedorId: null,
    modelo: null,
    idioma: 'app',
    nubeAceptada: null,
  },
  local: { motor: false, modelos: [] },
  proveedores: [],
  sinAudio: [],
  idiomas: ['app', 'auto', 'es'],
  disponible: false,
  motivo: 'sinMotor',
  sale: false,
  quien: null,
};
// Una captura con «metadatos» (un trozo eXIf con coordenadas): no debe salir del equipo.
const CAPTURA = pngConMedidas(10, 10, [...Buffer.from('eXIfGPS 40.4N 3.7W', 'latin1')]);

const montados: { app: App; el: HTMLElement }[] = [];
beforeEach(() => {
  globalThis.localStorage?.clear();
  window.innerWidth = 1280;
  window.innerHeight = 800;
  instalarLienzoFalso();
});
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  vi.unstubAllGlobals();
});

async function montar(modelo: string) {
  globalThis.localStorage?.setItem(
    'wolfcore.modeloIa.lobo',
    JSON.stringify({ tipo: 'local', motor: 'ollama', modelo }),
  );
  const lobo = {
    estado: vi.fn(async () => ESTADO),
    preguntar: vi.fn<(p: unknown) => Promise<ResultadoLobo>>(async () => OK),
    cancelar: vi.fn(async () => undefined),
  };
  const dictado = {
    estado: vi.fn(async () => DICTADO_NO),
    transcribir: vi.fn(),
    guardar: vi.fn(),
    cancelar: vi.fn(),
  };
  const chat = {
    extraerDocumento: vi.fn(async (nombre: string, datos: Uint8Array) => ({
      id: 'd-000000000000000000000001',
      nombre,
      tipo: 'pdf',
      bytes: datos.byteLength,
      caracteres: 50_000,
      finPaginas: [10_000, 20_000, 30_000, 40_000, 50_000],
      totalPaginas: 5,
      recortadoAlExtraer: false,
    })),
    olvidarDocumento: vi.fn(async () => undefined),
  };
  (window as unknown as { entorno: unknown }).entorno = { lobo, dictado, chat };
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'inicio', component: { render: () => null } },
      { path: '/ia/:pestana?', name: 'ia', component: { render: () => null } },
    ],
  });
  await router.push('/');
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp(Lobo);
  app.use(createPinia());
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  await nextTick();
  el.querySelector<HTMLButtonElement>('button.lobito')!.click();
  await vi.waitFor(() => expect(lobo.estado).toHaveBeenCalled());
  await nextTick();
  return { el, lobo, dictado, chat, router };
}

function pegar(el: HTMLElement): void {
  const e = new Event('paste', { bubbles: true, cancelable: true }) as Event & {
    clipboardData: unknown;
  };
  e.clipboardData = {
    files: [new File([CAPTURA], 'captura.png', { type: 'image/png' })],
  };
  el.querySelector('textarea')!.dispatchEvent(e);
}

describe('G4 · Zen-Pas: imágenes y dictado', () => {
  it('sin visión, adjuntar sirve para documentos y una imagen pegada se explica sin adjuntarla', async () => {
    const { el } = await montar('llama3.2');
    const b = el.querySelector<HTMLButtonElement>('[data-testid="lobo-adjuntar"]')!;
    expect(b.getAttribute('aria-label')).toBe(es.adjuntos.adjuntarDocumentos);
    expect(
      el.querySelector<HTMLInputElement>('[data-testid="lobo-archivo"]')!.accept,
    ).not.toContain('image/');
    pegar(el);
    await vi.waitFor(() =>
      expect(el.querySelector('[data-testid="lobo-aviso-imagen"]')!.textContent).toContain(
        es.multimedia.sinVision,
      ),
    );
    expect(el.querySelector('[data-testid="lobo-adjuntas"]')).toBeNull();
  });

  it('con visión, una captura pegada se ve en miniatura y viaja sin texto con la pregunta por defecto', async () => {
    const { el, lobo } = await montar('llava:7b');
    pegar(el);
    await vi.waitFor(() =>
      expect(el.querySelectorAll('[data-testid="lobo-adjuntas"] img')).toHaveLength(1),
    );
    const enviar = el.querySelector<HTMLButtonElement>('form.envio button[type="submit"]')!;
    expect(enviar.disabled).toBe(false);
    enviar.click();
    await vi.waitFor(() => expect(lobo.preguntar).toHaveBeenCalledTimes(1));
    const p = lobo.preguntar.mock.calls[0]![0] as {
      pregunta: string;
      imagenes: { tipo: string; base64: string }[];
    };
    expect(p.pregunta).toBe(es.multimedia.preguntaImagen);
    expect(p.imagenes).toEqual([
      { tipo: 'image/png', base64: Buffer.from(PNG_DEL_LIENZO).toString('base64') },
    ]);
    // Enviada, la caja queda libre y el mensaje muestra su miniatura.
    await nextTick();
    expect(el.querySelector('[data-testid="lobo-adjuntas"]')).toBeNull();
    expect(el.querySelectorAll('[data-testid="lobo-mensaje-adjuntas"] img')).toHaveLength(1);
  });

  it('sin vía de dictado, el micrófono no graba: explica qué falta y lleva a IA › Voz', async () => {
    const getUserMedia = vi.fn();
    Object.defineProperty(navigator, 'mediaDevices', {
      value: { getUserMedia },
      configurable: true,
    });
    const { el, router } = await montar('llama3.2');
    const mic = el.querySelector<HTMLButtonElement>('[data-testid="dictado-boton"]')!;
    await vi.waitFor(() =>
      expect(mic.getAttribute('aria-label')).toBe(es.multimedia.motivos.sinMotor),
    );
    mic.click();
    await vi.waitFor(() =>
      expect(document.body.textContent).toContain(es.multimedia.motivos.sinMotor),
    );
    expect(getUserMedia).not.toHaveBeenCalled();
    const ir = [
      ...document.querySelectorAll<HTMLButtonElement>('[data-testid="dictado-aviso"] button'),
    ];
    ir[0]!.click();
    await vi.waitFor(() => expect(router.currentRoute.value.params['pestana']).toBe('voz'));
  });
});

describe('P3b · Zen-Pas: documentos', () => {
  const soltar = (el: HTMLElement, f: File): void => {
    const e = new Event('drop', { bubbles: true, cancelable: true }) as Event & {
      dataTransfer: unknown;
    };
    e.dataTransfer = { files: [f] };
    el.querySelector('[data-testid="lobo-envio"]')!.dispatchEvent(e);
  };

  it('un PDF soltado: ficha con el recorte y la pregunta por defecto lleva solo su id', async () => {
    const { el, lobo, chat } = await montar('llama3.2');
    soltar(el, new File(['%PDF-1.7'], 'manual.pdf', { type: 'application/pdf' }));
    await vi.waitFor(() =>
      expect(el.querySelector('[data-testid="lobo-documentos-ficha"]')?.textContent).toContain(
        'manual.pdf',
      ),
    );
    // Zen-Pas tiene un presupuesto corto: 12.000 caracteres = las primeras 1 de 5 páginas.
    expect(el.querySelector('[data-testid="lobo-documentos-recorte"]')!.textContent).toMatch(
      /1.*5/,
    );
    el.querySelector<HTMLButtonElement>('form.envio button[type="submit"]')!.click();
    await vi.waitFor(() => expect(lobo.preguntar).toHaveBeenCalledTimes(1));
    const p = lobo.preguntar.mock.calls[0]![0] as Record<string, unknown>;
    expect(p['pregunta']).toBe(es.adjuntos.preguntaDocumento);
    expect(p['documentos']).toEqual(['d-000000000000000000000001']);
    expect(p['confirmadoDocumentos']).toBeUndefined();
    await vi.waitFor(() =>
      expect(el.querySelector('[data-testid="lobo-mensaje-documentos-ficha"]')).not.toBeNull(),
    );
    expect(chat.olvidarDocumento).toHaveBeenCalled();
  });

  it('un tipo no admitido se explica junto a los botones', async () => {
    const { el, chat } = await montar('llama3.2');
    soltar(el, new File(['MZ'], 'programa.exe', { type: 'application/x-msdownload' }));
    await vi.waitFor(() =>
      expect(el.querySelector('[data-testid="lobo-aviso-imagen"]')!.textContent).toContain(
        'programa.exe',
      ),
    );
    expect(chat.extraerDocumento).not.toHaveBeenCalled();
  });
});
