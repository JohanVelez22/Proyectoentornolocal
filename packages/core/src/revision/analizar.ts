import { causaDeTexto } from '../primerosPasos/respuesta';
import { rutaVisible } from './enlaces';
import type { CasoHallazgo, TipoHallazgo, VisitaPagina } from './tipos';

/** De lo que vio el navegador a problemas con nombre. Sin E/S. */

export type Hallado = { tipo: TipoHallazgo } & CasoHallazgo;

export const MS_LENTA = 3000;
export const BYTES_PAGINA_PESADA = 5 * 1024 * 1024;
export const BYTES_ARCHIVO_PESADO = 1024 * 1024;
const PX_DESBORDE = 8;

/** Errores del propio lenguaje impresos en la página (el visitante los ve). */
const ERRORES_VISIBLES: readonly RegExp[] = [
  /(?:PHP )?(?:Fatal error|Parse error|Warning|Notice|Deprecated): [^\n]{3,300} in [^\n]{3,300} on line \d+/,
  /SQLSTATE\[\w+\][^\n]{0,300}/,
  /Uncaught (?:\w+\\)*\w*(?:Error|Exception)[^\n]{0,300}/,
  /Traceback \(most recent call last\)[^\n]*/,
  /Whoops, looks like something went wrong/,
];

/** Lo que más dice de un error 5xx: el mensaje de la base, del marco o el encabezado de la página. */
export function mensajeDelError(v: VisitaPagina): string | undefined {
  const d = v.dom;
  if (!d) return undefined;
  const patrones = [
    ...ERRORES_VISIBLES,
    /[^\n]{0,200}(?:not found|does not exist|Undefined (?:variable|array key|property|method)|No application encryption key|Permission denied|failed to open stream)[^\n]{0,200}/i,
  ];
  for (const p of patrones) {
    const m = p.exec(d.texto);
    if (m) return m[0].trim();
  }
  // Un mensaje de causa conocida dice más que el título de la página de error.
  const conocida = d.texto.split('\n').find((l) => causaDeTexto(l) !== null);
  if (conocida) return conocida.trim().slice(0, 300);
  const t = d.encabezado || d.titulo || d.texto.split('\n').find((l) => l.trim()) || '';
  return t.trim().slice(0, 300) || undefined;
}

export function errorVisible(texto: string): string | null {
  for (const p of ERRORES_VISIBLES) {
    const m = p.exec(texto);
    if (m) return m[0].trim();
  }
  return null;
}

const kb = (b: number): string =>
  b >= 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.round(b / 1024)} KB`;

/** Ruidos del navegador que no son un fallo del proyecto. */
const RUIDO_CONSOLA =
  /^Failed to load resource|Download the (?:React|Vue) DevTools|favicon\.ico|form-action/i;
/** Consecuencia de que la revisión no deja enviar nada: no es culpa de la página. */
const POR_ENVIO_CORTADO = /network|fetch|ERR_BLOCKED|ERR_FAILED|XMLHttpRequest|axios|livewire/i;

/** Problemas de una página que respondió (los enlaces rotos se miran aparte). */
export function analizarVisita(v: VisitaPagina, pagina: string, origen: string): Hallado[] {
  const res: Hallado[] = [];
  const con = (tipo: TipoHallazgo, detalle?: string): void => {
    res.push({ tipo, pagina, ...(detalle ? { detalle } : {}) });
  };
  const ver = (u: string): string => rutaVisible(u, origen);

  if (v.codigo !== null && v.codigo >= 500) {
    const m = mensajeDelError(v);
    con('error_servidor', m ? `${v.codigo} · ${m}` : String(v.codigo));
    // Lo demás (sin título, sin ajuste al celular…) sería de la página de error, no de la suya.
    return res;
  }
  const d = v.dom;
  if (d) {
    const visible = errorVisible(d.texto);
    if (visible) con('error_visible', visible);
    if (d.largoTexto === 0 && d.medios === 0) con('pagina_vacia');
  }
  const rotas = new Set<string>();
  for (const r of v.recursos) {
    if (/\/favicon\.ico$/i.test(r.url.split(/[?#]/)[0] ?? '')) continue;
    // Sin sesión, que una petición interna diga «no autorizado» es lo correcto.
    if ((r.codigo === 401 || r.codigo === 403 || r.codigo === 419) && r.tipo === 'xhr') continue;
    const motivo = r.codigo !== null ? String(r.codigo) : (r.fallo ?? '');
    const detalle = `${ver(r.url)}${motivo ? ` · ${motivo}` : ''}`;
    if (r.tipo === 'image') {
      rotas.add(r.url);
      con('imagen_rota', detalle);
    } else con('recurso_falta', detalle);
  }
  for (const u of d?.imagenesRotas ?? []) if (!rotas.has(u)) con('imagen_rota', ver(u));

  const vistos = new Set<string>();
  for (const c of v.consola) {
    if (RUIDO_CONSOLA.test(c) || vistos.has(c)) continue;
    if (v.enviosCortados && POR_ENVIO_CORTADO.test(c)) continue;
    vistos.add(c);
    con('error_js', c);
  }
  if (v.ms !== null && v.ms > MS_LENTA) con('lenta', `${(v.ms / 1000).toFixed(1)} s`);
  if (v.desborde && v.desborde.px > PX_DESBORDE)
    con(
      'movil_desborda',
      `+${v.desborde.px} px${v.desborde.elementos.length ? ` · ${v.desborde.elementos.join(', ')}` : ''}`,
    );
  if (!d) return res;

  if (!d.viewport) con('movil_sin_ajuste');
  for (const u of d.inseguros) con('contenido_mixto', u);
  for (const a of d.pesados)
    if (a.bytes > BYTES_ARCHIVO_PESADO) con('pesada', `${ver(a.url)} · ${kb(a.bytes)}`);
  if (d.bytes > BYTES_PAGINA_PESADA) con('pesada', kb(d.bytes));
  if (!d.titulo.trim()) con('sin_titulo');
  if (!d.idioma.trim()) con('sin_idioma');
  for (const u of d.imagenesSinTexto) con('imagen_sin_texto', ver(u));
  for (const s of d.sinNombre) con('sin_nombre', s);
  return res;
}
