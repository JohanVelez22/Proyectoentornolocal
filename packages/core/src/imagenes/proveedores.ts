import type { ErrorWolf } from '../errores';
import { errorIa } from '../ia/errores';
import { objeto, pedirJsonIa, type FetchIa } from '../ia/http';
import {
  promptConEstilo,
  MAX_IMAGEN_RESPUESTA,
  PIXELES_TAMANO,
  type PeticionImagen,
  type TipoProveedorImagen,
} from './tipos';

/**
 * Lee los bytes de una respuesta de imagen sin pasar de `MAX_IMAGEN_RESPUESTA` (16 MB): si el
 * servidor anuncia o manda más, se corta con `ia.respuesta_grande` sin cargar el resto en memoria.
 * Protege las lecturas que NO pasan por `pedirJsonIa` (que ya acota el JSON por su cuenta): la
 * descarga binaria de ComfyUI `/view` y los JSON de ComfyUI y de la edición de OpenAI.
 */
async function leerBytesAcotadoIa(res: Response, max = MAX_IMAGEN_RESPUESTA): Promise<Buffer> {
  const grande = (): ErrorWolf =>
    errorIa(
      'ia.respuesta_grande',
      { maximo: max },
      `La respuesta pasa del máximo de ${Math.round(max / (1024 * 1024))} MB.`,
    );
  const anunciado = Number(res.headers.get('content-length') ?? 0);
  if (anunciado > max) {
    await res.body?.cancel().catch(() => undefined);
    throw grande();
  }
  if (!res.body) return Buffer.alloc(0);
  const lector = res.body.getReader();
  const trozos: Uint8Array[] = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await lector.read();
      if (done) break;
      total += value.byteLength;
      if (total > max) throw grande();
      trozos.push(value);
    }
  } finally {
    await lector.cancel().catch(() => undefined);
  }
  return Buffer.concat(trozos);
}

/** Lee JSON de una respuesta de imagen con el mismo tope; `null` si no es JSON (como `.json().catch`). */
async function leerJsonAcotadoIa(res: Response): Promise<unknown> {
  const texto = (await leerBytesAcotadoIa(res)).toString('utf8');
  try {
    return JSON.parse(texto);
  } catch {
    return null;
  }
}

/** Datos que el servicio pasa al cliente tras resolver clave, URL y modelo. */
export interface GenerarImagenOpciones {
  clave: string | null;
  base: string;
  modelo: string;
  fetchImpl: FetchIa;
  plazoMs: number;
  senal?: AbortSignal;
}

export interface ClienteImagen {
  /** Genera (o edita, si `p.base` viene) una imagen y la devuelve en base64. */
  generar(p: PeticionImagen, o: GenerarImagenOpciones): Promise<{ base64: string; tipo: string }>;
}

function modeloValido(modelo: string): string {
  if (!/^[A-Za-z0-9][A-Za-z0-9._:-]{0,199}$/.test(modelo)) throw errorIa('ia.modelo_invalido');
  return modelo;
}

/** `data:image/png;base64,AAAA` → solo `AAAA` (acepta también una cadena ya pelada). */
function pelar(dato: string): string {
  const m = /^data:[^;]+;base64,(.*)$/s.exec(dato);
  return (m ? m[1]! : dato).trim();
}

/** Google Gemini (Nano Banana): `:generateContent` con `responseModalities: ['IMAGE']`. */
export function clienteImagenGemini(): ClienteImagen {
  return {
    async generar(p, o) {
      const modelo = modeloValido(o.modelo);
      const { ancho, alto } = PIXELES_TAMANO[p.tamano];
      const texto = `${promptConEstilo(p.prompt, p.estilo)} (aspect ${ancho}x${alto})`;
      const parts: unknown[] = [{ text: texto }];
      if (p.base) parts.push({ inlineData: { mimeType: p.base.tipo, data: pelar(p.base.base64) } });
      const d = objeto(
        await pedirJsonIa({
          tipo: 'gemini',
          url: `${o.base}/v1beta/models/${modelo}:generateContent`,
          metodo: 'POST',
          cabeceras: o.clave ? { 'x-goog-api-key': o.clave } : {},
          cuerpo: { contents: [{ parts }], generationConfig: { responseModalities: ['IMAGE'] } },
          clave: o.clave,
          ...(o.senal ? { senal: o.senal } : {}),
          plazoMs: o.plazoMs,
          fetchImpl: o.fetchImpl,
        }),
      );
      const cand = Array.isArray(d?.candidates) ? objeto(d.candidates[0]) : null;
      const partesR = objeto(cand?.content)?.parts;
      const lista = Array.isArray(partesR) ? partesR : [];
      for (const parte of lista) {
        const inline = objeto(objeto(parte)?.inlineData);
        if (inline && typeof inline.data === 'string') {
          const tipo = typeof inline.mimeType === 'string' ? inline.mimeType : 'image/png';
          return { base64: pelar(inline.data), tipo };
        }
      }
      throw errorIa('ia.imagen_no_generada');
    },
  };
}

/** OpenAI: `POST {base}/images/generations`, o `images/edits` (multipart) si se sube una base. */
export function clienteImagenOpenai(): ClienteImagen {
  return {
    async generar(p, o) {
      const modelo = modeloValido(o.modelo);
      const { ancho, alto } = PIXELES_TAMANO[p.tamano];
      const size = `${ancho}x${alto}`;
      const prompt = promptConEstilo(p.prompt, p.estilo);
      if (p.base) {
        // La edición necesita multipart; no pasa por pedirJsonIa (que solo manda JSON).
        const fd = new FormData();
        fd.append('model', modelo);
        fd.append('prompt', prompt);
        fd.append('size', size);
        fd.append(
          'image',
          new Blob([Buffer.from(pelar(p.base.base64), 'base64')], { type: p.base.tipo }),
          'base.png',
        );
        const r = await o.fetchImpl(`${o.base}/images/edits`, {
          method: 'POST',
          headers: o.clave ? { authorization: `Bearer ${o.clave}` } : {},
          body: fd,
          ...(o.senal ? { signal: o.senal } : {}),
        });
        if (r.status === 401 || r.status === 403) throw errorIa('ia.clave_invalida');
        if (r.status === 402) throw errorIa('ia.sin_saldo');
        if (r.status === 429) throw errorIa('ia.limite');
        if (!r.ok) throw errorIa('ia.respuesta_rara');
        return leerB64Openai(objeto(await leerJsonAcotadoIa(r)));
      }
      const d = objeto(
        await pedirJsonIa({
          tipo: 'openai',
          url: `${o.base}/images/generations`,
          metodo: 'POST',
          cabeceras: o.clave ? { authorization: `Bearer ${o.clave}` } : {},
          cuerpo: { model: modelo, prompt, size, n: 1 },
          clave: o.clave,
          ...(o.senal ? { senal: o.senal } : {}),
          plazoMs: o.plazoMs,
          fetchImpl: o.fetchImpl,
        }),
      );
      return leerB64Openai(d);
    },
  };
}

function leerB64Openai(d: Record<string, unknown> | null): { base64: string; tipo: string } {
  const dato = Array.isArray(d?.data) ? objeto(d.data[0]) : null;
  const b64 = dato?.b64_json;
  if (typeof b64 !== 'string' || !b64) throw errorIa('ia.imagen_no_generada');
  return { base64: pelar(b64), tipo: 'image/png' };
}

/** Un fallo de red hacia un servidor local se explica como «arranque el servidor», no como «sin red». */
function comoServidorLocal(e: unknown): never {
  if ((e as { codigo?: string } | null)?.codigo === 'ia.sin_red')
    throw errorIa('ia.servidor_imagen');
  throw e;
}

/** Stable Diffusion WebUI en 127.0.0.1 (API de AUTOMATIC1111 / Forge): `txt2img` / `img2img`. */
export function clienteImagenLocal(): ClienteImagen {
  return {
    async generar(p, o) {
      const { ancho, alto } = PIXELES_TAMANO[p.tamano];
      const prompt = promptConEstilo(p.prompt, p.estilo);
      const comun = { prompt, width: ancho, height: alto, steps: 24 };
      const ruta = p.base ? '/sdapi/v1/img2img' : '/sdapi/v1/txt2img';
      const cuerpo = p.base
        ? { ...comun, init_images: [pelar(p.base.base64)], denoising_strength: 0.6 }
        : comun;
      const d = objeto(
        await pedirJsonIa({
          tipo: 'compatible',
          url: `${o.base}${ruta}`,
          metodo: 'POST',
          cabeceras: {},
          cuerpo,
          clave: null,
          ...(o.senal ? { senal: o.senal } : {}),
          plazoMs: o.plazoMs,
          fetchImpl: o.fetchImpl,
        }).catch(comoServidorLocal),
      );
      const imgs = d?.images;
      const b64 = Array.isArray(imgs) && typeof imgs[0] === 'string' ? imgs[0] : null;
      if (!b64) throw errorIa('ia.imagen_no_generada');
      return { base64: pelar(b64), tipo: 'image/png' };
    },
  };
}

/**
 * ComfyUI en 127.0.0.1: API por grafo. Se elige el checkpoint de `/object_info`, se publica un
 * `txt2img` con `POST /prompt`, se sondea `GET /history/<id>` hasta que haya salida y se descarga de
 * `GET /view`. Solo texto→imagen (la edición de una imagen subida no está cubierta aquí). El plazo
 * total lo marca `o.plazoMs`; respeta la cancelación por `o.senal`.
 */
export function clienteImagenComfyui(): ClienteImagen {
  return {
    async generar(p, o) {
      if (p.base) throw errorIa('ia.imagen_no_generada');
      const fin = Date.now() + o.plazoMs;
      const restante = (): number => Math.max(0, fin - Date.now());
      const pedir = async (ruta: string, init?: RequestInit): Promise<Response> => {
        if (o.senal?.aborted) throw errorIa('ia.cancelado');
        const ms = Math.min(restante(), 20_000);
        if (ms <= 0)
          throw errorIa('ia.plazo', { segundos: Math.max(1, Math.round(o.plazoMs / 1000)) });
        const ac = new AbortController();
        const reloj = setTimeout(() => ac.abort(), ms);
        const alAbortar = (): void => ac.abort();
        o.senal?.addEventListener('abort', alAbortar);
        try {
          return await o.fetchImpl(`${o.base}${ruta}`, { ...(init ?? {}), signal: ac.signal });
        } catch {
          throw o.senal?.aborted ? errorIa('ia.cancelado') : errorIa('ia.servidor_imagen');
        } finally {
          clearTimeout(reloj);
          o.senal?.removeEventListener('abort', alAbortar);
        }
      };

      const infoR = await pedir('/object_info/CheckpointLoaderSimple');
      if (!infoR.ok) throw errorIa('ia.servidor_imagen');
      const info = objeto(await leerJsonAcotadoIa(infoR));
      const nodo = objeto(info?.['CheckpointLoaderSimple']);
      const req = objeto(objeto(nodo?.['input'])?.['required']);
      const campo = Array.isArray(req?.['ckpt_name']) ? req!['ckpt_name'] : null;
      const lista = Array.isArray(campo?.[0]) ? (campo![0] as unknown[]) : null;
      const ckpt = lista && typeof lista[0] === 'string' ? (lista[0] as string) : null;
      if (!ckpt) throw errorIa('ia.sin_modelo_imagen');

      const { ancho, alto } = PIXELES_TAMANO[p.tamano];
      const semilla = Math.floor(Math.random() * 1_000_000_000_000_000);
      const grafo = {
        '3': {
          class_type: 'KSampler',
          inputs: {
            seed: semilla,
            steps: 24,
            cfg: 7,
            sampler_name: 'euler',
            scheduler: 'normal',
            denoise: 1,
            model: ['4', 0],
            positive: ['6', 0],
            negative: ['7', 0],
            latent_image: ['5', 0],
          },
        },
        '4': { class_type: 'CheckpointLoaderSimple', inputs: { ckpt_name: ckpt } },
        '5': {
          class_type: 'EmptyLatentImage',
          inputs: { width: ancho, height: alto, batch_size: 1 },
        },
        '6': {
          class_type: 'CLIPTextEncode',
          inputs: { text: promptConEstilo(p.prompt, p.estilo), clip: ['4', 1] },
        },
        '7': { class_type: 'CLIPTextEncode', inputs: { text: '', clip: ['4', 1] } },
        '8': { class_type: 'VAEDecode', inputs: { samples: ['3', 0], vae: ['4', 2] } },
        '9': { class_type: 'SaveImage', inputs: { filename_prefix: 'wolfcore', images: ['8', 0] } },
      };
      const envioR = await pedir('/prompt', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ prompt: grafo, client_id: 'wolfcore' }),
      });
      if (!envioR.ok) throw errorIa('ia.servidor_imagen');
      const envio = objeto(await leerJsonAcotadoIa(envioR));
      const id = typeof envio?.['prompt_id'] === 'string' ? (envio['prompt_id'] as string) : null;
      if (!id) throw errorIa('ia.imagen_no_generada');

      let salida: { filename: string; subfolder: string; type: string } | null = null;
      while (restante() > 0 && !salida) {
        if (o.senal?.aborted) throw errorIa('ia.cancelado');
        const histR = await pedir(`/history/${encodeURIComponent(id)}`);
        if (histR.ok) {
          const hist = objeto(await leerJsonAcotadoIa(histR));
          const salidas = objeto(objeto(hist?.[id])?.['outputs']);
          for (const valor of Object.values(salidas ?? {})) {
            const imgs = objeto(valor)?.['images'];
            const im = Array.isArray(imgs) ? objeto(imgs[0]) : null;
            if (im && typeof im['filename'] === 'string') {
              salida = {
                filename: im['filename'] as string,
                subfolder: typeof im['subfolder'] === 'string' ? (im['subfolder'] as string) : '',
                type: typeof im['type'] === 'string' ? (im['type'] as string) : 'output',
              };
              break;
            }
          }
        }
        if (!salida) await new Promise((r) => setTimeout(r, 800));
      }
      if (!salida) {
        throw errorIa('ia.plazo', { segundos: Math.max(1, Math.round(o.plazoMs / 1000)) });
      }
      const consulta = new URLSearchParams(salida).toString();
      const vistaR = await pedir(`/view?${consulta}`);
      if (!vistaR.ok) throw errorIa('ia.imagen_no_generada');
      const bytes = await leerBytesAcotadoIa(vistaR);
      if (bytes.length === 0) throw errorIa('ia.imagen_no_generada');
      return { base64: bytes.toString('base64'), tipo: 'image/png' };
    },
  };
}

/** Ollama: solo si el modelo instalado genera imágenes; si no, se avisa claramente. */
export function clienteImagenOllama(): ClienteImagen {
  return {
    async generar(p, o) {
      const modelo = o.modelo ? modeloValido(o.modelo) : '';
      if (!modelo) throw errorIa('ia.sin_modelo_imagen');
      const d = objeto(
        await pedirJsonIa({
          tipo: 'ollama',
          url: `${o.base}/api/generate`,
          metodo: 'POST',
          cabeceras: {},
          cuerpo: {
            model: modelo,
            prompt: promptConEstilo(p.prompt, p.estilo),
            stream: false,
            ...(p.base ? { images: [pelar(p.base.base64)] } : {}),
          },
          clave: null,
          ...(o.senal ? { senal: o.senal } : {}),
          plazoMs: o.plazoMs,
          fetchImpl: o.fetchImpl,
        }),
      );
      const imgs = d?.images;
      const b64 = Array.isArray(imgs) && typeof imgs[0] === 'string' ? imgs[0] : null;
      // Un modelo de texto responde sin `images`: lo decimos en lugar de guardar un archivo vacío.
      if (!b64) throw errorIa('ia.sin_modelo_imagen');
      return { base64: pelar(b64), tipo: 'image/png' };
    },
  };
}

export const CLIENTES_IMAGEN: Record<TipoProveedorImagen, () => ClienteImagen> = {
  gemini: clienteImagenGemini,
  openai: clienteImagenOpenai,
  local: clienteImagenLocal,
  comfyui: clienteImagenComfyui,
  ollama: clienteImagenOllama,
};
