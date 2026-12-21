import { nombreArchivoChat } from './archivos';

/**
 * El nombre de archivo que la persona pide en su mensaje («crea un txt con el nombre prueba ia.txt»).
 * Un modelo pequeño lo confunde a menudo con el contenido: la app lo reconoce por su cuenta, se lo
 * dice al modelo sin rodeos y, si aun así el bloque llega sin nombre, se lo pone.
 */

/** Extensiones que se reconocen sueltas en un texto («3.5» o «etc.» no son archivos). */
const EXT =
  'txt|md|markdown|csv|tsv|json|jsonc|yaml|yml|toml|ini|env|conf|cfg|log|xml|svg|html?|css|scss|sass|less|m?js|cjs|jsx|tsx?|vue|svelte|py|ipynb|rb|php|java|kt|swift|go|rs|c|h|cpp|hpp|cs|fs|dart|lua|r|pl|sh|ps1|bat|cmd|sql|graphql|proto|tex|dockerfile';
const LETRA = '[\\p{L}\\p{N}\\p{M}_()@+$-]';
const NOMBRE_CON_ESPACIOS = `${LETRA}[\\p{L}\\p{N}\\p{M}_()@+$. -]{0,70}?\\.(?:${EXT})(?![\\p{L}\\p{N}])`;

/** «con el nombre X.txt», «llamado X.txt», «named X.txt»… (idiomas de escritura latina más usados). */
const TRAS_NOMBRE = new RegExp(
  `(?<![\\p{L}])(?:nombre|nombres|llamad[oa]|llame|llamar|titulad[oa]|name|named|called|titled|nome|chamad[oa]|nomm[ée]e?|appel[ée]e?|nom|namens|genannt|chiamat[oa])(?![\\p{L}])\\s*(?:(?:de|del|archivo|file|sea|es|is|como|the|di|da|du)\\s+)*[:=]?\\s*["'«“\`]?(${NOMBRE_CON_ESPACIOS})`,
  'giu',
);
const ENTRE_COMILLAS = new RegExp(`["'«“\`]\\s*(${NOMBRE_CON_ESPACIOS})\\s*["'»”\`]`, 'giu');
const SUELTO = new RegExp(
  `(?<![\\p{L}\\p{N}_./\\\\:-])((?:[\\p{L}\\p{N}_-]+/){0,5}[\\p{L}\\p{N}_][\\p{L}\\p{N}_.-]{0,70}\\.(?:${EXT}))(?![\\p{L}\\p{N}/])`,
  'giu',
);
/** ¿Pide un archivo? «¿qué hace index.html?» no debe ponerle nombre a nada. */
const PIDE =
  /(?<![\p{L}])(?:crea|cree|crear|creara|crearas|creame|creeme|haz|hazme|haga|hagame|genera|genere|generar|generame|escribe|escriba|escribeme|escribir|prepara|prepare|quiero|necesito|dame|deme|create|make|generate|write|give|need|want|build|cria|crie|criar|faca|gere|escreva|quero|preciso|cree|creer|genere|ecris|fais|donne|veux|erstelle|erstellen|schreibe|mach|generiere|crei|creare|scrivi|genera|maak|schrijf)(?![\p{L}])/iu;

const sinTildes = (t: string): string => t.normalize('NFD').replace(/\p{M}+/gu, '');

/** Los nombres de archivo que pide el mensaje, limpios y sin repetir; [] si no pide ninguno. */
export function archivosPedidos(texto: unknown): string[] {
  if (typeof texto !== 'string') return [];
  const t = texto.slice(0, 4000).normalize('NFC');
  if (!PIDE.test(sinTildes(t))) return [];
  const hallados: { en: number; hasta: number; nombre: string }[] = [];
  for (const re of [TRAS_NOMBRE, ENTRE_COMILLAS, SUELTO]) {
    for (const m of t.matchAll(re)) {
      const crudo = m[1]!;
      const en = m.index + m[0].lastIndexOf(crudo);
      const hasta = en + crudo.length;
      // «prueba ia.txt» ya se tomó entero: su «ia.txt» suelto no es otro archivo.
      if (hallados.some((h) => en < h.hasta && hasta > h.en)) continue;
      const nombre = nombreArchivoChat(crudo);
      if (nombre) hallados.push({ en, hasta, nombre });
    }
  }
  return [...new Set(hallados.sort((a, b) => a.en - b.en).map((h) => h.nombre))].slice(0, 10);
}

const extension = (n: string): string => /\.([A-Za-z0-9]{1,10})$/.exec(n)?.[1]?.toLowerCase() ?? '';

/** Lo que se le recuerda al modelo cuando el mensaje pide archivos con nombre; null si no pide. */
export function recordatorioArchivos(texto: unknown): string | null {
  const n = archivosPedidos(texto);
  if (n.length === 0) return null;
  const cercas = n.map((x) => `\`\`\`${extension(x)} ${x}`).join(' y ');
  return `La persona pide ${n.length === 1 ? 'este archivo' : 'estos archivos'}: ${n.map((x) => `«${x}»`).join(', ')}. Eso es el NOMBRE, no el contenido: escribe cada uno en un bloque que empiece exactamente así: ${cercas}. Dentro va solo el contenido pedido, sin repetir el nombre.`;
}

/**
 * Nombre y contenido definitivos de un bloque que llegó sin nombre, cuando la persona pidió un solo
 * archivo y la respuesta trae un solo bloque. Si el modelo escribió el nombre como primera línea del
 * contenido, se quita.
 */
export function nombrarBloquePedido(
  pregunta: unknown,
  bloques: readonly { archivo?: string | undefined; codigo: string; lenguaje?: string }[],
): { archivo: string; codigo: string } | null {
  const pedidos = archivosPedidos(pregunta);
  if (pedidos.length !== 1 || bloques.length !== 1) return null;
  const archivo = pedidos[0]!;
  const b = bloques[0]!;
  if (b.archivo !== undefined && b.archivo !== archivo) return null;
  // «echo hola > notas.txt» es una orden para crearlo, no el archivo.
  const ordenes = /^(?:sh|bash|zsh|shell|console|ps1?|powershell|pwsh|bat|batch|cmd)$/i;
  if (ordenes.test(b.lenguaje ?? '') && !/^(?:sh|ps1|bat|cmd)$/.test(extension(archivo)))
    return null;
  const lineas = b.codigo.split('\n');
  const limpia = lineas[0]!
    .replace(/^\s*(?:#|\/\/|--|;)?\s*/, '')
    .replace(/["'`«»:*\s]+$/g, '')
    .replace(/^["'`«»*]+/, '');
  if (lineas.length > 1 && limpia.toLowerCase() === archivo.toLowerCase()) {
    const resto = lineas.slice(1);
    while (resto.length > 1 && resto[0]!.trim() === '') resto.shift();
    return { archivo, codigo: resto.join('\n') };
  }
  return { archivo, codigo: b.codigo };
}
