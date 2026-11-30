import { lstat, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { parse, type ParseError } from 'jsonc-parser';
import { ErrorWolf } from '../errores';
import type { IntegridadOhMyPosh } from './ohMyPosh';

/**
 * Temas oficiales de Oh My Posh (G2t). Los archivos salen de `themes.zip` del release oficial
 * (catálogo `ohmyposhtemas`, huella fijada) y se vigilan con el manifiesto de toda la carpeta.
 * Este módulo solo LEE: lista los `.omp.json`, entrega la ruta de uno ya validado y arma una vista
 * previa SIMULADA (colores y textos de ejemplo); nunca ejecuta el programa ni el tema.
 */
const SUFIJO = '.omp.json';
const NOMBRE_TEMA = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;
const MAX_BYTES_TEMA = 256 * 1024;
const MAX_LINEAS = 3;
const MAX_SEGMENTOS = 12;

export type EstiloSegmento = 'powerline' | 'plain' | 'diamond' | 'accordion';

export interface SegmentoTema {
  /** Texto de ejemplo (sin iconos: dependen de una Nerd Font). */
  texto: string;
  /** `#rrggbb` o null (transparente o desconocido). */
  frente: string | null;
  fondo: string | null;
  estilo: EstiloSegmento;
}

export interface LineaTema {
  izquierda: SegmentoTema[];
  derecha: SegmentoTema[];
}

export interface VistaTema {
  id: string;
  lineas: LineaTema[];
}

export interface ListaTemas {
  estado: 'no-instalado' | 'alterado' | 'listo';
  version: string | null;
  temas: string[];
}

function temaInvalido(): ErrorWolf {
  return new ErrorWolf('herramientas.tema_invalido', 'El tema no es válido o cambió.');
}

const argumentoInvalido = (): ErrorWolf =>
  new ErrorWolf('ia.argumento_invalido', 'Argumento no válido: tema', { campo: 'tema' });

/** Letras de uso privado: los iconos de una Nerd Font (no se ven sin ella). */
const USO_PRIVADO = new RegExp(
  `[${String.fromCharCode(0xe000)}-${String.fromCharCode(0xf8ff)}]`,
  'g',
);

/** Texto de ejemplo por tipo de segmento (el real depende del equipo y del proyecto). */
const EJEMPLOS: Record<string, string> = {
  os: 'Windows',
  session: 'usuario@equipo',
  path: '~/proyectos/app',
  git: 'main ≡',
  status: '✔',
  executiontime: '2.3s',
  time: '14:32',
  node: '22.12',
  npm: '10.9',
  python: '3.13',
  go: '1.23',
  ruby: '3.3',
  java: '21',
  dotnet: '9.0',
  rust: '1.83',
  php: '8.4',
  shell: 'pwsh',
  battery: '85%',
  sysinfo: '42%',
  docker: 'default',
  kubectl: 'local',
  aws: 'dev',
  az: 'prueba',
  terraform: 'default',
  project: '1.0.0',
};

/** Colores con nombre de Oh My Posh (los de la paleta ANSI de 16 colores). */
const NOMBRADOS: Record<string, string> = {
  black: '#000000',
  red: '#cd3131',
  green: '#0dbc79',
  yellow: '#e5e510',
  blue: '#2472c8',
  magenta: '#bc3fbc',
  cyan: '#11a8cd',
  white: '#e5e5e5',
  darkgray: '#666666',
  lightred: '#f14c4c',
  lightgreen: '#23d18b',
  lightyellow: '#f5f543',
  lightblue: '#3b8eea',
  lightmagenta: '#d670d6',
  lightcyan: '#29b8db',
  lightwhite: '#ffffff',
};

function hex(valor: string): string | null {
  const m3 = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(valor);
  if (m3) return `#${m3[1]}${m3[1]}${m3[2]}${m3[2]}${m3[3]}${m3[3]}`.toLowerCase();
  const m6 = /^#([0-9a-f]{6})(?:[0-9a-f]{2})?$/i.exec(valor);
  return m6 ? `#${m6[1]!.toLowerCase()}` : null;
}

/** Color CSS seguro (`#rrggbb`) o null. Nunca devuelve texto del archivo tal cual. */
function resolverColor(
  v: unknown,
  paleta: Record<string, unknown>,
  propio: string | null,
  padre: string | null,
  profundidad = 0,
): string | null {
  if (typeof v !== 'string' || profundidad > 4) return null;
  const t = v.trim();
  if (t.startsWith('p:')) {
    const clave = t.slice(2);
    return Object.prototype.hasOwnProperty.call(paleta, clave)
      ? resolverColor(paleta[clave], paleta, propio, padre, profundidad + 1)
      : null;
  }
  const minus = t.toLowerCase();
  if (minus === 'parentbackground') return padre;
  if (minus === 'background') return propio;
  return hex(t) ?? NOMBRADOS[minus] ?? null;
}

const objeto = (v: unknown): Record<string, unknown> | null =>
  v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null;

function textoDe(tipo: string, plantilla: unknown): string {
  if (tipo === 'text' && typeof plantilla === 'string') {
    // Sin las partes {{ … }} y sin letras de uso privado (iconos de una Nerd Font).
    const t = plantilla
      .replace(/\{\{[\s\S]*?\}\}/g, ' ')
      .replace(USO_PRIVADO, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (t) return t.slice(0, 40);
  }
  return EJEMPLOS[tipo] ?? tipo.slice(0, 20);
}

/** Interpreta el JSON de un tema y arma la vista simulada. */
export function interpretarTema(id: string, texto: string): VistaTema {
  if (texto.length > MAX_BYTES_TEMA) throw temaInvalido();
  const errores: ParseError[] = [];
  const raiz = objeto(parse(texto, errores, { allowTrailingComma: true }));
  if (errores.length > 0 || !raiz || !Array.isArray(raiz.blocks)) throw temaInvalido();
  const paleta = objeto(raiz.palette) ?? {};
  const lineas: LineaTema[] = [{ izquierda: [], derecha: [] }];
  for (const b of raiz.blocks as unknown[]) {
    const bloque = objeto(b);
    if (!bloque || !Array.isArray(bloque.segments)) continue;
    if (
      bloque.newline === true &&
      lineas.at(-1)!.izquierda.length + lineas.at(-1)!.derecha.length > 0
    ) {
      if (lineas.length >= MAX_LINEAS) break;
      lineas.push({ izquierda: [], derecha: [] });
    }
    const destino =
      bloque.alignment === 'right' || bloque.type === 'rprompt'
        ? lineas.at(-1)!.derecha
        : lineas.at(-1)!.izquierda;
    let anterior: string | null = null;
    for (const s of bloque.segments as unknown[]) {
      const seg = objeto(s);
      if (!seg || typeof seg.type !== 'string') continue;
      // `root` solo se muestra con permisos de administrador.
      if (seg.type === 'root') continue;
      if (destino.length >= MAX_SEGMENTOS) break;
      const fondo = resolverColor(seg.background, paleta, null, anterior);
      const frente = resolverColor(seg.foreground, paleta, fondo, anterior);
      const estilo: EstiloSegmento =
        seg.style === 'powerline' || seg.style === 'diamond' || seg.style === 'accordion'
          ? seg.style
          : 'plain';
      destino.push({ texto: textoDe(seg.type, seg.template), frente, fondo, estilo });
      anterior = fondo;
    }
  }
  const utiles = lineas.filter((l) => l.izquierda.length + l.derecha.length > 0);
  if (utiles.length === 0) throw temaInvalido();
  return { id, lineas: utiles };
}

export interface DepsTemasOhMyPosh {
  /** Carpeta de los temas instalados desde el catálogo (y su versión), o null. */
  instalado: () => Promise<{ ruta: string; version: string } | null>;
  /** Integridad de TODA la carpeta; `sinCache` rehashea aunque nada haya cambiado de fecha. */
  integridad: (sinCache?: boolean) => Promise<IntegridadOhMyPosh>;
}

export class TemasOhMyPosh {
  constructor(private readonly d: DepsTemasOhMyPosh) {}

  /** Carpeta de temas verificada o error: los temas alterados no se leen ni se usan. */
  private async carpeta(sinCache: boolean): Promise<string> {
    const prog = await this.d.instalado();
    if (!prog) throw temaInvalido();
    if ((await this.d.integridad(sinCache)) !== 'ok') throw temaInvalido();
    return prog.ruta;
  }

  async listar(): Promise<ListaTemas> {
    const prog = await this.d.instalado();
    if (!prog) return { estado: 'no-instalado', version: null, temas: [] };
    if ((await this.d.integridad()) !== 'ok') {
      return { estado: 'alterado', version: prog.version, temas: [] };
    }
    const nombres = await readdir(prog.ruta).catch(() => [] as string[]);
    const temas = nombres
      .filter((n) => n.endsWith(SUFIJO) && NOMBRE_TEMA.test(n.slice(0, -SUFIJO.length)))
      .map((n) => n.slice(0, -SUFIJO.length))
      .sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()) || (a < b ? -1 : 1));
    return { estado: 'listo', version: prog.version, temas };
  }

  /** Ruta absoluta de un tema de la lista (nunca se arma con lo que escribió la persona). */
  async ruta(id: unknown, sinCache = false): Promise<string> {
    if (typeof id !== 'string' || !NOMBRE_TEMA.test(id)) throw argumentoInvalido();
    const carpeta = await this.carpeta(sinCache);
    const nombres = await readdir(carpeta).catch(() => [] as string[]);
    const archivo = `${id}${SUFIJO}`;
    if (!nombres.includes(archivo)) throw argumentoInvalido();
    const ruta = path.join(carpeta, archivo);
    const info = await lstat(ruta).catch(() => null);
    if (!info?.isFile() || info.isSymbolicLink()) throw temaInvalido();
    return ruta;
  }

  async vista(id: unknown): Promise<VistaTema> {
    const ruta = await this.ruta(id);
    const texto = await readFile(ruta, 'utf8').catch(() => {
      throw temaInvalido();
    });
    return interpretarTema(id as string, texto);
  }
}
