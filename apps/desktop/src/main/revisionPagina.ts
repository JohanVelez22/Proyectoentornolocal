/**
 * Lo que se ejecuta DENTRO de la página que se revisa (en un mundo aislado: ni ve ni toca las
 * variables de la página). Solo lee. Todo llega recortado y `leerDom` lo vuelve a comprobar: la
 * página es del proyecto, no de WolfCore, y puede devolver cualquier cosa.
 */
import type { DomPagina } from '@pel/core';

export const CODIGO_LEER = `(() => {
  const corto = (t, n) => String(t ?? '').slice(0, n);
  const visible = (e) => {
    const r = e.getBoundingClientRect();
    const s = getComputedStyle(e);
    return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.display !== 'none';
  };
  const quien = (e) => corto(
    e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') +
    (e.getAttribute('name') ? '[name=' + e.getAttribute('name') + ']' : '') +
    (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\\s+/).slice(0, 2).join('.') : ''), 120);
  const nombre = (e) => {
    const por = (e.getAttribute('aria-labelledby') || '').split(/\\s+/).map((i) => i && document.getElementById(i)?.textContent).join('');
    const et = e.labels ? [...e.labels].map((l) => l.textContent).join('') : '';
    const dentro = e.matches('button,[role=button]') ? e.textContent + [...e.querySelectorAll('img[alt],svg title')].map((x) => x.alt || x.textContent).join('') : '';
    const valor = e.matches('input[type=submit],input[type=button],input[type=reset]') ? e.value || 'x' : '';
    return (por + et + dentro + valor + (e.getAttribute('aria-label') || '') + (e.title || '') + (e.placeholder || '')).trim();
  };
  const imgs = [...document.images];
  const segura = location.protocol === 'https:';
  const rec = performance.getEntriesByType('resource');
  // Escrito con http:// pero pedido por https (WolfCore Dev lo asciende): ya no es un problema.
  const pedidos = new Set(rec.map((r) => r.name));
  const ascendido = (u) => {
    try {
      const x = new URL(u);
      x.protocol = 'https:';
      return x.hostname === location.hostname && pedidos.has(x.href);
    } catch { return false; }
  };
  const inseguros = segura
    ? [...document.querySelectorAll('img[src],script[src],iframe[src],link[rel=stylesheet][href],video[src],audio[src],source[src]')]
        .map((e) => e.getAttribute('src') || e.getAttribute('href') || '').filter((u) => /^http:\\/\\//i.test(u) && !ascendido(u))
    : [];
  const nav = performance.getEntriesByType('navigation')[0];
  const tam = (r) => r.decodedBodySize || r.transferSize || 0;
  const texto = document.body ? document.body.innerText || '' : '';
  return {
    titulo: corto(document.title, 300),
    idioma: corto(document.documentElement.lang, 40),
    viewport: !!document.querySelector('meta[name=viewport i]'),
    texto: corto(texto, 20000),
    largoTexto: texto.trim().length,
    medios: [...document.querySelectorAll('img,video,canvas,svg,iframe,embed,object,input,select,textarea,button')].filter(visible).length,
    encabezado: corto(document.querySelector('h1,h2')?.textContent?.trim(), 400),
    enlaces: [...document.querySelectorAll('a[href]')]
      .filter((a) => !a.hasAttribute('download') && !a.dataset.method && !a.dataset.confirm)
      .slice(0, 2000).map((a) => corto(a.href, 2000)),
    imagenesRotas: imgs.filter((i) => i.complete && i.naturalWidth === 0 && i.currentSrc && !/\\.svg(\\?|$)/i.test(i.currentSrc)).slice(0, 50).map((i) => corto(i.currentSrc, 1000)),
    imagenesSinTexto: imgs.filter((i) => !i.hasAttribute('alt') && i.getAttribute('role') !== 'presentation' && visible(i)).slice(0, 50).map((i) => corto(i.currentSrc || i.src, 1000)),
    sinNombre: [...document.querySelectorAll('input:not([type=hidden]),select,textarea,button,[role=button]')]
      .filter((e) => visible(e) && !nombre(e)).slice(0, 50).map(quien),
    inseguros: [...new Set(inseguros)].slice(0, 50).map((u) => corto(u, 1000)),
    pideClave: !!document.querySelector('input[type=password]'),
    pesados: rec.filter((r) => tam(r) > 1048576).slice(0, 20).map((r) => ({ url: corto(r.name, 1000), bytes: tam(r) })),
    bytes: rec.reduce((n, r) => n + tam(r), 0) + (nav ? tam(nav) : 0),
    ms: nav && nav.loadEventEnd > 0 ? Math.round(nav.loadEventEnd - nav.startTime) : null,
  };
})()`;

/** Con el ancho de un celular: cuánto se sale la página y qué piezas la empujan. */
export const CODIGO_DESBORDE = `(() => {
  const d = document.documentElement;
  const oculta = (e) => e && /hidden|clip/.test(getComputedStyle(e).overflowX);
  const px = Math.round(d.scrollWidth - innerWidth);
  if (px <= 0 || oculta(d) || oculta(document.body)) return { ancho: innerWidth, px: 0, elementos: [] };
  const contenido = (e) => {
    for (let p = e.parentElement; p && p !== document.body; p = p.parentElement)
      if (/auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowX)) return true;
    return false;
  };
  const culpables = [];
  for (const e of [...document.querySelectorAll('body *')].slice(0, 5000)) {
    const r = e.getBoundingClientRect();
    if (r.right > innerWidth + 8 && r.width > 1 && !contenido(e) && !culpables.some((c) => c.contains(e))) culpables.push(e);
    if (culpables.length >= 3) break;
  }
  return { ancho: innerWidth, px, elementos: culpables.map((e) => String(e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\\s+/)[0] : '')).slice(0, 120)) };
})()`;

const texto = (v: unknown, n: number): string => (typeof v === 'string' ? v.slice(0, n) : '');
const numero = (v: unknown): number =>
  typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.round(v) : 0;
const lista = (v: unknown, n: number, largo: number): string[] =>
  Array.isArray(v)
    ? v
        .slice(0, n)
        .filter((x): x is string => typeof x === 'string' && x !== '')
        .map((x) => x.slice(0, largo))
    : [];

/** Lo que devolvió la página, con su forma y sus topes exactos (null si no es un objeto). */
export function leerDom(v: unknown): { dom: DomPagina; ms: number | null } | null {
  if (v === null || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  return {
    dom: {
      titulo: texto(o['titulo'], 300),
      idioma: texto(o['idioma'], 40),
      viewport: o['viewport'] === true,
      texto: texto(o['texto'], 20_000),
      largoTexto: numero(o['largoTexto']),
      medios: numero(o['medios']),
      encabezado: texto(o['encabezado'], 400),
      enlaces: lista(o['enlaces'], 2000, 2000),
      imagenesRotas: lista(o['imagenesRotas'], 50, 1000),
      imagenesSinTexto: lista(o['imagenesSinTexto'], 50, 1000),
      sinNombre: lista(o['sinNombre'], 50, 120),
      inseguros: lista(o['inseguros'], 50, 1000),
      pideClave: o['pideClave'] === true,
      pesados: (Array.isArray(o['pesados']) ? o['pesados'].slice(0, 20) : []).flatMap((p) => {
        const q = p as { url?: unknown; bytes?: unknown } | null;
        const url = texto(q?.url, 1000);
        return url ? [{ url, bytes: numero(q?.bytes) }] : [];
      }),
      bytes: numero(o['bytes']),
    },
    ms: typeof o['ms'] === 'number' ? numero(o['ms']) : null,
  };
}

export function leerDesborde(v: unknown): { px: number; elementos: string[] } | null {
  if (v === null || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  return { px: numero(o['px']), elementos: lista(o['elementos'], 3, 120) };
}

/** ¿Es el mismo dominio, ahora con candado? (redirección de http a https) */
export function subeAHttps(url: string, inicial: URL): boolean {
  if (inicial.protocol !== 'http:' || !URL.canParse(url)) return false;
  const u = new URL(url);
  return u.protocol === 'https:' && u.hostname === inicial.hostname;
}

/** ¿Se deja salir esta petición mientras se revisa? Solo lectura, y la página no sale del proyecto. */
export function peticionPermitida(
  p: { url: string; method: string; resourceType: string },
  origen: string,
): 'si' | 'envio' | 'fuera' {
  if (!['GET', 'HEAD', 'OPTIONS'].includes(p.method.toUpperCase())) return 'envio';
  if (p.resourceType === 'mainFrame') {
    try {
      const u = new URL(p.url);
      if (u.protocol === 'about:') return 'si';
      return u.origin === origen ? 'si' : 'fuera';
    } catch {
      return 'fuera';
    }
  }
  return 'si';
}
