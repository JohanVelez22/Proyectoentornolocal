import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { registrarIpc, type IpcMainLike, type NucleoIpc } from '../src/main/ipc';
import { RUTAS_IPC, EVENTOS_IPC } from '../src/shared/api';

const CANALES = [
  'chat.estado',
  'chat.revisar',
  'chat.conversaciones',
  'chat.obtener',
  'chat.renombrar',
  'chat.borrar',
  'chat.borrarTodo',
  'chat.enviar',
  'chat.cancelar',
  'chat.aceptarNube',
  'chat.revocarNube',
  'chat.exportar',
  'chat.guardarCodigo',
  'chat.extraerDocumento',
  'chat.olvidarDocumento',
];
const CLAVE = 'sk-clave-de-la-nube-CENTINELA-0123456789';
const ID = 'a1b2c3d4-e5f6-4789-8abc-0123456789ab';
const CONV = 'c-0123456789abcdef';
const DOC = 'd-0123456789abcdef01234567';

interface Resultado {
  ok: boolean;
  valor?: unknown;
  error?: { codigo?: string };
}
type Enviar = (
  p: unknown,
  o: {
    senal?: AbortSignal;
    clave(id: string): Promise<string | null>;
    alEvento(e: unknown): void;
  },
) => Promise<unknown>;

let carpeta = '';
beforeEach(() => {
  carpeta = mkdtempSync(path.join(os.tmpdir(), 'chat-ipc-'));
});
afterEach(() => rmSync(carpeta, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

function montar(
  enviar: Enviar = async () => ({ conversacion: { id: CONV, mensajes: [] }, cancelada: false }),
  rutaGuardar: string | null = null,
) {
  const canales = new Map<string, (e: unknown, ...a: unknown[]) => unknown>();
  const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn) };
  const chat = {
    estado: vi.fn(async () => ({ locales: [], proveedores: [], combos: [] })),
    revisar: vi.fn(() => []),
    conversaciones: vi.fn(async () => []),
    obtener: vi.fn(async () => ({ id: CONV, mensajes: [] })),
    renombrar: vi.fn(async () => ({ id: CONV })),
    borrar: vi.fn(async () => undefined),
    borrarTodo: vi.fn(async () => undefined),
    enviar: vi.fn(enviar),
    aceptarNube: vi.fn(async () => undefined),
    revocarNube: vi.fn(async () => undefined),
    extraerDocumento: vi.fn(async (nombre: string) => ({ id: DOC, nombre })),
    olvidarDocumento: vi.fn(),
    exportarMarkdown: vi.fn(async () => ({
      nombre: 'Mi-chat-2026-11-30.md',
      contenido: '# Mi chat\n',
    })),
  };
  const secretos = {
    leer: vi.fn(async (id: string) => (id === 'ia:nube' ? CLAVE : null)),
    estado: vi.fn(),
    hay: vi.fn(),
    guardar: vi.fn(),
    borrar: vi.fn(),
  };
  const emitidos: unknown[] = [];
  const crearChat = vi.fn(() => chat);
  const crearLobo = vi.fn();
  const nucleo = {
    crearChat,
    crearLobo,
    eventos: {
      on: () => () => undefined,
      emit: (nombre: string, dato: unknown) => void emitidos.push([nombre, dato]),
    },
  } as unknown as NucleoIpc;
  const guardarArchivo = vi.fn(async () => rutaGuardar);
  const baja = registrarIpc(
    nucleo,
    ipcMain,
    { isDestroyed: () => false, webContents: { send: vi.fn() } },
    { guardarArchivo } as never,
    undefined,
    undefined,
    { secretos: secretos as never },
  );
  const llamar = (canal: string, ...args: unknown[]) =>
    canales.get(`entorno:${canal}`)!({}, ...args) as Promise<Resultado>;
  return { chat, secretos, crearChat, crearLobo, emitidos, guardarArchivo, llamar, baja };
}

const PET = {
  id: ID,
  conversacionId: null,
  texto: '¿Qué es un closure?',
  imagenes: [],
  seleccion: { tipo: 'local', motor: 'ollama', modelo: 'llama3.2' },
  idioma: 'es',
};

describe('IPC del Chat (G3c)', () => {
  it('los canales y el evento están en la lista cerrada y en el preload', () => {
    const preload = readFileSync(path.join(__dirname, '..', 'src', 'preload', 'index.ts'), 'utf8');
    for (const c of CANALES) {
      expect(RUTAS_IPC).toContain(c);
      expect(preload).toContain(`'${c}'`);
    }
    expect(EVENTOS_IPC).toContain('chat:flujo');
  });

  it('el Chat se crea sin manual ni versión del programa y Zen-Pas no se toca', async () => {
    const { crearChat, crearLobo, llamar } = montar();
    await llamar('chat.estado');
    expect(crearChat).toHaveBeenCalledTimes(1);
    expect(crearChat.mock.calls[0]).toEqual([]);
    expect(crearLobo).not.toHaveBeenCalled();
  });

  it('local: no lee ninguna clave y manda al núcleo solo los campos validados', async () => {
    const { chat, secretos, llamar } = montar();
    const r = await llamar('chat.enviar', {
      ...PET,
      secretos: 'quitar',
      regenerar: false,
    });
    expect(r.ok).toBe(true);
    expect(chat.enviar.mock.calls[0]![0]).toEqual({
      id: ID,
      conversacionId: null,
      texto: PET.texto,
      imagenes: [],
      seleccion: PET.seleccion,
      idioma: 'es',
      secretos: 'quitar',
    });
    for (const f of Object.values(secretos)) expect(f).not.toHaveBeenCalled();
  });

  it('un modelo local sintético nunca consulta el almacén de secretos', async () => {
    const { secretos, llamar } = montar(async (_p, o) => {
      await o.clave('ollama-local');
      await o.clave('lmstudio-local');
      return { cancelada: false };
    });
    expect((await llamar('chat.enviar', PET)).ok).toBe(true);
    expect(secretos.leer).not.toHaveBeenCalled();
  });

  it('nube: la clave sale del almacén y nunca de la ventana ni del resultado', async () => {
    const { chat, secretos, llamar } = montar(async (_p, o) => {
      expect(await o.clave('nube')).toBe(CLAVE);
      return { conversacion: { id: CONV }, cancelada: false };
    });
    const r = await llamar('chat.enviar', { ...PET, seleccion: { tipo: 'proveedor', id: 'nube' } });
    expect(r.ok).toBe(true);
    expect(secretos.leer).toHaveBeenCalledWith('ia:nube');
    expect(JSON.stringify(chat.enviar.mock.calls[0]![0])).not.toContain(CLAVE);
    expect(JSON.stringify(r)).not.toContain(CLAVE);
  });

  it('un resultado que llevara la clave no sale del proceso', async () => {
    const { llamar } = montar(async (_p, o) => {
      const k = await o.clave('nube');
      return { conversacion: { texto: `la clave es ${k}` }, cancelada: false };
    });
    const r = await llamar('chat.enviar', { ...PET, seleccion: { tipo: 'proveedor', id: 'nube' } });
    expect(r.ok).toBe(false);
    expect(JSON.stringify(r)).not.toContain(CLAVE);
  });

  it('un error del núcleo que repitiera la clave sale sin ella', async () => {
    const { llamar } = montar(async (_p, o) => {
      const k = await o.clave('nube');
      throw new Error(`falló con ${k}`);
    });
    const r = await llamar('chat.enviar', { ...PET, seleccion: { tipo: 'proveedor', id: 'nube' } });
    expect(r.ok).toBe(false);
    expect(JSON.stringify(r)).not.toContain(CLAVE);
  });

  it('los eventos del flujo salen por `chat:flujo` y sin la clave', async () => {
    const { emitidos, llamar } = montar(async (_p, o) => {
      const k = await o.clave('nube');
      o.alEvento({ tipo: 'inicio', peticion: ID, conversacionId: CONV });
      o.alEvento({ tipo: 'trozo', peticion: ID, texto: `hola ${k}` });
      return { cancelada: false };
    });
    await llamar('chat.enviar', { ...PET, seleccion: { tipo: 'proveedor', id: 'nube' } });
    expect(emitidos).toHaveLength(2);
    expect(emitidos[0]).toEqual([
      'chat:flujo',
      { tipo: 'inicio', peticion: ID, conversacionId: CONV },
    ]);
    expect(JSON.stringify(emitidos)).not.toContain(CLAVE);
  });

  it('rechaza argumentos con forma rara antes de llamar al núcleo', async () => {
    const { chat, llamar } = montar();
    const png = { tipo: 'image/png', base64: 'QUJD' };
    const malos: unknown[] = [
      null,
      'texto',
      { ...PET, extra: 1 },
      { ...PET, id: '../x' },
      { ...PET, id: undefined },
      { ...PET, conversacionId: '../../x' },
      { ...PET, conversacionId: undefined },
      { ...PET, texto: 5 },
      { ...PET, texto: 'a'.repeat(30_000) },
      { ...PET, texto: 'con \u0000 nul' },
      { ...PET, imagenes: 'x' },
      { ...PET, imagenes: [png, png, png, png, png] },
      { ...PET, imagenes: [{ ...png, tipo: 'image/gif' }] },
      { ...PET, imagenes: [{ ...png, extra: 1 }] },
      { ...PET, imagenes: [{ tipo: 'image/png', base64: 'A'.repeat(8_000_000) }] },
      { ...PET, seleccion: undefined },
      { ...PET, seleccion: { tipo: 'otra' } },
      { ...PET, seleccion: { tipo: 'proveedor', id: '../x' } },
      { ...PET, seleccion: { tipo: 'combo', id: 7 } },
      { ...PET, seleccion: { tipo: 'local', motor: 'ollama', modelo: '../../x' } },
      { ...PET, seleccion: { tipo: 'local', motor: 'otro', modelo: 'a' } },
      { ...PET, seleccion: { tipo: 'auto', modelo: 'a' } },
      { ...PET, idioma: 'ESP' },
      { ...PET, secretos: 'si' },
      { ...PET, regenerar: 'si' },
    ];
    for (const m of malos) {
      expect((await llamar('chat.enviar', m)).ok, JSON.stringify(m)?.slice(0, 80)).toBe(false);
    }
    expect(chat.enviar).not.toHaveBeenCalled();
  });

  it('acepta las cuatro formas de selección y las imágenes de la lista', async () => {
    const { chat, llamar } = montar();
    const sels = [
      { tipo: 'auto' },
      { tipo: 'local', motor: 'lmstudio', modelo: 'qwen2-vl-7b' },
      { tipo: 'proveedor', id: 'nube' },
      { tipo: 'combo', id: 'mi-combo' },
    ];
    for (const [i, s] of sels.entries()) {
      const r = await llamar('chat.enviar', {
        ...PET,
        id: `a1b2c3d4-e5f6-4789-8abc-01234567890${i}`,
        seleccion: s,
        imagenes: [{ tipo: 'image/webp', base64: 'QUJD' }],
        conversacionId: CONV,
        regenerar: true,
      });
      expect(r.ok, JSON.stringify(s)).toBe(true);
    }
    expect(chat.enviar).toHaveBeenCalledTimes(4);
  });

  it('cancelar aborta la señal de esa petición y nada más', async () => {
    let senal: AbortSignal | undefined;
    const { llamar } = montar(
      (_p, o) =>
        new Promise((_res, rechazar) => {
          senal = o.senal;
          o.senal?.addEventListener('abort', () => rechazar(new Error('cancelado')), {
            once: true,
          });
        }),
    );
    const p = llamar('chat.enviar', PET);
    await vi.waitFor(() => expect(senal).toBeDefined());
    expect((await llamar('chat.cancelar', 'b1b2c3d4-e5f6-4789-8abc-0123456789ab')).ok).toBe(true);
    expect(senal!.aborted).toBe(false);
    expect((await llamar('chat.cancelar', ID)).ok).toBe(true);
    expect(senal!.aborted).toBe(true);
    expect((await p).ok).toBe(false);
    expect((await llamar('chat.cancelar', 'no es un id')).ok).toBe(false);
  });

  it('el mismo id a la vez se rechaza y como mucho tres respuestas en curso', async () => {
    const sueltas: (() => void)[] = [];
    const { llamar, chat } = montar(
      () =>
        new Promise((resolver) => {
          sueltas.push(() => resolver({ cancelada: false }));
        }),
    );
    const id = (n: number): string => `a1b2c3d4-e5f6-4789-8abc-01234567890${n}`;
    const p1 = llamar('chat.enviar', { ...PET, id: id(1) });
    await vi.waitFor(() => expect(sueltas).toHaveLength(1));
    expect((await llamar('chat.enviar', { ...PET, id: id(1) })).ok).toBe(false);
    const p2 = llamar('chat.enviar', { ...PET, id: id(2) });
    const p3 = llamar('chat.enviar', { ...PET, id: id(3) });
    await vi.waitFor(() => expect(sueltas).toHaveLength(3));
    const r4 = await llamar('chat.enviar', { ...PET, id: id(4) });
    expect(r4.error?.codigo).toBe('chat.demasiadas');
    expect(chat.enviar).toHaveBeenCalledTimes(3);
    for (const s of sueltas) s();
    expect((await p1).ok && (await p2).ok && (await p3).ok).toBe(true);
  });

  it('al cerrar la ventana se detienen las respuestas en curso', async () => {
    let senal: AbortSignal | undefined;
    const { llamar, baja } = montar(
      (_p, o) =>
        new Promise(() => {
          senal = o.senal;
        }),
    );
    void llamar('chat.enviar', PET);
    await vi.waitFor(() => expect(senal).toBeDefined());
    baja();
    expect(senal!.aborted).toBe(true);
  });

  it('borrar, borrar todo y aceptar la nube exigen la confirmación', async () => {
    const { chat, llamar } = montar();
    for (const [canal, args] of [
      ['chat.borrar', [CONV]],
      ['chat.borrarTodo', []],
      ['chat.aceptarNube', [['nube']]],
    ] as const) {
      const sin = await llamar(canal, ...args);
      expect(sin.ok, canal).toBe(false);
      expect(sin.error?.codigo, canal).toBe('chat.sin_confirmar');
      expect((await llamar(canal, ...args, 'si')).ok, canal).toBe(false);
      expect((await llamar(canal, ...args, true)).ok, canal).toBe(true);
    }
    expect(chat.borrar).toHaveBeenCalledTimes(1);
    expect(chat.borrarTodo).toHaveBeenCalledTimes(1);
    expect(chat.aceptarNube).toHaveBeenCalledWith(['nube'], true);
  });

  it('valida los ids de conversación, de proveedor y los textos', async () => {
    const { chat, llamar } = montar();
    expect((await llamar('chat.obtener', '../../x')).ok).toBe(false);
    expect((await llamar('chat.renombrar', CONV, 5)).ok).toBe(false);
    expect((await llamar('chat.renombrar', CONV, 'a'.repeat(500))).ok).toBe(false);
    expect((await llamar('chat.revocarNube', '../x')).ok).toBe(false);
    expect((await llamar('chat.aceptarNube', [], true)).ok).toBe(false);
    expect((await llamar('chat.aceptarNube', [7], true)).ok).toBe(false);
    expect((await llamar('chat.revisar', 5)).ok).toBe(false);
    expect(chat.obtener).not.toHaveBeenCalled();
    expect(chat.renombrar).not.toHaveBeenCalled();
    expect((await llamar('chat.renombrar', CONV, 'Nuevo título')).ok).toBe(true);
    expect((await llamar('chat.revisar', 'texto')).ok).toBe(true);
  });

  it('exportar: «Guardar como» lo abre el proceso principal y escribe un .md sin pisar nada raro', async () => {
    const destino = path.join(carpeta, 'mi-chat');
    const { chat, guardarArchivo, llamar } = montar(undefined, destino);
    const et = { usuario: 'Usted', asistente: 'Modelo', exportadoEl: 'Exportado el', con: 'con' };
    const r = await llamar('chat.exportar', CONV, et);
    expect(r.ok).toBe(true);
    // Vuelve la ruta que quedó escrita (con el .md añadido) solo para «Abrir carpeta».
    expect(r.valor).toEqual({ guardado: true, ruta: `${destino}.md` });
    expect(guardarArchivo).toHaveBeenCalledWith('Mi-chat-2026-11-30.md', ['md']);
    expect(readFileSync(`${destino}.md`, 'utf8')).toBe('# Mi chat\n');
    const llamada = chat.exportarMarkdown.mock.calls[0] as unknown as [
      string,
      Record<string, string>,
    ];
    expect(llamada[1]).toMatchObject(et);
    expect(llamada[1]['fecha']).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('exportar: si se cancela el diálogo no se escribe nada; las etiquetas se validan', async () => {
    const { chat, llamar } = montar(undefined, null);
    const et = { usuario: 'U', asistente: 'A', exportadoEl: 'E', con: 'c' };
    expect((await llamar('chat.exportar', CONV, et)).valor).toEqual({ guardado: false });
    expect((await llamar('chat.exportar', CONV, { ...et, extra: 'x' })).ok).toBe(false);
    expect((await llamar('chat.exportar', CONV, { ...et, usuario: '' })).ok).toBe(false);
    expect((await llamar('chat.exportar', CONV, { ...et, con: 'a'.repeat(100) })).ok).toBe(false);
    expect((await llamar('chat.exportar', CONV, { ...et, con: 'a\nb' })).ok).toBe(false);
    expect((await llamar('chat.exportar', '../x', et)).ok).toBe(false);
    expect(chat.exportarMarkdown).toHaveBeenCalledTimes(1);
  });
});

describe('IPC del Chat: guardar un bloque de código (Q11)', () => {
  it('sugiere el nombre por el lenguaje, abre «Guardar como» en el proceso principal y escribe el código', async () => {
    const destino = path.join(carpeta, 'script.ts');
    const { guardarArchivo, llamar } = montar(undefined, destino);
    const r = await llamar('chat.guardarCodigo', 'const a = 1;\n', 'typescript');
    expect(r).toEqual({ ok: true, valor: { guardado: true, ruta: destino } });
    expect(guardarArchivo).toHaveBeenCalledWith('codigo.ts', ['ts']);
    expect(readFileSync(destino, 'utf8')).toBe('const a = 1;\n');
  });

  it('un lenguaje desconocido o vacío se guarda como .txt; Dockerfile sin extensión', async () => {
    const { guardarArchivo, llamar } = montar(undefined, null);
    expect((await llamar('chat.guardarCodigo', 'x', '')).valor).toEqual({ guardado: false });
    expect((await llamar('chat.guardarCodigo', 'x', 'cobol2000')).ok).toBe(true);
    expect((await llamar('chat.guardarCodigo', 'FROM node', 'dockerfile')).ok).toBe(true);
    expect(guardarArchivo.mock.calls).toEqual([
      ['codigo.txt', ['txt']],
      ['codigo.txt', ['txt']],
      ['Dockerfile', []],
    ]);
  });

  it('rechaza código vacío, enorme o que no es texto y lenguajes con rutas o comandos, sin abrir el diálogo', async () => {
    const { guardarArchivo, llamar } = montar(undefined, path.join(carpeta, 'x.txt'));
    for (const [codigo, lenguaje] of [
      ['', 'js'],
      ['a'.repeat(1_000_001), 'js'],
      [42, 'js'],
      [{ toString: () => 'x' }, 'js'],
      ['x', '../../etc'],
      ['x', 'js; rm -rf /'],
      ['x', 'a'.repeat(33)],
      ['x', 7],
    ] as [unknown, unknown][]) {
      const r = await llamar('chat.guardarCodigo', codigo, lenguaje);
      expect(r.ok).toBe(false);
      expect(r.error?.codigo).toBe('chat.argumento_invalido');
    }
    expect(guardarArchivo).not.toHaveBeenCalled();
  });
});

describe('IPC del Chat: documentos adjuntos (P3b)', () => {
  it('extraer: nombre y bytes validados ANTES de llegar al núcleo (tamaño incluido)', async () => {
    const { chat, llamar } = montar();
    const ok = await llamar('chat.extraerDocumento', 'informe.pdf', new Uint8Array([1, 2, 3]));
    expect(ok.ok).toBe(true);
    expect(chat.extraerDocumento).toHaveBeenCalledTimes(1);
    for (const [nombre, datos] of [
      ['a.pdf', 'no son bytes'],
      ['a.pdf', [1, 2, 3]],
      ['', new Uint8Array(1)],
      ['x'.repeat(1001), new Uint8Array(1)],
      ['a\u0000.pdf', new Uint8Array(1)],
      ['enorme.pdf', new Uint8Array(20 * 1024 * 1024 + 1)],
    ] as const) {
      const r = await llamar('chat.extraerDocumento', nombre, datos);
      expect(r.ok).toBe(false);
      expect(r.error?.codigo).toBe('chat.argumento_invalido');
    }
    expect(chat.extraerDocumento).toHaveBeenCalledTimes(1);
  });

  it('enviar y revisar: solo ids de documento bien formados, sin repetir y pocos', async () => {
    const { chat, llamar } = montar();
    const r = await llamar('chat.enviar', { ...PET, documentos: [DOC], documentosNubeOk: true });
    expect(r.ok).toBe(true);
    expect(chat.enviar.mock.calls[0]![0]).toMatchObject({
      documentos: [DOC],
      documentosNubeOk: true,
    });
    for (const documentos of [
      ['../../etc/passwd'],
      [DOC, DOC],
      Array.from({ length: 6 }, (_, i) => `d-${String(i).padStart(24, '0')}`),
      'd-0123',
    ]) {
      expect(
        (await llamar('chat.enviar', { ...PET, id: crypto.randomUUID(), documentos })).ok,
      ).toBe(false);
      expect((await llamar('chat.revisar', 'hola', documentos)).ok).toBe(false);
    }
    expect((await llamar('chat.enviar', { ...PET, documentosNubeOk: 'si' })).ok).toBe(false);
    await llamar('chat.revisar', 'hola', [DOC]);
    expect(chat.revisar).toHaveBeenLastCalledWith('hola', [DOC]);
  });

  it('«Pensar más» llega al núcleo solo como booleano', async () => {
    const { chat, llamar } = montar();
    expect((await llamar('chat.enviar', { ...PET, pensar: true })).ok).toBe(true);
    expect(chat.enviar.mock.calls[0]![0]).toMatchObject({ pensar: true });
    expect((await llamar('chat.enviar', { ...PET, pensar: false })).ok).toBe(true);
    expect(chat.enviar.mock.calls[1]![0]).not.toHaveProperty('pensar');
    expect((await llamar('chat.enviar', { ...PET, pensar: 'si' })).ok).toBe(false);
  });
});
