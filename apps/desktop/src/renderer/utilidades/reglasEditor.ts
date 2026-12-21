/**
 * Editor de reglas sin marcas a la vista: la persona escribe en un solo texto, también sobre las
 * reglas que puso WolfCore Dev. Al guardar, si ese bloque sigue igual vuelve entre sus marcas (y
 * WolfCore lo mantiene al día); si lo cambió, se guarda como texto suyo.
 */
const INICIO = /^<!-- >>> WolfCore Dev reglas/;
const FIN = /^<!-- <<< WolfCore Dev reglas/;

export interface TextoPartido {
  /** Lo que se edita: el archivo sin las dos líneas de marcas. */
  texto: string;
  /** El bloque tal cual, con sus marcas; null si no hay (o están rotas). */
  bloque: { inicio: string; cuerpo: string; fin: string } | null;
}

export function sinMarcas(archivo: string): TextoPartido {
  const l = archivo.split('\n');
  const ini = l.findIndex((x) => INICIO.test(x));
  const fin = l.findIndex((x) => FIN.test(x));
  const una = l.filter((x) => INICIO.test(x) || FIN.test(x)).length === 2;
  if (ini < 0 || fin <= ini || !una) return { texto: archivo, bloque: null };
  return {
    texto: [...l.slice(0, ini), ...l.slice(ini + 1, fin), ...l.slice(fin + 1)].join('\n'),
    bloque: { inicio: l[ini]!, cuerpo: l.slice(ini + 1, fin).join('\n'), fin: l[fin]! },
  };
}

/** ¿El bloque de WolfCore sigue entero en lo que se escribió? */
export const bloqueIntacto = (texto: string, b: TextoPartido['bloque']): boolean =>
  b !== null && `\n${texto}\n`.split(`\n${b.cuerpo}\n`).length === 2;

/** El archivo que se guarda. */
export function conMarcas(texto: string, b: TextoPartido['bloque']): string {
  if (b === null || !bloqueIntacto(texto, b)) return texto;
  const junto = `\n${texto}\n`;
  const i = junto.indexOf(`\n${b.cuerpo}\n`);
  return `${junto.slice(0, i)}\n${b.inicio}\n${b.cuerpo}\n${b.fin}\n${junto.slice(i + b.cuerpo.length + 2)}`.slice(
    1,
    -1,
  );
}
