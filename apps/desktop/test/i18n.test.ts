import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { AVISOS_PERFIL, CODIGOS_ERROR, IDIOMAS_UI, MOTIVOS_PERFIL } from '@pel/core';
import { describe, expect, it, vi } from 'vitest';
import { clavesSinTraducirMain, textosMain } from '../src/main/textos';
import {
  IDIOMAS,
  IDIOMAS_BASE,
  completar,
  diccionarios,
  esIdiomaBase,
  fuentes,
} from '../src/renderer/i18n';
import { en } from '../src/renderer/i18n/en';
import { es } from '../src/renderer/i18n/es';
import { fr } from '../src/renderer/i18n/fr';
import { pt } from '../src/renderer/i18n/pt';
import { CODIGOS_AVISO, CODIGOS_AVISO_POR_IDIOMA, textoAviso } from '../src/shared/textosAvisos';

// Recorren todo el código fuente: con la máquina cargada (CI, pruebas reales en paralelo) pasan de 5 s.
vi.setConfig({ testTimeout: 60_000 });

const RAIZ = join(__dirname, '../src/renderer');

/** Rutas de todas las hojas: `a.b.c` → 'string' | 'function/2' | 'array/3'. */
function forma(o: unknown, pre = ''): Record<string, string> {
  const r: Record<string, string> = {};
  for (const [k, v] of Object.entries(o as Record<string, unknown>)) {
    const ruta = pre ? `${pre}.${k}` : k;
    if (typeof v === 'function') r[ruta] = `function/${v.length}`;
    else if (Array.isArray(v)) r[ruta] = `array/${v.length}`;
    else if (v !== null && typeof v === 'object') Object.assign(r, forma(v, ruta));
    else r[ruta] = typeof v;
  }
  return r;
}

function archivos(dir: string, ext: RegExp): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return n === 'i18n' ? [] : archivos(p, ext);
    return ext.test(n) ? [p] : [];
  });
}

/** Palabras sueltas que se permiten como texto fijo en una plantilla (marcas y siglas). */
const PERMITIDAS = new Set(['WolfCore', 'Dev', 'PHP', 'Nginx', 'MCP', 'HTTPS', 'GitHub', 'Git']);

const ESPANOL =
  /[áéíóúñ¿¡ÁÉÍÓÚÑ]|\b(?:de|del|la|las|los|el|para|con|sin|una|uno|que|por|en|se|su|sus|al|no|si|ya|hay|esta|este|guardar|abrir|cerrar|borrar|cancelar|aceptar|nuevo|nueva|proyecto|servicio|carpeta|archivo|puerto|clave|usuario|error|copiar|instalar|encender|apagar)\b/i;

/** Texto visible de una plantilla: nodos de texto y atributos estáticos que se muestran. */
function textosVisibles(plantilla: string): string[] {
  const sinComentarios = plantilla.replace(/<!--[\s\S]*?-->/g, '');
  const res: string[] = [];
  // Atributos estáticos que se ven (o se leen en voz alta).
  for (const m of sinComentarios.matchAll(
    /\s(?:placeholder|title|label|aria-label|alt|content|description|positive-text|negative-text)="([^"]*)"/g,
  )) {
    res.push(m[1]!);
  }
  // Nodos de texto, sin interpolaciones.
  const sinEtiquetas = sinComentarios
    .replace(/\{\{[\s\S]*?\}\}/g, ' ')
    .replace(/<(?:[^>"']|"[^"]*"|'[^']*')*>/g, '\n');
  for (const linea of sinEtiquetas.split('\n')) {
    const t = linea.trim();
    if (t) res.push(t);
  }
  return res;
}

function plantillaDe(sfc: string): string {
  const i = sfc.indexOf('<template>');
  const f = sfc.lastIndexOf('</template>');
  return i < 0 || f < 0 ? '' : sfc.slice(i + '<template>'.length, f);
}

/** Literales de cadena del script (sin comentarios) con tildes, ¿ o ¡: textos en español. */
function literalesEnEspanol(codigo: string): string[] {
  const sinComentarios = codigo.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');
  const res: string[] = [];
  const literal = /'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`|"((?:[^"\\\n]|\\.)*)"/g;
  for (const m of sinComentarios.matchAll(literal)) {
    const t = m[1] ?? m[2] ?? m[3] ?? '';
    if (/[áéíóúñ¿¡ÁÉÍÓÚÑ]/.test(t)) res.push(t);
  }
  return res;
}

/** Hojas de texto (cadenas) de un diccionario: ruta → texto. */
function hojasTexto(o: unknown, pre = ''): Record<string, string> {
  const r: Record<string, string> = {};
  for (const [k, v] of Object.entries(o as Record<string, unknown>)) {
    const ruta = pre ? `${pre}.${k}` : k;
    if (typeof v === 'string') r[ruta] = v;
    else if (v !== null && typeof v === 'object') Object.assign(r, hojasTexto(v, ruta));
  }
  return r;
}

// `{cantidad|regla|reglas}` (plural) cuenta como el marcador `cantidad`.
const marcas = (t: string): string[] =>
  [...t.matchAll(/\{(\w+)(?:\|[^{}]*)?\}/g)].map((m) => m[1]!).sort();
const OTROS = { en, pt, fr } as const;
/** Los idiomas que no son es, en, pt ni fr: pueden ir incompletos (lo mide `scripts/i18n-faltantes.mjs`). */
const AUTOMATICOS = IDIOMAS_UI.filter((i) => !esIdiomaBase(i));
/** Marcas, siglas y nombres de productos o comandos que se escriben igual en todos los idiomas. */
const MARCAS = new Set(
  (
    'WolfCore Dev PHP Nginx Apache MySQL MariaDB PostgreSQL Redis MongoDB Node Composer npm pnpm yarn Git ' +
    'GitHub GitLab Docker Podman Cloudflare ngrok Expose Tailscale Mailpit MailHog Adminer HTTPS HTTP SSL ' +
    'TLS DNS MCP API URL CLI JSON YAML ZIP PDF SQL FTP SMTP QR Doctor Claude Codex Gemini Qwen Copilot ' +
    'Cursor Opencode Antigravity Kilo OmniRoute NVIDIA FreeLLMAPI OpenAI Anthropic Ollama Windows macOS Linux ' +
    'Laravel Symfony WordPress Vite Xdebug OpenSSL IP ID PID RAM CPU PATH hosts vhost localhost'
  ).split(' '),
);

/** Palabras de un texto sin marcas ni siglas (los nombres de productos y comandos no se traducen). */
const palabrasTraducibles = (texto: string): string[] =>
  (texto.match(/\p{L}{2,}/gu) ?? []).filter((p) => !MARCAS.has(p) && !/^[A-Z0-9]+$/.test(p));

/**
 * Textos largos (3 palabras o más): ahí una coincidencia con es o en es relleno sin traducir. Las
 * etiquetas de una o dos palabras ("Abrir", "Services") coinciden a menudo por ser cognados y se
 * revisan aparte con un tope más holgado.
 */
const esLargo = (ruta: string, base: Record<string, string>): boolean =>
  palabrasTraducibles(base[ruta] ?? '').length >= 3;
const esCorto = (ruta: string, base: Record<string, string>): boolean =>
  !esLargo(ruta, base) && palabrasTraducibles(base[ruta] ?? '').length > 0;

describe('i18n', () => {
  it('es, en, pt y fr tienen la misma forma (claves, tipos y aridad de funciones): son completos y obligatorios', () => {
    expect(IDIOMAS_BASE).toEqual(['es', 'en', 'pt', 'fr']);
    for (const id of IDIOMAS_BASE) expect(forma(fuentes[id]), id).toEqual(forma(es));
    expect(forma(en)).toEqual(forma(es));
    expect(forma(pt)).toEqual(forma(es));
    expect(forma(fr)).toEqual(forma(es));
  });

  it('los demás idiomas no inventan ni cambian claves: lo que traen existe en es con el mismo tipo y aridad (pero no tienen que estar todas)', () => {
    const base = forma(es);
    expect(AUTOMATICOS.length).toBeGreaterThanOrEqual(12);
    for (const id of AUTOMATICOS) {
      const raros = Object.entries(forma(fuentes[id])).filter(([ruta, t]) => base[ruta] !== t);
      expect(
        raros.map(([ruta, t]) => `${ruta} (${t} y no ${base[ruta] ?? 'nada'})`).slice(0, 20),
        id,
      ).toEqual([]);
    }
  });

  it('con el respaldo en inglés, todos los idiomas quedan con la forma completa de es', () => {
    for (const id of IDIOMAS_UI) expect(forma(diccionarios[id]), id).toEqual(forma(es));
  });

  it('el registro IDIOMAS cubre IDIOMAS_UI con su nombre nativo y su locale de Intl', () => {
    expect(IDIOMAS.map((i) => i.id)).toEqual([...IDIOMAS_UI]);
    expect(IDIOMAS.map((i) => i.localeIntl)).toEqual([
      'es-AR',
      'en-US',
      'pt-BR',
      'fr-FR',
      'de-DE',
      'it-IT',
      'ru-RU',
      'zh-CN',
      'ja-JP',
      'ko-KR',
      'hi-IN',
      'tr-TR',
      'id-ID',
      'pl-PL',
      'nl-NL',
      'uk-UA',
      'vi-VN',
      'th-TH',
      'sv-SE',
      'cs-CZ',
      'ro-RO',
      'el-GR',
    ]);
    for (const i of IDIOMAS) {
      expect(i.nombreNativo).not.toBe('');
      for (const [id, d] of Object.entries(diccionarios)) {
        expect(d.preferencias.idiomas[i.id], `${id}:${i.id}`).toBe(i.nombreNativo);
      }
    }
  });

  it('solo los seis idiomas parciales llevan aviso («Traducción parcial»), escrito en el propio; ya no hay «automática revisada» (G1)', () => {
    for (const [id, d] of Object.entries(fuentes)) {
      expect(Object.hasOwn(d.preferencias ?? {}, 'traduccionAutomatica'), id).toBe(false);
    }
    const parciales = IDIOMAS.filter((l) => l.parcial);
    expect(parciales).toHaveLength(6);
    const avisos = parciales.map((l) => fuentes[l.id].preferencias?.traduccionParcial);
    for (const [i, t] of avisos.entries()) expect(t, parciales[i]!.id).toBeTruthy();
    expect(new Set(avisos).size).toBe(6);
  });

  it('los marcadores {x} de cada texto coinciden con los de es', () => {
    const base = hojasTexto(es);
    for (const [id, d] of Object.entries(OTROS)) {
      const h = hojasTexto(d);
      for (const [ruta, t] of Object.entries(base)) {
        expect(marcas(h[ruta] ?? ''), `${id}:${ruta}`).toEqual(marcas(t));
      }
    }
  });

  it('los marcadores {x} de lo que traen los demás idiomas coinciden con los de en (sin exigir que estén todos)', () => {
    const base = hojasTexto(en);
    for (const id of AUTOMATICOS) {
      const raros: string[] = [];
      for (const [ruta, t] of Object.entries(hojasTexto(fuentes[id]))) {
        if (ruta in base && marcas(t).join() !== marcas(base[ruta]!).join()) raros.push(ruta);
      }
      expect(raros.slice(0, 20), id).toEqual([]);
    }
  });

  it('las funciones con interpolación usan todos sus argumentos en cada idioma', () => {
    const args = ['ARG1', 'ARG2', 'ARG3', 'ARG4'];
    const llamar = (o: unknown, ruta: string): string => {
      const f = ruta.split('.').reduce<unknown>((v, k) => (v as Record<string, unknown>)[k], o);
      return String((f as (...a: string[]) => unknown)(...args));
    };
    const rutas: string[] = [];
    const buscar = (o: unknown, pre: string): void => {
      for (const [k, v] of Object.entries(o as Record<string, unknown>)) {
        const r = pre ? `${pre}.${k}` : k;
        if (typeof v === 'function') rutas.push(r);
        else if (v && typeof v === 'object' && !Array.isArray(v)) buscar(v, r);
      }
    };
    buscar(es, '');
    expect(rutas.length).toBeGreaterThan(50);
    for (const r of rutas) {
      let esperados: string[];
      try {
        const salidaEs = llamar(es, r);
        esperados = args.filter((a) => salidaEs.includes(a));
      } catch {
        continue;
      }
      for (const [id, d] of Object.entries(OTROS)) {
        const salida = llamar(d, r);
        for (const a of esperados) expect(salida, `${id}:${r}`).toContain(a);
      }
      // Los demás idiomas: solo si traen la función (si falta, sale la inglesa, que ya cumple).
      for (const id of AUTOMATICOS) {
        let salida: string;
        try {
          salida = llamar(fuentes[id], r);
        } catch {
          continue;
        }
        for (const a of esperados) expect(salida, `${id}:${r}`).toContain(a);
      }
    }
  });

  /** Rutas de los textos de `base` que `d` deja idénticos, separadas en largos y cortos. */
  function copiados(
    base: Record<string, string>,
    d: unknown,
  ): { largos: number; cortos: number; lista: string[] } {
    const h = hojasTexto(d);
    const largos = Object.keys(base).filter((r) => esLargo(r, base));
    const cortos = Object.keys(base).filter((r) => esCorto(r, base));
    const igualesLargos = largos.filter((r) => h[r] === base[r]);
    const igualesCortos = cortos.filter((r) => h[r] === base[r]);
    return {
      largos: igualesLargos.length / largos.length,
      cortos: igualesCortos.length / cortos.length,
      lista: [...igualesLargos, ...igualesCortos].slice(0, 30),
    };
  }

  it('ningún texto de pt o fr es igual al de es en más del 5 % de las hojas', () => {
    const base = hojasTexto(es);
    expect(Object.keys(base).filter((r) => esLargo(r, base)).length).toBeGreaterThan(500);
    for (const [id, d] of Object.entries({ pt, fr })) {
      const c = copiados(base, d);
      // Largos: relleno sin traducir. Cortos: en es↔pt los cognados (Abrir, Cancelar…) coinciden mucho.
      expect(c.largos, `${id} largos: ${c.lista.join(', ')}`).toBeLessThanOrEqual(0.05);
      expect(c.cortos, `${id} cortos: ${c.lista.join(', ')}`).toBeLessThanOrEqual(0.35);
    }
  });

  it('pt y fr no copian los textos de en como relleno', () => {
    const base = hojasTexto(en);
    for (const [id, d] of Object.entries({ pt, fr })) {
      const c = copiados(base, d);
      expect(c.largos, `${id} largos: ${c.lista.join(', ')}`).toBeLessThanOrEqual(0.05);
      expect(c.cortos, `${id} cortos: ${c.lista.join(', ')}`).toBeLessThanOrEqual(0.35);
    }
  });

  it('textos del proceso principal: completos en es, en, pt y fr; en los demás sale en inglés lo que falte', () => {
    const base = textosMain('es') as Record<string, string>;
    const claves = Object.keys(base).sort();
    const ingles = textosMain('en') as Record<string, string>;
    for (const id of IDIOMAS_UI) {
      const t = textosMain(id) as Record<string, string>;
      expect(Object.keys(t).sort(), id).toEqual(claves);
      for (const v of Object.values(t)) expect(v).not.toBe('');
      const sin = clavesSinTraducirMain(id);
      if (esIdiomaBase(id)) expect(sin, id).toEqual([]);
      for (const k of sin) expect(t[k], `${id}:${k}`).toBe(ingles[k]);
    }
    for (const id of ['pt', 'fr'] as const) {
      const t = textosMain(id) as Record<string, string>;
      // Los cognados CORTOS (Abrir, Cancelar, Copiar, Servidor:, Recurso:, Conectar) coinciden de
      // forma legítima en es↔pt/fr; lo que delata relleno sin traducir es una FRASE larga idéntica.
      const relleno = Object.keys(base).filter(
        (k) => t[k] === base[k] && (base[k]?.length ?? 0) > 15,
      );
      expect(relleno, `${id}: ${relleno.join(', ')}`).toEqual([]);
    }
  });

  it('textos de avisos: mismos códigos en es, en, pt y fr; los demás idiomas, un subconjunto, y lo que falte sale en inglés', () => {
    for (const id of IDIOMAS_BASE) {
      expect([...CODIGOS_AVISO_POR_IDIOMA[id]].sort(), id).toEqual([...CODIGOS_AVISO].sort());
    }
    for (const id of AUTOMATICOS) {
      const sobran = CODIGOS_AVISO_POR_IDIOMA[id].filter((c) => !CODIGOS_AVISO.includes(c));
      expect(sobran, id).toEqual([]);
      for (const codigo of CODIGOS_AVISO.filter((c) => !CODIGOS_AVISO_POR_IDIOMA[id].includes(c))) {
        const datos = { nombre: 'N', servicio: 'S', puerto: 80 };
        const propio = textoAviso(id, { tipo: 'doctor', codigo, datos });
        expect(propio, `${id}:${codigo}`).toEqual(
          textoAviso('en', { tipo: 'doctor', codigo, datos }),
        );
      }
    }
    const datos = {
      nombre: 'N',
      fuente: 'F',
      puerto: 80,
      dias: 3,
      servicio: 'S',
      nueva: 'V2',
      actual: 'V1',
    };
    for (const codigo of CODIGOS_AVISO) {
      const e = textoAviso('es', { tipo: 'doctor', codigo, datos });
      const conTexto = AUTOMATICOS.filter((a) => CODIGOS_AVISO_POR_IDIOMA[a].includes(codigo));
      for (const id of ['pt', 'fr', ...conTexto] as const) {
        const t = textoAviso(id, { tipo: 'doctor', codigo, datos });
        expect(t.titulo, `${id}:${codigo}`).not.toBe('');
        expect(t.cuerpo, `${id}:${codigo}`).not.toBe('');
        expect(t.titulo, `${id}:${codigo}`).not.toBe(e.titulo);
        expect(t.accion === undefined, `${id}:${codigo}`).toBe(e.accion === undefined);
      }
    }
    for (const tipo of [
      'servicio-caido',
      'puerto-ocupado',
      'certificado-por-vencer',
      'tunel-caido',
      'proceso-error',
      'proceso-terminado',
      'receta-terminada',
      'doctor',
      'contenedor-detenido',
      'version-nueva',
    ] as const) {
      const e = textoAviso('es', { tipo, codigo: 'x.desconocido', datos: {} });
      for (const id of ['pt', 'fr', ...AUTOMATICOS] as const) {
        const t = textoAviso(id, { tipo, codigo: 'x.desconocido', datos: {} });
        expect(t.titulo, `${id}:${tipo}`).not.toBe(e.titulo);
      }
    }
  });

  it('ningún idioma salvo es tiene rastros de español (ñ, ¿ o ¡)', () => {
    for (const id of IDIOMAS_UI.filter((i) => i !== 'es')) {
      const d = fuentes[id];
      // Los nombres de los idiomas van en su propio idioma ("Español" en todos los diccionarios).
      const malos = Object.entries(hojasTexto(d)).filter(
        ([ruta, t]) => !ruta.startsWith('preferencias.idiomas.') && /[ñ¿¡]/.test(t),
      );
      expect(malos, id).toEqual([]);
    }
  });

  it('en no tiene textos en español (tildes, ¿ o ¡)', () => {
    const hojas: string[] = [];
    const recorrer = (o: unknown): void => {
      for (const v of Object.values(o as Record<string, unknown>)) {
        if (typeof v === 'string') hojas.push(v);
        else if (v && typeof v === 'object') recorrer(v);
      }
    };
    // Los nombres de los idiomas van en su propio idioma ("Español" en ambos diccionarios).
    recorrer({ ...en, preferencias: { ...en.preferencias, idiomas: {} } });
    expect(hojas.filter((h) => /[áéíóúñ¿¡]/.test(h))).toEqual([]);
  });

  describe('"rama" solo existe en contextos de Git (D1 + D41)', () => {
    /** es "rama/ramo", en "branch", pt "branch/ramo", fr "branche": ninguno fuera de Git. */
    const PROHIBIDA = /\b(?:ramas?|ramos?|branch(?:es)?|branches?|branche)\b/i;

    /**
     * Equivalentes de «rama» en los demás idiomas: tampoco deben aparecer fuera de Git. Los
     * límites de palabra son los de Unicode (`\b` no sirve con cirílico, hindi ni CJK).
     */
    const EQUIVALENTES: Partial<Record<(typeof IDIOMAS_UI)[number], string>> = {
      de: 'Zweige?s?|Zweigen|Verzweigung(?:en)?',
      it: 'ram[oi]|ramificazion[ei]',
      ru: 'ветк\\p{L}*',
      zh: '分支',
      ja: 'ブランチ|枝|分岐',
      ko: '브랜치|분기',
      hi: 'शाखा\\p{L}*|ब्रांच\\p{L}*',
      tr: 'dal|dallar\\p{L}*',
      id: 'cabang\\p{L}*',
      pl: 'gałąź|gałęzi\\p{L}*|gałęzie',
      nl: 'tak|takken|vertakking(?:en)?',
      uk: 'гілк\\p{L}*|гілок',
    };
    /** La palabra prohibida en un idioma: la general (es, en, pt, fr) y su equivalente, si lo tiene. */
    const prohibidaDe = (id: (typeof IDIOMAS_UI)[number]): RegExp => {
      const eq = EQUIVALENTES[id];
      const lim = (x: string): string => `(?<![\\p{L}\\p{N}_])(?:${x})(?![\\p{L}\\p{N}_])`;
      return new RegExp(
        [lim('ramas?|ramos?|branch(?:es)?|branche'), eq ? lim(eq) : ''].filter(Boolean).join('|'),
        'iu',
      );
    };

    /** Hojas de texto (funciones evaluadas con 'X'); sin los marcadores `{rama}` (son parámetros). */
    function hojasDe(dic: unknown): { ruta: string; texto: string }[] {
      const hojas: { ruta: string; texto: string }[] = [];
      const recorrer = (o: unknown, ruta: string): void => {
        for (const [k, v] of Object.entries(o as Record<string, unknown>)) {
          const r = ruta ? `${ruta}.${k}` : k;
          let texto: string | undefined;
          if (typeof v === 'string') texto = v;
          else if (typeof v === 'function') {
            try {
              texto = String((v as (...a: unknown[]) => unknown)('X', 'X', 'X'));
            } catch {
              texto = undefined;
            }
          } else if (v && typeof v === 'object') recorrer(v, r);
          if (texto !== undefined) hojas.push({ ruta: r, texto: texto.replace(/\{\w+\}/g, '') });
        }
      };
      recorrer(dic, '');
      return hojas;
    }

    /** Lista blanca explícita: solo las claves de Git de los diccionarios (`git.*`, `*.git.*`, `git*`). */
    const RUTA_GIT = /(^|\.)git/i;

    it('ningún diccionario del renderer (los 16, como se escribieron) lo usa fuera de Git, ni su equivalente en cada idioma', () => {
      const fallos: string[] = [];
      for (const id of IDIOMAS_UI) {
        const re = prohibidaDe(id);
        for (const h of hojasDe(fuentes[id])) {
          if (!RUTA_GIT.test(h.ruta) && re.test(h.texto)) fallos.push(`${id}: ${h.ruta}`);
        }
      }
      expect(fallos).toEqual([]);
    });

    it('ni los textos de main (bandeja y diálogos nativos) en ningún idioma', () => {
      const fallos: string[] = [];
      for (const id of IDIOMAS_UI) {
        const re = prohibidaDe(id);
        for (const h of hojasDe(textosMain(id))) {
          if (re.test(h.texto)) fallos.push(`${id}: ${h.ruta}`);
        }
      }
      expect(fallos).toEqual([]);
    });

    it('ni los avisos y los textos del Doctor (textosAvisos) en ningún idioma', () => {
      const datos = { servicio: 'X', nueva: 'X', actual: 'X', version: 'X', nombre: 'X' };
      const fallos: string[] = [];
      for (const id of IDIOMAS_UI) {
        const re = prohibidaDe(id);
        for (const codigo of CODIGOS_AVISO_POR_IDIOMA[id]) {
          if (RUTA_GIT.test(codigo)) continue;
          const t = textoAviso(id, { tipo: 'doctor', codigo, datos });
          for (const campo of [t.titulo, t.cuerpo, t.accion ?? '']) {
            if (re.test(campo)) fallos.push(`${id}: ${codigo}`);
          }
        }
      }
      expect(fallos).toEqual([]);
    });

    it('ni las cadenas fijas del núcleo, de main, shared y preload (errores, Doctor, tooltips)', () => {
      const RAIZ_SRC = join(__dirname, '../src');
      const RAIZ_NUCLEO = join(__dirname, '../../../packages/core/src');
      /** Lista blanca de archivos que hablan de Git (ramas del repositorio del usuario). */
      const ARCHIVOS_GIT = new Set([
        'git/git.ts',
        'git/tipos.ts',
        // Laboratorio de práctica de Git (D50): sus ramas son las de git, no la palabra «rama» de la app.
        'git/laboratorio.ts',
        // Lectura del repositorio del proyecto (P5): interpreta la salida de git (`# branch.head`).
        'git/lectura.ts',
        // Cambiar, crear y unir ramas del repositorio del proyecto (21 dic).
        'git/unionGit.ts',
        // `/git` en los chats (20 dic): la rama es la del repositorio del proyecto.
        'shared/textosProyectosChat.ts',
        'renderer/utilidades/conflictoGuiado.ts',
        'renderer/componentes/herramientas/LaboratorioGit.vue',
        // Simulador de Git (G1b): imprime los mensajes de git, que dicen «branch»; no es la palabra «rama» de la app.
        'renderer/utilidades/gitSim.ts',
      ]);
      /** Líneas de Git en otros archivos: se justifica cada una aquí, con la palabra de Git. */
      const LINEAS_GIT = [/\bgit (?:fetch|pull)\b/i, /repositorio del proyecto/i];

      const recorrerTs = (dir: string): string[] =>
        readdirSync(dir).flatMap((n) => {
          const p = join(dir, n);
          if (statSync(p).isDirectory()) return n === 'i18n' ? [] : recorrerTs(p);
          return /\.(ts|vue)$/.test(n) ? [p] : [];
        });
      /** Literales de cadena; los comentarios se saltan sin romper un "/*" dentro de una cadena. */
      const literales = (c: string): string[] =>
        [
          ...c.matchAll(
            /\/\*[\s\S]*?\*\/|\/\/[^\n]*|'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g,
          ),
        ].map((m) => m[1] ?? m[2] ?? m[3] ?? '');

      const fallos: string[] = [];
      for (const [raiz, base] of [
        [RAIZ_NUCLEO, ''],
        [RAIZ_SRC, ''],
      ] as const) {
        for (const f of recorrerTs(raiz)) {
          const rel = relative(raiz, f).replaceAll('\\', '/');
          if (base === '' && ARCHIVOS_GIT.has(rel)) continue;
          const fuente = readFileSync(f, 'utf8');
          // De una plantilla solo cuentan los scripts: sus textos fijos ya los vigila otra prueba.
          const codigo = f.endsWith('.vue')
            ? [...fuente.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)]
                .map((m) => m[1] ?? '')
                .join('\n')
            : fuente;
          for (const l of literales(codigo)) {
            const texto = l.replace(/\$\{[^}]*\}/g, '').replace(/\{\w+\}/g, '');
            if (!/\s/.test(texto) || !PROHIBIDA.test(texto)) continue;
            if (LINEAS_GIT.some((re) => re.test(texto))) continue;
            fallos.push(`${rel}: ${texto.slice(0, 80)}`);
          }
        }
      }
      expect(fallos).toEqual([]);
    });
  });

  it('ninguna plantilla .vue tiene texto fijo fuera de i18n', () => {
    const fallos: string[] = [];
    for (const f of archivos(RAIZ, /\.vue$/)) {
      for (const t of textosVisibles(plantillaDe(readFileSync(f, 'utf8')))) {
        const palabras = t.match(/[\p{L}]{2,}/gu) ?? [];
        if (palabras.some((p) => !PERMITIDAS.has(p)) && ESPANOL.test(t)) {
          fallos.push(`${relative(RAIZ, f)}: ${t}`);
        }
      }
    }
    expect(fallos).toEqual([]);
  });

  it('ningún script del renderer (.vue o .ts) tiene literales en español fuera de i18n', () => {
    const fallos: string[] = [];
    for (const f of archivos(RAIZ, /\.(vue|ts)$/)) {
      const fuente = readFileSync(f, 'utf8');
      const codigo = f.endsWith('.vue')
        ? [...fuente.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n')
        : fuente;
      for (const t of literalesEnEspanol(codigo)) fallos.push(`${relative(RAIZ, f)}: ${t}`);
    }
    expect(fallos).toEqual([]);
  });

  it('cada CodigoError tiene texto en es, en, pt y fr (en los demás, el que traigan) con los mismos parámetros', () => {
    const codigos = [...CODIGOS_ERROR].sort();
    for (const d of [es, en, pt, fr])
      expect(Object.keys(d.errores.codigos).sort()).toEqual(codigos);
    for (const id of AUTOMATICOS) {
      const propios = (fuentes[id].errores?.codigos ?? {}) as Record<string, string>;
      expect(
        Object.keys(propios).filter((c) => !(codigos as string[]).includes(c)),
        id,
      ).toEqual([]);
      for (const [c, i] of Object.entries(propios)) {
        expect(i, `${id}:${c}`).not.toBe('');
        const e = es.errores.codigos[c as keyof typeof es.errores.codigos];
        expect(marcas(i), `${id}:${c}`).toEqual(marcas(e));
      }
    }
    for (const c of CODIGOS_ERROR) {
      const e = es.errores.codigos[c];
      expect(e, c).not.toBe('');
      for (const [id, d] of Object.entries(OTROS)) {
        const i = d.errores.codigos[c];
        expect(i, `${id}:${c}`).not.toBe('');
        expect(marcas(i), `${id}:${c}`).toEqual(marcas(e));
      }
    }
  });
});

describe('perfiles (D26): motivos y avisos en los cuatro idiomas', () => {
  it('cada código que da el núcleo tiene su texto', () => {
    for (const t of [es, en, pt, fr]) {
      for (const m of MOTIVOS_PERFIL) expect(t.perfiles.motivos[m], m).toBeTruthy();
      for (const a of AVISOS_PERFIL) expect(t.perfiles.avisos[a], a).toBeTruthy();
      for (const q of ['ia', 'smtp', 'puerto', 'carpeta_vigilada'] as const) {
        expect(t.perfiles.quitado[q], q).toBeTruthy();
      }
    }
  });

  it('limpieza de disco: el navegador abierto avisa del segundo plano y del inicio rápido de Edge, y TEMP no seguro tiene texto', () => {
    for (const t of [es, en, pt, fr]) {
      const b = t.limpiezaDisco.bloqueos;
      expect(b['navegador-abierto']).toMatch(/Edge/);
      expect(b['navegador-abierto']).toMatch(/segundo plano|background|arrière-plan/i);
      expect(b['temp-no-seguro']).toMatch(/TEMP/);
      expect(t.limpiezaDisco.registroFallido.length).toBeGreaterThan(20);
    }
  });
});

describe('respaldo en inglés (idiomas con traducción incompleta)', () => {
  const leer = (d: unknown, ruta: string): unknown =>
    ruta.split('.').reduce<unknown>((v, k) => (v as Record<string, unknown> | undefined)?.[k], d);

  /** Ruta de hoja que se quita a propósito para simular una traducción incompleta. */
  const RUTA_QUITADA = 'nav.proyectos';

  /** Copia profunda del idioma sin `RUTA_QUITADA`: no depende de que algún idioma real esté incompleto. */
  function sinClave(d: unknown): unknown {
    const copia = JSON.parse(
      JSON.stringify(d, (_k, v: unknown) => (typeof v === 'function' ? undefined : v)),
    ) as Record<string, Record<string, unknown>>;
    const [a, b] = RUTA_QUITADA.split('.') as [string, string];
    delete copia[a]?.[b];
    return copia;
  }

  it('completar() deja lo traducido, rellena lo que falta con en y descarta lo que sobra', () => {
    const parcial = {
      nav: { inicio: 'Inicio X', inventada: 'no existe' },
      resumenGlobal: { cargando: 'Cargando X' },
    };
    const c = completar(en, parcial);
    expect(c.nav.inicio).toBe('Inicio X');
    expect(c.nav.proyectos).toBe(en.nav.proyectos);
    expect(c.resumenGlobal.cargando).toBe('Cargando X');
    expect(c.resumenGlobal.sinConexion).toBe(en.resumenGlobal.sinConexion);
    expect(c.resumenGlobal.servicios).toBe(en.resumenGlobal.servicios);
    expect((c.nav as Record<string, unknown>)['inventada']).toBeUndefined();
    // No toca ni el parcial ni el inglés.
    expect(parcial.nav).toEqual({ inicio: 'Inicio X', inventada: 'no existe' });
    expect(en.nav.inicio).not.toBe('Inicio X');
    // Un valor de otro tipo (una cadena donde va una función) no se acepta: sale el inglés.
    const mala = completar(en, { resumenGlobal: { servicios: 'texto' } });
    expect(mala.resumenGlobal.servicios).toBe(en.resumenGlobal.servicios);
  });

  it('un idioma al que le falta una clave muestra el texto en inglés', () => {
    for (const id of AUTOMATICOS) {
      const parcial = sinClave(fuentes[id]);
      expect(leer(parcial, RUTA_QUITADA), id).toBeUndefined();
      const completo = completar(en, parcial);
      expect(leer(completo, RUTA_QUITADA), id).toBe(leer(en, RUTA_QUITADA));
      // Lo demás del idioma se conserva.
      expect(completo.nav.inicio, id).toBe(fuentes[id].nav?.inicio);
    }
  });

  it('ningún idioma deja un texto vacío donde el inglés tiene texto', () => {
    const hojasEn = hojasTexto(en);
    for (const id of IDIOMAS_UI) {
      const hojas = hojasTexto(diccionarios[id]);
      const vacias = Object.entries(hojas)
        .filter(
          ([ruta, t]) =>
            typeof t === 'string' && t.trim() === '' && String(hojasEn[ruta] ?? '').trim() !== '',
        )
        .map(([ruta]) => ruta);
      expect(vacias, id).toEqual([]);
    }
  });

  it('lo que el idioma sí traduce no se pisa con el inglés', () => {
    for (const id of AUTOMATICOS) {
      const propias = hojasTexto(fuentes[id]);
      const hojas = hojasTexto(diccionarios[id]);
      for (const [ruta, t] of Object.entries(propias)) expect(hojas[ruta], `${id}:${ruta}`).toBe(t);
    }
  });

  it('los textos activos (proxy `textos`) también caen al inglés al cambiar de idioma', async () => {
    const { cambiarIdioma, idioma, textos } = await import('../src/renderer/i18n');
    const antes = idioma.value;
    const original = diccionarios.de;
    try {
      // Se sustituye un momento el diccionario cargado por uno al que le falta una clave.
      diccionarios.de = completar(en, sinClave(fuentes.de));
      cambiarIdioma('de');
      expect(leer(textos, RUTA_QUITADA)).toBe(leer(en, RUTA_QUITADA));
      expect(textos.nav.inicio).toBe(fuentes.de.nav?.inicio);
    } finally {
      diccionarios.de = original;
      cambiarIdioma(antes);
    }
  });
});

describe('animación de inicio: la ventana de presentación no recibe foco', () => {
  it('el texto de Ajustes dice que se salta con un clic y no menciona Esc en ningún idioma', () => {
    for (const [codigo, d] of Object.entries(diccionarios)) {
      const texto = (d.preferencias as { animacionInicioAyuda: string }).animacionInicioAyuda;
      expect(texto, codigo).toBeTruthy();
      expect(texto, codigo).not.toMatch(/\bEsc\b|Échap/);
    }
  });
});
