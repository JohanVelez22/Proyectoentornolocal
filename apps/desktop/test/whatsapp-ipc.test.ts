import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ConversacionWhatsApp, EstadoWhatsApp, FetchWhatsApp, Nucleo } from '@pel/core';
import { crearWhatsApp } from '../src/main/whatsapp';
import {
  MANEJADORES_WHATSAPP,
  cambiosWhatsApp,
  type ContextoWhatsApp,
} from '../src/main/whatsappIpc';

/**
 * P11: rutas IPC de los avisos por WhatsApp. Sin red y sin mensajes reales: `fetch` es un doble y
 * el almacén de secretos vive en memoria.
 */

const TOKEN = `EAA${'z'.repeat(60)}`;
let carpeta = '';
beforeEach(() => {
  carpeta = mkdtempSync(path.join(os.tmpdir(), 'wa-ipc-'));
});
afterEach(() => rmSync(carpeta, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

function montar() {
  const secretos = new Map<string, string>();
  const enviados: unknown[] = [];
  const fetchDoble: FetchWhatsApp = (url, init) => {
    if (init.method === 'POST') enviados.push(JSON.parse(init.body as string));
    return Promise.resolve({
      status: 200,
      json: () =>
        Promise.resolve({ display_phone_number: '+1 555 010 0000', verified_name: 'Empresa' }),
    });
  };
  const archivo = path.join(carpeta, 'etc', 'whatsapp.json');
  const servicio = crearWhatsApp({
    nucleo: { rutas: { whatsapp: () => archivo } } as never,
    secretos: {
      leer: (id: string) => Promise.resolve(secretos.get(id) ?? null),
      guardar: (id: string, v: string) => Promise.resolve(void secretos.set(id, v)),
      borrar: (id: string) => Promise.resolve(void secretos.delete(id)),
      estado: (id: string) =>
        Promise.resolve({
          configurada: secretos.has(id),
          final: secretos.get(id)?.slice(-4) ?? null,
        }),
    } as never,
    idioma: () => 'es',
    fetch: fetchDoble,
  });
  const conversacion = {
    configurar: vi.fn(),
    guardarSecreto: vi.fn(),
    encender: vi.fn(),
    desvincular: vi.fn(),
    chat: {
      registro: vi.fn(() => []),
      borrarRegistro: vi.fn(),
      eventos: vi.fn(() => []),
      borrarEventos: vi.fn(),
      eventosCsv: vi.fn(() => 'id\n'),
    },
  };
  const guardarArchivo = vi.fn(() => Promise.resolve<string | null>(null));
  const s: ContextoWhatsApp = {
    guardarArchivo,
    whatsapp: () => servicio,
    conversacion: () => conversacion as unknown as ConversacionWhatsApp,
  };
  const n = {} as Nucleo;
  const ruta = <K extends keyof typeof MANEJADORES_WHATSAPP>(k: K, ...a: unknown[]) =>
    (MANEJADORES_WHATSAPP[k] as (n: Nucleo, s: ContextoWhatsApp, ...a: unknown[]) => unknown)(
      n,
      s,
      ...a,
    ) as Promise<EstadoWhatsApp>;
  return { ruta, secretos, enviados, archivo, conversacion, guardarArchivo };
}

describe('IPC de WhatsApp (P11)', () => {
  it('guarda el token en el almacén (clave `whatsapp`) y nunca lo devuelve ni lo escribe en la configuración', async () => {
    const { ruta, secretos, archivo } = montar();
    await ruta('whatsapp.configurar', { idNumero: '106540352242922', destino: '+57 300 123 4567' });
    const e = await ruta('whatsapp.guardarToken', TOKEN);
    expect(secretos.get('whatsapp')).toBe(TOKEN);
    expect(e.token).toEqual({ configurada: true, final: 'zzzz' });
    expect(JSON.stringify(e)).not.toContain(TOKEN);
    expect(readFileSync(archivo, 'utf8')).not.toContain(TOKEN);
    expect(JSON.stringify(await ruta('whatsapp.estado'))).not.toContain(TOKEN);
  });

  it('la prueba y borrar exigen confirmado === true; con él se envía al número vinculado', async () => {
    const { ruta, enviados, secretos } = montar();
    await ruta('whatsapp.configurar', { idNumero: '106540352242922', destino: '573001234567' });
    await ruta('whatsapp.guardarToken', TOKEN);
    const ej = { titulo: 'Prueba', cuerpo: 'Funciona' };
    for (const malo of [undefined, false, 'true', 1]) {
      await expect(ruta('whatsapp.probarEnvio', 'meta', ej, malo)).rejects.toMatchObject({
        codigo: 'whatsapp.sin_confirmar',
      });
      await expect(ruta('whatsapp.borrarToken', malo)).rejects.toMatchObject({
        codigo: 'whatsapp.sin_confirmar',
      });
      await expect(ruta('whatsapp.desvincular', malo)).rejects.toMatchObject({
        codigo: 'whatsapp.sin_confirmar',
      });
    }
    expect(enviados).toEqual([]);
    await ruta('whatsapp.probarEnvio', 'meta', ej, true);
    expect(enviados).toHaveLength(1);
    expect(enviados[0]).toMatchObject({ to: '573001234567', template: { name: 'hello_world' } });
    await ruta('whatsapp.borrarToken', true);
    expect(secretos.has('whatsapp')).toBe(false);
  });

  it('rechaza claves desconocidas, tipos raros y textos fuera de límite', () => {
    const { ruta } = montar();
    for (const malo of [
      null,
      [],
      { token: TOKEN },
      { activo: 'sí' },
      { idNumero: 7 },
      { destino: 'x'.repeat(41) },
      { plantilla: { nombre: 'a', idioma: 'es', extra: 1 } },
      { plantilla: 'hello_world' },
      { avisos: { github: 'sí' } },
      { version: 'v25.0-más-largo' },
    ]) {
      expect(() => cambiosWhatsApp(malo), JSON.stringify(malo)).toThrow(/no válido/);
    }
    expect(() => ruta('whatsapp.guardarToken', 'x'.repeat(1201))).toThrow(/no válido/);
    expect(() => ruta('whatsapp.probarEnvio', 'otra', { titulo: 'a', cuerpo: 'b' }, true)).toThrow(
      /no válido/,
    );
    expect(() => ruta('whatsapp.probarEnvio', 'meta', { titulo: '', cuerpo: 'b' }, true)).toThrow(
      /no válido/,
    );
  });

  it('conversación: los cambios son una lista cerrada y la confirmación llega tal cual al núcleo', () => {
    const { ruta, conversacion } = montar();
    for (const mal of [
      null,
      [],
      'x',
      { clave: 'x' },
      { activa: true },
      { puerto: 80 },
      { telefono: 5 },
      { avisos: 'si' },
      { telefono: 'x'.repeat(41) },
    ]) {
      expect(() => ruta('whatsapp.configurarConversacion', mal), JSON.stringify(mal)).toThrow();
    }
    expect(conversacion.configurar).not.toHaveBeenCalled();
    void ruta('whatsapp.configurarConversacion', {
      via: 'meta',
      telefono: '+57 300',
      avisos: true,
    });
    expect(conversacion.configurar).toHaveBeenCalledOnce();
    expect(() => ruta('whatsapp.guardarSecreto', 'x'.repeat(101))).toThrow();
    void ruta('whatsapp.encender');
    expect(conversacion.encender).toHaveBeenCalledWith(undefined);
    void ruta('whatsapp.desvincularConversacion', true);
    expect(conversacion.desvincular).toHaveBeenCalledWith(true);
  });

  it('registro y eventos: son los del chat de WhatsApp; cancelar el diálogo no guarda nada', async () => {
    const { ruta, conversacion, guardarArchivo } = montar();
    for (const k of ['registro', 'borrarRegistro', 'eventos', 'borrarEventos'] as const) {
      await ruta(`whatsapp.${k}`);
      expect(conversacion.chat[k]).toHaveBeenCalledOnce();
    }
    await expect(ruta('whatsapp.exportarEventos')).resolves.toEqual({ guardado: false });
    expect(guardarArchivo).toHaveBeenCalledWith('whatsapp-eventos.csv', ['csv']);
  });
});
