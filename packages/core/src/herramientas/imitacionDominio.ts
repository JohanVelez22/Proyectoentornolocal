/**
 * Detección local de dominios que imitan a otro (QA 0.2.2, H-02). Es heurística y pura: sin red,
 * sin listas descargadas. Sirve para avisar, nunca para dar por bueno un enlace.
 *
 * - Dominio registrable («el dominio real», eTLD+1): `paypa1.com.login-seguro.xyz` → `login-seguro.xyz`.
 *   Sin la Public Suffix List completa: los sufijos de dos niveles más comunes (`com.co`, `co.uk`…)
 *   se reconocen por forma (segundo nivel genérico + código de país de dos letras).
 * - Imitación de marca: una marca conocida en un subdominio de OTRO dominio, escrita con cifras en
 *   lugar de letras (`paypa1`, `g00gle`) o pegada a otras palabras en el dominio real
 *   (`paypal-seguro.com`). El dominio oficial y los de país con el nombre exacto no se marcan.
 * - TLD poco común: dominios de nivel superior muy usados en campañas de engaño (`.xyz`, `.top`…).
 */

/** Segundos niveles genéricos bajo un código de país (`com.co`, `co.uk`, `gob.mx`…). */
const SEGUNDO_NIVEL_GENERICO = new Set([
  'com',
  'co',
  'net',
  'org',
  'gov',
  'gob',
  'edu',
  'ac',
  'or',
  'ne',
  'go',
  'mil',
  'nom',
]);

/** Dominio registrable (eTLD+1) de un nombre ASCII en minúsculas; null para IP o nombre suelto. */
export function dominioRegistrable(hostAscii: string): string | null {
  const h = hostAscii.toLowerCase().replace(/\.$/, '');
  if (h === '' || h.startsWith('[') || /^\d{1,3}(\.\d{1,3}){3}$/.test(h)) return null;
  const et = h.split('.');
  if (et.length < 2) return null;
  const tld = et[et.length - 1]!;
  const segundo = et[et.length - 2]!;
  const sufijoDoble = tld.length === 2 && SEGUNDO_NIVEL_GENERICO.has(segundo);
  const n = sufijoDoble ? 3 : 2;
  if (et.length < n) return null;
  return et.slice(-n).join('.');
}

/** Marcas que más se imitan, con su dominio oficial. */
export const MARCAS_CONOCIDAS: Readonly<Record<string, string>> = {
  paypal: 'paypal.com',
  google: 'google.com',
  gmail: 'gmail.com',
  apple: 'apple.com',
  icloud: 'icloud.com',
  microsoft: 'microsoft.com',
  amazon: 'amazon.com',
  facebook: 'facebook.com',
  instagram: 'instagram.com',
  whatsapp: 'whatsapp.com',
  netflix: 'netflix.com',
  github: 'github.com',
  linkedin: 'linkedin.com',
  dropbox: 'dropbox.com',
  binance: 'binance.com',
  coinbase: 'coinbase.com',
  mercadolibre: 'mercadolibre.com',
  mercadopago: 'mercadopago.com',
  bancolombia: 'bancolombia.com',
  davivienda: 'davivienda.com',
  nequi: 'nequi.com.co',
  santander: 'santander.com',
  bbva: 'bbva.com',
  dhl: 'dhl.com',
  fedex: 'fedex.com',
};

/** TLD muy usados en campañas de engaño (fuentes públicas de abuso de dominios). */
const TLD_POCO_COMUNES = new Set([
  'xyz',
  'top',
  'click',
  'zip',
  'mov',
  'tk',
  'ml',
  'ga',
  'cf',
  'gq',
  'work',
  'country',
  'kim',
  'loan',
  'men',
  'review',
  'rest',
  'fit',
  'cam',
  'buzz',
  'icu',
  'sbs',
  'cfd',
  'lol',
  'quest',
]);

/** Cifras y grupos que se leen como letras (`paypa1` → `paypal`, `rn` → `m`). */
function comoLetras(t: string): string {
  return t
    .replace(/0/g, 'o')
    .replace(/1/g, 'l')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/7/g, 't')
    .replace(/8/g, 'b')
    .replace(/rn/g, 'm')
    .replace(/vv/g, 'w');
}

export type MotivoImitacion = 'marcaEnSubdominio' | 'cifrasPorLetras' | 'marcaEnOtroDominio';

export interface ImitacionDominio {
  /** Dominio oficial de la marca imitada (p. ej. `paypal.com`). */
  marca: string;
  motivos: MotivoImitacion[];
}

/** ¿El host pertenece al dominio oficial (él mismo o un subdominio)? */
const esDe = (host: string, oficial: string): boolean =>
  host === oficial || host.endsWith(`.${oficial}`);

/**
 * ¿El nombre imita a una marca conocida? null si no. `hostAscii` en minúsculas y ASCII (punycode);
 * los homógrafos con otros alfabetos los detecta ya el analizador por su lado.
 */
export function detectarImitacion(hostAscii: string): ImitacionDominio | null {
  const host = hostAscii.toLowerCase().replace(/\.$/, '');
  const registrable = dominioRegistrable(host);
  if (registrable === null) return null;
  const etiquetaReal = registrable.split('.')[0]!;
  const subdominio = host === registrable ? '' : host.slice(0, -(registrable.length + 1));
  for (const [marca, oficial] of Object.entries(MARCAS_CONOCIDAS)) {
    if (esDe(host, oficial)) continue;
    const motivos = new Set<MotivoImitacion>();
    // 1) Marca en un subdominio de otro dominio. Solo cuenta si se disfraza de dominio completo
    //    (paypal.com.login-seguro.xyz), va con cifras (paypa1.cuenta.net) o el TLD es de los poco
    //    comunes: «apple.stackexchange.com» es un subdominio normal y no se marca.
    const disfrazado = `.${comoLetras(subdominio)}.`.includes(`.${oficial}.`);
    for (const trozo of subdominio.split(/[.-]/)) {
      if (trozo === '' || comoLetras(trozo) !== marca) continue;
      const conCifras = trozo !== marca;
      if (!disfrazado && !conCifras && !tldPocoComun(host)) continue;
      motivos.add('marcaEnSubdominio');
      if (conCifras) motivos.add('cifrasPorLetras');
    }
    // 2) En el propio dominio: con cifras (paypa1.com) o pegada a otras palabras (paypal-seguro.com).
    //    El nombre exacto con otro sufijo (paypal.com.co, google.es) no se marca: suelen ser oficiales.
    if (etiquetaReal !== marca) {
      for (const trozo of etiquetaReal.split('-')) {
        if (comoLetras(trozo) !== marca) continue;
        motivos.add('marcaEnOtroDominio');
        if (trozo !== marca) motivos.add('cifrasPorLetras');
      }
    }
    if (motivos.size > 0) return { marca: oficial, motivos: [...motivos] };
  }
  return null;
}

/** ¿El TLD del host está entre los muy usados en campañas de engaño? */
export function tldPocoComun(hostAscii: string): boolean {
  const tld = hostAscii.toLowerCase().replace(/\.$/, '').split('.').pop() ?? '';
  return TLD_POCO_COMUNES.has(tld);
}
