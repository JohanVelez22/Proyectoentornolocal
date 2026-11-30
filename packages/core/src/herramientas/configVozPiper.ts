import { createHash } from 'node:crypto';
import { mkdir, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ErrorWolf } from '../errores';
import { urlOficial } from '../catalogo/comun';
import { leerAcotadoBytes, pedirConSaltos } from '../catalogo/red';
import { urlVozPiper, type VozPiper } from '../catalogo/fuentes/piper';

/**
 * Configuración (`<voz>.onnx.json`) de una voz de Piper. No es un archivo LFS: Hugging Face solo
 * publica su SHA-1 de Git (el de un «blob»: `sha1("blob <bytes>\0" + contenido)`), que va FIJADO en
 * el catálogo (`jsonGitSha1`). Es una huella débil, pero el archivo es JSON de 4 a 6 KB que nunca se
 * ejecuta: además de comprobarla se exige que sea JSON con la forma de una configuración de Piper y
 * un tamaño acotado. Se vuelve a comprobar antes de cada uso.
 */
export const MAX_CONFIG_VOZ_BYTES = 64 * 1024;
const PLAZO_CONFIG_MS = 30_000;

/** SHA-1 de Git de un blob. */
export function sha1GitBlob(bytes: Uint8Array): string {
  return createHash('sha1')
    .update(Buffer.from(`blob ${bytes.byteLength}\0`, 'latin1'))
    .update(bytes)
    .digest('hex');
}

export interface DatosConfigVoz {
  frecuenciaHz: number;
  hablantes: number;
}

const invalida = (): ErrorWolf =>
  new ErrorWolf(
    'herramientas.voz_config_invalida',
    'La configuración de la voz no coincide con la oficial; no se usa.',
  );

/** Comprueba la huella y la forma de una configuración; devuelve lo que se usa de ella. */
export function validarConfigVoz(bytes: Uint8Array, voz: VozPiper): DatosConfigVoz {
  if (bytes.byteLength === 0 || bytes.byteLength > MAX_CONFIG_VOZ_BYTES) throw invalida();
  if (sha1GitBlob(bytes) !== voz.jsonGitSha1) throw invalida();
  let crudo: unknown;
  try {
    crudo = JSON.parse(Buffer.from(bytes).toString('utf8'));
  } catch {
    throw invalida();
  }
  if (crudo === null || typeof crudo !== 'object' || Array.isArray(crudo)) throw invalida();
  const c = crudo as { audio?: { sample_rate?: unknown }; num_speakers?: unknown };
  const hz = c.audio?.sample_rate;
  const hablantes = c.num_speakers;
  if (
    typeof hz !== 'number' ||
    !Number.isInteger(hz) ||
    hz < 8000 ||
    hz > 48_000 ||
    typeof hablantes !== 'number' ||
    !Number.isInteger(hablantes) ||
    hablantes < 1 ||
    hablantes > 2000
  ) {
    throw invalida();
  }
  return { frecuenciaHz: hz, hablantes };
}

/**
 * Baja la configuración de la voz de su revisión oficial (cada salto, dentro de la lista de hosts
 * del catálogo), la valida y la guarda de forma atómica en `destino`.
 */
export async function bajarConfigVoz(
  f: typeof fetch,
  voz: VozPiper,
  destino: string,
  senal?: AbortSignal,
): Promise<DatosConfigVoz> {
  const senales = [AbortSignal.timeout(PLAZO_CONFIG_MS), ...(senal ? [senal] : [])];
  const res = await pedirConSaltos(
    f,
    urlVozPiper(voz, 'onnx.json'),
    { signal: AbortSignal.any(senales), headers: { 'user-agent': 'WolfCoreDev' } },
    urlOficial,
  );
  if (!res.ok) {
    await res.body?.cancel().catch(() => undefined);
    throw new Error(`HTTP ${res.status} al bajar la configuración de la voz`);
  }
  const bytes = await leerAcotadoBytes(res, MAX_CONFIG_VOZ_BYTES);
  const datos = validarConfigVoz(bytes, voz);
  await mkdir(path.dirname(destino), { recursive: true });
  const parcial = `${destino}.parcial`;
  try {
    await writeFile(parcial, bytes);
    await rename(parcial, destino);
  } finally {
    await rm(parcial, { force: true }).catch(() => undefined);
  }
  return datos;
}
