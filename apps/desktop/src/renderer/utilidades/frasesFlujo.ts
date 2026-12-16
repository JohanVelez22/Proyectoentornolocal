import { separarRazonamiento } from './chatMarkdown';
import { textoParaLeer } from './lecturaVoz';

/**
 * Frases para leer en voz alta MIENTRAS llega una respuesta en flujo (Q11, modo «Hablar»). Cada
 * vez llega todo lo recibido hasta ahora; se devuelven solo las frases nuevas y COMPLETAS (las
 * que ya terminan en punto, cierre de pregunta… o en un párrafo), ya limpias de Markdown, sin el
 * razonamiento (`<think>`) y con los bloques de código cambiados por su etiqueta. Lo que queda a
 * medias (una frase sin terminar, un bloque de código sin cerrar) espera al siguiente trozo o al
 * final (`cerrar`).
 */
export class FrasesFlujo {
  /** Caracteres del texto LIMPIO ya entregados. */
  private entregado = 0;

  constructor(private readonly etiquetaCodigo: string) {}

  /** Las frases nuevas completas de lo recibido hasta ahora. */
  agregar(acumulado: string): string[] {
    return this.desde(prefijoCompleto(respuestaVisible(acumulado)));
  }

  /** Al terminar la respuesta: lo que faltaba (también la última frase sin punto). */
  cerrar(textoFinal: string): string[] {
    return this.desde(respuestaVisible(textoFinal));
  }

  private desde(crudo: string): string[] {
    if (crudo.trim() === '') return [];
    const limpio = textoParaLeer(crudo, this.etiquetaCodigo);
    if (limpio.length <= this.entregado) return [];
    const nuevo = limpio.slice(this.entregado);
    this.entregado = limpio.length;
    return partirFrases(nuevo);
  }
}

/** Sin el razonamiento de los modelos que piensan (completo o aún abierto). */
function respuestaVisible(texto: string): string {
  const { respuesta } = separarRazonamiento(texto);
  // Un `<think>` que aún no se cerró al principio: no hay respuesta todavía.
  return /^\s*<think>/i.test(respuesta) ? '' : respuesta;
}

/**
 * Lo recibido hasta el último final de frase o de párrafo, sin un bloque de código abierto (sus
 * líneas no se leen hasta que se cierra, así no se dice «bloque de código» a medias).
 */
export function prefijoCompleto(texto: string): string {
  const t = texto.replace(/\r\n?/g, '\n');
  // Si hay una cerca sin cerrar, se corta antes de ella.
  let corte = t.length;
  let abierta: number | null = null;
  const re = /^\s{0,3}(`{3,}|~{3,})/gm;
  for (let m = re.exec(t); m; m = re.exec(t)) {
    abierta = abierta === null ? m.index : null;
  }
  if (abierta !== null) corte = abierta;
  const base = t.slice(0, corte);
  // Último final: un punto (o similar) seguido de espacio, o un salto de línea.
  let fin = -1;
  // (con lo que cierra justo detrás: «**Claro.** Va», «(así).» o comillas).
  const reFin = /[.!?…。！？][*_`)\]"'»”]*(?=\s)|\n/g;
  for (let m = reFin.exec(base); m; m = reFin.exec(base)) fin = m.index + m[0].length;
  return fin <= 0 ? '' : base.slice(0, fin);
}

/** Parte un texto limpio en frases (sin vacías). */
export function partirFrases(texto: string): string[] {
  return (texto.match(/[^.!?…。！？]+[.!?…。！？]*\s*/g) ?? [texto])
    .map((f) => f.replace(/[*_~]{1,3}/g, '').trim())
    .filter((f) => f !== '' && /[\p{L}\p{N}]/u.test(f));
}
