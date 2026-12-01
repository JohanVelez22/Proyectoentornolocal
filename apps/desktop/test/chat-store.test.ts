// @vitest-environment happy-dom
import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  Conversacion,
  EstadoChat,
  EventoChat,
  HallazgoSecreto,
  PeticionChat,
  ResultadoChat,
} from '../src/shared/api';
import { useChat } from '../src/renderer/stores/chat';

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
    {
      id: 'groq',
      nombre: 'Groq',
      modelo: 'llama-3.1-8b',
      sale: true,
      vision: false,
      nubeAceptada: false,
    },
  ],
  combos: [
    {
      id: 'mix',
      nombre: 'Mi combo',
      sale: true,
      vision: false,
      proveedores: ['OpenAI', 'Groq'],
      proveedorIds: ['openai', 'groq'],
      nubeAceptada: false,
    },
  ],
};

const conv = (id: string, textos: string[] = []): Conversacion => ({
  id,
  titulo: textos[0] ?? '',
  tituloAuto: true,
  creada: 1,
  actualizada: 2,
  mensajes: textos.map((t, i) => ({
    id: `m-${String(i).padStart(16, '0')}`,
    rol: i % 2 === 0 ? ('usuario' as const) : ('asistente' as const),
    texto: t,
    creado: i,
  })),
});
const CONV = 'c-0123456789abcdef';

interface Montaje {
  chat: ReturnType<typeof useChat>;
  api: Record<string, ReturnType<typeof vi.fn>>;
  emitir(e: EventoChat | Omit<EventoChat, 'peticion'>): void;
  almacen: Map<string, string>;
}

function montar(
  o: {
    estado?: EstadoChat;
    revisar?: HallazgoSecreto[];
    enviar?: (p: PeticionChat) => Promise<ResultadoChat>;
  } = {},
): Montaje {
  setActivePinia(createPinia());
  const almacen = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (k: string) => almacen.get(k) ?? null,
      setItem: (k: string, v: string) => void almacen.set(k, v),
    },
  });
  let estado = o.estado ?? ESTADO;
  const manejadores: ((e: EventoChat) => void)[] = [];
  const api = {
    estado: vi.fn(async () => estado),
    revisar: vi.fn(async () => o.revisar ?? []),
    conversaciones: vi.fn(async () => []),
    obtener: vi.fn(async (id: string) => conv(id, ['hola'])),
    renombrar: vi.fn(async (id: string) => conv(id)),
    borrar: vi.fn(async () => undefined),
    borrarTodo: vi.fn(async () => undefined),
    enviar: vi.fn(
      o.enviar ??
        (async (p: PeticionChat): Promise<ResultadoChat> => ({
          conversacion: conv(CONV, [p.texto, 'respuesta']),
          cancelada: false,
          proveedor: { id: 'ollama-local', nombre: 'Ollama', local: true },
          modelo: 'llama3.2',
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
        combos: estado.combos.map((c) => ({ ...c, nubeAceptada: true })),
      };
    }),
    revocarNube: vi.fn(async () => undefined),
    exportar: vi.fn(async () => ({ guardado: true })),
  };
  (window as unknown as { entorno: unknown }).entorno = {
    chat: api,
    on: (_n: string, fn: (e: EventoChat) => void) => {
      manejadores.push(fn);
      return () => undefined;
    },
  };
  const chat = useChat();
  chat.iniciar();
  return {
    chat,
    api,
    almacen,
    emitir: (e) => manejadores.forEach((m) => m(e as EventoChat)),
  };
}

beforeEach(() => {
  vi.restoreAllMocks();
  // G4: las imágenes se decodifican antes de adjuntarlas (aquí, un mapa de 10×10).
  vi.stubGlobal('createImageBitmap', () =>
    Promise.resolve({ width: 10, height: 10, close: () => undefined }),
  );
});

describe('Chat: guardia de secretos en la ventana', () => {
  it('con algo que parece una clave no envía y pide la decisión', async () => {
    const m = montar({
      revisar: [{ tipo: 'clave', inicio: 0, fin: 20, vista: 'sk-pro…', largo: 20 }],
    });
    await m.chat.cargarEstado();
    m.chat.borrador = 'mi clave sk-proj-xxxxxxxxxxxxxxxx';
    await m.chat.enviar();
    expect(m.api['enviar']).not.toHaveBeenCalled();
    expect(m.chat.secretos).toHaveLength(1);
    expect(m.chat.borrador).toContain('sk-proj');
  });

  it('«quitar y enviar» y «enviar así» mandan la decisión al núcleo; cancelar no envía nada', async () => {
    const hallazgo: HallazgoSecreto = {
      tipo: 'clave',
      inicio: 0,
      fin: 20,
      vista: 'sk-pro…',
      largo: 20,
    };
    const m = montar({ revisar: [hallazgo] });
    await m.chat.cargarEstado();
    m.chat.borrador = 'texto con clave';
    await m.chat.enviar();
    await m.chat.resolverSecretos(null);
    expect(m.api['enviar']).not.toHaveBeenCalled();
    expect(m.chat.secretos).toBeNull();
    expect(m.chat.borrador).toBe('texto con clave');

    await m.chat.enviar();
    await m.chat.resolverSecretos('quitar');
    expect((m.api['enviar']!.mock.calls[0]![0] as PeticionChat).secretos).toBe('quitar');

    m.chat.borrador = 'otra con clave';
    await m.chat.enviar();
    await m.chat.resolverSecretos('enviar');
    expect((m.api['enviar']!.mock.calls[1]![0] as PeticionChat).secretos).toBe('enviar');
  });

  it('sin hallazgos envía directo y sin decisión', async () => {
    const m = montar();
    await m.chat.cargarEstado();
    m.chat.borrador = 'hola';
    await m.chat.enviar();
    const p = m.api['enviar']!.mock.calls[0]![0] as PeticionChat;
    expect(p.secretos).toBeUndefined();
    expect(p.texto).toBe('hola');
    expect(p.seleccion).toEqual({ tipo: 'auto' });
  });
});

describe('Chat: lo que se envía cruza el puente hacia el proceso principal', () => {
  // `ipcRenderer.invoke` clona los argumentos (algoritmo de clonado estructurado): un Proxy
  // reactivo de Vue no se puede clonar y el envío fallaba con «An object could not be cloned»
  // sin llegar al núcleo. El doble hace lo mismo que el puente.
  const comoElPuente = async (p: PeticionChat): Promise<ResultadoChat> => {
    const copia = structuredClone(p);
    return {
      conversacion: conv(CONV, [copia.texto, 'respuesta']),
      cancelada: false,
      proveedor: { id: 'ollama-local', nombre: 'Ollama', local: true },
      modelo: 'llama3.2',
      huboRespaldo: false,
    };
  };

  for (const sel of [
    { tipo: 'auto' as const },
    { tipo: 'local' as const, motor: 'ollama' as const, modelo: 'llama3.2' },
  ]) {
    it(`con la elección «${sel.tipo}» el mensaje se envía (sin error de clonado)`, async () => {
      const m = montar({ enviar: comoElPuente });
      await m.chat.cargarEstado();
      m.chat.elegirSeleccion(sel);
      m.chat.borrador = 'Di hola en una palabra.';
      await m.chat.enviar();
      expect(m.chat.error).toBeNull();
      expect(m.api['enviar']).toHaveBeenCalledTimes(1);
      const p = m.api['enviar']!.mock.calls[0]![0] as PeticionChat;
      expect(() => structuredClone(p)).not.toThrow();
      expect(p.seleccion).toEqual(sel);
      expect(m.chat.actual?.mensajes.at(-1)?.texto).toBe('respuesta');
    });
  }
});

describe('Chat: aviso de la nube en la ventana', () => {
  it('un proveedor sin aceptar pide el aviso; aceptar lo registra y entonces envía', async () => {
    const m = montar();
    await m.chat.cargarEstado();
    m.chat.elegirSeleccion({ tipo: 'proveedor', id: 'openai' });
    m.chat.borrador = 'hola nube';
    await m.chat.enviar();
    expect(m.api['enviar']).not.toHaveBeenCalled();
    expect(m.chat.avisoNube).toEqual([{ id: 'openai', nombre: 'OpenAI' }]);
    await m.chat.resolverNube(true);
    expect(m.api['aceptarNube']).toHaveBeenCalledWith(['openai'], true);
    expect(m.api['enviar']).toHaveBeenCalledTimes(1);
    expect(m.chat.nubeAceptada).toBe(true);
    // La segunda vez ya no pregunta.
    m.chat.borrador = 'otra';
    await m.chat.enviar();
    expect(m.chat.avisoNube).toBeNull();
    expect(m.api['enviar']).toHaveBeenCalledTimes(2);
  });

  it('no aceptar el aviso no envía ni registra nada', async () => {
    const m = montar();
    await m.chat.cargarEstado();
    m.chat.elegirSeleccion({ tipo: 'proveedor', id: 'openai' });
    m.chat.borrador = 'hola nube';
    await m.chat.enviar();
    await m.chat.resolverNube(false);
    expect(m.api['aceptarNube']).not.toHaveBeenCalled();
    expect(m.api['enviar']).not.toHaveBeenCalled();
    expect(m.chat.borrador).toBe('hola nube');
  });

  it('un combo pide aceptar a todos los proveedores de su cadena', async () => {
    const m = montar();
    await m.chat.cargarEstado();
    m.chat.elegirSeleccion({ tipo: 'combo', id: 'mix' });
    m.chat.borrador = 'hola';
    await m.chat.enviar();
    expect(m.chat.avisoNube?.map((p) => p.id)).toEqual(['openai', 'groq']);
    await m.chat.resolverNube(true);
    expect(m.api['aceptarNube']).toHaveBeenCalledWith(['openai', 'groq'], true);
    expect(m.api['enviar']).toHaveBeenCalledTimes(1);
  });

  it('un combo con dos proveedores del mismo nombre usa los ids, no los nombres', async () => {
    const igual = (id: string, aceptado = false) => ({
      id,
      nombre: 'Compatible',
      modelo: 'm',
      sale: true,
      vision: false,
      nubeAceptada: aceptado,
    });
    const m = montar({
      estado: {
        ...ESTADO,
        proveedores: [igual('prov-a'), igual('prov-b')],
        combos: [
          {
            id: 'dup',
            nombre: 'Dup',
            sale: true,
            vision: false,
            proveedores: ['Compatible', 'Compatible'],
            proveedorIds: ['prov-a', 'prov-b'],
            nubeAceptada: false,
          },
        ],
      },
    });
    await m.chat.cargarEstado();
    m.chat.elegirSeleccion({ tipo: 'combo', id: 'dup' });
    m.chat.borrador = 'hola';
    await m.chat.enviar();
    expect(m.chat.avisoNube?.map((p) => p.id)).toEqual(['prov-a', 'prov-b']);
    await m.chat.resolverNube(true);
    expect(m.api['aceptarNube']).toHaveBeenCalledWith(['prov-a', 'prov-b'], true);
    await m.chat.revocarNube();
    expect(m.api['revocarNube']).toHaveBeenCalledTimes(2);
    expect(m.api['revocarNube']).toHaveBeenCalledWith('prov-a');
    expect(m.api['revocarNube']).toHaveBeenCalledWith('prov-b');
  });

  it('un modelo local no pide ningún aviso y la guardia va antes que el aviso', async () => {
    const m = montar({ revisar: [{ tipo: 'clave', inicio: 0, fin: 5, vista: 'sk…', largo: 5 }] });
    await m.chat.cargarEstado();
    m.chat.elegirSeleccion({ tipo: 'proveedor', id: 'openai' });
    m.chat.borrador = 'clave';
    await m.chat.enviar();
    expect(m.chat.secretos).not.toBeNull();
    expect(m.chat.avisoNube).toBeNull();
    await m.chat.resolverSecretos('quitar');
    expect(m.chat.avisoNube).not.toBeNull();
  });

  it('revocar el aviso lo quita del proveedor elegido', async () => {
    const m = montar();
    await m.chat.cargarEstado();
    m.chat.elegirSeleccion({ tipo: 'proveedor', id: 'openai' });
    await m.chat.revocarNube();
    expect(m.api['revocarNube']).toHaveBeenCalledWith('openai');
    m.chat.elegirSeleccion({ tipo: 'combo', id: 'mix' });
    await m.chat.revocarNube();
    expect(m.api['revocarNube']).toHaveBeenCalledWith('groq');
  });
});

describe('Chat: respuesta en flujo', () => {
  it('muestra los trozos según llegan y al terminar deja la conversación guardada', async () => {
    let liberar: () => void = () => undefined;
    const m = montar({
      enviar: (p) =>
        new Promise((resolver) => {
          liberar = () =>
            resolver({
              conversacion: conv(CONV, [p.texto, 'Hola mundo']),
              cancelada: false,
              proveedor: null,
              modelo: null,
              huboRespaldo: false,
            });
        }),
    });
    await m.chat.cargarEstado();
    m.chat.borrador = 'saluda';
    const envio = m.chat.enviar();
    await vi.waitFor(() => expect(m.chat.peticion).not.toBeNull());
    const id = m.chat.peticion!;
    expect(m.chat.preguntaEnVuelo).toBe('saluda');
    m.emitir({ tipo: 'inicio', peticion: id, conversacionId: CONV });
    expect(m.chat.borrador).toBe('');
    m.emitir({
      tipo: 'via',
      peticion: id,
      proveedor: { id: 'ollama-local', nombre: 'Ollama', local: true },
      modelo: 'llama3.2',
    });
    m.emitir({ tipo: 'trozo', peticion: id, texto: 'Hola' });
    m.emitir({ tipo: 'trozo', peticion: id, texto: 'Hola mundo' });
    expect(m.chat.viva?.texto).toBe('Hola mundo');
    expect(m.chat.viva?.via?.modelo).toBe('llama3.2');
    // Un evento de otra petición no se mezcla.
    m.emitir({ tipo: 'trozo', peticion: 'otra', texto: 'ajeno' });
    expect(m.chat.viva?.texto).toBe('Hola mundo');
    liberar();
    await envio;
    expect(m.chat.enCurso).toBe(false);
    expect(m.chat.viva).toBeNull();
    expect(m.chat.preguntaEnVuelo).toBeNull();
    expect(m.chat.actual?.mensajes.map((x) => x.texto)).toEqual(['saluda', 'Hola mundo']);
    expect(m.api['conversaciones']).toHaveBeenCalled();
  });

  it('un cambio de proveedor en un combo se nota como respaldo', async () => {
    let liberar: () => void = () => undefined;
    const m = montar({
      enviar: () =>
        new Promise(
          (r) => (liberar = () => r({ conversacion: conv(CONV, ['a', 'b']) } as ResultadoChat)),
        ),
    });
    await m.chat.cargarEstado();
    m.chat.borrador = 'x';
    const envio = m.chat.enviar();
    await vi.waitFor(() => expect(m.chat.peticion).not.toBeNull());
    const id = m.chat.peticion!;
    m.emitir({ tipo: 'inicio', peticion: id, conversacionId: CONV });
    m.emitir({
      tipo: 'via',
      peticion: id,
      proveedor: { id: 'a', nombre: 'A', local: false },
      modelo: 'm1',
    });
    expect(m.chat.viva?.respaldo).toBe(false);
    m.emitir({
      tipo: 'via',
      peticion: id,
      proveedor: { id: 'b', nombre: 'B', local: false },
      modelo: 'm2',
    });
    expect(m.chat.viva?.respaldo).toBe(true);
    expect(m.chat.viva?.via?.nombre).toBe('B');
    liberar();
    await envio;
  });

  it('detener cancela esa petición', async () => {
    let liberar: () => void = () => undefined;
    const m = montar({
      enviar: () =>
        new Promise(
          (r) => (liberar = () => r({ conversacion: conv(CONV, ['a']) } as ResultadoChat)),
        ),
    });
    await m.chat.cargarEstado();
    m.chat.borrador = 'x';
    const envio = m.chat.enviar();
    await vi.waitFor(() => expect(m.chat.peticion).not.toBeNull());
    const id = m.chat.peticion!;
    await m.chat.detener();
    expect(m.api['cancelar']).toHaveBeenCalledWith(id);
    liberar();
    await envio;
  });

  it('no deja enviar dos veces a la vez', async () => {
    let liberar: () => void = () => undefined;
    const m = montar({
      enviar: () =>
        new Promise(
          (r) => (liberar = () => r({ conversacion: conv(CONV, ['a']) } as ResultadoChat)),
        ),
    });
    await m.chat.cargarEstado();
    m.chat.borrador = 'x';
    const envio = m.chat.enviar();
    await vi.waitFor(() => expect(m.chat.peticion).not.toBeNull());
    m.chat.borrador = 'y';
    await m.chat.enviar();
    expect(m.api['enviar']).toHaveBeenCalledTimes(1);
    liberar();
    await envio;
  });

  it('un error se muestra con su texto y recarga lo que sí se guardó', async () => {
    const m = montar({
      enviar: async () => {
        throw Object.assign(new Error('x'), { codigo: 'ia.limite' });
      },
    });
    await m.chat.cargarEstado();
    m.chat.borrador = 'hola';
    await m.chat.enviar();
    expect(m.chat.error).toBeTruthy();
    expect(m.chat.enCurso).toBe(false);
    // Sin conversación todavía no hay nada que recargar y el texto sigue en la caja.
    expect(m.chat.borrador).toBe('hola');
  });

  it('si el error llega después de guardar la pregunta, la conversación se recarga', async () => {
    let id = '';
    const m = montar({
      enviar: async (p) => {
        id = p.id;
        throw Object.assign(new Error('x'), { codigo: 'ia.plazo', datos: { segundos: 5 } });
      },
    });
    await m.chat.cargarEstado();
    m.chat.borrador = 'hola';
    const envio = m.chat.enviar();
    await vi.waitFor(() => expect(id).not.toBe(''));
    await envio.catch(() => undefined);
    expect(m.chat.error).toBeTruthy();
  });

  it('reintentar pide otra respuesta sin repetir la pregunta y con las mismas imágenes', async () => {
    const m = montar();
    await m.chat.cargarEstado();
    m.chat.elegirSeleccion({ tipo: 'local', motor: 'ollama', modelo: 'llava:7b' });
    m.chat.borrador = 'mira';
    await m.chat.enviar();
    expect(m.chat.actual?.id).toBe(CONV);
    await m.chat.reintentar();
    const p = m.api['enviar']!.mock.calls[1]![0] as PeticionChat;
    expect(p).toMatchObject({ regenerar: true, conversacionId: CONV, texto: '' });
  });

  it('reintentar en otra conversación no lleva las imágenes de la anterior', async () => {
    const m = montar();
    await m.chat.cargarEstado();
    m.chat.elegirSeleccion({ tipo: 'local', motor: 'ollama', modelo: 'llava:7b' });
    const f = new File(
      [new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3])],
      'a.png',
      {
        type: 'image/png',
      },
    );
    expect(await m.chat.adjuntar(f)).toBeNull();
    m.chat.borrador = 'mira';
    await m.chat.enviar();
    expect((m.api['enviar']!.mock.calls[0]![0] as PeticionChat).imagenes).toHaveLength(1);
    // En la misma conversación, sí se conservan.
    await m.chat.reintentar();
    expect((m.api['enviar']!.mock.calls[1]![0] as PeticionChat).imagenes).toHaveLength(1);
    // Otra conversación: nada de lo de la anterior.
    await m.chat.abrir('c-otra0123456789ab');
    await m.chat.reintentar();
    const p = m.api['enviar']!.mock.calls[2]![0] as PeticionChat;
    expect(p).toMatchObject({ regenerar: true, conversacionId: 'c-otra0123456789ab' });
    expect(p.imagenes).toEqual([]);
    // Al volver a la primera, sus imágenes siguen siendo suyas.
    await m.chat.abrir(CONV);
    await m.chat.reintentar();
    expect((m.api['enviar']!.mock.calls[3]![0] as PeticionChat).imagenes).toHaveLength(1);
  });

  it('cambiar de modelo a uno sin visión quita las imágenes adjuntas', async () => {
    const m = montar();
    await m.chat.cargarEstado();
    m.chat.elegirSeleccion({ tipo: 'local', motor: 'ollama', modelo: 'llava:7b' });
    expect(m.chat.admiteImagenes).toBe(true);
    const f = new File(
      [new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3])],
      'a.png',
      {
        type: 'image/png',
      },
    );
    expect(await m.chat.adjuntar(f)).toBeNull();
    expect(m.chat.imagenes).toHaveLength(1);
    m.chat.elegirSeleccion({ tipo: 'local', motor: 'ollama', modelo: 'llama3.2' });
    expect(m.chat.imagenes).toEqual([]);
  });
});

describe('Chat: imágenes', () => {
  // G4: el tipo sale de la firma de los bytes; la imagen se decodifica (aquí, un mapa de 10×10).
  const FIRMA_PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  const png = (n = 8): File =>
    new File([new Uint8Array([...FIRMA_PNG, ...new Array<number>(n).fill(0)])], 'foto.png', {
      type: 'image/png',
    });
  beforeEach(() => {
    vi.stubGlobal('createImageBitmap', () =>
      Promise.resolve({ width: 10, height: 10, close: () => undefined }),
    );
  });

  it('sin visión, con tipo raro, demasiado grande o de más: no se adjunta y dice por qué', async () => {
    const m = montar();
    await m.chat.cargarEstado();
    expect(await m.chat.adjuntar(png())).toBe('sinVision');
    m.chat.elegirSeleccion({ tipo: 'local', motor: 'ollama', modelo: 'llava:7b' });
    expect(await m.chat.adjuntar(new File(['x'], 'a.gif', { type: 'image/gif' }))).toBe('tipo');
    const grande = png(1);
    Object.defineProperty(grande, 'size', { value: 11 * 1024 * 1024 });
    expect(await m.chat.adjuntar(grande)).toBe('tamano');
    for (let i = 0; i < 4; i++) expect(await m.chat.adjuntar(png())).toBeNull();
    expect(await m.chat.adjuntar(png())).toBe('maximo');
    expect(m.chat.imagenes).toHaveLength(4);
  });

  it('la imagen adjunta viaja en base64 con su tipo y se puede quitar; al enviar la caja queda libre', async () => {
    const m = montar();
    await m.chat.cargarEstado();
    m.chat.elegirSeleccion({ tipo: 'local', motor: 'ollama', modelo: 'llava:7b' });
    expect(await m.chat.adjuntar(png(5))).toBeNull();
    expect(await m.chat.adjuntar(png(5))).toBeNull();
    m.chat.quitarImagen(0);
    expect(m.chat.imagenes).toHaveLength(1);
    expect(m.chat.imagenes[0]!.vista.startsWith('data:image/png;base64,')).toBe(true);
    m.chat.borrador = 'qué ves';
    await m.chat.enviar();
    const p = m.api['enviar']!.mock.calls[0]![0] as PeticionChat;
    expect(p.imagenes).toEqual([{ tipo: 'image/png', base64: expect.any(String) }]);
    expect(JSON.stringify(p)).not.toContain('data:image');
    expect(m.chat.imagenes).toEqual([]);
  });
});

describe('Chat: selección y conversaciones', () => {
  it('la elección se recuerda aparte de la de Zen-Pas y lo que ya no existe vuelve a Automático', async () => {
    const m = montar();
    await m.chat.cargarEstado();
    m.chat.elegirSeleccion({ tipo: 'combo', id: 'mix' });
    expect([...m.almacen.keys()]).toEqual(['wolfcore.modeloIa.chat']);
    const otra = montar({ estado: { ...ESTADO, combos: [] } });
    otra.almacen.set('wolfcore.modeloIa.chat', JSON.stringify({ tipo: 'combo', id: 'mix' }));
    setActivePinia(createPinia());
    const nueva = useChat();
    await nueva.cargarEstado();
    expect(nueva.seleccion).toEqual({ tipo: 'auto' });
  });

  it('renombrar, borrar (confirmado), borrar todo y exportar pasan al núcleo', async () => {
    const m = montar();
    await m.chat.cargarEstado();
    await m.chat.abrir(CONV);
    expect(m.chat.actual?.id).toBe(CONV);
    await m.chat.renombrar(CONV, 'Nuevo');
    expect(m.api['renombrar']).toHaveBeenCalledWith(CONV, 'Nuevo');
    expect(await m.chat.exportar(CONV)).toBe(true);
    const et = m.api['exportar']!.mock.calls[0]![1] as Record<string, string>;
    expect(Object.keys(et).sort()).toEqual(['asistente', 'con', 'exportadoEl', 'usuario']);
    await m.chat.borrar(CONV);
    expect(m.api['borrar']).toHaveBeenCalledWith(CONV, true);
    expect(m.chat.actual).toBeNull();
    await m.chat.borrarTodo();
    expect(m.api['borrarTodo']).toHaveBeenCalledWith(true);
  });

  it('Zen-Pas deja la pregunta escrita en una conversación nueva, sin enviarla', async () => {
    const m = montar();
    await m.chat.cargarEstado();
    await m.chat.abrir(CONV);
    m.chat.prepararPregunta('¿Cuál es la capital de Francia?');
    expect(m.chat.actual).toBeNull();
    expect(m.chat.borrador).toBe('¿Cuál es la capital de Francia?');
    expect(m.api['enviar']).not.toHaveBeenCalled();
  });
});
