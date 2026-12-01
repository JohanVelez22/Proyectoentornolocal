/**
 * Imágenes adjuntas (Chat G3c, Zen-Pas y Telegram G4): la misma comprobación para todos. El tipo
 * declarado debe coincidir con la FIRMA de los bytes (nunca se mira una extensión), el base64 debe
 * ser limpio y los tamaños, de cada una y del total, quedan acotados. Nada de esto se escribe en
 * ningún registro.
 */
import { ErrorWolf } from '../errores';
import type { ImagenChatIa } from '../ia/proveedores';
import {
  MAX_BYTES_IMAGEN,
  MAX_IMAGENES_CHAT,
  MAX_PIXELES_IMAGEN,
  TIPOS_IMAGEN_CHAT,
  medidasPorCabecera,
  tipoImagenPorFirma,
} from './limites';

/** Suma de todas las imágenes de un mensaje (ya decodificadas). */
export const MAX_BYTES_IMAGENES_TOTAL = 15 * 1024 * 1024;

const malas = (): ErrorWolf => new ErrorWolf('chat.imagen_invalida', 'La imagen no es válida.');

/** Una imagen sin medidas legibles o con demasiados píxeles (bomba de descompresión) no se usa. */
function exigirMedidas(b: Uint8Array): void {
  const m = medidasPorCabecera(b);
  if (!m) throw malas();
  if (m.ancho * m.alto > MAX_PIXELES_IMAGEN) {
    throw new ErrorWolf('chat.imagen_grande', 'La imagen tiene demasiados píxeles.', {
      megapixeles: Math.round(MAX_PIXELES_IMAGEN / 1_000_000),
    });
  }
}

/** ¿Los bytes son de verdad del tipo declarado? */
export function firmaImagenValida(tipo: string, b: Uint8Array): boolean {
  return tipoImagenPorFirma(b) === tipo;
}

/** Imágenes de una petición ya comprobadas: tipo de la lista, base64 limpio, firma y tamaños. */
export function validarImagenes(v: unknown): ImagenChatIa[] {
  if (v === undefined || v === null) return [];
  if (!Array.isArray(v)) {
    throw new ErrorWolf('chat.argumento_invalido', 'Argumento no válido: imagenes', {
      campo: 'imagenes',
    });
  }
  if (v.length > MAX_IMAGENES_CHAT) {
    throw new ErrorWolf('chat.demasiadas_imagenes', 'Hay demasiadas imágenes en el mensaje.', {
      maximo: MAX_IMAGENES_CHAT,
    });
  }
  let total = 0;
  return v.map((x) => {
    const i = x as Partial<ImagenChatIa> | null;
    if (
      !i ||
      typeof i.tipo !== 'string' ||
      !(TIPOS_IMAGEN_CHAT as readonly string[]).includes(i.tipo) ||
      typeof i.base64 !== 'string' ||
      i.base64 === '' ||
      i.base64.length > Math.ceil((MAX_BYTES_IMAGEN * 4) / 3) + 8 ||
      !/^[A-Za-z0-9+/]+={0,2}$/.test(i.base64)
    ) {
      throw malas();
    }
    const bytes = Buffer.from(i.base64, 'base64');
    total += bytes.length;
    if (bytes.length > MAX_BYTES_IMAGEN || total > MAX_BYTES_IMAGENES_TOTAL) throw malas();
    if (!firmaImagenValida(i.tipo, bytes)) throw malas();
    exigirMedidas(bytes);
    return { tipo: i.tipo as ImagenChatIa['tipo'], base64: i.base64 };
  });
}

/** Una imagen que llega como bytes (una foto de Telegram): firma y tamaño comprobados. */
export function imagenDeBytes(b: Uint8Array): ImagenChatIa {
  const tipo = tipoImagenPorFirma(b);
  if (!tipo || tipo === 'image/gif' || b.byteLength > MAX_BYTES_IMAGEN) throw malas();
  exigirMedidas(b);
  return { tipo, base64: Buffer.from(b.buffer, b.byteOffset, b.byteLength).toString('base64') };
}
