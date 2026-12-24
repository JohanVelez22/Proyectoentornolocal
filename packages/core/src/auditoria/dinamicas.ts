import type { OpcionesSonda, RespuestaSonda, TipoHallazgoAuditoria } from './tipos';

export interface CasoDinamico {
  tipo: TipoHallazgoAuditoria;
  donde: string;
  detalle?: string;
}

type Sonda = (ruta: string, o: OpcionesSonda) => Promise<RespuestaSonda>;

/** Archivos que nunca deberían servirse por la web, con cómo se reconoce que es ese archivo y no una
 * página cualquiera (muchos sitios responden la portada a todo). */
const EXPUESTOS: readonly { ruta: string; es: RegExp }[] = [
  { ruta: '/.env', es: /^\s*(?:#.*\r?\n\s*)*[A-Z][A-Z0-9_]+\s*=/ },
  { ruta: '/.env.bak', es: /^\s*(?:#.*\r?\n\s*)*[A-Z][A-Z0-9_]+\s*=/ },
  { ruta: '/.env.save', es: /^\s*(?:#.*\r?\n\s*)*[A-Z][A-Z0-9_]+\s*=/ },
  { ruta: '/.git/HEAD', es: /^ref:\s+refs\// },
  { ruta: '/.git/config', es: /\[core\]/ },
  { ruta: '/phpinfo.php', es: /<title>[^<]*phpinfo\(\)|PHP Version/i },
  { ruta: '/config.php.bak', es: /<\?php|DB_PASSWORD|define\s*\(/ },
  { ruta: '/wp-config.php.bak', es: /<\?php|DB_PASSWORD|define\s*\(/ },
  { ruta: '/backup.sql', es: /(CREATE TABLE|INSERT INTO|DROP TABLE)/i },
  { ruta: '/database.sql', es: /(CREATE TABLE|INSERT INTO|DROP TABLE)/i },
  { ruta: '/dump.sql', es: /(CREATE TABLE|INSERT INTO|DROP TABLE)/i },
];

/** Carpetas donde el listado del servidor (Index of /) deja ver todos los archivos. */
const DIRECTORIOS: readonly string[] = [
  '/uploads/',
  '/files/',
  '/images/',
  '/img/',
  '/assets/',
  '/storage/',
];

/** Señales de un error de base de datos devuelto a la página (inyección SQL basada en errores). */
const ERRORES_SQL =
  /(SQL syntax|mysqli?|mysql_|PDOException|PostgreSQL|pg_query|SQLite3|SQLSTATE|ORA-\d{5}|Microsoft OLE DB|ODBC|Unclosed quotation mark|you have an error in your sql)/i;

/** Marca inofensiva para ver si la página devuelve lo que le mandan sin escaparlo (XSS reflejado). */
const MARCA_XSS = 'wolf7q<audit>';

const texto = (r: RespuestaSonda): string => r.cuerpo ?? '';
const respondio = (r: RespuestaSonda): boolean => r.fallo === null && r.codigo !== null;

/** Pide cada archivo sensible; si responde 200 y su contenido lo confirma, es un hallazgo. */
export async function archivosExpuestos(sonda: Sonda, senal: AbortSignal): Promise<CasoDinamico[]> {
  const casos: CasoDinamico[] = [];
  for (const { ruta, es } of EXPUESTOS) {
    if (senal.aborted) break;
    const r = await sonda(ruta, { senal }).catch(() => null);
    if (r && r.codigo === 200 && es.test(texto(r)))
      casos.push({ tipo: 'archivo_expuesto', donde: ruta });
  }
  return casos;
}

export async function listadoDirectorios(
  sonda: Sonda,
  senal: AbortSignal,
): Promise<CasoDinamico[]> {
  const casos: CasoDinamico[] = [];
  for (const ruta of DIRECTORIOS) {
    if (senal.aborted) break;
    const r = await sonda(ruta, { senal }).catch(() => null);
    if (r && r.codigo === 200 && /<title>\s*Index of \/|<h1>\s*Index of \//i.test(texto(r)))
      casos.push({ tipo: 'listado_directorios', donde: ruta });
  }
  return casos;
}

/** Añade una comilla a un parámetro y mira si el sitio devuelve un error de base de datos. */
export async function sqlError(sonda: Sonda, senal: AbortSignal): Promise<CasoDinamico[]> {
  const base = await sonda('/', { senal }).catch(() => null);
  if (!base || !respondio(base) || ERRORES_SQL.test(texto(base))) return []; // ya salía error sin tocar nada
  const r = await sonda('/', { consulta: { id: "1'" }, senal }).catch(() => null);
  if (r && respondio(r) && ERRORES_SQL.test(texto(r)))
    return [
      {
        tipo: 'sql_error',
        donde: "/?id=1'",
        detalle: 'La página devolvió un error de base de datos.',
      },
    ];
  return [];
}

/** Manda una marca con `<>` en la consulta y mira si vuelve sin escapar en el HTML. */
export async function xssReflejado(sonda: Sonda, senal: AbortSignal): Promise<CasoDinamico[]> {
  const r = await sonda('/', { consulta: { q: MARCA_XSS }, senal }).catch(() => null);
  if (r && respondio(r) && texto(r).includes(MARCA_XSS))
    return [
      {
        tipo: 'xss_reflejado',
        donde: '/?q=…',
        detalle: 'La marca con «<>» volvió sin escapar en la página.',
      },
    ];
  return [];
}

/** Lee la respuesta de la portada: cabeceras de seguridad que faltan, cookies flojas, versión a la vista. */
export function cabecerasYcookies(portada: RespuestaSonda, esHttps: boolean): CasoDinamico[] {
  const casos: CasoDinamico[] = [];
  if (!respondio(portada)) return casos;
  const c = portada.cabeceras;
  const falta = (nombre: string): boolean => !(nombre in c);

  // Cabeceras de seguridad que deberían venir.
  const faltan: string[] = [];
  if (falta('x-content-type-options')) faltan.push('X-Content-Type-Options');
  if (falta('x-frame-options') && falta('content-security-policy'))
    faltan.push('X-Frame-Options / Content-Security-Policy');
  if (falta('content-security-policy')) faltan.push('Content-Security-Policy');
  if (falta('referrer-policy')) faltan.push('Referrer-Policy');
  if (esHttps && falta('strict-transport-security')) faltan.push('Strict-Transport-Security');
  for (const f of faltan) casos.push({ tipo: 'sin_cabeceras', donde: '/', detalle: f });

  // Cookies sin las defensas básicas.
  const cookie = c['set-cookie'];
  if (cookie) {
    const b = cookie.toLowerCase();
    const flojas: string[] = [];
    if (!b.includes('httponly')) flojas.push('HttpOnly');
    if (esHttps && !b.includes('secure')) flojas.push('Secure');
    if (!b.includes('samesite')) flojas.push('SameSite');
    if (flojas.length)
      casos.push({ tipo: 'cookie_insegura', donde: '/', detalle: flojas.join(', ') });
  }

  // Versión exacta del servidor o del lenguaje a la vista.
  for (const h of ['server', 'x-powered-by']) {
    const v = c[h];
    if (v && /\d/.test(v))
      casos.push({ tipo: 'revela_version', donde: '/', detalle: `${h}: ${v}`.slice(0, 200) });
  }
  return casos;
}
