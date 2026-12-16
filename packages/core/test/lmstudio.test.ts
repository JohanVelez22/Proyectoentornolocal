import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { GestorIa } from '../src/ia/gestorIa';
import { URL_LMSTUDIO } from '../src/ia/proveedores';
import { detectarLmStudio, detectarLocales } from '../src/lobo/localesIa';
import { ConfigSchema, type Config } from '../src/tipos';

/**
 * LM Studio como proveedor local (ronda IA): se detecta por `GET /v1/models` en 127.0.0.1, solo se
 * lee la lista y se añade como proveedor compatible para los combos. Las pruebas usan un servidor
 * FALSO en un puerto libre que da el sistema: nunca el 1234 real ni el 11434 de Ollama.
 */
const servidores: Server[] = [];
const temporales: string[] = [];
afterEach(async () => {
  for (const s of servidores.splice(0)) await new Promise<void>((r) => s.close(() => r()));
  for (const d of temporales.splice(0))
    rmSync(d, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
});

interface Peticion {
  metodo: string;
  ruta: string;
}

/** Servidor falso en 127.0.0.1 con un puerto libre; responde `cuerpo` a `GET /v1/models`. */
async function lmFalso(
  cuerpo: unknown,
  estado = 200,
): Promise<{ puerto: number; vistas: Peticion[] }> {
  const vistas: Peticion[] = [];
  const s = createServer((req, res) => {
    vistas.push({ metodo: req.method ?? '', ruta: req.url ?? '' });
    if (req.method === 'GET' && req.url === '/v1/models') {
      res.writeHead(estado, { 'content-type': 'application/json' });
      res.end(typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo));
      return;
    }
    res.writeHead(404).end();
  });
  servidores.push(s);
  await new Promise<void>((r) => s.listen(0, '127.0.0.1', () => r()));
  return { puerto: (s.address() as AddressInfo).port, vistas };
}

/** Un puerto que estuvo libre y ya no escucha nadie. */
async function puertoCerrado(): Promise<number> {
  const s = createServer();
  await new Promise<void>((r) => s.listen(0, '127.0.0.1', () => r()));
  const p = (s.address() as AddressInfo).port;
  await new Promise<void>((r) => s.close(() => r()));
  return p;
}

const f = (u: string | URL | Request, i?: RequestInit): Promise<Response> => fetch(u, i);

describe('detectarLmStudio', () => {
  it('encendido: lista sus modelos (solo GET /v1/models), marca los de embeddings y quita lo raro', async () => {
    const { puerto, vistas } = await lmFalso({
      object: 'list',
      data: [
        { id: 'qwen2.5-7b-instruct', object: 'model' },
        { id: 'text-embedding-nomic-embed-text-v1.5', object: 'model' },
        { id: 'qwen2.5-7b-instruct', object: 'model' },
        { id: '../../etc/passwd', object: 'model' },
        { id: 7 },
      ],
    });
    const r = await detectarLmStudio({ fetch: f, puerto });
    expect(r).toEqual({
      estado: 'encendido',
      puerto,
      modelos: [
        { modelo: 'qwen2.5-7b-instruct', embedding: false },
        { modelo: 'text-embedding-nomic-embed-text-v1.5', embedding: true },
      ],
    });
    // Solo se lee la lista: nada de cargar, descargar ni borrar modelos.
    expect(vistas).toEqual([{ metodo: 'GET', ruta: '/v1/models' }]);
  });

  it('apagado si nadie escucha, si responde con error o si no es una lista de OpenAI', async () => {
    const cerrado = await puertoCerrado();
    expect(await detectarLmStudio({ fetch: f, puerto: cerrado })).toMatchObject({
      estado: 'apagado',
      modelos: [],
    });
    const error = await lmFalso({ error: 'x' }, 500);
    expect((await detectarLmStudio({ fetch: f, puerto: error.puerto })).estado).toBe('apagado');
    const raro = await lmFalso('<html>no</html>');
    expect((await detectarLmStudio({ fetch: f, puerto: raro.puerto })).estado).toBe('apagado');
    // Encendido pero sin modelos cargados.
    const vacio = await lmFalso({ data: [] });
    expect(await detectarLmStudio({ fetch: f, puerto: vacio.puerto })).toMatchObject({
      estado: 'encendido',
      modelos: [],
    });
    // Un puerto imposible no se consulta.
    expect((await detectarLmStudio({ fetch: f, puerto: 70_000 })).estado).toBe('apagado');
  });

  it('el Chat y Zen-Pas lo ven como motor local (detectarLocales)', async () => {
    const { puerto } = await lmFalso({ data: [{ id: 'llama-3.2-3b-instruct' }] });
    const ollamaCerrado = await puertoCerrado();
    const r = await detectarLocales({
      fetch: f,
      puertoOllama: ollamaCerrado,
      puertoLmStudio: puerto,
      reintentos: 0,
    });
    expect(r.lmstudio).toBe('encendido');
    expect(r.locales).toContainEqual({
      motor: 'lmstudio',
      puerto,
      modelo: 'llama-3.2-3b-instruct',
      embedding: false,
    });
  });
});

describe('GestorIa.proveedorLmStudio', () => {
  function montar(proveedores: unknown[] = []) {
    const d = mkdtempSync(path.join(os.tmpdir(), 'pel-lmstudio-'));
    temporales.push(d);
    let config: Config = ConfigSchema.parse({ ia: { proveedores } });
    const gestor = new GestorIa({
      leerConfig: async () => config,
      modificarConfig: async (fn) => {
        const copia = structuredClone(config);
        fn(copia);
        config = ConfigSchema.parse(copia);
      },
      versionado: async () => true,
      carpetaRespaldos: () => path.join(d, 'respaldos'),
    });
    return { gestor, leer: () => config };
  }

  it('lo añade una vez como proveedor compatible local, sin clave ni modelo, y luego lo reutiliza', async () => {
    const { gestor, leer } = montar();
    const a = await gestor.proveedorLmStudio();
    expect(a).toEqual({
      creado: true,
      proveedor: {
        id: 'lmstudio',
        tipo: 'compatible',
        nombre: 'LM Studio',
        urlBase: URL_LMSTUDIO,
        modelo: null,
      },
    });
    expect(URL_LMSTUDIO).toBe('http://127.0.0.1:1234/v1');
    const b = await gestor.proveedorLmStudio();
    expect(b.creado).toBe(false);
    expect(leer().ia.proveedores).toHaveLength(1);
  });

  it('reutiliza uno que el usuario ya creó con esa URL y no pisa otro id «lmstudio»', async () => {
    const propio = montar([
      {
        id: 'mi-lm',
        tipo: 'compatible',
        nombre: 'Mi LM',
        urlBase: `${URL_LMSTUDIO}/`,
        modelo: null,
      },
    ]);
    expect(await propio.gestor.proveedorLmStudio()).toMatchObject({
      creado: false,
      proveedor: { id: 'mi-lm' },
    });
    const ocupado = montar([
      {
        id: 'lmstudio',
        tipo: 'compatible',
        nombre: 'Otro',
        urlBase: 'https://otro.example/v1',
        modelo: null,
      },
    ]);
    const r = await ocupado.gestor.proveedorLmStudio();
    expect(r.proveedor.id).toBe('lmstudio-2');
    expect(ocupado.leer().ia.proveedores.map((p) => p.id)).toEqual(['lmstudio', 'lmstudio-2']);
  });
});
