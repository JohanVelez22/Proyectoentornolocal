// @vitest-environment happy-dom
import { createPinia } from 'pinia';
import { NDialogProvider, NMessageProvider, NNotificationProvider } from 'naive-ui';
import { createApp, h, nextTick, type App } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  Conversacion,
  EstadoChat,
  EventoChat,
  HallazgoSecreto,
  DocumentoChat,
  PeticionChat,
  ResultadoChat,
} from '../src/shared/api';
import PestanaChat from '../src/renderer/componentes/PestanaChat.vue';
import { useChat } from '../src/renderer/stores/chat';
import { instalarLienzoFalso, pngConMedidas } from './lienzoFalso';

const CONV = 'c-0123456789abcdef';
const OTRA = 'c-fedcba9876543210';

const ESTADO: EstadoChat = {
  local: { disponible: true, modelo: 'llama3.2' },
  locales: [
    { motor: 'ollama', puerto: 11434, modelo: 'llama3.2', embedding: false, vision: false },
    { motor: 'ollama', puerto: 11434, modelo: 'llava:7b', embedding: false, vision: true },
  ],
  ollama: 'encendido',
  lmstudio: 'apagado',
  proveedores: [
    {
      id: 'openai',
      nombre: 'OpenAI',
      modelo: 'gpt-4o',
      sale: true,
      vision: true,
      nubeAceptada: false,
    },
  ],
  combos: [],
};

const conv = (id: string, mensajes: [string, string][] = []): Conversacion => ({
  id,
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

const montados: { app: App; el: HTMLElement }[] = [];
beforeEach(() => {
  const almacen = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (k: string) => almacen.get(k) ?? null,
      setItem: (k: string, v: string) => void almacen.set(k, v),
    },
  });
});
afterEach(() => {
  for (const { app, el } of montados.splice(0)) {
    app.unmount();
    el.remove();
  }
  document.body.innerHTML = '';
});

interface Opciones {
  estado?: EstadoChat;
  lista?: { id: string; titulo: string }[];
  revisar?: HallazgoSecreto[];
  obtener?: (id: string) => Conversacion;
  enviar?: (p: PeticionChat) => Promise<ResultadoChat>;
  extraerDocumento?: (nombre: string, datos: Uint8Array) => Promise<DocumentoChat>;
}
let documentosLeidos = 0;

async function montar(o: Opciones = {}) {
  const manejadores: ((e: EventoChat) => void)[] = [];
  let estado = o.estado ?? ESTADO;
  const chatApi = {
    estado: vi.fn(async () => estado),
    revisar: vi.fn(async () => o.revisar ?? []),
    conversaciones: vi.fn(async () =>
      (o.lista ?? []).map((c) => ({ ...c, creada: 1, actualizada: 2, mensajes: 2 })),
    ),
    obtener: vi.fn(async (id: string) => (o.obtener ?? ((x: string) => conv(x)))(id)),
    renombrar: vi.fn(async (id: string) => conv(id)),
    borrar: vi.fn(async () => undefined),
    borrarTodo: vi.fn(async () => undefined),
    enviar: vi.fn(
      o.enviar ??
        (async (p: PeticionChat): Promise<ResultadoChat> => ({
          conversacion: conv(CONV, [
            ['usuario', p.texto],
            ['asistente', 'Respuesta **lista**'],
          ]),
          cancelada: false,
          proveedor: null,
          modelo: null,
          huboRespaldo: false,
        })),
    ),
    cancelar: vi.fn(async () => undefined),
    aceptarNube: vi.fn(async (ids: string[]) => {
      estado = {
        ...estado,
        proveedores: estado.proveedores.map((p) =>
          ids.includes(p.id) ? { ...p, nubeAceptada: true } : p,
        ),
      };
    }),
    revocarNube: vi.fn(async () => undefined),
    exportar: vi.fn(async () => ({ guardado: true })),
    extraerDocumento: vi.fn(
      o.extraerDocumento ??
        (async (nombre: string, datos: Uint8Array) => ({
          id: `d-${String(++documentosLeidos).padStart(24, '0')}`,
          nombre,
          tipo: nombre.endsWith('.pdf') ? ('pdf' as const) : ('texto' as const),
          bytes: datos.byteLength,
          caracteres: nombre.startsWith('largo') ? 500_000 : 100,
          finPaginas: null,
          totalPaginas: null,
          recortadoAlExtraer: false,
        })),
    ),
    olvidarDocumento: vi.fn(async () => undefined),
  };
  const sistema = { copiar: vi.fn(async () => undefined), abrirUrl: vi.fn(async () => undefined) };
  (window as unknown as { entorno: unknown }).entorno = {
    chat: chatApi,
    sistema,
    ia: { compatibilidad: async () => ({ sugerencia: null, modelos: [] }) },
    on: (_n: string, fn: (e: EventoChat) => void) => {
      manejadores.push(fn);
      return () => undefined;
    },
  };
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/ia/:pestana?', name: 'ia', component: { render: () => null } }],
  });
  await router.push('/ia/chat');
  const pinia = createPinia();
  const el = document.createElement('div');
  document.body.appendChild(el);
  const app = createApp({
    render: () =>
      h(NMessageProvider, null, () =>
        h(NNotificationProvider, null, () => h(NDialogProvider, null, () => h(PestanaChat))),
      ),
  });
  app.use(pinia);
  app.use(router);
  app.mount(el);
  montados.push({ app, el });
  for (let i = 0; i < 6; i++) await nextTick();
  const chat = useChat(pinia);
  const q = <T extends Element = HTMLElement>(sel: string): T | null => el.querySelector<T>(sel);
  const todos = (sel: string): HTMLElement[] => [...el.querySelectorAll<HTMLElement>(sel)];
  const escribir = async (texto: string): Promise<HTMLTextAreaElement> => {
    const t = q<HTMLTextAreaElement>('[data-testid="chat-entrada"]')!;
    t.value = texto;
    t.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();
    return t;
  };
  const intro = async (t: HTMLTextAreaElement, extra: KeyboardEventInit = {}): Promise<void> => {
    t.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true, ...extra }),
    );
    for (let i = 0; i < 10; i++) await nextTick();
  };
  const emitir = (e: EventoChat): void => manejadores.forEach((m) => m(e));
  const hueco = async (): Promise<void> => {
    for (let i = 0; i < 6; i++) await nextTick();
  };
  return { el, chat, chatApi, sistema, q, todos, escribir, intro, emitir, hueco, router };
}

const modal = (sel: string): HTMLElement | null => document.body.querySelector<HTMLElement>(sel);

describe('pestaña Chat: pantalla vacía y escribir', () => {
  it('sin conversaciones muestra la invitación, el aviso de que no ve el programa y las sugerencias', async () => {
    const { q, todos } = await montar();
    expect(q('[data-testid="chat-vacio"]')).not.toBeNull();
    expect(q('[data-testid="chat-sin-acceso"]')?.textContent).toMatch(/proyectos/i);
    expect(q('[data-testid="chat-lista-vacia"]')).not.toBeNull();
    expect(todos('[data-testid="chat-sugerencia"]')).toHaveLength(4);
    expect(q('[data-testid="selector-modelo"]')).not.toBeNull();
  });

  it('una sugerencia escribe en la caja y no envía nada', async () => {
    const { q, todos, chatApi, hueco } = await montar();
    todos('[data-testid="chat-sugerencia"]')[0]!.click();
    await hueco();
    expect(q<HTMLTextAreaElement>('[data-testid="chat-entrada"]')!.value.length).toBeGreaterThan(5);
    expect(chatApi.enviar).not.toHaveBeenCalled();
  });

  it('Intro envía; Mayús+Intro no; vacío no envía', async () => {
    const { escribir, intro, chatApi } = await montar();
    const t = await escribir('   ');
    await intro(t);
    expect(chatApi.enviar).not.toHaveBeenCalled();
    await escribir('¿Qué es un closure?');
    await intro(t, { shiftKey: true });
    expect(chatApi.enviar).not.toHaveBeenCalled();
    await intro(t);
    expect(chatApi.enviar).toHaveBeenCalledTimes(1);
    expect((chatApi.enviar.mock.calls[0]![0] as PeticionChat).texto).toBe('¿Qué es un closure?');
  });

  it('una pregunta que deja Zen-Pas aparece escrita y no se envía sola', async () => {
    const m = await montar();
    m.chat.prepararPregunta('¿Capital de Francia?');
    await m.hueco();
    expect(m.q<HTMLTextAreaElement>('[data-testid="chat-entrada"]')!.value).toBe(
      '¿Capital de Francia?',
    );
    expect(m.chatApi.enviar).not.toHaveBeenCalled();
  });

  it('la respuesta se dibuja como Markdown y la última lleva Reintentar', async () => {
    const m = await montar();
    const t = await m.escribir('hola');
    await m.intro(t);
    await m.hueco();
    expect(m.todos('[data-testid="mensaje-usuario"]')).toHaveLength(1);
    expect(m.q('[data-testid="mensaje-asistente"] .md strong')?.textContent).toBe('lista');
    expect(m.todos('[data-testid="mensaje-reintentar"]')).toHaveLength(1);
    expect(m.q<HTMLTextAreaElement>('[data-testid="chat-entrada"]')!.value).toBe('');
  });

  it('Reintentar pide otra respuesta con regenerar', async () => {
    const m = await montar();
    const t = await m.escribir('hola');
    await m.intro(t);
    await m.hueco();
    m.q<HTMLButtonElement>('[data-testid="mensaje-reintentar"]')!.click();
    await m.hueco();
    expect(m.chatApi.enviar).toHaveBeenCalledTimes(2);
    expect(m.chatApi.enviar.mock.calls[1]![0]).toMatchObject({
      regenerar: true,
      conversacionId: CONV,
    });
  });
});

describe('pestaña Chat: respuesta en flujo', () => {
  it('muestra el texto según llega, con Detener en lugar de Enviar', async () => {
    let liberar: () => void = () => undefined;
    const m = await montar({
      enviar: (p) =>
        new Promise((r) => {
          liberar = () =>
            r({
              conversacion: conv(CONV, [
                ['usuario', p.texto],
                ['asistente', 'Hola mundo'],
              ]),
            } as ResultadoChat);
        }),
    });
    const t = await m.escribir('saluda');
    await m.intro(t);
    const id = m.chat.peticion!;
    m.emitir({ tipo: 'inicio', peticion: id, conversacionId: CONV });
    m.emitir({
      tipo: 'via',
      peticion: id,
      proveedor: { id: 'ollama-local', nombre: 'Ollama', local: true },
      modelo: 'llama3.2',
    });
    m.emitir({ tipo: 'trozo', peticion: id, texto: 'Hola **mun' });
    await m.hueco();
    expect(m.q('[data-testid="chat-enviar"]')).toBeNull();
    expect(m.q('[data-testid="chat-detener"]')).not.toBeNull();
    expect(m.todos('[data-testid="mensaje-usuario"]').map((x) => x.textContent)).toEqual([
      expect.stringContaining('saluda'),
    ]);
    expect(m.q('[data-testid="mensaje-asistente"]')?.textContent).toContain('Hola');
    expect(m.q('[data-testid="mensaje-quien"]')?.textContent).toContain('llama3.2');
    m.q<HTMLButtonElement>('[data-testid="chat-detener"]')!.click();
    await m.hueco();
    expect(m.chatApi.cancelar).toHaveBeenCalledWith(id);
    liberar();
    await m.hueco();
    expect(m.q('[data-testid="chat-detener"]')).toBeNull();
    expect(m.q('[data-testid="chat-enviar"]')).not.toBeNull();
  });

  it('P1: si la persona sube a leer mientras llega la respuesta, la vista no se mueve y sale «Ir al final»', async () => {
    const m = await montar({ enviar: () => new Promise(() => undefined) });
    const t = await m.escribir('cuenta algo largo');
    await m.intro(t);
    const id = m.chat.peticion!;
    m.emitir({ tipo: 'inicio', peticion: id, conversacionId: CONV });
    m.emitir({ tipo: 'trozo', peticion: id, texto: 'Primera parte. ' });
    await m.hueco();
    const zona = m.q('[data-testid="chat-mensajes"]')!;
    const med = { alto: 2000, visible: 400, arriba: 1600 };
    Object.defineProperty(zona, 'scrollHeight', { configurable: true, get: () => med.alto });
    Object.defineProperty(zona, 'clientHeight', { configurable: true, get: () => med.visible });
    Object.defineProperty(zona, 'scrollTop', {
      configurable: true,
      get: () => med.arriba,
      set: (v: number) => (med.arriba = Math.min(v, med.alto - med.visible)),
    });
    // Sube a leer.
    med.arriba = 300;
    zona.dispatchEvent(new Event('scroll'));
    m.emitir({ tipo: 'trozo', peticion: id, texto: 'Segunda parte. ' });
    med.alto = 2600;
    await m.hueco();
    expect(med.arriba).toBe(300);
    const ir = m.q<HTMLButtonElement>('[data-testid="ir-al-final"]');
    expect(ir).not.toBeNull();
    ir!.click();
    await m.hueco();
    expect(med.arriba).toBe(2200);
  });

  it('un error aparece como aviso que se puede cerrar y la pregunta guardada sigue a la vista', async () => {
    const m = await montar({
      enviar: async () => {
        throw Object.assign(new Error('x'), { codigo: 'ia.limite' });
      },
      obtener: () => conv(CONV, [['usuario', 'hola']]),
    });
    const t = await m.escribir('hola');
    await m.intro(t);
    await m.hueco();
    expect(m.q('[data-testid="chat-error"]')).not.toBeNull();
    m.q<HTMLButtonElement>('[data-testid="chat-error"] button')!.click();
    await m.hueco();
    expect(m.q('[data-testid="chat-error"]')).toBeNull();
  });
});

describe('pestaña Chat: guardia de secretos y aviso de la nube', () => {
  it('con una clave en el mensaje abre el aviso y «Quitar y enviar» lo manda sin el secreto', async () => {
    const m = await montar({
      revisar: [{ tipo: 'clave', inicio: 8, fin: 40, vista: 'sk-pro…', largo: 32 }],
    });
    const t = await m.escribir('mi clave sk-proj-ABCDEFGHIJKLMNOPQRSTUV');
    await m.intro(t);
    expect(m.chatApi.enviar).not.toHaveBeenCalled();
    const d = modal('[data-testid="dialogo-secretos"]')!;
    expect(d).not.toBeNull();
    expect(d.textContent).toContain('sk-pro…');
    expect(d.textContent).not.toContain('sk-proj-ABCDEFGHIJKLMNOPQRSTUV');
    document.body.querySelector<HTMLButtonElement>('[data-testid="secretos-quitar"]')!.click();
    await m.hueco();
    expect(m.chatApi.enviar).toHaveBeenCalledTimes(1);
    expect((m.chatApi.enviar.mock.calls[0]![0] as PeticionChat).secretos).toBe('quitar');
  });

  it('cancelar el aviso de secretos deja el mensaje escrito y sin enviar', async () => {
    const m = await montar({
      revisar: [{ tipo: 'rotulado', inicio: 0, fin: 12, vista: 'cont…', largo: 12 }],
    });
    const t = await m.escribir('contraseña: hunter2hunter2');
    await m.intro(t);
    document.body.querySelector<HTMLButtonElement>('[data-testid="secretos-cancelar"]')!.click();
    await m.hueco();
    expect(m.chatApi.enviar).not.toHaveBeenCalled();
    expect(m.q<HTMLTextAreaElement>('[data-testid="chat-entrada"]')!.value).toContain('hunter2');
  });

  it('un modelo en la nube pide el aviso una vez: nombra al proveedor y, aceptado, envía y ofrece revocar', async () => {
    const m = await montar();
    m.chat.elegirSeleccion({ tipo: 'proveedor', id: 'openai' });
    await m.hueco();
    expect(m.q('[data-testid="chat-donde"]')?.textContent).toMatch(/Nube|Cloud/);
    const t = await m.escribir('hola nube');
    await m.intro(t);
    const d = modal('[data-testid="dialogo-nube"]')!;
    expect(d.textContent).toContain('OpenAI');
    expect(m.chatApi.enviar).not.toHaveBeenCalled();
    document.body.querySelector<HTMLButtonElement>('[data-testid="nube-aceptar"]')!.click();
    await m.hueco();
    expect(m.chatApi.aceptarNube).toHaveBeenCalledWith(['openai'], true);
    expect(m.chatApi.enviar).toHaveBeenCalledTimes(1);
    expect(m.q('[data-testid="chat-revocar-nube"]')).not.toBeNull();
    m.q<HTMLButtonElement>('[data-testid="chat-revocar-nube"]')!.click();
    await m.hueco();
    expect(m.chatApi.revocarNube).toHaveBeenCalledWith('openai');
  });

  it('un modelo local dice «En este equipo» y no pide ningún aviso', async () => {
    const m = await montar();
    expect(m.q('[data-testid="chat-donde"]')?.textContent).toMatch(/equipo|computer/i);
    const t = await m.escribir('hola');
    await m.intro(t);
    expect(modal('[data-testid="dialogo-nube"]')).toBeNull();
    expect(m.chatApi.enviar).toHaveBeenCalledTimes(1);
  });
});

describe('pestaña Chat: imágenes', () => {
  // G4: el tipo sale de la firma completa de PNG; la imagen se decodifica (un mapa de 10×10).
  const png = (): File =>
    new File([pngConMedidas(10, 10)], 'a.png', {
      type: 'image/png',
    });
  beforeEach(() => {
    instalarLienzoFalso();
  });

  it('con un modelo sin visión el botón sigue activo para documentos y lo explica', async () => {
    const m = await montar();
    const b = m.q<HTMLButtonElement>('[data-testid="chat-adjuntar"]')!;
    expect(b.disabled).toBe(false);
    expect(b.getAttribute('aria-label')).toMatch(/documentos/i);
    expect(b.getAttribute('aria-label')).toMatch(/no admite imágenes/i);
    const accept = m.q<HTMLInputElement>('[data-testid="chat-archivo"]')!.accept;
    expect(accept).toContain('.pdf');
    expect(accept).not.toContain('image/');
  });

  it('con un modelo con visión se puede adjuntar, ver la miniatura, quitarla y enviar', async () => {
    const m = await montar();
    m.chat.elegirSeleccion({ tipo: 'local', motor: 'ollama', modelo: 'llava:7b' });
    await m.hueco();
    const b = m.q<HTMLButtonElement>('[data-testid="chat-adjuntar"]')!;
    expect(b.disabled).toBe(false);
    const accept = m.q<HTMLInputElement>('[data-testid="chat-archivo"]')!.accept;
    expect(accept.startsWith('image/png,image/jpeg,image/webp,image/gif,')).toBe(true);
    expect(accept).toContain('.docx');
    expect(await m.chat.adjuntar(png())).toBeNull();
    expect(await m.chat.adjuntar(png())).toBeNull();
    await m.hueco();
    expect(m.todos('.adjunta')).toHaveLength(2);
    m.q<HTMLButtonElement>('[data-testid="chat-adjunta-quitar"]')!.click();
    await m.hueco();
    expect(m.todos('.adjunta')).toHaveLength(1);
    const t = await m.escribir('qué ves');
    await m.intro(t);
    await m.hueco();
    expect((m.chatApi.enviar.mock.calls[0]![0] as PeticionChat).imagenes).toHaveLength(1);
    expect(m.todos('.adjunta')).toHaveLength(0);
  });

  it('pegar una imagen en la caja la adjunta solo si el modelo tiene visión', async () => {
    const m = await montar();
    const pegar = (): void => {
      const e = new Event('paste', { bubbles: true, cancelable: true }) as Event & {
        clipboardData: unknown;
      };
      e.clipboardData = { files: [png()] };
      m.q('[data-testid="chat-entrada"]')!.dispatchEvent(e);
    };
    pegar();
    await m.hueco();
    expect(m.chat.imagenes).toHaveLength(0);
    m.chat.elegirSeleccion({ tipo: 'local', motor: 'ollama', modelo: 'llava:7b' });
    await m.hueco();
    pegar();
    await vi.waitFor(() => expect(m.chat.imagenes).toHaveLength(1));
  });
});

describe('pestaña Chat: conversaciones', () => {
  const lista = [
    { id: CONV, titulo: 'Primera' },
    { id: OTRA, titulo: 'Segunda' },
  ];

  it('lista las conversaciones y abre la elegida', async () => {
    const m = await montar({
      lista,
      obtener: (id) =>
        conv(id, [
          ['usuario', `pregunta de ${id}`],
          ['asistente', 'ok'],
        ]),
    });
    const items = m.todos('[data-testid="chat-item"]');
    expect(items.map((i) => i.querySelector('.item-titulo')?.textContent)).toEqual([
      'Primera',
      'Segunda',
    ]);
    items[1]!.querySelector<HTMLButtonElement>('[data-testid="chat-item-abrir"]')!.click();
    await m.hueco();
    expect(m.chatApi.obtener).toHaveBeenCalledWith(OTRA);
    expect(m.q('[data-testid="mensaje-usuario"]')?.textContent).toContain(OTRA);
    expect(m.q('[data-testid="chat-item"].activa')?.textContent).toContain('Segunda');
  });

  it('«Nueva conversación» vuelve a la pantalla vacía', async () => {
    const m = await montar({
      lista,
      obtener: (id) =>
        conv(id, [
          ['usuario', 'x'],
          ['asistente', 'y'],
        ]),
    });
    await m.chat.abrir(CONV);
    await m.hueco();
    expect(m.q('[data-testid="chat-vacio"]')).toBeNull();
    m.q<HTMLButtonElement>('[data-testid="chat-nueva"]')!.click();
    await m.hueco();
    expect(m.q('[data-testid="chat-vacio"]')).not.toBeNull();
  });

  it('cambiar el nombre se hace en el sitio y se guarda con Intro', async () => {
    const m = await montar({ lista });
    m.q<HTMLButtonElement>('[data-testid="chat-item-renombrar"]')!.click();
    await m.hueco();
    const campo = m.q<HTMLInputElement>('[data-testid="chat-item-campo"]')!;
    expect(campo.value).toBe('Primera');
    campo.value = 'Mi tema';
    campo.dispatchEvent(new Event('input', { bubbles: true }));
    campo.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
    );
    await m.hueco();
    expect(m.chatApi.renombrar).toHaveBeenCalledWith(CONV, 'Mi tema');
  });

  it('borrar y «Borrar todo» piden confirmación antes de tocar nada', async () => {
    const m = await montar({ lista });
    m.q<HTMLButtonElement>('[data-testid="chat-item-borrar"]')!.click();
    await m.hueco();
    expect(m.chatApi.borrar).not.toHaveBeenCalled();
    const dialogo = document.body.querySelector('.n-dialog')!;
    expect(dialogo.textContent).toContain('Primera');
    const botones = [...dialogo.querySelectorAll<HTMLButtonElement>('button')];
    botones.find((b) => /Borrar|Delete/.test(b.textContent ?? ''))!.click();
    await m.hueco();
    expect(m.chatApi.borrar).toHaveBeenCalledWith(CONV, true);

    m.q<HTMLButtonElement>('[data-testid="chat-borrar-todo"]')!.click();
    await m.hueco();
    expect(m.chatApi.borrarTodo).not.toHaveBeenCalled();
    const d2 = [...document.body.querySelectorAll('.n-dialog')].pop()!;
    [...d2.querySelectorAll<HTMLButtonElement>('button')]
      .find((b) => /Borrar todo|Delete all/.test(b.textContent ?? ''))!
      .click();
    await m.hueco();
    expect(m.chatApi.borrarTodo).toHaveBeenCalledWith(true);
  });

  it('exportar solo se puede con una conversación abierta y llama al núcleo', async () => {
    const m = await montar({
      lista,
      obtener: (id) =>
        conv(id, [
          ['usuario', 'x'],
          ['asistente', 'y'],
        ]),
    });
    expect(m.q<HTMLButtonElement>('[data-testid="chat-exportar"]')!.disabled).toBe(true);
    await m.chat.abrir(CONV);
    await m.hueco();
    const b = m.q<HTMLButtonElement>('[data-testid="chat-exportar"]')!;
    expect(b.disabled).toBe(false);
    b.click();
    await m.hueco();
    expect(m.chatApi.exportar).toHaveBeenCalledWith(
      CONV,
      expect.objectContaining({ usuario: expect.any(String) }),
    );
  });
});

describe('pestaña Chat: documentos (P3b)', () => {
  const archivo = (nombre: string, contenido = 'hola', tipo = 'text/plain'): File =>
    new File([contenido], nombre, { type: tipo });

  it('adjuntar: ficha con nombre y tamaño, «×» para quitarla (y el núcleo la olvida)', async () => {
    const m = await montar();
    expect(await m.chat.adjuntarDocumento(archivo('notas.md', '# hola'))).toBeNull();
    await m.hueco();
    const fichas = m.todos('[data-testid="chat-documentos-ficha"]');
    expect(fichas).toHaveLength(1);
    expect(fichas[0]!.textContent).toContain('notas.md');
    expect(fichas[0]!.textContent).toMatch(/6\sB/);
    m.q<HTMLButtonElement>('[data-testid="chat-documentos-quitar"]')!.click();
    await m.hueco();
    expect(m.todos('[data-testid="chat-documentos-ficha"]')).toHaveLength(0);
    expect(m.chatApi.olvidarDocumento).toHaveBeenCalledTimes(1);
  });

  it('un tipo no admitido o un archivo enorme se rechaza sin leerlo', async () => {
    const m = await montar();
    expect(await m.chat.adjuntarDocumento(archivo('virus.exe', 'MZ'))).toMatch(/virus\.exe/);
    const enorme = archivo('grande.txt');
    Object.defineProperty(enorme, 'size', { value: 6 * 1024 * 1024 });
    expect(await m.chat.adjuntarDocumento(enorme)).toMatch(/grande\.txt/);
    expect(m.chatApi.extraerDocumento).not.toHaveBeenCalled();
  });

  it('se arrastra a la caja: los documentos se adjuntan aunque el modelo no tenga visión', async () => {
    const m = await montar();
    const e = new Event('drop', { bubbles: true, cancelable: true }) as Event & {
      dataTransfer: unknown;
    };
    e.dataTransfer = { files: [archivo('a.ts', 'const a = 1;'), archivo('b.csv', 'x,y')] };
    m.q('[data-testid="chat-compositor"]')!.dispatchEvent(e);
    await vi.waitFor(() => expect(m.chat.documentos.filter((d) => d.doc)).toHaveLength(2));
  });

  it('enviar lleva los ids (nunca el texto) y el mensaje muestra qué documentos llevaba', async () => {
    const m = await montar({
      enviar: async (p) => ({
        conversacion: {
          ...conv(CONV, [
            ['usuario', p.texto],
            ['asistente', 'Visto'],
          ]),
          mensajes: [
            {
              id: 'm-0000000000000000',
              rol: 'usuario',
              texto: p.texto,
              creado: 1,
              documentos: [
                {
                  nombre: 'largo.txt',
                  tipo: 'texto',
                  bytes: 4,
                  recorte: { por: 'caracteres', usados: 24000, total: 500000 },
                },
              ],
            },
            { id: 'm-0000000000000001', rol: 'asistente', texto: 'Visto', creado: 2 },
          ],
        },
        cancelada: false,
        proveedor: null,
        modelo: null,
        huboRespaldo: false,
      }),
    });
    await m.chat.adjuntarDocumento(archivo('largo.txt'));
    await m.hueco();
    // Con un modelo local se avisa del recorte antes de enviar.
    expect(m.q('[data-testid="chat-documentos-recorte"]')?.textContent).toMatch(/primeros/);
    const t = await m.escribir('resume');
    await m.intro(t);
    await m.hueco();
    const pet = m.chatApi.enviar.mock.calls[0]![0] as PeticionChat;
    expect(pet.documentos).toEqual([expect.stringMatching(/^d-[0-9]{24}$/)]);
    expect(pet.documentosNubeOk).toBeUndefined();
    expect(JSON.stringify(pet)).not.toContain('hola');
    expect(m.q('[data-testid="mensaje-documentos-ficha"]')?.textContent).toContain('largo.txt');
    expect(m.q('[data-testid="mensaje-documentos-recorte"]')?.textContent).toMatch(/24/);
    expect(m.chat.documentos).toHaveLength(0);
  });

  it('nube: pide confirmar «El contenido de x se enviará a…» y puede recordarlo en la conversación', async () => {
    const m = await montar({
      estado: {
        ...ESTADO,
        proveedores: ESTADO.proveedores.map((p) => ({ ...p, nubeAceptada: true })),
      },
    });
    m.chat.elegirSeleccion({ tipo: 'proveedor', id: 'openai' });
    await m.chat.adjuntarDocumento(archivo('informe.pdf', '%PDF-', 'application/pdf'));
    await m.hueco();
    const t = await m.escribir('resume');
    await m.intro(t);
    await m.hueco();
    expect(m.chatApi.enviar).not.toHaveBeenCalled();
    const d = modal('[data-testid="dialogo-documentos-nube"]')!;
    expect(d.textContent).toContain('El contenido de «informe.pdf» se enviará a OpenAI.');
    // Cancelar: no sale nada y el documento sigue adjunto.
    document.body
      .querySelector<HTMLButtonElement>('[data-testid="documentos-nube-cancelar"]')!
      .click();
    await m.hueco();
    expect(m.chatApi.enviar).not.toHaveBeenCalled();
    expect(m.chat.documentos).toHaveLength(1);
    // Ahora sí, recordándolo.
    await m.intro(t);
    await m.hueco();
    await m.chat.resolverDocumentosNube(true, true);
    await m.hueco();
    expect((m.chatApi.enviar.mock.calls[0]![0] as PeticionChat).documentosNubeOk).toBe(true);
    // Otro documento en la misma conversación: ya no pregunta.
    await m.chat.adjuntarDocumento(archivo('otro.pdf', '%PDF-', 'application/pdf'));
    await m.hueco();
    const t2 = await m.escribir('¿y este?');
    await m.intro(t2);
    await m.hueco();
    expect(m.chatApi.enviar).toHaveBeenCalledTimes(2);
    expect((m.chatApi.enviar.mock.calls[1]![0] as PeticionChat).documentosNubeOk).toBe(true);
    // Una conversación nueva vuelve a preguntar.
    m.chat.nueva();
    await m.chat.adjuntarDocumento(archivo('tercero.pdf', '%PDF-', 'application/pdf'));
    const t3 = await m.escribir('hola');
    await m.intro(t3);
    await m.hueco();
    expect(m.chatApi.enviar).toHaveBeenCalledTimes(2);
    expect(modal('[data-testid="dialogo-documentos-nube"]')).not.toBeNull();
  });
});
