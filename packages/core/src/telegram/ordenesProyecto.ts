/**
 * Órdenes de proyectos del control por chat (Telegram y WhatsApp), también de lista cerrada:
 *
 *   /proyectos                 los proyectos con su estado (consulta, sin PIN)
 *   /git <proyecto>            rama, cambios sin guardar y últimos commits (PIN)
 *   /captura                   una foto de la pantalla del equipo (PIN)
 *   /tunel <proyecto>          abre su enlace público y lo envía (PIN)
 *   /cerrar_tunel <proyecto>   lo cierra (PIN)
 *
 * El proyecto se compara con la lista REAL: por id, dominio o nombre exactos, sin distinguir
 * mayúsculas. Nunca se envían rutas, el contenido de un archivo ni un diff.
 */

export interface ProyectoChat {
  id: string;
  nombre: string;
  dominio: string;
  encendido: boolean;
  /** Tiene un enlace público abierto (la URL solo sale con el PIN). */
  tunel: boolean;
}

export interface GitChat {
  rama: string | null;
  /** Archivos con cambios sin guardar en un commit. */
  cambios: number;
  adelante: number;
  atras: number;
  commits: { asunto: string; autor: string; fecha: string }[];
}

export interface ProyectosChat {
  lista(): Promise<ProyectoChat[]>;
  /** null si la carpeta no usa Git. */
  git(id: string): Promise<GitChat | null>;
  /** Abre el enlace público (o devuelve el que ya hay). */
  abrirTunel(id: string): Promise<string>;
  cerrarTunel(id: string): Promise<void>;
  /** La pantalla completa en PNG o JPEG. */
  captura(): Promise<Uint8Array>;
}

export interface TextosProyectosChat {
  ayuda: string;
  titulo: string;
  vacio: string;
  encendido: string;
  apagado: string;
  conTunel: string;
  /** `{orden}` */
  faltaProyecto: string;
  /** `{nombre}` */
  desconocido: string;
  confirmarCaptura: string;
  /** `{nombre}` */
  confirmarTunel: string;
  confirmarCerrarTunel: string;
  confirmarGit: string;
  abriendoTunel: string;
  /** `{nombre}`, `{url}` */
  tunelListo: string;
  /** `{nombre}` */
  tunelCerrado: string;
  tunelSinAbrir: string;
  tunelFallo: string;
  capturaLista: string;
  capturaFallo: string;
  /** `{nombre}`, `{rama}` */
  gitTitulo: string;
  gitSinRama: string;
  /** `{nombre}` */
  gitNoRepo: string;
  /** `{n}` */
  gitCambios: string;
  gitLimpio: string;
  gitPorSubir: string;
  gitPorTraer: string;
  gitCommits: string;
}

export const ORDENES_PROYECTO = ['proyectos', 'git', 'captura', 'tunel', 'cerrar_tunel'] as const;
export type OrdenProyecto = (typeof ORDENES_PROYECTO)[number];
export const esOrdenProyecto = (n: string): n is OrdenProyecto =>
  (ORDENES_PROYECTO as readonly string[]).includes(n);

export const MAX_PROYECTOS_CHAT = 40;
export const MAX_COMMITS_CHAT = 5;

const normal = (t: string): string => t.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();

/** El proyecto pedido. Un nombre repetido no elige a ciegas: hay que usar el id o el dominio. */
export function resolverProyecto(
  lista: readonly ProyectoChat[],
  argumento: string,
): ProyectoChat | null {
  const a = normal(argumento);
  if (a === '') return null;
  const exacto = lista.find((p) => normal(p.id) === a || normal(p.dominio) === a);
  if (exacto) return exacto;
  const porNombre = lista.filter((p) => normal(p.nombre) === a);
  return porNombre.length === 1 ? porNombre[0]! : null;
}

const limpio = (t: string, max: number): string =>
  Array.from(t, (c) => (c.charCodeAt(0) < 0x20 || c.charCodeAt(0) === 0x7f ? ' ' : c))
    .join('')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);

const poner = (t: string, v: Record<string, string | number>): string =>
  Object.entries(v).reduce((a, [k, x]) => a.split(`{${k}}`).join(String(x)), t);

export function textoProyectos(lista: readonly ProyectoChat[], t: TextosProyectosChat): string {
  if (lista.length === 0) return t.vacio;
  const filas = lista.slice(0, MAX_PROYECTOS_CHAT).map((p) => {
    const extra = p.tunel ? ` · ${t.conTunel}` : '';
    return `• ${limpio(p.nombre, 48)} — ${p.id} (${p.encendido ? t.encendido : t.apagado}${extra})`;
  });
  return `${t.titulo}\n${filas.join('\n')}`;
}

export function textoGit(nombre: string, g: GitChat | null, t: TextosProyectosChat): string {
  const n = limpio(nombre, 48);
  if (g === null) return poner(t.gitNoRepo, { nombre: n });
  const filas = [
    poner(t.gitTitulo, { nombre: n, rama: g.rama ? limpio(g.rama, 80) : t.gitSinRama }),
    g.cambios > 0 ? poner(t.gitCambios, { n: g.cambios }) : t.gitLimpio,
  ];
  if (g.adelante > 0) filas.push(poner(t.gitPorSubir, { n: g.adelante }));
  if (g.atras > 0) filas.push(poner(t.gitPorTraer, { n: g.atras }));
  if (g.commits.length > 0) {
    filas.push('', t.gitCommits);
    for (const c of g.commits.slice(0, MAX_COMMITS_CHAT)) {
      filas.push(`• ${c.fecha} · ${limpio(c.autor, 30)}: ${limpio(c.asunto, 90)}`);
    }
  }
  return filas.join('\n');
}

export function textoPregunta(
  orden: OrdenProyecto,
  nombre: string,
  t: TextosProyectosChat,
): string {
  const n = limpio(nombre, 48);
  if (orden === 'captura') return t.confirmarCaptura;
  if (orden === 'tunel') return poner(t.confirmarTunel, { nombre: n });
  if (orden === 'cerrar_tunel') return poner(t.confirmarCerrarTunel, { nombre: n });
  return poner(t.confirmarGit, { nombre: n });
}

export { limpio as nombreParaChat, poner as ponerDatos };
