import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AlmacenChat, MAX_RESULTADOS_HISTORIAL } from '../src/chat/almacen';

/** P4b: buscar en el historial y la opción de no guardarlo (Chat y Zen-Pas usan este almacén). */

let carpeta = '';
let archivo = '';
beforeEach(() => {
  carpeta = mkdtempSync(path.join(os.tmpdir(), 'chat-p4-'));
  archivo = path.join(carpeta, 'etc', 'chat.json');
});
afterEach(() => rmSync(carpeta, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

let reloj = 1_700_000_000_000;
const nuevo = (extra: Partial<ConstructorParameters<typeof AlmacenChat>[0]> = {}): AlmacenChat =>
  new AlmacenChat({ archivo, ahora: () => (reloj += 1000), ...extra });

const enDisco = (): { conversaciones: { id: string; mensajes: { texto: string }[] }[] } =>
  JSON.parse(readFileSync(archivo, 'utf8'));

async function conversacion(a: AlmacenChat, ...textos: string[]): Promise<string> {
  const c = await a.crear();
  for (const [i, t] of textos.entries()) {
    await a.agregarMensaje(c.id, { rol: i % 2 === 0 ? 'usuario' : 'asistente', texto: t });
  }
  return c.id;
}

describe('historial: buscar', () => {
  it('encuentra por título y por el texto de los mensajes, sin mayúsculas ni tildes', async () => {
    const a = nuevo();
    const nginx = await conversacion(a, '¿Cómo reinicio Nginx?', 'Con el botón Reiniciar.');
    const cancion = await conversacion(a, 'Otra cosa', 'La CANCIÓN del lobo está en el manual.');
    await conversacion(a, 'Sin relación', 'Nada que ver.');

    expect((await a.buscar('nginx')).map((c) => c.id)).toEqual([nginx]);
    const r = await a.buscar('cancion');
    expect(r.map((c) => c.id)).toEqual([cancion]);
    expect(r[0]?.fragmento).toContain('CANCIÓN del lobo');
    // El fragmento sale del primer mensaje que coincide.
    expect((await a.buscar('COMO REINICIO'))[0]?.fragmento).toContain('Cómo reinicio');
    expect(await a.buscar('inexistente')).toEqual([]);
  });

  it('con la consulta vacía devuelve todas, la más reciente primero', async () => {
    const a = nuevo();
    const una = await conversacion(a, 'Primera');
    const dos = await conversacion(a, 'Segunda');
    expect((await a.buscar('  ')).map((c) => c.id)).toEqual([dos, una]);
  });

  it('acota los resultados y la consulta', async () => {
    const a = nuevo();
    for (let i = 0; i < MAX_RESULTADOS_HISTORIAL + 5; i++) await conversacion(a, `tema ${i}`);
    expect(await a.buscar('tema')).toHaveLength(MAX_RESULTADOS_HISTORIAL);
    await expect(a.buscar('x'.repeat(10_000))).resolves.toEqual([]);
  });

  it('lo guardado ya no trae secretos: tampoco el fragmento', async () => {
    const a = nuevo();
    await conversacion(a, 'mi clave es sk-proj-AbCdEfGh1234567890ZyXwVuTs para el despliegue');
    const r = await a.buscar('despliegue');
    expect(r).toHaveLength(1);
    expect(JSON.stringify(r)).not.toContain('sk-proj-AbCdEfGh1234567890ZyXwVuTs');
    expect(readFileSync(archivo, 'utf8')).not.toContain('sk-proj-AbCdEfGh1234567890ZyXwVuTs');
  });
});

describe('historial: opción de no guardarlo', () => {
  it('con el historial apagado nada llega al disco, pero la conversación sigue en memoria', async () => {
    const a = nuevo({ persistir: () => false });
    const id = await conversacion(a, 'Pregunta efímera', 'Respuesta efímera');
    expect((await a.obtener(id)).mensajes).toHaveLength(2);
    expect(await a.listar()).toHaveLength(1);
    // Lo que se haya escrito no tiene la conversación.
    if (existsSync(archivo)) expect(enDisco().conversaciones).toEqual([]);
    // Y al abrir de nuevo la app no está.
    expect(await nuevo().listar()).toEqual([]);
  });

  it('lo creado con el historial apagado no se escribe ni aunque después se vuelva a activar', async () => {
    let guardar = true;
    const a = nuevo({ persistir: () => guardar });
    const guardada = await conversacion(a, 'Esto sí se guarda');
    guardar = false;
    const efimera = await conversacion(a, 'Esto no');
    await a.agregarMensaje(guardada, { rol: 'asistente', texto: 'Respuesta que no se guarda' });
    guardar = true;
    await a.agregarMensaje(guardada, { rol: 'usuario', texto: 'Esto otra vez sí' });

    const d = enDisco();
    expect(d.conversaciones.map((c) => c.id)).toEqual([guardada]);
    expect(d.conversaciones[0]?.mensajes.map((m) => m.texto)).toEqual([
      'Esto sí se guarda',
      'Esto otra vez sí',
    ]);
    expect(readFileSync(archivo, 'utf8')).not.toContain('Esto no');
    // En esta sesión se sigue viendo todo.
    expect((await a.obtener(efimera)).mensajes).toHaveLength(1);
    expect((await a.obtener(guardada)).mensajes).toHaveLength(3);
  });

  it('si la preferencia no se puede leer, se guarda como siempre', async () => {
    const a = nuevo({
      persistir: () => {
        throw new Error('sin config');
      },
    });
    const id = await conversacion(a, 'Hola');
    expect(enDisco().conversaciones.map((c) => c.id)).toEqual([id]);
  });

  it('la escritura es atómica: no quedan temporales junto al archivo', async () => {
    const a = nuevo();
    await conversacion(a, 'Uno', 'Dos');
    expect(readdirSync(path.dirname(archivo))).toEqual(['chat.json']);
  });
});
