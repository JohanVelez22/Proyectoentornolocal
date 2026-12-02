/**
 * Dígito de verificación (DV) del NIT de Colombia, según la DIAN: cada cifra del NIT, de derecha a
 * izquierda, se multiplica por 3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67 y 71; se suman
 * los productos y se toma el residuo de dividir entre 11. Si el residuo es 0 o 1, ese es el DV; si
 * no, el DV es 11 − residuo. Todo es local: no se consulta el RUT ni ningún servicio.
 *
 * La cédula de ciudadanía NO tiene dígito de verificación: el DV solo existe para el NIT (aunque una
 * persona natural use su número de cédula como NIT, el DV es del NIT, no de la cédula).
 */
export const PESOS_NIT = [3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71] as const;

/** Cifras como mucho (los 15 pesos de la DIAN). */
export const MAX_CIFRAS_NIT = PESOS_NIT.length;

export interface NitLeido {
  /** Solo las cifras del NIT, sin el DV. */
  numero: string;
  /** DV que se escribió tras el guion (null si no se escribió). */
  dvEscrito: number | null;
}

export type ErrorNit = 'vacio' | 'caracteres' | 'largo' | 'dv';

/**
 * Lee lo que escribió la persona: admite puntos, comas, espacios y un guion antes del DV
 * («800.197.268-4», «800 197 268», «800,197,268»). Devuelve el error si no es un NIT posible.
 */
export function leerNit(texto: string): NitLeido | { error: ErrorNit } {
  const limpio = texto.trim().replace(/[.,\s]/g, '');
  if (limpio === '') return { error: 'vacio' };
  const partes = limpio.split('-');
  if (partes.length > 2 || !/^\d+$/.test(partes[0]!)) return { error: 'caracteres' };
  let dvEscrito: number | null = null;
  if (partes.length === 2) {
    if (!/^\d$/.test(partes[1]!)) return { error: 'dv' };
    dvEscrito = Number(partes[1]);
  }
  const numero = partes[0]!.replace(/^0+(?=\d)/, '');
  if (numero.length > MAX_CIFRAS_NIT) return { error: 'largo' };
  return { numero, dvEscrito };
}

export interface CalculoDv {
  dv: number;
  suma: number;
  residuo: number;
  /** Cada cifra con su peso, de derecha a izquierda. */
  productos: { cifra: number; peso: number }[];
}

/** DV de un número de NIT (solo cifras, hasta 15). Lanza si no son cifras. */
export function calcularDvNit(numero: string): CalculoDv {
  if (!/^\d{1,15}$/.test(numero)) throw new Error('NIT no válido');
  const cifras = [...numero].reverse().map(Number);
  const productos = cifras.map((cifra, i) => ({ cifra, peso: PESOS_NIT[i]! }));
  const suma = productos.reduce((s, p) => s + p.cifra * p.peso, 0);
  const residuo = suma % 11;
  return { dv: residuo <= 1 ? residuo : 11 - residuo, suma, residuo, productos };
}

/** «800197268» → «800.197.268» (puntos de miles, como en el RUT). */
export function formatearNumeroNit(numero: string): string {
  return numero.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
