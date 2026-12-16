/**
 * Formato del cuerpo de una petición capturada por el inspector (G3b): de base64 a bytes, texto,
 * JSON con sangría, pares de formulario y volcado hexadecimal. Puras, sin Node.
 */

/** Bytes como mucho en el volcado hexadecimal (64 KB: unas 4 000 líneas). */
export const MAX_HEX = 64 * 1024;

export type VistaCuerpo = 'json' | 'form' | 'texto' | 'hex';

export function base64ABytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const b = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
  return b;
}

export function bytesATexto(b: Uint8Array): string {
  return new TextDecoder('utf-8').decode(b);
}

/** JSON con sangría, o null si no es JSON. */
export function jsonBonito(texto: string): string | null {
  try {
    return JSON.stringify(JSON.parse(texto), null, 2);
  } catch {
    return null;
  }
}

/** Pares de un cuerpo `application/x-www-form-urlencoded`. */
export function paresFormulario(texto: string): [string, string][] {
  const dec = (s: string): string => {
    try {
      return decodeURIComponent(s.replace(/\+/g, ' '));
    } catch {
      return s;
    }
  };
  return texto
    .split('&')
    .filter((t) => t !== '')
    .map((t) => {
      const i = t.indexOf('=');
      return i < 0 ? [dec(t), ''] : [dec(t.slice(0, i)), dec(t.slice(i + 1))];
    });
}

/**
 * Volcado al estilo `hexdump -C`: desplazamiento, 16 bytes en hexadecimal y su texto ASCII (lo
 * que no se imprime, como «.»). Solo los primeros `max` bytes.
 */
export function volcadoHex(b: Uint8Array, max = MAX_HEX): { texto: string; recortado: boolean } {
  const n = Math.min(b.length, max);
  const lineas: string[] = [];
  for (let i = 0; i < n; i += 16) {
    const trozo = b.subarray(i, Math.min(i + 16, n));
    const hex = Array.from(trozo, (x) => x.toString(16).padStart(2, '0'));
    const izq = hex.slice(0, 8).join(' ');
    const der = hex.slice(8).join(' ');
    const ascii = Array.from(trozo, (x) => (x >= 0x20 && x < 0x7f ? String.fromCharCode(x) : '.'));
    lineas.push(
      `${i.toString(16).padStart(8, '0')}  ${izq.padEnd(23)}  ${der.padEnd(23)}  |${ascii.join('')}|`,
    );
  }
  return { texto: lineas.join('\n'), recortado: b.length > max };
}

/**
 * ¿Node podrá escribir esta cabecera en la respuesta? Nombre token y valor latin1 sin controles
 * (lo mismo que `validateHeaderName`/`validateHeaderValue`): «€» o «✓» no valen.
 */
export function cabeceraRespuestaValida(nombre: string, valor: string): boolean {
  return /^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/.test(nombre) && !/[^\t\x20-\x7e\x80-\xff]/.test(valor);
}

/** La vista con la que se abre un cuerpo según su tipo. */
export function vistaPorDefecto(tipo: string): VistaCuerpo {
  if (tipo === 'json') return 'json';
  if (tipo === 'form') return 'form';
  if (tipo === 'binario') return 'hex';
  return 'texto';
}

/** Vistas que tienen sentido para un tipo (un binario no se muestra como texto). */
export function vistasDe(tipo: string): VistaCuerpo[] {
  if (tipo === 'binario') return ['hex'];
  if (tipo === 'json') return ['json', 'texto', 'hex'];
  if (tipo === 'form') return ['form', 'texto', 'hex'];
  return ['texto', 'hex'];
}
