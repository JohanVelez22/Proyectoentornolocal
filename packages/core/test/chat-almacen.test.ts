import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  AlmacenChat,
  MAX_BYTES_CHAT,
  MAX_CONVERSACIONES,
  MAX_MENSAJES_CONVERSACION,
  tituloAutomatico,
} from '../src/chat/almacen';
import { esErrorWolf } from '../src/errores';

let carpeta = '';
let archivo = '';
beforeEach(() => {
  carpeta = mkdtempSync(path.join(os.tmpdir(), 'chat-almacen-'));
  archivo = path.join(carpeta, 'etc', 'chat.json');
});
afterEach(() => rmSync(carpeta, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

let reloj = 1_700_000_000_000;
const nuevo = (extra: Partial<ConstructorParameters<typeof AlmacenChat>[0]> = {}): AlmacenChat =>
  new AlmacenChat({ archivo, ahora: () => (reloj += 1000), ...extra });

const KEY = 'sk-proj-AbCdEfGh1234567890ZyXwVuTs';

async function codigo(p: Promise<unknown>): Promise<string> {
  try {
    await p;
  } catch (e) {
    if (esErrorWolf(e)) return e.codigo;
    throw e;
  }
  return 'sin error';
}

describe('almacén del historial del Chat', () => {
  it('crea una conversación, la guarda en disco y otra instancia la lee igual', async () => {
    const a = nuevo();
    const c = await a.crear();
    await a.agregarMensaje(c.id, { rol: 'usuario', texto: 'Hola' });
    await a.agregarMensaje(c.id, { rol: 'asistente', texto: '¡Hola!', modelo: 'llama3.2' });
    const b = nuevo();
    const leida = await b.obtener(c.id);
    expect(leida.mensajes.map((m) => [m.rol, m.texto])).toEqual([
      ['usuario', 'Hola'],
      ['asistente', '¡Hola!'],
    ]);
    expect((await b.listar())[0]).toMatchObject({ id: c.id, mensajes: 2 });
  });

  it('nunca escribe una clave ni en un mensaje ni en un título', async () => {
    const a = nuevo();
    const c = await a.crear();
    await a.agregarMensaje(c.id, { rol: 'usuario', texto: `mi clave es ${KEY} ok` });
    await a.agregarMensaje(c.id, { rol: 'asistente', texto: `usa ${KEY}` });
    await a.renombrar(c.id, `clave ${KEY}`);
    const crudo = readFileSync(archivo, 'utf8');
    expect(crudo).not.toContain(KEY);
    expect(crudo).toContain('[secreto quitado]');
  });

  it('escribe de forma atómica: sin temporales y siempre un JSON válido', async () => {
    const a = nuevo();
    const c = await a.crear();
    await Promise.all(
      Array.from({ length: 25 }, (_, i) =>
        a.agregarMensaje(c.id, { rol: i % 2 ? 'asistente' : 'usuario', texto: `m${i}` }),
      ),
    );
    expect(readdirSync(path.dirname(archivo))).toEqual(['chat.json']);
    const datos = JSON.parse(readFileSync(archivo, 'utf8')) as {
      conversaciones: { mensajes: { texto: string }[] }[];
    };
    expect(datos.conversaciones[0]!.mensajes.map((m) => m.texto)).toEqual(
      Array.from({ length: 25 }, (_, i) => `m${i}`),
    );
  });

  it('el título automático sale de la primera línea, sin Markdown y recortado', () => {
    expect(tituloAutomatico('# ¿Cómo funciona **Docker**?\nsegunda línea')).toBe(
      '¿Cómo funciona Docker?',
    );
    expect(tituloAutomatico('x'.repeat(200))).toHaveLength(60);
    expect(tituloAutomatico('x'.repeat(200)).endsWith('…')).toBe(true);
    expect(tituloAutomatico('```js\nconsole.log(1)\n```')).toBe('js');
    expect(tituloAutomatico('   \n  ')).toBe('');
  });

  it('la primera pregunta pone el título una sola vez y renombrar lo fija', async () => {
    const a = nuevo();
    const c = await a.crear();
    await a.agregarMensaje(c.id, { rol: 'usuario', texto: 'Explícame los closures' });
    await a.agregarMensaje(c.id, { rol: 'usuario', texto: 'otra cosa' });
    expect((await a.obtener(c.id)).titulo).toBe('Explícame los closures');
    await a.renombrar(c.id, '  Mi título  ');
    await a.agregarMensaje(c.id, { rol: 'usuario', texto: 'tercera' });
    expect((await a.obtener(c.id)).titulo).toBe('Mi título');
    expect(await codigo(a.renombrar(c.id, '   '))).toBe('chat.argumento_invalido');
    expect((await a.renombrar(c.id, 'z'.repeat(300))).titulo).toHaveLength(80);
  });

  it('borra una conversación y «borrar todo» deja el historial vacío', async () => {
    const a = nuevo();
    const c1 = await a.crear();
    const c2 = await a.crear();
    await a.borrar(c1.id);
    expect((await a.listar()).map((x) => x.id)).toEqual([c2.id]);
    expect(await codigo(a.obtener(c1.id))).toBe('chat.no_existe');
    await a.borrarTodo();
    expect(await a.listar()).toEqual([]);
    expect(await nuevo().listar()).toEqual([]);
  });

  it('quita el último mensaje del asistente para reintentar', async () => {
    const a = nuevo();
    const c = await a.crear();
    await a.agregarMensaje(c.id, { rol: 'usuario', texto: 'p' });
    await a.agregarMensaje(c.id, { rol: 'asistente', texto: 'r' });
    expect((await a.quitarUltimoDelAsistente(c.id)).mensajes.map((m) => m.rol)).toEqual([
      'usuario',
    ]);
    // Si el último es del usuario no quita nada.
    expect((await a.quitarUltimoDelAsistente(c.id)).mensajes).toHaveLength(1);
  });

  it('con demasiadas conversaciones descarta las más antiguas, nunca la recién usada', async () => {
    const a = nuevo();
    const ids: string[] = [];
    for (let i = 0; i < MAX_CONVERSACIONES + 5; i++) ids.push((await a.crear()).id);
    const lista = await a.listar();
    expect(lista).toHaveLength(MAX_CONVERSACIONES);
    expect(lista.map((x) => x.id)).not.toContain(ids[0]);
    expect(lista.map((x) => x.id)).toContain(ids[ids.length - 1]);
  });

  it('con demasiados mensajes en una conversación descarta los más antiguos', async () => {
    const a = nuevo();
    const c = await a.crear();
    for (let i = 0; i < MAX_MENSAJES_CONVERSACION + 3; i++) {
      await a.agregarMensaje(c.id, { rol: i % 2 ? 'asistente' : 'usuario', texto: `m${i}` });
    }
    const m = (await a.obtener(c.id)).mensajes;
    expect(m).toHaveLength(MAX_MENSAJES_CONVERSACION);
    expect(m[m.length - 1]!.texto).toBe(`m${MAX_MENSAJES_CONVERSACION + 2}`);
  });

  it('con el archivo por encima del tope poda conversaciones antiguas', async () => {
    const a = nuevo();
    const grande = 'palabra '.repeat(8_000); // ~64 kB por mensaje
    for (let i = 0; i < 6; i++) {
      const c = await a.crear();
      for (let j = 0; j < 2; j++) {
        await a.agregarMensaje(c.id, { rol: j ? 'asistente' : 'usuario', texto: grande });
      }
    }
    expect(MAX_BYTES_CHAT).toBeGreaterThan(0);
    const chico = nuevo({ maxBytes: 300_000 });
    const c = await chico.crear();
    await chico.agregarMensaje(c.id, { rol: 'usuario', texto: grande });
    expect(readFileSync(archivo).byteLength).toBeLessThanOrEqual(300_000);
    expect((await chico.listar()).map((x) => x.id)).toContain(c.id);
  });

  it('un texto enorme se recorta al tope por mensaje', async () => {
    const a = nuevo();
    const c = await a.crear();
    const r = await a.agregarMensaje(c.id, { rol: 'usuario', texto: 'a'.repeat(500_000) });
    expect(r.mensajes[0]!.texto.length).toBeLessThanOrEqual(100_000);
  });

  it('un archivo corrupto se aparta y se empieza vacío sin perder el original', async () => {
    mkdirSync(path.dirname(archivo), { recursive: true });
    writeFileSync(archivo, '{ esto no es json');
    const a = nuevo();
    expect(await a.listar()).toEqual([]);
    const nombres = readdirSync(path.dirname(archivo));
    expect(nombres.some((n) => n.startsWith('chat.corrupto-'))).toBe(true);
  });

  it('descarta lo inválido sin perder lo demás y quita los campos de más', async () => {
    mkdirSync(path.dirname(archivo), { recursive: true });
    writeFileSync(
      archivo,
      JSON.stringify({
        version: 1,
        claveApi: 'no-debe-estar',
        conversaciones: [
          {
            id: 'c-0123456789abcdef',
            titulo: 'Buena',
            creada: 1,
            actualizada: 2,
            apiKey: KEY,
            mensajes: [
              { id: 'm-0123456789abcdef', rol: 'usuario', texto: 'hola', creado: 1, token: KEY },
              { id: 'm-malo', rol: 'otro', texto: 5 },
            ],
          },
          { id: 'roto', titulo: 3 },
        ],
      }),
    );
    const a = nuevo();
    const lista = await a.listar();
    expect(lista).toHaveLength(1);
    const c = await a.obtener('c-0123456789abcdef');
    expect(c.mensajes).toHaveLength(1);
    await a.renombrar(c.id, 'Otra'); // fuerza una escritura
    expect(readFileSync(archivo, 'utf8')).not.toContain(KEY);
    expect(readFileSync(archivo, 'utf8')).not.toContain('no-debe-estar');
  });

  it('rechaza ids con forma rara', async () => {
    const a = nuevo();
    expect(await codigo(a.obtener('../../etc/passwd'))).toBe('chat.argumento_invalido');
    expect(await codigo(a.borrar('x'))).toBe('chat.argumento_invalido');
  });
});

describe('aceptación del aviso de la nube', () => {
  it('se acepta por proveedor, se recuerda y se puede revocar', async () => {
    const a = nuevo();
    expect(await a.nubeAceptada('openrouter', 'h1')).toBe(false);
    await a.aceptarNube('openrouter', 'h1');
    expect(await nuevo().nubeAceptada('openrouter', 'h1')).toBe(true);
    expect(await a.nubeAceptada('otro', 'h1')).toBe(false);
    expect(await a.listaNubeAceptada()).toEqual(['openrouter']);
    await a.revocarNube('openrouter');
    expect(await nuevo().nubeAceptada('openrouter', 'h1')).toBe(false);
  });

  it('si cambia la huella del proveedor (otra dirección) la aceptación ya no vale', async () => {
    const a = nuevo();
    await a.aceptarNube('p', 'https://a.example');
    expect(await a.nubeAceptada('p', 'https://b.example')).toBe(false);
    expect(await a.listaNubeAceptada(new Map([['p', 'https://b.example']]))).toEqual([]);
  });

  it('«borrar todo» no toca lo aceptado', async () => {
    const a = nuevo();
    await a.aceptarNube('p', 'h');
    await a.crear();
    await a.borrarTodo();
    expect(await a.nubeAceptada('p', 'h')).toBe(true);
  });
});
