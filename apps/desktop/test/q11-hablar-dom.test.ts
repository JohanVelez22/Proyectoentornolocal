// @vitest-environment happy-dom
import { createPinia, type Pinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App, type Component } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  Conversacion,
  EstadoChat,
  EstadoDictado,
  EstadoLobo,
  PeticionChat,
  ResultadoChat,
  ResultadoLobo,
} from '../src/shared/api';
import PestanaChat from '../src/renderer/componentes/PestanaChat.vue';
import Lobo from '../src/renderer/componentes/Lobo.vue';
import BloqueCodigo from '../src/renderer/componentes/chat/BloqueCodigo.vue';
import { useChat } from '../src/renderer/stores/chat';
import { useLobo } from '../src/renderer/stores/lobo';
import { es } from '../src/renderer/i18n/es';

/**
 * Q11 · modo «Hablar» en el Chat y en Zen-Pas (DOM), la regla del Chat con «Abrir Zen-Pas» y
 * «Guardar como archivo» en un bloque de código. El micrófono es falso (niveles y WAV que pone la
 * prueba) y el reloj también: nada toca audio real, red ni modelos.
 */

interface MicFalso {
  alNivel: (n: number) => void;
  terminar: () => Promise<Uint8Array>;
  cancelar: ReturnType<typeof vi.fn>;
}
const mics: MicFalso[] = [];
vi.mock('../src/renderer/utilidades/audioVoz', async (original) => ({
  ...(await original<typeof import('../src/renderer/utilidades/audioVoz')>()),
  abrirMicrofonoConNivel: vi.fn(async (alNivel: (n: number) => void) => {
    const m: MicFalso = {
      alNivel,
      terminar: async () => new Uint8Array([82, 73, 70, 70]),
      cancelar: vi.fn(),
    };
    mics.push(m);
    return m;
  }),
}));

let reloj = 0;
const t11 = es.q11;

const DICTADO = (disponible: boolean): EstadoDictado =>
  ({
    config: {
      via: 'local',
      modeloLocal: disponible ? 'base' : null,
      proveedorId: null,
      modelo: null,
      idioma: 'app',
      nubeAceptada: null,
    },
    local: { motor: disponible, modelos: disponible ? ['base'] : [] },
    proveedores: [],
    idiomas: ['app', 'auto', 'es'],
    disponible,
    motivo: disponible ? null : 'sinMotor',
    sale: false,
    quien: disponible ? 'local' : null,
  }) as unknown as EstadoDictado;

const montados: { app: App; el: HTMLElement }[] = [];
beforeEach(() => {
  mics.length = 0;
  reloj = 1000;
  vi.spyOn(performance, 'now').mockImplementation(() => reloj);
  const almacen = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (k: string) => almacen.get(k) ?? null,
      setItem: (k: string, v: string) => void almacen.set(k, v),
      removeItem: (k: string) => void almacen.delete(k),
      clear: () => almacen.clear(),
    },
  });
  window.innerWidth = 1280;
  window.innerHeight = 800;
});
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

const hueco = async (n = 8): Promise<void> => {
  for (let i = 0; i < n; i++) {
    await nextTick();
    await Promise.resolve();
  }
};

/** Habla al último micrófono abierto: un poco de silencio, voz y el silencio que cierra la frase. */
async function decir(): Promise<void> {
  const m = mics[mics.length - 1]!;
  const paso = (valor: number, ms: number): void => {
    for (let t = 0; t < ms; t += 50) {
      reloj += 50;
      m.alNivel(valor);
    }
  };
  paso(0.001, 200);
  paso(0.2, 800);
  paso(0.001, 1400);
  await hueco(12);
}

function dictadoApi(disponible: boolean, texto: string) {
  return {
    estado: vi.fn(async () => DICTADO(disponible)),
    transcribir: vi.fn<
      (p: { audio: Uint8Array; origen: string; idioma: string }) => Promise<{ texto: string }>
    >(async () => ({ texto })),
    guardar: vi.fn(),
    cancelar: vi.fn(async () => undefined),
  };
}

async function montarApp(raiz: Component, entorno: Record<string, unknown>, ruta: string) {
  (window as unknown as { entorno: unknown }).entorno = {
    on: () => () => undefined,
    sistema: { copiar: vi.fn(async () => undefined), abrirUrl: vi.fn(async () => undefined) },
    herramientas: { vozVoces: vi.fn(async () => []), vozCancelar: vi.fn(async () => undefined) },
    ...entorno,
  };
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'inicio', component: { render: () => null } },
      { path: '/ia/:pestana?', name: 'ia', component: { render: () => null } },
    ],
  });
  await router.push(ruta);
  const pinia: Pinia = createPinia();
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NMessageProvider, null, () =>
        h(NNotificationProvider, null, () => h(NDialogProvider, null, () => h(raiz))),
      ),
  });
  app.use(pinia);
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  await hueco();
  return { el, pinia, router };
}

// ---------------------------------------------------------------- Chat

const ESTADO_CHAT: EstadoChat = {
  local: { disponible: true, modelo: 'llama3.2' },
  locales: [
    { motor: 'ollama', puerto: 11434, modelo: 'llama3.2', embedding: false, vision: false },
  ],
  ollama: 'encendido',
  lmstudio: 'apagado',
  proveedores: [],
  combos: [],
};
const conv = (mensajes: [string, string][]): Conversacion => ({
  id: 'c-0123456789abcdef',
  titulo: mensajes[0]?.[1] ?? '',
  tituloAuto: true,
  creada: 1,
  actualizada: 2,
  mensajes: mensajes.map(([rol, texto], i) => ({
    id: `m-${String(i).padStart(16, '0')}`,
    rol: rol as 'usuario' | 'asistente',
    texto,
    creado: i,
  })),
});

async function montarChat(o: { dictado?: boolean; dicho?: string } = {}) {
  const chatApi = {
    estado: vi.fn(async () => ESTADO_CHAT),
    revisar: vi.fn(async () => []),
    conversaciones: vi.fn(async () => []),
    obtener: vi.fn(),
    enviar: vi.fn(async (p: PeticionChat): Promise<ResultadoChat> => ({
      conversacion: conv([
        ['usuario', p.texto],
        ['asistente', 'Son las diez. Buen día.'],
      ]),
      cancelada: false,
      proveedor: null,
      modelo: null,
      huboRespaldo: false,
    })),
    cancelar: vi.fn(async () => undefined),
    exportar: vi.fn(async () => ({ guardado: true })),
    olvidarDocumento: vi.fn(async () => undefined),
  };
  const dictado = dictadoApi(o.dictado ?? true, o.dicho ?? '¿Qué hora es en Tokio?');
  const r = await montarApp(PestanaChat, { chat: chatApi, dictado }, '/ia/chat');
  const q = <T extends Element = HTMLElement>(sel: string): T | null => r.el.querySelector<T>(sel);
  return { ...r, q, chatApi, dictado, chat: useChat(r.pinia), lobo: useLobo(r.pinia) };
}

describe('Q11 · Chat: regla y «Abrir Zen-Pas»', () => {
  it('una pregunta de uso de la app no se envía: aviso fijo y «Abrir Zen-Pas» la lleva a Zen-Pas', async () => {
    const { q, chatApi, lobo } = await montarChat();
    const caja = q<HTMLTextAreaElement>('[data-testid="chat-entrada"]')!;
    caja.value = '¿Cómo creo un proyecto en WolfCore Dev?';
    caja.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();
    caja.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await hueco();
    expect(chatApi.enviar).not.toHaveBeenCalled();
    expect(chatApi.revisar).not.toHaveBeenCalled();
    const aviso = q('[data-testid="chat-aviso-normas"]')!;
    expect(aviso.textContent).toContain(t11.chat.fueraDeNormas);
    expect(aviso.textContent).toContain('¿Cómo creo un proyecto en WolfCore Dev?');
    expect(q('[data-testid="chat-vacio"]')).toBeNull();
    // La caja queda libre y el botón abre Zen-Pas con la pregunta escrita.
    expect(caja.value).toBe('');
    q<HTMLButtonElement>('[data-testid="chat-abrir-zenpas"]')!.click();
    await nextTick();
    expect(lobo.borrador).toBe('¿Cómo creo un proyecto en WolfCore Dev?');

    // Una pregunta normal después crea la conversación y el aviso sigue en ella, al principio.
    caja.value = '¿Qué es una expresión regular?';
    caja.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();
    caja.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await vi.waitFor(() => expect(chatApi.enviar).toHaveBeenCalledTimes(1));
    await hueco();
    expect(chatApi.enviar.mock.calls[0]![0].texto).toBe('¿Qué es una expresión regular?');
    const lista = q('[data-testid="chat-mensajes"]')!;
    const aviso2 = lista.querySelector('[data-testid="chat-aviso-normas"]')!;
    expect(aviso2).not.toBeNull();
    expect(lista.firstElementChild).toBe(aviso2);
  });

  it('una pregunta técnica general sí se envía', async () => {
    const { q, chatApi } = await montarChat();
    const caja = q<HTMLTextAreaElement>('[data-testid="chat-entrada"]')!;
    caja.value = '¿Cómo creo un índice en PostgreSQL?';
    caja.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();
    caja.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await hueco();
    expect(chatApi.enviar).toHaveBeenCalledTimes(1);
    expect(q('[data-testid="chat-aviso-normas"]')).toBeNull();
  });

  it('pegar una captura que solo llega por `items` la adjunta', async () => {
    const { q, chat } = await montarChat();
    const adjuntar = vi.spyOn(chat, 'adjuntar').mockResolvedValue(null);
    const f = new File([new Uint8Array([137, 80, 78, 71])], 'captura.png', { type: 'image/png' });
    const e = new Event('paste', { bubbles: true, cancelable: true }) as Event & {
      clipboardData: unknown;
    };
    e.clipboardData = { files: [], items: [{ kind: 'file', getAsFile: () => f }] };
    q('[data-testid="chat-entrada"]')!.dispatchEvent(e);
    await hueco();
    expect(e.defaultPrevented).toBe(true);
    expect(adjuntar).toHaveBeenCalledWith(f);
  });

  it('soltar un archivo en cualquier parte de la conversación lo adjunta', async () => {
    const { q, chat } = await montarChat();
    const adjuntarDocumento = vi.spyOn(chat, 'adjuntarDocumento').mockResolvedValue(null);
    const f = new File(['hola'], 'notas.txt', { type: 'text/plain' });
    const e = new Event('drop', { bubbles: true, cancelable: true }) as Event & {
      dataTransfer: unknown;
    };
    e.dataTransfer = { files: [f], types: ['Files'] };
    q('[data-testid="chat-mensajes"]')!.dispatchEvent(e);
    await hueco();
    expect(adjuntarDocumento).toHaveBeenCalledWith(f);
  });
});

describe('Q11 · Chat: modo «Hablar»', () => {
  it('sin voz a texto explica qué falta y lleva a IA › Voz', async () => {
    const { q, router } = await montarChat({ dictado: false });
    q<HTMLButtonElement>('[data-testid="hablar-boton"]')!.click();
    await hueco();
    const guia = q('[data-testid="hablar-guia"]')!;
    expect(guia.textContent).toContain(t11.hablar.sinTranscripcionTitulo);
    expect(guia.textContent).toContain(es.multimedia.motivos.sinMotor);
    expect(mics).toHaveLength(0);
    q<HTMLButtonElement>('[data-testid="hablar-configurar"]')!.click();
    await vi.waitFor(() => expect(router.currentRoute.value.params.pestana).toBe('voz'));
    expect(q('[data-testid="hablar-guia"]')).toBeNull();
  });

  it('escucha, transcribe, envía sin tocar lo escrito, responde y vuelve a escuchar; Esc lo termina', async () => {
    const { q, chat, chatApi, dictado } = await montarChat();
    chat.borrador = 'algo a medias';
    q<HTMLButtonElement>('[data-testid="hablar-boton"]')!.click();
    await hueco();
    const barra = q('[data-testid="hablar-barra"]')!;
    expect(barra.getAttribute('role')).toBe('region');
    // La barra va en la zona del compositor, a todo lo ancho.
    expect(barra.closest('#chat-zona-hablar')).not.toBeNull();
    expect(q('[data-testid="hablar-estado"]')!.getAttribute('aria-live')).toBe('polite');
    expect(q('[data-testid="hablar-estado"]')!.textContent).toContain(
      t11.hablar.estados.escuchando,
    );
    // happy-dom no tiene voz del sistema: se avisa de que la respuesta será solo texto.
    expect(q('[data-testid="hablar-nota-voz"]')!.textContent).toBe(t11.hablar.soloTexto);

    await decir();
    expect(dictado.transcribir).toHaveBeenCalledTimes(1);
    expect(dictado.transcribir.mock.calls[0]![0].origen).toBe('chat');
    await vi.waitFor(() => expect(chatApi.enviar).toHaveBeenCalledTimes(1));
    expect(chatApi.enviar.mock.calls[0]![0].texto).toBe('¿Qué hora es en Tokio?');
    // Manos libres: vuelve a escuchar con un micrófono nuevo.
    await vi.waitFor(() =>
      expect(q('[data-testid="hablar-estado"]')?.textContent).toContain(
        t11.hablar.estados.escuchando,
      ),
    );
    expect(chat.borrador).toBe('algo a medias');
    const abiertos = mics.length;
    expect(abiertos).toBeGreaterThanOrEqual(2);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await hueco();
    expect(q('[data-testid="hablar-barra"]')).toBeNull();
    expect(mics[abiertos - 1]!.cancelar).toHaveBeenCalled();
    expect(q('[data-testid="hablar-boton"]')).not.toBeNull();
  });

  it('una pregunta por voz sobre la app tampoco se envía: aviso y el modo se detiene', async () => {
    const { q, chatApi } = await montarChat({ dicho: 'cómo configuro zen-pas' });
    q<HTMLButtonElement>('[data-testid="hablar-boton"]')!.click();
    await hueco();
    await decir();
    await vi.waitFor(() => expect(q('[data-testid="hablar-barra"]')).toBeNull());
    expect(chatApi.enviar).not.toHaveBeenCalled();
    expect(q('[data-testid="chat-aviso-normas"]')!.textContent).toContain('cómo configuro zen-pas');
  });

  it('el botón Parar termina el modo y suelta el micrófono', async () => {
    const { q } = await montarChat();
    q<HTMLButtonElement>('[data-testid="hablar-boton"]')!.click();
    await hueco();
    q<HTMLButtonElement>('[data-testid="hablar-parar"]')!.click();
    await hueco();
    expect(q('[data-testid="hablar-barra"]')).toBeNull();
    expect(mics[0]!.cancelar).toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------- Zen-Pas

const ESTADO_LOBO: EstadoLobo = {
  local: { disponible: true, modelo: 'llama3.2' },
  locales: [
    { motor: 'ollama', puerto: 11434, modelo: 'llama3.2', embedding: false, vision: false },
  ],
  ollama: 'encendido',
  lmstudio: 'apagado',
  proveedores: [],
};
const OK: ResultadoLobo = {
  estado: 'ok',
  texto: 'Abra Proyectos y pulse «Nuevo».',
  rutas: [],
  fuentes: [],
  proveedor: { id: 'ollama-local', nombre: 'Ollama', local: true },
  modelo: 'llama3.2',
  latenciaMs: 5,
  enmascarado: false,
};

async function montarLobo(o: { dictado?: boolean } = {}) {
  globalThis.localStorage.setItem(
    'wolfcore.modeloIa.lobo',
    JSON.stringify({ tipo: 'local', motor: 'ollama', modelo: 'llama3.2' }),
  );
  const loboApi = {
    estado: vi.fn(async () => ESTADO_LOBO),
    preguntar: vi.fn<(p: { pregunta: string }) => Promise<ResultadoLobo>>(async () => OK),
    cancelar: vi.fn(async () => undefined),
  };
  const dictado = dictadoApi(o.dictado ?? true, '¿Cómo creo un proyecto?');
  const r = await montarApp(
    Lobo,
    { lobo: loboApi, dictado, chat: { olvidarDocumento: vi.fn(async () => undefined) } },
    '/',
  );
  r.el.querySelector<HTMLButtonElement>('button.lobito')!.click();
  await vi.waitFor(() => expect(loboApi.estado).toHaveBeenCalled());
  await hueco();
  const q = <T extends Element = HTMLElement>(sel: string): T | null => r.el.querySelector<T>(sel);
  return { ...r, q, loboApi, dictado, lobo: useLobo(r.pinia) };
}

describe('Q11 · Zen-Pas: modo «Hablar»', () => {
  it('sin voz a texto muestra la guía con el botón a IA › Voz', async () => {
    const { q } = await montarLobo({ dictado: false });
    q<HTMLButtonElement>('[data-testid="hablar-boton"]')!.click();
    await hueco();
    expect(q('[data-testid="hablar-guia"]')!.textContent).toContain(
      t11.hablar.sinTranscripcionTitulo,
    );
    expect(q('[data-testid="hablar-configurar"]')).not.toBeNull();
  });

  it('la pregunta dicha va a Zen-Pas (que sí responde el uso) y Esc para el modo sin cerrar el panel', async () => {
    const { q, loboApi, dictado, lobo } = await montarLobo();
    q<HTMLButtonElement>('[data-testid="hablar-boton"]')!.click();
    await hueco();
    expect(q('[data-testid="hablar-barra"]')!.closest('#lobo-zona-hablar')).not.toBeNull();
    await decir();
    expect(dictado.transcribir.mock.calls[0]![0].origen).toBe('zenpas');
    await vi.waitFor(() => expect(loboApi.preguntar).toHaveBeenCalledTimes(1));
    expect(loboApi.preguntar.mock.calls[0]![0].pregunta).toBe('¿Cómo creo un proyecto?');
    await vi.waitFor(() =>
      expect(q('[data-testid="hablar-estado"]')?.textContent).toContain(
        t11.hablar.estados.escuchando,
      ),
    );
    q('#lobo-pregunta')!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
    await hueco();
    expect(q('[data-testid="hablar-barra"]')).toBeNull();
    expect(lobo.abierto).toBe(true);
    // Un segundo Esc (sin el modo) ya cierra el panel como siempre.
    q('#lobo-pregunta')!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
    await hueco();
    expect(lobo.abierto).toBe(false);
  });
});

// ---------------------------------------------------------------- Bloque de código

/** Monta con los proveedores de avisos de la aplicación (el aviso de «guardado» los usa). */
function conAvisos(c: Component, props: Record<string, unknown>) {
  return createApp({
    render: () =>
      h(NMessageProvider, null, () => h(NNotificationProvider, null, () => h(c, props))),
  });
}

describe('Q11 · bloque de código: «Guardar como archivo»', () => {
  it('pide guardar el código con su lenguaje y confirma', async () => {
    const guardarCodigo = vi.fn(async () => ({ guardado: true, ruta: 'C:\\codigo\\a.ts' }));
    const mostrarEnCarpeta = vi.fn(async () => undefined);
    (window as unknown as { entorno: unknown }).entorno = {
      chat: { guardarCodigo },
      sistema: { copiar: vi.fn(async () => undefined), mostrarEnCarpeta },
    };
    const el = document.createElement('div');
    document.body.appendChild(el);
    const app = conAvisos(BloqueCodigo, { codigo: 'const a = 1;\n', lenguaje: 'ts' });
    app.mount(el);
    montados.push({ app, el });
    const b = el.querySelector<HTMLButtonElement>('[data-testid="bloque-codigo-guardar"]')!;
    expect(b.textContent).toContain(t11.chat.guardarArchivo);
    // Color «guardar» de la convención de botones: success.
    expect(b.className).toMatch(/success/);
    b.click();
    await hueco();
    expect(guardarCodigo).toHaveBeenCalledWith('const a = 1;\n', 'ts', undefined);
    expect(b.textContent).toContain(t11.chat.archivoGuardado);
    // Como una descarga del navegador: el aviso ofrece «Abrir carpeta» con el archivo escrito.
    const abrir = document.body.querySelector<HTMLButtonElement>('[data-abrir-carpeta]')!;
    expect(abrir.textContent).toContain(es.acciones.abrirCarpeta);
    abrir.click();
    expect(mostrarEnCarpeta).toHaveBeenCalledWith('C:\\codigo\\a.ts');
  });

  it('si se cancela el cuadro de guardar no dice que se guardó', async () => {
    const guardarCodigo = vi.fn(async () => ({ guardado: false }));
    (window as unknown as { entorno: unknown }).entorno = { chat: { guardarCodigo } };
    const el = document.createElement('div');
    document.body.appendChild(el);
    const app = conAvisos(BloqueCodigo, { codigo: 'x', lenguaje: '' });
    app.mount(el);
    montados.push({ app, el });
    const b = el.querySelector<HTMLButtonElement>('[data-testid="bloque-codigo-guardar"]')!;
    b.click();
    await hueco();
    expect(guardarCodigo).toHaveBeenCalledWith('x', '', undefined);
    expect(b.textContent).toContain(t11.chat.guardarArchivo);
    expect(document.body.querySelector('[data-abrir-carpeta]')).toBeNull();
  });
});
