import { sanear } from '../proyectos/recetas';

/**
 * Lectura de lo que devuelven las CLI de Docker y Podman para imágenes, volúmenes, uso de
 * recursos y compose (G3a). Solo interpreta texto: no lanza nada. Todo lo que llega del motor es
 * dato no confiable: se limpia, se acota y lo que no cabe en la forma esperada se descarta.
 */

export interface Imagen {
  /** Id sin el prefijo `sha256:` (corto en Docker, largo en Podman). */
  id: string;
  repositorio: string;
  etiqueta: string;
  /** `repositorio:etiqueta` listo para usarse como argumento, o null (sin nombre o inválido). */
  referencia: string | null;
  /** Bytes, o null si el motor no lo dijo. */
  tamano: number | null;
  /** Algún contenedor (también detenido) la usa: no se puede quitar. */
  enUso: boolean;
}

export interface Volumen {
  nombre: string;
  driver: string;
}

export interface UsoContenedor {
  /** Id completo del contenedor (el de la lista). */
  id: string;
  /** Porcentaje de CPU (100 = un núcleo), o null. */
  cpu: number | null;
  memoria: number | null;
  memoriaLimite: number | null;
  memoriaPct: number | null;
}

const MAX_ELEMENTOS = 1000;

/* ───────────── Texto ───────────── */

// eslint-disable-next-line no-control-regex
const RE_CONTROL = /[\u0000-\u001f\u007f\u0080-\u009f]/g;

export function textoSeguro(v: unknown, max = 200): string {
  if (typeof v !== 'string') return '';
  const t = sanear(v.replace(RE_CONTROL, '')).trim();
  return t.length > max ? t.slice(0, max) + '…' : t;
}

/** Líneas JSON de Docker (`{{json .}}`) o arreglo JSON de Podman, sin perder las entradas sanas. */
export function entradasJson(salida: string): unknown[] {
  const t = salida.trim();
  if (t.startsWith('[')) {
    try {
      const v = JSON.parse(t) as unknown;
      return Array.isArray(v) ? v.slice(0, MAX_ELEMENTOS) : [];
    } catch {
      return [];
    }
  }
  const res: unknown[] = [];
  for (const linea of t.split(/\r?\n/)) {
    if (!linea.trim().startsWith('{')) continue;
    try {
      res.push(JSON.parse(linea) as unknown);
    } catch {
      // línea dañada: se ignora
    }
    if (res.length >= MAX_ELEMENTOS) break;
  }
  return res;
}

const objeto = (x: unknown): Record<string, unknown> | null =>
  typeof x === 'object' && x !== null && !Array.isArray(x) ? (x as Record<string, unknown>) : null;

/* ───────────── Tamaños ───────────── */

const UNIDADES: Record<string, number> = {
  b: 1,
  kb: 1e3,
  mb: 1e6,
  gb: 1e9,
  tb: 1e12,
  kib: 1024,
  mib: 1024 ** 2,
  gib: 1024 ** 3,
  tib: 1024 ** 4,
};

/** "192MB", "7.5MiB", "12.3kB" → bytes; null si no se entiende. */
export function bytesDeTexto(v: unknown): number | null {
  if (typeof v === 'number') return Number.isFinite(v) && v >= 0 ? Math.round(v) : null;
  if (typeof v !== 'string') return null;
  const m = /^\s*(\d{1,15}(?:\.\d{1,6})?)\s*([a-zA-Z]{1,3})\s*$/.exec(v);
  if (!m) return null;
  const f = UNIDADES[m[2]!.toLowerCase()];
  return f === undefined ? null : Math.round(Number(m[1]) * f);
}

function porcentaje(v: unknown): number | null {
  if (typeof v === 'number') return Number.isFinite(v) && v >= 0 ? v : null;
  if (typeof v !== 'string') return null;
  const m = /^\s*(\d{1,6}(?:\.\d{1,4})?)\s*%?\s*$/.exec(v);
  return m ? Number(m[1]) : null;
}

/* ───────────── Imágenes ───────────── */

const RE_ID_IMAGEN = /^[a-f0-9]{12,64}$/;
/** Referencia `registro/repo:etiqueta`: nunca empieza con `-`, sin espacios ni metacaracteres. */
const RE_REFERENCIA = /^[a-zA-Z0-9][a-zA-Z0-9._/:@-]{0,254}$/;

export function esIdImagen(v: unknown): v is string {
  return typeof v === 'string' && RE_ID_IMAGEN.test(v);
}

export function esReferenciaImagen(v: unknown): v is string {
  return typeof v === 'string' && RE_REFERENCIA.test(v) && !v.includes('..');
}

/** Parte `repo[:etiqueta]` por el último `:` que no pertenezca a un puerto de registro. */
function partirReferencia(ref: string): { repo: string; etiqueta: string } {
  const sinDigest = ref.split('@')[0]!;
  const i = sinDigest.lastIndexOf(':');
  if (i > 0 && !sinDigest.slice(i + 1).includes('/')) {
    return { repo: sinDigest.slice(0, i), etiqueta: sinDigest.slice(i + 1) };
  }
  return { repo: sinDigest, etiqueta: '' };
}

function imagenDe(
  id: string,
  repo: string,
  etiqueta: string,
  tamano: number | null,
): Imagen | null {
  const limpio = id.replace(/^sha256:/, '').toLowerCase();
  if (!RE_ID_IMAGEN.test(limpio)) return null;
  const sinNombre = (s: string): boolean => s === '' || s === '<none>';
  const r = sinNombre(repo) ? '' : textoSeguro(repo, 255);
  const e = sinNombre(etiqueta) ? '' : textoSeguro(etiqueta, 128);
  const referencia = r && e ? `${r}:${e}` : r ? r : null;
  return {
    id: limpio,
    repositorio: r,
    etiqueta: e,
    referencia: referencia !== null && esReferenciaImagen(referencia) ? referencia : null,
    tamano,
    enUso: false,
  };
}

/** `docker images --format '{{json .}}'` o `podman images --format json`. */
export function interpretarImagenes(salida: string): Imagen[] {
  const res: Imagen[] = [];
  for (const crudo of entradasJson(salida)) {
    const o = objeto(crudo);
    if (!o) continue;
    const id = o['ID'] ?? o['Id'] ?? o['id'];
    if (typeof id !== 'string') continue;
    const tamano = bytesDeTexto(o['Size'] ?? o['size']);
    if (typeof o['Repository'] === 'string') {
      // Docker: una fila por repositorio y etiqueta.
      const i = imagenDe(id, o['Repository'], typeof o['Tag'] === 'string' ? o['Tag'] : '', tamano);
      if (i) res.push(i);
      continue;
    }
    // Podman: una entrada por imagen con todos sus nombres.
    const nombres = (Array.isArray(o['Names']) ? o['Names'] : (o['RepoTags'] ?? [])) as unknown;
    const lista = Array.isArray(nombres)
      ? nombres.filter((n): n is string => typeof n === 'string')
      : [];
    if (lista.length === 0) {
      const i = imagenDe(id, '', '', tamano);
      if (i) res.push(i);
    }
    for (const n of lista) {
      const { repo, etiqueta } = partirReferencia(n);
      const i = imagenDe(id, repo, etiqueta, tamano);
      if (i) res.push(i);
    }
  }
  return res.slice(0, MAX_ELEMENTOS);
}

/** Nombre normalizado para comparar `nginx`, `nginx:latest` y `docker.io/library/nginx:latest`. */
export function nombreCanonicoImagen(ref: string): string {
  let r = ref.split('@')[0]!.toLowerCase();
  r = r.replace(/^(?:index\.)?docker\.io\//, '').replace(/^library\//, '');
  const i = r.lastIndexOf(':');
  if (i < 0 || r.slice(i + 1).includes('/')) r += ':latest';
  return r;
}

/**
 * Marca como `enUso` las imágenes a las que apunta algún contenedor (el nombre de la imagen del
 * contenedor, o su id si ya no tiene nombre). Es una ayuda para la pantalla: lo definitivo lo
 * decide el motor, porque nunca se quita con `--force`.
 */
export function marcarUsoImagenes(imagenes: Imagen[], imagenesDeContenedores: string[]): Imagen[] {
  const nombres = new Set<string>();
  const ids: string[] = [];
  for (const im of imagenesDeContenedores) {
    const t = im
      .trim()
      .toLowerCase()
      .replace(/^sha256:/, '');
    if (RE_ID_IMAGEN.test(t)) ids.push(t);
    else nombres.add(nombreCanonicoImagen(t));
  }
  return imagenes.map((i) => ({
    ...i,
    enUso:
      (i.referencia !== null && nombres.has(nombreCanonicoImagen(i.referencia))) ||
      ids.some((x) => i.id.startsWith(x) || x.startsWith(i.id)),
  }));
}

/* ───────────── Volúmenes ───────────── */

/** `docker volume ls --format '{{json .}}'` o `podman volume ls --format json`. */
export function interpretarVolumenes(salida: string): Volumen[] {
  const res: Volumen[] = [];
  for (const crudo of entradasJson(salida)) {
    const o = objeto(crudo);
    const nombre = textoSeguro(o?.['Name'] ?? o?.['name'], 255);
    if (!o || nombre === '') continue;
    res.push({ nombre, driver: textoSeguro(o['Driver'] ?? o['driver'], 40) });
  }
  return res;
}

/* ───────────── Uso de CPU y memoria ───────────── */

/**
 * `docker stats --no-stream --format '{{json .}}'` o `podman stats --no-stream --format json`.
 * El id de la salida puede ser corto: `completar` lo lleva al id completo de la lista (o lo
 * descarta si ya no existe).
 */
export function interpretarUso(
  salida: string,
  completar: (id: string) => string | null,
): UsoContenedor[] {
  const res: UsoContenedor[] = [];
  for (const crudo of entradasJson(salida)) {
    const o = objeto(crudo);
    if (!o) continue;
    const idCrudo = o['ID'] ?? o['Id'] ?? o['id'] ?? o['Container'];
    const id = typeof idCrudo === 'string' ? completar(idCrudo) : null;
    if (!id) continue;
    const mem = o['MemUsage'] ?? o['mem_usage'];
    const [uso, limite] = typeof mem === 'string' ? mem.split('/') : [undefined, undefined];
    res.push({
      id,
      cpu: porcentaje(o['CPUPerc'] ?? o['cpu_percent'] ?? o['CPU']),
      memoria: bytesDeTexto(uso),
      memoriaLimite: bytesDeTexto(limite),
      memoriaPct: porcentaje(o['MemPerc'] ?? o['mem_percent']),
    });
  }
  return res;
}

/* ───────────── Puertos web ───────────── */

/** Puertos de contenedor que casi siempre sirven una página (con TLS: 443 y 8443). */
const PUERTOS_WEB = new Set([80, 3000, 3001, 4000, 4200, 5000, 5173, 8000, 8008, 8080, 8081, 8082]);
const PUERTOS_WEB_TLS = new Set([443, 8443]);
const IP_LOCAL = new Set(['', '0.0.0.0', '[::]', '127.0.0.1', '[::1]']);
const RE_PUBLICACION = /^(?:(\[[0-9a-fA-F:]+\]|[0-9.]+):)?(\d{1,5})->(\d{1,5})\/tcp$/;

/**
 * Direcciones `http(s)://localhost:puerto` de los puertos publicados que parecen páginas: solo
 * TCP, un solo puerto (no rangos), accesibles desde este equipo y de un puerto web conocido.
 */
export function enlacesWeb(puertos: string[]): string[] {
  const res = new Set<string>();
  for (const p of puertos) {
    const m = RE_PUBLICACION.exec(p);
    if (!m || !IP_LOCAL.has(m[1] ?? '')) continue;
    const host = Number(m[2]);
    const cont = Number(m[3]);
    if (host < 1 || host > 65535) continue;
    if (PUERTOS_WEB.has(cont)) res.add(`http://localhost:${host}`);
    else if (PUERTOS_WEB_TLS.has(cont)) res.add(`https://localhost:${host}`);
  }
  return [...res].slice(0, 5);
}
