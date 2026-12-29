/**
 * Qué archivos importan para una petición. Un modelo pequeño, con solo la lista de archivos, suele
 * anunciar «voy a buscar…» y parar ahí sin pedir ninguno: dándole de entrada los que tienen que ver,
 * puede ponerse a cambiarlos directamente. Es una búsqueda por palabras; no usa ningún modelo.
 */
export interface ArchivoRelevante {
  ruta: string;
  /** Líneas (desde 1) donde aparecen las palabras de la petición. */
  lineas: number[];
}

const sinTildes = (t: string): string =>
  t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/** Palabras que están en cualquier petición y no dicen de qué archivo se habla. */
const VACIAS = new Set(
  (
    'para como este esta estos estas esos esas quiero quiera necesito tenga tener hacer haga haz pagina ' +
    'sitio proyecto archivo archivos codigo todo todos toda todas donde cuando sobre desde hasta entre ' +
    'cambie cambia cambiar agregue agrega agregar corrija corrige corregir ponga pon poner busque busca ' +
    'buscar arregle arregla arreglar que los las del con una unos unas por sus mas muy pero sea sean vea ' +
    'the and for with this that from into page file files code please add change make fix should want need'
  ).split(' '),
);

/** Lo que se dice al hablar del aspecto: interesan los estilos y la plantilla general. */
const ASPECTO =
  /\b(color|colou?rs?|fondo|background|estilos?|style|disen|design|moderno|modern|menu|nav|boton|button|esquinas|bordes?|border|fuente|font|letra|tamano|size|cabecera|header|pie|footer|css|oscuro|dark|responsive|movil|mobile|animacion)/;
const ESTILO = /\.(css|scss|sass|less)$/i;
const PLANTILLA =
  /(^|\/)(layouts?\/[^/]+|app|main|base|_?layout|header|cabecera|footer|navbar|nav|index|inicio|home|welcome)\.(blade\.php|php|html?|vue|jsx|tsx|svelte|twig|astro|jinja2?)$/i;
const RUTAS = /(^|\/)(routes\/web\.php|urls\.py|routes\.rb)$/i;
/** No se cambian a mano o casi nunca son lo que se pide. */
const RUIDO =
  /(^|\/)(migrations?|tests?|__tests__|seeders|factories|lang|locales?|dist|build|docs?)\/|\.min\.|(^|\/)(package-lock|composer|package|tsconfig[^/]*)\.json$|\.(lock|md|txt|svg|map)$/i;

export function palabrasDe(peticion: string): string[] {
  const todas = sinTildes(peticion).match(/[a-z0-9_]{3,40}/g) ?? [];
  return [...new Set(todas)].filter((p) => !VACIAS.has(p)).slice(0, 40);
}

const MAX_LEIDOS = 500;
const MAX_CARACTERES = 4_000_000;

export async function archivosRelevantes(
  peticion: string,
  rutas: readonly string[],
  leer: (ruta: string) => Promise<string | null>,
  maximo: number,
): Promise<ArchivoRelevante[]> {
  const palabras = palabrasDe(peticion);
  const texto = sinTildes(peticion);
  const aspecto = ASPECTO.test(texto);
  // Sin el plural: «botones» encuentra «boton».
  const raices = palabras.map((p) => (p.length > 5 ? p.replace(/(es|s)$/, '') : p));
  const orden = [...rutas].sort((a, b) => Number(RUIDO.test(a)) - Number(RUIDO.test(b)));
  const vistos: { ruta: string; de: Set<number>; enRuta: Set<number>; lineas: number[] }[] = [];
  const veces = raices.map(() => 0);
  let leidos = 0;
  for (const ruta of orden.slice(0, MAX_LEIDOS)) {
    if (leidos > MAX_CARACTERES) break;
    const c = await leer(ruta).catch(() => null);
    if (c === null) continue;
    leidos += c.length;
    const r = sinTildes(ruta);
    const de = new Set<number>();
    const enRuta = new Set<number>();
    const lineas: number[] = [];
    raices.forEach((p, i) => r.includes(p) && enRuta.add(i));
    for (const [n, l] of sinTildes(c).split('\n').entries()) {
      let si = false;
      raices.forEach((p, i) => {
        if (!l.includes(p)) return;
        de.add(i);
        si = true;
      });
      if (si && lineas.length < 60) lineas.push(n + 1);
    }
    for (const i of new Set([...de, ...enRuta])) veces[i]!++;
    vistos.push({ ruta, de, enRuta, lineas });
  }
  // Una palabra que está en todas partes no distingue a ningún archivo.
  const peso = (i: number): number => 1 / Math.sqrt(Math.max(1, veces[i]!));
  return vistos
    .map((v) => {
      let nota = 0;
      for (const i of v.de) nota += peso(i);
      for (const i of v.enRuta) nota += 2 * peso(i);
      if (texto.includes(sinTildes(v.ruta))) nota += 20;
      else if (texto.includes(sinTildes(v.ruta.split('/').pop()!))) nota += 10;
      if (aspecto && ESTILO.test(v.ruta)) nota += 1;
      if (PLANTILLA.test(v.ruta)) nota += aspecto ? 0.8 : 0.4;
      if (RUTAS.test(v.ruta)) nota += 0.3;
      if (RUIDO.test(v.ruta)) nota *= 0.25;
      return { ruta: v.ruta, lineas: v.lineas, nota };
    })
    .filter((v) => v.nota > 0.25)
    .sort((a, b) => b.nota - a.nota || a.ruta.length - b.ruta.length)
    .slice(0, maximo)
    .map(({ ruta, lineas }) => ({ ruta, lineas }));
}

/**
 * Lo que cabe de un archivo: entero o, si es largo, su principio y los trozos donde está lo que se
 * busca. Las líneas van tal cual, porque el modelo tiene que copiarlas para cambiarlas.
 */
export function extracto(texto: string, lineas: readonly number[], maximo: number): string {
  if (texto.length <= maximo) return texto;
  const todas = texto.split('\n');
  const elegidas = new Set<number>();
  let total = 0;
  const meter = (n: number): boolean => {
    if (n < 1 || n > todas.length || elegidas.has(n)) return true;
    const largo = todas[n - 1]!.length + 1;
    if (total + largo > maximo) return false;
    total += largo;
    elegidas.add(n);
    return true;
  };
  for (const n of lineas) for (let k = n - 4; k <= n + 8; k++) if (!meter(k)) break;
  for (let n = 1; n <= todas.length && meter(n); n++);
  const orden = [...elegidas].sort((a, b) => a - b);
  let r = '';
  let anterior = 0;
  for (const n of orden) {
    if (n !== anterior + 1) r += `(lines ${anterior + 1}-${n - 1} not shown)\n`;
    r += `${todas[n - 1]!}\n`;
    anterior = n;
  }
  if (anterior < todas.length) r += `(lines ${anterior + 1}-${todas.length} not shown)\n`;
  return r;
}
