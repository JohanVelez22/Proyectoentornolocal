import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CLIENTES_IMAGEN,
  ServicioImagenes,
  clienteImagenComfyui,
  clienteImagenGemini,
  clienteImagenLocal,
  clienteImagenOllama,
  clienteImagenOpenai,
  type ClienteImagen,
  type DepsImagenes,
  type PeticionImagen,
  type TipoProveedorImagen,
} from '../src/index';
import { carpetaTemporal } from './temporales';

const PNG = Buffer.from('\x89PNG\r\n\x1a\nfake', 'binary').toString('base64');

function clienteFalso(base64 = PNG): ClienteImagen {
  return { generar: vi.fn(async () => ({ base64, tipo: 'image/png' })) };
}

let carpeta: string;
const papelera = vi.fn(async () => undefined);

function servicio(extra: Partial<DepsImagenes> = {}, cli: ClienteImagen = clienteFalso()) {
  const clientes = Object.fromEntries(
    (['gemini', 'openai', 'local', 'comfyui', 'ollama'] as TipoProveedorImagen[]).map((t) => [
      t,
      () => cli,
    ]),
  ) as Record<TipoProveedorImagen, () => ClienteImagen>;
  return new ServicioImagenes({
    carpetaImagenes: async () => carpeta,
    clave: async () => 'k',
    aPapelera: papelera,
    fetchImpl: (async () => new Response('{}')) as never,
    clientes,
    ahora: () => new Date('2026-12-25T12:34:56.789Z'),
    ...extra,
  });
}

const PET: PeticionImagen = {
  sitioId: 's1',
  proveedor: 'openai',
  modelo: null,
  prompt: 'Un gato astronauta',
  tamano: 'cuadrada',
  estilo: 'foto',
  base: null,
};

beforeEach(async () => {
  carpeta = await carpetaTemporal('imagenes');
  papelera.mockClear();
});

describe('servicio de imágenes', () => {
  it('genera, guarda el PNG en la carpeta y lo apunta en el historial', async () => {
    const s = servicio();
    const r = await s.crear(PET);
    expect(r.archivo).toMatch(/^un-gato-astronauta-\d{8}-\d{9}\.png$/);
    expect(r.proveedor).toBe('openai');
    expect(r.modelo).toBe('gpt-image-1');
    const bytes = await readFile(path.join(carpeta, r.archivo));
    expect(bytes.length).toBeGreaterThan(0);
    const hist = await s.listar('s1');
    expect(hist).toHaveLength(1);
    expect(hist[0]!.archivo).toBe(r.archivo);
  });

  it('exige clave a los proveedores de nube y no a los locales', async () => {
    const sinClave = servicio({ clave: async () => null });
    await expect(sinClave.crear(PET)).rejects.toMatchObject({ codigo: 'ia.sin_clave' });
    await expect(sinClave.crear({ ...PET, proveedor: 'local' })).resolves.toMatchObject({
      proveedor: 'local',
    });
  });

  it('lee una imagen del historial y la borra a la papelera', async () => {
    const s = servicio();
    const r = await s.crear(PET);
    const leida = await s.leer('s1', r.archivo);
    expect(leida.base64.length).toBeGreaterThan(0);
    await s.borrar('s1', r.archivo);
    expect(papelera).toHaveBeenCalledWith(path.join(carpeta, r.archivo));
    expect(await s.listar('s1')).toHaveLength(0);
  });

  it('nunca sale de la carpeta del proyecto al leer o borrar', async () => {
    const s = servicio();
    await expect(s.leer('s1', '../secreto.png')).rejects.toMatchObject({
      codigo: 'ia.respuesta_rara',
    });
    await expect(s.borrar('s1', 'a/b.png')).rejects.toMatchObject({ codigo: 'ia.respuesta_rara' });
  });

  it('recorta el historial al máximo', async () => {
    const s = servicio();
    for (let i = 0; i < 3; i++) await s.crear({ ...PET, prompt: `imagen ${i}` });
    const hist = await s.listar('s1');
    expect(hist).toHaveLength(3);
    // El más nuevo va primero.
    expect(hist[0]!.prompt).toBe('imagen 2');
  });
});

describe('clientes de imagen (con fetch falso)', () => {
  const fetchFalso = (cuerpo: unknown, status = 200): never =>
    (async () =>
      new Response(JSON.stringify(cuerpo), {
        status,
        headers: { 'content-type': 'application/json' },
      })) as never;
  const opc = (fetchImpl: never) => ({
    clave: 'k',
    base: 'http://x',
    modelo: 'm',
    fetchImpl,
    plazoMs: 5000,
  });

  it('Gemini lee la imagen de inlineData', async () => {
    const f = fetchFalso({
      candidates: [{ content: { parts: [{ inlineData: { mimeType: 'image/png', data: PNG } }] } }],
    });
    const r = await clienteImagenGemini().generar(PET, opc(f));
    expect(r.base64).toBe(PNG);
  });

  it('OpenAI lee b64_json y avisa si no hay imagen', async () => {
    const r = await clienteImagenOpenai().generar(
      PET,
      opc(fetchFalso({ data: [{ b64_json: PNG }] })),
    );
    expect(r.base64).toBe(PNG);
    await expect(
      clienteImagenOpenai().generar(PET, opc(fetchFalso({ data: [{}] }))),
    ).rejects.toMatchObject({ codigo: 'ia.imagen_no_generada' });
  });

  it('el servidor local lee images[0]', async () => {
    const r = await clienteImagenLocal().generar(PET, opc(fetchFalso({ images: [PNG] })));
    expect(r.base64).toBe(PNG);
  });

  it('Ollama avisa cuando el modelo no devuelve imágenes', async () => {
    await expect(
      clienteImagenOllama().generar(PET, opc(fetchFalso({ response: 'soy texto' }))),
    ).rejects.toMatchObject({ codigo: 'ia.sin_modelo_imagen' });
  });

  it('ComfyUI publica el grafo, sondea el historial y descarga la imagen', async () => {
    const bytes = Buffer.from('\x89PNG\r\n\x1a\nfake', 'binary');
    const fetchComfy = (async (url: string) => {
      if (url.includes('/object_info'))
        return new Response(
          JSON.stringify({
            CheckpointLoaderSimple: {
              input: { required: { ckpt_name: [['modelo.safetensors']] } },
            },
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      if (url.includes('/prompt'))
        return new Response(JSON.stringify({ prompt_id: 'abc' }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });
      if (url.includes('/history/'))
        return new Response(
          JSON.stringify({
            abc: {
              outputs: {
                '9': { images: [{ filename: 'w_0001.png', subfolder: '', type: 'output' }] },
              },
            },
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      if (url.includes('/view'))
        return new Response(bytes, { status: 200, headers: { 'content-type': 'image/png' } });
      return new Response('{}', { status: 404 });
    }) as never;
    const r = await clienteImagenComfyui().generar(PET, opc(fetchComfy));
    expect(r.tipo).toBe('image/png');
    expect(Buffer.from(r.base64, 'base64').length).toBeGreaterThan(0);
  });

  it('ComfyUI corta una imagen demasiado grande con ia.respuesta_grande', async () => {
    // Igual que el caso bueno, pero `/view` anuncia 20 MB (por encima del tope de 16 MB).
    const fetchGrande = (async (url: string) => {
      if (url.includes('/object_info'))
        return new Response(
          JSON.stringify({
            CheckpointLoaderSimple: {
              input: { required: { ckpt_name: [['modelo.safetensors']] } },
            },
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      if (url.includes('/prompt'))
        return new Response(JSON.stringify({ prompt_id: 'abc' }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });
      if (url.includes('/history/'))
        return new Response(
          JSON.stringify({
            abc: {
              outputs: { '9': { images: [{ filename: 'w.png', subfolder: '', type: 'output' }] } },
            },
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      if (url.includes('/view'))
        return new Response('x', {
          status: 200,
          headers: { 'content-type': 'image/png', 'content-length': String(20 * 1024 * 1024) },
        });
      return new Response('{}', { status: 404 });
    }) as never;
    await expect(clienteImagenComfyui().generar(PET, opc(fetchGrande))).rejects.toMatchObject({
      codigo: 'ia.respuesta_grande',
    });
  });

  it('OpenAI (edición) corta una respuesta demasiado grande con ia.respuesta_grande', async () => {
    const grande = (async () =>
      new Response(JSON.stringify({ data: [{ b64_json: 'x' }] }), {
        status: 200,
        headers: { 'content-type': 'application/json', 'content-length': String(20 * 1024 * 1024) },
      })) as never;
    await expect(
      clienteImagenOpenai().generar(
        { ...PET, base: { base64: PNG, tipo: 'image/png' } },
        opc(grande),
      ),
    ).rejects.toMatchObject({ codigo: 'ia.respuesta_grande' });
  });

  it('ComfyUI avisa claramente si el servidor no está en marcha', async () => {
    const caido = (async () => {
      throw new Error('ECONNREFUSED');
    }) as never;
    await expect(clienteImagenComfyui().generar(PET, opc(caido))).rejects.toMatchObject({
      codigo: 'ia.servidor_imagen',
    });
  });

  it('el registro de clientes cubre los cinco proveedores', () => {
    expect(Object.keys(CLIENTES_IMAGEN).sort()).toEqual([
      'comfyui',
      'gemini',
      'local',
      'ollama',
      'openai',
    ]);
  });
});
