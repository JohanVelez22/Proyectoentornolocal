import { ErrorWolf } from '../errores';

/**
 * Bloque marcado genérico de WolfCore Dev para archivos de configuración de terminal (`.zshrc`,
 * `.bashrc`, el perfil de PowerShell, `.gitconfig`): una pieza = un bloque entre
 *
 *   # >>> WolfCore Dev: <pieza> (no editar a mano) >>>
 *   …
 *   # <<< WolfCore Dev: <pieza> <<<
 *
 * - Lo de fuera de las marcas queda byte a byte (BOM y fin de línea del archivo incluidos).
 * - Poner es idempotente: si el bloque ya está igual, `sin_cambios`; si cambió, se reemplaza EN SU
 *   SITIO. Si no está, se agrega al final (con una línea en blanco delante, que se quita al quitarlo).
 * - Marcas incompletas, repetidas o desordenadas de ESA pieza: `ia.reglas_marcas_rotas`, sin escribir.
 * - Solo calcula texto: no lee, no escribe y no ejecuta nada.
 */
export const PIEZA_BLOQUE = /^[A-Za-z0-9][A-Za-z0-9 ._+-]{0,40}$/;
/** ASCII imprimible o tabulador (sin saltos de línea ni otros controles). */
const lineaAscii = (l: string): boolean =>
  [...l].every((c) => c === '\t' || (c >= ' ' && c <= '~'));
const BOM = String.fromCharCode(0xfeff);

export type AccionBloque = 'crear' | 'agregar' | 'reemplazar' | 'quitar' | 'sin_cambios';

function piezaValida(pieza: string): string {
  if (!PIEZA_BLOQUE.test(pieza)) {
    throw new ErrorWolf('ia.argumento_invalido', 'Argumento no válido: pieza', { campo: 'pieza' });
  }
  return pieza;
}

export const marcaInicioBloque = (pieza: string, sep = false): string =>
  `# >>> WolfCore Dev: ${piezaValida(pieza)} (no editar a mano)${sep ? ' +sep' : ''} >>>`;
export const marcaFinBloque = (pieza: string): string =>
  `# <<< WolfCore Dev: ${piezaValida(pieza)} <<<`;

/**
 * El bloque completo (LF, termina en salto). El cuerpo debe ser ASCII imprimible: así ningún
 * archivo cambia de codificación (Windows PowerShell 5.1 lee como ANSI un perfil sin BOM).
 */
export function envolverBloque(pieza: string, cuerpo: readonly string[]): string {
  for (const l of cuerpo) {
    if (!lineaAscii(l)) {
      throw new ErrorWolf('ia.argumento_invalido', 'Argumento no válido: bloque', {
        campo: 'bloque',
      });
    }
  }
  return [marcaInicioBloque(pieza), ...cuerpo, marcaFinBloque(pieza), ''].join('\n');
}

/** ¿Esta línea abre (o cierra) el bloque de ESA pieza? Otra pieza que empiece igual no cuenta. */
function esInicio(t: string, pieza: string): boolean {
  const p = `# >>> WolfCore Dev: ${pieza} `;
  return t.startsWith(p) && t.endsWith('>>>');
}
const esFin = (t: string, pieza: string): boolean => t === `# <<< WolfCore Dev: ${pieza} <<<`;

function ubicar(
  lineas: string[],
  pieza: string,
  archivo: string,
): { ini: number; fin: number } | null {
  const inicios: number[] = [];
  const fines: number[] = [];
  lineas.forEach((l, i) => {
    const t = l.trim();
    if (esInicio(t, pieza)) inicios.push(i);
    else if (esFin(t, pieza)) fines.push(i);
  });
  if (inicios.length === 0 && fines.length === 0) return null;
  if (inicios.length !== 1 || fines.length !== 1 || inicios[0]! > fines[0]!) {
    throw new ErrorWolf(
      'ia.reglas_marcas_rotas',
      `Las marcas de WolfCore Dev de ${archivo} están incompletas o repetidas.`,
      { archivo },
    );
  }
  return { ini: inicios[0]!, fin: fines[0]! };
}

/** ¿El texto tiene el bloque de esa pieza? (sin validar las marcas). */
export function hayBloqueMarcado(texto: string | null, pieza: string): boolean {
  if (texto === null) return false;
  piezaValida(pieza);
  return texto.split(/\r?\n/).some((l) => esInicio(l.trim(), pieza));
}

/**
 * Pone (`bloque` de `envolverBloque`) o quita (`null`) el bloque de la pieza. `actual` null: el
 * archivo no existe (al poner se crea; al quitar, nada que hacer).
 */
export function calcularBloqueMarcado(
  actual: string | null,
  pieza: string,
  bloque: string | null,
  archivo: string,
): { texto: string; accion: AccionBloque } {
  piezaValida(pieza);
  if (actual === null) {
    return bloque === null
      ? { texto: '', accion: 'sin_cambios' }
      : { texto: bloque, accion: 'crear' };
  }
  const bom = actual.startsWith(BOM) ? BOM : '';
  const cuerpo = actual.slice(bom.length);
  const eol = cuerpo.includes('\r\n') ? '\r\n' : '\n';
  const lineas = cuerpo.split(/\r?\n/);
  const donde = ubicar(lineas, pieza, archivo);

  if (bloque === null) {
    if (donde === null) return { texto: actual, accion: 'sin_cambios' };
    const antes = lineas.slice(0, donde.ini);
    if (lineas[donde.ini]!.includes('+sep') && antes.length > 0 && antes.at(-1)!.trim() === '') {
      antes.pop();
    }
    const despues = lineas.slice(donde.fin + 1);
    const salida = [...antes, ...(despues.length > 0 ? despues : [''])];
    const texto = salida.length === 1 && salida[0] === '' ? '' : bom + salida.join(eol);
    return { texto, accion: 'quitar' };
  }

  const propio = bloque.replace(/\n$/, '').split('\n');
  if (propio[0] !== marcaInicioBloque(pieza) || propio.at(-1) !== marcaFinBloque(pieza)) {
    throw new ErrorWolf('ia.argumento_invalido', 'Argumento no válido: bloque', {
      campo: 'bloque',
    });
  }
  const conSep = [marcaInicioBloque(pieza, true), ...propio.slice(1)];
  if (donde === null) {
    if (cuerpo === '') return { texto: bom + propio.join(eol) + eol, accion: 'agregar' };
    const base = /\r?\n$/.test(cuerpo) ? cuerpo : cuerpo + eol;
    return { texto: `${bom}${base}${eol}${conSep.join(eol)}${eol}`, accion: 'agregar' };
  }
  const nueva = lineas[donde.ini]!.includes('+sep') ? conSep : propio;
  const despues = lineas.slice(donde.fin + 1);
  const salida = [
    ...lineas.slice(0, donde.ini),
    ...nueva,
    ...(despues.length > 0 ? despues : ['']),
  ];
  const texto = bom + salida.join(eol);
  return { texto, accion: texto === actual ? 'sin_cambios' : 'reemplazar' };
}
