import { ErrorWolf } from '../errores';
import type { Ejecutor } from '../plataforma/tipos';

/**
 * Avisos de actividad de GitHub (P5), solo lectura: consulta `gh api notifications` con la sesión
 * de gh, respetando `X-Poll-Interval` y `Last-Modified` (una respuesta 304 no gasta cupo), con
 * espera creciente ante errores. Lo único que se escribe en GitHub es «marcar como leído», y solo
 * cuando el usuario lo pulsa. Está apagado por omisión (lo enciende el usuario en Ajustes).
 */

export type TipoNotificacionGithub =
  'pr' | 'issue' | 'comentario' | 'revision' | 'discusion' | 'commit';

export interface NotificacionGithub {
  /** Id del hilo de la notificación (solo dígitos). */
  hilo: string;
  tipo: TipoNotificacionGithub;
  /** `reason` de GitHub (review_requested, mention, comment…). */
  motivo: string;
  titulo: string;
  /** owner/name */
  repo: string;
  /** Página en github.com (validada con `urlGithubSegura`). */
  url: string;
  /** Fecha ISO de la última actualización. */
  actualizado: string;
}

/** Intervalo mínimo entre consultas (GitHub suele pedir 60 s). */
export const INTERVALO_MIN_MS = 60_000;
/** Intervalo máximo (también el tope de la espera tras errores). */
export const INTERVALO_MAX_MS = 30 * 60_000;
/** Avisos como mucho por consulta (la primera no inunda el centro de avisos). */
export const MAX_POR_CONSULTA = 10;

const HILO = /^\d{1,20}$/;
const REPO = /^[A-Za-z0-9._-]{1,100}\/[A-Za-z0-9._-]{1,100}$/;
const RUTA_SEGURA = /^\/[A-Za-z0-9._~\-/]*$/;
const FECHA_HTTP = /^[A-Z][a-z]{2}, \d{2} [A-Z][a-z]{2} \d{4} \d{2}:\d{2}:\d{2} GMT$/;

/**
 * Devuelve la dirección normalizada solo si es `https://github.com/...` (sin usuario, clave ni
 * puerto y con una ruta simple); si no, lanza `github.url_no_permitida`.
 */
export function urlGithubSegura(url: unknown): string {
  const mala = (): ErrorWolf =>
    new ErrorWolf('github.url_no_permitida', 'Solo se abren direcciones de https://github.com.');
  if (typeof url !== 'string' || url.length > 2048) throw mala();
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    throw mala();
  }
  if (
    u.protocol !== 'https:' ||
    u.hostname !== 'github.com' ||
    u.username ||
    u.password ||
    u.port ||
    !RUTA_SEGURA.test(u.pathname)
  ) {
    throw mala();
  }
  return `https://github.com${u.pathname}${u.hash && /^#[A-Za-z0-9_-]{1,100}$/.test(u.hash) ? u.hash : ''}`;
}

export function validarHilo(hilo: unknown): string {
  if (typeof hilo !== 'string' || !HILO.test(hilo)) {
    throw new ErrorWolf('github.hilo_invalido', 'La notificación de GitHub no es válida.');
  }
  return hilo;
}

/** Página web de un `subject.url` de la API (`/repos/o/r/pulls/1` → `/o/r/pull/1`). */
export function urlWebDeApi(api: unknown, repoHtml: string): string {
  if (typeof api === 'string') {
    const m =
      /^https:\/\/api\.github\.com\/repos\/([^/]+)\/([^/]+)\/(pulls|issues|commits)\/([A-Za-z0-9]+)$/.exec(
        api,
      );
    if (m) {
      const tramo = m[3] === 'pulls' ? 'pull' : m[3] === 'commits' ? 'commit' : 'issues';
      return `https://github.com/${m[1]}/${m[2]}/${tramo}/${m[4]}`;
    }
  }
  return repoHtml;
}

const TIPOS_SUJETO: Record<string, TipoNotificacionGithub> = {
  PullRequest: 'pr',
  Issue: 'issue',
  Commit: 'commit',
  Discussion: 'discusion',
};

/** Convierte la respuesta de `/notifications`; descarta lo que no sea PR, issue, commit o discusión. */
export function interpretarNotificaciones(datos: unknown): NotificacionGithub[] {
  if (!Array.isArray(datos)) return [];
  const res: NotificacionGithub[] = [];
  for (const d of datos as Record<string, unknown>[]) {
    const id = typeof d?.id === 'string' ? d.id : '';
    const sujeto = d?.subject as Record<string, unknown> | undefined;
    const repo = d?.repository as Record<string, unknown> | undefined;
    const base = TIPOS_SUJETO[String(sujeto?.type ?? '')];
    const completo = typeof repo?.full_name === 'string' ? repo.full_name : '';
    const repoValido = REPO.test(completo) && !completo.split('/').some((x) => /^\.+$/.test(x));
    if (!HILO.test(id) || !base || !repoValido || d.unread !== true) continue;
    const motivo = typeof d.reason === 'string' ? d.reason.slice(0, 40) : '';
    const tipo: TipoNotificacionGithub =
      motivo === 'review_requested'
        ? 'revision'
        : motivo === 'comment' || motivo === 'mention' || motivo === 'team_mention'
          ? 'comentario'
          : base;
    const htmlRepo = `https://github.com/${completo}`;
    let url: string;
    try {
      url = urlGithubSegura(urlWebDeApi(sujeto?.url, htmlRepo));
    } catch {
      try {
        url = urlGithubSegura(htmlRepo);
      } catch {
        continue;
      }
    }
    const titulo = typeof sujeto?.title === 'string' ? sujeto.title.slice(0, 160) : '';
    const actualizado = typeof d.updated_at === 'string' ? d.updated_at.slice(0, 40) : '';
    res.push({ hilo: id, tipo, motivo, titulo, repo: completo, url, actualizado });
  }
  return res;
}

export interface RespuestaGh {
  estado: number;
  cabeceras: Record<string, string>;
  cuerpo: string;
}

/** Separa la salida de `gh api --include` en estado, cabeceras y cuerpo. */
export function interpretarRespuestaIncluida(salida: string): RespuestaGh | null {
  const m = /^HTTP\/[\d.]+ (\d{3})[^\n]*\r?\n/.exec(salida);
  if (!m) return null;
  const resto = salida.slice(m[0].length);
  const fin = /\r?\n\r?\n/.exec(resto);
  const bloque = fin ? resto.slice(0, fin.index) : resto;
  const cuerpo = fin ? resto.slice(fin.index + fin[0].length) : '';
  const cabeceras: Record<string, string> = {};
  for (const l of bloque.split(/\r?\n/)) {
    const i = l.indexOf(':');
    if (i > 0) cabeceras[l.slice(0, i).trim().toLowerCase()] = l.slice(i + 1).trim();
  }
  return { estado: Number(m[1]), cabeceras, cuerpo };
}

export interface DepsAvisosGithub {
  exec: Ejecutor;
  rutaGh: () => string | null;
  /** ¿Ya se publicó este hilo con esta fecha? (no se repite tras reiniciar la app). */
  yaPublicado: (hilo: string, actualizado: string) => boolean;
  publicar: (n: NotificacionGithub) => void;
  /** Cambios de estado del sondeo, para Ajustes (sin datos de GitHub). */
  alEstado?: (e: EstadoSondeoGithub) => void;
  reloj?: {
    setTimeout: (fn: () => void, ms: number) => unknown;
    clearTimeout: (t: unknown) => void;
  };
}

export interface EstadoSondeoGithub {
  activo: boolean;
  /** Última consulta correcta (ISO) o null. */
  ultima: string | null;
  /** Hubo un error en la última consulta (p. ej. sin sesión de gh). */
  error: 'sin_sesion' | 'fallo' | null;
  intervaloMs: number;
}

const ENV_GH = { GH_PROMPT_DISABLED: '1', GH_NO_UPDATE_NOTIFIER: '1' };

export class SondeoAvisosGithub {
  private activo = false;
  private temporizador: unknown = null;
  private intervaloMs = INTERVALO_MIN_MS;
  private fallos = 0;
  private ultimaModificacion: string | null = null;
  private ultima: string | null = null;
  private error: EstadoSondeoGithub['error'] = null;
  private readonly reloj: NonNullable<DepsAvisosGithub['reloj']>;

  constructor(private readonly d: DepsAvisosGithub) {
    this.reloj = d.reloj ?? {
      setTimeout: (fn, ms) => {
        const t = setTimeout(fn, ms);
        t.unref?.();
        return t;
      },
      clearTimeout: (t) => clearTimeout(t as ReturnType<typeof setTimeout>),
    };
  }

  estado(): EstadoSondeoGithub {
    return {
      activo: this.activo,
      ultima: this.ultima,
      error: this.error,
      intervaloMs: this.intervaloMs,
    };
  }

  private avisarEstado(): void {
    try {
      this.d.alEstado?.(this.estado());
    } catch {
      // nada
    }
  }

  iniciar(): void {
    if (this.activo) return;
    this.activo = true;
    this.fallos = 0;
    this.programar(0);
    this.avisarEstado();
  }

  detener(): void {
    this.activo = false;
    if (this.temporizador !== null) this.reloj.clearTimeout(this.temporizador);
    this.temporizador = null;
    this.avisarEstado();
  }

  private programar(ms: number): void {
    if (!this.activo) return;
    if (this.temporizador !== null) this.reloj.clearTimeout(this.temporizador);
    this.temporizador = this.reloj.setTimeout(() => {
      this.temporizador = null;
      void this.ciclo();
    }, ms);
  }

  /** Una consulta; programa la siguiente según `X-Poll-Interval` o la espera por errores. */
  async ciclo(): Promise<void> {
    if (!this.activo) return;
    let siguiente = this.intervaloMs;
    try {
      const nuevas = await this.consultar();
      this.fallos = 0;
      this.error = null;
      this.ultima = new Date().toISOString();
      for (const n of nuevas.slice(0, MAX_POR_CONSULTA)) {
        if (this.d.yaPublicado(n.hilo, n.actualizado)) continue;
        this.d.publicar(n);
      }
      siguiente = this.intervaloMs;
    } catch (e) {
      this.fallos++;
      this.error =
        e instanceof ErrorWolf && e.codigo === 'github.sin_sesion' ? 'sin_sesion' : 'fallo';
      siguiente = Math.min(INTERVALO_MAX_MS, this.intervaloMs * 2 ** Math.min(this.fallos, 6));
    }
    this.avisarEstado();
    this.programar(siguiente);
  }

  /** «Marcar como leído» en GitHub (la única escritura; solo cuando el usuario la pide). */
  marcarLeido(hilo: string): Promise<void> {
    return marcarHiloLeido(this.d.exec, this.d.rutaGh(), hilo);
  }

  /** Notificaciones sin leer (las más nuevas primero); [] si nada cambió (304). */
  async consultar(): Promise<NotificacionGithub[]> {
    const gh = this.d.rutaGh();
    if (!gh) throw new ErrorWolf('github.sin_sesion', 'Inicie sesión en GitHub primero.');
    const args = ['api', '--include', '--method', 'GET', 'notifications?per_page=50'];
    if (this.ultimaModificacion && FECHA_HTTP.test(this.ultimaModificacion)) {
      args.push('--header', `If-Modified-Since: ${this.ultimaModificacion}`);
    }
    const r = await this.d.exec(gh, args, { timeoutMs: 60_000, env: ENV_GH });
    const resp = interpretarRespuestaIncluida(r.stdout);
    if (!resp) {
      if (/\(HTTP 304\)|Not Modified/i.test(r.stderr)) return [];
      if (/auth login|not logged|no oauth token|authentication/i.test(r.stderr)) {
        throw new ErrorWolf('github.sin_sesion', 'Inicie sesión en GitHub primero.');
      }
      throw new Error('GitHub no respondió como se esperaba.');
    }
    const poll = Number(resp.cabeceras['x-poll-interval']);
    if (Number.isFinite(poll) && poll > 0) {
      this.intervaloMs = Math.min(INTERVALO_MAX_MS, Math.max(INTERVALO_MIN_MS, poll * 1000));
    }
    if (resp.estado === 304) return [];
    if (resp.estado === 401)
      throw new ErrorWolf('github.sin_sesion', 'Inicie sesión en GitHub primero.');
    if (resp.estado !== 200) throw new Error(`GitHub respondió ${resp.estado}`);
    const lm = resp.cabeceras['last-modified'];
    if (lm && FECHA_HTTP.test(lm)) this.ultimaModificacion = lm;
    let datos: unknown;
    try {
      datos = JSON.parse(resp.cuerpo);
    } catch {
      throw new Error('GitHub no respondió como se esperaba.');
    }
    return interpretarNotificaciones(datos);
  }
}

/** Marca un hilo como leído en GitHub (la única escritura; solo cuando el usuario la pide). */
export async function marcarHiloLeido(
  exec: Ejecutor,
  gh: string | null,
  hilo: string,
): Promise<void> {
  const id = validarHilo(hilo);
  if (!gh) throw new ErrorWolf('github.sin_sesion', 'Inicie sesión en GitHub primero.');
  const r = await exec(gh, ['api', '--method', 'PATCH', `notifications/threads/${id}`], {
    timeoutMs: 30_000,
    env: ENV_GH,
  });
  if (r.codigo !== 0) {
    throw new ErrorWolf('github.marcar_fallo', 'No se pudo marcar como leído en GitHub.');
  }
}
