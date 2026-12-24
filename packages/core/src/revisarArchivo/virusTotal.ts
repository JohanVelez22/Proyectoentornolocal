import { leerAcotado } from '../ia/http';
import { categoriaVirusTotal, nombreLimpio } from './antivirus';
import type {
  CategoriaAmenaza,
  DatosVirusTotal,
  DeteccionMotor,
  FirmaVirusTotal,
  MotivoFalloVirusTotal,
} from './tipos';

/**
 * Cliente mínimo de la API v3 de VirusTotal. Solo habla con `www.virustotal.com` (o una dirección
 * de subida de `*.virustotal.com` que la propia API entregue), con plazo, cancelable y SIN seguir
 * redirecciones: la clave va en la cabecera `x-apikey` y nunca debe llegar a otro sitio. La clave
 * nunca se devuelve ni aparece en un error.
 */

export const API_VIRUSTOTAL = 'https://www.virustotal.com/api/v3';
/** Página pública de un archivo por su huella (solo viaja la huella). */
export const paginaVirusTotal = (sha256: string): string =>
  `https://www.virustotal.com/gui/file/${sha256}`;
export const PAGINA_SUBIR_VIRUSTOTAL = 'https://www.virustotal.com/gui/home/upload';

export const PLAZO_VIRUSTOTAL_MS = 20_000;
/** Subir puede tardar (hasta 650 MB). */
export const PLAZO_SUBIDA_MS = 15 * 60_000;
const MAX_CUERPO = 4 * 1024 * 1024;
const MAX_DETECCIONES = 100;

export type FetchVirusTotal = (url: string, init: RequestInit) => Promise<Response>;

export type RespuestaVt =
  | { ok: true; estado: number; json: unknown }
  | { ok: false; motivo: MotivoFalloVirusTotal; estado?: number };

const HUELLA = /^[0-9a-f]{64}$/;
export const esHuella = (v: unknown): v is string => typeof v === 'string' && HUELLA.test(v);

/** Un id de análisis de VirusTotal (base64 sin relleno raro). */
export const esIdAnalisis = (v: unknown): v is string =>
  typeof v === 'string' && /^[A-Za-z0-9_=-]{8,200}$/.test(v);

/** ¿Es una dirección de VirusTotal a la que se puede mandar la clave? Solo https y su dominio. */
export function urlDeVirusTotal(v: unknown): string | null {
  if (typeof v !== 'string' || v.length > 4096) return null;
  try {
    const u = new URL(v);
    if (u.protocol !== 'https:' || u.username || u.password || u.port) return null;
    const h = u.hostname.toLowerCase();
    return h === 'virustotal.com' || h.endsWith('.virustotal.com') ? u.toString() : null;
  } catch {
    return null;
  }
}

/** Estado HTTP → motivo esperado. 404 no es un fallo: VirusTotal no conoce el archivo. */
export function motivoDeEstado(estado: number): MotivoFalloVirusTotal {
  if (estado === 401 || estado === 403) return 'claveInvalida';
  if (estado === 429) return 'cuota';
  return 'respuestaRara';
}

/** Una petición con plazo, cancelable y sin redirecciones. Nunca lanza: devuelve un motivo. */
export async function pedirVirusTotal(o: {
  url: string;
  metodo: 'GET' | 'POST';
  clave: string;
  cuerpo?: FormData;
  senal?: AbortSignal;
  plazoMs: number;
  fetchImpl: FetchVirusTotal;
}): Promise<RespuestaVt> {
  const url = urlDeVirusTotal(o.url);
  if (!url) return { ok: false, motivo: 'respuestaRara' };
  const ctl = new AbortController();
  let porPlazo = false;
  const plazo = setTimeout(() => {
    porPlazo = true;
    ctl.abort();
  }, o.plazoMs);
  const cortar = (): void => ctl.abort();
  if (o.senal?.aborted) ctl.abort();
  o.senal?.addEventListener('abort', cortar, { once: true });
  const abortado = (): RespuestaVt => ({ ok: false, motivo: porPlazo ? 'plazo' : 'cancelado' });
  try {
    let r: Response;
    try {
      r = await o.fetchImpl(url, {
        method: o.metodo,
        headers: { accept: 'application/json', 'x-apikey': o.clave },
        ...(o.cuerpo ? { body: o.cuerpo } : {}),
        redirect: 'manual',
        signal: ctl.signal,
      });
    } catch {
      return ctl.signal.aborted ? abortado() : { ok: false, motivo: 'sinRed' };
    }
    let texto: string | null;
    try {
      texto = await leerAcotado(r, MAX_CUERPO);
    } catch {
      return ctl.signal.aborted ? abortado() : { ok: false, motivo: 'sinRed' };
    }
    if (r.status === 404) return { ok: true, estado: 404, json: null };
    if (!r.ok) return { ok: false, motivo: motivoDeEstado(r.status), estado: r.status };
    if (texto === null) return { ok: false, motivo: 'respuestaRara', estado: r.status };
    try {
      return { ok: true, estado: r.status, json: JSON.parse(texto) as unknown };
    } catch {
      return { ok: false, motivo: 'respuestaRara', estado: r.status };
    }
  } finally {
    clearTimeout(plazo);
    o.senal?.removeEventListener('abort', cortar);
  }
}

const obj = (v: unknown): Record<string, unknown> | null =>
  v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
const num = (v: unknown): number =>
  typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;
const numONulo = (v: unknown): number | null =>
  typeof v === 'number' && Number.isFinite(v) ? v : null;
const texto = (v: unknown, max = 200): string | null => {
  if (typeof v !== 'string') return null;
  const t = nombreLimpio(v, max);
  return t === '' ? null : t;
};

function firmaDe(v: unknown): FirmaVirusTotal | null {
  const f = obj(v);
  if (!f) return null;
  const r: FirmaVirusTotal = {
    verificado: texto(f['verified']),
    firmante: texto(f['signers'], 300),
    producto: texto(f['product']),
    editor: texto(f['publisher']) ?? texto(f['copyright']),
  };
  return r.verificado || r.firmante || r.producto || r.editor ? r : null;
}

/**
 * Lo útil de `GET /files/{sha256}` (`data.attributes`). Devuelve null si no tiene la forma
 * esperada. Todo texto se limpia y se acota: viene de fuera.
 */
export function interpretarArchivoVirusTotal(json: unknown): DatosVirusTotal | null {
  const a = obj(obj(obj(json)?.['data'])?.['attributes']);
  if (!a) return null;
  const s = obj(a['last_analysis_stats']);
  if (!s) return null;
  const estadisticas = {
    malicioso: num(s['malicious']),
    sospechoso: num(s['suspicious']),
    inofensivo: num(s['harmless']),
    sinDetectar: num(s['undetected']),
    total: 0,
  };
  estadisticas.total =
    estadisticas.malicioso +
    estadisticas.sospechoso +
    estadisticas.inofensivo +
    estadisticas.sinDetectar +
    num(s['type-unsupported']) +
    num(s['timeout']) +
    num(s['failure']) +
    num(s['confirmed-timeout']);
  const detecciones: DeteccionMotor[] = [];
  const resultados = obj(a['last_analysis_results']);
  for (const [k, v] of Object.entries(resultados ?? {})) {
    const e = obj(v);
    const cat = e?.['category'];
    if (cat !== 'malicious' && cat !== 'suspicious') continue;
    detecciones.push({
      motor: texto(e?.['engine_name'], 80) ?? nombreLimpio(k, 80),
      categoria: cat,
      resultado: texto(e?.['result']),
    });
  }
  detecciones.sort(
    (x, y) =>
      (x.categoria === y.categoria ? 0 : x.categoria === 'malicious' ? -1 : 1) ||
      x.motor.localeCompare(y.motor),
  );
  const pc = obj(a['popular_threat_classification']);
  const categorias: { categoria: CategoriaAmenaza; votos: number }[] = [];
  for (const c of Array.isArray(pc?.['popular_threat_category'])
    ? (pc['popular_threat_category'] as unknown[])
    : []) {
    const o = obj(c);
    const v = texto(o?.['value'], 40);
    if (!v) continue;
    const categoria = categoriaVirusTotal(v);
    const ya = categorias.find((x) => x.categoria === categoria);
    if (ya) ya.votos += num(o?.['count']);
    else categorias.push({ categoria, votos: num(o?.['count']) });
  }
  categorias.sort((x, y) => y.votos - x.votos);
  const familias = (
    Array.isArray(pc?.['popular_threat_name']) ? (pc['popular_threat_name'] as unknown[]) : []
  )
    .map((f) => texto(obj(f)?.['value'], 60))
    .filter((f): f is string => f !== null)
    .slice(0, 5);
  const fecha = (v: unknown): number | null => {
    const n = numONulo(v);
    return n !== null && n > 0 ? n * 1000 : null;
  };
  return {
    estadisticas,
    detecciones: detecciones.slice(0, MAX_DETECCIONES),
    etiqueta: texto(pc?.['suggested_threat_label'], 120),
    categorias: categorias.slice(0, 6),
    familias,
    nombre: texto(a['meaningful_name']),
    tipo: texto(a['type_description'], 80),
    primeraVez: fecha(a['first_submission_date']),
    ultimoAnalisis: fecha(a['last_analysis_date']),
    reputacion: numONulo(a['reputation']),
    firma: firmaDe(a['signature_info']),
  };
}

/** `data.id` de la respuesta de una subida (el análisis que hay que consultar). */
export function idAnalisisDe(json: unknown): string | null {
  const id = obj(obj(json)?.['data'])?.['id'];
  return esIdAnalisis(id) ? id : null;
}

/** Estado de `GET /analyses/{id}`. */
export function estadoAnalisisDe(json: unknown): 'enCola' | 'analizando' | 'terminado' | null {
  const e = obj(obj(obj(json)?.['data'])?.['attributes'])?.['status'];
  if (e === 'completed') return 'terminado';
  if (e === 'in-progress') return 'analizando';
  if (e === 'queued') return 'enCola';
  return null;
}
