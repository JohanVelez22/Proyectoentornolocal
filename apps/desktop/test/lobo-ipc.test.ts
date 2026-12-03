import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { registrarIpc, type IpcMainLike, type NucleoIpc } from '../src/main/ipc';
import { manualEmbebido } from '../src/main/manualLobo';
import { RUTAS_IPC } from '../src/shared/api';

const CANALES = ['lobo.estado', 'lobo.preguntar', 'lobo.cancelar'];
const CLAVE = 'sk-clave-de-la-nube-CENTINELA-0123456789';
const ID = 'a1b2c3d4-e5f6-4789-8abc-0123456789ab';

interface Resultado {
  ok: boolean;
  valor?: unknown;
  error?: { codigo?: string };
}

function montar(
  preguntar: (
    p: unknown,
    clave: string | null,
    senal?: AbortSignal,
  ) => Promise<unknown> = async () => ({
    estado: 'ok',
    texto: 'Hola',
  }),
) {
  const canales = new Map<string, (e: unknown, ...a: unknown[]) => unknown>();
  const ipcMain: IpcMainLike = { handle: (c, fn) => void canales.set(c, fn) };
  const lobo = {
    estado: vi.fn(async () => ({ local: { disponible: true, modelo: 'm' }, proveedores: [] })),
    preguntar: vi.fn(preguntar),
  };
  const secretos = {
    leer: vi.fn(async (id: string) => (id === 'ia:nube' ? CLAVE : null)),
    estado: vi.fn(),
    hay: vi.fn(),
    guardar: vi.fn(),
    borrar: vi.fn(),
  };
  const crearLobo = vi.fn<(manual: unknown, version: string) => typeof lobo>(() => lobo);
  const nucleo = { crearLobo, eventos: { on: () => () => undefined } } as unknown as NucleoIpc;
  const baja = registrarIpc(
    nucleo,
    ipcMain,
    { isDestroyed: () => false, webContents: { send: vi.fn() } },
    {} as never,
    undefined,
    undefined,
    { secretos: secretos as never, versionApp: '9.9.9' },
  );
  const llamar = (canal: string, ...args: unknown[]) =>
    canales.get(`entorno:${canal}`)!({}, ...args) as Promise<Resultado>;
  return { lobo, secretos, crearLobo, llamar, baja };
}

const PET = { id: ID, pregunta: '¿Cómo creo una base?', proveedorId: null, idioma: 'es' };

describe('IPC de Lobo (F10)', () => {
  it('los canales están en la lista cerrada y en el preload', () => {
    const preload = readFileSync(path.join(__dirname, '..', 'src', 'preload', 'index.ts'), 'utf8');
    for (const c of CANALES) {
      expect(RUTAS_IPC).toContain(c);
      expect(preload).toContain(`'${c}'`);
    }
  });

  it('el manual va embebido y troceado, con los capítulos numerados', () => {
    const s = manualEmbebido();
    expect(s.length).toBeGreaterThan(40);
    expect(new Set(s.map((x) => x.id.split('#')[0])).size).toBeGreaterThanOrEqual(16);
    expect(s.some((x) => x.id.startsWith('05-bases-de-datos#'))).toBe(true);
    expect(s.every((x) => !x.id.startsWith('README') && !x.id.startsWith('notas'))).toBe(true);
  });

  it('estado: crea Lobo con el manual y la versión, y no toca el almacén de secretos', async () => {
    const { lobo, secretos, crearLobo, llamar } = montar();
    const r = await llamar('lobo.estado');
    expect(r.ok).toBe(true);
    expect(lobo.estado).toHaveBeenCalledTimes(1);
    expect(crearLobo.mock.calls[0]![1]).toBe('9.9.9');
    for (const f of Object.values(secretos)) expect(f).not.toHaveBeenCalled();
  });

  it('local: no lee ninguna clave y manda solo los campos validados', async () => {
    const { lobo, secretos, llamar } = montar();
    const r = await llamar('lobo.preguntar', PET);
    expect(r.ok).toBe(true);
    expect(lobo.preguntar.mock.calls[0]![0]).toEqual({
      pregunta: PET.pregunta,
      proveedorId: null,
      confirmadoNube: false,
      idioma: 'es',
    });
    expect(lobo.preguntar.mock.calls[0]![1]).toBeNull();
    for (const f of Object.values(secretos)) expect(f).not.toHaveBeenCalled();
  });

  it('nube: la clave sale del almacén y nunca de la interfaz ni del resultado', async () => {
    const { lobo, secretos, llamar } = montar();
    const r = await llamar('lobo.preguntar', {
      ...PET,
      proveedorId: 'nube',
      confirmadoNube: true,
    });
    expect(r.ok).toBe(true);
    expect(secretos.leer).toHaveBeenCalledWith('ia:nube');
    expect(lobo.preguntar.mock.calls[0]![1]).toBe(CLAVE);
    expect(JSON.stringify(r)).not.toContain(CLAVE);
  });

  it('nube: un resultado que llevara la clave no sale del proceso', async () => {
    const { llamar } = montar(async (_p, clave) => ({
      estado: 'ok',
      texto: `La clave es ${clave}`,
    }));
    const r = await llamar('lobo.preguntar', { ...PET, proveedorId: 'nube', confirmadoNube: true });
    expect(r.ok).toBe(false);
    expect(JSON.stringify(r)).not.toContain(CLAVE);
  });

  it('rechaza argumentos con forma rara antes de llamar al núcleo', async () => {
    const { lobo, llamar } = montar();
    const malos: unknown[] = [
      null,
      'texto',
      { ...PET, extra: 1 },
      { ...PET, id: '../x' },
      { ...PET, id: undefined },
      { ...PET, pregunta: 5 },
      { ...PET, pregunta: 'a'.repeat(5000) },
      { ...PET, proveedorId: '../x' },
      { ...PET, proveedorId: 7 },
      { ...PET, confirmadoNube: 'si' },
      { ...PET, idioma: 'ESP' },
      { ...PET, idioma: undefined },
    ];
    for (const m of malos)
      expect((await llamar('lobo.preguntar', m)).ok, JSON.stringify(m)).toBe(false);
    expect(lobo.preguntar).not.toHaveBeenCalled();
  });

  it('cancelar aborta la señal de esa petición y nada más', async () => {
    let senal: AbortSignal | undefined;
    let liberar: (() => void) | undefined;
    const { llamar } = montar(
      (_p, _k, s) =>
        new Promise((resolver, rechazar) => {
          senal = s;
          liberar = () => resolver({ estado: 'ok', texto: 'x' });
          s?.addEventListener('abort', () => rechazar(new Error('cancelado')), { once: true });
        }),
    );
    const p = llamar('lobo.preguntar', PET);
    await vi.waitFor(() => expect(senal).toBeDefined());
    expect((await llamar('lobo.cancelar', 'b1b2c3d4-e5f6-4789-8abc-0123456789ab')).ok).toBe(true);
    expect(senal!.aborted).toBe(false);
    expect((await llamar('lobo.cancelar', ID)).ok).toBe(true);
    expect(senal!.aborted).toBe(true);
    expect((await p).ok).toBe(false);
    liberar?.();
    expect((await llamar('lobo.cancelar', 'no es un id')).ok).toBe(false);
  });

  it('dos preguntas con el mismo id a la vez: la segunda se rechaza', async () => {
    let liberar: (() => void) | undefined;
    const { llamar } = montar(
      () =>
        new Promise((resolver) => {
          liberar = () => resolver({ estado: 'ok', texto: 'x' });
        }),
    );
    const p = llamar('lobo.preguntar', PET);
    await vi.waitFor(() => expect(liberar).toBeDefined());
    expect((await llamar('lobo.preguntar', PET)).ok).toBe(false);
    liberar!();
    expect((await p).ok).toBe(true);
  });

  it('como mucho dos preguntas a la vez: la tercera se rechaza con un error del catálogo', async () => {
    const sueltas: (() => void)[] = [];
    const { llamar, lobo } = montar(
      () =>
        new Promise((resolver) => {
          sueltas.push(() => resolver({ estado: 'ok', texto: 'x' }));
        }),
    );
    const id = (n: number): string => `a1b2c3d4-e5f6-4789-8abc-01234567890${n}`;
    const p1 = llamar('lobo.preguntar', { ...PET, id: id(1) });
    const p2 = llamar('lobo.preguntar', { ...PET, id: id(2) });
    await vi.waitFor(() => expect(sueltas).toHaveLength(2));
    const r3 = await llamar('lobo.preguntar', { ...PET, id: id(3) });
    expect(r3.ok).toBe(false);
    expect(r3.error?.codigo).toBe('lobo.demasiadas');
    expect(lobo.preguntar).toHaveBeenCalledTimes(2);
    for (const s of sueltas) s();
    expect((await p1).ok && (await p2).ok).toBe(true);
    // Liberado el cupo, vuelve a admitir.
    const p4 = llamar('lobo.preguntar', { ...PET, id: id(4) });
    await vi.waitFor(() => expect(sueltas).toHaveLength(3));
    sueltas[2]!();
    expect((await p4).ok).toBe(true);
  });

  it('al cerrar la ventana se cancelan las preguntas en curso', async () => {
    let senal: AbortSignal | undefined;
    const { llamar, baja } = montar(
      (_p, _k, s) =>
        new Promise(() => {
          senal = s;
        }),
    );
    void llamar('lobo.preguntar', PET);
    await vi.waitFor(() => expect(senal).toBeDefined());
    baja();
    expect(senal!.aborted).toBe(true);
  });
});

describe('IPC de Lobo: documentos adjuntos (P3b)', () => {
  const DOC = 'd-0123456789abcdef01234567';
  it('el texto sale del almacén en memoria del Chat, nunca de la ventana', async () => {
    const canales = new Map<string, (e: unknown, ...a: unknown[]) => unknown>();
    const lobo = {
      estado: vi.fn(),
      preguntar: vi.fn<(p: unknown) => Promise<unknown>>(async () => ({ estado: 'ok' })),
    };
    const guardado = { id: DOC, nombre: 'a.md', texto: 'contenido' };
    const tomar = vi.fn(() => [guardado]);
    const nucleo = {
      crearLobo: () => lobo,
      crearChat: () => ({ documentos: { tomar } }),
      eventos: { on: () => () => undefined },
    } as unknown as NucleoIpc;
    registrarIpc(
      nucleo,
      { handle: (c, fn) => void canales.set(c, fn) },
      { isDestroyed: () => false, webContents: { send: vi.fn() } },
      {} as never,
      undefined,
      undefined,
      { secretos: {} as never },
    );
    const llamar = (...a: unknown[]) =>
      canales.get('entorno:lobo.preguntar')!({}, ...a) as Promise<Resultado>;
    const r = await llamar({ ...PET, documentos: [DOC], confirmadoDocumentos: true });
    expect(r.ok).toBe(true);
    expect(tomar).toHaveBeenCalledWith([DOC]);
    expect(lobo.preguntar.mock.calls[0]![0]).toMatchObject({
      documentos: [guardado],
      confirmadoDocumentos: true,
    });
    // Texto en lugar de ids, o ids raros: no pasa.
    for (const documentos of [[{ texto: 'inyectado' }], ['d-1'], 'x']) {
      expect((await llamar({ ...PET, id: crypto.randomUUID(), documentos })).ok).toBe(false);
    }
  });
});
