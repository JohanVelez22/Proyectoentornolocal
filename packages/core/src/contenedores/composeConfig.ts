import path from 'node:path';

/**
 * Revisión de `compose config --format json` (G3a): el JSON ya trae resueltas la interpolación, el
 * .env, los `include` y los `extends`, así que lo que se revisa es lo que compose va a ejecutar.
 * Aquí solo se interpreta texto: no se ejecuta nada ni se toca el disco.
 */

const RE_SERVICIO = /^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,63}$/;

export function servicioComposeValido(v: unknown): v is string {
  return typeof v === 'string' && RE_SERVICIO.test(v);
}

/** Qué pide el archivo que conviene saber antes de levantarlo (en el orden en que se muestran). */
export const AVISOS_COMPOSE = [
  'socket',
  'privilegiado',
  'montaje_fuera',
  'cap_add',
  'dispositivos',
  'security_opt',
  'red_host',
  'pid_host',
  'ipc_host',
  'userns_host',
  'build_ssh',
  'build_fuera',
  'archivo_fuera',
] as const;
export type AvisoCompose = (typeof AVISOS_COMPOSE)[number];

/** Lo que dice `compose config --format json` del proyecto. */
export interface RevisionCompose {
  /** Servicios del archivo ya resuelto (interpolación, .env, include y extends). */
  servicios: string[];
  /** Servicios que declaran `provider`: compose ejecutaría en este equipo un programa del proyecto. */
  proveedores: string[];
  /** Lo que sale de lo normal (sin repetir, en el orden de `AVISOS_COMPOSE`). */
  avisos: AvisoCompose[];
}

type Json = Record<string, unknown>;
const esObjeto = (v: unknown): v is Json =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const lista = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const texto = (v: unknown): string => (typeof v === 'string' ? v : '');
const vacio = (v: unknown): boolean =>
  v === undefined ||
  v === null ||
  v === false ||
  (Array.isArray(v) && v.length === 0) ||
  (esObjeto(v) && Object.keys(v).length === 0);

/** Socket o tubería del motor (Unix, Podman o la tubería con nombre de Windows). */
const RE_SOCKET =
  /docker\.sock|podman\.sock|\/run\/docker|\/run\/podman|docker_engine|[\\/]\.[\\/]pipe[\\/]/i;
/** Referencia remota (URL o git) en un contexto de construcción: no es una carpeta del proyecto. */
const RE_REMOTO = /^(?:[a-z][a-z0-9+.-]*:\/\/|git@|github\.com[/:])/i;
/** Ruta con pinta de absoluta en cualquier sistema (`/x`, `\x`, `C:\x`, `C:/x`). */
const RE_PARECE_ABSOLUTA = /^(?:[A-Za-z]:[\\/]|[\\/])/;
/** Contextos adicionales que no son rutas: imágenes, otros servicios o destinos. */
const RE_CONTEXTO_NO_RUTA = /^(?:docker-image|oci-layout|target|service):/i;

/**
 * ¿Está la ruta dentro de la carpeta del proyecto (o es ella)? Las relativas se miden desde la
 * carpeta; `~`, una ruta absoluta de otro sistema o una URL cuentan como fuera. Es una
 * comparación de texto: no sigue enlaces simbólicos.
 */
function dentroDelProyecto(carpeta: string, ruta: string): boolean {
  if (ruta === '' || ruta.startsWith('~') || RE_REMOTO.test(ruta)) return false;
  // Una ruta absoluta que este sistema no entiende como tal (p. ej. `C:\x` en Linux) es de fuera.
  if (RE_PARECE_ABSOLUTA.test(ruta) && !path.isAbsolute(ruta)) return false;
  const r = path.relative(carpeta, path.resolve(carpeta, ruta));
  return r === '' || (r !== '..' && !r.startsWith('..' + path.sep) && !path.isAbsolute(r));
}

/** Lo que parece una ruta (y no el nombre de un volumen) en la sintaxis corta de un montaje. */
const parecePath = (s: string): boolean => /^(?:[/\\.~]|[A-Za-z]:[\\/])/.test(s);

/** Montaje normalizado: la sintaxis larga ya viene así de `config`; la corta se interpreta por si acaso. */
function montajeDe(v: unknown): { tipo: string; origen: string } | null {
  if (esObjeto(v)) {
    const origen = texto(v['source']);
    const tipo = texto(v['type']) || (parecePath(origen) ? 'bind' : 'volume');
    return { tipo, origen };
  }
  if (typeof v !== 'string') return null;
  const m = /^((?:[A-Za-z]:[\\/])?[^:]*):/.exec(v);
  const origen = m?.[1] ?? '';
  return { tipo: parecePath(origen) ? 'bind' : 'volume', origen };
}

function avisosDelServicio(s: Json, carpeta: string, av: Set<AvisoCompose>): void {
  for (const crudo of lista(s['volumes'])) {
    const m = montajeDe(crudo);
    if (!m) continue;
    if (m.tipo === 'npipe' || (m.tipo === 'bind' && RE_SOCKET.test(m.origen))) av.add('socket');
    if (m.tipo === 'bind' && !dentroDelProyecto(carpeta, m.origen)) av.add('montaje_fuera');
  }
  if (s['privileged'] === true || texto(s['privileged']).toLowerCase() === 'true') {
    av.add('privilegiado');
  }
  if (!vacio(s['cap_add'])) av.add('cap_add');
  if (!vacio(s['devices'])) av.add('dispositivos');
  if (lista(s['security_opt']).some((o) => /unconfined|apparmor|seccomp/i.test(texto(o)))) {
    av.add('security_opt');
  }
  const host = (k: string): boolean => texto(s[k]).toLowerCase() === 'host';
  if (host('network_mode')) av.add('red_host');
  if (host('pid')) av.add('pid_host');
  if (host('ipc')) av.add('ipc_host');
  if (host('userns_mode')) av.add('userns_host');
  const b = s['build'];
  if (typeof b === 'string') {
    if (!dentroDelProyecto(carpeta, b)) av.add('build_fuera');
  } else if (esObjeto(b)) {
    if (!vacio(b['ssh'])) av.add('build_ssh');
    const ctx = texto(b['context']);
    if (ctx !== '' && !dentroDelProyecto(carpeta, ctx)) av.add('build_fuera');
    const extra = b['additional_contexts'];
    const valores = esObjeto(extra)
      ? Object.values(extra).map(texto)
      : lista(extra).map((x) => texto(x).replace(/^[^=]*=/, ''));
    for (const val of valores) {
      if (val !== '' && !RE_CONTEXTO_NO_RUTA.test(val) && !dentroDelProyecto(carpeta, val)) {
        av.add('build_fuera');
      }
    }
  }
  const ef = s['env_file'];
  for (const e of Array.isArray(ef) ? ef : ef === undefined ? [] : [ef]) {
    const ruta = esObjeto(e) ? texto(e['path']) : texto(e);
    if (ruta !== '' && !dentroDelProyecto(carpeta, ruta)) av.add('archivo_fuera');
  }
}

/** Avisos de lo que declara el archivo resuelto, por servicio y a nivel del proyecto. */
function avisosDelProyecto(json: Json, carpeta: string): AvisoCompose[] {
  const av = new Set<AvisoCompose>();
  for (const def of Object.values(esObjeto(json['services']) ? json['services'] : {})) {
    if (esObjeto(def)) avisosDelServicio(def, carpeta, av);
  }
  for (const seccion of ['secrets', 'configs']) {
    const s = json[seccion];
    for (const x of esObjeto(s) ? Object.values(s) : []) {
      const f = esObjeto(x) ? texto(x['file']) : '';
      if (f !== '' && !dentroDelProyecto(carpeta, f)) av.add('archivo_fuera');
    }
  }
  // Un volumen con nombre que en realidad enlaza una carpeta del equipo (driver local con bind).
  const vols = json['volumes'];
  for (const x of esObjeto(vols) ? Object.values(vols) : []) {
    const o = esObjeto(x) && esObjeto(x['driver_opts']) ? x['driver_opts'] : null;
    if (!o) continue;
    const device = texto(o['device']);
    if (texto(o['o']).split(',').includes('bind') && device !== '') {
      if (!dentroDelProyecto(carpeta, device)) av.add('montaje_fuera');
      if (RE_SOCKET.test(device)) av.add('socket');
    }
  }
  return AVISOS_COMPOSE.filter((a) => av.has(a));
}

/**
 * Interpreta la salida de `compose config --format json`. `carpeta` es la del proyecto (la real).
 * null si no es el JSON de un proyecto: en ese caso no se levanta ni se baja nada, no se actúa a
 * ciegas.
 */
export function interpretarConfigCompose(salida: string, carpeta: string): RevisionCompose | null {
  let json: unknown;
  try {
    json = JSON.parse(salida.trim());
  } catch {
    return null;
  }
  if (!esObjeto(json) || !esObjeto(json['services'])) return null;
  const servicios: string[] = [];
  const proveedores: string[] = [];
  for (const [nombre, def] of Object.entries(json['services'])) {
    if (servicios.length >= 100) break;
    if (!servicioComposeValido(nombre)) continue;
    servicios.push(nombre);
    if (esObjeto(def) && def['provider'] !== undefined && def['provider'] !== null) {
      proveedores.push(nombre);
    }
  }
  return { servicios, proveedores, avisos: avisosDelProyecto(json, carpeta) };
}
