/**
 * Manual de usuario para Lobo (F10): se trocea por secciones y se buscan las que se parecen a la
 * pregunta. El manual completo pesa ~160 KB y no cabe en un prompt, y enviarlo entero a la nube
 * sería gastar sin necesidad. Sin dependencias ni modelo de embeddings: palabras sin tildes ni
 * plurales, con un vocabulario mínimo en inglés (la interfaz tiene 16 idiomas y el manual está en
 * español).
 */

export interface DocManual {
  /** Nombre del capítulo sin extensión (`05-bases-de-datos`). */
  id: string;
  texto: string;
}

export interface SeccionManual {
  /** `capitulo#ancla`: estable y sin caracteres raros. */
  id: string;
  capitulo: string;
  titulo: string;
  texto: string;
}

/** Tope de una sección: las más largas se parten por `###` y, si aun así pasan, se cortan. */
export const MAX_SECCION = 2500;

const sinTildes = (s: string): string => s.normalize('NFD').replace(/[̀-ͯ]/g, '');

/** Ancla estable de un título (la misma que usan las secciones y los títulos del manual en pantalla). */
export function ancla(titulo: string): string {
  const a = sinTildes(titulo.toLowerCase())
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return a.slice(0, 60) || 'seccion';
}

function partir(texto: string, nivel: '##' | '###'): { titulo: string | null; texto: string }[] {
  const re = new RegExp(`^${nivel} (.+)$`, 'm');
  const partes: { titulo: string | null; texto: string }[] = [];
  let resto = texto;
  let titulo: string | null = null;
  for (;;) {
    const m = re.exec(resto);
    if (!m) {
      partes.push({ titulo, texto: resto });
      break;
    }
    partes.push({ titulo, texto: resto.slice(0, m.index) });
    titulo = m[1]!.trim();
    resto = resto.slice(m.index + m[0].length);
  }
  return partes.filter((p) => p.texto.trim() !== '');
}

export function trocearManual(docs: readonly DocManual[]): SeccionManual[] {
  const salida: SeccionManual[] = [];
  for (const doc of docs) {
    const t = doc.texto.replace(/\r\n/g, '\n');
    const capitulo = /^# (.+)$/m.exec(t)?.[1]?.trim() ?? doc.id;
    const cuerpo = t.replace(/^# .+$/m, '');
    const usados = new Set<string>();
    for (const p of partir(cuerpo, '##')) {
      const hijos =
        p.texto.length > MAX_SECCION
          ? partir(p.texto, '###').map((h) => ({
              titulo: h.titulo ? `${p.titulo ?? capitulo}: ${h.titulo}` : p.titulo,
              texto: h.texto,
            }))
          : [p];
      for (const h of hijos) {
        const texto = h.texto.trim().slice(0, MAX_SECCION);
        if (texto === '') continue;
        const titulo = h.titulo ?? capitulo;
        const base = ancla(h.titulo ?? 'intro');
        let a = base;
        for (let i = 2; usados.has(a); i++) a = `${base}-${i}`;
        usados.add(a);
        salida.push({ id: `${doc.id}#${a}`, capitulo, titulo, texto });
      }
    }
  }
  return salida;
}

const VACIAS = new Set(
  (
    'como para que por con una uno unos unas los las del que esta este esto estoy hay puedo puede ' +
    'quiero necesito donde cuando cual cuales mas muy sin sobre desde hasta entre pero porque ' +
    'the and for how what can you does this that with from are was where when which have has ' +
    'les des une pour dans comment est que qui como uma para com nao'
  ).split(' '),
);

/** Palabras en inglés frecuentes de la app → raíz en español del manual. */
const ALIAS: Record<string, string> = {
  service: 'servicio',
  project: 'proyecto',
  site: 'sitio',
  database: 'base',
  tunnel: 'tunel',
  mail: 'correo',
  email: 'correo',
  tool: 'herramienta',
  install: 'instal',
  update: 'actual',
  backup: 'respaldo',
  restore: 'restaur',
  create: 'crear',
  password: 'contrasena',
  settings: 'ajuste',
  setting: 'ajuste',
  share: 'compart',
  start: 'iniciar',
  stop: 'detener',
  log: 'registro',
  problem: 'problema',
  certificate: 'certificado',
  secure: 'segur',
  key: 'clave',
  agent: 'agente',
  model: 'modelo',
  language: 'idioma',
  theme: 'tema',
  memory: 'memoria',
  disk: 'disco',
  port: 'puerto',
  domain: 'dominio',
};

function raiz(p: string): string {
  const base = ALIAS[p] ?? p;
  const s = base.length > 4 && base.endsWith('s') ? base.slice(0, -1) : base;
  return s.slice(0, 6);
}

function palabras(texto: string): string[] {
  return sinTildes(texto.toLowerCase())
    .split(/[^a-z0-9]+/)
    .filter((p) => p.length >= 3 && !VACIAS.has(p));
}

/** Vocabulario propio de la app: basta para que una pregunta sea de WolfCore Dev. */
const TERMINOS_APP = new Set(
  [
    'wolfcore',
    'wolf',
    'lobo',
    'zenpas',
    'nginx',
    'php',
    'mysql',
    'mariadb',
    'postgres',
    'postgresql',
    'redis',
    'mongodb',
    'mailpit',
    'ngrok',
    'cloudflared',
    'cloudflare',
    'tailscale',
    'composer',
    'laravel',
    'xdebug',
    'ollama',
    'mcp',
    'vhost',
    'adminer',
    'phpmyadmin',
    'pgvector',
    'env',
    'hosts',
    'localhost',
    'doctor',
    'manual',
    'error',
    'falla',
    'fallo',
    'problema',
    'mejora',
    'sugerencia',
    'app',
    'aplicacion',
    'application',
  ].map((p) => raiz(p)),
);

/** ¿La pregunta nombra algo propio de la app (aunque el manual no tenga una sección parecida)? */
export function esDeLaApp(pregunta: string): boolean {
  return palabras(pregunta).some((p) => TERMINOS_APP.has(raiz(p)));
}

export interface ResultadoBusqueda {
  secciones: SeccionManual[];
  /** Alguna sección encaja bien o la pregunta nombra algo de la app. */
  relevante: boolean;
}

/**
 * Las secciones más parecidas a la pregunta, con el título pesando el triple, dentro de
 * `maxBytes` y `maxSecciones`. Si nada encaja, no devuelve secciones y `relevante` solo es
 * verdadero cuando la pregunta nombra algo de la app.
 */
export function buscarSecciones(
  secciones: readonly SeccionManual[],
  pregunta: string,
  o: { maxBytes: number; maxSecciones: number },
): ResultadoBusqueda {
  const claves = [...new Set(palabras(pregunta).map(raiz))];
  const puntuadas: { s: SeccionManual; punto: number; coinciden: number }[] = [];
  if (claves.length > 0) {
    for (const s of secciones) {
      const enTitulo = new Set(palabras(`${s.capitulo} ${s.titulo}`).map(raiz));
      const cuenta = new Map<string, number>();
      for (const p of palabras(s.texto)) {
        const r = raiz(p);
        cuenta.set(r, (cuenta.get(r) ?? 0) + 1);
      }
      let punto = 0;
      let coinciden = 0;
      for (const k of claves) {
        const t = enTitulo.has(k) ? 3 : 0;
        const c = Math.min(cuenta.get(k) ?? 0, 3);
        if (t + c > 0) coinciden += 1;
        punto += t + c;
      }
      if (coinciden > 0) puntuadas.push({ s, punto, coinciden });
    }
  }
  puntuadas.sort((a, b) => b.coinciden - a.coinciden || b.punto - a.punto);
  const minimo = Math.min(2, claves.length);
  const buenas = puntuadas.filter((p) => p.coinciden >= minimo && p.punto >= 2);
  const elegidas: SeccionManual[] = [];
  let usados = 0;
  for (const { s } of buenas) {
    if (elegidas.length >= o.maxSecciones) break;
    const resto = o.maxBytes - usados;
    if (resto <= 0) break;
    const texto = s.texto.length > resto ? s.texto.slice(0, resto) : s.texto;
    elegidas.push({ ...s, texto });
    usados += texto.length;
  }
  return { secciones: elegidas, relevante: buenas.length > 0 || esDeLaApp(pregunta) };
}
